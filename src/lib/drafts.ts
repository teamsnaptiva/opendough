import { configSchema } from '../domain/schemas';
import type { RecipeConfig } from '../domain/types';

/** Unsaved working copies of a recipe, kept in localStorage so a reload does not lose edits. */
const PREFIX = 'opendough:draft:';

export function loadDraft(key: string): RecipeConfig | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = configSchema.safeParse(JSON.parse(raw));
    return parsed.success ? (parsed.data as RecipeConfig) : null;
  } catch {
    return null;
  }
}

export function saveDraft(key: string, cfg: RecipeConfig): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(cfg));
  } catch {
    // a full localStorage only loses the convenience draft, never saved data
  }
}

export function clearDraft(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* storage unavailable */
  }
}

/** Working copy of a saved recipe: the edited config plus the version it started from. */
export interface SavedDraft {
  cfg: RecipeConfig;
  parentId: string;
}

export function loadSavedDraft(recipeId: string): SavedDraft | null {
  try {
    const raw = localStorage.getItem(`${PREFIX}my:${recipeId}`);
    if (!raw) return null;
    const v = JSON.parse(raw) as { cfg?: unknown; parentId?: unknown };
    const parsed = configSchema.safeParse(v.cfg);
    if (!parsed.success || typeof v.parentId !== 'string') return null;
    return { cfg: parsed.data as RecipeConfig, parentId: v.parentId };
  } catch {
    return null;
  }
}

export function saveSavedDraft(recipeId: string, d: SavedDraft): void {
  try {
    localStorage.setItem(`${PREFIX}my:${recipeId}`, JSON.stringify(d));
  } catch {
    /* convenience only */
  }
}

export function clearSavedDraft(recipeId: string): void {
  try {
    localStorage.removeItem(`${PREFIX}my:${recipeId}`);
  } catch {
    /* storage unavailable */
  }
}
