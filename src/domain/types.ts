import type { IngredientRole, ScaleInput } from './formula';
import type { Build } from './preferments';
import type { YeastType } from './yeast';

export type { Lang } from './numbers';

export interface L10n {
  tr: string;
  en: string;
}

export const RECIPE_CODES = [
  'P01',
  'P02',
  'P03',
  'P04',
  'P05',
  'P06',
  'P07',
  'P08',
  'P09',
  'P10',
  'P11',
  'T01',
  'T02',
  'T03',
  'T04',
  'T05',
  'T06',
  'T07',
  'T08',
  'B01',
  'B02',
  'B03',
] as const;
export type RecipeCode = (typeof RECIPE_CODES)[number];

export type Category = 'pizza' | 'turkish' | 'bread';

export type Phase =
  'preferment' | 'mix' | 'autolyse' | 'knead' | 'rest' | 'fold' | 'bulk' | 'divide' | 'proof' | 'filling' | 'shape' | 'top' | 'boil' | 'bake' | 'cool';

export type Process = 'standard' | 'noKnead' | 'coldFerment';
export const PROCESSES: Process[] = ['standard', 'noKnead', 'coldFerment'];

export type OvenType = 'home' | 'singlePizza' | 'stoneDeck' | 'pan';
export const OVEN_TYPES: OvenType[] = ['home', 'singlePizza', 'stoneDeck', 'pan'];

export interface CatalogIngredient {
  id: string;
  role: IngredientRole;
  /** baker's %; yeast is stored as an instant-yeast equivalent */
  pct: number;
  name: L10n;
}

export interface SectionIngredient {
  id: string;
  name: L10n;
  /** grams per piece at the recipe's default piece weight */
  gramsPerPiece: number;
  note?: L10n;
}

export type SectionId = 'filling' | 'topping';

export interface Section {
  id: SectionId;
  title: L10n;
  items: SectionIngredient[];
}

/**
 * Reference to an amount that a step adds. `ing` is a final-dough ingredient id, or one of
 * `preferment`, `pf:flour`, `pf:water`, `pf:yeast`, `levain:starter`, `levain:flour`, `levain:water`,
 * `filling:<id>`, `topping:<id>`.
 * `share` splits an ingredient across steps: [numerator, denominator] or 'rest' (total minus the other shares).
 */
export interface AddRef {
  ing: string;
  share?: readonly [number, number] | 'rest';
}

export interface StepDef {
  id: string;
  phase: Phase;
  kind: 'active' | 'passive';
  minutes: readonly [number, number];
  title: L10n;
  /** may contain the token {adds}, replaced by the list of amounts in `adds` */
  text: L10n;
  adds?: AddRef[];
  cue?: L10n;
  /** runs in parallel, starting together with the step with this id; does not add to the total */
  during?: string;
  /** repeats for every oven round (shaping, topping, baking a pizza) */
  perRound?: boolean;
}

export type PanSpec = { shape: 'rect'; widthCm: number; depthCm: number } | { shape: 'circle'; diameterCm: number };

export type ProductShape =
  | { kind: 'round'; diameterCm: number }
  | { kind: 'oval'; lengthCm: number; widthCm: number }
  | { kind: 'pan'; pan: PanSpec; loadGPerCm2: number }
  | { kind: 'ring'; diameterCm: number }
  | { kind: 'loaf'; lengthCm: number; widthCm: number };

export interface Source {
  url: string;
  title: string;
  publisher: string;
  /** what the page supports, in both languages */
  supports: L10n;
  /** ISO date the page was opened and read */
  checked: string;
  kind: 'recipe' | 'registry' | 'safety' | 'technique';
}

export interface GeoIndication {
  name: string;
  number: string;
  registered: string;
  holder: string;
  url: string;
}

export const REASON_KEYS = [
  'sameDayFlow',
  'classicDirect',
  'yeastedStyle',
  'sourdoughOnly',
  'panFlatbread',
  'dippedRing',
  'thinNoRise',
  'noKneadNeedsWet',
  'noKneadThinDough',
  'regionalSameDay',
  'enrichedShort',
  'fullBigaLowWater',
  'alreadyCold',
] as const;
export type ReasonKey = (typeof REASON_KEYS)[number];

export interface YeastedBuildSupport {
  flourPct: number;
  hydrationPct: number;
  /** instant-yeast equivalent, % of preferment flour */
  yeastPct: number;
  /** instant-yeast equivalent added to the final dough, % of total flour */
  finalYeastPct: number;
  hours: readonly [number, number];
  tempC: readonly [number, number];
}

