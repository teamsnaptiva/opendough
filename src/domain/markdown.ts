import { computeRecipe, defaultConfig } from './compute';
import type { IngredientRole } from './formula';
import { BUILD_LABELS, PROCESS_LABELS, YEAST_LABELS } from './labels';
import { formatGrams, formatNumber, formatPercent, parseLocaleNumber, type Lang } from './numbers';
import type { Build } from './preferments';
import { RECIPE_CODES, type CatalogRecipe, type Process, type RecipeCode, type RecipeConfig } from './types';
import type { YeastType } from './yeast';

/**
 * Human-readable recipe Markdown. The export is meant to be read and printed, and the parser reads the
 * app's own export back (in either language) into a recipe configuration.
 */

type Key =
  | 'code'
  | 'style'
  | 'count'
  | 'piece'
  | 'flour'
  | 'total'
  | 'hydration'
  | 'yeastType'
  | 'build'
  | 'process'
  | 'pfFlour'
  | 'pfHydration'
  | 'pfYeast'
  | 'finalYeast'
  | 'pfHours'
  | 'levainPct'
  | 'feed'
  | 'starterHyd'
  | 'coldYeast'
  | 'coldHours'
  | 'noKneadYeast'
  | 'pan'
  | 'mode'
  | 'version'
  | 'note';

const LABELS: Record<Key, { tr: string; en: string }> = {
  code: { tr: 'Kod', en: 'Code' },
  style: { tr: 'Stil', en: 'Style' },
  count: { tr: 'Adet', en: 'Count' },
  piece: { tr: 'Parça ağırlığı', en: 'Piece weight' },
  flour: { tr: 'Toplam un', en: 'Total flour' },
  total: { tr: 'Toplam hamur', en: 'Total dough' },
  hydration: { tr: 'Hidrasyon', en: 'Hydration' },
  yeastType: { tr: 'Maya türü', en: 'Yeast type' },
  build: { tr: 'Yöntem', en: 'Method' },
  process: { tr: 'Süreç', en: 'Process' },
  pfFlour: { tr: 'Ön maya unu', en: 'Preferment flour' },
  pfHydration: { tr: 'Ön maya hidrasyonu', en: 'Preferment hydration' },
  pfYeast: { tr: 'Ön maya mayası', en: 'Preferment yeast' },
  finalYeast: { tr: 'Son hamur mayası', en: 'Final dough yeast' },
  pfHours: { tr: 'Ön maya süresi (saat)', en: 'Preferment time (hours)' },
  levainPct: { tr: 'Levain oranı', en: 'Levain share' },
  feed: { tr: 'Besleme oranı', en: 'Feed ratio' },
  starterHyd: { tr: 'Başlangıç mayası hidrasyonu', en: 'Starter hydration' },
  coldYeast: { tr: 'Soğuk fermantasyon mayası', en: 'Cold fermentation yeast' },
  coldHours: { tr: 'Soğuk fermantasyon (saat)', en: 'Cold fermentation (hours)' },
  noKneadYeast: { tr: 'Yoğurmasız maya', en: 'No-knead yeast' },
  pan: { tr: 'Tepsi', en: 'Pan' },
  mode: { tr: 'Ölçek modu', en: 'Scaling mode' },
  version: { tr: 'Sürüm', en: 'Version' },
  note: { tr: 'Değişiklik notu', en: 'Change note' },
};

const SECTION_HEAD = {
  dough: { tr: 'Hamur formülü', en: 'Dough formula' },
  preferment: { tr: 'Ön maya', en: 'Preferment' },
  final: { tr: 'Son hamur', en: 'Final dough' },
  steps: { tr: 'Adımlar', en: 'Steps' },
  sources: { tr: 'Kaynaklar', en: 'Sources' },
  perPiece: { tr: 'Adet başına', en: 'Per piece' },
  ingredient: { tr: 'Malzeme', en: 'Ingredient' },
  percent: { tr: 'Yüzde', en: 'Percent' },
  grams: { tr: 'Gram', en: 'Grams' },
  minutes: { tr: 'dk', en: 'min' },
  modeTarget: { tr: 'hedef hamur', en: 'target dough' },
  modeFlour: { tr: 'un miktarı', en: 'flour amount' },
  footer: {
    tr: 'OpenDough ile oluşturuldu. Formül yazılımla hesaplandı; mutfakta denenmiş olarak etiketlenmemiştir.',
    en: 'Made with OpenDough. The formula is computed by software and is not labelled as kitchen-tested.',
  },
};

