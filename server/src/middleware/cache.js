const mcache = require('memory-cache');

/**
 * Middleware de cache para rotas Express
 * @param {number} duration - Tempo de duração do cache em segundos
 * @returns {function} - Middleware de Express
 */
const cache = (duration) => {
  return (req, res, next) => {
    // Ignora o cache para métodos não GET
    if (req.method !== 'GET') {
      return next();
    }

    const key = '__express__' + req.originalUrl || req.url;
    const cachedBody = mcache.get(key);
    
    if (cachedBody) {
      res.send(JSON.parse(cachedBody));
      return;
    }
    
    res.sendResponse = res.send;
    res.send = (body) => {
      mcache.put(key, typeof body === 'object' ? JSON.stringify(body) : body, duration * 1000);
      res.sendResponse(body);
    };
    next();
  };
};

/**
 * Função para criar um cache dinâmico com chave personalizada
 * @param {Function} keyGenerator - Função que gera a chave de cache
 * @param {number} duration - Tempo de duração do cache em segundos
 * @returns {function} - Middleware de Express
 */
const dynamicCache = (keyGenerator, duration) => {
  return (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = keyGenerator(req);
    const cachedBody = mcache.get(key);
    
    if (cachedBody) {
      res.send(JSON.parse(cachedBody));
      return;
    }
    
    res.sendResponse = res.send;
    res.send = (body) => {
      mcache.put(key, typeof body === 'object' ? JSON.stringify(body) : body, duration * 1000);
      res.sendResponse(body);
    };
    next();
  };
};

/**
 * Limpa o cache para um determinado padrão de chave
 * @param {string} pattern - Padrão de chave para limpar
 */
const clearCache = (pattern) => {
  const keys = mcache.keys();
  keys.forEach(key => {
    if (key.includes(pattern)) {
      mcache.del(key);
    }
  });
};

module.exports = {
  cache,
  dynamicCache,
  clearCache
};