export interface SourdoughBuildSupport {
  levainPct: number;
  feed: { starter: number; flour: number; water: number };
  starterHydrationPct: number;
  hours: readonly [number, number];
  tempC: readonly [number, number];
  /** commercial yeast kept in the final dough, % of total flour (0 for pure levain) */
  finalYeastPct: number;
}

export interface ColdSupport {
  /** step id after which the dough goes into the fridge */
  insertAfter: string;
  /** room-temperature steps that the fridge stage replaces */
  replaces: string[];
  hours: readonly [number, number];
  defaultHours: number;
  temperMinutes: readonly [number, number];
  fridgeC: readonly [number, number];
  /** what the cited sources say about yeast for a cold ferment; shown as a hint, never applied */
  hint: L10n;
}

export interface NoKneadSupport {
  /** mixing, kneading and folding steps replaced by the no-knead sequence */
  replaces: string[];
  restHours: readonly [number, number];
  /** instant-yeast equivalent, % of flour, for the long room-temperature rest */
  yeastPct: number;
}

export interface MethodSupport {
  /** build the recipe's own steps are written for */
  baseBuild: Build;
  builds: Partial<{
    direct: true;
    partialBiga: YeastedBuildSupport;
    fullBiga: YeastedBuildSupport;
    poolish: YeastedBuildSupport;
    sourdough: SourdoughBuildSupport;
  }>;
  cold?: ColdSupport;
  noKnead?: NoKneadSupport;
  /** reason for every build or process that is not supported */
  reasons: Partial<Record<Build | Process, ReasonKey>>;
}

export interface Range {
  min: number;
  max: number;
}

export interface CatalogRecipe {
  code: RecipeCode;
  category: Category;
  name: L10n;
  description: L10n;
  /** short line on what the reader gets, e.g. "2 × 254,5 g balls for 28–30 cm pizzas" */
  yieldText: L10n;
  unit: 'piece' | 'pan' | 'loaf';
  defaultCount: number;
  defaultPieceWeight: number;
  shape: ProductShape;
  flourSpec: L10n;
  dough: CatalogIngredient[];
  yeastType: YeastType | 'none';
  sections: Section[];
  temperatures: { doughC: Range; roomC: Range; bakeC: Range; fridgeC?: Range };
  bakeMinutes: Range;
  ovenTypes: OvenType[];
  steps: StepDef[];
  cues: L10n[];
  equipment: L10n[];
  bakeNotes: L10n;
  troubleshooting: { problem: L10n; fix: L10n }[];
  methods: MethodSupport;
  sources: Source[];
  gi?: GeoIndication;
  adaptation: L10n;
  /** food-safety notes shown with the baking information */
  safety: L10n[];
  /** slices a pizza is cut into (slice size is shown) */
  slices?: number;
  /** largest filling-to-dough weight ratio per piece before the app warns (sealed products) */
  fillingLimitRatio?: number;
  /** never true for this catalog: the formulas are software-verified, not kitchen-tested */
  kitchenTested: false;
  /** pizzas that are reference home recipes from the spec */
  reference?: boolean;
}

export interface CustomIngredient {
  id: string;
  role: IngredientRole;
  pct: number;
  name: string;
}

export interface BuildParams {
  flourPct: number;
  hydrationPct: number;
  yeastPct: number;
  finalYeastPct: number;
  hours: number;
  levainPct: number;
  feed: { starter: number; flour: number; water: number };
  starterHydrationPct: number;
}

/** Everything a user can change about a recipe. Stored in versions and copied into bakes. */
export interface RecipeConfig {
  code: RecipeCode;
  /** dough percentages by catalog ingredient id (yeast as instant-equivalent) */
  pcts: Record<string, number>;
  custom: CustomIngredient[];
  yeastType: YeastType;
  scale: ScaleInput;
  build: Build;
  buildParams: BuildParams;
  process: Process;
  /** user-chosen yeast for cold fermentation; never filled in automatically */
  coldYeastPct: number | null;
  coldHours: number;
  noKneadYeastPct: number;
  /** per-piece grams by section ingredient id */
  sectionGrams: Record<string, number>;
  pan: PanSpec | null;
  /** user-planned minutes per step id */
  stepMinutes: Record<string, number>;
}
