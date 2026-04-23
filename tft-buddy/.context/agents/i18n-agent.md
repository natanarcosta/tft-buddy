# TFT BUDDY — AGENTE DE INTERNACIONALIZACAO (i18n) 

## OBJETIVO

Documentar como funciona o sistema de traducoes no ecossistema TFT Buddy.
Este playbook e a referencia para criar, organizar e manter traducoes em projetos MFE/single-spa.

---

## REGRA GLOBAL (BLOQUEANTE)

- NUNCA hardcode texto em portugues (ou qualquer idioma) — nem no template HTML, nem no TypeScript
- TODA string visivel ao usuario DEVE ser traduzida:
  - No **template**: usar `| translate`
  - No **TypeScript**: usar `translateService.instant('CHAVE')` ou `translateService.get('CHAVE')`
  - Isso inclui: mensagens de toast/notificacao, labels dinamicos, textos de modal, mensagens de erro, titulos de dialog, placeholders montados no TS
- Toda nova chave DEVE ser traduzida em TODOS os idiomas suportados
- Elemento ou situacao sem cobertura nas regras → **PARAR e reportar**

---

## CONFIGURAÇÃO

Use the `provideTranslateService()` function in your `appConfig` to configure the service.

This root TranslateService manages the translations and language changes. You can attach children using the `provideChildTranslateService()` in components that there the same settings.

You can also provide multiple independent instances of TranslateService using `provideTranslateService()`. With this, it’s possible to use different languages in parts of your application.

```typescript
app.config.ts

import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

export const appConfig: ApplicationConfig = {
    providers: [
        provideTranslateService({
            loader: provideTranslateHttpLoader({prefix:"/i18n/app/"}),
            fallbackLang: 'en',
            lang: 'de'
        })
    ],
};
```

TranslateModule.forRoot(config: TranslateModuleConfig)
Use this static method in your application’s root module to provide the TranslateService. This service manages language changes and holds the translations.

```typescript
// app.module.ts
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
    imports: [
        BrowserModule,
        TranslateModule.forRoot({
            fallbackLang: 'en'
        })
    ],
    bootstrap: [AppComponent]
})
export class AppModule { }
```

---

## IDIOMAS SUPORTADOS

> **ATENCAO:** Esta e a lista oficial. Quando um novo idioma for adicionado aqui, TODOS os arquivos de traducao devem ser atualizados.

| Codigo | Idioma    | Obrigatorio |
| ------ | --------- | ----------- |
| `pt`   | Portugues | SIM         |
| `en`   | Ingles    | SIM         |

> Para adicionar um novo idioma: (1) adicionar na tabela acima, (2) criar os arquivos `.json` em todos os diretorios de i18n do projeto, (3) traduzir TODAS as chaves existentes.

---

## BIBLIOTECA: @ngx-translate/core

Toda a infra de i18n usa **EXCLUSIVAMENTE** `@ngx-translate/core`.

| Export                   | O que fornece                                 | Import                     |
| ------------------------ | --------------------------------------------- | -------------------------- |
| `TranslateModule`        | Modulo Angular para i18n (forRoot / forChild) | `@ngx-translate/core` |
| `TranslateService`       | Service para traducao programatica            | `@ngx-translate/core` |
| `TranslateLoader`        | Token para injecao do loader                  | `@ngx-translate/core` |
| `translateLoaderFactory` | Factory para carregar JSONs de traducao       | `@ngx-translate/core` |

---

## CONFIGURACAO

### No componente standalone (por pagina/contexto)

```typescript
TranslateModule.forChild({
	loader: {
		provide: TranslateLoader,
		useFactory: translateLoaderFactory([
			{ prefix: assetUrl('./i18n/meu-contexto/'), suffix: '.json' },
			{ prefix: assetUrl('./i18n/meu-contexto/minha-pagina/'), suffix: '.json' },
		]),
		deps: [HttpClient],
	},
	isolate: true,
	extend: false,
});
```

