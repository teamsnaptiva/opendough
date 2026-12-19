import { z } from 'zod';
import { RECIPE_CODES } from './types';

/** Runtime schemas for everything the app stores or imports. */

const num = z.number().finite();
const nnum = num.nullable();
const l10n = z.object({ tr: z.string(), en: z.string() });
const code = z.enum(RECIPE_CODES);
const id = z.string().min(1).max(200);

export const panSchema = z.union([
  z.object({ shape: z.literal('rect'), widthCm: num.positive(), depthCm: num.positive() }),
  z.object({ shape: z.literal('circle'), diameterCm: num.positive() }),
]);

export const configSchema = z.object({
  code,
  pcts: z.record(z.string(), num.min(0)),
  custom: z.array(
    z.object({
      id,
      role: z.enum(['flour', 'water', 'salt', 'yeast', 'sugar', 'oil', 'fat', 'milk', 'other']),
      pct: num.min(0),
      name: z.string().min(1).max(120),
    }),
  ),
  yeastType: z.enum(['instant', 'activeDry', 'fresh']),
  scale: z.union([
    z.object({ mode: z.literal('target'), count: z.number().int().min(1), pieceWeight: num.positive() }),
    z.object({ mode: z.literal('flour'), count: z.number().int().min(1), flourGrams: num.positive() }),
  ]),
  build: z.enum(['direct', 'partialBiga', 'fullBiga', 'poolish', 'sourdough']),
  buildParams: z.object({
    flourPct: num.min(0),
    hydrationPct: num.min(0),
    yeastPct: num.min(0),
    finalYeastPct: num.min(0),
    hours: num.min(0),
    levainPct: num.min(0),
    feed: z.object({ starter: num.min(0), flour: num.min(0), water: num.min(0) }),
    starterHydrationPct: num.min(0),
  }),
  process: z.enum(['standard', 'noKnead', 'coldFerment']),
  coldYeastPct: nnum,
  coldHours: num.min(0),
  noKneadYeastPct: num.min(0),
  sectionGrams: z.record(z.string(), num.min(0)),
  pan: panSchema.nullable(),
  stepMinutes: z.record(z.string(), num.min(0)),
});

export const recipeSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  code,
  createdAt: num,
  updatedAt: num,
  currentVersionId: id,
  archived: z.boolean(),
  favorite: z.boolean(),
});

export const versionSchema = z.object({
  id,
  recipeId: id,
  number: z.number().int().min(1),
  parentId: id.nullable(),
  createdAt: num,
  note: z.string().max(2000),
  kind: z.enum(['create', 'edit', 'branch', 'revert']),
  config: configSchema,
});

const score = z.number().int().min(1).max(10).nullable();

export const bakeSchema = z.object({
  id,
  createdAt: num,
  updatedAt: num,
  date: z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'date'),
  recipeId: id.nullable(),
  versionId: id.nullable(),
  recipeName: z.string().max(200),
  code,
  config: configSchema,
  planned: z.array(z.object({ id: z.string(), name: l10n, grams: num })),
  actual: z.record(z.string(), num.min(0)),
  ovenId: id.nullable(),
  ovenName: z.string().max(200),
  ovenTempC: nnum,
  bakeMinutes: nnum,
  totalMinutes: nnum,
  roomTempC: nnum,
  flourId: id.nullable(),
  flourName: z.string().max(200),
  notes: z.string().max(10000),
  photoIds: z.array(id),
  scores: z.object({
    overall: score,
    flavor: score,
    base: score,
    crumb: score,
    elasticity: score,
    stretch: score,
  }),
  nextChange: z.string().max(2000),
  pizzas: z.array(z.object({ id, label: z.string().max(200), toppings: z.string().max(2000), tasteNote: z.string().max(2000), score })),
  experimentId: id.nullable(),
});

export const experimentSchema = z.object({
  id,
  createdAt: num,
  updatedAt: num,
  title: z.string().min(1).max(200),
  variable: z.string().max(500),
  expected: z.string().max(2000),
  observation: z.string().max(5000),
  bakeIds: z.array(id),
  status: z.enum(['open', 'closed']),
});

export const flourSchema = z.object({
  id,
  brand: z.string().max(200),
  name: z.string().min(1).max(200),
  proteinPct: nnum,
  w: nnum,
  packageGrams: nnum,
  price: nnum,
  currency: z.string().min(1).max(10),
  notes: z.string().max(2000),
  createdAt: num,
  updatedAt: num,
});

export const priceSchema = z.object({
  id,
  key: z.string().min(1).max(200),
  label: z.string().max(200),
  packageAmount: num.positive(),
  unit: z.enum(['g', 'kg', 'ml', 'l']),
  densityGPerMl: num.positive(),
  price: num.min(0),
  currency: z.string().min(1).max(10),
});

export const ovenSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  type: z.enum(['home', 'singlePizza', 'stoneDeck', 'pan']),
  shape: z.enum(['circle', 'rect']),
  diameterCm: nnum,
  widthCm: nnum,
  depthCm: nnum,
  maxTempC: num,
  capacity: z.number().int().min(1),
  preheatMinutes: num.min(0),
  notes: z.string().max(2000),
  createdAt: num,
  updatedAt: num,
});

export const settingsSchema = z.object({
  id: z.literal('settings'),
  lang: z.enum(['tr', 'en']),
  theme: z.enum(['system', 'light', 'dark']),
  onboarded: z.boolean(),
  defaultOvenId: id.nullable(),
  defaultFlourId: id.nullable(),
  currency: z.string().min(1).max(10),
  wakeLock: z.boolean(),
  sound: z.boolean(),
  lastBackupAt: nnum,
  roomC: nnum.optional().default(null),
});

const sessionStepSchema = z.object({
  id,
  alongside: z.array(z.object({ title: l10n, text: l10n, cue: l10n.nullable(), minutes: z.tuple([num, num]) })),
  title: l10n,
  text: l10n,
  cue: l10n.nullable(),
  kind: z.enum(['active', 'passive']),
  minutes: z.tuple([num, num]),
  plannedMinutes: num.min(0),
  perRound: z.boolean(),
  round: z.number().int().nullable(),
  startedAt: nnum,
  endsAt: nnum,
  pausedRemainingMs: nnum,
  completedAt: nnum,
});

export const sessionSchema = z.object({
  id,
  createdAt: num,
  recipeName: z.string(),
  source: z.union([z.object({ kind: z.literal('catalog'), code: z.string() }), z.object({ kind: z.literal('saved'), recipeId: id, versionId: id })]),
  config: configSchema,
  steps: z.array(sessionStepSchema),
  current: z.number().int().min(0),
  finishedAt: nnum,
});

export const photoExportSchema = z.object({
  id,
  mime: z.enum(['image/jpeg', 'image/webp', 'image/png']),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  createdAt: num,
  /** base64 without the data: prefix */
  data: z
    .string()
    .min(1)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, 'base64'),
});
