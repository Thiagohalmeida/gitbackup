# GitHub Sync Mirror

Aplicação web para espelhar repositórios de uma conta GitHub de origem para uma conta de destino, com suporte a repositórios privados, sincronização manual e execução recorrente.

## Visão geral

O projeto foi criado para manter um backup espelhado dos repositórios da conta `thiago-control` na conta `Thiagohalmeida`.

O fluxo principal funciona assim:

1. O backend autentica nas duas contas com Personal Access Tokens.
2. A API lista os repositórios acessíveis da origem e do destino.
3. O sistema identifica o que já existe, o que falta e o que precisa ser atualizado.
4. Cada repositório é espelhado com `git clone --mirror` e `git push --mirror`.
5. O frontend exibe status, pendências e permite sincronização individual ou completa.

## O que a aplicação faz

- Lista os repositórios da conta de origem.
- Lista os repositórios da conta de destino.
- Mostra status geral da sincronização.
- Sincroniza um repositório específico.
- Sincroniza todos os repositórios da origem.
- Cria o repositório no destino quando ele ainda não existe.
- Atualiza o repositório no destino quando ele já existe.
- Suporta entrada individual por:
  - nome do repositório
  - `owner/repo`
  - URL completa do GitHub
- Suporta repositórios privados, desde que os tokens tenham permissão adequada.

## Arquitetura

### Backend

Stack principal:

- Node.js
- Express
- Octokit
- Git CLI
- dotenv

Responsabilidades:

- autenticação com GitHub
- leitura dos repositórios de origem e destino
- criação de repositórios na conta de destino
- espelhamento com Git
- execução do agendador automático

### Frontend

Stack principal:

- React
- Vite
- Axios

Responsabilidades:

- dashboard com resumo da sincronização
- listagem de repositórios
- acionamento do sync individual
- acionamento do sync completo
- visualização de resultados e falhas

## Estrutura do projeto

```text
github-sync-mirror/
├─ backend/
│  ├─ server.js
│  ├─ package.json
│  └─ .env
├─ frontend/
│  ├─ src/
│  ├─ vite.config.js
│  └─ package.json
├─ start-dev.bat
├─ start-prod.bat
├─ install.bat
└─ README.md
```

## Pré-requisitos

- Node.js 18+ recomendado
- Git instalado e disponível no PATH
- 2 Personal Access Tokens do GitHub com acesso aos repositórios necessários

## Configuração

### 1. Instalar dependências

Backend:

```powershell
cd c:\github-backup\github-sync-mirror\backend
npm install
```

Frontend:

```powershell
cd c:\github-backup\github-sync-mirror\frontend
npm install
```

### 2. Configurar o backend

Crie ou edite `backend/.env`:

```env
SOURCE_TOKEN=seu_token_da_conta_origem
DEST_TOKEN=seu_token_da_conta_destino
SOURCE_USERNAME=thiago-control
DEST_USERNAME=Thiagohalmeida
PORT=5000
SYNC_INTERVAL=360
```

Descrição das variáveis:

- `SOURCE_TOKEN`: token da conta que contém os repositórios de origem.
- `DEST_TOKEN`: token da conta que receberá o espelho.
- `SOURCE_USERNAME`: username da conta de origem.
- `DEST_USERNAME`: username da conta de destino.
- `PORT`: porta do backend.
- `SYNC_INTERVAL`: intervalo do agendador em minutos.

## Como executar

### Backend

```powershell
cd c:\github-backup\github-sync-mirror\backend
node server.js
```

Backend padrão:

- `http://localhost:5000`

### Frontend

```powershell
cd c:\github-backup\github-sync-mirror\frontend
npm run dev
```

Frontend padrão:

- `http://localhost:5173`

### Atalho para desenvolvimento

```powershell
cd c:\github-backup\github-sync-mirror
.\start-dev.bat
```

## Endpoints principais

### Status e listagem

- `GET /api/status`
- `GET /api/repos/source`
- `GET /api/repos/dest`
- `GET /api/repos/compare`

### Sincronização

- `POST /api/sync/single`
- `POST /api/sync/all`

## Exemplos de uso

### Sincronizar um repositório por nome

```json
POST /api/sync/single
{
  "repoName": "ofertas"
}
```

### Sincronizar um repositório por owner/repo

```json
POST /api/sync/single
{
  "repoName": "thiago-control/ofertas"
}
```

### Sincronizar um repositório por URL

```json
POST /api/sync/single
{
  "repoName": "https://github.com/thiago-control/ofertas"
}
```

### Sincronizar tudo

```json
POST /api/sync/all
```

## Regras de sincronização

- Se o repositório existir na origem e não existir no destino, ele é criado no destino e espelhado.
- Se o repositório já existir no destino, ele é atualizado com `push --mirror`.
- O processo usa autenticação explícita por token para suportar repositórios privados.
- O repositório informado no sync individual precisa pertencer ao `SOURCE_USERNAME`.

## Comportamento do agendador

O backend executa sincronização automática com base em `SYNC_INTERVAL`.

Exemplo:

- `SYNC_INTERVAL=360` executa a cada 6 horas.

## Observações importantes

- O backend precisa ser reiniciado sempre que `server.js` ou `.env` forem alterados.
- Se a porta `5000` já estiver ocupada, o backend vai falhar com mensagem de porta em uso.
- O frontend depende do backend ativo para exibir os dados corretos.
- Tokens do GitHub nunca devem ser versionados.

## Troubleshooting

### A aplicação mostra menos repositórios do que existem na origem

Verifique:

- se o backend em execução é o mais recente
- se `SOURCE_TOKEN` pertence realmente ao usuário da origem
- se o token tem escopo para acessar repositórios privados

### Sync individual não encontra o repositório

Verifique:

- se o nome está correto
- se o repositório pertence ao perfil de origem
- se a URL informada é de `github.com/<source-user>/<repo>`

### Sync all não atualiza nada

Verifique:

- se o backend antigo ainda está rodando
- se o destino está autenticado corretamente
- se houve erro no clone ou no push de algum repositório

### Erro de autenticação no GitHub

Verifique:

- validade dos tokens
- permissões de `repo`
- se os usuários configurados no `.env` correspondem aos tokens usados

## Segurança

- Não faça commit de `backend/.env`.
- Não exponha seus tokens em logs, prints ou issues.
- Se um token já foi compartilhado, revogue e gere outro imediatamente.

## Melhorias futuras

- histórico persistente de execuções
- fila de jobs
- logs por repositório na interface
- filtros mais avançados
- suporte a GitHub Enterprise

## Licença

MIT
