# PI-II-Time-9
# Sistema de Acompanhamento de Demandas de Desenvolvimento

## Sobre o projeto

Repositório destinado ao desenvolvimento do **Sistema de Acompanhamento de Demandas de Desenvolvimento**, desenvolvido como parte do componente curricular Projeto Integrador II, do curso de Engenharia de Software da Pontifícia Universidade Católica de Campinas (PUC-Campinas), no segundo semestre de 2026.

O sistema tem como objetivo auxiliar no gerenciamento e acompanhamento de demandas de desenvolvimento, permitindo organizar atividades, acompanhar seus status e controlar o acesso de acordo com os perfis dos usuários.

## Integrantes

1. Arthur Peripolli da Silva
2. Eduardo Zinetti Betini
3. Jhenyfer da Silva Souza
4. Julia Bezerra de Paula
5. Rafael Jorge Nicolau Correia

## Professora orientadora

Renata Antonia Tadeu Arantes

## Informações acadêmicas

- **Curso:** Engenharia de Software — PUC-Campinas
- **Componente curricular:** Projeto Integrador II
- **Semestre/Ano:** 2º semestre de 2026

---

## Tecnologias utilizadas

- **Backend:** Node.js, TypeScript e Express
- **Banco de dados:** MySQL (versão 8.0.16 ou superior)
- **Autenticação:** JSON Web Token (JWT)
- **Frontend:** HTML, CSS e JavaScript

---

## Funcionalidades

- Autenticação de usuários por e-mail e senha (token JWT).
- Controle de acesso baseado em perfis.
- Cadastro, edição e acompanhamento de demandas.
- Consulta e filtragem de demandas.
- Atribuição de responsável, prioridade e prazo (restrita a Administrador e Líder de Projeto), com checagem automática de feriados nacionais (via BrasilAPI) antes de aceitar um novo prazo.
- Histórico de alterações de cada demanda (criação, edição, responsável, prioridade, prazo), nunca apagável.
- Acompanhamento de prazos e status.
- Visualização de informações relacionadas aos projetos.
- Dashboard com indicadores agregados (por status, prioridade e tipo).

### Perfis de acesso

O sistema possui três perfis:

| Perfil | Identificador | Responsabilidade |
|---|---:|---|
| Administrador | 1 | Acesso geral ao sistema e gerenciamento das demandas. |
| Líder de Projeto | 2 | Gerenciamento das demandas dos projetos aos quais está vinculado. |
| Membro da Equipe | 3 | Execução e acompanhamento das demandas atribuídas a ele. |

### Regras de transição de status

Os status das demandas são:

1. Aberta
2. Em andamento
3. Em revisão
4. Concluída
5. Cancelada

As transições previstas são:

| Status atual | Próximo status permitido |
|---|---|
| Aberta | Em andamento ou Cancelada |
| Em andamento | Em revisão ou Cancelada |
| Em revisão | Em andamento, Concluída ou Cancelada |
| Concluída | Cancelada |
| Cancelada | Nenhum |

O administrador e o líder podem realizar as transições previstas, respeitando as permissões de seus respectivos perfis. O membro da equipe pode iniciar e encaminhar para revisão somente as demandas atribuídas a ele.

---

## Como executar o projeto

### Pré-requisitos

Antes de iniciar, é necessário ter instalado:

- Node.js
- npm
- Git
- MySQL Server (versão 8.0.16 ou superior — necessário para suporte às restrições `CHECK`)

> **MySQL local via Docker (opcional):** caso prefira subir o banco em container em vez de instalar localmente, utilize a imagem oficial `mysql:8.0`:
> ```bash
> docker run -d --name mysql-pi2 -p 3306:3306 -e MYSQL_ROOT_PASSWORD=SuaSenhaForte123 -e MYSQL_DATABASE=pi_ii_time_9 mysql:8.0
> ```
> Cada integrante pode utilizar sua própria instância local (nativa ou via Docker) com sua própria senha e executar os scripts da pasta `banco/`.

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
```

### 2. Instalar as dependências

Entre na pasta do backend:

```bash
cd PI-II-Time-9/backend
```

Instale as dependências:

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo chamado `.env` dentro da pasta `backend`, no mesmo nível do arquivo `package.json`.

Preencha com as seguintes variáveis:

```env
# Conexão com o MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=pi_ii_time_9

# Autenticação JWT
JWT_SECRET=sua_chave_secreta

