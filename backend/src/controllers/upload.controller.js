import { createStatement } from '../repositories/statement.repository.js';

export const handleFileUpload = async (req, res) => {
    try {
        const file = req.file;
        const { type } = req.body;
        // userId deve vir do middleware de autenticação (JWT)
        // Como o middleware authMiddleware ainda pode não estar acoplado perfeitamente na rota
        // de upload nessa fase do MVP, pegaremos do req.user ou um fallback pra testes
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

        // Cria o registro do Statement no banco com status 'processing'
        const statement = await createStatement(userId, file.originalname, type);

        // O processamento assíncrono real será implementado nas Fases 4 e 5
        // mockAsyncProcess(statement.id, file.path, type);

        return res.status(202).json({
            message: 'Arquivo recebido com sucesso. O processamento ocorrerá em segundo plano.',
            statementId: statement.id
        });
    } catch (error) {
        console.error('Erro no upload:', error);
        return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};