`forChild` carrega traducoes **especificas** do modulo. Pode empilhar multiplos prefixos.

### REGRAS de configuracao

- `assetUrl()` OBRIGATORIO nos prefixos (single-spa resolve o path correto)
- `isolate: true` e `extend: false` no `forChild` para evitar conflito entre modulos
- Cada feature module carrega APENAS seus JSONs — nao duplicar traducoes do shared

---

## ESTRUTURA DE ARQUIVOS

```
src/assets/i18n/
  pt.json                              # Raiz (se necessario)
  es.json
  shared/
    pt.json                            # Traducoes globais (navbar, botoes, labels comuns)
    es.json
  <contexto>/                          # Contexto de negocio
    pt.json                            # Traducoes do contexto
    es.json
    <pagina>/                          # Pagina especifica
      pt.json
      es.json
```

### REGRAS de organizacao

- Um arquivo por idioma por diretorio: `pt.json`, `es.json`
- Traducoes comuns (botoes, labels, mensagens genericas) vao em `shared/`
- Traducoes de dominio vao em `<contexto>/`
- Traducoes de pagina especifica vao em `<contexto>/<pagina>/`
- NUNCA colocar traducao de pagina especifica no shared
- NUNCA duplicar chaves entre shared e contexto

---

## FORMATO DOS ARQUIVOS JSON

### Padrao de chaves: SCREAMING_SNAKE_CASE hierarquico

```json
{
	"MEU_CONTEXTO": {
		"MINHA_PAGINA": {
			"TITLE": "Titulo da pagina",
			"SUBTITLE": "Subtitulo explicativo",
			"TABLE": {
				"COLUMN_NAME": "Nome",
				"COLUMN_STATUS": "Status",
				"EMPTY_STATE": "Nenhum registro encontrado"
			},
			"ACTIONS": {
				"SAVE": "Salvar",
				"CANCEL": "Cancelar",
				"CONFIRM": "Confirmar"
			},
			"MESSAGES": {
				"SUCCESS": "Operacao realizada com sucesso",
				"ERROR": "Erro ao processar. Tente novamente."
			}
		}
	}
}
```

### REGRAS de chaves

- SCREAMING_SNAKE_CASE para todas as chaves
- Hierarquia: `CONTEXTO.PAGINA.SECAO.CHAVE`
- Agrupar por secao logica: `TABLE`, `ACTIONS`, `MESSAGES`, `FORM`, `MODAL`
- Chaves descritivas — NAO usar siglas ou abreviacoes obscuras
- TODAS as chaves do `pt.json` DEVEM existir no `es.json` (e em todos os idiomas suportados)

---

## USO NO TEMPLATE

### Pipe translate (padrao)

```html
<!-- Texto simples -->
<h1>{{ 'MEU_CONTEXTO.MINHA_PAGINA.TITLE' | translate }}</h1>

<!-- Com parametros -->
<p>{{ 'MEU_CONTEXTO.WELCOME' | translate: { name: userName } }}</p>

<!-- Em atributos -->
<input [placeholder]="'MEU_CONTEXTO.FORM.SEARCH_PLACEHOLDER' | translate" />
<button [matTooltip]="'MEU_CONTEXTO.ACTIONS.SAVE' | translate">
	<mat-icon>save</mat-icon>
</button>
```

Para parametros, o JSON usa interpolacao:

```json
{
	"WELCOME": "Bem-vindo, {{name}}!"
}
```

### REGRAS de template

- SEMPRE usar `| translate` — NUNCA texto direto em portugues
- Para atributos (placeholder, tooltip, aria-label): usar binding `[attr]="'CHAVE' | translate"`
- Textos de botoes, labels, titulos, mensagens — TUDO traduzido

---

## USO NO TYPESCRIPT

