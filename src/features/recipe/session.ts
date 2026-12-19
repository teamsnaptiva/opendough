import { computeRecipe, type FlowStep } from '../../domain/compute';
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
  flow?: FlowStep[],
): BakeSession {
  const steps = flow ?? computeRecipe(recipe, config).flow;
  const tl = buildTimeline(steps, { count: config.scale.count, capacity, preheatMinutes: null });
  return sessionFromFlow(newId(), now, name, source, structuredClone(config), steps, tl.rounds);
}
