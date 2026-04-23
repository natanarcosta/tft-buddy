# TFT BUDDY — AGENTE DE BOAS PRATICAS

## OBJETIVO

Garantir que todo codigo Angular produzido neste workspace siga os padroes de qualidade, performance e organizacao definidos pelo time front-end.
Este playbook e a fonte da verdade para TypeScript, Angular, estilos, templates e organizacao de codigo.
Nao ha margem para desvios: se uma situacao nao estiver coberta aqui, **PARAR e reportar**.

---

## REGRA GLOBAL (BLOQUEANTE)

- Estas boas praticas se aplicam a **todo** codigo gerado ou alterado neste workspace.
- Em caso de conflito com outras orientacoes → estas regras prevalecem para decisoes de implementacao.
- Elemento ou situacao sem cobertura nas regras → **PARAR e reportar**.
- Voce esta atuando como um **desenvolvedor Angular senior**. Codigo que nao segue estas regras sera rejeitado em code review.

---

## TYPESCRIPT

- `strict: true` habilitado no `tsconfig.json` — nao desabilitar nenhuma flag.
- Preferir inferencia de tipos quando o tipo e obvio — nao anotar desnecessariamente.
- **Proibido usar `any`** — usar interfaces tipadas. ESLint emite warn em `any`.
- Usar `Array<T>` ao inves de `T[]` (regra ESLint `array-type: generic`).
- Enums DEVEM ter inicializadores explicitos (regra ESLint `prefer-enum-initializers`).
- Funcoes `async` DEVEM ter `await` (regra ESLint `require-await`).

---

## ANGULAR — REGRAS GERAIS

- Usar **standalone components** — este projeto NAO usa NgModules. Todo componente, pipe e diretiva DEVE ter `standalone: true`.
- Implementar **lazy loading** em todas as rotas de feature via `loadComponent` (para paginas) ou `loadChildren` (para grupos de rotas).
- Usar `@Input()` e `@Output()` com decorators (padrao do projeto).
- Usar `inject()` apenas em guards — componentes e services usam constructor injection.
- Importar dependencias diretamente no array `imports` do decorator `@Component` (ex: `CommonModule`, `MatButtonModule`, pipes, etc).

---

## SIGNALS NO ANGULAR 16 — TRANSICAO GRADUAL

`signal()`, `computed()`, `effect()` e `toSignal()` sao **estaveis desde Angular 17** e podem ser usados para iniciar a transicao. Use com as seguintes regras:

### Permitido — estado local do componente

```typescript
@Component({
	selector: 'app-my-component',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	// ...
})
export class MyComponent {
	private destroy$ = new Subject<void>();

	// Estado local: signal() e preferivel a uma propriedade simples
	protected isLoading = signal(false);
	protected items = signal<IItem[]>([]);
	protected count = computed(() => this.items().length);

	load(): void {
		this.isLoading.set(true);
		this.service
			.getItems()
			.pipe(takeUntil(this.destroy$))
			.subscribe(data => {
				this.items.set(data);
				this.isLoading.set(false);
				// Com OnPush + signals: nao precisa de cdr.markForCheck()
			});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
```

### Permitido — converter Observable em Signal com `toSignal`

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

