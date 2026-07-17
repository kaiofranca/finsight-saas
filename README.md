# FinSight - Dashboard de Conciliação Financeira

## Sobre a Aplicação

O **FinSight** é um sistema de Dashboard de Conciliação Financeira voltado para pequenos empreendedores, operando em um modelo SaaS multi-tenant. O sistema tem como objetivo reduzir o tempo gasto em conciliação manual, permitindo que os usuários façam upload de extratos bancários em formato CSV. 

Com o FinSight, é possível processar e categorizar transações de forma inteligente e visualizar a saúde financeira através de gráficos, indicadores consolidados e comparações entre períodos (mês a mês, etc.), mantendo isolamento total de dados entre diferentes usuários.

## Stack Tecnológica

O projeto foi construído utilizando as seguintes tecnologias:

### Frontend
- **React.js** - Biblioteca principal para construção da interface de usuário (SPA).
- **Tailwind CSS** - Framework de CSS utilitário para estilização rápida e responsiva.
- **Recharts (ou Chart.js)** - Para visualização de dados em gráficos.
- **Vite** - Bundler e ambiente de desenvolvimento rápido.

### Backend
- **Node.js** - Ambiente de execução JavaScript server-side.
- **Express** - Framework web para construção da API REST.
- **Streams (Node)** - Para processamento eficiente de arquivos CSV sem sobrecarregar a memória.

### Banco de Dados & Infraestrutura
- **PostgreSQL** - Banco de dados relacional (com suporte a Bulk Insert).
- **Docker & Docker Compose** - Para orquestração dos contêineres e garantia de um ambiente de desenvolvimento padronizado.

## Estrutura de Pastas

O projeto adota uma arquitetura de **monorepo**, com frontend e backend isolados.

```text
projeto-raiz/
├── docker-compose.yml      # Orquestração de todos os serviços (front, back, db)
├── .env.example            # Exemplo das variáveis de ambiente necessárias
├── README.md               # Documentação principal
├── REQUISITOS.md           # Documento completo de requisitos da aplicação
├── frontend/               # Aplicação SPA em React
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── assets/         # Imagens, fontes e ícones
│       ├── components/     # Componentes reutilizáveis
│       ├── pages/          # Páginas (Login, Dashboard, Extratos)
│       ├── hooks/          # Hooks customizados
│       ├── services/       # Integração com a API
│       ├── context/        # Gerenciamento de estado global
│       └── utils/          # Helpers e formatadores
├── backend/                # API REST em Node.js
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── controllers/    # Lógica de controle e requisição
│       ├── services/       # Regras de negócio
│       ├── repositories/   # Comunicação com o banco de dados
│       ├── routes/         # Definição dos endpoints
│       ├── middlewares/    # Interceptadores (auth, logs, upload)
│       └── utils/          # Helpers do backend
└── db/
    └── init/               # Scripts de inicialização do PostgreSQL
```

## Principais Funcionalidades

- **Upload e Processamento de CSV**: Importação otimizada de extratos bancários em background.
- **Categorização Automática e Manual**: Regras para classificar transações de acordo com palavras-chave, com flexibilidade para ajustes manuais.
- **Dashboard Analítico**: Gráficos visuais de receitas x despesas, saldo por período e distribuição por categoria.
- **Comparação de Períodos**: Indicadores de variação percentual mostrando evolução financeira (ex: mês atual vs mês anterior).
- **Multi-tenancy com Isolamento**: Segurança total garantindo que cada usuário acesse apenas seus dados.

## Pré-requisitos

Para rodar a aplicação localmente, você precisará ter instalado em sua máquina:
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)

*(Caso deseje rodar os serviços fora dos contêineres, é necessário ter o Node.js e o PostgreSQL instalados na sua máquina local).*

## Como Executar a Aplicação (Localmente)

1. **Clone o repositório:**
   ```bash
   git clone <url-do-repositorio>
   cd finsight
   ```

2. **Configuração do Ambiente:**
   Copie o arquivo de exemplo `.env.example` para criar o seu próprio `.env` na raiz do projeto.
   ```bash
   cp .env.example .env
   ```
   *Abra o arquivo `.env` e ajuste as variáveis, caso seja necessário.*

3. **Subindo a Aplicação com Docker Compose:**
   Para inicializar o banco de dados, o backend e o frontend simultaneamente, execute o comando na raiz:
   ```bash
   docker-compose up --build
   ```
   *(A flag `--build` garante que as imagens mais recentes do frontend e backend sejam geradas com base no código atual)*

4. **Acesse no navegador:**
   - **Frontend**: http://localhost:3000 (ou a porta configurada)
   - **Backend API**: http://localhost:4000
