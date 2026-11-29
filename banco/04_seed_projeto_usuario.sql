-- =====================================================================
-- SISTEMA DE ACOMPANHAMENTO DE DEMANDAS DE DESENVOLVIMENTO
-- Projeto Integrador 2 - PUC-Campinas 2026
-- Autor: Julia Bezerra de Paula
--
-- Vinculos entre usuarios e projetos.
-- Precisa dos usuarios (02) e dos projetos (03) ja gravados: se rodar antes,
-- nenhuma linha e inserida e Lider/Membro nao enxergam nenhuma demanda.
-- =====================================================================

USE pi_ii_time_9;
SET NAMES utf8mb4;

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO, ATIVO)
SELECT p.ID_PROJETO, u.ID_USUARIO, 'S'
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'ana.lima@sistema.com';

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO, ATIVO)
SELECT p.ID_PROJETO, u.ID_USUARIO, 'S'
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
WHERE p.NOME IN ('Portal do Cliente', 'Aplicativo Mobile de Vendas');

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO, ATIVO)
SELECT p.ID_PROJETO, u.ID_USUARIO, 'S'
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
WHERE p.NOME IN ('Aplicativo Mobile de Vendas', 'Migração de Infraestrutura');

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO, ATIVO)
SELECT p.ID_PROJETO, u.ID_USUARIO, 'S'
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
WHERE p.NOME = 'Portal do Cliente';

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO, ATIVO)
SELECT p.ID_PROJETO, u.ID_USUARIO, 'S'
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'juliana.martins@sistema.com'
WHERE p.NOME = 'Aplicativo Mobile de Vendas';

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO, ATIVO)
SELECT p.ID_PROJETO, u.ID_USUARIO, 'S'
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
WHERE p.NOME = 'Migração de Infraestrutura';

SELECT p.NOME AS PROJETO, u.NOME AS USUARIO, pu.ATIVO FROM PROJETO_USUARIO pu JOIN PROJETO p ON p.ID_PROJETO = pu.ID_PROJETO JOIN USUARIO u ON u.ID_USUARIO = pu.ID_USUARIO ORDER BY p.NOME, u.NOME;