/*
Autor: Eduardo Zinetti Betini
Descrição: Rota de listagem de projetos ativos conforme vínculo do usuário autenticado.
*/

import { Router, Request, Response } from 'express';
import { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { getConn } from '../db.js';
import { autenticar } from '../middlewares/autenticar.js';
import { PERFIS } from '../utils/permissoes.js';

const router = Router();

// GET /projetos: lista os projetos ativos (todos para Admin; vinculados para Líder e Membro)
router.get('/projetos', autenticar, async (req: Request, res: Response) => {
    let conn: PoolConnection | undefined;
    try {
        conn = await getConn();
        const usuario = req.usuario!;

        // Administrador enxerga todos os projetos ativos, sem filtro de vínculo
        if (usuario.idPerfil === PERFIS.ADMINISTRADOR) {
            const [rows] = await conn.execute<RowDataPacket[]>(
                `SELECT ID_PROJETO, NOME, DESCRICAO FROM PROJETO WHERE ATIVO = 'S' ORDER BY NOME`
            );
            res.status(200).json(rows);
            return;
        }

        // Líder e Membro só veem os projetos em que estão vinculados ativamente (tabela PROJETO_USUARIO)
        const [rows] = await conn.execute<RowDataPacket[]>(
            `SELECT p.ID_PROJETO, p.NOME, p.DESCRICAO
               FROM PROJETO p
               JOIN PROJETO_USUARIO pu ON pu.ID_PROJETO = p.ID_PROJETO
              WHERE p.ATIVO = 'S'
                AND pu.ATIVO = 'S'
                AND pu.ID_USUARIO = ?
              ORDER BY p.NOME`,
            [usuario.idUsuario]
        );

        res.status(200).json(rows);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao buscar projetos.' });
    } finally {
        if (conn) conn.release();
    }
});

export default router;