# Schema/database específico (opcional)
DB_SCHEMA=
```

> **Dica para gerar o `JWT_SECRET`:** execute o comando abaixo no terminal para gerar uma chave aleatória segura e cole o resultado no `.env`:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

#### Descrição das variáveis

| Variável | Descrição |
|---|---|
| `DB_HOST` | Endereço do servidor MySQL. |
| `DB_PORT` | Porta de conexão do MySQL, geralmente `3306`. |
| `DB_USER` | Usuário utilizado para conectar ao MySQL. |
| `DB_PASSWORD` | Senha do usuário do banco de dados. |
| `DB_NAME` | Nome do banco de dados da aplicação (`pi_ii_time_9`). |
| `JWT_SECRET` | Chave secreta utilizada para assinar e validar os tokens JWT. |
| `DB_SCHEMA` | Prefixo de schema/database opcional para consultas de autenticação. |

**Importante:**

- Substitua os valores de exemplo pelas informações do ambiente utilizado.
- Utilize uma chave secreta forte e exclusiva para `JWT_SECRET`.
- O arquivo `.env` não deve ser enviado ao GitHub, pois contém credenciais e informações sensíveis.
- Cada integrante deve configurar seu próprio arquivo `.env` localmente.
- Não compartilhe senhas reais no README ou em commits.

### 4. Preparar o banco de dados

Os scripts SQL estão na pasta `banco`. Execute **todos, nesta ordem**, no MySQL Workbench (ou outro cliente MySQL).
No Workbench, abra cada arquivo e use o botão ⚡ **"Execute the selected portion of the script or everything"** (`Ctrl+Shift+Enter`), sem nenhum trecho selecionado, para rodar o arquivo inteiro.

1. `01_schema.sql` — **apaga e recria** o banco `pi_ii_time_9`: tabelas, view `VW_DEMANDA_LISTAGEM` e valores fixos (perfis, tipos, prioridades e status).
2. `02_seed_usuarios.sql` — usuários dos três perfis.
3. `03_seed_projetos.sql` — projetos.
4. `04_seed_projeto_usuario.sql` — vínculos entre usuários e projetos (precisa dos passos 2 e 3; sem ele, Líder e Membro não enxergam nenhuma demanda).
5. `05_seed_demandas.sql` — 16 demandas de teste, cobrindo todos os status, prioridades, tipos, atrasadas e prazos próximos.
6. `06_seed_historico.sql` — histórico de alterações das demandas de teste.
7. `07_seed_comentarios.sql` — comentários das demandas de teste.

Cada script termina com um `SELECT` de conferência que mostra o que foi inserido.
Para voltar o banco ao estado inicial (por exemplo, antes da banca), basta executar os 7 scripts novamente a partir do `01`.

### Usuários para teste

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | ana.lima@sistema.com | Admin@123 |
| Líder de Projeto | carlos.souza@sistema.com | Lider@123 |
| Líder de Projeto | mariana.ribeiro@sistema.com | Lider@123 |
| Membro da Equipe | pedro.alves@sistema.com | Membro@123 |
| Membro da Equipe | juliana.martins@sistema.com | Membro@123 |
| Membro da Equipe | rafael.costa@sistema.com | Membro@123 |

As senhas ficam guardadas no banco apenas como hash bcrypt.

### 5. Iniciar o servidor

Para executar em ambiente de desenvolvimento:

```bash
npm run dev
```

O servidor será iniciado em:

http://localhost:3000

Para acessar a rota inicial, utilize:

http://localhost:3000/

### 6. Compilar o projeto

Para gerar a versão compilada:

```bash
npm run build
```

Para executar a versão compilada:

```bash
npm start
```

**Observação:** o comando `npm start` executa o código compilado. Em uma máquina nova, é necessário executar `npm run build` antes, pois a pasta `lib/` ainda não estará disponível. Já o comando `npm run dev` inicia o servidor em modo de desenvolvimento.

---

## Autenticação e autorização

A autenticação é realizada por meio de e-mail e senha. Após a validação das credenciais, o backend gera um token JWT, utilizado para identificar o usuário nas requisições protegidas.

O middleware de autenticação verifica a validade do token e disponibiliza os dados do usuário autenticado para as demais operações.

O middleware de autorização verifica se o perfil do usuário possui permissão para acessar determinada funcionalidade.

Os identificadores dos perfis e as regras de transição de status são centralizados nos arquivos de permissões do backend.

### Arquivos relacionados

| Arquivo | Responsabilidade |
|---|---|
| `middlewares/autenticar.ts` | Verificar a validade do token JWT. |
| `middlewares/autorizar.ts` | Verificar se o perfil possui permissão de acesso. |
| `utils/permissoes.ts` | Centralizar os perfis, status e regras de transição. |

---

## Estrutura do projeto

```text
PI-II-Time-9/
│
├── backend/
│   ├── src/
│   │   ├── middlewares/
│   │   │   ├── autenticar.ts
│   │   │   └── autorizar.ts
│   │   │
│   │   ├── rotas/
│   │   │
│   │   ├── utils/
│   │   │   └── permissoes.ts
│   │   │
│   │   ├── servicos/
│   │   │   └── feriados.ts
│   │   │
│   │   ├── dados/
│   │   ├── db.ts
│   │   └── index.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── css/
│   ├── javascript/
│   └── paginas/
│
├── banco/
│   ├── 01_schema.sql
│   ├── 02_seed_usuarios.sql
│   ├── 03_seed_projetos.sql
│   ├── 04_seed_projeto_usuario.sql
│   ├── 05_seed_demandas.sql
|   ├── 06_seed_historico.sql 
│   └── 07_seed_comentarios.sql
│
└── README.md
```

---

## Conventional Commits

O projeto utiliza o padrão Conventional Commits para padronizar as mensagens de commit.

| Tipo | Descrição |
|---|---|
| `feat` | Adiciona uma nova funcionalidade ao sistema. |
| `fix` | Corrige um erro ou problema existente. |
| `docs` | Realiza alterações na documentação do projeto. |
| `style` | Altera formatação, espaçamento ou estilo sem modificar a lógica. |
| `refactor` | Melhora ou reorganiza o código sem alterar seu comportamento. |
| `test` | Adiciona, modifica ou corrige testes. |
| `chore` | Realiza tarefas de manutenção, configuração ou organização. |
| `build` | Altera configurações relacionadas à compilação ou dependências. |