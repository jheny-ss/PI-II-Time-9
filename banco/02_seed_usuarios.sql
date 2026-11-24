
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
