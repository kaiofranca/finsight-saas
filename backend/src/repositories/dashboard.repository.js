import pool from '../config/db.js';

/**
 * Obtém o resumo consolidado de métricas para o dashboard de um usuário especifico.
 * @param {string} userId UUID do usuário autenticado
 * @returns {Promise<Object>} Dados agregados (volume, balanço, transações, extratos)
 */
export const getUserDashboardSummary = async (userId) => {
    // 1. Contagem de extratos concluídos
    const statementsResult = await pool.query(
        `SELECT COUNT(*)::int AS processed_count
         FROM statements
         WHERE user_id = $1 AND status = 'completed';`,
        [userId]
    );
    const processedStatementsCount = statementsResult.rows[0]?.processed_count || 0;

    // 2. Agregação de transações de fluxo de caixa (receitas/entradas vs despesas/saídas)
    const txResult = await pool.query(
        `SELECT 
            COALESCE(SUM(CASE WHEN LOWER(type) IN ('receita', 'income', 'inflow', 'entrada', 'receitas', 'crédito', 'credito') THEN amount ELSE 0 END), 0)::numeric AS total_inflow,
            COALESCE(SUM(CASE WHEN LOWER(type) IN ('despesa', 'expense', 'outflow', 'saida', 'saída', 'despesas', 'débito', 'debito') THEN amount ELSE 0 END), 0)::numeric AS total_outflow,
            COUNT(*)::int AS tx_count
         FROM transactions
         WHERE user_id = $1;`,
        [userId]
    );
    const txData = txResult.rows[0] || { total_inflow: '0', total_outflow: '0', tx_count: 0 };
    const totalInflow = parseFloat(txData.total_inflow);
    const totalOutflow = parseFloat(txData.total_outflow);
    const txCount = parseInt(txData.tx_count, 10);

    // 3. Agregação de relatórios de faturamento
    const billingResult = await pool.query(
        `SELECT 
            COALESCE(SUM(total_notes), 0)::int AS total_notes
         FROM billing_reports
         WHERE user_id = $1;`,
        [userId]
    );
    const totalNotes = billingResult.rows[0]?.total_notes || 0;

    const totalVolume = totalInflow + totalOutflow;
    const netBalance = totalInflow - totalOutflow;
    const totalTransactions = txCount + totalNotes;

    return {
        totalVolume,
        netBalance,
        totalTransactions,
        processedStatementsCount
    };
};

/**
 * Obtém dados detalhados analíticos para uma planilha específica pertencente ao usuário.
 * @param {string} statementId UUID da planilha/extrato
 * @param {string} userId UUID do usuário autenticado
 */
export const getStatementAnalytics = async (statementId, userId) => {
    // 1. Busca os metadados do extrato garantindo pertencimento ao user_id
    const statementRes = await pool.query(
        `SELECT id, original_filename, type, status, created_at
         FROM statements
         WHERE id = $1 AND user_id = $2;`,
        [statementId, userId]
    );

    if (statementRes.rows.length === 0) {
        return null;
    }

    const statement = statementRes.rows[0];

    if (statement.type === 'cash_flow') {
        const txRes = await pool.query(
            `SELECT id, TO_CHAR(transaction_date, 'YYYY-MM-DD') AS formatted_date, description, amount, type, notes
             FROM transactions
             WHERE statement_id = $1 AND user_id = $2
             ORDER BY transaction_date ASC;`,
            [statementId, userId]
        );

        let totalInflow = 0;
        let totalOutflow = 0;
        const timeSeriesMap = {};
        const costCenterMap = {};

        const receitaTypes = ['receita', 'income', 'inflow', 'entrada', 'receitas', 'crédito', 'credito'];

        txRes.rows.forEach(row => {
            const amt = parseFloat(row.amount);
            const isReceita = receitaTypes.includes(row.type?.toLowerCase());
            const dateStr = row.formatted_date || new Date().toISOString().split('T')[0];

            if (!timeSeriesMap[dateStr]) {
                timeSeriesMap[dateStr] = { date: dateStr, inflow: 0, outflow: 0 };
            }

            if (isReceita) {
                totalInflow += amt;
                timeSeriesMap[dateStr].inflow += amt;
            } else {
                totalOutflow += amt;
                timeSeriesMap[dateStr].outflow += amt;

                // Agregação por Centro de Custo (notes)
                let center = (row.notes || 'Geral').trim().toUpperCase();
                if (!center || center === '-' || center === 'NULL') center = 'OUTROS';

                costCenterMap[center] = (costCenterMap[center] || 0) + amt;
            }
        });

        const timeSeries = Object.values(timeSeriesMap).sort((a, b) => a.date.localeCompare(b.date));

        const costCenterBreakdown = Object.entries(costCenterMap)
            .map(([name, value]) => ({
                name,
                value: parseFloat(value.toFixed(2))
            }))
            .sort((a, b) => b.value - a.value);

        return {
            statement: {
                id: statement.id,
                filename: statement.original_filename,
                type: statement.type,
                createdAt: statement.created_at
            },
            kpis: {
                totalInflow,
                totalOutflow,
                netBalance: totalInflow - totalOutflow,
                transactionCount: txRes.rows.length
            },
            cashFlowBreakdown: [
                { type: 'Receitas', amount: totalInflow },
                { type: 'Despesas', amount: totalOutflow }
            ],
            costCenterBreakdown,
            timeSeries
        };
    } else {
        // Faturamento
        const billingRes = await pool.query(
            `SELECT month_reference, total_notes, eliminated_notes, success_notes
             FROM billing_reports
             WHERE statement_id = $1 AND user_id = $2;`,
            [statementId, userId]
        );

        let totalInvoices = 0;
        let settledInvoices = 0;
        let cancelledInvoices = 0;

        const monthlyReport = billingRes.rows.map(row => {
            const tot = parseInt(row.total_notes, 10) || 0;
            const elim = parseInt(row.eliminated_notes, 10) || 0;
            const succ = parseInt(row.success_notes, 10) || 0;

            totalInvoices += tot;
            settledInvoices += succ;
            cancelledInvoices += elim;

            return {
                month: row.month_reference,
                total: tot,
                settled: succ,
                cancelled: elim
            };
        });

        const totalEvaluated = settledInvoices + cancelledInvoices;
        const successRate = totalEvaluated > 0 ? parseFloat(((settledInvoices / totalEvaluated) * 100).toFixed(2)) : 0;
        const errorRate = totalEvaluated > 0 ? parseFloat(((cancelledInvoices / totalEvaluated) * 100).toFixed(2)) : 0;

        return {
            statement: {
                id: statement.id,
                filename: statement.original_filename,
                type: statement.type,
                createdAt: statement.created_at
            },
            kpis: {
                totalInvoices,
                settledInvoices,
                cancelledInvoices,
                successRate,
                errorRate
            },
            monthlyReport
        };
    }
};
