import pool from '../config/db.js';

export const insertBillingReportsBatch = async (reports) => {
    if (!reports || reports.length === 0) return;

    // Colunas: user_id, statement_id, month_reference, total_notes, eliminated_notes, success_notes
    const values = [];
    const placeholders = [];
    
    let paramIndex = 1;
    for (let i = 0; i < reports.length; i++) {
        const r = reports[i];
        placeholders.push(`($${paramIndex}, $${paramIndex+1}, $${paramIndex+2}, $${paramIndex+3}, $${paramIndex+4}, $${paramIndex+5})`);
        values.push(r.user_id, r.statement_id, r.month_reference, r.total_notes, r.eliminated_notes, r.success_notes);
        paramIndex += 6;
    }

    const query = `
        INSERT INTO billing_reports (user_id, statement_id, month_reference, total_notes, eliminated_notes, success_notes)
        VALUES ${placeholders.join(', ')}
    `;

    await pool.query(query, values);
};
