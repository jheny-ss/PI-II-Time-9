import 'dotenv/config';
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    database: process.env.DB_NAME || 'pi_ii_time_9',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4',
    dateStrings: ['DATE'],
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export async function initPool() {
    const connection = await pool.getConnection();

    try {
        await connection.ping();
        console.log('Conectado ao MySQL com sucesso!');
    } finally {
        connection.release();
    }
}

export async function getConn() {
    return pool.getConnection();
}

export async function closePool() {
    await pool.end();
}