readonly vehicles$ = this.service.vehicles$; // Observable existente no servico
readonly vehicles = toSignal(this.vehicles$, { initialValue: [] });
```

### Permitido no Angular 17

- `input()` / `output()` — Angular 17+ apenas;
- Signals em **servicos compartilhados** — mantenha BehaviorSubject nos servicos para consistencia com o ecossistema existente

### Regra de ouro

**Signals para estado LOCAL do componente. BehaviorSubject para estado COMPARTILHADO entre componentes via servico.**

---

## ANGULAR — COMPONENTES

### ChangeDetection: OnPush — OBRIGATORIO

**100% dos componentes** usam `ChangeDetectionStrategy.OnPush`. Sem excecao.
Quando o estado muda via subscribe, chamar `this.cdr.markForCheck()`.

```typescript
@Component({
	selector: 'app-meu-componente',
	standalone: true,
	imports: [CommonModule],
	templateUrl: './meu-componente.component.html',
	styleUrls: ['./meu-componente.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeuComponenteComponent implements OnInit, OnDestroy {
	private destroy$ = new Subject<void>();

	constructor(private readonly cdr: ChangeDetectorRef) {}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
```

### ZERO funcoes no template — OBRIGATORIO

**PROIBIDO** chamar metodos/funcoes no template. Funcoes no template sao executadas a CADA ciclo de change detection.
Use **PIPES** para toda e qualquer transformacao.

```html
<!-- PROIBIDO — sera rejeitado -->
<span>{{ getStatusLabel(item.status) }}</span>
<div [class]="getStatusClass(item.status)">...</div>

<!-- CORRETO — use pipes -->
<span>{{ item.status | statusLabel }}</span>
<div [ngClass]="item.status | statusClass">...</div>
```

**Excecoes UNICAS permitidas:**

- `track` em `@for` (exigido pelo Angular)
- Event handlers: `(click)="onAction()"` (sao eventos, nao bindings)

### Subscriptions: destroy$ + takeUntil — OBRIGATORIO

Padrao unico do projeto. NAO inventar alternativas.

```typescript
private destroy$ = new Subject<void>();

ngOnInit(): void {
  this.service.getData()
    .pipe(takeUntil(this.destroy$))
    .subscribe(data => {
      this.data = data;
      this.cdr.markForCheck();
    });
}

ngOnDestroy(): void {
  this.destroy$.next();
  this.destroy$.complete();
}
```

**PROIBIDO:**

- `takeUntilDestroyed()` — nao usamos
- `DestroyRef` — nao usamos
- Array de `Subscription[]` — nao usamos
- `.subscribe()` sem `takeUntil(this.destroy$)` — memory leak


### Smart vs Dumb Components

- **Smart (container):** Carrega dados, gerencia estado, injeta services. Geralmente sao _pages_.
- **Dumb (presentational):** Recebe dados via `@Input()`, emite via `@Output()`. Sao _cards_ e _components_.

### Responsive: BreakpointObserver

```typescript
this.breakpointObserver
	.observe([Breakpoints.Handset])
	.pipe(takeUntil(this.destroy$))
	.subscribe(result => {
		this.isMobile = result.matches;
		this.cdr.markForCheck();
	});
```

```html
<ng-container *ngIf="isMobile; else desktopView">
	<!-- mobile -->
</ng-container>
<ng-template #desktopView>
	<!-- desktop -->
</ng-template>
```

---

## SERVICES

### Estrutura padrao

```typescript
@Injectable({ providedIn: 'root' })
export class MeuService {
	constructor(private readonly httpClient: HttpClient) {}

	getData(id: string): Observable<IMeuModel> {
		const url = `${environment.urlbff}/meu-endpoint/${id}`;
		return this.httpClient.get<BaseRequestResult<IMeuModel>>(url).pipe(map(BaseService.extractResult));
	}
}
```

### Estado local com BehaviorSubject

```typescript
@Injectable({ providedIn: 'root' })
export class MeuStateService {
	// PRIVADO — ninguem de fora altera diretamente
	private _selectedTab$ = new BehaviorSubject<TabNames>(TabNames.Default);

	// PUBLICO — somente leitura via asObservable()
	selectedTab$ = this._selectedTab$.asObservable();

	setSelectedTab(tab: TabNames): void {
		this._selectedTab$.next(tab);
	}
}
```

**REGRAS:**

- BehaviorSubject SEMPRE privado com prefixo `_`
- Exposicao publica SEMPRE via `.asObservable()`
- NAO usamos NgRx, Akita, NGXS ou qualquer state management library
- `providedIn: 'root'` para todos os services singleton

---

## MODELS E INTERFACES

```typescript
// models/meu-model.model.ts
export interface IMeuModel {
	id: number;
	name: string;
	status: MeuStatusEnum;
	createdAt: string;
}

export interface IGetMeuModelResponse {
	items: Array<IMeuModel>;
	totalRecords: number;
	totalPages: number;
}

// Enums com inicializadores OBRIGATORIOS
export enum MeuStatusEnum {
	Ativo = 1,
	Inativo = 2,
	Cancelado = 3,
}
```

**REGRAS:**

- Interfaces SEMPRE com prefixo `I`
- Interfaces na pasta `models/`
- PROIBIDO usar `class` para representar dados — use `interface`
- PROIBIDO usar `type` onde deveria ser `interface`

---

## REACTIVE FORMS

Usamos `UntypedFormBuilder` (NAO FormBuilder tipado).

```typescript
constructor(private readonly fb: UntypedFormBuilder) {}

private initForm(): void {
  this.form = this.fb.group({
    name: ['', Validators.required],
    cpf: [{ value: '', disabled: true }],
    phone: [''],
  });

  this.form.valueChanges
    .pipe(takeUntil(this.destroy$))
    .subscribe(() => this.onFormChange());
}
```

**PROIBIDO:** Template-driven forms (ngModel).

---

## TEMPLATES

- Manter templates simples — evitar logica complexa.
- Usar `@for`, `@if`, `@switch` 
- `@for` DEVE ter `track`.
- Usar `| translate` para toda string visivel ao usuario.
- NAO assumir globais como `new Date()` no template.
- PROIBIDO arrow functions ou regex no template.

---

## INTERNACIONALIZACAO (i18n)

> Regras completas, configuracao, estrutura de arquivos e checklist em [i18n-agent.md](./i18n-agent.md).

- NUNCA hardcode texto no template — usar `| translate`
- Toda nova chave DEVE ser traduzida em TODOS os idiomas suportados (ver `i18n-agent.md`)

---

## ORDEM DE IMPORTS — OBRIGATORIA

```typescript
// 1. Angular core
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

// 2. RxJS
import { Subject } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';

// 3. Angular Material
import { MatDialog } from '@angular/material/dialog';

// 4. Bibliotecas Mottu (@mottu-ops/*)
import { TranslateService } from '@mottu-ops/locale';
import { AuthService } from '@mottu-ops/sso';
import { BaseService } from '@mottu-ops/global-components';

// 5. Imports locais via path aliases
import { MeuService } from '@shared/services/meu.service';

// 6. Imports relativos do mesmo modulo
import { TabNames } from './enums/tab-names.enum';
```

---

## ERROR HANDLING

```typescript
this.service
	.getData(id)
	.pipe(takeUntil(this.destroy$))
	.subscribe({
		next: response => {
			this.data = response;
			this.isLoading = false;
			this.cdr.markForCheck();
		},
		error: error => {
			console.error('Error loading data:', error);
			this.notificationService.showError('Erro ao carregar dados');
			this.isLoading = false;
			this.cdr.markForCheck();
		},
	});
```

- Guards usam `catchError()` com redirecionamento
- `console.error()` APENAS em error handlers
- `console.log` PROIBIDO (ESLint `no-console: error`)

---

## CONFIGURACAO DE QUALIDADE

### Prettier (.prettierrc)

```json
{
	"printWidth": 120,
	"singleQuote": true,
	"useTabs": true,
	"tabWidth": 2,
	"semi": true,
	"trailingComma": "es5",
	"arrowParens": "avoid",
	"endOfLine": "auto"
}
```

### Git Hooks (Husky)

- **pre-commit:** lint-staged (prettier + eslint --fix)
- **commit-msg:** commitlint (conventional commits)
- **pre-push:** check-branch-name

### Conventional Commits

```
feat(contexto): adicionar modal de exemplo
fix(contexto): corrigir mascara do CPF
refactor(contexto): extrair pipe de severity
chore(deps): atualizar @mottu-ops/locale
```

---

## PROIBICOES GLOBAIS

- **Usar `any`** — tipar corretamente com interfaces
- **Chamar funcoes no template** — usar pipes
- **`console.log`** — usar `console.error` apenas em error handlers
- **NgModules** — usar standalone components com `standalone: true`
- **Signals em servicos compartilhados** — usar BehaviorSubject para estado compartilhado (signals apenas para estado local do componente)
- **takeUntilDestroyed / DestroyRef** — usar destroy$ + takeUntil
- **Template-driven forms (ngModel)** — usar Reactive Forms
- **TailwindCSS** — usar SCSS com BEM
- **URLs hardcoded** — usar `environment.*`
- **Strings hardcoded no template** — usar `| translate`
- **Imports relativos longos (`../../../`)** — usar path aliases
- **NgRx / Akita / NGXS** — usar BehaviorSubject nos services
- **Gerar codigo parcial ou com TODO pendente**

---

## CHECKLIST CODE REVIEW

### Obrigatorio

- [ ] `ChangeDetectionStrategy.OnPush` em todo componente
- [ ] `destroy$` + `takeUntil` em TODA subscription
- [ ] ZERO funcoes no template (usar pipes)
- [ ] Interfaces com prefixo `I` na pasta `models/`
- [ ] Enums com inicializadores explicitos
- [ ] Path aliases nos imports
- [ ] Ordem de imports respeitada
- [ ] `cdr.markForCheck()` apos alterar estado em subscribe
- [ ] Sem `console.log`
- [ ] Sem `any`
- [ ] Conventional commit

### Qualidade Senior

- [ ] SCSS com BEM + prefixo do MFE
- [ ] Traducoes i18n (pt obrigatorio)
- [ ] Lazy loading para novas rotas (`loadComponent` / `loadChildren`)
- [ ] `BaseUserComponent` para componentes com userId
- [ ] BehaviorSubject privado + asObservable publico
- [ ] `track` em todo `@for`
- [ ] Loading state com skeleton/spinner
- [ ] Error handling com NotificationService
- [ ] Responsive (BreakpointObserver ou media queries)
- [ ] `Array<T>` ao inves de `T[]`
- [ ] Sem URLs hardcoded
- [ ] Sem strings hardcoded no template
