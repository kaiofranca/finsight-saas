import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import './config/db.js';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/upload.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

// 1. Cria o servidor web
const app = express();

// 2. Configurações gerais (Middlewares)
app.use(cors()); // Permite que o frontend converse com backend
app.use(express.json());

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/statements', uploadRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 3. Define a porta. Pega do .env, e se não existir, usa a 4000.
const PORT = process.env.PORT || 4000;

app.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
           SELECT table_name 
           FROM information_schema.tables
           WHERE table_schema = 'public'
        `);

        res.status(200).json({
            message: "tabelas criadas",
            tabelas: result.rows.map(row => row.table_name)
        })
    } catch (error) {
        res.status(500).json({ erro: error.message })

    }
});

// 5. Liga o servidor para ficar escutando requisições
app.listen(PORT, () => {
    console.log(`Servidor do FinSight rodando na porta ${PORT}`);
});
