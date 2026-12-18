# OpenDough data format

All data lives in the browser's IndexedDB database `opendough`. A full backup is a single JSON file.

## Backup file (`schemaVersion` 1)

```json
{
  "format": "opendough-backup",
  "schemaVersion": 1,
  "appVersion": "1.0.0",
  "exportedAt": "2026-12-19T10:00:00.000Z",
  "data": {
    "recipes": [], "versions": [], "bakes": [], "experiments": [],
    "flours": [], "prices": [], "ovens": [], "photos": [],
    "settings": null, "session": null
  }
}
```

Every record is validated with the zod schemas in `src/domain/schemas.ts` before anything is written. In addition, `checkIntegrity` checks that:
- ids are unique
- every version belongs to a recipe and its parent exists
- each recipe's current version exists
- every photo a bake refers to is in the file

A file from a newer schema version is refused with a message.

| Collection | Key fields |
|---|---|
| `recipes` | `id`, `name`, `code` (catalog style, e.g. `P11`), `currentVersionId`, `archived`, `favorite` |
| `versions` | `id`, `recipeId`, `number`, `parentId`, `kind` (`create` / `edit` / `branch` / `revert`), `note`, `config` |
| `bakes` | `id`, `date`, `code`, `recipeId`, `versionId`, `config` (snapshot), `planned`, `actual`, oven, times, temperatures, `photoIds`, `scores` (1–10 or `null`), `pizzas`, `nextChange`, `experimentId` |
| `experiments` | `id`, `title`, `variable`, `expected`, `observation`, `bakeIds`, `status` |
| `flours` | `id`, `brand`, `name`, `proteinPct`, `w` (only if stated by the miller), `packageGrams`, `price`, `currency` |
| `prices` | `id`, `key` (`salt`, `oil`, `yeast:instant`, `name:<ingredient>` …), `packageAmount`, `unit` (`g`/`kg`/`ml`/`l`), `densityGPerMl`, `price`, `currency` |
| `ovens` | `id`, `name`, `type` (`home`/`singlePizza`/`stoneDeck`/`pan`), `shape`, `diameterCm` or `widthCm`×`depthCm`, `maxTempC`, `capacity`, `preheatMinutes` |
| `photos` | `id`, `mime`, `width`, `height`, `createdAt`, `data` (base64 of the compressed image) |

### Recipe configuration (`config`)

```json
{
  "code": "P11",
  "pcts": { "flour": 100, "water": 67, "salt": 2, "yeast": 0.6666666666666666 },
  "custom": [],
  "yeastType": "instant",
  "scale": { "mode": "target", "count": 2, "pieceWeight": 254.5 },
  "build": "direct",
  "buildParams": { "flourPct": 0, "hydrationPct": 0, "yeastPct": 0, "finalYeastPct": 0, "hours": 0,
                   "levainPct": 20, "feed": { "starter": 1, "flour": 2, "water": 2 }, "starterHydrationPct": 100 },
  "process": "standard",
  "coldYeastPct": null,
  "coldHours": 24,
  "noKneadYeastPct": 0,
  "sectionGrams": { "sauce": 70, "mozzarella": 90, "oil": 5 },
  "pan": null,
  "stepMinutes": {}
}
```

- Percentages are full-precision baker's percentages of total flour. Yeast is stored as the **instant-yeast equivalent** and converted for display using the stated assumption (active dry = fresh × 0.4, instant = fresh × 0.33).
- `scale.mode` is `target` (count × piece weight) or `flour` (`flourGrams`).
- `coldYeastPct` stays `null` until the user enters it; cold fermentation cannot start without it.

## IndexedDB schema versions

| Version | Change |
|---|---|
| 1 | `recipes`, `versions` (index `recipeId`), `bakes`, `photos`, `meta` (settings, running session) |
| 2 | adds `experiments`, `flours`, `prices`, `ovens`; `date` and `code` indexes on `bakes` |

Upgrades only add stores and indexes; existing records are never deleted (tested in `tests/storage.test.ts` and `e2e/scenarios.spec.ts`).

## Markdown recipe

The Markdown export is meant for people:
- a title
- a list of `Label: value` lines (code, count, piece weight, method, preferment settings …)
- the formula table with percentages and grams
- preferment, final dough, filling and topping tables
- numbered steps and sources

`parseRecipeMarkdown` reads the app's own export back, in either language, into a new recipe.
