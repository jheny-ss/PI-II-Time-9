-- Usuários reais (perdidos na adaptação pra MySQL - só restava o vínculo com projeto).
-- Senhas de texto puro: Admin@123, Lider@123, Membro@123 (hash bcrypt, custo 10).
SET NAMES utf8mb4;

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL)
SELECT 'Ana Beatriz Lima', 'ana.lima@sistema.com',
       '$2b$10$YmYPvRy8nDrI6PS77Vroj.9e3nZ/J2U8Tt71FcWvkOD9mFI5C044O', ID_PERFIL
  FROM PERFIL WHERE NOME = 'Administrador';

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL)
SELECT 'Carlos Eduardo Souza', 'carlos.souza@sistema.com',
       '$2b$10$1XmKwpBjpEhqEskgyNprNOhbPigptlMl0.o2JbEFect36uiLHwqga', ID_PERFIL
  FROM PERFIL WHERE NOME = 'Líder de Projeto';

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL)
SELECT 'Mariana Ribeiro', 'mariana.ribeiro@sistema.com',
       '$2b$10$1XmKwpBjpEhqEskgyNprNOhbPigptlMl0.o2JbEFect36uiLHwqga', ID_PERFIL
  FROM PERFIL WHERE NOME = 'Líder de Projeto';

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL)
SELECT 'Pedro Henrique Alves', 'pedro.alves@sistema.com',
       '$2b$10$OEh7aS78k8VK9aJH29X8IuzCKIvTvuHB1dunxcNx49gyF1.yReo.G', ID_PERFIL
  FROM PERFIL WHERE NOME = 'Membro da Equipe';

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL)
SELECT 'Juliana Martins', 'juliana.martins@sistema.com',
       '$2b$10$OEh7aS78k8VK9aJH29X8IuzCKIvTvuHB1dunxcNx49gyF1.yReo.G', ID_PERFIL
  FROM PERFIL WHERE NOME = 'Membro da Equipe';

INSERT INTO USUARIO (NOME, EMAIL, SENHA_HASH, ID_PERFIL)
SELECT 'Rafael Costa', 'rafael.costa@sistema.com',
       '$2b$10$OEh7aS78k8VK9aJH29X8IuzCKIvTvuHB1dunxcNx49gyF1.yReo.G', ID_PERFIL
  FROM PERFIL WHERE NOME = 'Membro da Equipe';

COMMIT;

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
WHERE p.NOME = 'Portal do Cliente'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'carlos.souza@sistema.com'
WHERE p.NOME = 'Aplicativo Mobile de Vendas'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
WHERE p.NOME = 'Aplicativo Mobile de Vendas'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'mariana.ribeiro@sistema.com'
WHERE p.NOME = 'Migração de Infraestrutura'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'pedro.alves@sistema.com'
WHERE p.NOME = 'Portal do Cliente'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'juliana.martins@sistema.com'
WHERE p.NOME = 'Aplicativo Mobile de Vendas'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

INSERT INTO PROJETO_USUARIO (ID_PROJETO, ID_USUARIO)
SELECT p.ID_PROJETO, u.ID_USUARIO
FROM PROJETO p
JOIN USUARIO u ON u.EMAIL = 'rafael.costa@sistema.com'
WHERE p.NOME = 'Migração de Infraestrutura'
  AND NOT EXISTS (
      SELECT 1 FROM PROJETO_USUARIO pu
      WHERE pu.ID_PROJETO = p.ID_PROJETO
        AND pu.ID_USUARIO = u.ID_USUARIO
  );

COMMIT;

-- =====================================================================
-- 3. CONFERENCIA
-- =====================================================================

-- Deve retornar os 6 usuarios:
SELECT ID_USUARIO, NOME, EMAIL
FROM USUARIO
WHERE EMAIL IN (
    'ana.lima@sistema.com',
    'carlos.souza@sistema.com',
    'mariana.ribeiro@sistema.com',
    'pedro.alves@sistema.com',
    'juliana.martins@sistema.com',
    'rafael.costa@sistema.com'
)
ORDER BY ID_USUARIO;

-- Deve retornar os 10 vinculos de projeto previstos:
SELECT
    p.NOME AS PROJETO,
    u.NOME AS USUARIO,
    pu.ATIVO
FROM PROJETO_USUARIO pu
JOIN PROJETO p ON p.ID_PROJETO = pu.ID_PROJETO
JOIN USUARIO u ON u.ID_USUARIO = pu.ID_USUARIO
ORDER BY p.NOME, u.NOME;
