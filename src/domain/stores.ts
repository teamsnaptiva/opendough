/** Record stores included in backups and imports (no runtime dependencies). */
export type StoreName = 'recipes' | 'versions' | 'bakes' | 'experiments' | 'flours' | 'prices' | 'ovens' | 'photos';
export const STORE_NAMES: StoreName[] = ['recipes', 'versions', 'bakes', 'experiments', 'flours', 'prices', 'ovens', 'photos'];
