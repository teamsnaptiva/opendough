import { RECIPE_CODES, type CatalogRecipe, type RecipeCode } from '../domain/types';
import { P01 } from './recipes/P01';
import { P02 } from './recipes/P02';
import { P03 } from './recipes/P03';
import { P04 } from './recipes/P04';
import { P05 } from './recipes/P05';
import { P06 } from './recipes/P06';
import { P07 } from './recipes/P07';
import { P08 } from './recipes/P08';
import { P09 } from './recipes/P09';
import { P10 } from './recipes/P10';
import { P11 } from './recipes/P11';
import { T01 } from './recipes/T01';
import { T02 } from './recipes/T02';
import { T03 } from './recipes/T03';
import { T04 } from './recipes/T04';
import { T05 } from './recipes/T05';
import { T06 } from './recipes/T06';
import { T07 } from './recipes/T07';
import { T08 } from './recipes/T08';
import { B01 } from './recipes/B01';
import { B02 } from './recipes/B02';
import { B03 } from './recipes/B03';

const ALL: CatalogRecipe[] = [
  P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, T01, T02, T03, T04, T05, T06, T07, T08, B01, B02, B03,
];

const byCode = new Map<RecipeCode, CatalogRecipe>(ALL.map((r) => [r.code, r]));

/** The catalog in code order. */
export const CATALOG: CatalogRecipe[] = RECIPE_CODES.map((c) => byCode.get(c)).filter((r): r is CatalogRecipe => r !== undefined);

export function getRecipe(code: RecipeCode): CatalogRecipe {
  const r = byCode.get(code);
  if (!r) throw new Error(`Unknown recipe ${code}`);
  return r;
}

export function findRecipe(code: string): CatalogRecipe | undefined {
  return byCode.get(code as RecipeCode);
}
