// Union types da camada de aplicação — SQLite não suporta enum nativo no Prisma.
const ROLES = Object.freeze({ STUDENT: 'STUDENT', INSTRUCTOR: 'INSTRUCTOR' });
const LEVELS = Object.freeze({
  INICIANTE: 'INICIANTE',
  INTERMEDIARIO: 'INTERMEDIARIO',
  AVANCADO: 'AVANCADO',
});

module.exports = { ROLES, LEVELS };
