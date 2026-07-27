import pool from '../config/db.js';

/**
 * Insere um lote de transações na tabela 'transactions'
 * @param {Array} transactions Array de objetos de transação
 * @returns {Promise<void>}
 */
export const insertTransactionsBatch = async (transactions) => {
    if (!transactions || transactions.length === 0) return;

    // Colunas: user_id, statement_id, transaction_date, description, amount, type, notes
    const values = [];
    const placeholders = [];
    
    let paramIndex = 1;
    for (let i = 0; i < transactions.length; i++) {
        const t = transactions[i];
        
        placeholders.push(`($${paramIndex}, $${paramIndex+1}, $${paramIndex+2}, $${paramIndex+3}, $${paramIndex+4}, $${paramIndex+5}, $${paramIndex+6})`);
        
        values.push(t.user_id, t.statement_id, t.transaction_date, t.description, t.amount, t.type, t.notes || 'Geral');
        paramIndex += 7;
    }

    const query = `
        INSERT INTO transactions (user_id, statement_id, transaction_date, description, amount, type, notes)
        VALUES ${placeholders.join(', ')}
    `;

    await pool.query(query, values);
};
