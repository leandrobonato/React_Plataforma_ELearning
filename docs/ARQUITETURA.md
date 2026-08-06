# Arquitetura — EduPlay (Plataforma E-learning)

## 1. Visão geral

```
┌─────────────────────────┐        HTTP (JSON, Bearer JWT)        ┌──────────────────────────┐
│   Frontend (React/Vite)  │ ─────────────────────────────────────▶│  Backend (Express)        │
│   http://localhost:5183  │◀───────────────────────────────────── │  http://localhost:3333    │
└─────────────────────────┘                                        └───────────┬──────────────┘
                                                                                 │ Prisma Client
                                                                                 ▼
                                                                     ┌──────────────────────────┐
                                                                     │  SQLite (backend/prisma/  │
                                                                     │  dev.db)                  │
                                                                     └──────────────────────────┘
```

O front-end nunca acessa o banco diretamente: toda operação passa pela API
REST, que é a única camada com acesso ao Prisma Client. Em desenvolvimento,
o Vite faz proxy de `/api/*` para `http://localhost:3333`, então o front-end
sempre chama URLs relativas (`/api/courses`, `/api/lessons/:id`, ...).

## 2. Organização de pastas

Ver a árvore comentada no [README.md](../README.md#-estrutura-de-pastas).
Resumo das responsabilidades:

- `backend/src/routes/` — um arquivo por recurso (`auth`, `course`, `lesson`).
  Cada rota só orquestra: valida entrada (Zod), chama o Prisma, formata a
  resposta. Não há lógica de negócio duplicada entre rotas.
- `backend/src/middleware/` — `auth.js` (autenticação JWT + `requireRole`),
  `requireEnrollment.js` (autorização por matrícula), `validate.js` (Zod),
  `errorHandler.js` (tradução de erros para HTTP), `asyncHandler.js` (evita
  `try/catch` repetido em toda rota async).
- `backend/src/lib/` — clientes/utilitários puros: Prisma Client singleton,
  assinatura/verificação de JWT, geração de slug único, enums da aplicação.
- `frontend/src/pages/` — uma página por rota do React Router.
- `frontend/src/components/` — componentes reutilizáveis entre páginas
  (`VideoPlayer`, `CommentsTab`, `NotesTab`, `LessonSidebar`, `CourseCard`,
  `ProgressBar`, `Navbar`, `ProtectedRoute`).
- `frontend/src/context/AuthContext.jsx` — único ponto de verdade do usuário
  autenticado; qualquer componente lê o usuário via `useAuth()`.
- `frontend/src/api/client.js` — instância única do Axios com interceptor
  que anexa `Authorization: Bearer <token>` em toda requisição.

## 3. Fluxo de autenticação

1. `POST /api/auth/register` ou `/api/auth/login` retornam `{ token, user }`.
   A senha nunca trafega de volta; o hash (`bcryptjs`, custo 10) nunca sai do
   banco.
2. O front-end guarda o token em `localStorage` (`elearning_token`) e o
   usuário em memória (`AuthContext`).
3. Toda requisição subsequente passa pelo interceptor do Axios
   (`frontend/src/api/client.js`), que lê o token do `localStorage` e injeta
   o header `Authorization`.
4. No back-end, `middleware/auth.js::authenticate` decodifica o JWT
   (`jsonwebtoken`), busca o usuário no banco e popula `req.user`. Rotas que
   exigem um papel específico usam `requireRole(...)` (ex.: só instrutor cria
   curso).
5. Ao recarregar a página, `AuthContext` chama `GET /api/auth/me` com o token
   salvo para restaurar a sessão; se o token expirou/é inválido, o token é
   removido e o usuário volta ao estado deslogado.

## 4. Autorização por matrícula (a regra central do projeto)

O enunciado do projeto pede "rotas protegidas para garantir que apenas
alunos matriculados acessem os vídeos". Isso é resolvido em duas camadas:

- **UI (cosmética)**: `CourseDetailPage` só renderiza links de aula
  (`/aulas/:id`) quando `isEnrolled` é verdadeiro; caso contrário mostra um
  cadeado. Isso evita cliques inúteis, mas **não é a proteção real**.
- **API (autoritativa)**: todo endpoint de aula (`GET /api/lessons/:id`,
  progresso, comentários, notas) passa por
  `middleware/requireEnrollment.js`, que busca a aula, sobe até o curso e
  verifica se existe uma linha em `Enrollment` para aquele usuário — ou se o
  usuário é o instrutor dono do curso. Sem isso, a resposta é `403`, mesmo
  que a requisição venha com um token válido de um usuário autenticado mas
  não matriculado.

Além disso, o endpoint público `GET /api/courses/:slug` (usado até por
visitantes não logados, para dar preview do conteúdo) **nunca inclui a
`videoUrl` real** no payload quando o requisitante não está matriculado —
o campo volta como `null`. Ou seja, mesmo a tela de detalhe do curso, que é
pública, não vaza a URL do vídeo por acidente.

## 5. Progresso da aula (`aula_concluida`)

- `LessonProgress` guarda, por par `(userId, lessonId)`: `watchedSeconds`,
  `completed` e `completedAt`.
- O player (`VideoPlayer.jsx`) chama `onProgress(watchedSeconds)`:
  - a cada 10s enquanto o vídeo está tocando;
  - ao pausar;
  - ao terminar o vídeo.
- Ao carregar uma aula, o player retoma exatamente de
  `progress.watchedSeconds` (`video.currentTime = initialTime`).
- Conclusão automática: ao atingir 90% do vídeo assistido
  (`currentTime / duration >= 0.9`), o player dispara `onComplete()`, que
  marca `completed: true` via `PUT /api/lessons/:id/progress`. O aluno também
  pode marcar/desmarcar manualmente a qualquer momento pelo botão "Marcar
  como concluída".
- O percentual do curso (`GET /api/courses/:slug` e `GET /api/courses/me/enrolled`)
  é sempre recalculado no servidor a partir de `LessonProgress`, nunca
  armazenado como um número solto — evita divergência entre "aulas concluídas"
  e "percentual exibido".

## 6. Fluxo de dados de uma aula

1. `LessonPage` monta e dispara duas chamadas em sequência:
   `GET /api/lessons/:lessonId` (dados da aula + progresso do usuário) e,
   com o `slug` do curso retornado, `GET /api/courses/:slug` (currículo
   completo + progresso agregado, para montar a barra lateral).
2. O `VideoPlayer` é remontado (`key={lesson.id}`) a cada troca de aula, para
   garantir que estado interno (tempo atual, playing, etc.) não vaze de uma
   aula para a próxima.
3. Ações do usuário (assistir, comentar, anotar, concluir) disparam
   requisições ao back-end; a resposta atualiza o estado local do React —
   não há polling nem WebSocket, o app é request/response simples.

## 7. Como adicionar uma nova página

1. Criar o componente em `frontend/src/pages/NovaPagina.jsx`.
2. Registrar a rota em `frontend/src/App.jsx` (envolver em `<ProtectedRoute>`
   se exigir login).
3. Se a página precisar de dados novos, criar o endpoint correspondente em
   `backend/src/routes/` seguindo o padrão existente (validação Zod →
   Prisma → resposta JSON), e um item novo na lista de exports se for uma
   função de API reutilizável.

## 8. Como evitar dependências desnecessárias

O projeto propositalmente **não** usa: gerenciador de estado global (Redux/
Zustand — o `AuthContext` + estado local de cada página já bastam para o
tamanho da aplicação), biblioteca de player de vídeo de terceiros (o
enunciado pede player *customizado*, então o `<video>` nativo + controles
próprios é a opção correta), ou ORM alternativo ao Prisma (já cobre
migrations, tipagem e client). Antes de adicionar uma nova dependência,
prefira resolver com o que já está no projeto; só introduza algo novo se a
alternativa exigir reescrever uma camada inteira.
