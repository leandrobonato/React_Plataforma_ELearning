# Guia de Uso — EduPlay

## Subindo o projeto do zero

```bash
# Backend
cd backend
npm install
cp .env.example .env
npx prisma migrate dev     # cria backend/prisma/dev.db e aplica as migrations
npm run seed                # popula cursos, aulas e usuários de demonstração
npm run dev                  # http://localhost:3333

# Frontend (em outro terminal)
cd frontend
npm install
npm run dev                  # http://localhost:5183
```

Se `DATABASE_URL` não estiver sendo lida do `.env` em algum terminal (pode
acontecer se a variável já existir no ambiente do shell), exporte-a
explicitamente antes do comando: `export DATABASE_URL="file:./dev.db"`
(Bash) ou `$env:DATABASE_URL="file:./dev.db"` (PowerShell).

## Contas de demonstração

| Papel | E-mail | Senha | Estado |
|---|---|---|---|
| Aluno | `demo@elearning.com` | `senha123` | matriculado em 2 cursos, 60% concluído em "React do Zero ao Avançado" |
| Instrutor | `ana.instrutora@elearning.com` | `senha123` | autor de 2 dos 3 cursos do catálogo |

## Passo a passo — experiência do aluno

1. **Catálogo** (`/`): navegue pelos cursos publicados, filtre por categoria.
2. **Matricular-se**: abra um curso e clique em "Matricular-se gratuitamente"
   (exige login — se não estiver logado, você é redirecionado para `/login`
   e volta automaticamente para o curso após entrar).
3. **Assistir a uma aula**: a partir do curso, clique em qualquer aula
   desbloqueada. O player retoma automaticamente de onde você parou da
   última vez.
4. **Progresso automático**: assistir a 90% ou mais da aula marca ela como
   concluída sozinho; também é possível marcar/desmarcar manualmente pelo
   botão acima do player.
5. **Comentar**: aba "Comentários", visível para qualquer aluno matriculado
   no mesmo curso.
6. **Anotar**: aba "Minhas anotações" — privada, cada anotação é marcada com
   o timestamp exato do vídeo no momento em que foi escrita.
7. **Navegação entre aulas**: use os links "← aula anterior" / "próxima aula
   →" abaixo do player, ou a barra lateral com o currículo completo do curso.
8. **Meus cursos** (`/meus-cursos`): visão geral de tudo em que você está
   matriculado, com a barra de progresso de cada curso.

## Passo a passo — criando conteúdo como instrutor

Ao se cadastrar, escolha "Ensinar (instrutor)". Hoje a criação de cursos é
feita via API (`POST /api/courses`, autenticado como instrutor) ou editando
`backend/prisma/seed.js` e rodando `npm run seed` novamente — a interface
visual de criação de curso/módulo/aula fica como evolução futura (ver
seção "Possíveis evoluções" no [README](../README.md)).

## Testando a regra de autorização manualmente

Para confirmar que a proteção de vídeo é real (não só uma tela escondida):

1. Faça login com uma conta que **não** está matriculada em um curso.
2. Pegue o `id` de uma aula desse curso (visível em
   `GET /api/courses/:slug`, campo `modules[].lessons[].id`).
3. Chame `GET /api/lessons/:id` com o token dessa conta.
4. Resposta esperada: `403 Forbidden`, mesmo com um token válido.

## Erros comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| `EADDRINUSE` ao subir o backend | Outra instância já rodando na porta 3333 | Encerre o processo anterior ou mude `PORT` no `.env` |
| Prisma reclama de protocolo de URL inválido | `DATABASE_URL` de outra ferramenta sobrepondo o `.env` | Exporte `DATABASE_URL="file:./dev.db"` explicitamente antes do comando |
| Vídeo não carrega | Sem conexão com a internet (vídeos são servidos de URL pública) | Verificar conectividade — não há vídeo local no projeto |
| `403` ao abrir uma aula | Usuário autenticado mas não matriculado no curso | Matricule-se no curso antes de acessar a aula |
