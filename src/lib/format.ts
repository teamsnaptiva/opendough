import { formatNumber, localeOf, type Lang } from '../domain/numbers';
import { getDict } from '../i18n';

const timeFmt = new Map<string, Intl.DateTimeFormat>();
function fmt(lang: Lang, opts: Intl.DateTimeFormatOptions, key: string): Intl.DateTimeFormat {
  const k = `${lang}:${key}`;
  let f = timeFmt.get(k);
  if (!f) {
    f = new Intl.DateTimeFormat(localeOf(lang), opts);
    timeFmt.set(k, f);
  }
  return f;
}

export function formatClock(t: number | Date, lang: Lang): string {
  return fmt(lang, { hour: '2-digit', minute: '2-digit' }, 'clock').format(t);
}

export function formatDate(t: number | Date | string, lang: Lang): string {
  const d = typeof t === 'string' ? new Date(t) : t;
  return fmt(lang, { day: 'numeric', month: 'short', year: 'numeric' }, 'date').format(d);
}

export function formatDateTime(t: number | Date | string, lang: Lang): string {
  const d = typeof t === 'string' ? new Date(t) : t;
  return fmt(lang, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }, 'dt').format(d);
}

/** "today 14:30", "tomorrow 09:10", or "Sat 21 Dec 09:10" relative to `ref`. */
export function formatWhen(t: number | Date, lang: Lang, ref: number | Date = Date.now()): string {
  const d = new Date(t);
  const r = new Date(ref);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(d) - day(r)) / 86_400_000);
  const dict = getDict(lang).common;
  const clock = formatClock(d, lang);
  if (diff === 0) return `${dict.today} ${clock}`;
  if (diff === 1) return `${dict.tomorrow} ${clock}`;
  if (diff === -1) return `${dict.yesterday} ${clock}`;
  return `${fmt(lang, { weekday: 'short', day: 'numeric', month: 'short' }, 'wd').format(d)} ${clock}`;
}

/** 0 → "0 dk", 95 → "1 sa 35 dk" / "1 h 35 min". */
export function formatDuration(minutes: number, lang: Lang): string {
  const m = Math.round(minutes);
  const h = Math.floor(m / 60);
  const rest = m % 60;
  const H = lang === 'tr' ? 'sa' : 'h';
  const M = lang === 'tr' ? 'dk' : 'min';
  if (h === 0) return `${rest} ${M}`;
  if (rest === 0) return `${h} ${H}`;
  return `${h} ${H} ${rest} ${M}`;
}

export function formatDurationRange(a: number, b: number, lang: Lang): string {
  if (Math.round(a) === Math.round(b)) return formatDuration(a, lang);
  return `${formatDuration(a, lang)} – ${formatDuration(b, lang)}`;
}

/** mm:ss or h:mm:ss for a countdown; negative values are shown as their absolute value. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.round(Math.abs(ms) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function formatBytes(n: number, lang: Lang): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${formatNumber(v, lang, i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatMoney(v: number, currency: string, lang: Lang): string {
  try {
    return new Intl.NumberFormat(localeOf(lang), { style: 'currency', currency, maximumFractionDigits: 2 }).format(v);
  } catch {
    return `${formatNumber(v, lang, 2)} ${currency}`;
  }
}

/** Value for <input type="datetime-local"> in local time. */
export function toLocalInput(t: number | Date): string {
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(s: string): number | null {
  if (!s) return null;
  const t = new Date(s).getTime();
  return Number.isNaN(t) ? null : t;
}
