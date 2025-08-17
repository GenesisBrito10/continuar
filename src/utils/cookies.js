/**
 * Utilitário para gerenciar os cookies de afiliados
 */

// Valores padrão para os cookies de afiliados
const defaultAffiliateData = {
  aff: '753918',
  afftrack: 'eaglecopy',
  retrack: '',
  affextra: '',
  aff_ts: '2025-08-08T12:00:08.536Z',
  aff_model: 'revenue',
};

/**
 * Obtém a string de cookies de afiliados para uso em headers
 * @returns {string} String de cookies formatada
 */
export function getAffiliateCookies() {
  // Você pode implementar lógica para buscar cookies dinâmicos
  // Por exemplo, de localStorage ou de um estado global da aplicação
  
  // Por enquanto, retornando valores estáticos
  return Object.entries(defaultAffiliateData)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
}

/**
 * Obtém todos os dados de cookies de afiliados
 * @returns {Object} Objeto com os dados de afiliados
 */
export function getAffiliateData() {
  // No futuro, pode buscar de um estado global ou configuração
  return { ...defaultAffiliateData };
}

/**
 * Atualiza os dados de cookies de afiliados
 * @param {Object} newData Novos dados para os cookies
 */
export function updateAffiliateData(newData) {
  // Aqui você poderia implementar lógica para salvar em localStorage
  // ou atualizar um estado global da aplicação
  console.log('Atualizando dados de afiliados:', newData);
  // Por enquanto apenas logamos, mas você pode expandir esta função
}