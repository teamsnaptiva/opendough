#!/usr/bin/env node
/**
 * Re-checks every source URL cited in the catalog (manual, needs network; not part of CI).
 * Usage: npm run verify:sources
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../src/catalog/', import.meta.url).pathname;
const files = [join(dir, 'common.ts'), ...readdirSync(join(dir, 'recipes')).map((f) => join(dir, 'recipes', f))];
const urls = new Set();
for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/'(https:\/\/[^'\s]+)'/g)) urls.add(m[1]);

let bad = 0;
for (const url of [...urls].sort()) {
  let status = 'ERR';
  try {
    const r = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': 'OpenDough source check' }, signal: AbortSignal.timeout(20000) });
    status = String(r.status);
    if (!r.ok) bad++;
  } catch (e) {
    bad++;
    status = `ERR ${e.cause?.code ?? e.name}`;
  }
  console.log(`${status.padEnd(8)} ${url}`);
}
console.log(`\n${urls.size} URLs, ${bad} not OK. Sites that block automated clients (403/429) were checked by hand during research; see docs/SOURCES.md.`);
