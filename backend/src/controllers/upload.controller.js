import { createStatement } from '../repositories/statement.repository.js';
import { processCashFlowAsync, processBillingAsync } from '../services/csvProcessor.service.js';

export const handleFileUpload = async (req, res) => {
    try {
        const file = req.file;
        const { type } = req.body;
        const userId = req.user ? req.user.id : null; 
        
        if (!userId) {
             return res.status(401).json({ error: 'Usuário não autenticado.' });
        }

        if (!file) {
            return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
        }

        if (!type || (type !== 'cash_flow' && type !== 'billing')) {
            return res.status(400).json({ error: 'Tipo de planilha inválido.' });
        }

        const statement = await createStatement(userId, file.originalname, type);

        if (type === 'cash_flow') {
            processCashFlowAsync(statement.id, userId, file.path);
        } else if (type === 'billing') {
            processBillingAsync(statement.id, userId, file.path);
        }

        return res.status(202).json({
            message: 'Arquivo recebido com sucesso. O processamento ocorrerá em segundo plano.',
            statementId: statement.id
        });
    } catch (error) {
        console.error('Erro no upload:', error);
        return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};

export const getStatements = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null; 
        if (!userId) {
             return res.status(401).json({ error: 'Usuário não autenticado.' });
        }

        const { getStatementsByUser } = await import('../repositories/statement.repository.js');
        const statements = await getStatementsByUser(userId);
        
        return res.status(200).json(statements);
    } catch (error) {
        console.error('Erro ao buscar statements:', error);
        return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};
