# MOTTU MFE — AGENTE DE ARQUITETURA

## OBJETIVO

Documentar a arquitetura padrao, estrutura de pastas, modulos, routing, ambientes e build dos MFEs Mottu.
Este playbook e a referencia para entender onde cada coisa fica e como o projeto se organiza.
Para detalhes especificos do MFE atual, consulte o `angular.json`, `package.json` e `tsconfig.json`.

---

## STACK TECNICA

| Item           | Valor                                       |
| -------------- | ------------------------------------------- |
| Framework      | Angular 17.x                                |
| UI             | Angular Material 17.x + Angular CDK         |
| Build          | @angular-builders/custom-webpack (SystemJS) |
| TypeScript     | 5.x (strict mode)                           |

> Para o nome do modulo registrado, selector raiz e porta local, consulte `extra-webpack.config.js` e `angular.json`.

---

## ESTRUTURA DE PASTAS (PADRAO)

```
src/app/
  core/                         # Singleton: guards, interceptors, services globais
    guards/
    interceptors/
    services/

  shared/                       # REUTILIZAVEL entre todos os contextos
    components/                 # Componentes genericos reutilizaveis
      base-user-component.ts    # Classe abstrata base para componentes com userId
    directives/
    guards/
    helpers/
    models/
    pipes/                      # Pipes reutilizaveis
    services/
    utils/                      # Permissoes, constantes globais

  contexts/                     # DOMINIOS DE NEGOCIO (bounded contexts)
    <dominio>/                  # Cada dominio tem sua pasta
      components/ models/ pipes/ services/

  modules/                      # FEATURES (paginas lazy-loaded)
    <feature>/pages/
      <pagina>/                 # Cada pagina e um standalone component lazy-loaded

  empty-route/                  # Componente 404
```

---

## PATH ALIASES — USO OBRIGATORIO

Definidos em `tsconfig.json`. NUNCA usar caminhos relativos longos (`../../../`).

Aliases padrao em todo projeto:

```typescript
@assets/*             -> ./src/assets/*
@shared/*             -> ./src/app/shared/*
@core/*               -> ./src/app/core/*
@modules/*            -> ./src/app/modules/*
@domain/*             -> ./src/app/domain/*
```

> Aliases adicionais para contextos especificos do projeto sao definidos no `tsconfig.json` do projeto.

---

## STANDALONE COMPONENTS (SEM NgModules)

Este projeto usa **standalone components** — NAO usa NgModules.

### Componente standalone padrao

```typescript
@Component({
	selector: 'app-minha-pagina',
	standalone: true,
	imports: [CommonModule, TranslateModule, MatButtonModule, MeuCardComponent],
	templateUrl: './minha-pagina.component.html',
	styleUrls: ['./minha-pagina.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MinhaPaginaComponent {}
```

> **Nota:** Cada componente importa diretamente suas dependencias no array `imports`. NAO existe SharedModule.

---

## ROUTING

### Padrao de rota

```typescript
const routes: Routes = [
	{
		path: 'minha-pagina/:id',
		loadComponent: () =>
			import('@modules/<feature>/pages/minha-pagina/minha-pagina.component').then(m => m.MinhaPaginaComponent),
		canActivate: [],
	},
	{
		path: 'pagina-restrita/:id',
		loadComponent: () =>
			import('@modules/<feature>/pages/pagina-restrita/pagina-restrita.component').then(m => m.PaginaRestritaComponent),
	},
];
```

**REGRAS:**

- TODA rota usa `loadComponent` (lazy loading de componente standalone) — NUNCA `component` direto
- Para grupos de rotas, usar `loadChildren` apontando para um arquivo de rotas (NAO para um NgModule)
- Rotas com RBAC adicionam `PermissionsGuard` + `data.roles`
- Usa `RouteService.withShell()` do `@mottu-ops/admin-utils`

---

## SCRIPTS NPM (padrao)

```bash
npm start                  # Serve na porta do MFE (single-spa)
npm run build              # Build padrao (production)
npm run build:homolog      # Build homolog + postbuild hook
npm run build:pre-prod     # Build pre-producao + postbuild hook
npm run build:dev          # Build development + postbuild hook
npm run lint               # ESLint
npm run pretty             # Prettier format
npm run check-format       # Prettier check (CI)
```

> Para a porta especifica, consulte `angular.json` → `serve.options.port`.

---

## BUILD E DEPLOY

- Builder: `@angular-builders/custom-webpack:browser`
- Webpack config: `extra-webpack.config.js` (single-spa + SystemJS)
- Post-build hook: `curl -s -L https://scripts-hook.mottu.io/postbuild-mfe.js | node - <nome-do-mfe>`
- Budgets: consultar `angular.json` → `configurations.production.budgets`

---

## INTERNACIONALIZACAO (i18n) — ESTRUTURA DE ARQUIVOS

```
src/assets/i18n/
  pt.json                           # Raiz
  shared/
    pt.json, es.json
  <contexto>/
    pt.json, es.json
    <pagina>/pt.json, es.json
```

> SEMPRE usar `assetUrl()` nos prefixos do `translateLoaderFactory`.
