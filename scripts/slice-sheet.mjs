#!/usr/bin/env node
// Slice an illustration grid sheet into per-dish 800x600 WebP files.
// Usage: node scripts/slice-sheet.mjs <sheet> <cols> <rows> <outdir> <name1,name2,...> [marginPct=8]
// Per cell: read the equal grid cell plus a small bleed, label connected shapes that differ from the
// cell's background and keep only those whose centroid lies in the cell (neighbour slivers are painted
// out, parts of this dish that cross a grid line are kept), frame the kept shapes in a 4:3 box with a
// margin around their centre, pad with the sampled background, resize to 800x600, WebP q80.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [sheet, colsArg, rowsArg, outdir, namesArg, marginArg] = process.argv.slice(2);
if (!sheet || !colsArg || !rowsArg || !outdir || !namesArg) {
  console.error('usage: slice-sheet.mjs <sheet> <cols> <rows> <outdir> <names,comma,separated> [marginPct]');
  process.exit(1);
}
const cols = Number(colsArg);
const rows = Number(rowsArg);
const names = namesArg.split(',').map((s) => s.trim());
const margin = (marginArg ? Number(marginArg) : 8) / 100;
if (names.length !== cols * rows) {
  console.error(`expected ${cols * rows} names, got ${names.length}`);
  process.exit(1);
}
const OUT_W = 800;
const OUT_H = 600;
const ASPECT = OUT_W / OUT_H;
const THRESH = 38; // colour distance from background that counts as "dish"

await mkdir(outdir, { recursive: true });
const meta = await sharp(sheet).metadata();
const cw = Math.floor(meta.width / cols);
const ch = Math.floor(meta.height / rows);

function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

const BLEED = 0.12; // read this much past each cell edge so parts crossing a grid line are kept

