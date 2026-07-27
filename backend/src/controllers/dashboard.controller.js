import { getDashboardSummaryService, getStatementAnalyticsService } from '../services/dashboard.service.js';

export const getDashboardSummaryController = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) {
            return res.status(401).json({ error: 'Usuário não autenticado.' });
        }

        const summary = await getDashboardSummaryService(userId);
        return res.status(200).json(summary);
    } catch (error) {
        console.error('Erro ao buscar resumo do dashboard:', error);
        return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};

export const getStatementAnalyticsController = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) {
            return res.status(401).json({ error: 'Usuário não autenticado.' });
        }

        const { id } = req.params;
        const analytics = await getStatementAnalyticsService(id, userId);
        return res.status(200).json(analytics);
    } catch (error) {
        if (error.statusCode === 404) {
            return res.status(404).json({ error: error.message });
        }
        console.error('Erro ao buscar analíticos da planilha:', error);
        return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};
