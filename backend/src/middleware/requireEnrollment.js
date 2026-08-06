const prisma = require('../lib/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('./asyncHandler');

// Carrega a aula (com o curso) em req.lesson e garante que só quem está
// matriculado (ou o instrutor dono do curso) acesse vídeo/progresso/notas.
const requireEnrollment = asyncHandler(async (req, res, next) => {
  const lesson = await prisma.lesson.findUnique({
    where: { id: req.params.lessonId },
    include: { module: { include: { course: true } } },
  });
  if (!lesson) throw new AppError('Aula não encontrada', 404);

  const course = lesson.module.course;
  const isOwner = course.instructorId === req.user.id;

  if (!isOwner) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId: course.id } },
    });
    if (!enrollment) throw new AppError('Você precisa estar matriculado neste curso para acessar esta aula', 403);
  }

  req.lesson = lesson;
  req.course = course;
  next();
});

module.exports = requireEnrollment;
