import api from './api.js';

/**
 * Busca o resumo consolidado de métricas gerais do usuário autenticado.
 * @returns {Promise<Object>} Dados contendo totalVolume, netBalance, totalTransactions e processedStatementsCount
 */
export const getDashboardSummary = async () => {
  const response = await api.get('/api/dashboard/summary');
  return response.data;
};

/**
 * Busca o detalhamento analítico e séries de BI de uma planilha por ID.
 * @param {string} statementId UUID da planilha
 * @returns {Promise<Object>} Dados de KPIs e séries temporais/gráficos
 */
export const getStatementAnalytics = async (statementId) => {
  const response = await api.get(`/api/statements/${statementId}/analytics`);
  return response.data;
};
