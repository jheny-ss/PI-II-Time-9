-- =====================================================================
-- SCRIPT COMPLETO CONSOLIDADO: SCHEMA + SEEDS (PI-II-Time-9 - MySQL 8+)
-- =====================================================================

DROP DATABASE IF EXISTS pi_ii_time_9;
CREATE DATABASE pi_ii_time_9
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE pi_ii_time_9;

-- =====================================================================
-- 1. TABELAS DE DOMÍNIO
-- =====================================================================

CREATE TABLE PERFIL (
    ID_PERFIL INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE TIPO_DEMANDA (
    ID_TIPO INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE PRIORIDADE (
    ID_PRIORIDADE INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(30) NOT NULL UNIQUE,
    NIVEL_PRIORIDADE INT NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE STATUS_DEMANDA (
    ID_STATUS INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(30) NOT NULL UNIQUE,
    ORDEM_STATUS INT NOT NULL UNIQUE,
    STATUS_FINAL CHAR(1) NOT NULL DEFAULT 'N',
    CONSTRAINT CK_STATUS_FINAL CHECK (STATUS_FINAL IN ('S', 'N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 2. TABELAS PRINCIPAIS
-- =====================================================================

CREATE TABLE USUARIO (
    ID_USUARIO INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(120) NOT NULL,
    EMAIL VARCHAR(150) NOT NULL UNIQUE,
    SENHA_HASH VARCHAR(255) NOT NULL,
    ID_PERFIL INT NOT NULL,
    ATIVO CHAR(1) NOT NULL DEFAULT 'S',
    DATA_CRIACAO DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT FK_USUARIO_PERFIL FOREIGN KEY (ID_PERFIL) REFERENCES PERFIL(ID_PERFIL),
    CONSTRAINT CK_USUARIO_ATIVO CHECK (ATIVO IN ('S', 'N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE PROJETO (
    ID_PROJETO INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(120) NOT NULL UNIQUE,
    DESCRICAO VARCHAR(500),
    ATIVO CHAR(1) NOT NULL DEFAULT 'S',
    DATA_CRIACAO DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT CK_PROJETO_ATIVO CHECK (ATIVO IN ('S', 'N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE PROJETO_USUARIO (
    ID_PROJETO INT NOT NULL,
    ID_USUARIO INT NOT NULL,
    ATIVO CHAR(1) NOT NULL DEFAULT 'S',
    DATA_VINCULO DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (ID_PROJETO, ID_USUARIO),
    CONSTRAINT FK_PU_PROJETO FOREIGN KEY (ID_PROJETO) REFERENCES PROJETO(ID_PROJETO),
    CONSTRAINT FK_PU_USUARIO FOREIGN KEY (ID_USUARIO) REFERENCES USUARIO(ID_USUARIO),
    CONSTRAINT CK_PU_ATIVO CHECK (ATIVO IN ('S', 'N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE DEMANDA (
    ID_DEMANDA INT AUTO_INCREMENT PRIMARY KEY,
    TITULO VARCHAR(150) NOT NULL,
    DESCRICAO TEXT NOT NULL,
    ID_TIPO INT NOT NULL,
    ID_PRIORIDADE INT NOT NULL,
    ID_STATUS INT NOT NULL DEFAULT 1,
    ID_PROJETO INT NOT NULL,
    ID_RESPONSAVEL INT NULL,
    ID_CRIADOR INT NOT NULL,
    DATA_CRIACAO DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    DATA_ATUALIZACAO DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRAZO_FINALIZACAO DATE NULL,
    CONSTRAINT FK_DEMANDA_TIPO FOREIGN KEY (ID_TIPO) REFERENCES TIPO_DEMANDA(ID_TIPO),
    CONSTRAINT FK_DEMANDA_PRIORIDADE FOREIGN KEY (ID_PRIORIDADE) REFERENCES PRIORIDADE(ID_PRIORIDADE),
    CONSTRAINT FK_DEMANDA_STATUS FOREIGN KEY (ID_STATUS) REFERENCES STATUS_DEMANDA(ID_STATUS),
    CONSTRAINT FK_DEMANDA_PROJETO FOREIGN KEY (ID_PROJETO) REFERENCES PROJETO(ID_PROJETO),
    CONSTRAINT FK_DEMANDA_RESPONSAVEL FOREIGN KEY (ID_RESPONSAVEL) REFERENCES USUARIO(ID_USUARIO),
    CONSTRAINT FK_DEMANDA_CRIADOR FOREIGN KEY (ID_CRIADOR) REFERENCES USUARIO(ID_USUARIO)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE COMENTARIO (
    ID_COMENTARIO INT AUTO_INCREMENT PRIMARY KEY,
    ID_DEMANDA INT NOT NULL,
    ID_USUARIO INT NOT NULL,
    TEXTO VARCHAR(2000) NOT NULL,
    DATA_HORA DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT FK_COMENTARIO_DEMANDA FOREIGN KEY (ID_DEMANDA) REFERENCES DEMANDA(ID_DEMANDA),
    CONSTRAINT FK_COMENTARIO_USUARIO FOREIGN KEY (ID_USUARIO) REFERENCES USUARIO(ID_USUARIO)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE HISTORICO_ALTERACAO (
    ID_HISTORICO INT AUTO_INCREMENT PRIMARY KEY,
    ID_DEMANDA INT NOT NULL,
    ID_USUARIO INT NOT NULL,
    TIPO_ALTERACAO VARCHAR(30) NOT NULL,
    VALOR_ANTERIOR VARCHAR(200) NULL,
    VALOR_NOVO VARCHAR(200) NULL,
    DESCRICAO VARCHAR(500) NOT NULL,
    DATA_HORA DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT FK_HISTORICO_DEMANDA FOREIGN KEY (ID_DEMANDA) REFERENCES DEMANDA(ID_DEMANDA),
    CONSTRAINT FK_HISTORICO_USUARIO FOREIGN KEY (ID_USUARIO) REFERENCES USUARIO(ID_USUARIO),
    CONSTRAINT CK_HISTORICO_TIPO CHECK (
        TIPO_ALTERACAO IN (
            'CRIACAO',
            'STATUS',
            'RESPONSAVEL',
            'PRIORIDADE',
            'PRAZO',
            'EDICAO',
            'CANCELAMENTO'
        )
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 3. VIEW DE LISTAGEM
-- =====================================================================

CREATE OR REPLACE VIEW VW_DEMANDA_LISTAGEM AS
SELECT
    d.ID_DEMANDA,
    d.TITULO,
    d.DESCRICAO,
    d.ID_TIPO,
    t.NOME AS TIPO,
    d.ID_PRIORIDADE,
    p.NOME AS PRIORIDADE,
    p.NIVEL_PRIORIDADE,
    d.ID_STATUS,
    s.NOME AS STATUS,
    s.ORDEM_STATUS,
    s.STATUS_FINAL,
    d.ID_PROJETO,
    pr.NOME AS PROJETO,
    d.ID_RESPONSAVEL,
    u_resp.NOME AS RESPONSAVEL,
    d.ID_CRIADOR,
    u_cria.NOME AS CRIADOR,
    d.DATA_CRIACAO,
    d.DATA_ATUALIZACAO,
    d.PRAZO_FINALIZACAO
FROM DEMANDA d
JOIN TIPO_DEMANDA t      ON t.ID_TIPO = d.ID_TIPO
JOIN PRIORIDADE p        ON p.ID_PRIORIDADE = d.ID_PRIORIDADE
JOIN STATUS_DEMANDA s    ON s.ID_STATUS = d.ID_STATUS
JOIN PROJETO pr          ON pr.ID_PROJETO = d.ID_PROJETO
JOIN USUARIO u_cria      ON u_cria.ID_USUARIO = d.ID_CRIADOR
LEFT JOIN USUARIO u_resp ON u_resp.ID_USUARIO = d.ID_RESPONSAVEL;

-- =====================================================================
-- 4. SEEDS: DOMÍNIOS
-- =====================================================================

INSERT INTO PERFIL (ID_PERFIL, NOME) VALUES
(1, 'Administrador'),
(2, 'Líder de Projeto'),
(3, 'Membro da Equipe');

INSERT INTO TIPO_DEMANDA (ID_TIPO, NOME) VALUES
(1, 'Tarefa'),
(2, 'Defeito'),
(3, 'Melhoria'),
(4, 'Documentação');

INSERT INTO PRIORIDADE (ID_PRIORIDADE, NOME, NIVEL_PRIORIDADE) VALUES
(1, 'Baixa', 4),
(2, 'Média', 3),
(3, 'Alta', 2),
(4, 'Crítica', 1);

INSERT INTO STATUS_DEMANDA (ID_STATUS, NOME, ORDEM_STATUS, STATUS_FINAL) VALUES
(1, 'Aberta', 1, 'N'),
(2, 'Em andamento', 2, 'N'),
(3, 'Em revisão', 3, 'N'),
(4, 'Concluída', 4, 'S'),
(5, 'Cancelada', 5, 'S');

-- =====================================================================
-- 5. SEEDS: USUÁRIOS (Senha de todos os usuários abaixo: Admin@123)
-- =====================================================================

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL, ATIVO) VALUES
('Ana Lima', 'ana.lima@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 1, 'S'),
('Carlos Souza', 'carlos.souza@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 2, 'S'),
('Mariana Ribeiro', 'mariana.ribeiro@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 2, 'S'),
('Pedro Alves', 'pedro.alves@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 3, 'S'),
('Juliana Martins', 'juliana.martins@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 3, 'S'),
('Rafael Costa', 'rafael.costa@sistema.com', '$2b$10$NKWGAquDEPZZEZBqF3dmEuemU0Ms2dUIhWYfCzCoYB6oya4Ldv9YK', 3, 'S');

-- =====================================================================
-- 6. SEEDS: PROJETOS E VÍNCULOS (PROJETO_USUARIO)
-- =====================================================================

INSERT INTO PROJETO (NOME, DESCRICAO, ATIVO) VALUES
('Portal do Cliente', 'Sistema web para autoatendimento e acompanhamento de chamados.', 'S'),
('Aplicativo Mobile de Vendas', 'Aplicativo para força de vendas externa com sincronização offline.', 'S'),
('Migração de Infraestrutura', 'Migração dos bancos de dados legados e serviços para MySQL 8.', 'S');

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

-- =====================================================================
-- 7. SEEDS: DEMANDAS, HISTÓRICO E COMENTÁRIOS
-- =====================================================================

INSERT INTO DEMANDA (TITULO, DESCRICAO, ID_TIPO, ID_PRIORIDADE, ID_STATUS, ID_PROJETO, ID_RESPONSAVEL, ID_CRIADOR, PRAZO_FINALIZACAO)
VALUES
(
    'Corrigir erro de validação no login com e-mail maiúsculo',
    'Usuários que digitam o e-mail com letras maiúsculas recebem erro 401 mesmo com senha correta.',
    2, 4, 2, 1, 4, 1, DATE_ADD(CURDATE(), INTERVAL 3 DAY)
),
(
    'Implementar filtro por prioridade na listagem de demandas',
    'Permitir filtrar demandas por nível de prioridade na tela principal.',
    1, 3, 1, 1, 4, 2, DATE_SUB(CURDATE(), INTERVAL 2 DAY)
),
(
    'Sincronização offline do catálogo de produtos',
    'Armazenar catálogo localmente para consulta sem conexão de rede.',
    1, 3, 3, 2, 5, 2, DATE_ADD(CURDATE(), INTERVAL 15 DAY)
),
(
    'Otimizar índices das consultas do dashboard',
    'Criar índices compostos para reduzir o tempo de resposta dos indicadores.',
    3, 2, 4, 3, 6, 3, DATE_SUB(CURDATE(), INTERVAL 5 DAY)
),
(
    'Revisar pool de conexões com MySQL 8',
    'Ajustar limite de conexões simultâneas e timeout do pool no backend.',
    4, 2, 1, 3, NULL, 3, NULL
);

INSERT INTO HISTORICO_ALTERACAO (ID_DEMANDA, ID_USUARIO, TIPO_ALTERACAO, VALOR_ANTERIOR, VALOR_NOVO, DESCRICAO) VALUES
(1, 1, 'CRIACAO', NULL, NULL, 'Ana Lima criou a demanda.'),
(1, 2, 'RESPONSAVEL', NULL, 'Pedro Alves', 'Carlos Souza atribuiu a demanda para Pedro Alves.'),
(1, 4, 'STATUS', 'Aberta', 'Em andamento', 'Pedro Alves alterou o status da demanda de Aberta para Em andamento.'),
(2, 2, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.'),
(3, 2, 'CRIACAO', NULL, NULL, 'Carlos Souza criou a demanda.'),
(4, 3, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.'),
(5, 3, 'CRIACAO', NULL, NULL, 'Mariana Ribeiro criou a demanda.');

INSERT INTO COMENTARIO (ID_DEMANDA, ID_USUARIO, TEXTO) VALUES
(1, 2, 'Prioridade máxima para liberar na próxima entrega.'),
(1, 4, 'Identificado: faltava normalizar o e-mail com toLowerCase() antes da consulta.'),
(3, 5, 'Implementação concluída, aguardando revisão do líder.');

-- =====================================================================
-- 8. CONFERÊNCIA FINAL
-- =====================================================================

SELECT ID_DEMANDA, TITULO, TIPO, PRIORIDADE, NIVEL_PRIORIDADE, STATUS, STATUS_FINAL, PRAZO_FINALIZACAO
FROM VW_DEMANDA_LISTAGEM
ORDER BY ID_DEMANDA;