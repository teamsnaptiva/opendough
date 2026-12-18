import type { CatalogRecipe, OvenType, PanSpec } from './types';

/**
 * Oven profiles are entered by the user. A brand or model name never implies a temperature or size:
 * only the numbers the user types are used.
 */
export interface OvenProfile {
  id: string;
  name: string;
  type: OvenType;
  shape: 'circle' | 'rect';
  diameterCm: number | null;
  widthCm: number | null;
  depthCm: number | null;
  maxTempC: number;
  /** pieces baked at once */
  capacity: number;
  preheatMinutes: number;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export function validateOven(o: OvenProfile): string[] {
  const e: string[] = [];
  if (!o.name.trim()) e.push('name');
  if (o.shape === 'circle' && !(o.diameterCm && o.diameterCm > 0)) e.push('diameterCm');
  if (o.shape === 'rect') {
    if (!(o.widthCm && o.widthCm > 0)) e.push('widthCm');
    if (!(o.depthCm && o.depthCm > 0)) e.push('depthCm');
  }
  if (!(o.maxTempC > 0 && o.maxTempC <= 600)) e.push('maxTempC');
  if (!(Number.isInteger(o.capacity) && o.capacity >= 1)) e.push('capacity');
  if (!(o.preheatMinutes >= 0 && o.preheatMinutes <= 240)) e.push('preheatMinutes');
  return e;
}

export function panArea(p: PanSpec): number {
  return p.shape === 'rect' ? p.widthCm * p.depthCm : Math.PI * (p.diameterCm / 2) ** 2;
}

/** Dough for a pan from its area and the dough load in g/cm². */
export function doughForPan(p: PanSpec, loadGPerCm2: number): number {
  return panArea(p) * loadGPerCm2;
}

/** Load (g/cm²) implied by a piece weight on a given pan. */
export function loadFor(p: PanSpec, pieceWeight: number): number {
  return pieceWeight / panArea(p);
}

/** Footprint of one product: a bounding length × width in cm (equal for round shapes). */
export interface Footprint {
  lengthCm: number;
  widthCm: number;
  round: boolean;
}

export function footprint(r: CatalogRecipe, pieceWeight: number, pan: PanSpec | null): Footprint {
  const k = Math.sqrt(pieceWeight / r.defaultPieceWeight);
  const s = r.shape;
  switch (s.kind) {
    case 'round':
      return { lengthCm: s.diameterCm * k, widthCm: s.diameterCm * k, round: true };
    case 'ring':
      return { lengthCm: s.diameterCm * k, widthCm: s.diameterCm * k, round: true };
    case 'oval':
      return { lengthCm: s.lengthCm * k, widthCm: s.widthCm * k, round: false };
    case 'loaf':
      return { lengthCm: s.lengthCm * k, widthCm: s.widthCm * k, round: false };
    case 'pan': {
      const p = pan ?? s.pan;
      return p.shape === 'rect'
        ? { lengthCm: Math.max(p.widthCm, p.depthCm), widthCm: Math.min(p.widthCm, p.depthCm), round: false }
        : { lengthCm: p.diameterCm, widthCm: p.diameterCm, round: true };
    }
  }
}

/** Free margin kept between the product and the oven edge, cm. */
export const OVEN_MARGIN_CM = 2;

export interface FitResult {
  fits: boolean;
  footprint: Footprint;
  /** usable inner size of the oven (after margins) */
  usable: { lengthCm: number; widthCm: number; round: boolean };
  /** largest piece weight that fits, for shapes that scale with weight; null for fixed pans */
  maxPieceWeight: number | null;
  rounds: number;
  tempBelowRecipe: boolean;
  ovenTypeMismatch: boolean;
}

function fitsIn(fp: Footprint, usable: FitResult['usable']): boolean {
  if (usable.round) {
    const need = fp.round ? fp.lengthCm : Math.hypot(fp.lengthCm, fp.widthCm);
    return need <= usable.lengthCm + 1e-9;
  }
  if (fp.round) return fp.lengthCm <= Math.min(usable.lengthCm, usable.widthCm) + 1e-9;
  return fp.lengthCm <= usable.lengthCm + 1e-9 && fp.widthCm <= usable.widthCm + 1e-9;
}

export function checkFit(o: OvenProfile, r: CatalogRecipe, pieceWeight: number, count: number, pan: PanSpec | null): FitResult {
  const usable =
    o.shape === 'circle'
      ? { lengthCm: (o.diameterCm ?? 0) - OVEN_MARGIN_CM, widthCm: (o.diameterCm ?? 0) - OVEN_MARGIN_CM, round: true }
      : {
          lengthCm: Math.max(o.widthCm ?? 0, o.depthCm ?? 0) - OVEN_MARGIN_CM,
          widthCm: Math.min(o.widthCm ?? 0, o.depthCm ?? 0) - OVEN_MARGIN_CM,
          round: false,
        };
  const fp = footprint(r, pieceWeight, pan);
  const fits = usable.lengthCm > 0 && fitsIn(fp, usable);
  let maxPieceWeight: number | null = null;
  if (r.shape.kind !== 'pan') {
    // footprint scales with sqrt(weight): find the factor that just fits
    const unit = footprint(r, r.defaultPieceWeight, pan);
    let factor: number;
    if (usable.round) {
      const need = unit.round ? unit.lengthCm : Math.hypot(unit.lengthCm, unit.widthCm);
      factor = usable.lengthCm / need;
    } else if (unit.round) {
      factor = Math.min(usable.lengthCm, usable.widthCm) / unit.lengthCm;
    } else {
      factor = Math.min(usable.lengthCm / unit.lengthCm, usable.widthCm / unit.widthCm);
    }
    maxPieceWeight = factor > 0 ? r.defaultPieceWeight * factor * factor : 0;
  }
  const cap = Math.max(1, o.capacity);
  return {
    fits,
    footprint: fp,
    usable,
    maxPieceWeight,
    rounds: Math.ceil(count / cap),
    tempBelowRecipe: o.maxTempC < r.temperatures.bakeC.min,
    ovenTypeMismatch: !r.ovenTypes.includes(o.type),
  };
}

/** When a piece does not fit: the number of smaller pieces that keeps the same total dough. */
export function suggestCount(totalDough: number, maxPieceWeight: number): number {
  if (!(maxPieceWeight > 0)) return 0;
  return Math.ceil(totalDough / maxPieceWeight);
}
