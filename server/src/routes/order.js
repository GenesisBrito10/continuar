const express = require('express');
const axios = require('axios');
const httpStatus = require('http-status-codes');
const router = express.Router();
const logger = require('../config/logger');
const { COLLECTION_NAME } = require('../config/constants');
// POST /op
router.post('/op', async (req, res) => {
    // Recebe os parâmetros com nomes diferentes
    const {
        moeda,        // assetName
        valorOperacao,    // operationValue
        direcao,          // direction
        tipoConta,        // account_type
        periodo,          // period
        email,     // email
        password      // password
    } = req.body;

    try {
        // Faz POST para a rota /api/trade/digital/buy com os nomes originais
        const response = await axios.post('https://quadcode.eaglecopy.com.br/api/trade/digital/buy', {
            assetName: moeda,
            operationValue: valorOperacao,
            direction: direcao,
            account_type: tipoConta,
            period: periodo,
            email: email,
            password: password
        });

        res.json({
            success: true,
            message: 'Operação enviada com sucesso!',
            data: response.data
        });
    } catch (error) {
        logger.error('Erro ao enviar operação:', error.message);
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Erro ao enviar operação.',
            error: error.message
        });
    }
});

router.get('/check-order', async (req, res) => {
    // Recebe os parâmetros como id_order e id (para aparecer assim no F12), mas mapeia para os nomes originais para a quadcode
    const { email, password, id_order, id } = req.query;
    // Para compatibilidade, aceita também orderId e uniqueId, mas prioriza id_order e id
    const finalOrderId = id_order || req.query.orderId;
    const finalUniqueId = id || req.query.uniqueId;
    try {
        const response = await axios.get('https://quadcode.eaglecopy.com.br/api/order', {
            params: {
                email,
                password,
                orderId: finalOrderId, // Envia para quadcode como orderId
                uniqueId: finalUniqueId, // Envia para quadcode como uniqueId
                collection: COLLECTION_NAME
            },
            headers: {
                'sec-ch-ua-platform': '"Windows"',
                'Referer': 'http://localhost:8050/',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/plain, */*',
                'sec-ch-ua': '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
                'Content-Type': 'application/json',
                'sec-ch-ua-mobile': '?0'
            },
            timeout: 70000
        });
        res.json({
            success: true,
            message: 'Consulta de ordem realizada com sucesso!',
            data: response.data
        });
    } catch (error) {
        logger.error('Erro ao consultar ordem:', error.message);
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Erro ao consultar ordem.',
            error: error.message
        });
    }
});

module.exports = router;