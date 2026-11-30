/*
Autor: Eduardo Zinetti Betini
Funções auxiliares usadas pelos dados de exemplo (dados/demandas.ts) pra gerar
datas relativas a "hoje", sem precisar escrever datas fixas no código.
Hoje não é mais chamado por nenhuma rota, já que o backend usa o MySQL.
*/

const DIA_MS = 24 * 60 * 60 * 1000;

// Data/hora (ISO 8601) de N dias atrás. Usada em dataCriacao, dataAtualizacao, dataHora.
export const diasAtras = (dias: number): string =>
  new Date(Date.now() - dias * DIA_MS).toISOString();

// Data (AAAA-MM-DD) daqui a N dias; use número negativo para prazos vencidos.
export const prazoEmDias = (dias: number): string =>
  new Date(Date.now() + dias * DIA_MS).toISOString().slice(0, 10);
