import { authService } from '../services/authService.js';

export const authController = {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      const result = await authService.register(name, email, password);
      
      return res.status(201).json({
        message: 'Usuário criado com sucesso',
        ...result
      });
    } catch (error) {
      if (error.message === 'E-mail já está em uso.' || error.message.includes('obrigatórios') || error.message.includes('mínimo 6')) {
        return res.status(400).json({ error: error.message });
      }
      console.error('Erro no register:', error);
      return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      
      return res.status(200).json({
        message: 'Login realizado com sucesso',
        ...result
      });
    } catch (error) {
      if (error.message === 'Credenciais inválidas.' || error.message.includes('obrigatórios')) {
        return res.status(401).json({ error: error.message });
      }
      console.error('Erro no login:', error);
      return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  }
};
