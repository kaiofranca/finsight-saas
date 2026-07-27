import { getUserDashboardSummary, getStatementAnalytics } from '../repositories/dashboard.repository.js';

/**
 * Obtém os agregados do dashboard consolidado do usuário
 * @param {string} userId UUID do usuário autenticado
 */
export const getDashboardSummaryService = async (userId) => {
    if (!userId) {
        throw new Error('User ID é obrigatório');
    }
    return await getUserDashboardSummary(userId);
};

/**
 * Obtém os dados analíticos de uma planilha para gráficos de BI
 * @param {string} statementId UUID da planilha
 * @param {string} userId UUID do usuário autenticado
 */
export const getStatementAnalyticsService = async (statementId, userId) => {
    if (!statementId || !userId) {
        throw new Error('Statement ID e User ID são obrigatórios');
    }
    const analytics = await getStatementAnalytics(statementId, userId);
    if (!analytics) {
        const error = new Error('Extrato não encontrado ou acesso não autorizado');
        error.statusCode = 404;
        throw error;
    }
    return analytics;
};
