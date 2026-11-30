/*
Autor: Eduardo Zinetti Betini
Descrição: Rotas de criação, edição, atribuição e alteração de status/cancelamento de demandas.
*/

import { Router, Request, Response } from 'express';
import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { TIPOS_DEMANDA, PRIORIDADES } from '../dados/banco.js';
import { getConn } from '../db.js';
import { autenticar } from '../middlewares/autenticar.js';
import {
    autorizar,
    usuarioTemAcessoProjeto,
    verificarPermissaoEdicao
} from '../middlewares/autorizar.js';
import {
    PERFIS,
    STATUS_DEMANDA,
    STATUS_ID_POR_NOME,
    STATUS_NOME_POR_ID,
    podeAlterarStatus
} from '../utils/permissoes.js';
import { registrarHistorico } from './historico.js';
import { verificarFeriado, ErroConsultaFeriado } from '../servicos/feriados.js';

// confere se a string é uma data real no formato AAAA-MM-DD (rejeita, por exemplo, 31/02)
function dataValida(str: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const [ano, mes, dia] = str.split('-').map(Number);
    const data = new Date(ano, mes - 1, dia);
    return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

// agrupa todas as rotas de demanda; é importado e "plugado" no Express dentro de index.ts
const router = Router();

// POST /demandas: cria uma nova demanda (Administrador e Líder de Projeto)
router.post(
    '/demandas',
    // middlewares rodam em ordem antes da função da rota: autenticar confere o token,
    // autorizar confere se o perfil tem permissão pra criar demanda
    autenticar,
    autorizar(PERFIS.ADMINISTRADOR, PERFIS.LIDER_PROJETO),
    async (req: Request, res: Response) => {
        // corpo da requisição (JSON enviado pelo front); "?? {}" evita erro se vier vazio/nulo
        const corpo = req.body ?? {};
        const { titulo, descricao, tipo, prioridade, projetoId, responsavelId, prazoFinalizacao } = corpo;

        const erros: string[] = [];

        // confere se os campos obrigatórios foram preenchidos
        if (typeof titulo !== 'string' || titulo.trim() === '') erros.push('O campo "título" é obrigatório.');
        if (typeof descricao !== 'string' || descricao.trim() === '') erros.push('O campo "descrição" é obrigatório.');
        if (typeof tipo !== 'string' || tipo.trim() === '') erros.push('O campo "tipo" é obrigatório.');
        if (typeof prioridade !== 'string' || prioridade.trim() === '') erros.push('O campo "prioridade" é obrigatório.');
        if (projetoId === undefined || projetoId === null) erros.push('O campo "projeto" é obrigatório.');

        // confere se o tipo e a prioridade são valores que o sistema realmente aceita
        if (typeof tipo === 'string' && tipo.trim() !== '' && !TIPOS_DEMANDA.includes(tipo as any)) {
            erros.push(`Tipo inválido. Use um dos seguintes: ${TIPOS_DEMANDA.join(', ')}.`);
        }

        if (typeof prioridade === 'string' && prioridade.trim() !== '' && !PRIORIDADES.includes(prioridade as any)) {
            erros.push(`Prioridade inválida. Use uma das seguintes: ${PRIORIDADES.join(', ')}.`);
        }

        // confere se o prazo (quando informado) é uma data válida e não está no passado
        if (prazoFinalizacao !== undefined && prazoFinalizacao !== null && prazoFinalizacao !== '') {
            if (typeof prazoFinalizacao !== 'string' || !dataValida(prazoFinalizacao)) {
                erros.push('Prazo de finalização inválido. Use o formato AAAA-MM-DD com uma data real.');
            } else {
                const hoje = new Date();
                hoje.setHours(0, 0, 0, 0);
                if (new Date(`${prazoFinalizacao}T00:00:00`) < hoje) {
                    erros.push('Prazo de finalização não pode ser uma data no passado.');
                }
            }
        }

        // 400 = Bad Request: algo que o cliente enviou está errado/faltando
        if (erros.length > 0) {
            res.status(400).json({ erro: erros.join(' ') });
            return;
        }

        // Regra 2.2.5: valida feriado nacional também no cadastro
        if (prazoFinalizacao !== undefined && prazoFinalizacao !== null && prazoFinalizacao !== '') {
            try {
                const ehFeriado = await verificarFeriado(prazoFinalizacao);
                if (ehFeriado) {
                    res.status(400).json({ erro: 'Prazo de finalização não pode cair em um feriado nacional.' });
                    return;
                }
            } catch (erroFeriado) {
                console.error(erroFeriado);
                const mensagem = erroFeriado instanceof ErroConsultaFeriado
                    ? erroFeriado.message
                    : 'Não foi possível verificar feriados nacionais agora. Tente novamente.';
                // 502 = Bad Gateway: o erro foi num serviço externo (API de feriados), não no que o cliente enviou
                res.status(502).json({ erro: mensagem });
                return;
            }
        }

        let conn: PoolConnection | undefined;
        try {
            // pega uma conexão emprestada do pool (definido em db.ts)
            conn = await getConn();

            // confere se o projeto informado existe e está ativo
            const [projetos] = await conn.execute<RowDataPacket[]>(
                `SELECT ID_PROJETO FROM PROJETO WHERE ID_PROJETO = ? AND ATIVO = 'S'`,
                [projetoId]
            );
            if (projetos.length === 0) {
                res.status(400).json({ erro: 'Projeto não encontrado.' });
                return;
            }

            // req.usuario foi preenchido pelo middleware "autenticar"; o "!" diz pro TypeScript
            // que ele sempre existe aqui (a rota já passou pela autenticação antes de chegar nesse ponto)
            // Líder de Projeto só pode criar demandas nos projetos aos quais está vinculado
            const possuiAcesso = await usuarioTemAcessoProjeto(
                conn,
                req.usuario!.idUsuario,
                req.usuario!.idPerfil,
                Number(projetoId)
            );
            // 403 = Forbidden: o usuário está autenticado, mas não tem permissão pra essa ação específica
            if (!possuiAcesso) {
                res.status(403).json({ erro: 'Permissão negada: você não está vinculado a este projeto.' });
                return;
            }

            // se veio um responsável, confere se ele existe, está ativo e pertence ao mesmo projeto
            if (responsavelId !== undefined && responsavelId !== null) {
                const [responsaveis] = await conn.execute<RowDataPacket[]>(
                    `SELECT u.ID_USUARIO
                       FROM USUARIO u
                       JOIN PROJETO_USUARIO pu ON pu.ID_USUARIO = u.ID_USUARIO
                      WHERE u.ID_USUARIO = ?
                        AND u.ATIVO = 'S'
                        AND pu.ID_PROJETO = ?
                        AND pu.ATIVO = 'S'`,
                    [responsavelId, projetoId]
                );
                if (responsaveis.length === 0) {
                    res.status(400).json({ erro: 'Responsável não encontrado ou não vinculado ao projeto.' });
                    return;
                }
            }

            // cria a demanda no banco (ID_STATUS fica com o valor padrão da tabela, que é "Aberta")
            const [insercao] = await conn.execute<ResultSetHeader>(
                `INSERT INTO DEMANDA (
                    TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_PROJETO,
                    ID_RESPONSAVEL, ID_CRIADOR, PRAZO_FINALIZACAO
                ) VALUES (
                    ?, ?,
                    (SELECT ID_TIPO FROM TIPO_DEMANDA WHERE NOME = ?),
                    (SELECT ID_PRIORIDADE FROM PRIORIDADE WHERE NOME = ?),
                    ?, ?, ?, ?
                )`,
                [
                    titulo.trim(),
                    descricao.trim(),
                    tipo,
                    prioridade,
                    projetoId,
                    responsavelId ?? null,
                    req.usuario!.idUsuario,
                    prazoFinalizacao || null
                ]
            );

            // insertId: id gerado automaticamente pelo MySQL pra essa linha nova
            const novoId = insercao.insertId;

            // registra no histórico que a demanda foi criada
            await registrarHistorico(novoId, req.usuario!.idUsuario, 'CRIACAO', null, null);

            // busca a demanda recém-criada já formatada pra devolver pro front
            const [resultado] = await conn.execute<RowDataPacket[]>(
                `SELECT * FROM VW_DEMANDA_LISTAGEM WHERE ID_DEMANDA = ?`,
                [novoId]
            );

            // 201 = Created: convenção REST pra quando a requisição cria um recurso novo
            res.status(201).json(resultado[0]);
        } catch (erro) {
            // pega qualquer erro inesperado (ex: banco fora do ar) que não foi tratado acima
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao criar demanda.' });
        } finally {
            // devolve a conexão pro pool mesmo se deu erro, por isso está no finally
            if (conn) conn.release();
        }
    }
);

// PUT /demandas/:id: edição de título, descrição e tipo (Administrador e Líder vinculado)
// PUT por convenção substitui o recurso; aqui ele cobre só os 3 campos "básicos" (não mexe em status/prazo/responsável)
router.put('/demandas/:id', autenticar, verificarPermissaoEdicao, async (req: Request, res: Response) => {
    // :id na rota vira req.params.id (sempre string); Number(...) converte pra número
    const id = Number(req.params.id);
    const corpo = req.body ?? {};
    const { titulo, descricao, tipo } = corpo;

    const erros: string[] = [];

    // confere se os campos obrigatórios foram preenchidos
    if (typeof titulo !== 'string' || titulo.trim() === '') erros.push('O campo "título" é obrigatório.');
    if (typeof descricao !== 'string' || descricao.trim() === '') erros.push('O campo "descrição" é obrigatório.');
    if (typeof tipo !== 'string' || tipo.trim() === '') erros.push('O campo "tipo" é obrigatório.');

    if (typeof tipo === 'string' && tipo.trim() !== '' && !TIPOS_DEMANDA.includes(tipo as any)) {
        erros.push(`Tipo inválido. Use um dos seguintes: ${TIPOS_DEMANDA.join(', ')}.`);
    }

    if (erros.length > 0) {
        res.status(400).json({ erro: erros.join(' ') });
        return;
    }

    let conn: PoolConnection | undefined;
    try {
        conn = await getConn();

        // busca os dados atuais da demanda pra poder comparar com o que está mudando
        const [demandaAtualRows] = await conn.execute<RowDataPacket[]>(
            `SELECT TITULO, DESCRICAO, TIPO FROM VW_DEMANDA_LISTAGEM WHERE ID_DEMANDA = ?`,
            [id]
        );

        // 404 = Not Found: não existe demanda com esse id
        if (demandaAtualRows.length === 0) {
            res.status(404).json({ erro: 'Demanda não encontrada.' });
            return;
        }

        const atual = demandaAtualRows[0];
        // monta o texto de "antes" e "depois" que vai aparecer no histórico de alterações
        const resumoAntes = `${atual.TIPO}: ${atual.TITULO} (${atual.DESCRICAO})`;
        const resumoDepois = `${tipo}: ${titulo.trim()} (${descricao.trim()})`;

        // atualiza os dados e marca a data de atualização como agora
        await conn.execute<ResultSetHeader>(
            `UPDATE DEMANDA
                SET TITULO = ?,
                    DESCRICAO = ?,
                    ID_TIPO = (SELECT ID_TIPO FROM TIPO_DEMANDA WHERE NOME = ?),
                    DATA_ATUALIZACAO = NOW(6)
              WHERE ID_DEMANDA = ?`,
            [titulo.trim(), descricao.trim(), tipo, id]
        );

        await registrarHistorico(id, req.usuario!.idUsuario, 'EDICAO', resumoAntes, resumoDepois);

        const [resultado] = await conn.execute<RowDataPacket[]>(
            `SELECT * FROM VW_DEMANDA_LISTAGEM WHERE ID_DEMANDA = ?`,
            [id]
        );

        res.status(200).json(resultado[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao atualizar demanda.' });
    } finally {
        if (conn) conn.release();
    }
});

// PATCH /demandas/:id/atribuicao: altera responsável, prioridade e/ou prazo
// PATCH por convenção altera só uma parte do recurso; por isso os 3 campos aqui são todos opcionais
router.patch(
    '/demandas/:id/atribuicao',
    autenticar,
    verificarPermissaoEdicao,
    async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        const corpo = req.body ?? {};
        const { responsavelId, prioridade, prazoFinalizacao } = corpo;

        // exige que pelo menos um dos três campos tenha sido enviado
        if (responsavelId === undefined && prioridade === undefined && prazoFinalizacao === undefined) {
            res.status(400).json({ erro: 'Informe ao menos um campo: responsavelId, prioridade ou prazoFinalizacao.' });
            return;
        }

        const erros: string[] = [];

        if (responsavelId !== undefined && responsavelId !== null && typeof responsavelId !== 'number') {
            erros.push('O campo "responsavelId" deve ser um número ou null.');
        }

        if (prioridade !== undefined && (typeof prioridade !== 'string' || !PRIORIDADES.includes(prioridade as any))) {
            erros.push(`Prioridade inválida. Use uma das seguintes: ${PRIORIDADES.join(', ')}.`);
        }

        // confere se o prazo (quando informado) é uma data válida e não está no passado
        if (prazoFinalizacao !== undefined && prazoFinalizacao !== null) {
            if (typeof prazoFinalizacao !== 'string' || !dataValida(prazoFinalizacao)) {
                erros.push('Prazo de finalização inválido. Use o formato AAAA-MM-DD com uma data real.');
            } else {
                const hoje = new Date();
                hoje.setHours(0, 0, 0, 0);
                if (new Date(`${prazoFinalizacao}T00:00:00`) < hoje) {
                    erros.push('Prazo de finalização não pode ser uma data no passado.');
                }
            }
        }

        if (erros.length > 0) {
            res.status(400).json({ erro: erros.join(' ') });
            return;
        }

        // Regra 2.2.5: valida feriado nacional também ao reatribuir o prazo
        if (prazoFinalizacao !== undefined && prazoFinalizacao !== null) {
            try {
                const ehFeriado = await verificarFeriado(prazoFinalizacao);
                if (ehFeriado) {
                    res.status(400).json({ erro: 'Prazo de finalização não pode cair em um feriado nacional.' });
                    return;
                }
            } catch (erroFeriado) {
                console.error(erroFeriado);
                const mensagem = erroFeriado instanceof ErroConsultaFeriado
                    ? erroFeriado.message
                    : 'Não foi possível verificar feriados nacionais agora. Tente novamente.';
                res.status(502).json({ erro: mensagem });
                return;
            }
        }

        let conn: PoolConnection | undefined;
        try {
            conn = await getConn();

            // busca os valores atuais pra comparar com os novos e montar o histórico
            const [atualRows] = await conn.execute<RowDataPacket[]>(
                `SELECT d.ID_PROJETO, u.NOME AS RESPONSAVEL_NOME, p.NOME AS PRIORIDADE_NOME, d.PRAZO_FINALIZACAO
                   FROM DEMANDA d
                   JOIN PRIORIDADE p ON p.ID_PRIORIDADE = d.ID_PRIORIDADE
                   LEFT JOIN USUARIO u ON u.ID_USUARIO = d.ID_RESPONSAVEL
                  WHERE d.ID_DEMANDA = ?`,
                [id]
            );

            if (atualRows.length === 0) {
                res.status(404).json({ erro: 'Demanda não encontrada.' });
                return;
            }

            const demandaAtual = atualRows[0] as {
                ID_PROJETO: number;
                RESPONSAVEL_NOME: string | null;
                PRIORIDADE_NOME: string;
                PRAZO_FINALIZACAO: Date | string | null;
            };

            // se veio um novo responsável, confere se ele pertence ao mesmo projeto da demanda
            let novoResponsavelNome: string | null = demandaAtual.RESPONSAVEL_NOME;
            if (responsavelId !== undefined && responsavelId !== null) {
                const [responsaveis] = await conn.execute<RowDataPacket[]>(
                    `SELECT u.NOME
                       FROM USUARIO u
                       JOIN PROJETO_USUARIO pu ON pu.ID_USUARIO = u.ID_USUARIO
                      WHERE u.ID_USUARIO = ?
                        AND u.ATIVO = 'S'
                        AND pu.ID_PROJETO = ?
                        AND pu.ATIVO = 'S'`,
                    [responsavelId, demandaAtual.ID_PROJETO]
                );
                if (responsaveis.length === 0) {
                    res.status(400).json({ erro: 'Responsável não encontrado ou não vinculado ao projeto.' });
                    return;
                }
                novoResponsavelNome = responsaveis[0].NOME as string;
            } else if (responsavelId === null) {
                novoResponsavelNome = null;
            }

            // monta o UPDATE dinamicamente, só com os campos que realmente vieram no corpo da requisição
            const sets: string[] = ['DATA_ATUALIZACAO = NOW(6)'];
            const params: any[] = [];

            if (responsavelId !== undefined) {
                sets.push('ID_RESPONSAVEL = ?');
                params.push(responsavelId);
            }
            if (prioridade !== undefined) {
                sets.push('ID_PRIORIDADE = (SELECT ID_PRIORIDADE FROM PRIORIDADE WHERE NOME = ?)');
                params.push(prioridade);
            }
            if (prazoFinalizacao !== undefined) {
                sets.push('PRAZO_FINALIZACAO = ?');
                params.push(prazoFinalizacao || null);
            }

            params.push(id);

            await conn.execute<ResultSetHeader>(
                `UPDATE DEMANDA SET ${sets.join(', ')} WHERE ID_DEMANDA = ?`,
                params
            );

            // registra cada mudança separadamente no histórico, só pros campos que mudaram
            if (responsavelId !== undefined) {
                await registrarHistorico(id, req.usuario!.idUsuario, 'RESPONSAVEL', demandaAtual.RESPONSAVEL_NOME, novoResponsavelNome);
            }
            if (prioridade !== undefined) {
                await registrarHistorico(id, req.usuario!.idUsuario, 'PRIORIDADE', demandaAtual.PRIORIDADE_NOME, prioridade);
            }
            if (prazoFinalizacao !== undefined) {
                const prazoAntigo = demandaAtual.PRAZO_FINALIZACAO instanceof Date
                    ? demandaAtual.PRAZO_FINALIZACAO.toISOString().slice(0, 10)
                    : (demandaAtual.PRAZO_FINALIZACAO ?? null);
                await registrarHistorico(id, req.usuario!.idUsuario, 'PRAZO', prazoAntigo, prazoFinalizacao);
            }

            const [resultado] = await conn.execute<RowDataPacket[]>(
                `SELECT * FROM VW_DEMANDA_LISTAGEM WHERE ID_DEMANDA = ?`,
                [id]
            );

            res.status(200).json(resultado[0]);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao atualizar atribuição da demanda.' });
        } finally {
            if (conn) conn.release();
        }
    }
);

// PATCH /demandas/:id/status: altera status da demanda (inclui cancelamento lógico)
// não usa "autorizar" com perfis fixos porque a regra de quem pode mudar pra qual status
// depende do status atual e de quem é o responsável (ver podeAlterarStatus em permissoes.ts)
router.patch('/demandas/:id/status', autenticar, async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ erro: 'Id inválido.' });
        return;
    }

    // confere se o status enviado é um dos nomes de status que existem no sistema
    const { status } = req.body ?? {};
    if (typeof status !== 'string' || !(status in STATUS_ID_POR_NOME)) {
        res.status(400).json({
            erro: `Status inválido. Valores aceitos: ${Object.keys(STATUS_ID_POR_NOME).join(', ')}.`
        });
        return;
    }

    const novoStatusId = STATUS_ID_POR_NOME[status];
    const usuario = req.usuario!;

    let conn: PoolConnection | undefined;
    try {
        conn = await getConn();

        const [rows] = await conn.execute<RowDataPacket[]>(
            `SELECT ID_DEMANDA, ID_PROJETO, ID_STATUS, STATUS, ID_RESPONSAVEL
               FROM VW_DEMANDA_LISTAGEM
              WHERE ID_DEMANDA = ?`,
            [id]
        );

        if (rows.length === 0) {
            res.status(404).json({ erro: 'Demanda não encontrada.' });
            return;
        }

        const demanda = rows[0];
        const statusAtualId = Number(demanda.ID_STATUS);
        const statusAtualNome = String(demanda.STATUS);

        // confere se o usuário está vinculado ao projeto dessa demanda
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

        // confere se esse perfil pode fazer essa transição de status específica (ex: Membro só avança as suas)
        const atribuidaAoUsuario = demanda.ID_RESPONSAVEL === usuario.idUsuario;
        const permitido = podeAlterarStatus(
            usuario.idPerfil,
            statusAtualId,
            novoStatusId,
            atribuidaAoUsuario
        );

        if (!permitido) {
            res.status(403).json({
                erro: `Transição de "${statusAtualNome}" para "${status}" não permitida para o seu perfil.`
            });
            return;
        }

        await conn.execute<ResultSetHeader>(
            `UPDATE DEMANDA
                SET ID_STATUS = ?,
                    DATA_ATUALIZACAO = NOW(6)
              WHERE ID_DEMANDA = ?`,
            [novoStatusId, id]
        );

        // cancelar vira um tipo de histórico próprio (CANCELAMENTO), diferente de uma troca de status normal
        const tipoHistorico = novoStatusId === STATUS_DEMANDA.CANCELADA ? 'CANCELAMENTO' : 'STATUS';
        await registrarHistorico(
            id,
            usuario.idUsuario,
            tipoHistorico,
            statusAtualNome,
            STATUS_NOME_POR_ID[novoStatusId]
        );

        const [resultado] = await conn.execute<RowDataPacket[]>(
            `SELECT * FROM VW_DEMANDA_LISTAGEM WHERE ID_DEMANDA = ?`,
            [id]
        );

        res.status(200).json(resultado[0]);
    } catch (erro) {
        console.error('Erro ao atualizar status da demanda:', erro);
        res.status(500).json({ erro: 'Erro ao atualizar status da demanda.' });
    } finally {
        if (conn) conn.release();
    }
});

export default router;
