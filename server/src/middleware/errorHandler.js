const httpStatus = require('http-status-codes');
const logger = require('../config/logger');

/**
 * Middleware para tratar erros globais
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Erro não tratado', { 
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip
  });
  
  res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'production' ? 
      'Ocorreu um erro inesperado' : err.message,
    requestId: req.id // Útil para debug e rastreamento de erros
  });
};

/**
 * Middleware para rotas não encontradas
 */
const notFoundHandler = (req, res) => {
  logger.warn('Rota não encontrada', { path: req.path, method: req.method });
  res.status(httpStatus.NOT_FOUND).json({
    error: 'Rota não encontrada',
    message: `A rota ${req.method} ${req.path} não existe`
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
};