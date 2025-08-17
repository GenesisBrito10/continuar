const express = require('express');
const httpStatus = require('http-status-codes');
const router = express.Router();
const logger = require('../config/logger');
const { cache } = require('../middleware/cache');
const { getMetrics } = require('../utils/metrics');

/**
 * Rota de health check (com cache de 30 segundos)
 * @route GET /health
 */
router.get('/health', cache(30), (req, res) => {
  logger.info('Health check executado');
  res.status(httpStatus.OK).json({
    status: 'ok',
    message: 'Servidor proxy está funcionando',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

/**
 * Rota de teste (com cache de 60 segundos)
 * @route GET /api/test
 */
router.get('/test', cache(60), (req, res) => {
  logger.debug('Rota de teste acessada');
  res.status(httpStatus.OK).json({
    message: 'API de proxy funcionando corretamente',
    endpoints: {
      login: 'POST /api/login',
      register: 'POST /api/register',
      profile: 'GET /api/user/profile',
      health: 'GET /health'
    },
    version: '1.0.0'
  });
});

/**
 * Rota para exibir métricas do sistema
 * @route GET /api/metrics
 */
router.get('/metrics', (req, res) => {
  logger.debug('Acesso às métricas do sistema');
  res.status(httpStatus.OK).json(getMetrics());
});

router.get('/server-time', (req, res) => {
  res.json({ time: new Date().toISOString() });
});

module.exports = router;