export interface MarkdownMeta {
  name: string;
  versionNumber?: number;
  note?: string;
}

export function recipeToMarkdown(r: CatalogRecipe, cfg: RecipeConfig, meta: MarkdownMeta, lang: Lang): string {
  const c = computeRecipe(r, cfg);
  const L = (k: Key) => LABELS[k][lang];
  const out: string[] = [];
  out.push(`# ${meta.name.replace(/\n/g, ' ')}`, '');
  const li = (k: Key, v: string) => out.push(`- ${L(k)}: ${v}`);
  li('code', cfg.code);
  li('style', r.name[lang]);
  li('mode', cfg.scale.mode === 'target' ? SECTION_HEAD.modeTarget[lang] : SECTION_HEAD.modeFlour[lang]);
  li('count', String(cfg.scale.count));
  if (c.dough) {
    li('piece', formatGrams(c.dough.perPiece, lang));
    li('flour', formatGrams(c.dough.flour, lang));
    li('total', formatGrams(c.dough.total, lang));
    li('hydration', formatPercent(c.dough.hydration, lang, 4));
  }
  li('yeastType', YEAST_LABELS[cfg.yeastType][lang]);
  li('build', BUILD_LABELS[cfg.build][lang]);
  li('process', PROCESS_LABELS[cfg.process][lang]);
  const bp = cfg.buildParams;
  if (cfg.build === 'partialBiga' || cfg.build === 'fullBiga' || cfg.build === 'poolish') {
    li('pfFlour', formatPercent(bp.flourPct, lang, 4));
    li('pfHydration', formatPercent(bp.hydrationPct, lang, 4));
    li('pfYeast', formatPercent(bp.yeastPct, lang, 4));
    li('finalYeast', formatPercent(bp.finalYeastPct, lang, 4));
    li('pfHours', formatNumber(bp.hours, lang, 2));
  }
  if (cfg.build === 'sourdough') {
    li('levainPct', formatPercent(bp.levainPct, lang, 4));
    li('feed', `${formatNumber(bp.feed.starter, lang, 3)}:${formatNumber(bp.feed.flour, lang, 3)}:${formatNumber(bp.feed.water, lang, 3)}`);
    li('starterHyd', formatPercent(bp.starterHydrationPct, lang, 4));
    li('finalYeast', formatPercent(bp.finalYeastPct, lang, 4));
    li('pfHours', formatNumber(bp.hours, lang, 2));
  }
  if (cfg.process === 'coldFerment' && cfg.coldYeastPct !== null) li('coldYeast', formatPercent(cfg.coldYeastPct, lang, 4));
  if (cfg.process === 'coldFerment') li('coldHours', formatNumber(cfg.coldHours, lang, 2));
  if (cfg.process === 'noKnead') li('noKneadYeast', formatPercent(cfg.noKneadYeastPct, lang, 4));
  if (cfg.pan) {
    li(
      'pan',
      cfg.pan.shape === 'rect'
        ? `${formatNumber(cfg.pan.widthCm, lang, 2)} × ${formatNumber(cfg.pan.depthCm, lang, 2)} cm`
        : `Ø ${formatNumber(cfg.pan.diameterCm, lang, 2)} cm`,
    );
  }
  if (meta.versionNumber !== undefined) li('version', String(meta.versionNumber));
  if (meta.note) li('note', meta.note.replace(/\n/g, ' '));
  out.push('');

  const H = SECTION_HEAD;
  out.push(`## ${H.dough[lang]}`, '', `| ${H.ingredient[lang]} | ${H.percent[lang]} | ${H.grams[lang]} |`, '|---|---:|---:|');
  for (const l of c.overall) {
    out.push(`| ${l.name[lang]} | ${l.pct === null ? '' : formatPercent(l.pct, lang, 4)} | ${formatGrams(l.grams, lang)} |`);
  }
  out.push('');
  if (c.prefermentLines.length) {
    out.push(`## ${H.preferment[lang]}`, '', `| ${H.ingredient[lang]} | ${H.grams[lang]} |`, '|---|---:|');
    for (const l of c.prefermentLines) out.push(`| ${l.name[lang]} | ${formatGrams(l.grams, lang)} |`);
    out.push('', `## ${H.final[lang]}`, '', `| ${H.ingredient[lang]} | ${H.grams[lang]} |`, '|---|---:|');
    for (const l of c.finalLines) if (l.grams > 1e-9) out.push(`| ${l.name[lang]} | ${formatGrams(l.grams, lang)} |`);
    out.push('');
  }
  for (const s of c.sections) {
    out.push(`## ${s.title[lang]}`, '', `| ${H.ingredient[lang]} | ${H.perPiece[lang]} | ${H.grams[lang]} |`, '|---|---:|---:|');
    const sec = r.sections.find((x) => x.id === s.id)!;
    for (const it of sec.items) {
      const per = cfg.sectionGrams[it.id] ?? it.gramsPerPiece;
      if (!(per > 0)) continue;
      const line = s.lines.find((l) => l.id === `${s.id}:${it.id}`);
      out.push(`| ${it.name[lang]} | ${formatGrams(per, lang)} | ${formatGrams(line?.grams ?? 0, lang)} |`);
    }
    out.push('');
  }
  out.push(`## ${H.steps[lang]}`, '');
  c.flow.forEach((s, i) => {
    const mins = s.minutes[0] === s.minutes[1] ? formatNumber(s.minutes[0], lang) : `${formatNumber(s.minutes[0], lang)}–${formatNumber(s.minutes[1], lang)}`;
    out.push(`${i + 1}. **${s.title[lang]}** (${mins} ${H.minutes[lang]}): ${s.text[lang]}`);
  });
  out.push('', `## ${H.sources[lang]}`, '');
  for (const s of r.sources) out.push(`- [${s.title}](${s.url}) (${s.publisher})`);
  out.push('', `_${H.footer[lang]}_`, '');
  return out.join('\n');
}

