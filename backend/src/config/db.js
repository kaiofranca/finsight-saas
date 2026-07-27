import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });
dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'db',
    database: process.env.DB_NAME || 'finsightDB',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
});

// Tentando conectar assim que esse arquivo for lido
pool.connect((err, client, release) => {
    if (err) {
        console.error('Erro ao conectar no banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados PostgreSQL com sucesso!');
        release(); // Libera o "client" de volta para o Pool após o teste
    }
});

// Exportamos o pool para que os "Repositories" possam usá-lo depois para fazer queries
export default pool;
