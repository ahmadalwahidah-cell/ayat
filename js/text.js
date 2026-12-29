// Verse lettering: shaped by HarfBuzz and drawn as outlines, so it looks exactly the same on every phone.
import { hb } from './hb.js?v=23';
import { hangs } from './quran.js?v=23';
const root = new URL('../', import.meta.url);
const F = {};
export async function loadFonts() {
  await Promise.all([['q', 'AmiriQuran.ttf'], ['b', 'Amiri-Bold.ttf'], ['r', 'Amiri-Regular.ttf']].map(async ([k, f]) => {
    const buf = await (await fetch(new URL('fonts/' + f, root))).arrayBuffer();
    const face = new hb.Face(new hb.Blob(buf)), font = new hb.Font(face);
    F[k] = { font, upem: face.upem, path: new Map(), run: new Map() };
  }));
}
function one(k, text, dir) {
  const f = F[k], b = new hb.Buffer(); b.addText(text); b.setDirection(dir); b.setScript('Arab'); b.setLanguage('ar'); hb.shape(f.font, b);
  const I = b.getGlyphInfos(), P = b.getGlyphPositions(); let x = 0; const g = [];
  I.forEach((q, i) => { if (q.codepoint === 0) throw new Error('حرف ناقص في الخط'); g.push([q.codepoint, x + P[i].xOffset, P[i].yOffset]); x += P[i].xAdvance; }); return { g, x };
}
function shape(k, text) { // the verse number is set left to right inside its rosette, and stands at the left end of the line
  const f = F[k]; if (f.run.has(text)) return f.run.get(text);
  const m = text.match(/^(.*?)\s*(\u06dd[٠-٩]+)$/), sp = m && m[1] ? one(k, ' ', hb.Direction.RTL).x : 0, n = m ? one(k, m[2], hb.Direction.LTR) : { g: [], x: 0 }, w = !m || m[1] ? one(k, m ? m[1] : text, hb.Direction.RTL) : { g: [], x: 0 };
  const r = { g: [...n.g, ...w.g.map(([i, x, y]) => [i, x + n.x + sp, y])], w: (n.x + sp + w.x) / f.upem }; f.run.set(text, r); return r;
}
export const width = (k, text, size) => shape(k, text).w * size;
function draw(ctx, k, text, size, xc, y, bold = 0) {
  const f = F[k], r = shape(k, text), s = size / f.upem;
  ctx.save(); ctx.translate(xc - r.w * size / 2, y); ctx.scale(s, -s); ctx.lineWidth = bold / s; ctx.lineJoin = 'round';
  for (const [id, x, yo] of r.g) {
    let p = f.path.get(id); if (!p) f.path.set(id, p = new Path2D(f.font.glyphToPath(id)));
    ctx.translate(x, yo); ctx.fill(p); if (bold) ctx.stroke(p); ctx.translate(-x, -yo);
  }
  ctx.restore();
}
// balanced lines, at most maxw wide
function wrap(tk, size, maxw) {
  const n = tk.length, W = (i, j) => width('q', tk.slice(i, j).join(' '), size);
  for (let k = 1; k < 6; k++) {
    const B = Array.from({ length: k + 1 }, () => Array(n + 1).fill(null)); B[0][0] = [0, []];
    for (let l = 1; l <= k; l++) for (let j = l; j <= n; j++) for (let i = l - 1; i < j; i++) if (B[l - 1][i]) {
      const w = W(i, j); if (w <= maxw) { const c = B[l - 1][i][0] + (maxw - w) ** 2 + (j < n ? [0, .05, .5][hangs(tk[j - 1])] * maxw * maxw - (/[\u06d6-\u06d8\u06da]/.test(tk[j - 1]) ? .12 * maxw * maxw : 0) : 0); if (!B[l][j] || c < B[l][j][0]) B[l][j] = [c, [...B[l - 1][i][1], tk.slice(i, j).join(' ')]]; }
    }
    if (B[k][n]) return B[k][n][1];
  }
  return null;
}
// first and last inked row of these lines, marks included
const tiny = document.createElement('canvas'); tiny.width = 270; tiny.height = 640;
function ink(lines) {
  const q = tiny.getContext('2d', { willReadFrequently: true }); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 270, 640); q.setTransform(.25, 0, 0, .25, 0, 80); q.fillStyle = '#000'; lines.forEach(l => draw(q, l.f, l.t, l.s, 540, l.y));
  const d = q.getImageData(0, 0, 270, 640).data; let a = -1, b = 0; for (let y = 0; y < 640; y++) for (let x = 3; x < 1080; x += 4) if (d[y * 1080 + x] > 20) { if (a < 0) a = y; b = y; break; } return [(a - 80) * 4, (b - 79) * 4];
}
export const TOP = 506, BOTTOM = 1390; // verses stay between the title and the phone apps' buttons
function layer(lines, strong) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
  const paint = () => lines.forEach(l => draw(x, l.f, l.t, l.s, 540, l.y, l.f === 'q' ? .9 + l.s * .009 : .7));
  x.fillStyle = x.shadowColor = `rgba(3,8,18,${Math.min(1, .62 * strong)})`;
  // soft shade first, letters after
  const s = document.createElement('canvas'); s.width = 270; s.height = 480; const q = s.getContext('2d'); q.scale(.25, .25); q.fillStyle = '#030812'; lines.forEach(l => draw(q, l.f, l.t, l.s, 540, l.y));
  const m = document.createElement('canvas'); m.width = 270; m.height = 480; const z = m.getContext('2d');
  for (const [r, a] of [[4, .7], [2, .9]]) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx, dy); if (d <= r) { z.globalAlpha = a * .085 * (1 - d / (r + 1)); z.drawImage(s, dx, dy); } }
  x.globalAlpha = Math.min(1, .8 * strong); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, 1080, 1920); x.globalAlpha = 1;
  x.fillStyle = x.strokeStyle = '#fffcf3'; paint();
  const w = Math.max(...lines.map(l => width(l.f, l.t, l.s))); return { c, x0: 540 - w / 2, x1: 540 + w / 2, top: 326, bottom: 454 };
}
export function verseLayer(tokens, cy, strong) {
  for (const [ln, big, small] of [[1, 94, 80], [2, 92, 72], [3, 82, 64], [4, 70, 56], [5, 60, 46]])
    for (let s = big; s >= small; s -= 2) {
      const ls = wrap(tokens, s, 716);
      if (ls && ls.length <= ln) { const lh = s * 2.06, y0 = cy - (ls.length - 1) * lh / 2 + s * .32; const L = ls.map((t, i) => ({ f: 'q', t, s, y: y0 + i * lh })), [a, b] = ink(L), d = a < TOP ? TOP - a : b > BOTTOM ? Math.max(TOP - a, BOTTOM - b) : 0; L.forEach(l => l.y += d); return Object.assign(layer(L, strong), { top: a + d, bottom: b + d }); }
    }
  throw new Error('النص أطول من أن تتسع له شاشة واحدة');
}
export const titleLayer = (surah, reciter, strong) => layer([{ f: 'b', t: 'سورة ' + surah, s: 50, y: 376 }, ...(reciter ? [{ f: 'r', t: 'القارئ ' + reciter, s: 36, y: 434 }] : [])], strong);
