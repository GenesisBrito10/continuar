// Arquivo de configuração base do axios para uso no backend Node.js
const axios = require('axios');

const api = axios.create({
  baseURL: process.env.AXIOS_BASE_URL || 'https://quadcode.eaglecopy.com.br',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

module.exports = api;
