const { verifyToken } = require('../lib/jwt');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const asyncHandler = require('./asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Token de autenticação ausente', 401);
  }

  const token = header.slice('Bearer '.length);
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError('Token inválido ou expirado', 401);
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new AppError('Usuário não encontrado', 401);

  req.user = user;
  next();
});

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError('Você não tem permissão para esta ação', 403);
  }
  next();
};

module.exports = { authenticate, requireRole };
