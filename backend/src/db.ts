
/*
    Autor: Eduardo Zinetti Betini

    Descrição:
    Módulo responsável por configurar e gerenciar a conexão
    com o banco de dados MySQL, utilizando um pool de conexões
    para otimizar o acesso simultâneo ao banco.
*/


// Carrega as variáveis de ambiente definidas no arquivo .env,
import 'dotenv/config';

// Importa o driver MySQL com suporte a Promises,permitindo utilizar operações assíncronas com async/await.
import mysql from 'mysql2/promise';


/*
    CONFIGURAÇÃO DO POOL DE CONEXÕES

    Cria e exporta um pool de conexões com o banco de dados.
    O pool permite reutilizar conexões existentes, evitando
    a necessidade de abrir uma nova conexão a cada operação.

    As configurações de acesso são obtidas do arquivo .env,
    com valores padrão para algumas propriedades.
*/
export const pool = mysql.createPool({

    // Endereço do servidor MySQL.
    // Utiliza localhost caso DB_HOST não esteja definido.
    host: process.env.DB_HOST || 'localhost',

    // Porta de conexão com o MySQL.
    // Converte o valor para número e utiliza 3306 como padrão.
    port: Number(process.env.DB_PORT) || 3306,

    // Nome do banco de dados utilizado pelo sistema.
    // Utiliza pi_ii_time_9 caso DB_NAME não esteja definido.
    database: process.env.DB_NAME || 'pi_ii_time_9',

    // Usuário utilizado para autenticação no banco de dados.
    user: process.env.DB_USER,

    // Senha utilizada para autenticação no banco de dados.
    password: process.env.DB_PASSWORD,

    // Define a codificação de caracteres UTF-8,permitindo armazenar corretamente acentos e caracteres especiais.
    charset: 'utf8mb4',

    // Retorna os campos do tipo DATE como strings,
    dateStrings: ['DATE'],

    // Permite aguardar uma conexão disponível quando todas estiverem ocupadas.
    waitForConnections: true,

    // Define o limite máximo de conexões simultâneas no pool.
    connectionLimit: 10,

    // Define a quantidade máxima de solicitações aguardando conexão.
    // O valor 0 indica que não existe limite para a fila.
    queueLimit: 0
});


/*
    Obtém uma conexão do pool e verifica se o banco de dados
    está acessível por meio de um teste de comunicação.

    Após a verificação, libera a conexão para que ela possa
    ser reutilizada por outras operações.
*/
export async function initPool() {

    // Obtém uma conexão disponível no pool.
    const connection = await pool.getConnection();

    try {

        // Verifica se a conexão com o banco de dados está funcionando.
        await connection.ping();

        console.log('Conectado ao MySQL com sucesso!');

    } finally {

        // Libera a conexão, independentemente de a operação ter sido concluída com sucesso ou ter apresentado erro.
        connection.release();
    }
}


/*
    Obtém e retorna uma conexão disponível no pool do MySQL.
    Utilizada quando alguma operação do sistema precisa
    executar comandos diretamente no banco de dados.

    Retorna uma Promise que resolve com uma conexão MySQL.
*/
export async function getConn() {

    // Solicita uma conexão disponível no pool.
    return pool.getConnection();
}


/*
    Encerra o pool de conexões com o banco de dados.
*/
export async function closePool() {

    // Finaliza o pool e encerra suas conexões.
    await pool.end();
}
