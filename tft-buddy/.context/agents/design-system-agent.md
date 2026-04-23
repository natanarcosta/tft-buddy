# TFTP — AGENTE DE DESIGN SYSTEM E UI (MFE / Single-spa)

## OBJETIVO

Documentar como funciona o design system, cores, tipografia, icones, imagens e componentes visuais no ecossistema TFTP.
Este playbook e a referencia para qualquer decisao de UI/UX no codigo.

---

## REGRA GLOBAL (BLOQUEANTE)

- NUNCA definir cores hardcoded — usar variaveis do design system
- NUNCA usar fontes fora da familia Barlow
- NUNCA importar CSS externo (Bootstrap CSS, Tailwind, etc.) — usar apenas o grid e utils do ecossistema
- Consultar o design system do projeto antes de criar componentes visuais novos

---

## IMAGENS E ASSETS

### Estrutura de assets

```
src/assets/
  img/                    # Imagens do projeto
  i18n/                   # Traducoes organizadas por contexto
```

Assets ficam em `src/assets/` — o Angular CLI copia para o bundle.

**REGRAS:**

- SEMPRE usar `assetUrl` pipe no template para referenciar assets
- SEMPRE usar `assetUrl()` funcao no TypeScript para paths de assets
- NUNCA usar caminhos relativos (`./assets/img/foto.png`) — quebra no single-spa
- NUNCA usar caminhos absolutos (`/assets/img/foto.png`) — quebra no single-spa

---

## ANGULAR MATERIAL

### Theme

O Material theme vem do `@mottu-ops/global-components/mottu-theme.scss`:

```scss
$mat-primary: (main: #00b131, lighter: #b3e8c1, darker: #00981f)
$mat-accent:  (main: #222222, lighter: #bdbdbd, darker: #141414)
$mat-warn:    (main: #ec3c3c, lighter: #f9c5c5, darker: #e42727)
```

### Modules Material mais usados

Importar apenas os modulos necessarios no feature module:

```typescript
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
```

### REGRAS

- NUNCA usar `mat-` classes para estilizar componentes custom — usar BEM
- Importar APENAS os Material modules que o componente usa
- **NUNCA usar `::ng-deep`** — proibido em todo o ecossistema
- Se precisar customizar um componente Material, usar classes globais no `shared-styles.scss` ou `styles.scss`

---
