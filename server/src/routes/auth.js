const express = require('express');
const axios = require('../config/axios');
const httpStatus = require('http-status-codes');
const router = express.Router();
const logger = require('../config/logger');
const { defaultHeaders } = require('../config/constants');

/**
 * Rota de login
 * @route POST /api/login
 */
router.post('/login', async (req, res) => {
  const startTime = Date.now();
  try {
    const { identifier, password } = req.body;
    logger.debug('Tentativa de login', { identifier });

    if (!identifier || !password) {
      logger.warn('Tentativa de login sem credenciais completas');
      return res.status(httpStatus.BAD_REQUEST).json({
        error: 'E-mail e senha são obrigatórios',
        message: 'E-mail e senha são obrigatórios'
      });
    }

    // Fazendo a requisição para a API da Atriun
    const response = await axios({
      method: 'POST',
      url: 'https://api.trade.atriunbroker.finance/v2/login',
      headers: defaultHeaders,
      data: {
        identifier,
        password
      },
      timeout: 10000 // timeout de 10 segundos
    });

    // Log de sucesso com tempo de resposta
    const responseTime = Date.now() - startTime;
    logger.info('Login realizado com sucesso', { identifier, responseTime });

    // Retornando a resposta completa para o cliente
    return res.status(response.status).json(response.data);

  } catch (error) {
    const responseTime = Date.now() - startTime;
    logger.error('Erro no proxy de login', { 
      error: error.message, 
      responseTime,
      stack: error.stack 
    });
    
    // Tratamento detalhado de erros
    if (error.response) {
      // Log estruturado do erro
      logger.error('Erro da API de login', {
        status: error.response.status,
        data: error.response.data
      });
      
      // Retornar a estrutura completa de erro da API
      const errorResponse = {
        ...error.response.data,
        status: error.response.status
      };
      
      // Garantir que sempre há uma mensagem de erro
      if (!errorResponse.error && !errorResponse.message) {
        errorResponse.message = 'Credenciais inválidas';
      }
      
      return res.status(error.response.status).json(errorResponse);
    }
    
    // Erro de conexão com a API
    if (error.code === 'ECONNREFUSED') {
      return res.status(httpStatus.SERVICE_UNAVAILABLE).json({
        error: 'Serviço temporariamente indisponível',
        message: 'Não foi possível conectar ao servidor de autenticação'
      });
    }
    
    // Timeout
    if (error.code === 'ECONNABORTED') {
      return res.status(httpStatus.GATEWAY_TIMEOUT).json({
        error: 'Timeout na requisição',
        message: 'O servidor demorou muito para responder'
      });
    }

    // Erro genérico
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Erro interno do servidor',
      message: error.message || 'Erro desconhecido ao processar login'
    });
  }
});

/**
 * Rota de registro
 * @route POST /api/register
 */