for (let i = 0; i < names.length; i++) {
  const c = i % cols;
  const r = Math.floor(i / cols);
  // window = cell grown by BLEED on each side, clamped to the sheet
  const wl = Math.max(0, Math.round(c * cw - cw * BLEED));
  const wt = Math.max(0, Math.round(r * ch - ch * BLEED));
  const wr = Math.min(meta.width, Math.round((c + 1) * cw + cw * BLEED));
  const wb = Math.min(meta.height, Math.round((r + 1) * ch + ch * BLEED));
  const win = { left: wl, top: wt, width: wr - wl, height: wb - wt };
  // core cell in window coordinates
  const core = { x0: c * cw - wl, y0: r * ch - wt, x1: (c + 1) * cw - wl, y1: (r + 1) * ch - wt };
  const { data, info } = await sharp(sheet).extract(win).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: n } = info;
  const px = (x, y) => (y * w + x) * n;

  // background = median colour of the core cell's outer 2% border ring
  const ring = Math.max(2, Math.round(Math.min(cw, ch) * 0.02));
  const R = [],
    G = [],
    B = [];
  for (let y = core.y0; y < core.y1; y += 2)
    for (let x = core.x0; x < core.x1; x += 2) {
      if (x < core.x0 + ring || y < core.y0 + ring || x >= core.x1 - ring || y >= core.y1 - ring) {
        const p = px(x, y);
        R.push(data[p]);
        G.push(data[p + 1]);
        B.push(data[p + 2]);
      }
    }
  const bg = { r: median(R), g: median(G), b: median(B) };

  // foreground mask
  const mask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = px(x, y);
      const d = Math.abs(data[p] - bg.r) + Math.abs(data[p + 1] - bg.g) + Math.abs(data[p + 2] - bg.b);
      if (d > THRESH) mask[y * w + x] = 1;
    }
  // connected components (8-connectivity); keep those whose centroid lies in the core cell
  const label = new Int32Array(w * h);
  const stack = new Int32Array(w * h);
  const keep = [false];
  let next = 1;
  for (let s0 = 0; s0 < w * h; s0++) {
    if (!mask[s0] || label[s0]) continue;
    let sp = 0,
      sx = 0,
      sy = 0,
      cnt = 0;
    stack[sp++] = s0;
    label[s0] = next;
    while (sp) {
      const q = stack[--sp];
      const qx = q % w,
        qy = (q - qx) / w;
      sx += qx;
      sy += qy;
      cnt++;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = qx + dx,
            ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nq = ny * w + nx;
          if (mask[nq] && !label[nq]) {
            label[nq] = next;
            stack[sp++] = nq;
          }
        }
    }
    const mx = sx / cnt,
      my = sy / cnt;
    keep[next] = mx >= core.x0 && mx < core.x1 && my >= core.y0 && my < core.y1;
    next++;
  }
  // dropped components grown by HALO px (box dilation) so their faint anti-aliased halo goes too
  const HALO = Math.round(Math.min(cw, ch) * 0.012);
  const drop = new Uint8Array(w * h);
  for (let q = 0; q < w * h; q++) if (label[q] && !keep[label[q]]) drop[q] = 1;
  const tmp = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    // horizontal pass
    let last = -1e9;
    for (let x = 0; x < w; x++) {
      if (drop[y * w + x]) last = x;
      if (x - last <= HALO) tmp[y * w + x] = 1;
    }
    last = 1e9;
    for (let x = w - 1; x >= 0; x--) {
      if (drop[y * w + x]) last = x;
      if (last - x <= HALO) tmp[y * w + x] = 1;
    }
  }
  for (let x = 0; x < w; x++) {
    // vertical pass
    let last = -1e9;
    for (let y = 0; y < h; y++) {
      if (tmp[y * w + x]) last = y;
      if (y - last <= HALO) drop[y * w + x] = 1;
    }
    last = 1e9;
    for (let y = h - 1; y >= 0; y--) {
      if (tmp[y * w + x]) last = y;
      if (last - y <= HALO) drop[y * w + x] = 1;
    }
  }
  // paint everything outside the core cell that is not a kept component, and every dropped region, with bg
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1,
    erased = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const q = y * w + x;
      const inCore = x >= core.x0 && x < core.x1 && y >= core.y0 && y < core.y1;
      const kept = label[q] && keep[label[q]];
      if (kept) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        continue;
      }
      if (drop[q] || !inCore) {
        const p = px(x, y);
        data[p] = bg.r;
        data[p + 1] = bg.g;
        data[p + 2] = bg.b;
        if (label[q]) erased++;
      }
    }
  if (x1 < 0) {
    x0 = core.x0;
    y0 = core.y0;
    x1 = core.x1 - 1;
    y1 = core.y1 - 1;
  }

  const bw = x1 - x0 + 1,
    bh = y1 - y0 + 1;
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  let fw = bw * (1 + 2 * margin),
    fh = bh * (1 + 2 * margin);
  if (fw / fh > ASPECT) fh = fw / ASPECT;
  else fw = fh * ASPECT;
  fw = Math.round(fw);
  fh = Math.round(fh);
  const left = Math.round(cx - fw / 2),
    top = Math.round(cy - fh / 2);

  // pad the window with background so the frame can extend past its edge
  const padL = Math.max(0, -left),
    padT = Math.max(0, -top);
  const padR = Math.max(0, left + fw - w),
    padB = Math.max(0, top + fh - h);
  const padded = await sharp(data, { raw: { width: w, height: h, channels: n } })
    .extend({ top: padT, bottom: padB, left: padL, right: padR, background: bg })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = path.join(outdir, `${names[i]}.webp`);
  await sharp(padded.data, { raw: padded.info })
    .extract({ left: left + padL, top: top + padT, width: fw, height: fh })
    .resize(OUT_W, OUT_H, { kernel: 'lanczos3' })
    .webp({ quality: 80 })
    .toFile(out);
  console.log(`${names[i]}: cell ${c},${r} bbox ${bw}x${bh} frame ${fw}x${fh} erased ${erased}px bg rgb(${bg.r},${bg.g},${bg.b}) -> ${out}`);
}
