-- =====================================================================
-- SISTEMA DE ACOMPANHAMENTO DE DEMANDAS DE DESENVOLVIMENTO
-- Projeto Integrador 2 - PUC-Campinas 2026
-- Autor: Eduardo Zinetti Betini
--
-- Demandas de teste: 16 no total, cobrindo todos os casos da aplicacao.
--   Status:     6 Aberta | 3 Em andamento | 3 Em revisao | 2 Concluida | 2 Cancelada
--   Prioridade: 4 Critica | 4 Alta | 5 Media | 3 Baixa
--   Tipo:       5 Tarefa | 4 Defeito | 4 Melhoria | 3 Documentacao
--   Mais: atrasadas, prazo no limite de 7 e 8 dias, sem responsavel, sem prazo,
--   e demandas de cada membro em cada etapa para testar as mudancas de status.
--
-- Cada demanda e um INSERT ... SELECT: o tipo, a prioridade, o status e o
-- projeto sao buscados pelo NOME, e os usuarios pelo EMAIL, entao o script
-- nao depende da numeracao (ids) das outras tabelas.
-- As datas sao relativas ao dia em que o script roda (NOW/CURDATE).
-- =====================================================================

USE pi_ii_time_9;
SET NAMES utf8mb4;

-- 1) critica EM ANDAMENTO, prazo em 3 dias (entra em proximas do prazo); Pedro (membro) pode enviar para revisao
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Corrigir erro de validação no login com e-mail maiúsculo',
       'Usuários que digitam o e-mail com letras maiúsculas recebem erro 401 mesmo com senha correta.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 2 DAY,
       NOW(6),
       CURDATE() + INTERVAL 3 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Crítica'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Em andamento'
  JOIN PROJETO pr        ON pr.NOME = 'Portal do Cliente'
  JOIN USUARIO c         ON c.EMAIL = 'ana.lima@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'pedro.alves@sistema.com'
 WHERE t.NOME = 'Defeito';

-- 2) ATRASADA e ainda Aberta (prazo venceu ha 2 dias); Pedro (membro) pode iniciar
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Implementar filtro por prioridade na listagem de demandas',
       'Permitir filtrar demandas por nível de prioridade na tela principal.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 5 DAY,
       NOW(6) - INTERVAL 5 DAY,
       CURDATE() - INTERVAL 2 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Alta'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Aberta'
  JOIN PROJETO pr        ON pr.NOME = 'Portal do Cliente'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'pedro.alves@sistema.com'
 WHERE t.NOME = 'Tarefa';

-- 3) em revisao com prazo longe (fora dos 7 dias); Carlos ou Mariana (lideres do Aplicativo) podem concluir ou devolver
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Sincronização offline do catálogo de produtos',
       'Armazenar catálogo localmente para consulta sem conexão de rede.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 9 DAY,
       NOW(6) - INTERVAL 3 DAY,
       CURDATE() + INTERVAL 15 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Alta'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Em revisão'
  JOIN PROJETO pr        ON pr.NOME = 'Aplicativo Mobile de Vendas'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'juliana.martins@sistema.com'
 WHERE t.NOME = 'Tarefa';

-- 4) CONCLUIDA com prazo vencido (nao entra em proximas do prazo e nao pode ser cancelada)
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Otimizar índices das consultas do dashboard',
       'Criar índices compostos para reduzir o tempo de resposta dos indicadores.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 15 DAY,
       NOW(6) - INTERVAL 5 DAY,
       CURDATE() - INTERVAL 5 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Média'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Concluída'
  JOIN PROJETO pr        ON pr.NOME = 'Migração de Infraestrutura'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'rafael.costa@sistema.com'
 WHERE t.NOME = 'Melhoria';

-- 5) sem responsavel e sem prazo; Mariana (lider) pode atribuir e definir o prazo
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Revisar pool de conexões com MySQL 8',
       'Ajustar limite de conexões simultâneas e timeout do pool no backend.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, NULL, c.ID_USUARIO,
       NOW(6) - INTERVAL 7 DAY,
       NOW(6) - INTERVAL 7 DAY,
       NULL
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Média'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Aberta'
  JOIN PROJETO pr        ON pr.NOME = 'Migração de Infraestrutura'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE t.NOME = 'Documentação';

-- 6) critica em aberto, prazo amanha; Juliana (membro) pode iniciar
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Corrigir travamento ao aplicar cupom inválido',
       'O aplicativo fecha ao digitar um cupom de desconto que não existe.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 1 DAY,
       NOW(6) - INTERVAL 1 DAY,
       CURDATE() + INTERVAL 1 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Crítica'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Aberta'
  JOIN PROJETO pr        ON pr.NOME = 'Aplicativo Mobile de Vendas'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'juliana.martins@sistema.com'
 WHERE t.NOME = 'Defeito';

-- 7) prioridade Baixa, sem responsavel e sem prazo (Lider atribui)
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Atualizar manual do usuário do aplicativo',
       'Incluir as telas novas de pedido e catálogo no manual atual.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, NULL, c.ID_USUARIO,
       NOW(6) - INTERVAL 6 DAY,
       NOW(6) - INTERVAL 6 DAY,
       NULL
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Baixa'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Aberta'
  JOIN PROJETO pr        ON pr.NOME = 'Aplicativo Mobile de Vendas'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE t.NOME = 'Documentação';

-- 8) critica ATRASADA em andamento; Rafael (membro) pode enviar para revisao
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Migrar banco de produção para o novo servidor',
       'Mover o banco principal sem perda de dados nem indisponibilidade prolongada.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 10 DAY,
       NOW(6) - INTERVAL 3 DAY,
       CURDATE() - INTERVAL 1 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Crítica'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Em andamento'
  JOIN PROJETO pr        ON pr.NOME = 'Migração de Infraestrutura'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'rafael.costa@sistema.com'
 WHERE t.NOME = 'Tarefa';

