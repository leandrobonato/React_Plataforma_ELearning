# 🎓 EduPlay — Plataforma de Cursos Online (E-learning)

Portal completo onde alunos assistem a videoaulas com um player customizado,
acompanham o próprio progresso curso a curso, e interagem em cada aula por
meio de comentários públicos e anotações privadas com timestamp. Construído
como peça de portfólio full-stack: **React** no front-end e **Node.js/Express**
no back-end, com banco de dados relacional real.

> Projeto de demonstração — os vídeos das aulas usam curtas-metragens
> open-source (licença CC-BY) como conteúdo de exemplo. Veja [dados/README.md](dados/README.md).

---

## ✨ Funcionalidades

- **Autenticação com JWT** — cadastro e login, com contas de aluno ou instrutor.
- **Catálogo de cursos** com filtro por categoria, capa, nível, número de aulas
  e duração total.
- **Matrícula em um clique** — alunos se matriculam gratuitamente em qualquer
  curso publicado.
- **Rotas protegidas de verdade**: o vídeo de uma aula só é entregue pela API
  para quem está matriculado no curso (ou é o instrutor dono) — validado no
  back-end, não apenas escondido na tela.
- **Player de vídeo customizado** (sem controles nativos do navegador):
  play/pause, avançar/voltar 10s, barra de progresso com buffer, volume,
  velocidade de reprodução (0.5x–2x) e tela cheia.
- **Progresso por aula** (`aula_concluida`): retoma automaticamente de onde
  o aluno parou, marca a aula como concluída automaticamente ao atingir 90%
  do vídeo assistido, e também permite marcar/desmarcar manualmente.
- **Barra de progresso do curso**, calculada em tempo real a partir das aulas
  concluídas, visível no catálogo, em "Meus cursos" e na barra lateral da aula.
- **Comentários por aula** — espaço público de dúvidas entre os alunos
  matriculados.
- **Anotações privadas por aula** — cada aluno registra suas próprias notas,
  marcadas automaticamente no minuto exato do vídeo em que foram escritas.

---

## 🧱 Stack utilizada

| Camada | Tecnologia | Motivo |
|---|---|---|
| Front-end | React 19 + Vite | build rápido, HMR, ecossistema maduro |
| Roteamento | React Router v7 | rotas protegidas e navegação entre aulas |
| Estilo | Tailwind CSS v4 | consistência visual sem CSS customizado extenso |
| HTTP client | Axios | interceptor único para anexar o JWT em toda requisição |
| Back-end | Node.js + Express | API REST simples, direta e amplamente conhecida |
| Banco de dados | SQLite + Prisma ORM | zero setup local, schema tipado, migrations versionadas |
| Autenticação | JWT + bcryptjs | stateless, senha nunca armazenada em texto puro |
| Validação | Zod | validação de payload declarativa no back-end |
| Segurança | Helmet + express-rate-limit + CORS | cabeçalhos seguros e limite de requisições por IP |

---

## 📂 Estrutura de pastas

```
React_Plataforma_ELearning/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # modelo de dados (User, Course, Lesson, Enrollment, ...)
│   │   ├── migrations/        # histórico de migrations (versionado)
│   │   └── seed.js            # cursos, aulas e usuários de demonstração
│   └── src/
│       ├── routes/            # auth, courses, lessons
│       ├── middleware/        # autenticação JWT, checagem de matrícula, erros
│       ├── lib/                # prisma client, JWT, slugify, enums
│       └── app.js / server.js
├── frontend/
│   └── src/
│       ├── pages/              # Catálogo, Login, Registro, Meus Cursos, Curso, Aula
│       ├── components/         # VideoPlayer, CommentsTab, NotesTab, LessonSidebar, ...
│       ├── context/AuthContext.jsx
│       └── api/client.js
├── docs/                       # documentação técnica (arquitetura, modelo de dados, guia de uso)
└── dados/                      # origem dos dados de demonstração (sem binários versionados)
```

---

## 🚀 Como rodar localmente

### Pré-requisitos
Node.js 18+ instalado.

### 1. Back-end (API)

```bash
cd backend
npm install
cp .env.example .env
npx prisma migrate dev
npm run seed
npm run dev
```

A API sobe em `http://localhost:3333`.

### 2. Front-end

```bash
cd frontend
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5183` (porta fixada em `vite.config.js`)
e já consome a API via proxy (`/api` → `localhost:3333`).

### Contas de demonstração (criadas pelo seed)

| Papel | E-mail | Senha |
|---|---|---|
| Aluno (com progresso parcial) | `demo@elearning.com` | `senha123` |
| Instrutor | `ana.instrutora@elearning.com` | `senha123` |

---

## 🔒 Modelo de autorização

A regra central do projeto — "só aluno matriculado acessa o vídeo da aula" —
é aplicada no middleware `requireEnrollment` (`backend/src/middleware/requireEnrollment.js`),
usado em toda rota de aula, progresso, comentários e notas. A verificação
acontece no servidor a cada requisição, não apenas ao carregar a tela: uma
tentativa de acessar a API diretamente sem matrícula retorna `403`. Veja
[docs/ARQUITETURA.md](docs/ARQUITETURA.md) para o detalhamento completo.

---

## 📚 Documentação adicional

- [docs/ARQUITETURA.md](docs/ARQUITETURA.md) — fluxo da aplicação, autenticação, camadas
- [docs/MODELO_DE_DADOS.md](docs/MODELO_DE_DADOS.md) — schema do banco e relacionamentos
- [docs/GUIA_DE_USO.md](docs/GUIA_DE_USO.md) — passo a passo de uso da plataforma

---

## 🧭 Possíveis evoluções

- Painel do instrutor para criar/editar módulos e aulas pela interface (hoje
  a criação de conteúdo é feita via seed/API).
- Upload de vídeo próprio (hoje as aulas apontam para URLs de vídeo).
- Certificado de conclusão gerado em PDF ao concluir 100% do curso.
- Busca textual no catálogo e ordenação por popularidade/avaliação.
