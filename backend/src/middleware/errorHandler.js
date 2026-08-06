const AppError = require('../utils/AppError');

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err.name === 'ZodError') {
    return res.status(400).json({ error: 'Dados inválidos', details: err.issues });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Registro já existe (violação de unicidade)' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

module.exports = errorHandler;