export type MarkdownParseResult =
  | { ok: true; name: string; config: RecipeConfig; versionNote: string | null; lang: Lang }
  | { ok: false; error: 'noTitle' | 'noCode' | 'unknownCode' | 'badNumber' | 'noFormula' | 'formula'; detail?: string };

function findKey(label: string): { key: Key; lang: Lang } | null {
  const l = label.trim().toLocaleLowerCase('tr-TR');
  for (const k of Object.keys(LABELS) as Key[]) {
    if (LABELS[k].tr.toLocaleLowerCase('tr-TR') === l) return { key: k, lang: 'tr' };
    if (LABELS[k].en.toLocaleLowerCase('tr-TR') === l) return { key: k, lang: 'en' };
  }
  return null;
}

function stripUnit(s: string): string {
  return s.replace(/\s*g$/, '').replace(/^%/, '').replace(/%$/, '').trim();
}

function reverse<T extends string>(map: Record<T, { tr: string; en: string }>, v: string): T | null {
  const x = v.trim().toLocaleLowerCase('tr-TR');
  for (const k of Object.keys(map) as T[]) {
    if (map[k].tr.toLocaleLowerCase('tr-TR') === x || map[k].en.toLocaleLowerCase('tr-TR') === x) return k;
  }
  return null;
}