router.post('/register', async (req, res) => {
  const startTime = Date.now();
  try {
    const { 
      identifier, 
      password, 
      first_name, 
      last_name,
      country_id,
      timezone,
      application_id // ID da aplicação que está fazendo o registro
    } = req.body;

    logger.debug('Tentativa de registro', { identifier, application_id });

    // Validação dos campos obrigatórios
    if (!identifier || !password || !first_name || !last_name || !country_id) {
      const missingFields = {};
      if (!identifier) missingFields.identifier = 'E-mail é obrigatório';
      if (!password) missingFields.password = 'Senha é obrigatória';
      if (!first_name) missingFields.first_name = 'Nome é obrigatório';
      if (!last_name) missingFields.last_name = 'Sobrenome é obrigatório';
      if (!country_id) missingFields.country_id = 'País é obrigatório';

      logger.warn('Tentativa de registro com campos incompletos', { missingFields });
      
      return res.status(httpStatus.BAD_REQUEST).json({
        error: 'Todos os campos são obrigatórios',
        message: 'Todos os campos são obrigatórios',
        fields: {
          identifier: !identifier ? 'E-mail é obrigatório' : null,
          password: !password ? 'Senha é obrigatória' : null,
          first_name: !first_name ? 'Nome é obrigatório' : null,
          last_name: !last_name ? 'Sobrenome é obrigatório' : null,
          country_id: !country_id ? 'País é obrigatório' : null
        }
      });
    }

    // Dados para enviar à API
    const registerData = {
      identifier,
      password,
      first_name,
      last_name,
      country_id,
      timezone: timezone || 'America/Sao_Paulo', // Timezone padrão se não fornecido
      accepted: ['terms', 'privacy policy'] // Aceitação obrigatória dos termos
    };

    // Adicionar informações da aplicação origem, se fornecidas
    if (application_id) {
      registerData.metadata = { application_id };
    }

    // Preparando headers com cookies se fornecidos pelo frontend
    let headers = { ...defaultHeaders };
    if (req.headers.cookie) {
      logger.debug('Usando cookies fornecidos pelo frontend');
      headers.cookie = req.headers.cookie;
    }

    // Fazendo a requisição para a API da Atriun
    const response = await axios({
      method: 'POST',
      url: 'https://api.trade.atriunbroker.finance/v3/users/register',
      headers: headers,
      data: registerData,
      timeout: 15000 // timeout de 15 segundos para registro que pode demorar mais
    });
    
    logger.debug('Headers da requisição:', { 
      sentHeaders: headers,
      receivedCookies: req.headers.cookie 
    });

    // Log de sucesso com tempo de resposta
    const responseTime = Date.now() - startTime;
    logger.info('Registro realizado com sucesso', { 
      identifier, 
      responseTime,
      application_id: application_id || 'não especificado'
    });

    // Retornando a resposta completa para o cliente
    return res.status(response.status).json(response.data);

  } catch (error) {
    const responseTime = Date.now() - startTime;
    logger.error('Erro no proxy de registro', { 
      error: error.message, 
      responseTime,
      stack: error.stack 
    });

    // Tratamento detalhado de erros
    if (error.response) {
      logger.error('Erro da API de registro', {
        status: error.response.status,
        data: error.response.data
      });
      
      // Retornar a estrutura completa de erro da API
      const errorResponse = {
        ...error.response.data,
        status: error.response.status
      };
      
      // Garantir que sempre há uma mensagem de erro
      if (!errorResponse.error && !errorResponse.message) {
        errorResponse.message = 'Erro ao processar registro';
      }
      
      return res.status(error.response.status).json(errorResponse);
    }
    
    // Erro de conexão com a API
    if (error.code === 'ECONNREFUSED') {
      return res.status(httpStatus.SERVICE_UNAVAILABLE).json({
        error: 'Serviço temporariamente indisponível',
        message: 'Não foi possível conectar ao servidor de registro'
      });
    }
    
    // Timeout
    if (error.code === 'ECONNABORTED') {
      return res.status(httpStatus.GATEWAY_TIMEOUT).json({
        error: 'Timeout na requisição',
        message: 'O servidor demorou muito para responder'
      });
    }

    // Erro genérico
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Erro interno do servidor',
      message: error.message || 'Erro desconhecido ao processar registro'
    });
  }
});

/**
 * Rota para iniciar o game (proxy para /api/login/start)
 * @route POST /api/game
 */
router.post('/game', async (req, res) => {
  const startTime = Date.now();
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(httpStatus.BAD_REQUEST).json({
        error: 'E-mail e senha são obrigatórios',
        message: 'E-mail e senha são obrigatórios'
      });
    }

    const response = await axios.post('/api/login/start', {
      email,
      password
    });

    const responseTime = Date.now() - startTime;
    logger.info('Game login iniciado com sucesso', { email, responseTime });

    return res.status(response.status).json(response.data);

  } catch (error) {
    const responseTime = Date.now() - startTime;
    logger.error('Erro ao iniciar game login', {
      error: error.message,
      responseTime,
      stack: error.stack
    });

    if (error.response) {
      const errorResponse = {
        ...error.response.data,
        status: error.response.status
      };
      if (!errorResponse.error && !errorResponse.message) {
        errorResponse.message = 'Credenciais inválidas';
      }
      return res.status(error.response.status).json(errorResponse);
    }

    if (error.code === 'ECONNREFUSED') {
      return res.status(httpStatus.SERVICE_UNAVAILABLE).json({
        error: 'Serviço temporariamente indisponível',
        message: 'Não foi possível conectar ao servidor de game login'
      });
    }

    if (error.code === 'ECONNABORTED') {
      return res.status(httpStatus.GATEWAY_TIMEOUT).json({
        error: 'Timeout na requisição',
        message: 'O servidor demorou muito para responder'
      });
    }

    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Erro interno do servidor',
      message: error.message || 'Erro desconhecido ao processar login do game'
    });
  }
});

module.exports = router;