/*
Autor: Jhenyfer da Silva Souza
Responsabilidade: middlewares e auxiliares de autorização por perfil e vínculo de projeto.
*/

import { Request, Response, NextFunction } from 'express';
import { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { getConn } from '../db.js';
import { PERFIS } from '../utils/permissoes.js';

/**
 * Middleware genérico que restringe a rota aos perfis informados.
 */
export function autorizar(...perfisPermitidos: number[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const usuario = req.usuario;

        if (!usuario) {
            res.status(401).json({ erro: 'Usuário não autenticado.' });
            return;
        }

        if (!perfisPermitidos.includes(usuario.idPerfil)) {
            res.status(403).json({
                erro: 'Permissão negada para o seu perfil de acesso.'
            });
            return;
        }

        next();
    };
}

/**
 * Verifica se o usuário tem acesso ao projeto informado.
 * Administrador acessa qualquer projeto; Líder e Membro precisam estar ativos em PROJETO_USUARIO.
 */
export async function usuarioTemAcessoProjeto(
    conn: PoolConnection,
    idUsuario: number,
    idPerfil: number,
    idProjeto: number
): Promise<boolean> {
    if (idPerfil === PERFIS.ADMINISTRADOR) {
        return true;
    }

    const [vinculoRows] = await conn.execute<RowDataPacket[]>(
        `SELECT 1
           FROM PROJETO_USUARIO
          WHERE ID_PROJETO = ?
            AND ID_USUARIO = ?
            AND ATIVO = 'S'`,
        [idProjeto, idUsuario]
    );

    return vinculoRows.length > 0;
}

/**
 * Middleware específico para rotas de edição/atribuição de demanda:
 * - Bloqueia Membro da Equipe;
 * - Bloqueia alterações em demandas já Concluídas ou Canceladas;
 * - Exige vínculo ativo do Líder de Projeto com o projeto da demanda.
 */
export async function verificarPermissaoEdicao(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const usuario = req.usuario;
    const idDemanda = Number(req.params.id);

    if (!usuario) {
        res.status(401).json({ erro: 'Usuário não autenticado.' });
        return;
    }

    if (!Number.isInteger(idDemanda) || idDemanda <= 0) {
        res.status(400).json({ erro: 'Id inválido.' });
        return;
    }

    if (usuario.idPerfil === PERFIS.MEMBRO_EQUIPE) {
        res.status(403).json({
            erro: 'Permissão negada: membros da equipe não podem editar ou reatribuir demandas.'
        });
        return;
    }

    let conn: PoolConnection | undefined;

    try {
        conn = await getConn();

        const [demandaRows] = await conn.execute<RowDataPacket[]>(
            `SELECT ID_DEMANDA, ID_PROJETO, STATUS_FINAL
               FROM VW_DEMANDA_LISTAGEM
              WHERE ID_DEMANDA = ?`,
            [idDemanda]
        );

        if (demandaRows.length === 0) {
            res.status(404).json({ erro: 'Demanda não encontrada.' });
            return;
        }

        const demanda = demandaRows[0];

        if (demanda.STATUS_FINAL === 'S') {
            res.status(400).json({
                erro: 'Demandas concluídas ou canceladas não podem ser alteradas.'
            });
            return;
        }

        const possuiAcesso = await usuarioTemAcessoProjeto(
            conn,
            usuario.idUsuario,
            usuario.idPerfil,
            Number(demanda.ID_PROJETO)
        );

        if (!possuiAcesso) {
            res.status(403).json({
                erro: 'Permissão negada: você não está vinculado ao projeto desta demanda.'
            });
            return;
        }

        next();
    } catch (error) {
        console.error('Erro ao verificar permissão de edição:', error);
        res.status(500).json({ erro: 'Erro interno ao validar permissões.' });
    } finally {
        if (conn) conn.release();
    }
}