export function parseRecipeMarkdown(md: string, getRecipe: (code: RecipeCode) => CatalogRecipe): MarkdownParseResult {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const title = lines.find((l) => l.startsWith('# '));
  if (!title) return { ok: false, error: 'noTitle' };
  const name = title.slice(2).trim();
  const meta = new Map<Key, string>();
  let lang: Lang | null = null;
  for (const l of lines) {
    const m = /^- ([^:]+):\s*(.*)$/.exec(l);
    if (!m) continue;
    const k = findKey(m[1]!);
    if (!k) continue;
    meta.set(k.key, m[2]!.trim());
    lang ??= k.lang;
  }
  const codeRaw = meta.get('code');
  if (!codeRaw || !lang) return { ok: false, error: 'noCode' };
  if (!(RECIPE_CODES as readonly string[]).includes(codeRaw)) return { ok: false, error: 'unknownCode', detail: codeRaw };
  const code = codeRaw as RecipeCode;
  const r = getRecipe(code);
  const cfg = defaultConfig(r);
  const L = lang;
  const num = (s: string | undefined): number | null => {
    if (s === undefined) return null;
    const p = parseLocaleNumber(stripUnit(s), L);
    return p.ok ? p.value : Number.NaN;
  };
  const need = (k: Key): number | null => {
    const v = num(meta.get(k));
    if (v !== null && Number.isNaN(v)) throw new Error(k);
    return v;
  };
  try {
    const count = need('count');
    const piece = need('piece');
    const flour = need('flour');
    const modeRaw = meta.get('mode');
    const flourMode = modeRaw !== undefined && (modeRaw === SECTION_HEAD.modeFlour.tr || modeRaw === SECTION_HEAD.modeFlour.en);
    if (count !== null) {
      if (flourMode && flour !== null) cfg.scale = { mode: 'flour', count, flourGrams: flour };
      else if (piece !== null) cfg.scale = { mode: 'target', count, pieceWeight: piece };
    }
    const yt = meta.get('yeastType');
    if (yt) cfg.yeastType = reverse<YeastType>(YEAST_LABELS, yt) ?? cfg.yeastType;
    const b = meta.get('build');
    if (b) cfg.build = reverse<Build>(BUILD_LABELS, b) ?? cfg.build;
    const pr = meta.get('process');
    if (pr) cfg.process = reverse<Process>(PROCESS_LABELS, pr) ?? cfg.process;
    const bp = { ...cfg.buildParams, feed: { ...cfg.buildParams.feed } };
    if (cfg.build !== r.methods.baseBuild) Object.assign(bp, defaultBuildParamsFor(r, cfg.build));
    const set = (k: Key, f: (v: number) => void) => {
      const v = need(k);
      if (v !== null) f(v);
    };
    set('pfFlour', (v) => (bp.flourPct = v));
    set('pfHydration', (v) => (bp.hydrationPct = v));
    set('pfYeast', (v) => (bp.yeastPct = v));
    set('finalYeast', (v) => (bp.finalYeastPct = v));
    set('pfHours', (v) => (bp.hours = v));
    set('levainPct', (v) => (bp.levainPct = v));
    set('starterHyd', (v) => (bp.starterHydrationPct = v));
    const feed = meta.get('feed');
    if (feed) {
      const parts = feed.split(':').map((x) => parseLocaleNumber(x, L));
      if (parts.length !== 3 || parts.some((p) => !p.ok)) throw new Error('feed');
      const [s, f, w] = parts.map((p) => (p.ok ? p.value : 0));
      bp.feed = { starter: s!, flour: f!, water: w! };
    }
    cfg.buildParams = bp;
    set('coldYeast', (v) => (cfg.coldYeastPct = v));
    set('coldHours', (v) => (cfg.coldHours = v));
    set('noKneadYeast', (v) => (cfg.noKneadYeastPct = v));
    const pan = meta.get('pan');
    if (pan) {
      const rect = /^([\d.,]+)\s*×\s*([\d.,]+)\s*cm$/.exec(pan);
      const circ = /^Ø\s*([\d.,]+)\s*cm$/.exec(pan);
      if (rect) {
        const w = parseLocaleNumber(rect[1]!, L);
        const d = parseLocaleNumber(rect[2]!, L);
        if (w.ok && d.ok) cfg.pan = { shape: 'rect', widthCm: w.value, depthCm: d.value };
      } else if (circ) {
        const d = parseLocaleNumber(circ[1]!, L);
        if (d.ok) cfg.pan = { shape: 'circle', diameterCm: d.value };
      }
    }
  } catch (e) {
    return { ok: false, error: 'badNumber', detail: (e as Error).message };
  }

  // Formula table: | name | pct | grams |
  const doughHead = `## ${SECTION_HEAD.dough[L]}`;
  const start = lines.indexOf(doughHead);
  if (start < 0) return { ok: false, error: 'noFormula' };
  const rows = tableRows(lines, start + 1);
  const pcts: Record<string, number> = {};
  const custom: RecipeConfig['custom'] = [];
  for (const row of rows) {
    const [label, pctRaw] = row;
    if (!label || pctRaw === undefined || pctRaw === '') continue;
    const p = parseLocaleNumber(stripUnit(pctRaw), L);
    if (!p.ok) return { ok: false, error: 'badNumber', detail: label };
    const ing = r.dough.find((i) => i.name[L] === label);
    if (ing) {
      if (ing.role !== 'yeast') pcts[ing.id] = p.value;
      continue;
    }
    if (isYeastLabel(label, L)) {
      // overall yeast; meaningful as the direct-dough percentage only
      if (cfg.build === 'direct' && cfg.process === 'standard') pcts.yeast = yeastPctToInstant(p.value, cfg.yeastType);
      continue;
    }
    custom.push({ id: `custom-${custom.length + 1}`, role: guessRole(label), pct: p.value, name: label });
  }
  for (const [k, v] of Object.entries(pcts)) cfg.pcts[k] = v;
  cfg.custom = custom;
  for (const s of r.sections) {
    const head = lines.indexOf(`## ${s.title[L]}`);
    if (head < 0) {
      for (const it of s.items) cfg.sectionGrams[it.id] = 0;
      continue;
    }
    const srows = tableRows(lines, head + 1);
    for (const it of s.items) {
      const row = srows.find((x) => x[0] === it.name[L]);
      if (!row) {
        cfg.sectionGrams[it.id] = 0;
        continue;
      }
      const p = parseLocaleNumber(stripUnit(row[1] ?? ''), L);
      if (!p.ok) return { ok: false, error: 'badNumber', detail: it.name[L] };
      cfg.sectionGrams[it.id] = p.value;
    }
  }
  const check = computeRecipe(r, cfg);
  const fatal = check.errors.filter((e) => e.code !== 'coldYeastRequired');
  if (fatal.length) return { ok: false, error: 'formula', detail: fatal.map((e) => e.code).join(',') };
  return { ok: true, name, config: cfg, versionNote: meta.get('note') ?? null, lang: L };
}

