/*
Autor: Arthur Peripolli da Silva
Descrição: Rota GET /dashboard conectada ao MySQL (VW_DEMANDA_LISTAGEM) com filtro de visibilidade por projeto
*/

import { Router, Request, Response } from 'express';
import { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { getConn } from '../db.js';
import { autenticar } from '../middlewares/autenticar.js';
import { PERFIS } from '../utils/permissoes.js';

const router = Router();

// Toda rota de leitura exige autenticação e respeita o vínculo do usuário com os projetos
router.get('/dashboard', autenticar, async (req: Request, res: Response) => {
    let conn: PoolConnection | undefined;

    try {
        conn = await getConn();

        const usuario = req.usuario!;
        const isAdmin = usuario.idPerfil === PERFIS.ADMINISTRADOR;

        // Administrador visualiza todos os projetos; Líder e Membro visualizam apenas os projetos vinculados
        const filtroProjetoWhere = isAdmin
            ? ''
            : `WHERE ID_PROJETO IN (SELECT ID_PROJETO FROM PROJETO_USUARIO WHERE ID_USUARIO = ? AND ATIVO = 'S')`;

        const filtroProjetoAnd = isAdmin
            ? ''
            : `AND ID_PROJETO IN (SELECT ID_PROJETO FROM PROJETO_USUARIO WHERE ID_USUARIO = ? AND ATIVO = 'S')`;

        const paramsVisibilidade = isAdmin ? [] : [usuario.idUsuario];

        // 1. Total de demandas cadastradas visíveis ao usuário
        const [totalRows] = await conn.execute<RowDataPacket[]>(
            `SELECT COUNT(*) AS TOTAL
               FROM VW_DEMANDA_LISTAGEM
               ${filtroProjetoWhere}`,
            paramsVisibilidade
        );

        // 2. Quantidade de demandas por status
        const [statusRows] = await conn.execute<RowDataPacket[]>(
            `SELECT STATUS AS NOME, COUNT(*) AS QUANTIDADE
               FROM VW_DEMANDA_LISTAGEM
               ${filtroProjetoWhere}
              GROUP BY STATUS`,
            paramsVisibilidade
        );

        // 3. Quantidade de demandas por prioridade
        const [prioridadeRows] = await conn.execute<RowDataPacket[]>(
            `SELECT PRIORIDADE AS NOME, COUNT(*) AS QUANTIDADE
               FROM VW_DEMANDA_LISTAGEM
               ${filtroProjetoWhere}
              GROUP BY PRIORIDADE`,
            paramsVisibilidade
        );

        // 4. Quantidade de demandas por tipo
        const [tipoRows] = await conn.execute<RowDataPacket[]>(
            `SELECT TIPO AS NOME, COUNT(*) AS QUANTIDADE
               FROM VW_DEMANDA_LISTAGEM
               ${filtroProjetoWhere}
              GROUP BY TIPO`,
            paramsVisibilidade
        );

        // 5. Demandas críticas em aberto
        const [criticasRows] = await conn.execute<RowDataPacket[]>(
            `SELECT
                ID_DEMANDA AS \`id\`,
                TITULO AS \`titulo\`,
                DESCRICAO AS \`descricao\`,
                TIPO AS \`tipo\`,
                PRIORIDADE AS \`prioridade\`,
                STATUS AS \`status\`,
                ID_PROJETO AS \`projetoId\`,
                PROJETO AS \`projeto\`,
                ID_RESPONSAVEL AS \`responsavelId\`,
                RESPONSAVEL AS \`responsavel\`,
                DATE_FORMAT(DATA_CRIACAO, '%Y-%m-%d') AS \`dataCriacao\`,
                DATE_FORMAT(DATA_ATUALIZACAO, '%Y-%m-%d') AS \`dataAtualizacao\`,
                DATE_FORMAT(PRAZO_FINALIZACAO, '%Y-%m-%d') AS \`prazoFinalizacao\`
               FROM VW_DEMANDA_LISTAGEM
              WHERE NIVEL_PRIORIDADE = 1
                AND STATUS_FINAL = 'N'
                ${filtroProjetoAnd}
              ORDER BY PRAZO_FINALIZACAO IS NULL ASC, PRAZO_FINALIZACAO ASC`,
            paramsVisibilidade
        );

        // 6. Demandas em aberto vencidas ou com prazo nos próximos 7 dias
        const [prazoRows] = await conn.execute<RowDataPacket[]>(
            `SELECT
                ID_DEMANDA AS \`id\`,
                TITULO AS \`titulo\`,
                DESCRICAO AS \`descricao\`,
                TIPO AS \`tipo\`,
                PRIORIDADE AS \`prioridade\`,
                STATUS AS \`status\`,
                ID_PROJETO AS \`projetoId\`,
                PROJETO AS \`projeto\`,
                ID_RESPONSAVEL AS \`responsavelId\`,
                RESPONSAVEL AS \`responsavel\`,
                DATE_FORMAT(DATA_CRIACAO, '%Y-%m-%d') AS \`dataCriacao\`,
                DATE_FORMAT(DATA_ATUALIZACAO, '%Y-%m-%d') AS \`dataAtualizacao\`,
                DATE_FORMAT(PRAZO_FINALIZACAO, '%Y-%m-%d') AS \`prazoFinalizacao\`
               FROM VW_DEMANDA_LISTAGEM
              WHERE STATUS_FINAL = 'N'
                AND PRAZO_FINALIZACAO IS NOT NULL
                AND PRAZO_FINALIZACAO < CURDATE() + INTERVAL 8 DAY
                ${filtroProjetoAnd}
              ORDER BY PRAZO_FINALIZACAO ASC`,
            paramsVisibilidade
        );

        // 7. Todas as demandas visíveis ao usuário (para exibir na seção de resultados filtrados do Dashboard)
        const [todasRows] = await conn.execute<RowDataPacket[]>(
            `SELECT
                ID_DEMANDA AS \`id\`,
                TITULO AS \`titulo\`,
                DESCRICAO AS \`descricao\`,
                TIPO AS \`tipo\`,
                PRIORIDADE AS \`prioridade\`,
                STATUS AS \`status\`,
                ID_PROJETO AS \`projetoId\`,
                PROJETO AS \`projeto\`,
                ID_RESPONSAVEL AS \`responsavelId\`,
                RESPONSAVEL AS \`responsavel\`,
                DATE_FORMAT(DATA_CRIACAO, '%Y-%m-%d') AS \`dataCriacao\`,
                DATE_FORMAT(DATA_ATUALIZACAO, '%Y-%m-%d') AS \`dataAtualizacao\`,
                DATE_FORMAT(PRAZO_FINALIZACAO, '%Y-%m-%d') AS \`prazoFinalizacao\`
               FROM VW_DEMANDA_LISTAGEM
               ${filtroProjetoWhere}
              ORDER BY DATA_CRIACAO DESC, ID_DEMANDA DESC`,
            paramsVisibilidade
        );

        // Inicializa todas as categorias com 0 para garantir retorno completo
        const porStatus: Record<string, number> = {
            'Aberta': 0,
            'Em andamento': 0,
            'Em revisão': 0,
            'Concluída': 0,
            'Cancelada': 0
        };

        const porPrioridade: Record<string, number> = {
            'Crítica': 0,
            'Alta': 0,
            'Média': 0,
            'Baixa': 0
        };

        const porTipo: Record<string, number> = {
            'Tarefa': 0,
            'Defeito': 0,
            'Melhoria': 0,
            'Documentação': 0
        };

        for (const row of statusRows) {
            porStatus[row.NOME] = Number(row.QUANTIDADE);
        }

        for (const row of prioridadeRows) {
            porPrioridade[row.NOME] = Number(row.QUANTIDADE);
        }

        for (const row of tipoRows) {
            porTipo[row.NOME] = Number(row.QUANTIDADE);
        }

        const total = Number(totalRows[0]?.TOTAL ?? 0);

        res.status(200).json({
            total,
            porStatus,
            porPrioridade,
            porTipo,
            criticasEmAberto: criticasRows,
            proximasDoPrazo: prazoRows,
            todasDemandas: todasRows
        });
    } catch (error) {
        console.error('Erro ao consultar dashboard:', error);
        res.status(500).json({
            erro: 'Não foi possível carregar os dados do dashboard.'
        });
    } finally {
        if (conn) {
            conn.release();
        }
    }
});

export default router;