// Coleção base para uso em rotas
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'eaglecopy';
/**
 * Headers padrão para todas as requisições para a API externa
 */
const defaultHeaders = {
  'accept': 'application/json',
  'accept-language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
  'content-type': 'application/json',
  'sec-fetch-dest': 'empty',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'same-site'
};

module.exports = {
  COLLECTION_NAME,
  defaultHeaders
};