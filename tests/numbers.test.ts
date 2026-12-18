import { describe, expect, it } from 'vitest';
import { formatGrams, formatPercent, parseAndValidate, parseLocaleNumber, RULES } from '../src/domain/numbers';

describe('[R-CALC-NUM] locale number parsing', () => {
  it('accepts the Turkish decimal comma', () => {
    expect(parseLocaleNumber('254,5', 'tr')).toEqual({ ok: true, value: 254.5 });
    expect(parseLocaleNumber('0,67', 'tr')).toEqual({ ok: true, value: 0.67 });
    expect(parseLocaleNumber('254.5', 'tr')).toEqual({ ok: true, value: 254.5 });
  });
  it('reads grouped thousands per language', () => {
    expect(parseLocaleNumber('1.527', 'tr')).toEqual({ ok: true, value: 1527 });
    expect(parseLocaleNumber('1.527,5', 'tr')).toEqual({ ok: true, value: 1527.5 });
    expect(parseLocaleNumber('1,527', 'en')).toEqual({ ok: true, value: 1527 });
    expect(parseLocaleNumber('1,527.5', 'en')).toEqual({ ok: true, value: 1527.5 });
  });
  it('rejects empty and invalid input', () => {
    expect(parseLocaleNumber('', 'tr')).toEqual({ ok: false, error: 'empty' });
    expect(parseLocaleNumber('abc', 'tr')).toEqual({ ok: false, error: 'invalid' });
    expect(parseLocaleNumber('1,2,3', 'tr').ok).toBe(false);
    expect(parseLocaleNumber('Infinity', 'en').ok).toBe(false);
    expect(parseLocaleNumber('NaN', 'en').ok).toBe(false);
    expect(parseLocaleNumber('1e5', 'en').ok).toBe(false);
  });
  it('blocks zero, negative and fractional counts and zero flour', () => {
    expect(parseAndValidate('0', 'tr', RULES.count)).toEqual({ ok: false, error: 'tooSmall' });
    expect(parseAndValidate('-2', 'tr', RULES.count)).toEqual({ ok: false, error: 'negative' });
    expect(parseAndValidate('2,5', 'tr', RULES.count)).toEqual({ ok: false, error: 'notInteger' });
    expect(parseAndValidate('0', 'tr', RULES.flourGrams)).toEqual({ ok: false, error: 'zero' });
    expect(parseAndValidate('4', 'tr', RULES.count)).toEqual({ ok: true, value: 4 });
  });
  it('formats with the local number format', () => {
    expect(formatGrams(254.5, 'tr')).toBe('254,5 g');
    expect(formatGrams(254.5, 'en')).toBe('254.5 g');
    expect(formatGrams(509, 'tr')).toBe('509 g');
    expect(formatGrams(2 / 3, 'tr')).toBe('0,67 g');
    expect(formatPercent(67, 'tr')).toBe('%67');
    expect(formatPercent(67, 'en')).toBe('67%');
  });
});
