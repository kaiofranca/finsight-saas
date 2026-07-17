import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import './config/db.js';

// 1. Cria a aplicação (o servidor web)
const app = express();

// 2. Configurações gerais (Middlewares)
app.use(cors()); // Permite que o seu frontend (na porta 3000) converse com este backend
app.use(express.json()); // Ensina o servidor a ler os dados que o frontend envia no formato JSON

// 3. Define a porta. Pega do .env, e se não existir, usa a 4000.
const PORT = process.env.PORT || 4000;

// 4. Cria a nossa primeira Rota (Endpoint)
// Quando alguém fizer uma requisição "GET" no caminho "/", execute esta função:
app.get('/', (req, res) => {
    res.status(200).send('Deu certo!')
});

// 5. Liga o servidor para ficar escutando requisições
app.listen(PORT, () => {
    console.log(`Servidor do FinSight rodando na porta ${PORT}`);
});
