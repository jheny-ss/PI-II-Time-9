-- =====================================================================
-- SISTEMA DE ACOMPANHAMENTO DE DEMANDAS DE DESENVOLVIMENTO
-- Projeto Integrador 2 - PUC-Campinas 2026
-- Autor: Julia Bezerra de Paula
--
-- Comentarios das demandas de teste.
-- A demanda e buscada pelo TITULO e o autor pelo EMAIL; a data e hora sao
-- relativas ao momento em que o script roda (sempre depois da criacao da demanda).
-- =====================================================================

USE pi_ii_time_9;
SET NAMES utf8mb4;

-- Corrigir erro de validação no login com e-mail maiúsculo
INSERT INTO COMENTARIO (ID_DEMANDA, ID_USUARIO, TEXTO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'Prioridade máxima para liberar na próxima entrega.', NOW(6) - INTERVAL 30 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
 WHERE d.TITULO = 'Corrigir erro de validação no login com e-mail maiúsculo';

-- Corrigir erro de validação no login com e-mail maiúsculo
INSERT INTO COMENTARIO (ID_DEMANDA, ID_USUARIO, TEXTO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'Identificado: faltava normalizar o e-mail com toLowerCase() antes da consulta.', NOW(6) - INTERVAL 12 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
 WHERE d.TITULO = 'Corrigir erro de validação no login com e-mail maiúsculo';

-- Sincronização offline do catálogo de produtos
INSERT INTO COMENTARIO (ID_DEMANDA, ID_USUARIO, TEXTO, DATA_HORA)
SELECT d.ID_DEMANDA, u.ID_USUARIO, 'Implementação concluída, aguardando revisão do líder.', NOW(6) - INTERVAL 40 HOUR
  FROM DEMANDA d JOIN USUARIO u ON u.EMAIL = 'juliana.martins@sistema.com'
 WHERE d.TITULO = 'Sincronização offline do catálogo de produtos';

COMMIT;

-- Conferencia: deve listar 3 comentarios.
SELECT c.ID_DEMANDA, d.TITULO, u.NOME AS AUTOR, c.TEXTO FROM COMENTARIO c JOIN DEMANDA d ON d.ID_DEMANDA = c.ID_DEMANDA JOIN USUARIO u ON u.ID_USUARIO = c.ID_USUARIO ORDER BY c.ID_DEMANDA, c.ID_COMENTARIO;