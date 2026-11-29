-- =====================================================================
-- SISTEMA DE ACOMPANHAMENTO DE DEMANDAS DE DESENVOLVIMENTO
-- Projeto Integrador 2 - PUC-Campinas 2026
-- Autor: Jhenyfer da Silva Souza
--
-- Usuarios dos tres perfis.
-- Senhas (guardadas como hash bcrypt):
--   Administrador    -> Admin@123
--   Lider de Projeto -> Lider@123
--   Membro da Equipe -> Membro@123
-- =====================================================================

USE pi_ii_time_9;
SET NAMES utf8mb4;

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL, ATIVO) VALUES
('Ana Lima', 'ana.lima@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 1, 'S'),
('Carlos Souza', 'carlos.souza@sistema.com', '$2b$10$lv9CxxCchE7LqaY8DrzPjOzXeZ7YNKIiHi0n8nZkvhOrn.cTSrIsy', 2, 'S'),
('Mariana Ribeiro', 'mariana.ribeiro@sistema.com', '$2b$10$lv9CxxCchE7LqaY8DrzPjOzXeZ7YNKIiHi0n8nZkvhOrn.cTSrIsy', 2, 'S'),
('Pedro Alves', 'pedro.alves@sistema.com', '$2b$10$eATij.Wmxpo.SPg/0qcFz.QPJCHty3s.6AxXXgkg74Xj/posGkI1K', 3, 'S'),
('Juliana Martins', 'juliana.martins@sistema.com', '$2b$10$eATij.Wmxpo.SPg/0qcFz.QPJCHty3s.6AxXXgkg74Xj/posGkI1K', 3, 'S'),
('Rafael Costa', 'rafael.costa@sistema.com', '$2b$10$eATij.Wmxpo.SPg/0qcFz.QPJCHty3s.6AxXXgkg74Xj/posGkI1K', 3, 'S');

SELECT u.ID_USUARIO, u.NOME, u.EMAIL, p.NOME AS PERFIL FROM USUARIO u JOIN PERFIL p ON p.ID_PERFIL = u.ID_PERFIL ORDER BY u.ID_USUARIO;
