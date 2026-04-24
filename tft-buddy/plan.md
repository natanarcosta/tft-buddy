# TFT Buddy — Plan

Note:
- No automated tests (unit/integration/e2e). Validation will be done via manual smoke tests.

## Milestone 1 — Foundation (project + architecture)
- Confirm Angular 17 + SystemJS build/dev flow is working (manual smoke test pending)
- Define folder structure and feature boundaries (done)
  - `@core/*` (app shell, config, storage abstraction)
  - `@shared/*` (pure UI components)
  - `contexts/tft/*` (domain: champions, team codes, recommendation)
  - `modules/*` (pages and feature composition)
- Define app routes (done)
  - `Setup` (manage saved team codes)
  - `Play` (select shop/owned champions + recommendations)

Implemented:
- `OnPush` in `AppComponent`
- Initial routes + placeholder pages (`/play`, `/setup`)
- Path aliases in `tsconfig.json`
- Removed `console.*` from bootstrap catch
- Base folders created for `core/`, `shared/`, `contexts/`

## Milestone 2 — TFT domain layer (no UI coupling)
- Load Set data locally (start with `tft_set_17.json`) (done)
- Build lookup maps
  - `team_planner_code -> champion`
  - `display_name -> team_planner_code` (for validation/UX)
- Implement team code parsing (done)
  - Detect set suffix: `...TFTSet17`
  - Read first byte as version (`01` vs `02`)
  - Version `01`: 1-byte per slot (`00` = empty)
  - Version `02`: 12-bit packed indices in 3-byte groups
    - `idx1 = (A << 4) | (B >> 4)`
    - `idx2 = ((B & 0x0F) << 8) | C`
    - `idx = 0` => empty
    - Allow trailing `00` padding
- (Optional, later) implement encoding back to code string

Implemented:
- HttpClient provider in `app.config.ts`
- Set 17 repository: `contexts/tft/data-access/tft-set-repository.service.ts`
- Models: `contexts/tft/models/tft-set.models.ts`
- Decoder: `contexts/tft/domain/team-code/team-code.parser.ts`
- Resolver: `contexts/tft/domain/team-code/team-code.resolver.service.ts`
- Champion lookup: `contexts/tft/domain/champions/tft-champion-lookup.ts`

Notes:
- v2 decode trims trailing `00` padding and validates effective payload length as `multiple of 3 bytes`
- Resolver exposes generic `resolve$(code)` and keeps `resolveSet17$` convenience

## Milestone 3 — Saved teams (CRUD + persistence)
- Data model
  - Team: `id`, `name` (optional), `setId`, `code`, `championCodes[]`
- Persistence
  - Start with LocalStorage behind an interface (so we can swap later)
- Setup UI
  - Dialog to add/edit/remove team codes
  - Validate code string, parse it, show resolved champions

Implemented:
- Saved teams model: `contexts/tft/domain/saved-teams/saved-team.models.ts`
- LocalStorage-backed store: `contexts/tft/domain/saved-teams/saved-teams.store.ts`
- Setup page CRUD UI: `modules/setup/pages/setup-page/setup-page.component.ts`
- Add/Edit dialog: `modules/setup/components/saved-team-dialog/saved-team-dialog.component.ts`

Remaining:
- Manual smoke test (open `/setup`, add/edit/delete a team, reload and confirm persistence)

## Milestone 4 — Play flow (selection + ranking)
- Champion selection UX
  - List/grid of champions; toggle selected
  - No template functions; use pipes for display transforms
- Ranking algorithm
  - Score a team by matched champions count / missing count
  - Sort descending by score, tie-breaker by total champions, then name
  - Show “missing champions” per team
- Reset button
  - Clear current selections without deleting saved teams

Implemented:
- Ranking + sort: `contexts/tft/domain/play/saved-team-play.ranking.ts` (ratio matched/missing, tie-break total size then label)
- Play UI: `modules/play/pages/play-page/` (grid toggle by `team_planner_code`, ranked list, reset clears selection only)
- Pipes: `shared/pipes/tft-cdragon-icon-url.pipe.ts`, `shared/pipes/play-team-rank-label.pipe.ts`

Remaining:
- Manual smoke: toggle champs, confirm order and missing list; reset; teams non–Set 17 message

## Milestone 5 — UI polish + QA
- Apply TFT-like styling direction (per `app.md` reference)
- Keyboard/mouse-friendly interactions
- Manual test scenarios (primary QA approach)
  - Add/edit/remove team codes during Play
  - Toggle champions and verify immediate re-ranking
  - Reset flow

Implemented:
- Global visual language in `styles.scss` (dark blue surfaces, gold accent, improved typography and contrast)
- Modernized Play UI in `modules/play/pages/play-page/` (section cards, clearer hierarchy, better selected/focus states)
- Modernized Setup and dialog UIs:
  - `modules/setup/pages/setup-page/setup-page.component.html/.scss`
  - `modules/setup/components/saved-team-dialog/saved-team-dialog.component.html/.scss`
- Removed Angular boilerplate markup from `app.component.html` to keep shell clean

Remaining:
- Manual QA walkthrough for the 3 scenarios above on desktop and narrow viewport
