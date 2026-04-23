# TFTP — AGENTE DE HTTP E SERVICES (MFE / Single-spa)

## OBJETIVO

Documentar como criar services, fazer chamadas HTTP, gerenciar estado local e tratar erros nos MFEs TFTP.
Este playbook e a referencia para qualquer codigo que envolva comunicacao com APIs ou gerenciamento de estado.

---

## REGRA GLOBAL (BLOQUEANTE)

- TODA chamada HTTP passa por `HttpClient` do Angular — NUNCA usar `fetch()` ou `XMLHttpRequest`
- TODA URL de API vem de `environment.*` — NUNCA hardcode
- TODA response HTTP usa `BaseService.extractResult` para extrair o resultado
- NUNCA usar libs de state management (NgRx, Akita, NGXS) — usar `BehaviorSubject`
- Elemento ou situacao sem cobertura nas regras → **PARAR e reportar**

---

## ESTRUTURA DE SERVICES

### Onde colocar

| Tipo                           | Pasta                                   | Exemplo                                    |
| ------------------------------ | --------------------------------------- | ------------------------------------------ |
| Service global (singleton)     | `core/services/`                        | AppService, ConfigService                  |
| HTTP client (API)              | `contexts/<dominio>/services/`          | CustomerClient, OrderService               |
| State service (BehaviorSubject)| `shared/services/`                      | FilterStateService, SelectionService       |
| Service de pagina              | `modules/<feature>/pages/<pagina>/`     | MinhaPaginaService (escopo do modulo)      |

### Convencoes de nomes

- HTTP clients: `<Dominio>Client` ou `<Dominio>Service`
- Services de estado: `<Dominio>StateService`
- Arquivo: `meu-service.service.ts`

---

## HTTP SERVICE PADRAO

```typescript
@Injectable({ providedIn: 'root' })
export class MeuService {
	constructor(private readonly httpClient: HttpClient) {}

	// GET simples
	getById(id: string): Observable<IMeuModel> {
		const url = `${environment.urlbff}/meu-endpoint/${id}`;
		return this.httpClient.get<BaseRequestResult<IMeuModel>>(url);
	}

	// GET com query params
	getList(filters: IMeuFiltro): Observable<IGetMeuModelResponse> {
		const params = new HttpParams()
			.set('page', filters.page.toString())
			.set('pageSize', filters.pageSize.toString());

		const url = `${environment.urlbff}/meu-endpoint`;
		return this.httpClient.get<BaseRequestResult<IGetMeuModelResponse>>(url, { params });
	}

	// POST
	create(payload: IMeuPayload): Observable<IMeuModel> {
		const url = `${environment.urlbff}/meu-endpoint`;
		return this.httpClient.post<BaseRequestResult<IMeuModel>>(url, payload);
	}

	// PUT
	update(id: string, payload: IMeuPayload): Observable<IMeuModel> {
		const url = `${environment.urlbff}/meu-endpoint/${id}`;
		return this.httpClient.put<BaseRequestResult<IMeuModel>>(url, payload);
	}

	// PATCH
	patch(id: string, payload: Partial<IMeuPayload>): Observable<IMeuModel> {
		const url = `${environment.urlbff}/meu-endpoint/${id}`;
		return this.httpClient.patch<BaseRequestResult<IMeuModel>>(url, payload);
	}

	// DELETE
	delete(id: string): Observable<void> {
		const url = `${environment.urlbff}/meu-endpoint/${id}`;
		return this.httpClient.delete<BaseRequestResult<void>>(url);
	}
}
```

### REGRAS de HTTP

- SEMPRE usar `environment.urlbff` ou `environment.urlNomeDoServico` para a URL base
- NUNCA montar URL com string concatenation sem `environment.*`
- NUNCA usar `subscribe()` dentro do service — retornar `Observable`
- NUNCA colocar logica de UI (toast, loading) dentro do service — isso fica no componente

---

## ESTADO LOCAL COM BehaviorSubject

### Padrao obrigatorio

```typescript
@Injectable({ providedIn: 'root' })
export class MeuStateService {
	// PRIVADO — ninguem de fora altera diretamente
	private _selectedItem$ = new BehaviorSubject<IMeuModel | null>(null);
	private _items$ = new BehaviorSubject<Array<IMeuModel>>([]);

	// PUBLICO — somente leitura via asObservable()
	selectedItem$ = this._selectedItem$.asObservable();
	items$ = this._items$.asObservable();

	setSelectedItem(item: IMeuModel): void {
		this._selectedItem$.next(item);
	}

	setItems(items: Array<IMeuModel>): void {
		this._items$.next(items);
	}

	clearSelection(): void {
		this._selectedItem$.next(null);
	}
}
```

### REGRAS de estado

- BehaviorSubject SEMPRE privado com prefixo `_`
- Exposicao publica SEMPRE via `.asObservable()`
- Metodos publicos para alterar estado (`set*`, `clear*`, `toggle*`)
- `providedIn: 'root'` para services singleton
- NAO usar getters sincronos — usar `.getValue()` apenas quando absolutamente necessario

---

## CONSUMINDO NO COMPONENTE

```typescript
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeuComponent implements OnInit, OnDestroy {
	public data: Array<IMeuModel> = [];
	public isLoading = true;
	private destroy$ = new Subject<void>();

	constructor(
		private readonly cdr: ChangeDetectorRef,
		private readonly meuService: MeuService,
		private readonly notificationService: NotificationService,
		private readonly translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.loadData();
	}

	private loadData(): void {
		this.isLoading = true;
		this.meuService
			.getList(this.filters)
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: response => {
					this.data = response.items;
					this.isLoading = false;
					this.cdr.markForCheck();
				},
				error: () => {
					this.notificationService.showError(
						this.translateService.instant('MESSAGES.ERROR_LOADING')
					);
					this.isLoading = false;
					this.cdr.markForCheck();
				},
			});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
```

### REGRAS de consumo

- SEMPRE usar `takeUntil(this.destroy$)` em subscriptions
- SEMPRE chamar `cdr.markForCheck()` apos alterar estado (OnPush)
- Tratar loading state (`isLoading`) no componente
- Tratar erro com `NotificationService` + traducao
- NUNCA usar `async` pipe E subscription no mesmo observable — escolher um

---

## PROIBICOES

- **NUNCA** usar `fetch()` ou `XMLHttpRequest` — usar `HttpClient`
- **NUNCA** hardcode URLs — usar `environment.*`
- **NUNCA** usar NgRx, Akita, NGXS — usar `BehaviorSubject`
- **NUNCA** fazer subscribe dentro de service — retornar Observable
- **NUNCA** usar `toPromise()` ou `firstValueFrom()` — manter tudo reativo
- **NUNCA** ignorar erros — SEMPRE tratar com `error` callback ou `catchError`

---

## CHECKLIST HTTP/SERVICES PARA CODE REVIEW

- [ ] URLs usando `environment.*` — zero hardcode
- [ ] Service retorna `Observable` — sem subscribe interno
- [ ] BehaviorSubject privado com `_` + `asObservable()` publico
- [ ] `providedIn: 'root'` em services singleton
- [ ] `takeUntil(this.destroy$)` em toda subscription
- [ ] `cdr.markForCheck()` apos alterar estado
- [ ] Error handling com `NotificationService`
- [ ] Sem `fetch()`, `XMLHttpRequest`, `toPromise()`
