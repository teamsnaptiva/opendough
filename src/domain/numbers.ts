/**
 * Locale-aware number parsing, validation and display formatting.
 * Calculations always work on full-precision numbers; rounding happens only in the format* helpers.
 */
export type Lang = 'tr' | 'en';

export type NumberError =
  | 'empty'
  | 'invalid'
  | 'notFinite'
  | 'negative'
  | 'zero'
  | 'notInteger'
  | 'tooLarge'
  | 'tooSmall';

export type ParseResult = { ok: true; value: number } | { ok: false; error: NumberError };

const NUMERIC = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;
const TR_GROUPED = /^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/;
const EN_GROUPED = /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/;

/**
 * Parses user input such as "254,5", "254.5", "1.527" (tr) or "1,527" (en).
 * - A single comma or dot is treated as the decimal separator ("0,67" and "0.67" are both 0.67),
 *   except when the input is clearly grouped thousands for the active language.
 * - When both separators appear, the last one is the decimal separator.
 */
export function parseLocaleNumber(raw: string, lang: Lang): ParseResult {
  const s = raw.replace(/[\s\u00a0\u202f]/g, '');
  if (s === '') return { ok: false, error: 'empty' };
  let normalized: string;
  if (lang === 'tr' && TR_GROUPED.test(s)) {
    normalized = s.replace(/\./g, '').replace(',', '.');
  } else if (lang === 'en' && EN_GROUPED.test(s)) {
    normalized = s.replace(/,/g, '');
  } else if (s.includes(',') && s.includes('.')) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    const decimal = lastComma > lastDot ? ',' : '.';
    const group = decimal === ',' ? '.' : ',';
    const parts = s.split(decimal);
    if (parts.length !== 2) return { ok: false, error: 'invalid' };
    const intPart = (parts[0] ?? '').split(group).join('');
    normalized = `${intPart}.${parts[1] ?? ''}`;
    if (!NUMERIC.test(normalized)) return { ok: false, error: 'invalid' };
  } else {
    if (!NUMERIC.test(s)) return { ok: false, error: 'invalid' };
    normalized = s.replace(',', '.');
  }
  const value = Number(normalized);
  if (Number.isNaN(value)) return { ok: false, error: 'invalid' };
  if (!Number.isFinite(value)) return { ok: false, error: 'notFinite' };
  return { ok: true, value };
}

export interface RangeRule {
  min?: number;
  /** when true, min itself is not allowed (value must be strictly greater) */
  exclusiveMin?: boolean;
  max?: number;
  integer?: boolean;
}

export function validateNumber(value: number, rule: RangeRule): NumberError | null {
  if (!Number.isFinite(value)) return 'notFinite';
  if (rule.integer && !Number.isInteger(value)) return 'notInteger';
  if (rule.min !== undefined) {
    if (rule.exclusiveMin ? value <= rule.min : value < rule.min) {
      if (rule.min === 0 && value === 0) return 'zero';
      if (value < 0) return 'negative';
      return 'tooSmall';
    }
  }
  if (rule.max !== undefined && value > rule.max) return 'tooLarge';
  return null;
}

export function parseAndValidate(raw: string, lang: Lang, rule: RangeRule): ParseResult {
  const parsed = parseLocaleNumber(raw, lang);
  if (!parsed.ok) return parsed;
  const err = validateNumber(parsed.value, rule);
  return err ? { ok: false, error: err } : parsed;
}

/** Validation rules shared by the scaler, editors and the import validator. */
export const RULES = {
  count: { min: 1, max: 500, integer: true } satisfies RangeRule,
  pieceWeight: { min: 0, exclusiveMin: true, max: 20000 } satisfies RangeRule,
  flourGrams: { min: 0, exclusiveMin: true, max: 100000 } satisfies RangeRule,
  percent: { min: 0, max: 400 } satisfies RangeRule,
  hydration: { min: 0, exclusiveMin: true, max: 400 } satisfies RangeRule,
  rating: { min: 1, max: 10, integer: true } satisfies RangeRule,
  minutes: { min: 0, max: 60 * 24 * 7 } satisfies RangeRule,
  temperatureC: { min: -30, max: 600 } satisfies RangeRule,
  price: { min: 0, max: 1e9 } satisfies RangeRule,
  dimensionCm: { min: 0, exclusiveMin: true, max: 1000 } satisfies RangeRule,
} as const;

export function localeOf(lang: Lang): string {
  return lang === 'tr' ? 'tr-TR' : 'en-US';
}

const fmtCache = new Map<string, Intl.NumberFormat>();
function nf(lang: Lang, min: number, max: number): Intl.NumberFormat {
  const key = `${lang}:${min}:${max}`;
  let f = fmtCache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: min, maximumFractionDigits: max });
    fmtCache.set(key, f);
  }
  return f;
}

/** Formats a plain number with a fixed maximum of fraction digits (no trailing zeros). */
export function formatNumber(value: number, lang: Lang, maxFraction = 2): string {
  return nf(lang, 0, maxFraction).format(normalizeZero(value));
}

/** Gram display: 2 decimals below 1 g, otherwise 1 decimal (trailing zeros dropped). */
export function formatGrams(value: number, lang: Lang): string {
  const abs = Math.abs(value);
  const digits = abs > 0 && abs < 1 ? 2 : 1;
  return `${nf(lang, 0, digits).format(normalizeZero(value))} g`;
}

export function formatPercent(value: number, lang: Lang, maxFraction = 2): string {
  const n = nf(lang, 0, maxFraction).format(normalizeZero(value));
  return lang === 'tr' ? `%${n}` : `${n}%`;
}

export function formatSigned(value: number, lang: Lang, maxFraction = 2): string {
  const v = normalizeZero(value);
  const n = nf(lang, 0, maxFraction).format(Math.abs(v));
  if (roundTo(v, maxFraction) === 0) return n;
  return `${v > 0 ? '+' : '−'}${n}`;
}

/** Value for an editable input field, formatted with the language's decimal separator and no grouping. */
export function toInputString(value: number, lang: Lang, maxFraction = 4): string {
  const s = String(roundTo(value, maxFraction));
  return lang === 'tr' ? s.replace('.', ',') : s;
}

export function roundTo(value: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

function normalizeZero(v: number): number {
  return Object.is(v, -0) ? 0 : v;
}
