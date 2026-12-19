# OpenDough

**Hamur reçetesi hesaplayıcı, planlayıcı ve pişirim günlüğü** · *Dough formula calculator, bake planner and bake journal*

Mobile-first, Turkish and English, works offline, and keeps every record on your own device. There is no server, no account and no paid API.

**Live:** https://teamsnaptiva.github.io/opendough/

| | | |
|---|---|---|
| ![Home](docs/screenshots/mobile-home.png) | ![Scaler](docs/screenshots/mobile-scaler.png) | ![Bake mode](docs/screenshots/mobile-bake-mode.png) |
| ![Planner](docs/screenshots/mobile-plan.png) | ![Catalog, dark theme](docs/screenshots/mobile-catalog-dark.png) | ![Recipe info](docs/screenshots/desktop-info.png) |

## What it does

- **22 recipes**: P01–P11 pizzas, T01–T08 pide and Turkish doughs, B01–B03 breads. Each has TR/EN text, its own shaping steps, visual cues, equipment, baking notes, troubleshooting, food-safety notes, reviewed sources and an adaptation note. None is labelled as kitchen-tested.
- **Baker's percentages**: flour is always 100 %. You can work from a flour amount or from a target dough weight (flour = count × piece ÷ (1 + Σ other % ÷ 100)). Count shortcuts for 2, 4 and 6. The Turkish decimal comma is accepted, and intermediate values are never rounded.
- **Methods**: direct dough, partial biga, 100 % biga, poolish and sourdough levain (feed ratio and hydration), plus no-knead and cold fermentation. Preferment flour and water come out of the final dough, so the overall hydration stays the same. Unsuitable methods are disabled and say why. Cold fermentation never inherits the same-day yeast percentage; a sourced yeast guide shows published reference points and applies one only when you choose it.
- **Planner**: start now, or plan back from a serving time. Fermentation times adjust to your room temperature under a stated rule of thumb, and the plan exports to your calendar (.ics) with reminders. Shows hands-on, waiting and total time, preheating in parallel, oven rounds, day changes, and the earliest possible window when a target can no longer be met.
- **Bake mode**: large type, start / pause / resume / finish step, ±5 minutes. Late starts move the following steps. The remaining time comes from the stored end time, so it survives a reload. There is no promise of a background alarm.
- **My book**: immutable versions with parent and change note, branching, revert as a new version, and diffs that keep count changes apart from ratio changes.
- **Journal**: each bake stores a recipe snapshot, the amounts actually used, photos compressed on the device, 1–10 scores (an empty score never counts as zero), per-pizza notes and the next change to try.
- **Experiments, comparison and insights**, with sample sizes, accessible data tables and a reminder that correlation is not causation.
- **Flours and prices, ovens**: W is never derived from protein, costs are totalled per currency, missing prices are listed, and oven fit is checked with size or count suggestions using g/cm² pan scaling.
- **Data**: a versioned JSON backup that includes photos, an import preview with conflict resolution, atomic restore, Markdown export that reads back in, PWA offline use, and light, dark or system theme.

## How it compares

[docs/BENCHMARK.md](docs/BENCHMARK.md) compares OpenDough feature by feature with the leading dough apps (PizzApp+, Ooni, PizzAssistant, Doughminator, PizzaPlan and others), including where they are still ahead.

## Local setup

Requires Node.js 20.19 or newer (24 recommended, see `.nvmrc`).

```bash
npm ci
npm run dev          # http://localhost:5173/opendough/
```

## Tests and gates

```bash
npm run lint
npm run typecheck
npm test             # Vitest: calculations, catalog, versions, backup, storage, i18n
npm run check:forbidden
npm run build        # production bundle in dist/
npx playwright install chromium webkit
npm run test:e2e     # Playwright on Chromium and WebKit against the build served at /opendough/
npm run verify       # every gate above, then docs/ACCEPTANCE.md from the real results
```

- `docs/ACCEPTANCE.md` maps every requirement to its implementation files, its tests and the actual result.
- `npm run screenshots` re-captures the README images from the production build.
- `npm run verify:sources` re-checks the cited source URLs. It needs network access, so it is not part of CI.

## Your data and backups

Everything is stored in IndexedDB in your browser. It can be lost if you clear site data, use a private window, or the device runs out of space. The browser may also evict data unless persistent storage is granted (*Settings → Request persistent storage*).

- **Back up:** *Settings → Download JSON backup*. The file includes recipes, versions, bakes, photos, experiments, flours, prices, ovens and settings.
- **Restore:** *Settings → Restore a JSON backup*.
  - The file is validated first. An invalid or damaged file is rejected and your current data is not touched.
  - You get a preview, and for each record that already exists you choose: keep, replace or add as a copy.
  - The import is written in a single transaction, so either all of it is saved or none of it.
- **Markdown:** each recipe can be downloaded as readable Markdown and imported back as a new recipe.

The file format is described in [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md).

## Deploying to GitHub Pages

The site is a static Pages project site. The Vite `base` is `/opendough/` and the app uses hash routing, so deep links and refreshes work without server rewrites.

1. Push to a repository named `opendough`.
2. Go to *Settings → Pages → Build and deployment → Source* and choose **GitHub Actions**.
3. `.github/workflows/ci.yml` runs lint, typecheck, unit tests, the forbidden-marker scan, build and the Playwright suite on every pull request and push. On `main`, the `deploy` job publishes `dist/` with the official Pages actions only after all of those pass. Only the deploy job has the `pages: write` and `id-token: write` permissions.

If the repository has a different name, change `BASE` in `vite.config.ts` and `APP_URL` in `playwright.config.ts`.

## Recipes and sources

The formulas are editable home adaptations; they are not presented as traditional standards or verified professional formulas. Where a regional product has a geographical-indication registration (Bafra No. 119, Sürmene No. 553, Ankara Simidi No. 235, Antep Lahmacunu No. 236), the recipe links to the registration document and says how the home version differs. Every cited page was opened and read; see [docs/SOURCES.md](docs/SOURCES.md).

## Contributing and licence

See [CONTRIBUTING.md](CONTRIBUTING.md). Released under the [MIT licence](LICENSE) © 2026 OpenDough contributors.

---

### Türkçe özet

OpenDough, telefonda rahat kullanılan, Türkçe ve İngilizce, internet olmadan da çalışan açık kaynak bir hamur uygulamasıdır.

- **Tarifler:** 22 stil var; adet, beze gramajı ve fırıncı yüzdeleriyle ölçeklenir.
- **Yöntemler:** doğrudan hamur, biga, poolish ve ekşi maya hesapları; yoğurmasız çalışma ve soğuk fermantasyon seçenekleri.
- **Planlama:** şimdi başla veya servis saatinden geriye planla.
- **Hazırlama:** büyük yazılı adım ekranında zamanlayıcı ve kontroller.
- **Kayıt:** sürümlü reçeteler ve fotoğraflı pişirim günlüğü.

Tüm veriler yalnızca bu cihazdaki tarayıcıda saklanır; düzenli olarak *Ayarlar → JSON yedeği indir* ile yedek alın. Kurulum ve testler için yukarıdaki komutları kullanın.
