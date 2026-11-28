/*
Autor: Eduardo Zinetti Betini
Descrição: Constantes e tipos de domínio compartilhados entre as rotas da API.
*/

export type Perfil = 'Administrador' | 'Líder de Projeto' | 'Membro da Equipe';

export const TIPOS_DEMANDA = ['Tarefa', 'Defeito', 'Melhoria', 'Documentação'] as const;
export type TipoDemanda = (typeof TIPOS_DEMANDA)[number];

export const PRIORIDADES = ['Crítica', 'Alta', 'Média', 'Baixa'] as const;
export type Prioridade = (typeof PRIORIDADES)[number];

export const STATUS_DEMANDA = ['Aberta', 'Em andamento', 'Em revisão', 'Concluída', 'Cancelada'] as const;
export type StatusDemanda = (typeof STATUS_DEMANDA)[number];