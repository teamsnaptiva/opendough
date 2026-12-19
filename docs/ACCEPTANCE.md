# OpenDough acceptance report

Generated: 2026-12-19T10:52:58.376Z  
Unit results: 274 tests  
E2E results: 126 test runs (Chromium + WebKit)  
Requirements: 33, passing: 33, not passing: 0

A requirement is PASS only when every mapped test ran and passed and every mapped command exited 0. Nothing that did not run is counted as passed.

## Commands

| Command | Exit code | Duration |
|---|---:|---:|
| `npm run lint` | 0 | 5.3 s |
| `npm run typecheck` | 0 | 3.4 s |
| `npm test` | 0 | 1.7 s |
| `npm run check:forbidden` | 0 | 0.2 s |
| `npm run build` | 0 | 1.4 s |
| `npm run test:e2e` | 0 | 138.7 s |

## Requirements

| ID | Requirement | Implementation | Tests | Result |
|---|---|---|---|---|
| REQ-01 | Home: choose a style; all 22 recipes with category, search and filters; Turkish default; warm cream and orange UI | `src/features/home/HomePage.tsx`<br>`src/features/catalog/CatalogPage.tsx`<br>`src/styles/global.css` | `[R-FLOW-02]` `[R-CAT-01]` `[R-FLOW-01]` → 6/6 passed | **PASS** |
| REQ-02 | Keyboard access, readable contrast, large touch targets | `src/components/ui.tsx`<br>`src/styles/global.css` | `[R-UI-01]` `[R-UI-02]` `[R-UI-03]` → 36/36 passed | **PASS** |
| REQ-03 | Editable count, piece weight, water, salt, yeast, sugar, oil; 2/4/6 shortcuts; flour or target-dough mode; instant grams | `src/features/recipe/formula.tsx`<br>`src/domain/formula.ts` | `[R-FLOW-03]` `[R-CALC-01]` `[R-CALC-04]` → 12/12 passed | **PASS** |
| REQ-04 | Start preparing: large step screen, minutes, next step, start/pause/resume/finish; delays count from the real start; reload derives remaining time from the stored end; no background-alarm promise | `src/features/bake/BakeModePage.tsx`<br>`src/domain/session.ts` | `[R-TIMER-01]` `[R-TIMER-02]` `[R-TIMER-03]` → 9/9 passed | **PASS** |
| REQ-05 | Save recipes by name; edits create new versions; old versions unchanged; side-by-side gram and percent diff; count changes separate from ratio changes | `src/domain/versions.ts`<br>`src/features/my/SavedRecipePage.tsx`<br>`src/features/my/DiffPage.tsx`<br>`src/storage/repo.ts` | `[R-VER-01]` `[R-VER-02]` `[R-VER-03]` → 7/7 passed | **PASS** |
| REQ-06 | Bake log: recipe snapshot, actual amounts, date, oven, time, notes, optional photos, 1–10 scores, next change; per-pizza notes; empty score never zero | `src/domain/bakes.ts`<br>`src/features/bakes/BakeFormPage.tsx`<br>`src/features/bakes/BakeDetailPage.tsx` | `[R-BAKE-01]` `[R-BAKE-02]` `[R-VER-03]` → 8/8 passed | **PASS** |
| REQ-07 | Versioned JSON backup including photos, validated restore that keeps data on bad files, readable Markdown export that reads back, confirmations before delete/overwrite | `src/domain/backup.ts`<br>`src/domain/markdown.ts`<br>`src/storage/repo.ts`<br>`src/features/settings/SettingsPage.tsx` | `[R-BACKUP-01]` `[R-BACKUP-02]` `[R-MD-01]` `[R-MD-02]` `[R-DATA-03]` `[R-DATA-06]` → 35/35 passed | **PASS** |
| REQ-08 | Baker's percentages: flour 100 %, grams = flour × % / 100, target mode flour = n × ball / (1 + Σ/100), no intermediate rounding, invalid numbers blocked, Turkish decimal comma | `src/domain/formula.ts`<br>`src/domain/numbers.ts` | `[R-CALC-NUM]` `[R-CALC-01]` `[R-CALC-03]` → 17/17 passed | **PASS** |
| REQ-09 | Reference recipes P11, New York and closed pide at two pieces (300/201/6/2, 300/189/6/2/6/3, 300/186/6/2); fillings outside dough weight; fixed yeast never applied to long cold fermentation | `src/catalog/recipes/P11.ts`<br>`src/catalog/recipes/P03.ts`<br>`src/catalog/recipes/T01.ts`<br>`src/domain/compute.ts` | `[R-CALC-02]` `[R-CALC-04]` `[R-METHOD-02]` → 9/9 passed | **PASS** |
| REQ-10 | P11 flow: 185/201 and 16/201 water split with the remainder computed; folds, rests, dividing, proofing, hand opening; each style has its own shaping steps | `src/catalog/common.ts`<br>`src/catalog/recipes` | `[R-CALC-04]` `[R-CAT-04]` → 7/7 passed | **PASS** |
| REQ-11 | Acceptance: 2 balls 67 % water, 2 % salt, 509 g, 254.5 g per ball; 4 balls 600/402/12/4; 6 balls 1527 g | `src/domain/formula.ts` | `[R-CALC-01]` `[R-CALC-04]` `[R-FLOW-03]` → 12/12 passed | **PASS** |
| REQ-12 | Acceptance: 4 g vs 6 g salt versions differ by +2 g and about +0.67 pp; the earlier bake is unchanged | `src/domain/versions.ts` | `[R-VER-01]` `[R-VER-03]` → 6/6 passed | **PASS** |
| REQ-13 | Acceptance: P11 preparation 155–185 minutes; rests do not multiply with the count | `src/domain/schedule.ts` | `[R-PLAN-01]` → 1/1 passed | **PASS** |
| REQ-14 | Acceptance: no horizontal overflow at 390 px; records and timer survive reload; JSON round trip keeps records including photos | `src/styles/global.css`<br>`src/storage/repo.ts` | `[R-UI-01]` `[R-TIMER-03]` `[R-DATA-06]` → 36/36 passed | **PASS** |
| REQ-15 | Acceptance: npm ci, npm test and npm run build work; production build checked under /opendough/ | `package.json`<br>`vite.config.ts`<br>`playwright.config.ts` | `[R-PWA-01]` `test` `build` `test:e2e` → 2/2 passed | **PASS** |
| REQ-16 | Catalog: 22 separate computable recipes with TR/EN name, description, yield, flour, amounts, hydration, yeast, temperatures, times, cues, shaping, equipment, baking, troubleshooting; separate scaling of filling and topping; empty sections hidden | `src/catalog/recipes`<br>`src/domain/types.ts` | `[R-CAT-01]` `[R-CAT-02]` `[R-CALC-04]` → 51/51 passed | **PASS** |
| REQ-17 | Every recipe cites reviewed sources and an adaptation note; registrations where they exist; nothing labelled kitchen-tested | `src/catalog/common.ts`<br>`src/catalog/recipes`<br>`docs/SOURCES.md` | `[R-CAT-03]` `[R-CAT-02]` → 66/66 passed | **PASS** |
| REQ-18 | Direct, partial biga, 100 % biga, poolish and sourdough computed separately; no-knead and cold fermentation as separate options; data-backed compatibility with reasons; the choice changes amounts and steps | `src/domain/preferments.ts`<br>`src/domain/compute.ts`<br>`src/domain/method-steps.ts`<br>`src/features/recipe/formula.tsx` | `[R-METHOD-01]` `[R-METHOD-03]` `[R-GATE-2]` → 106/106 passed | **PASS** |
| REQ-19 | Preferment flour and water subtracted from final amounts; denominator is total flour; yeast conversion assumptions stated; sourdough feed ratio and hydration; negative water and contradictions rejected; sourced yeast guide applied only on request | `src/domain/preferments.ts`<br>`src/domain/yeast.ts` | `[R-GATE-2]` `[R-METHOD-REJECT]` `[R-YEAST-01]` `[R-YEAST-02]` `[R-YEAST-03]` → 14/14 passed | **PASS** |
| REQ-20 | Planning: start now or back from serving time; active, waiting and total time; parallel preheat; date change, delay, oven capacity and last round; earliest feasible window; visible assumptions; room temperature adjusts fermentation times with a stated, sourced assumption; calendar (.ics) export with reminders | `src/domain/schedule.ts`<br>`src/features/recipe/plan.tsx` | `[R-PLAN-02]` `[R-PLAN-03]` `[R-PLAN-04]` `[R-PLAN-05]` `[R-PLAN-06]` `[R-PLAN-07]` → 15/15 passed | **PASS** |
| REQ-21 | Oven profiles: create, edit, delete, reuse; home, single-pizza, stone deck, pan; diameter, area, max temperature, capacity; brand never sets temperature; size or count suggestion; rectangular and circular g/cm² scaling | `src/domain/ovens.ts`<br>`src/features/ovens/OvensPage.tsx`<br>`src/features/recipe/plan.tsx` | `[R-OVEN-01]` `[R-OVEN-02]` → 6/6 passed | **PASS** |
| REQ-22 | Home shows real counts, favourites, recent bakes and running timer; first launch goes to the first recipe; no fake records | `src/features/home/HomePage.tsx`<br>`src/app/App.tsx` | `[R-FLOW-01]` `[R-FLOW-02]` → 4/4 passed | **PASS** |
| REQ-23 | Create, edit, archive, search, favourite, branch from old versions and revert (revert makes a new version); parent and change note kept | `src/features/my`<br>`src/domain/versions.ts` | `[R-VER-01]` `[R-VER-03]` → 6/6 passed | **PASS** |
| REQ-24 | Experiments with target variable, expectation and observation; side-by-side comparison of two bakes; date and style filtered charts with sample size and accessible tables; correlation not shown as cause | `src/features/experiments/ExperimentsPage.tsx`<br>`src/features/bakes/ComparePage.tsx`<br>`src/features/insights`<br>`src/domain/stats.ts` | `[R-BAKE-01]` `[R-BAKE-02]` → 6/6 passed | **PASS** |
| REQ-25 | Flour archive and prices: brand, protein, W only if known, package, unit, currency; dough, filling, total and portion cost; missing prices flagged; currencies never summed | `src/domain/costing.ts`<br>`src/features/pantry/PantryPage.tsx`<br>`src/features/recipe/plan.tsx` | `[R-COST-01]` `[R-COST-02]` → 4/4 passed | **PASS** |
| REQ-26 | Photos compressed on device with orientation kept; storage errors handled without data loss; preview, conflict resolution and fallback on invalid files | `src/lib/photos.ts`<br>`src/storage/repo.ts`<br>`src/features/settings/SettingsPage.tsx` | `[R-DATA-02]` `[R-DATA-03]` `[R-DATA-04]` `[R-BACKUP-01]` `[R-BACKUP-02]` → 10/10 passed | **PASS** |
| REQ-27 | PWA offline use; dark/light/system theme; TR/EN; local number format; after the first load catalog, photos, records and timer work offline; updates keep records; data-loss risk and backups explained | `vite.config.ts`<br>`src/app/Layout.tsx`<br>`src/app/AppContext.tsx`<br>`src/storage/db.ts`<br>`src/i18n` | `[R-PWA-02]` `[R-DATA-01]` `[R-DATA-05]` `[R-I18N-01]` `[R-UI-01]` → 40/40 passed | **PASS** |
| REQ-28 | Gate 2: 1000 g flour, 70 % water: 100 % biga (45 %) leaves 0 g flour and 250 g water; 30 % poolish leaves 700/400; 200 g 1:1 sourdough leaves 900/600 | `src/domain/preferments.ts` | `[R-GATE-2]` → 5/5 passed | **PASS** |
| REQ-29 | Gate 3: 320, 390, 768, 1440 px in Chromium and WebKit, both languages and themes; keyboard, focus, contrast, labels and axe checks; failed import, full quota, timer delay, offline reopen and version upgrade scenarios | `e2e` | `[R-UI-01]` `[R-UI-02]` `[R-DATA-03]` `[R-DATA-04]` `[R-TIMER-03]` `[R-PWA-02]` `[R-DATA-05]` → 44/44 passed | **PASS** |
| REQ-30 | Gate 4: no filler data, empty functions, fixed success results, dead buttons, half translations, empty image boxes or coming-soon screens; scan excludes dependencies, generated files and the spec | `scripts/check-forbidden.mjs`<br>`public/illustrations` | `[R-I18N-01]` `check:forbidden` → 3/3 passed | **PASS** |
| REQ-31 | Gate 5: npm ci, lint, typecheck, test, build and test:e2e defined and run in CI; production bundle tested under the real sub-path | `.github/workflows/ci.yml`<br>`playwright.config.ts` | `[R-PWA-01]` `lint` `typecheck` `test` `build` `test:e2e` → 2/2 passed | **PASS** |
| REQ-32 | Gate 1: per-recipe browser test choose → scale → complete steps → save → reload → reopen; mass balance and schedule test for every method | `e2e/recipe-flow.spec.ts`<br>`tests/catalog.test.ts` | `[R-GATE-1]` `[R-METHOD-01]` → 143/143 passed | **PASS** |
| REQ-33 | Gate 5: after the authorised release, the live URL, its assets, deep links and offline reopening are verified | `playwright.live.config.ts`<br>`e2e-live/live.spec.ts`<br>`.github/workflows/ci.yml` | `[R-LIVE-01]` `[R-LIVE-02]` `[R-LIVE-03]` → 6/6 passed | **PASS** |
