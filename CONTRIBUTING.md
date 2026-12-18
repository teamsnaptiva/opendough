# Contributing to OpenDough

Thank you for helping. OpenDough is a static React + TypeScript app; all calculations live in `src/domain/` and have no UI dependencies.

## Ground rules

- **No stubs, deferred-work markers, filler text or mock production data.** `npm run check:forbidden` enforces this in CI. Test data belongs only in `tests/` and `e2e/`.
- **No skipped or focused tests.** Do not hide a failing test; fix the cause.
- **Every user-facing string exists in both `src/i18n/tr.ts` and `src/i18n/en.ts`.** The English dictionary is typed against the Turkish one, so a missing key fails the build.
- **Accessibility:** controls need a visible label or an accessible name, a 44 px touch target, and must work with the keyboard. The axe checks in `e2e/responsive-a11y.spec.ts` must pass in both themes and languages.

## Adding or changing a recipe

1. Edit or add `src/catalog/recipes/<CODE>.ts`, using the shared builders in `src/catalog/common.ts` (`homeFlow`, `step`, `rest`, `fourSideFold`, `coldSupport`) and `src/domain/method-steps.ts`.
2. Give every field in both languages. Explain each unsupported method with a `ReasonKey`.
3. Cite only pages you have actually opened and read, with what each one supports. If a number is your own adaptation, say so in `adaptation`. Never mark a recipe as kitchen-tested.
4. Run `npm test`. `tests/catalog.test.ts` checks the codes, translations, sources, distinct flows, and mass balance for every supported method.

## Workflow

```bash
npm ci
npm run dev
npm run verify   # lint, typecheck, unit, scan, build, e2e, acceptance report
```

Name tests after the requirement they cover, e.g. `[R-CALC-01] …`, and register new requirements in `requirements/requirements.json` so that `docs/ACCEPTANCE.md` stays complete.

## Commit and pull requests

Keep pull requests focused, describe user-visible changes, and include screenshots for UI changes (`npm run screenshots`). CI must be green before merging.
