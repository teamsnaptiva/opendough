/**
 * Cost of a bake from the user's own prices. Totals are kept per currency and never added across
 * currencies. Ingredients without a price are listed as missing instead of being counted as free;
 * tap water is the one ingredient assumed free unless the user prices it.
 */

export type PriceUnit = 'g' | 'kg' | 'ml' | 'l';

export interface PriceEntry {
  id: string;
  /** costing key: 'salt', 'sugar', 'oil', 'yeast:instant', 'filling:<id>', a custom dough id ... */
  key: string;
  label: string;
  packageAmount: number;
  unit: PriceUnit;
  /** grams per ml; only used for ml / l units */
  densityGPerMl: number;
  price: number;
  currency: string;
}

export interface Flour {
  id: string;
  brand: string;
  name: string;
  /** protein % as printed on the package */
  proteinPct: number | null;
  /** W (strength); only when the miller states it. Never derived from protein. */
  w: number | null;
  packageGrams: number | null;
  price: number | null;
  currency: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface CostLine {
  key: string;
  label: string;
  grams: number;
  section: 'dough' | 'filling' | 'topping';
}

export interface CurrencyTotal {
  currency: string;
  dough: number;
  filling: number;
  total: number;
  perPortion: number;
}

export interface CostResult {
  totals: CurrencyTotal[];
  missing: CostLine[];
  assumedFree: CostLine[];
  priced: { line: CostLine; cost: number; currency: string }[];
}

export function gramsPerPackage(p: Pick<PriceEntry, 'packageAmount' | 'unit' | 'densityGPerMl'>): number {
  switch (p.unit) {
    case 'g':
      return p.packageAmount;
    case 'kg':
      return p.packageAmount * 1000;
    case 'ml':
      return p.packageAmount * p.densityGPerMl;
    case 'l':
      return p.packageAmount * 1000 * p.densityGPerMl;
  }
}

export function unitCost(p: PriceEntry): number | null {
  const g = gramsPerPackage(p);
  if (!(g > 0) || !(p.price >= 0)) return null;
  return p.price / g;
}

export function flourUnitCost(f: Flour): { perGram: number; currency: string } | null {
  if (f.price === null || f.packageGrams === null || !(f.packageGrams > 0) || !(f.price >= 0)) return null;
  return { perGram: f.price / f.packageGrams, currency: f.currency };
}

export function computeCost(
  lines: CostLine[],
  prices: PriceEntry[],
  flour: Flour | null,
  portions: number,
): CostResult {
  const byKey = new Map(prices.map((p) => [p.key, p]));
  const totals = new Map<string, CurrencyTotal>();
  const missing: CostLine[] = [];
  const assumedFree: CostLine[] = [];
  const priced: CostResult['priced'] = [];
  const bump = (currency: string, section: CostLine['section'], cost: number) => {
    const t = totals.get(currency) ?? { currency, dough: 0, filling: 0, total: 0, perPortion: 0 };
    if (section === 'dough') t.dough += cost;
    else t.filling += cost;
    t.total += cost;
    totals.set(currency, t);
  };
  for (const line of lines) {
    if (line.grams <= 0) continue;
    if (line.key === 'flour') {
      const fc = flour ? flourUnitCost(flour) : null;
      if (!fc) {
        missing.push(line);
        continue;
      }
      const cost = fc.perGram * line.grams;
      priced.push({ line, cost, currency: fc.currency });
      bump(fc.currency, line.section, cost);
      continue;
    }
    const p = byKey.get(line.key);
    const uc = p ? unitCost(p) : null;
    if (!p || uc === null) {
      if (line.key === 'water') assumedFree.push(line);
      else missing.push(line);
      continue;
    }
    const cost = uc * line.grams;
    priced.push({ line, cost, currency: p.currency });
    bump(p.currency, line.section, cost);
  }
  const list = [...totals.values()].map((t) => ({ ...t, perPortion: portions > 0 ? t.total / portions : t.total }));
  list.sort((a, b) => a.currency.localeCompare(b.currency));
  return { totals: list, missing, assumedFree, priced };
}
