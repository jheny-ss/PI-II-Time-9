/*
Autor: Eduardo Zinetti Betini
Descrição: Constantes e tipos de domínio compartilhados entre as rotas da API.
*/

// os três perfis de usuário que o sistema reconhece (Documento de Visão, item 2.1)
export type Perfil = 'Administrador' | 'Líder de Projeto' | 'Membro da Equipe';

// tipos de demanda aceitos; usado pra validar o campo "tipo" nas rotas de demandas
export const TIPOS_DEMANDA = ['Tarefa', 'Defeito', 'Melhoria', 'Documentação'] as const;
export type TipoDemanda = (typeof TIPOS_DEMANDA)[number];

// prioridades aceitas; usado pra validar o campo "prioridade" nas rotas de demandas
export const PRIORIDADES = ['Crítica', 'Alta', 'Média', 'Baixa'] as const;
export type Prioridade = (typeof PRIORIDADES)[number];

// nomes dos status possíveis de uma demanda, na ordem do fluxo normal
export const STATUS_DEMANDA = ['Aberta', 'Em andamento', 'Em revisão', 'Concluída', 'Cancelada'] as const;
export type StatusDemanda = (typeof STATUS_DEMANDA)[number];