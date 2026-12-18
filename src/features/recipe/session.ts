import { computeRecipe } from '../../domain/compute';
import { buildTimeline } from '../../domain/schedule';
import { sessionFromFlow, type BakeSession } from '../../domain/session';
import type { CatalogRecipe, RecipeConfig } from '../../domain/types';
import { newId } from '../../lib/id';

export function createSession(
  recipe: CatalogRecipe,
  config: RecipeConfig,
  name: string,
  source: BakeSession['source'],
  capacity: number,
  now: number,
): BakeSession {
  const c = computeRecipe(recipe, config);
  const tl = buildTimeline(c.flow, { count: config.scale.count, capacity, preheatMinutes: null });
  return sessionFromFlow(newId(), now, name, source, structuredClone(config), c.flow, tl.rounds);
}
