// Generates public/contours.svg — real topographic contours via marching
// squares over fractal simplex noise, with USGS-style index contours
// (every 5th line heavier). Deterministic seed so the asset is reproducible.
// Run: node scripts/gen-contours.mjs

import { writeFileSync } from "node:fs";

// --- deterministic simplex noise (Stefan Gustavson's algorithm) ---
function makeNoise2D(seed) {
  const grad = [[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
  const p = new Uint8Array(256);
  let s = seed >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const F2 = 0.5 * (Math.sqrt(3) - 1);
  const G2 = (3 - Math.sqrt(3)) / 6;
  return (xin, yin) => {
    const sk = (xin + yin) * F2;
    const i = Math.floor(xin + sk), j = Math.floor(yin + sk);
    const t = (i + j) * G2;
    const x0 = xin - (i - t), y0 = yin - (j - t);
    const [i1, j1] = x0 > y0 ? [1, 0] : [0, 1];
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
    const ii = i & 255, jj = j & 255;
    let n = 0;
    for (const [xx, yy, gi] of [
      [x0, y0, perm[ii + perm[jj]] % 8],
      [x1, y1, perm[ii + i1 + perm[jj + j1]] % 8],
      [x2, y2, perm[ii + 1 + perm[jj + 1]] % 8],
    ]) {
      let tt = 0.5 - xx * xx - yy * yy;
      if (tt >= 0) {
        tt *= tt;
        n += tt * tt * (grad[gi][0] * xx + grad[gi][1] * yy);
      }
    }
    return 70 * n; // ~[-1, 1]
  };
}

// --- fractal elevation field ---
const W = 1600, H = 1000, CELL = 8;
const COLS = W / CELL, ROWS = H / CELL;
const noise = makeNoise2D(20260814);
function elevation(x, y) {
  let v = 0, amp = 1, freq = 1 / 520, sum = 0;
  for (let o = 0; o < 4; o++) {
    v += amp * noise(x * freq, y * freq);
    sum += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return v / sum; // ~[-1, 1]
}
const field = [];
for (let r = 0; r <= ROWS; r++) {
  field[r] = [];
  for (let c = 0; c <= COLS; c++) field[r][c] = elevation(c * CELL, r * CELL);
}

// --- marching squares: segments for one iso level ---
function lerpPt(x1, y1, v1, x2, y2, v2, level) {
  const t = (level - v1) / (v2 - v1);
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}
function segmentsFor(level) {
  const segs = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * CELL, y = r * CELL;
      const tl = field[r][c], tr = field[r][c + 1];
      const bl = field[r + 1][c], br = field[r + 1][c + 1];
      let idx = 0;
      if (tl > level) idx |= 8;
      if (tr > level) idx |= 4;
      if (br > level) idx |= 2;
      if (bl > level) idx |= 1;
      if (idx === 0 || idx === 15) continue;
      const top = () => lerpPt(x, y, tl, x + CELL, y, tr, level);
      const right = () => lerpPt(x + CELL, y, tr, x + CELL, y + CELL, br, level);
      const bottom = () => lerpPt(x, y + CELL, bl, x + CELL, y + CELL, br, level);
      const left = () => lerpPt(x, y, tl, x, y + CELL, bl, level);
      const table = {
        1: [[left(), bottom()]], 2: [[bottom(), right()]], 3: [[left(), right()]],
        4: [[top(), right()]], 5: [[top(), left()], [bottom(), right()]],
        6: [[top(), bottom()]], 7: [[top(), left()]],
        8: [[top(), left()]], 9: [[top(), bottom()]],
        10: [[top(), right()], [left(), bottom()]], 11: [[top(), right()]],
        12: [[left(), right()]], 13: [[bottom(), right()]], 14: [[left(), bottom()]],
      };
      segs.push(...table[idx]);
    }
  }
  return segs;
}

// --- chain segments into polylines, emit smooth SVG paths ---
const key = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
function chain(segs) {
  const byStart = new Map();
  for (const s of segs) {
    for (const [a, b] of [[s[0], s[1]], [s[1], s[0]]]) {
      const k = key(a);
      if (!byStart.has(k)) byStart.set(k, []);
      byStart.get(k).push([a, b]);
    }
  }
  const used = new Set(), lines = [];
  for (const s of segs) {
    const id = key(s[0]) + "|" + key(s[1]);
    if (used.has(id)) continue;
    let line = [s[0], s[1]];
    used.add(id);
    used.add(key(s[1]) + "|" + key(s[0]));
    let extended = true;
    while (extended) {
      extended = false;
      const end = line[line.length - 1];
      for (const [a, b] of byStart.get(key(end)) ?? []) {
        const id2 = key(a) + "|" + key(b);
        if (used.has(id2)) continue;
        used.add(id2);
        used.add(key(b) + "|" + key(a));
        line.push(b);
        extended = true;
        break;
      }
    }
    if (line.length > 6) lines.push(line);
  }
  return lines;
}
function toPath(line) {
  // light smoothing: quadratic midpoint curves through every 2nd sample
  const pts = line.filter((_, i) => i % 2 === 0 || i === line.length - 1);
  if (pts.length < 3) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  return d;
}

const LEVELS = 14;
let paths = "";
for (let l = 0; l < LEVELS; l++) {
  const level = -0.78 + (1.56 * l) / (LEVELS - 1);
  const isIndex = l % 5 === 0; // USGS index contour: every 5th, heavier
  const lines = chain(segmentsFor(level));
  const d = lines.map(toPath).filter(Boolean).join("");
  if (!d) continue;
  paths += `  <path d="${d}" stroke-width="${isIndex ? 2 : 1}" ${isIndex ? "" : 'opacity="0.62" '}/>\n`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke="#8A7A56" stroke-linecap="round" stroke-linejoin="round">\n${paths}</svg>\n`;
writeFileSync(new URL("../public/contours.svg", import.meta.url), svg);
console.log(`contours.svg written (${(svg.length / 1024).toFixed(0)} KB, ${LEVELS} levels)`);
