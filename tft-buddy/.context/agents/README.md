# Agent Playbooks

Playbooks para os agentes de IA que operam neste projeto.
Cada agente tem responsabilidades exclusivas e regras que nao podem ser violadas.

> **Stack base:** Angular 17.x + SystemJS. Todos os playbooks assumem esta stack.

---

## Agentes

### Compartilhados (todos os tipos de projeto)

| Agente                   | Arquivo                                                      | Responsabilidade                                                       |
| ------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| best-practices-agent     | [best-practices-agent.md](./best-practices-agent.md)         | Padroes de qualidade, performance e organizacao em todo codigo Angular |
| design-system-agent      | [design-system-agent.md](./design-system-agent.md)           | Cores, tipografia, icones, imagens, Material, design system            |
| i18n-agent               | [i18n-agent.md](./i18n-agent.md)                             | Internacionalizacao, traducoes, idiomas suportados                     |
| http-services-agent      | [http-services-agent.md](./http-services-agent.md)           | HTTP clients, services, estado local, interceptors                     |
| tft-agent                | [tft-agent.md](./tft-agent.md)                               | TFT team planner codes, champion IDs, set IDs                          |


### Especifico de MFE

| Agente                   | Arquivo                                              | Responsabilidade                                              |
| ------------------------ | ---------------------------------------------------- | ------------------------------------------------------------- |
| architecture-agent       | [architecture-agent.md](./architecture-agent.md)     | Arquitetura, estrutura de pastas, modulos, routing, lifecycles |

---

## Regras globais compartilhadas

- `ChangeDetectionStrategy.OnPush` em 100% dos componentes — sem excecao
- ZERO funcoes no template HTML — usar APENAS pipes para transformacoes
- Todo `.subscribe()` que não for uma chamada HTTP requer `takeUntil(this.destroy$)` com Subject
- Interfaces com prefixo `I` — classes apenas para componentes
- Path aliases obrigatorios (`@shared/*`, `@core/*`, etc.) — proibido `../../../`
- `no-console: error` no ESLint — proibido `console.log`
- Conventional commits obrigatorios (feat/fix/refactor/chore)
- Elemento ou situacao sem cobertura nas regras → **PARAR e reportar**
