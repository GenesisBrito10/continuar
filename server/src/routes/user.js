const express = require('express');
const axios = require('axios');
const httpStatus = require('http-status-codes');
const router = express.Router();
const logger = require('../config/logger');
const { dynamicCache } = require('../middleware/cache');
const { COLLECTION_NAME } = require('../config/constants');
// Cache personalizado para perfil do usuário (5 minutos)
const profileCache = dynamicCache((req) => {
  const ssid = req.headers.authorization?.replace('Bearer ', '') || 
             req.query.ssid || 
             req.headers['x-ssid'];
  return `profile_${ssid}`;
}, 5 * 60);

/**
 * Rota para buscar perfil do usuário
 * @route GET /api/user/profile
 */
router.get('/profile', async (req, res) => {
  const startTime = Date.now();
  try {
    // Pegar o ssid do header Authorization ou query parameter
    const ssid = req.headers.authorization?.replace('Bearer ', '') || 
                 req.query.ssid || 
                 req.headers['x-ssid'];

    if (!ssid) {
      logger.warn('Tentativa de acesso ao perfil sem token');
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Token de sessão não fornecido',
        message: 'É necessário fornecer o ssid para buscar o perfil'
      });
    }

    logger.debug('Buscando perfil do usuário');

    // Fazendo a requisição para a API da Atriun
    const response = await axios({
      method: 'GET',
      url: 'https://api.trade.atriunbroker.finance/v1/users/current/profile',
      headers: {
        'accept': '*/*',
        'accept-language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
        'origin': 'https://trade.atriunbroker.finance',
        'priority': 'u=1, i',
        'referer': 'https://trade.atriunbroker.finance/',
        'sec-ch-ua': '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-site',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
        'Cookie': `ssid=${ssid}`
      },
      timeout: 8000 // timeout de 8 segundos
    });

    // Log de sucesso com tempo de resposta
    const responseTime = Date.now() - startTime;
    logger.info('Perfil carregado com sucesso', { responseTime });

    // Retornando os dados do perfil
    return res.status(response.status).json(response.data);

  } catch (error) {
    const responseTime = Date.now() - startTime;
    logger.error('Erro ao buscar perfil', { 
      error: error.message, 
      responseTime,
      stack: error.stack 
    });

    // Tratamento detalhado de erros
    if (error.response) {
      logger.error('Erro da API de perfil', {
        status: error.response.status,
        data: error.response.data
      });

      // Se for 401, o token expirou ou é inválido
      if (error.response.status === 401) {
        return res.status(httpStatus.UNAUTHORIZED).json({
          error: 'Sessão expirada',
          message: 'Sua sessão expirou. Por favor, faça login novamente'
        });
      }

      return res.status(error.response.status).json({
        error: error.response.data?.error || 'Erro ao buscar perfil',
        message: error.response.data?.message || 'Não foi possível carregar o perfil do usuário'
      });
    }

    // Erro de conexão
    if (error.code === 'ECONNREFUSED') {
      return res.status(httpStatus.SERVICE_UNAVAILABLE).json({
        error: 'Serviço temporariamente indisponível',
        message: 'Não foi possível conectar ao servidor'
      });
    }

    // Erro genérico
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Erro interno do servidor',
      message: error.message || 'Erro desconhecido ao buscar perfil'
    });
  }
});

/**
 * Rota para buscar saldo da conta do usuário
 * @route POST /api/user/account/balance
 */
router.post('/balance', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(httpStatus.BAD_REQUEST).json({
      error: 'Credenciais ausentes',
      message: 'Email e senha são obrigatórios'
    });
  }

  try {
    // Exemplo de chamada à API externa para buscar saldo
    const response = await axios.post(
      'https://quadcode.eaglecopy.com.br/api/account/balance',
      { email, password },
      { headers: { 'Content-Type': 'application/json' }, timeout: 8000 }
    );

    return res.status(response.status).json(response.data.balances);
  } catch (error) {
    logger.error('[account/balance] Erro ao buscar saldo', {
      error: error.message,
      stack: error.stack
    });

    if (error.response) {
      return res.status(error.response.status).json({
        error: error.response.data?.error || 'Erro ao buscar saldo',
        message: error.response.data?.message || 'Não foi possível carregar o saldo da conta'
      });
    }

    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Erro interno do servidor',
      message: error.message || 'Erro desconhecido ao buscar saldo'
    });
  }
});

/**
 * Rota para buscar histórico de ordens do usuário
 * @route GET /api/order/history
 * @query email, collection
 */
router.get('/history', async (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(httpStatus.BAD_REQUEST).json({
      error: 'Parâmetros ausentes',
      message: 'Email e collection são obrigatórios'
    });
  }

  try {
    // Exemplo de chamada à API ou banco de dados para buscar histórico de ordens
    const response = await axios.get(
      'https://quadcode.eaglecopy.com.br/api/order/history',
      {
        params: { email, collection: COLLECTION_NAME },
        timeout: 8000
      }
    );

    // Transformar os dados para retornar apenas o necessário com novos nomes de chaves
    const transformedData = response.data.map(item => ({
      id: item._id,
      data: {
        value: item.payload.pnl, 
        timestamp: item.payload.closeTime || item.createdAt, 
        asset: item.payload.active.name,
             
        orderType: item.payload.direction, 
        amount: item.payload.invest 
      }
    }));

    return res.status(response.status).json(transformedData);
  } catch (error) {
    logger.error('[order/history] Erro ao buscar histórico de ordens', {
      error: error.message,
      stack: error.stack
    });

    if (error.response) {
      return res.status(error.response.status).json({
        error: error.response.data?.error || 'Erro ao buscar histórico',
        message: error.response.data?.message || 'Não foi possível carregar o histórico de ordens'
      });
    }

    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Erro interno do servidor',
      message: error.message || 'Erro desconhecido ao buscar histórico'
    });
  }
});

module.exports = router;