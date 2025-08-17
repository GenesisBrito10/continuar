const winston = require('winston');
const { format, transports } = winston;
const { combine, timestamp, printf, colorize } = format;
require('winston-daily-rotate-file');

// Formato personalizado para logs
const logFormat = printf(({ level, message, timestamp, ...metadata }) => {
  let meta = Object.keys(metadata).length ? JSON.stringify(metadata, null, 2) : '';
  return `[${timestamp}] ${level.toUpperCase()}: ${message} ${meta}`;
});

// Configuração do logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), logFormat)
    }),
    new winston.transports.DailyRotateFile({
      filename: 'logs/application-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new winston.transports.DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '20m',
      maxFiles: '14d'
    })
  ],
  exitOnError: false
});

module.exports = logger;