-- =====================================================================
-- SISTEMA DE ACOMPANHAMENTO DE DEMANDAS DE DESENVOLVIMENTO
-- Projeto Integrador 2 - PUC-Campinas 2026
-- Autor: Julia Bezerra de Paula
--
-- Historico de alteracoes das demandas de teste (o que a API teria gravado
-- se essas demandas tivessem sido criadas e alteradas pelo sistema).
-- A demanda e buscada pelo TITULO e o usuario pelo EMAIL. As frases seguem o
-- mesmo formato que a API grava (registrarHistorico em rotas/historico.ts).
-- =====================================================================

USE pi_ii_time_9;
SET NAMES utf8mb4;

-- 1) Corrigir erro de validação no login com e-mail maiúsculo
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Ana Lima criou a demanda.', NOW(6) - INTERVAL 48 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'ana.lima@sistema.com'
 WHERE d.TITULO = 'Corrigir erro de validação no login com e-mail maiúsculo';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'RESPONSAVEL', NULL, 'Pedro Alves', 'Carlos Souza atribuiu a demanda para Pedro Alves.', NOW(6) - INTERVAL 32 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Corrigir erro de validação no login com e-mail maiúsculo';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Pedro Alves alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 16 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Corrigir erro de validação no login com e-mail maiúsculo';

-- 2) Implementar filtro por prioridade na listagem de demandas
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 120 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Implementar filtro por prioridade na listagem de demandas';

-- 3) Sincronização offline do catálogo de produtos
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 216 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Sincronização offline do catálogo de produtos';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Juliana Martins alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 144 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'juliana.martins@sistema.com'
 WHERE d.TITULO = 'Sincronização offline do catálogo de produtos';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em andamento', 'Em revisão', 'Juliana Martins alterou o status da demanda de Em andamento para Em revisão.', NOW(6) - INTERVAL 72 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'juliana.martins@sistema.com'
 WHERE d.TITULO = 'Sincronização offline do catálogo de produtos';

-- 4) Otimizar índices das consultas do dashboard
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 360 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Otimizar índices das consultas do dashboard';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Rafael Costa alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 270 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
 WHERE d.TITULO = 'Otimizar índices das consultas do dashboard';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em andamento', 'Em revisão', 'Rafael Costa alterou o status da demanda de Em andamento para Em revisão.', NOW(6) - INTERVAL 180 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
 WHERE d.TITULO = 'Otimizar índices das consultas do dashboard';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em revisão', 'Concluída', 'Mariana Ribeiro alterou o status da demanda de Em revisão para Concluída.', NOW(6) - INTERVAL 90 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Otimizar índices das consultas do dashboard';

-- 5) Revisar pool de conexões com MySQL 8
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 168 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Revisar pool de conexões com MySQL 8';


-- 6) Corrigir travamento ao aplicar cupom inválido
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 24 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Corrigir travamento ao aplicar cupom inválido';

-- 7) Atualizar manual do usuário do aplicativo
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 144 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Atualizar manual do usuário do aplicativo';

-- 8) Migrar banco de produção para o novo servidor
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 240 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Migrar banco de produção para o novo servidor';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Rafael Costa alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 120 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
 WHERE d.TITULO = 'Migrar banco de produção para o novo servidor';

-- 9) Revisar política de backup dos servidores
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 288 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Revisar política de backup dos servidores';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Rafael Costa alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 192 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
 WHERE d.TITULO = 'Revisar política de backup dos servidores';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em andamento', 'Em revisão', 'Rafael Costa alterou o status da demanda de Em andamento para Em revisão.', NOW(6) - INTERVAL 96 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
 WHERE d.TITULO = 'Revisar política de backup dos servidores';

-- 10) Ajustar layout da tela de pedidos no celular
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 480 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Ajustar layout da tela de pedidos no celular';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CANCELAMENTO', 'Aberta', 'Cancelada', 'Carlos Souza cancelou a demanda (status anterior: Aberta).', NOW(6) - INTERVAL 240 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Ajustar layout da tela de pedidos no celular';

-- 11) Exportar relatório de chamados em PDF
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 600 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Exportar relatório de chamados em PDF';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Pedro Alves alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 450 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Exportar relatório de chamados em PDF';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em andamento', 'Em revisão', 'Pedro Alves alterou o status da demanda de Em andamento para Em revisão.', NOW(6) - INTERVAL 300 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Exportar relatório de chamados em PDF';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em revisão', 'Concluída', 'Carlos Souza alterou o status da demanda de Em revisão para Concluída.', NOW(6) - INTERVAL 150 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Exportar relatório de chamados em PDF';

-- 12) Corrigir envio duplicado de e-mail de confirmação
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 192 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Corrigir envio duplicado de e-mail de confirmação';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Pedro Alves alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 128 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Corrigir envio duplicado de e-mail de confirmação';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Em andamento', 'Em revisão', 'Pedro Alves alterou o status da demanda de Em andamento para Em revisão.', NOW(6) - INTERVAL 64 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Corrigir envio duplicado de e-mail de confirmação';

-- 13) Documentar endpoints da API de chamados
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Ana Lima criou a demanda.', NOW(6) - INTERVAL 96 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'ana.lima@sistema.com'
 WHERE d.TITULO = 'Documentar endpoints da API de chamados';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Pedro Alves alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 48 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Documentar endpoints da API de chamados';

-- 14) Implementar busca por cliente no portal
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.', NOW(6) - INTERVAL 72 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Implementar busca por cliente no portal';

-- 15) Falha de sincronização ao perder conexão
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 720 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Falha de sincronização ao perder conexão';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'STATUS', 'Aberta', 'Em andamento', 'Juliana Martins alterou o status da demanda de Aberta para Em andamento.', NOW(6) - INTERVAL 480 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'juliana.martins@sistema.com'
 WHERE d.TITULO = 'Falha de sincronização ao perder conexão';
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CANCELAMENTO', 'Em andamento', 'Cancelada', 'Mariana Ribeiro cancelou a demanda (status anterior: Em andamento).', NOW(6) - INTERVAL 240 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Falha de sincronização ao perder conexão';

-- 16) Padronizar nomes dos servidores migrados
INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.', NOW(6) - INTERVAL 48 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
 WHERE d.TITULO = 'Padronizar nomes dos servidores migrados';

COMMIT;

-- Conferencia: historico de todas as demandas, em ordem.
SELECT h.ID_DEMANDA, h.TIPO_ALTERACAO, h.DESCRICAO, u.NOME AS USUARIO FROM HISTORICO_ALTERACAO h JOIN USUARIO u ON u.ID_USUARIO = h.ID_USUARIO ORDER BY h.ID_DEMANDA, h.DATA_HORA, h.ID_HISTORICO;