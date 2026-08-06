const { Router } = require('express');
const { z } = require('zod');
const slugify = require('../lib/slugify');
const prisma = require('../lib/prisma');
const { verifyToken } = require('../lib/jwt');
const { ROLES, LEVELS } = require('../lib/enums');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const AppError = require('../utils/AppError');
const { authenticate, requireRole } = require('../middleware/auth');

const router = Router();

async function courseProgressSummary(courseId, userId) {
  const lessons = await prisma.lesson.findMany({
    where: { module: { courseId } },
    select: { id: true },
  });
  const totalLessons = lessons.length;
  if (totalLessons === 0 || !userId) return { totalLessons, completedLessons: 0, percent: 0 };

  const completedLessons = await prisma.lessonProgress.count({
    where: { userId, completed: true, lessonId: { in: lessons.map((l) => l.id) } },
  });

  return {
    totalLessons,
    completedLessons,
    percent: Math.round((completedLessons / totalLessons) * 100),
  };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category } = req.query;
    const courses = await prisma.course.findMany({
      where: { published: true, ...(category ? { category: String(category) } : {}) },
      include: {
        instructor: { select: { id: true, name: true, avatarColor: true } },
        modules: { include: { lessons: { select: { id: true, duration: true } } } },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const result = courses.map((course) => {
      const lessons = course.modules.flatMap((m) => m.lessons);
      const { modules, _count, ...rest } = course;
      return {
        ...rest,
        totalLessons: lessons.length,
        totalDuration: lessons.reduce((acc, l) => acc + l.duration, 0),
        studentsCount: _count.enrollments,
      };
    });

    res.json({ courses: result });
  })
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const course = await prisma.course.findUnique({
      where: { slug: req.params.slug },
      include: {
        instructor: { select: { id: true, name: true, avatarColor: true } },
        modules: {
          orderBy: { order: 'asc' },
          include: { lessons: { orderBy: { order: 'asc' } } },
        },
      },
    });
    if (!course) throw new AppError('Curso não encontrado', 404);

    let isEnrolled = false;
    let progress = { totalLessons: 0, completedLessons: 0, percent: 0 };
    let completedLessonIds = new Set();

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const payload = verifyToken(authHeader.slice(7));
        const enrollment = await prisma.enrollment.findUnique({
          where: { userId_courseId: { userId: payload.sub, courseId: course.id } },
        });
        isEnrolled = Boolean(enrollment);
        progress = await courseProgressSummary(course.id, payload.sub);

        if (isEnrolled) {
          const completedRows = await prisma.lessonProgress.findMany({
            where: { userId: payload.sub, completed: true, lesson: { module: { courseId: course.id } } },
            select: { lessonId: true },
          });
          completedLessonIds = new Set(completedRows.map((r) => r.lessonId));
        }
      } catch {
        // token ausente/expirado: segue como visitante não autenticado
      }
    }

    // vídeo só é exposto para quem está matriculado (ou instrutor dono do curso)
    const modules = course.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => ({
        ...lesson,
        videoUrl: isEnrolled ? lesson.videoUrl : null,
        completed: completedLessonIds.has(lesson.id),
      })),
    }));

    res.json({ course: { ...course, modules }, isEnrolled, progress });
  })
);

router.post(
  '/',
  authenticate,
  requireRole(ROLES.INSTRUCTOR),
  validate(
    z.object({
      title: z.string().trim().min(3).max(120),
      description: z.string().trim().min(10),
      thumbnailUrl: z.string().url(),
      category: z.string().trim().min(2),
      level: z.enum([LEVELS.INICIANTE, LEVELS.INTERMEDIARIO, LEVELS.AVANCADO]).default(LEVELS.INICIANTE),
    })
  ),
  asyncHandler(async (req, res) => {
    const { title, description, thumbnailUrl, category, level } = req.body;
    const slug = await slugify(title, prisma);

    const course = await prisma.course.create({
      data: { title, slug, description, thumbnailUrl, category, level, instructorId: req.user.id },
    });

    res.status(201).json({ course });
  })
);

router.post(
  '/:id/enroll',
  authenticate,
  requireRole(ROLES.STUDENT),
  asyncHandler(async (req, res) => {
    const course = await prisma.course.findUnique({ where: { id: req.params.id } });
    if (!course) throw new AppError('Curso não encontrado', 404);

    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: req.user.id, courseId: course.id } },
      update: {},
      create: { userId: req.user.id, courseId: course.id },
    });

    res.status(201).json({ enrollment });
  })
);

router.get(
  '/me/enrolled',
  authenticate,
  asyncHandler(async (req, res) => {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.id },
      include: {
        course: {
          include: { instructor: { select: { name: true } }, modules: { include: { lessons: { select: { id: true } } } } },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });

    const result = await Promise.all(
      enrollments.map(async (enr) => {
        const progress = await courseProgressSummary(enr.course.id, req.user.id);
        const { modules, ...courseRest } = enr.course;
        return { ...courseRest, enrolledAt: enr.enrolledAt, progress };
      })
    );

    res.json({ courses: result });
  })
);

module.exports = router;
