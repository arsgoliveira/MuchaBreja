# Mucha Breja

Site institucional e cardapio digital do Mucha Breja Rock Pub, com agenda de eventos, vitrine de produtos, carrinho com finalizacao via WhatsApp e painel administrativo para gerenciar cardapio e eventos.

Repositorio: [arsgoliveira/MuchaBreja](https://github.com/arsgoliveira/MuchaBreja)

## Visao Geral

O projeto combina frontend estatico com um backend Node.js/Express que:

- serve os arquivos do site e do painel admin;
- busca o cardapio e os eventos no Supabase;
- expoe endpoints para leitura e atualizacao dos dados;
- pode ser publicado na Vercel usando `server.js` como entrypoint.

## Funcionalidades

- Homepage com identidade visual do pub
- Feed de eventos
- Cardapio com filtros por categoria
- Carrinho salvo em `localStorage`
- Finalizacao de pedido via WhatsApp
- Link direto para pedido no Goomer
- Banner rotativo de proximos eventos
- Painel administrativo em `admin.html`
- Importacao/exportacao de dados em JSON
- Integracao basica com Google Sheets

## Stack

- HTML, CSS e JavaScript vanilla
- Node.js + Express
- Supabase
- Vercel para deploy

## Estrutura

```text
.
├── index.html
├── admin.html
├── admin.js
├── server.js
├── package.json
├── vercel.json
├── assets/
│   ├── css/
│   ├── img/
│   └── js/
├── api/
└── data/
```

## Requisitos

- Node.js 18+ recomendado
- npm
- Projeto Supabase com as tabelas `menu_items` e `events`

## Variaveis de ambiente

O backend atual depende destas variaveis:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `PORT` opcional

Observacao: o projeto nao carrega `.env` automaticamente. Em ambiente local, defina as variaveis no terminal antes de iniciar o servidor.

### PowerShell

```powershell
$env:SUPABASE_URL="https://seu-projeto.supabase.co"
$env:SUPABASE_ANON_KEY="sua-chave"
$env:PORT="3000"
```

## Instalacao local

```bash
npm install
npm run dev
```

Com o servidor rodando:

- site publico: `http://localhost:3000`
- painel admin: `http://localhost:3000/admin.html`
- health check: `http://localhost:3000/api/health`

## Endpoints

### Leitura

- `GET /api/menu`
- `GET /api/events`
- `GET /api/health`

### Escrita

- `POST /api/save-menu`
- `POST /api/save-events`

Os endpoints de escrita substituem todos os registros da tabela correspondente pelos itens enviados no payload.

## Estrutura dos dados

### `menu_items`

```json
{
  "category": "cervejas",
  "name": "IPA da Casa",
  "price": 26.9,
  "size": "473ml",
  "description": "Lupulo citrico e amargor equilibrado",
  "image": "assets/img/cerveja-ipa.jpg"
}
```

### `events`

```json
{
  "date": "2026-03-09",
  "title": "Tributo ao Rock Nacional",
  "time": "21:00",
  "type": "Show ao vivo",
  "price": "R$ 25,00",
  "description": "Noite especial com classicos do rock",
  "image": "sextarock",
  "link": "https://www.instagram.com/muchabreja/"
}
```

## Painel Administrativo

O `admin.html` permite:

- cadastrar, editar e remover itens do cardapio;
- cadastrar, editar e remover eventos;
- exportar e importar JSON;
- carregar dados a partir de uma planilha publicada no Google Sheets.

Por padrao, o painel envia dados para a API definida em `admin.js`.

## Deploy

O deploy na Vercel usa `vercel.json` para encaminhar todas as rotas para `server.js`. Configure as variaveis `SUPABASE_URL` e `SUPABASE_ANON_KEY` no projeto antes de publicar.

## Documentacao complementar

O repositorio tambem inclui guias detalhados para operacao e integracoes:

- `DOCUMENTACAO_TECNICA.md`
- `GUIA_USO_ADMIN.md`
- `INSTALACAO_BACKEND.md`
- `GOOGLE_SHEETS_SETUP.md`
- `FACEBOOK_SETUP.md`
- `INSTAGRAM_SETUP_COMPLETO.md`

## Observacoes

- O carrinho funciona no frontend e persiste no navegador do usuario.
- Os links de WhatsApp e Goomer estao configurados em `assets/js/main.js`.
- Existem arquivos e documentacoes legadas para fluxo com PHP/JSON, mas o backend ativo desta versao e o de `server.js` com Supabase.
