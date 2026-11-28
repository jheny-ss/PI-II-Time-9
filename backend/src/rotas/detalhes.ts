/*
Autor: Julia Bezerra de Paula
Descrição: Rotas de visualização de detalhes da demanda e listagem/criação de comentários com validação de vínculo de projeto.
*/

import { Router, Request, Response } from 'express';
import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getConn } from '../db.js';
import { autenticar } from '../middlewares/autenticar.js';
import { usuarioTemAcessoProjeto } from '../middlewares/autorizar.js';

const router = Router();

// Converte o :id da URL em número; devolve null se não for um inteiro positivo (ex.: /demandas/abc)
function lerId(valor: string): number | null {
    const id = Number(valor);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// A coluna TEXTO de COMENTARIO no MySQL é VARCHAR(2000), que conta caracteres
const TAMANHO_MAXIMO_TEXTO = 2000;

// Busca o ID_PROJETO da demanda para verificar existência e permissão de acesso
async function buscarProjetoDaDemanda(conn: PoolConnection, id: number): Promise<number | null> {
    const [rows] = await conn.execute<RowDataPacket[]>(
        `SELECT ID_PROJETO FROM DEMANDA WHERE ID_DEMANDA = ?`,
        [id]
    );
    return rows.length > 0 ? Number(rows[0].ID_PROJETO) : null;
}

// Consulta dos comentários com o nome e o perfil do autor (nunca a senha)
const SELECT_COMENTARIOS = `
    SELECT c.ID_COMENTARIO, c.ID_DEMANDA, c.ID_USUARIO, c.TEXTO, c.DATA_HORA,
           u.NOME AS USUARIO_NOME, pe.NOME AS USUARIO_PERFIL
      FROM COMENTARIO c
      JOIN USUARIO u ON u.ID_USUARIO = c.ID_USUARIO
      JOIN PERFIL pe ON pe.ID_PERFIL = u.ID_PERFIL`;

// Converte uma linha do banco (colunas em MAIÚSCULAS) para o formato da API
function montarComentario(linha: any) {
    return {
        id: linha.ID_COMENTARIO,
        demandaId: linha.ID_DEMANDA,
        usuarioId: linha.ID_USUARIO,
        texto: linha.TEXTO,
        dataHora: linha.DATA_HORA,
        usuario: { id: linha.ID_USUARIO, nome: linha.USUARIO_NOME, perfil: linha.USUARIO_PERFIL },
    };
}

// GET /demandas/:id
router.get('/demandas/:id', autenticar, async (req: Request<{ id: string }>, res: Response) => {
    const id = lerId(req.params.id);

    if (id === null) {
        res.status(400).json({ erro: 'O id da demanda deve ser um número inteiro positivo.' });
        return;
    }

    let conn: PoolConnection | undefined;

    try {
        conn = await getConn();

        const [rows] = await conn.execute<RowDataPacket[]>(
            `SELECT v.ID_DEMANDA, v.TITULO, v.DESCRICAO, v.TIPO, v.PRIORIDADE, v.STATUS,
                    v.ID_PROJETO, v.PROJETO, v.ID_RESPONSAVEL, v.RESPONSAVEL,
                    pr.NOME AS RESPONSAVEL_PERFIL,
                    v.ID_CRIADOR, c.NOME AS CRIADOR,
                    v.DATA_CRIACAO, v.DATA_ATUALIZACAO,
                    DATE_FORMAT(v.PRAZO_FINALIZACAO, '%Y-%m-%d') AS PRAZO_FINALIZACAO
               FROM VW_DEMANDA_LISTAGEM v
               LEFT JOIN USUARIO r  ON r.ID_USUARIO = v.ID_RESPONSAVEL
               LEFT JOIN PERFIL  pr ON pr.ID_PERFIL = r.ID_PERFIL
               JOIN USUARIO c       ON c.ID_USUARIO = v.ID_CRIADOR
              WHERE v.ID_DEMANDA = ?`,
            [id]
        );

        const d = rows[0];

        if (!d) {
            res.status(404).json({ erro: 'Demanda não encontrada.' });
            return;
        }

        // Verifica se o usuário tem vínculo com o projeto da demanda
        const possuiAcesso = await usuarioTemAcessoProjeto(
            conn,
            req.usuario!.idUsuario,
            req.usuario!.idPerfil,
            Number(d.ID_PROJETO)
        );

        if (!possuiAcesso) {
            res.status(403).json({
                erro: 'Permissão negada: você não está vinculado ao projeto desta demanda.'
            });
            return;
        }

        res.status(200).json({
            id: d.ID_DEMANDA,
            titulo: d.TITULO,
            descricao: d.DESCRICAO,
            tipo: d.TIPO,
            prioridade: d.PRIORIDADE,
            status: d.STATUS,
            projetoId: d.ID_PROJETO,
            responsavelId: d.ID_RESPONSAVEL,
            dataCriacao: d.DATA_CRIACAO,
            dataAtualizacao: d.DATA_ATUALIZACAO,
            prazoFinalizacao: d.PRAZO_FINALIZACAO,
            projeto: { id: d.ID_PROJETO, nome: d.PROJETO },
            responsavel: d.ID_RESPONSAVEL === null
                ? null
                : { id: d.ID_RESPONSAVEL, nome: d.RESPONSAVEL, perfil: d.RESPONSAVEL_PERFIL },
            criador: { id: d.ID_CRIADOR, nome: d.CRIADOR },
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao buscar a demanda.' });
    } finally {
        if (conn) conn.release();
    }
});

// GET /demandas/:id/comentarios
router.get('/demandas/:id/comentarios', autenticar, async (req: Request<{ id: string }>, res: Response) => {
    const id = lerId(req.params.id);

    if (id === null) {
        res.status(400).json({ erro: 'O id da demanda deve ser um número inteiro positivo.' });
        return;
    }

    let conn: PoolConnection | undefined;
    try {
        conn = await getConn();

        const idProjeto = await buscarProjetoDaDemanda(conn, id);
        if (idProjeto === null) {
            res.status(404).json({ erro: 'Demanda não encontrada.' });
            return;
        }

        const possuiAcesso = await usuarioTemAcessoProjeto(
            conn,
            req.usuario!.idUsuario,
            req.usuario!.idPerfil,
            idProjeto
        );

        if (!possuiAcesso) {
            res.status(403).json({
                erro: 'Permissão negada: você não está vinculado ao projeto desta demanda.'
            });
            return;
        }

        const [rows] = await conn.execute<RowDataPacket[]>(
            `${SELECT_COMENTARIOS}
              WHERE c.ID_DEMANDA = ?
              ORDER BY c.DATA_HORA, c.ID_COMENTARIO`,
            [id]
        );

        res.status(200).json(rows.map(montarComentario));
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao buscar os comentários.' });
    } finally {
        if (conn) conn.release();
    }
});

// POST /demandas/:id/comentarios
router.post('/demandas/:id/comentarios', autenticar, async (req: Request<{ id: string }>, res: Response) => {
    const id = lerId(req.params.id);

    if (id === null) {
        res.status(400).json({ erro: 'O id da demanda deve ser um número inteiro positivo.' });
        return;
    }

    const { texto } = req.body ?? {};
    const usuarioId = req.usuario!.idUsuario;
    const erros: string[] = [];

    if (typeof texto !== 'string' || texto.trim() === '') {
        erros.push('O campo "texto" é obrigatório e não pode ser vazio.');
    } else if (texto.trim().length > TAMANHO_MAXIMO_TEXTO) {
        erros.push('O texto do comentário é muito longo.');
    }

    let conn: PoolConnection | undefined;
    try {
        conn = await getConn();

        const idProjeto = await buscarProjetoDaDemanda(conn, id);
        if (idProjeto === null) {
            res.status(404).json({ erro: 'Demanda não encontrada.' });
            return;
        }

        const possuiAcesso = await usuarioTemAcessoProjeto(
            conn,
            usuarioId,
            req.usuario!.idPerfil,
            idProjeto
        );

        if (!possuiAcesso) {
            res.status(403).json({
                erro: 'Permissão negada: você não está vinculado ao projeto desta demanda.'
            });
            return;
        }

        if (erros.length === 0) {
            const [usuarios] = await conn.execute<RowDataPacket[]>(
                `SELECT 1 FROM USUARIO WHERE ID_USUARIO = ? AND ATIVO = 'S'`,
                [usuarioId]
            );
            if (usuarios.length === 0) erros.push('Usuário não encontrado.');
        }

        if (erros.length > 0) {
            res.status(400).json({ erro: erros.join(' ') });
            return;
        }

        const [insercao] = await conn.execute<ResultSetHeader>(
            `INSERT INTO COMENTARIO (ID_DEMANDA, ID_USUARIO, TEXTO)
             VALUES (?, ?, ?)`,
            [id, usuarioId, texto.trim()]
        );

        const novoId = insercao.insertId;

        const [rows] = await conn.execute<RowDataPacket[]>(
            `${SELECT_COMENTARIOS}
              WHERE c.ID_COMENTARIO = ?`,
            [novoId]
        );

        res.status(201).json(montarComentario(rows[0]));
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao registrar o comentário.' });
    } finally {
        if (conn) conn.release();
    }
});

export default router;