-- 9) em revisao; Mariana (lider) pode concluir ou devolver para andamento
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Revisar política de backup dos servidores',
       'Conferir rotina diária de backup e o teste de restauração.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 12 DAY,
       NOW(6) - INTERVAL 4 DAY,
       CURDATE() + INTERVAL 2 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Média'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Em revisão'
  JOIN PROJETO pr        ON pr.NOME = 'Migração de Infraestrutura'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'rafael.costa@sistema.com'
 WHERE t.NOME = 'Tarefa';

-- 10) CANCELADA (nao aceita mais mudanca de status)
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Ajustar layout da tela de pedidos no celular',
       'Botões sobrepostos em telas menores que 5 polegadas.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 20 DAY,
       NOW(6) - INTERVAL 6 DAY,
       NULL
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Baixa'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Cancelada'
  JOIN PROJETO pr        ON pr.NOME = 'Aplicativo Mobile de Vendas'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'juliana.martins@sistema.com'
 WHERE t.NOME = 'Melhoria';

-- 11) CONCLUIDA no Portal (testar que nao pode ser cancelada)
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Exportar relatório de chamados em PDF',
       'Permitir que o cliente exporte o histórico de chamados em PDF.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 25 DAY,
       NOW(6) - INTERVAL 8 DAY,
       CURDATE() - INTERVAL 10 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Alta'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Concluída'
  JOIN PROJETO pr        ON pr.NOME = 'Portal do Cliente'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'pedro.alves@sistema.com'
 WHERE t.NOME = 'Melhoria';

-- 12) em revisao no Portal; Carlos (lider) pode concluir
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Corrigir envio duplicado de e-mail de confirmação',
       'O cliente recebe dois e-mails ao abrir um chamado.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 8 DAY,
       NOW(6) - INTERVAL 2 DAY,
       CURDATE() + INTERVAL 5 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Alta'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Em revisão'
  JOIN PROJETO pr        ON pr.NOME = 'Portal do Cliente'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'pedro.alves@sistema.com'
 WHERE t.NOME = 'Defeito';

-- 13) em andamento com prazo longe (fora dos 7 dias); Pedro (membro) envia para revisao
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Documentar endpoints da API de chamados',
       'Escrever a documentação das rotas de abertura e consulta de chamados.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 4 DAY,
       NOW(6) - INTERVAL 1 DAY,
       CURDATE() + INTERVAL 20 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Média'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Em andamento'
  JOIN PROJETO pr        ON pr.NOME = 'Portal do Cliente'
  JOIN USUARIO c         ON c.EMAIL = 'ana.lima@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'pedro.alves@sistema.com'
 WHERE t.NOME = 'Documentação';

-- 14) prazo daqui a 7 dias (limite que ENTRA em proximas do prazo), sem responsavel
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Implementar busca por cliente no portal',
       'Permitir localizar chamados pelo nome ou CPF do cliente.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, NULL, c.ID_USUARIO,
       NOW(6) - INTERVAL 3 DAY,
       NOW(6) - INTERVAL 3 DAY,
       CURDATE() + INTERVAL 7 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Baixa'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Aberta'
  JOIN PROJETO pr        ON pr.NOME = 'Portal do Cliente'
  JOIN USUARIO c         ON c.EMAIL = 'carlos.souza@sistema.com'
 WHERE t.NOME = 'Tarefa';

-- 15) critica CANCELADA (nao deve aparecer em criticas em aberto)
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Falha de sincronização ao perder conexão',
       'Pedidos feitos offline não eram enviados quando a conexão voltava.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 30 DAY,
       NOW(6) - INTERVAL 10 DAY,
       NULL
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Crítica'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Cancelada'
  JOIN PROJETO pr        ON pr.NOME = 'Aplicativo Mobile de Vendas'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'juliana.martins@sistema.com'
 WHERE t.NOME = 'Defeito';

-- 16) prazo daqui a 8 dias (limite que NAO entra em proximas do prazo); Rafael pode iniciar
INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, DATA_CRIACAO, DATA_ATUALIZACAO, PRAZO_FINALIZACAO)
SELECT 'Padronizar nomes dos servidores migrados',
       'Unificar o padrão de nomes de servidores e serviços após a migração.',
       t.ID_TIPO, p.ID_PRIORIDADE, s.ID_STATUS, pr.ID_PROJETO, r.ID_USUARIO, c.ID_USUARIO,
       NOW(6) - INTERVAL 2 DAY,
       NOW(6) - INTERVAL 2 DAY,
       CURDATE() + INTERVAL 8 DAY
  FROM TIPO_DEMANDA t
  JOIN PRIORIDADE p      ON p.NOME = 'Média'
  JOIN STATUS_DEMANDA s  ON s.NOME = 'Aberta'
  JOIN PROJETO pr        ON pr.NOME = 'Migração de Infraestrutura'
  JOIN USUARIO c         ON c.EMAIL = 'mariana.ribeiro@sistema.com'
  JOIN USUARIO r         ON r.EMAIL = 'rafael.costa@sistema.com'
 WHERE t.NOME = 'Melhoria';

COMMIT;

-- Conferencia: deve listar 16 demandas.
SELECT ID_DEMANDA, TITULO, TIPO, PRIORIDADE, STATUS, PROJETO, RESPONSAVEL, PRAZO_FINALIZACAO FROM VW_DEMANDA_LISTAGEM ORDER BY ID_DEMANDA;