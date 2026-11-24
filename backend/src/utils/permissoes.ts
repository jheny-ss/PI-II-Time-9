/*
Autor: Jhenyfer da Silva Souza
Responsabilidade: centralizar os perfis, status e regras de
permissão para alteração de status das demandas.
*/

export const PERFIS = {
    ADMINISTRADOR: 1,
    LIDER_PROJETO: 2,
    MEMBRO_EQUIPE: 3
} as const;

export const STATUS_DEMANDA = {
    ABERTA: 1,
    EM_ANDAMENTO: 2,
    EM_REVISAO: 3,
    CONCLUIDA: 4,
    CANCELADA: 5
} as const;

export const STATUS_NOME_POR_ID: Record<number, string> = {
    [STATUS_DEMANDA.ABERTA]: 'Aberta',
    [STATUS_DEMANDA.EM_ANDAMENTO]: 'Em andamento',
    [STATUS_DEMANDA.EM_REVISAO]: 'Em revisão',
    [STATUS_DEMANDA.CONCLUIDA]: 'Concluída',
    [STATUS_DEMANDA.CANCELADA]: 'Cancelada'
};

export const STATUS_ID_POR_NOME: Record<string, number> = {
    'Aberta': STATUS_DEMANDA.ABERTA,
    'Em andamento': STATUS_DEMANDA.EM_ANDAMENTO,
    'Em revisão': STATUS_DEMANDA.EM_REVISAO,
    'Concluída': STATUS_DEMANDA.CONCLUIDA,
    'Cancelada': STATUS_DEMANDA.CANCELADA
};

/*
Regras de transição (Documento de Visão, itens 2.1 e 2.2.4):
- Administrador e Líder de Projeto: todas as transições válidas do fluxo.
  Demandas já Concluídas ou Canceladas não podem mais mudar de status.
- Membro da Equipe: apenas Aberta -> Em andamento e Em andamento -> Em revisão,
  somente nas demandas atribuídas a ele.
*/
const TRANSICOES_ADMIN_LIDER: Record<number, number[]> = {
    [STATUS_DEMANDA.ABERTA]: [
        STATUS_DEMANDA.EM_ANDAMENTO,
        STATUS_DEMANDA.CANCELADA
    ],
    [STATUS_DEMANDA.EM_ANDAMENTO]: [
        STATUS_DEMANDA.EM_REVISAO,
        STATUS_DEMANDA.CANCELADA
    ],
    [STATUS_DEMANDA.EM_REVISAO]: [
        STATUS_DEMANDA.EM_ANDAMENTO,
        STATUS_DEMANDA.CONCLUIDA,
        STATUS_DEMANDA.CANCELADA
    ],
    [STATUS_DEMANDA.CONCLUIDA]: [],
    [STATUS_DEMANDA.CANCELADA]: []
};

const TRANSICOES_MEMBRO: Record<number, number[]> = {
    [STATUS_DEMANDA.ABERTA]: [
        STATUS_DEMANDA.EM_ANDAMENTO
    ],
    [STATUS_DEMANDA.EM_ANDAMENTO]: [
        STATUS_DEMANDA.EM_REVISAO
    ],
    [STATUS_DEMANDA.EM_REVISAO]: [],
    [STATUS_DEMANDA.CONCLUIDA]: [],
    [STATUS_DEMANDA.CANCELADA]: []
};

/**
 * Verifica se o usuário pode realizar a transição de status solicitada.
 */
export function podeAlterarStatus(
    idPerfil: number,
    statusAtual: number,
    novoStatus: number,
    demandaAtribuidaAoUsuario: boolean = false
): boolean {
    if (statusAtual === novoStatus) {
        return false;
    }

    if (idPerfil === PERFIS.ADMINISTRADOR || idPerfil === PERFIS.LIDER_PROJETO) {
        return TRANSICOES_ADMIN_LIDER[statusAtual]?.includes(novoStatus) ?? false;
    }

    if (idPerfil === PERFIS.MEMBRO_EQUIPE) {
        if (!demandaAtribuidaAoUsuario) {
            return false;
        }
        return TRANSICOES_MEMBRO[statusAtual]?.includes(novoStatus) ?? false;
    }

    return false;
}