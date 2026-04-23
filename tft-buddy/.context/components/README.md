# Shared Components — TFT Buddy

Documentacao dos componentes compartilhados disponiveis em `@shared/components/`.
Antes de criar um componente novo, verifique se ja existe um aqui que atenda a necessidade.

> Para listar os componentes do projeto atual, consulte: `src/app/shared/components/`

---

## Regras para Componentes Compartilhados

- Componentes em `@shared/` DEVEM ser genericos e reutilizaveis
- NAO colocar logica de negocio especifica em componentes shared
- Logica de dominio vai nos `contexts/` correspondentes
- Documentar inputs, outputs e exemplos de uso quando necessario
- Componentes shared sao locais ao projeto — NAO sao compartilhados entre projetos diferentes

---

## Onde colocar cada tipo de componente

| Tipo                         | Pasta                               | Exemplo                      |
| ---------------------------- | ----------------------------------- | ---------------------------- |
| Generico/reutilizavel        | `@shared/components/`               | Card, Modal wrapper, Filters |
| Dominio/contexto             | `contexts/<dominio>/components/`    | CustomerCard, OrderTimeline  |
| Pagina especifica            | `modules/<feature>/pages/<pagina>/` | Componente interno da pagina |

---
