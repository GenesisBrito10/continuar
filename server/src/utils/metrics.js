/**
 * Middleware para coletar métricas de performance
 */
const performanceMetrics = (req, res, next) => {
  const start = Date.now();
  
  // Escutar o evento 'finish' para capturar quando a resposta é enviada
  res.on('finish', () => {
    const duration = Date.now() - start;
    const path = req.baseUrl + req.path;
    const method = req.method;
    const statusCode = res.statusCode;
    
    // Armazenar métricas para análise posterior
    storeMetric(path, method, statusCode, duration);
  });
  
  next();
};

/**
 * Armazena métricas para análise posterior
 * Em um ambiente de produção, isso seria integrado com uma ferramenta 
 * como Prometheus, CloudWatch, Datadog, etc.
 */
const metrics = {
  requests: {},
  errorRates: {},
  responseTimes: {}
};

function storeMetric(path, method, statusCode, duration) {
  const key = `${method}-${path}`;
  
  // Incrementa contador de requisições
  if (!metrics.requests[key]) metrics.requests[key] = 0;
  metrics.requests[key]++;
  
  // Armazena tempo de resposta
  if (!metrics.responseTimes[key]) metrics.responseTimes[key] = [];
  metrics.responseTimes[key].push(duration);
  
  // Limita o tamanho do array de tempos de resposta
  if (metrics.responseTimes[key].length > 100) {
    metrics.responseTimes[key].shift();
  }
  
  // Incrementa contador de erros para códigos 4xx e 5xx
  if (statusCode >= 400) {
    if (!metrics.errorRates[key]) metrics.errorRates[key] = 0;
    metrics.errorRates[key]++;
  }
}

/**
 * Calcula estatísticas de tempo de resposta
 */
function calculateResponseTimeStats(path) {
  const times = metrics.responseTimes[path];
  if (!times || times.length === 0) return null;
  
  const sum = times.reduce((a, b) => a + b, 0);
  const avg = sum / times.length;
  const sorted = [...times].sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const p99 = sorted[Math.floor(sorted.length * 0.99)];
  
  return {
    avg,
    p95,
    p99,
    min: sorted[0],
    max: sorted[sorted.length - 1]
  };
}

/**
 * Obtém todas as métricas coletadas
 */
function getMetrics() {
  const result = {
    totalRequests: 0,
    routes: {}
  };
  
  for (const key in metrics.requests) {
    const requests = metrics.requests[key];
    const errors = metrics.errorRates[key] || 0;
    const responseTimeStats = calculateResponseTimeStats(key);
    
    result.totalRequests += requests;
    result.routes[key] = {
      requests,
      errors,
      errorRate: errors / requests,
      responseTime: responseTimeStats
    };
  }
  
  return result;
}

module.exports = {
  performanceMetrics,
  getMetrics
};