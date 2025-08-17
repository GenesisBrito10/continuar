const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const httpStatus = require('http-status-codes');
const fs = require('fs');
require('express-async-errors');
require('dotenv').config();

// Importar configurações e middlewares
const logger = require('./src/config/logger');
const { performanceMetrics } = require('./src/utils/metrics');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');

// Importar rotas
const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/user');
const systemRoutes = require('./src/routes/system');
const orderRoutes = require('./src/routes/order'); 

// Configuração do Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // limite por IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: httpStatus.TOO_MANY_REQUESTS,
    error: 'Muitas requisições',
    message: 'Por favor, tente novamente mais tarde'
  }
});

// Inicialização do Express
const app = express();
const PORT = process.env.PORT || 3009;

// Middlewares globais
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

// Middleware de métricas para todas as rotas
app.use(performanceMetrics);

// Rate limiting
app.use('/api/', apiLimiter);

// Montagem das rotas
app.use('/api', systemRoutes);
app.use('/api', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/order', orderRoutes);

// Rota de health check - também acessível sem /api prefix
app.use('/health', systemRoutes);

// Middleware para rotas não encontradas
app.use(notFoundHandler);

// Middleware de erro global
app.use(errorHandler);

// Criação de pasta para logs
if (!fs.existsSync('logs')) {
  fs.mkdirSync('logs');
}

// Monitoramento de eventos não tratados
process.on('uncaughtException', (error) => {
  logger.error('Exceção não tratada', { error: error.message, stack: error.stack });
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Rejeição não tratada', { reason, stack: reason?.stack });
});

// Captura de eventos de término para encerramento gracioso
process.on('SIGTERM', () => {
  logger.info('SIGTERM recebido. Encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT recebido. Encerrando servidor...');
  process.exit(0);
});

// Iniciando o servidor
app.listen(PORT, () => {
  logger.info(`🚀 Servidor proxy rodando na porta ${PORT}`, {
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version
  });
});