```typescript
constructor(private readonly translateService: TranslateService) {}

// Traducao sincrona (requer que o JSON ja esteja carregado)
const label = this.translateService.instant('MEU_CONTEXTO.MINHA_PAGINA.TITLE');

// Traducao assincrona (segura)
this.translateService.get('MEU_CONTEXTO.MINHA_PAGINA.TITLE').subscribe(text => {
  this.title = text;
});

// Com parametros
const msg = this.translateService.instant('MEU_CONTEXTO.WELCOME', { name: 'Joao' });
```

### REGRAS de TypeScript

- Preferir `| translate` no template — usar `instant()` / `get()` apenas quando necessario no TS
- `instant()` so funciona se a traducao ja foi carregada — cuidado em `ngOnInit` de modulos lazy
- Para mensagens de erro/sucesso do `NotificationService`, usar `instant()` antes de chamar

---

## ADICIONANDO TRADUCOES A UMA PAGINA NOVA

### Checklist

1. **Criar diretorio** — `src/assets/i18n/<contexto>/<pagina>/`
2. **Criar JSONs** — um arquivo por idioma suportado (`pt.json`, `es.json`)
3. **Definir chaves** — seguindo o padrao `CONTEXTO.PAGINA.SECAO.CHAVE`
4. **Traduzir TODOS os idiomas** — NUNCA deixar um idioma incompleto
5. **Configurar o module** — `TranslateModule.forChild()` com `translateLoaderFactory` e `assetUrl`
6. **Usar no template** — `| translate` em todas as strings visiveis

### Exemplo completo

**`src/assets/i18n/customer-success/minha-pagina/pt.json`:**

```json
{
	"CUSTOMER_SUCCESS": {
		"MINHA_PAGINA": {
			"TITLE": "Minha Pagina",
			"TABLE": {
				"COLUMN_NAME": "Nome",
				"COLUMN_STATUS": "Status"
			}
		}
	}
}
```

**`src/assets/i18n/customer-success/minha-pagina/es.json`:**

```json
{
	"CUSTOMER_SUCCESS": {
		"MINHA_PAGINA": {
			"TITLE": "Mi Pagina",
			"TABLE": {
				"COLUMN_NAME": "Nombre",
				"COLUMN_STATUS": "Estado"
			}
		}
	}
}
```

**No module:**

```typescript
TranslateModule.forChild({
	loader: {
		provide: TranslateLoader,
		useFactory: translateLoaderFactory([
			{ prefix: assetUrl('./i18n/customer-success/'), suffix: '.json' },
			{ prefix: assetUrl('./i18n/customer-success/minha-pagina/'), suffix: '.json' },
		]),
		deps: [HttpClient],
	},
	isolate: true,
	extend: false,
});
```

**No template:**

```html
<h1>{{ 'CUSTOMER_SUCCESS.MINHA_PAGINA.TITLE' | translate }}</h1>
```

---

## PROIBICOES

- **NUNCA** texto hardcoded em portugues/espanhol no template
- **NUNCA** deixar um idioma suportado sem traducao (todos os JSONs devem ter as mesmas chaves)
- **NUNCA** usar `assetUrl` sem o `./` no inicio do path
- **NUNCA** duplicar chaves entre `shared/` e contextos especificos
- **NUNCA** colocar traducoes de pagina no JSON do contexto raiz — separar por pagina

---

## CHECKLIST i18n PARA CODE REVIEW

- [ ] ZERO strings hardcoded no template E no TypeScript — tudo traduzido
- [ ] Chaves em SCREAMING_SNAKE_CASE hierarquico
- [ ] Arquivo JSON criado para TODOS os idiomas suportados (pt, es)
- [ ] TODAS as chaves presentes em TODOS os idiomas
- [ ] `TranslateModule.forChild()` configurado no feature module
- [ ] `assetUrl()` usado nos prefixos do `translateLoaderFactory`
- [ ] Traducoes comuns em `shared/`, especificas no contexto/pagina
