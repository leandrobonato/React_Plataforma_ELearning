const { Router } = require('express');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const requireEnrollment = require('../middleware/requireEnrollment');

const router = Router();

router.get(
  '/:lessonId',
  authenticate,
  requireEnrollment,
  asyncHandler(async (req, res) => {
    const progress = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: req.user.id, lessonId: req.lesson.id } },
    });

    res.json({ lesson: req.lesson, progress: progress || null });
  })
);

router.put(
  '/:lessonId/progress',
  authenticate,
  requireEnrollment,
  validate(
    z.object({
      watchedSeconds: z.number().int().min(0),
      completed: z.boolean().optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const { watchedSeconds, completed } = req.body;

    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: req.user.id, lessonId: req.lesson.id } },
      update: {
        watchedSeconds: Math.max(watchedSeconds, 0),
        ...(completed !== undefined
          ? { completed, completedAt: completed ? new Date() : null }
          : {}),
      },
      create: {
        userId: req.user.id,
        lessonId: req.lesson.id,
        watchedSeconds,
        completed: Boolean(completed),
        completedAt: completed ? new Date() : null,
      },
    });

    res.json({ progress });
  })
);

router.get(
  '/:lessonId/comments',
  authenticate,
  requireEnrollment,
  asyncHandler(async (req, res) => {
    const comments = await prisma.comment.findMany({
      where: { lessonId: req.lesson.id },
      include: { user: { select: { id: true, name: true, avatarColor: true } } },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ comments });
  })
);

router.post(
  '/:lessonId/comments',
  authenticate,
  requireEnrollment,
  validate(z.object({ content: z.string().trim().min(1).max(2000) })),
  asyncHandler(async (req, res) => {
    const comment = await prisma.comment.create({
      data: { content: req.body.content, userId: req.user.id, lessonId: req.lesson.id },
      include: { user: { select: { id: true, name: true, avatarColor: true } } },
    });
    res.status(201).json({ comment });
  })
);

router.get(
  '/:lessonId/notes',
  authenticate,
  requireEnrollment,
  asyncHandler(async (req, res) => {
    const notes = await prisma.note.findMany({
      where: { lessonId: req.lesson.id, userId: req.user.id },
      orderBy: { videoTimestamp: 'asc' },
    });
    res.json({ notes });
  })
);

router.post(
  '/:lessonId/notes',
  authenticate,
  requireEnrollment,
  validate(
    z.object({
      content: z.string().trim().min(1).max(2000),
      videoTimestamp: z.number().int().min(0).default(0),
    })
  ),
  asyncHandler(async (req, res) => {
    const note = await prisma.note.create({
      data: {
        content: req.body.content,
        videoTimestamp: req.body.videoTimestamp,
        userId: req.user.id,
        lessonId: req.lesson.id,
      },
    });
    res.status(201).json({ note });
  })
);

router.delete(
  '/:lessonId/notes/:noteId',
  authenticate,
  requireEnrollment,
  asyncHandler(async (req, res) => {
    const note = await prisma.note.findUnique({ where: { id: req.params.noteId } });
    if (!note || note.userId !== req.user.id || note.lessonId !== req.lesson.id) {
      return res.status(404).json({ error: 'Nota não encontrada' });
    }
    await prisma.note.delete({ where: { id: note.id } });
    res.status(204).send();
  })
);

module.exports = router;
