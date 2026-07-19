import pool from '../config/db.js';

export const createStatement = async (userId, originalFilename, type) => {
    const result = await pool.query(
        `INSERT INTO statements (user_id, original_filename, type, status)
         VALUES ($1, $2, $3, 'processing')
         RETURNING *;`,
        [userId, originalFilename, type]
    );
    return result.rows[0];
};

export const updateStatementStatus = async (statementId, status, errorMsg = null) => {
    const result = await pool.query(
        `UPDATE statements 
         SET status = $1, error_message = $2
         WHERE id = $3
         RETURNING *;`,
        [status, errorMsg, statementId]
    );
    return result.rows[0];
};
