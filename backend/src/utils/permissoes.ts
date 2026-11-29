
/*
    Autor: Jhenyfer da Silva Souza
    Arquivo: permissoes.ts

    Descrição:
    Este módulo define as constantes utilizadas no controle
    de acesso e valida se um usuário possui autorização para
    realizar a transição de status de uma demanda.
*/


/*
    PERFIS DE USUÁRIO

*/
export const PERFIS = {
    ADMINISTRADOR: 1,
    LIDER_PROJETO: 2,
    MEMBRO_EQUIPE: 3
} as const;


/*
    STATUS DAS DEMANDAS
*/
export const STATUS_DEMANDA = {
    ABERTA: 1,
    EM_ANDAMENTO: 2,
    EM_REVISAO: 3,
    CONCLUIDA: 4,
    CANCELADA: 5
} as const;


/*
    MAPEAMENTO DE STATUS POR ID
*/
export const STATUS_NOME_POR_ID: Record<number, string> = {

    // Relaciona cada identificador ao nome de seu respectivo status.
    [STATUS_DEMANDA.ABERTA]: 'Aberta',
    [STATUS_DEMANDA.EM_ANDAMENTO]: 'Em andamento',
    [STATUS_DEMANDA.EM_REVISAO]: 'Em revisão',
    [STATUS_DEMANDA.CONCLUIDA]: 'Concluída',
    [STATUS_DEMANDA.CANCELADA]: 'Cancelada'
};


/*
    MAPEAMENTO DE STATUS POR NOME
*/
export const STATUS_ID_POR_NOME: Record<string, number> = {

    // Relaciona cada nome ao identificador correspondente.
    'Aberta': STATUS_DEMANDA.ABERTA,
    'Em andamento': STATUS_DEMANDA.EM_ANDAMENTO,
    'Em revisão': STATUS_DEMANDA.EM_REVISAO,
    'Concluída': STATUS_DEMANDA.CONCLUIDA,
    'Cancelada': STATUS_DEMANDA.CANCELADA
};


/*
    REGRAS DE TRANSIÇÃO DE STATUS
    Define quais mudanças de status são permitidas para cada perfil
*/


/*
    TRANSIÇÕES DO ADMINISTRADOR E LÍDER DE PROJETO
*/
const TRANSICOES_ADMIN_LIDER: Record<number, number[]> = {

    // Uma demanda aberta pode entrar em andamento ou ser cancelada.
    [STATUS_DEMANDA.ABERTA]: [
        STATUS_DEMANDA.EM_ANDAMENTO,
        STATUS_DEMANDA.CANCELADA
    ],

    // Uma demanda em andamento pode entrar em revisão ou ser cancelada.
    [STATUS_DEMANDA.EM_ANDAMENTO]: [
        STATUS_DEMANDA.EM_REVISAO,
        STATUS_DEMANDA.CANCELADA
    ],

    // Uma demanda em revisão pode retornar ao andamento,
    // ser concluída ou ser cancelada.
    [STATUS_DEMANDA.EM_REVISAO]: [
        STATUS_DEMANDA.EM_ANDAMENTO,
        STATUS_DEMANDA.CONCLUIDA,
        STATUS_DEMANDA.CANCELADA
    ],

    // Demandas concluídas não permitem novas alterações de status.
    [STATUS_DEMANDA.CONCLUIDA]: [],

    // Demandas canceladas não permitem novas alterações de status.
    [STATUS_DEMANDA.CANCELADA]: []
};


/*
    TRANSIÇÕES DO MEMBRO DA EQUIPE
*/
const TRANSICOES_MEMBRO: Record<number, number[]> = {

    // Permite iniciar uma demanda que esteja aberta.
    [STATUS_DEMANDA.ABERTA]: [
        STATUS_DEMANDA.EM_ANDAMENTO
    ],

    // Permite encaminhar uma demanda em andamento para revisão.
    [STATUS_DEMANDA.EM_ANDAMENTO]: [
        STATUS_DEMANDA.EM_REVISAO
    ],

    // O membro não pode alterar o status de demandas em revisão.
    [STATUS_DEMANDA.EM_REVISAO]: [],

    // O membro não pode alterar demandas concluídas.
    [STATUS_DEMANDA.CONCLUIDA]: [],

    // O membro não pode alterar demandas canceladas.
    [STATUS_DEMANDA.CANCELADA]: []
};


/*
 Verifica se um usuário possui permissão para realizar
 uma alteração de status em determinada demanda.
 */
export function podeAlterarStatus(
    idPerfil: number,
    statusAtual: number,
    novoStatus: number,
    demandaAtribuidaAoUsuario: boolean = false
): boolean {

    // Impede que o usuário solicite uma alteração para o mesmo status.
    if (statusAtual === novoStatus) {
        return false;
    }

    /*
        VALIDAÇÃO DO ADMINISTRADOR E LÍDER DE PROJETO
    */
    if (idPerfil === PERFIS.ADMINISTRADOR || idPerfil === PERFIS.LIDER_PROJETO) {
        return TRANSICOES_ADMIN_LIDER[statusAtual]?.includes(novoStatus) ?? false;
    }

    /*
        VALIDAÇÃO DO MEMBRO DA EQUIPE
    */
    if (idPerfil === PERFIS.MEMBRO_EQUIPE) {

        // Impede alterações em demandas que não estão atribuídas ao membro.
        if (!demandaAtribuidaAoUsuario) {
            return false;
        }

        // Verifica se a transição solicitada é permitida para o membro.
        return TRANSICOES_MEMBRO[statusAtual]?.includes(novoStatus) ?? false;
    }

    // Bloqueia a alteração caso o perfil não seja reconhecido pelo sistema.
    return false;
}
