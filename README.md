# TFT Buddy

Assistente para **Teamfight Tactics (TFT)** focado em ajudar você a:

- **Salvar comps** (times) por código do Team Planner
- **Comparar comps durante a partida** (Play Assistant)
- **Rankear comps recomendadas** com base nos campeões que você já tem no board/loja

Demo (GitHub Pages):

https://natanarcosta.github.io/tft-buddy/play

## Tecnologias

- Angular 17 (standalone + SSR habilitado)
- Angular Material
- Dados locais do Set 17 via JSON em `tft-buddy/src/assets/data/tft_set_17.json`

## Estrutura do repositório

Este repositório possui uma pasta interna com o projeto Angular:

- `tft-buddy/` -> projeto Angular (contém `package.json`, `angular.json`, `server.ts`, etc.)
- `.github/workflows/` -> workflow de deploy no GitHub Pages

## Funcionalidades

### Setup (times salvos)

- Adicionar/editar/remover times salvos
- Validação e preview do código do time
- Persistência local (LocalStorage)

### Play (assistente de partida)

- Seleção de campeões que você tem/viu no board/loja
- **Busca de campeões** (ignora maiúsculas/minúsculas, acentos e caracteres especiais)
- Ranking das comps salvas mais próximas do seu estado atual
- Botão **Reset selection** (limpa apenas a seleção atual)

## Rodar localmente

Pré-requisitos:

- Node.js 18+ (recomendado Node 20)

Comandos (a partir da pasta do projeto Angular):

```bash
cd tft-buddy
npm install
npm start
```

Depois acesse:

- http://localhost:4200/

## Build

```bash
cd tft-buddy
npm run build
```

O output vai para:

- `tft-buddy/dist/tft-buddy/`

## Deploy no GitHub Pages

O deploy é feito via **GitHub Actions** (workflow em `.github/workflows/jekyll-gh-pages.yml`).

O workflow:

- instala dependências
- roda `npm run github-build`
- publica `tft-buddy/dist/tft-buddy/browser` no GitHub Pages
- cria `.nojekyll` e `404.html` para fallback de SPA

Para habilitar:

1. No GitHub: **Settings → Pages**
2. Em **Source**, selecione: **GitHub Actions**

## Observações

- Não há suíte de testes automatizados (validação via smoke tests manuais).
