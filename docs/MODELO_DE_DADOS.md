# Modelo de Dados — EduPlay

Schema completo em [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma).
Banco: SQLite (arquivo `backend/prisma/dev.db`, gerado por migration, não
versionado — apenas as migrations em `backend/prisma/migrations/` são
versionadas).

> **Nota sobre enums**: SQLite não suporta `enum` nativo no Prisma. Campos
> que seriam enum (`User.role`, `Course.level`) são `String` no banco, com o
> conjunto de valores válidos documentado em `backend/src/lib/enums.js` e
> validado na entrada pelo Zod em cada rota.

## Diagrama de relacionamentos

```
User ──< Course (instructorId)          User ──< Enrollment >── Course
  │                                        │
  ├──< Enrollment                          └──< LessonProgress >── Lesson
  ├──< LessonProgress                                                │
  ├──< Comment                            Course ──< Module ──< Lesson
  └──< Note                                                          │
                                           Lesson ──< Comment          │
                                           Lesson ──< Note             │
                                                                       │
                                           (Lesson pertence a exatamente 1 Module,
                                            Module pertence a exatamente 1 Course)
```

## Tabelas

### `User`
| Campo | Tipo | Observação |
|---|---|---|
| id | String (cuid) | PK |
| name | String | |
| email | String | único |
| passwordHash | String | bcrypt, nunca exposto na API |
| role | String | `STUDENT` \| `INSTRUCTOR` |
| avatarColor | String | cor hex, gerada no cadastro, usada como avatar |
| createdAt | DateTime | |

### `Course`
| Campo | Tipo | Observação |
|---|---|---|
| id | String (cuid) | PK |
| title, description, thumbnailUrl | String | |
| slug | String | único, gerado a partir do título (`lib/slugify.js`) |
| level | String | `INICIANTE` \| `INTERMEDIARIO` \| `AVANCADO` |
| category | String | livre (usada como filtro no catálogo) |
| published | Boolean | cursos não publicados não aparecem no catálogo |
| instructorId | String | FK → `User` |

### `Module`
Agrupa aulas dentro de um curso, com uma `order` para exibição sequencial.
`courseId` → FK `Course` (`onDelete: Cascade`).

### `Lesson`
| Campo | Tipo | Observação |
|---|---|---|
| title, description | String | |
| videoUrl | String | só é retornado pela API para quem está matriculado (ver [ARQUITETURA.md](ARQUITETURA.md#4-autorização-por-matrícula-a-regra-central-do-projeto)) |
| duration | Int | segundos, usado para exibir "9min 56s" etc. |
| order | Int | posição dentro do módulo |
| moduleId | String | FK → `Module` (`onDelete: Cascade`) |

### `Enrollment`
Tabela de matrícula — join simples entre `User` e `Course`.
`@@unique([userId, courseId])` garante que matricular duas vezes é idempotente
(a rota de matrícula usa `upsert`).

### `LessonProgress`
Corresponde ao **`aula_concluida`** pedido no enunciado do projeto.
| Campo | Tipo | Observação |
|---|---|---|
| watchedSeconds | Int | posição onde o aluno parou (retomado pelo player) |
| completed | Boolean | true quando ≥90% assistido ou marcado manualmente |
| completedAt | DateTime? | nulo enquanto não concluída |

`@@unique([userId, lessonId])` — uma linha por aluno por aula, atualizada via
`upsert` a cada chamada de `PUT /api/lessons/:id/progress`.

### `Comment`
Comentário público de um aluno em uma aula específica (`userId` + `lessonId`).
Visível para qualquer aluno matriculado no curso da aula.

### `Note`
Anotação **privada** do aluno em uma aula, com `videoTimestamp` (segundos)
marcando o momento do vídeo em que foi escrita. A consulta
(`GET /api/lessons/:id/notes`) sempre filtra por `userId` do requisitante —
um aluno nunca vê a anotação de outro.

## Por que essas escolhas

- **`Enrollment` como tabela própria** (em vez de um campo `enrolledCourseIds`
  em `User`) permite guardar `enrolledAt` e evita duplicar a checagem de
  matrícula em múltiplos lugares — todo o controle de acesso passa por uma
  única query (`findUnique` pelo índice único composto).
- **`LessonProgress` separado de `Enrollment`**: matrícula é "tenho acesso ao
  curso"; progresso é "o que já assisti". São conceitos diferentes com ciclos
  de vida diferentes (uma matrícula existe uma vez; o progresso muda a cada
  segundo de vídeo assistido).
- **`slug` único em `Course`**: usado nas URLs (`/cursos/:slug`) para leitura
  amigável; gerado automaticamente e desambiguado com sufixo numérico em caso
  de colisão (`lib/slugify.js`).