function defaultBuildParamsFor(r: CatalogRecipe, b: Build): Partial<RecipeConfig['buildParams']> {
  const c = defaultConfig({ ...r, methods: { ...r.methods, baseBuild: b } });
  return c.buildParams;
}

function isYeastLabel(label: string, lang: Lang): boolean {
  return Object.values(YEAST_LABELS).some((y) => y[lang].toLocaleLowerCase('tr-TR') === label.toLocaleLowerCase('tr-TR'));
}

function yeastPctToInstant(pct: number, t: YeastType): number {
  const f = { fresh: 1, activeDry: 0.4, instant: 0.33 } as const;
  return (pct / f[t]) * f.instant;
}

function guessRole(label: string): IngredientRole {
  const l = label.toLocaleLowerCase('tr-TR');
  if (/(un|flour|irmik|semolina)/.test(l)) return 'other';
  if (/(yağ|oil)/.test(l)) return 'oil';
  if (/(şeker|sugar|bal|honey|malt)/.test(l)) return 'sugar';
  if (/(süt|milk)/.test(l)) return 'milk';
  return 'other';
}

function tableRows(lines: string[], from: number): string[][] {
  const rows: string[][] = [];
  let i = from;
  while (i < lines.length && lines[i]!.trim() === '') i++;
  if (i >= lines.length || !lines[i]!.startsWith('|')) return rows;
  i += 2; // header + separator
  for (; i < lines.length && lines[i]!.startsWith('|'); i++) {
    rows.push(
      lines[i]!.split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    );
  }
  return rows;
}
