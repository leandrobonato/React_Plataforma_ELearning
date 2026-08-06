/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Vídeos de demonstração: curtas-metragens open-source da Blender Foundation
// (licença CC-BY) hospedados publicamente pelo Google — mesmo conjunto usado
// como padrão em demos de players de vídeo (video.js, Shaka Player, etc.).
// Não são versionados no repositório: o player consome a URL diretamente.
const VIDEOS = {
  bigBuckBunny: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', duration: 596 },
  elephantsDream: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', duration: 653 },
  sintel: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', duration: 888 },
  tearsOfSteel: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', duration: 734 },
  forBiggerBlazes: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', duration: 15 },
  forBiggerEscapes: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', duration: 15 },
  forBiggerFun: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', duration: 60 },
  forBiggerJoyrides: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', duration: 15 },
  forBiggerMeltdowns: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', duration: 15 },
  subaru: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', duration: 594 },
  volkswagen: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', duration: 250 },
  bullrun: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', duration: 360 },
  grand: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4', duration: 145 },
};

async function upsertUser({ name, email, password, role, avatarColor }) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, passwordHash, role, avatarColor },
  });
}

async function main() {
  console.log('Seed: criando usuários...');

  const instructorAna = await upsertUser({
    name: 'Ana Ribeiro',
    email: 'ana.instrutora@elearning.com',
    password: 'senha123',
    role: 'INSTRUCTOR',
    avatarColor: '#6366f1',
  });

  const instructorBruno = await upsertUser({
    name: 'Bruno Castro',
    email: 'bruno.instrutor@elearning.com',
    password: 'senha123',
    role: 'INSTRUCTOR',
    avatarColor: '#f97316',
  });

  const demoStudent = await upsertUser({
    name: 'Aluno Demo',
    email: 'demo@elearning.com',
    password: 'senha123',
    role: 'STUDENT',
    avatarColor: '#22c55e',
  });

  await upsertUser({
    name: 'Carla Souza',
    email: 'carla@elearning.com',
    password: 'senha123',
    role: 'STUDENT',
    avatarColor: '#ec4899',
  });

  console.log('Seed: criando cursos...');

  const courseReact = await prisma.course.upsert({
    where: { slug: 'react-do-zero-ao-avancado' },
    update: {},
    create: {
      title: 'React do Zero ao Avançado',
      slug: 'react-do-zero-ao-avancado',
      description:
        'Aprenda React na prática: componentes, hooks, gerenciamento de estado e boas práticas para construir interfaces modernas.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
      category: 'Frontend',
      level: 'INTERMEDIARIO',
      instructorId: instructorAna.id,
      modules: {
        create: [
          {
            title: 'Fundamentos do React',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Introdução a componentes e JSX',
                  description: 'Como o React organiza a UI em componentes reutilizáveis.',
                  order: 1,
                  videoUrl: VIDEOS.bigBuckBunny.url,
                  duration: VIDEOS.bigBuckBunny.duration,
                },
                {
                  title: 'Props e composição de componentes',
                  description: 'Passando dados entre componentes pai e filho.',
                  order: 2,
                  videoUrl: VIDEOS.forBiggerBlazes.url,
                  duration: VIDEOS.forBiggerBlazes.duration,
                },
                {
                  title: 'Estado local com useState',
                  description: 'Controlando interatividade dentro de um componente.',
                  order: 3,
                  videoUrl: VIDEOS.forBiggerFun.url,
                  duration: VIDEOS.forBiggerFun.duration,
                },
              ],
            },
          },
          {
            title: 'Hooks avançados e efeitos colaterais',
            order: 2,
            lessons: {
              create: [
                {
                  title: 'useEffect e ciclo de vida',
                  description: 'Sincronizando componentes com sistemas externos.',
                  order: 1,
                  videoUrl: VIDEOS.elephantsDream.url,
                  duration: VIDEOS.elephantsDream.duration,
                },
                {
                  title: 'Criando hooks customizados',
                  description: 'Extraindo lógica reutilizável em hooks próprios.',
                  order: 2,
                  videoUrl: VIDEOS.forBiggerJoyrides.url,
                  duration: VIDEOS.forBiggerJoyrides.duration,
                },
              ],
            },
          },
        ],
      },
    },
  });

  const courseNode = await prisma.course.upsert({
    where: { slug: 'nodejs-na-pratica-apis-rest' },
    update: {},
    create: {
      title: 'Node.js na Prática: Construindo APIs REST',
      slug: 'nodejs-na-pratica-apis-rest',
      description:
        'Construa APIs REST robustas com Node.js, Express e um banco de dados relacional, do zero até a autenticação.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&q=80',
      category: 'Backend',
      level: 'INTERMEDIARIO',
      instructorId: instructorBruno.id,
      modules: {
        create: [
          {
            title: 'Construindo a API',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Configurando o servidor Express',
                  description: 'Estrutura de pastas e primeira rota.',
                  order: 1,
                  videoUrl: VIDEOS.tearsOfSteel.url,
                  duration: VIDEOS.tearsOfSteel.duration,
                },
                {
                  title: 'Modelagem de dados com Prisma',
                  description: 'Definindo o schema e rodando migrations.',
                  order: 2,
                  videoUrl: VIDEOS.subaru.url,
                  duration: VIDEOS.subaru.duration,
                },
              ],
            },
          },
          {
            title: 'Autenticação e Segurança',
            order: 2,
            lessons: {
              create: [
                {
                  title: 'Autenticação com JWT',
                  description: 'Login, tokens e rotas protegidas.',
                  order: 1,
                  videoUrl: VIDEOS.volkswagen.url,
                  duration: VIDEOS.volkswagen.duration,
                },
                {
                  title: 'Boas práticas de segurança em APIs',
                  description: 'Rate limiting, headers seguros e validação de entrada.',
                  order: 2,
                  videoUrl: VIDEOS.grand.url,
                  duration: VIDEOS.grand.duration,
                },
              ],
            },
          },
        ],
      },
    },
  });

  const courseUx = await prisma.course.upsert({
    where: { slug: 'fundamentos-de-ux-ui-design' },
    update: {},
    create: {
      title: 'Fundamentos de UX/UI Design',
      slug: 'fundamentos-de-ux-ui-design',
      description:
        'Princípios de usabilidade, hierarquia visual e prototipação para criar interfaces que as pessoas realmente conseguem usar.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
      category: 'Design',
      level: 'INICIANTE',
      instructorId: instructorAna.id,
      modules: {
        create: [
          {
            title: 'Introdução ao Design de Interfaces',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'O que é UX e o que é UI',
                  description: 'Diferenças e como as duas disciplinas se complementam.',
                  order: 1,
                  videoUrl: VIDEOS.sintel.url,
                  duration: VIDEOS.sintel.duration,
                },
                {
                  title: 'Hierarquia visual e grid',
                  description: 'Organizando elementos para guiar o olhar do usuário.',
                  order: 2,
                  videoUrl: VIDEOS.forBiggerMeltdowns.url,
                  duration: VIDEOS.forBiggerMeltdowns.duration,
                },
                {
                  title: 'Prototipação e testes com usuários',
                  description: 'Validando ideias antes de escrever qualquer código.',
                  order: 3,
                  videoUrl: VIDEOS.bullrun.url,
                  duration: VIDEOS.bullrun.duration,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log('Seed: matriculando aluno demo e gerando progresso...');

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: demoStudent.id, courseId: courseReact.id } },
    update: {},
    create: { userId: demoStudent.id, courseId: courseReact.id },
  });

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: demoStudent.id, courseId: courseNode.id } },
    update: {},
    create: { userId: demoStudent.id, courseId: courseNode.id },
  });

  const reactLessons = await prisma.lesson.findMany({
    where: { module: { courseId: courseReact.id } },
    orderBy: [{ module: { order: 'asc' } }, { order: 'asc' }],
  });

  // Progresso parcial: duas primeiras aulas concluídas, terceira em andamento.
  for (const [index, lesson] of reactLessons.entries()) {
    if (index < 2) {
      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: demoStudent.id, lessonId: lesson.id } },
        update: {},
        create: {
          userId: demoStudent.id,
          lessonId: lesson.id,
          completed: true,
          completedAt: new Date(),
          watchedSeconds: lesson.duration,
        },
      });
    } else if (index === 2) {
      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: demoStudent.id, lessonId: lesson.id } },
        update: {},
        create: {
          userId: demoStudent.id,
          lessonId: lesson.id,
          completed: false,
          watchedSeconds: Math.floor(lesson.duration * 0.4),
        },
      });
    }
  }

  await prisma.comment.create({
    data: {
      content: 'Ótima explicação sobre JSX, ficou bem mais claro agora!',
      userId: demoStudent.id,
      lessonId: reactLessons[0].id,
    },
  });

  await prisma.note.create({
    data: {
      content: 'Lembrar: JSX é açúcar sintático para React.createElement().',
      videoTimestamp: 42,
      userId: demoStudent.id,
      lessonId: reactLessons[0].id,
    },
  });

  console.log('Seed concluído com sucesso.');
  console.log('Login de demonstração: demo@elearning.com / senha123');
  console.log('Login de instrutor:    ana.instrutora@elearning.com / senha123');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
