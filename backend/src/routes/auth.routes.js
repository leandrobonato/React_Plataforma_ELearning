const { Router } = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { signToken } = require('../lib/jwt');
const { ROLES } = require('../lib/enums');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const AppError = require('../utils/AppError');
const { authenticate } = require('../middleware/auth');

const router = Router();

const AVATAR_COLORS = ['#6366f1', '#ec4899', '#22c55e', '#f97316', '#0ea5e9', '#a855f7'];

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nome muito curto').max(80),
  email: z.string().trim().toLowerCase().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter ao menos 6 caracteres'),
  role: z.enum([ROLES.STUDENT, ROLES.INSTRUCTOR]).default(ROLES.STUDENT),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('E-mail inválido'),
  password: z.string().min(1, 'Senha obrigatória'),
});

function toPublicUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AppError('Já existe uma conta com este e-mail', 409);

    const passwordHash = await bcrypt.hash(password, 10);
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await prisma.user.create({
      data: { name, email, passwordHash, role, avatarColor },
    });

    const token = signToken({ sub: user.id });
    res.status(201).json({ token, user: toPublicUser(user) });
  })
);

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError('E-mail ou senha inválidos', 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError('E-mail ou senha inválidos', 401);

    const token = signToken({ sub: user.id });
    res.json({ token, user: toPublicUser(user) });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ user: toPublicUser(req.user) });
  })
);

module.exports = router;
