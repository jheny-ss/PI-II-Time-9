-- =====================================================================
-- SISTEMA DE ACOMPANHAMENTO DE DEMANDAS DE DESENVOLVIMENTO
-- Projeto Integrador 2 - PUC-Campinas 2026
-- Autor: Eduardo Zinetti Betini
--
-- Projetos.
-- =====================================================================

USE pi_ii_time_9;
SET NAMES utf8mb4;

INSERT INTO PROJETO (NOME, DESCRICAO, ATIVO) VALUES
('Portal do Cliente', 'Sistema web para autoatendimento e acompanhamento de chamados.', 'S'),
('Aplicativo Mobile de Vendas', 'Aplicativo para força de vendas externa com sincronização offline.', 'S'),
('Migração de Infraestrutura', 'Migração dos bancos de dados legados e serviços para MySQL 8.', 'S');

SELECT ID_PROJETO, NOME, ATIVO FROM PROJETO ORDER BY ID_PROJETO;
