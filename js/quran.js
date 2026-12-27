// Quran text, topics, reciters and word timings. The verse text is only ever read from data/quran.json.
export const state = { Q: null, names: null, lib: null, timing: {} };
const root = new URL('../', import.meta.url);
const getJSON = async p => { for (let k = 0; ; k++) try { const r = await fetch(new URL(p, root)); if (!r.ok) throw new Error('data ' + p); return await r.json(); } catch (e) { if (k > 2) throw e; await new Promise(r => setTimeout(r, 600 * (k + 1))); } };

export async function loadQuran() {
  state.timing = {}; const [q, lib] = await Promise.all([getJSON('data/quran.json'), getJSON('data/lib.json')]);
  const n = q.text.reduce((s, a) => s + a.length, 0);
  if (q.text.length !== 114 || n !== 6236) throw new Error('نص المصحف ناقص');
  state.Q = q.text; state.names = q.names; state.lib = lib;
}
export async function loadTiming(id) { return state.timing[id] ??= await getJSON(`data/t_${id}.json`); }

const AR = '٠١٢٣٤٥٦٧٨٩';
export const num = n => String(n).replace(/\d/g, d => AR[d]);
export const ayah = (c, v) => state.Q[c - 1][v - 1];
export const count = c => state.Q[c - 1].length;
export const name = c => state.names[c - 1];
// words as shown (sign of prostration stays with the word before it)
export function words(c, v) {
  const o = [];
  for (const w of ayah(c, v).replace(/۞\s?/g, '').split(' ')) if (w === '۩' && o.length) o[o.length - 1] += ' ۩'; else if (w) o.push(w);
  return o;
}
const letters = w => (w.match(/[\u0621-\u064a\u0671\u06cc]/g) || []).length;

// plain spelling for searching only, never for display
export function fold(t) {
  return t.replace(/و\u0670/g, 'ا').replace(/\u06e7/g, 'ي').replace(/\u0670/g, 'ا').replace(/ٱ/g, 'ا').replace(/ی|ى/g, 'ي').replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^\u0621-\u064a ]/g, '').replace(/ـ/g, '').replace(/ا|ء/g, '').replace(/لل/g, 'ل').replace(/(^| )ي (?=[^ ])/g, '$1ي');
}
let index = null;
export function search(q) {
  const w = fold(q).trim(); if (w.length < 2) return [];
  index ??= state.Q.flatMap((s, c) => s.map((t, v) => [c + 1, v + 1, ' ' + fold(t.replace(/[۞۩]/g, '')).replace(/ +/g, ' ') + ' ']));
  let hit = index.filter(x => x[2].includes(w)); if (!hit.length) { const k = w.split(/ +/).filter(x => x.length > 1); if (k.length > 1) hit = index.filter(x => k.every(y => x[2].includes(y))); }
  return hit.sort((a, b) => b[2].includes(' ' + w + ' ') - a[2].includes(' ' + w + ' ') || a[0] - b[0] || a[1] - b[1]).slice(0, 100).map(x => [x[0], x[1]]);
}

// word start times (seconds) of one verse for one reciter, gaps filled between neighbours
export function wordTimes(T, c, v, dur) {
  const n = words(c, v).length, raw = T?.[c - 1]?.[v - 1];
  const ws = words(c, v).map(letters), sum = ws.reduce((a, b) => a + b + 1, 0);
  if (!raw || raw.length !== n + 1) { let p = 0; const l = dur * .06, u = dur * .9; const t = ws.map(x => { const r = l + p / sum * u; p += x + 1; return r; }); return { t, end: dur * .97 }; }
  let p = 0; const t = raw.slice(0, n).map(x => x < 0 ? null : (p += x) / 100); const end = (p + raw[n]) / 100;
  if (t[0] == null) t[0] = Math.max(0, (t.find(x => x != null) ?? .1) - .1);
  for (let i = 1; i < n; i++) if (t[i] == null) { let j = i; while (j < n && t[j] == null) j++; const b = j < n ? t[j] : end, a = t[i - 1]; for (let k = i; k < j; k++) t[k] = a + (b - a) * (k - i + 1) / (j - i + 1); }
  return { t, end: Math.min(dur, end) };
}

// words that must not be left hanging at the end of a line or a screen (no, except, god, not, in, from ...)
const HANG = new Set('له لهم لكم الا اله ما لم لن من في ان ولا فلا وما فما ومن فمن الي علي عن انما او ثم يا بل لو غير الذي الذين التي كل بين قل وقل فقل قال وقال قالوا وقالوا'.split(' '));
export const bare = w => w.replace(/\u0670/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/[یى]/g, 'ي').replace(/[^\u0621-\u063a\u0641-\u064a]/g, '');
export const hangs = w => /[\u06d6-\u06db]/.test(w) ? 0 : (HANG.has(bare(w)) ? (/^(لا|الا|اله|ولا|فلا|ما|وما|لم|لن)$/.test(bare(w)) ? 2 : 1) : 0);

// split one verse into screens: at pause marks and breathing gaps, never too long, never too quick
export function cards(c, v, tm) {
  const w = words(c, v), n = w.length, L = w.map(x => letters(x) + 1), best = [[0, 0]];
  const stop = k => k >= 0 && /[\u06d6-\u06d8\u06da]/.test(w[k]);
  const P = [0]; L.forEach((x, i) => P.push(P[i] + x));
  for (let j = 1; j <= n; j++) {
    best[j] = [Infinity, 0];
    for (let i = 0; i < j; i++) {
      const len = P[j] - P[i], t1 = j < n ? tm.t[j] : tm.end + .5, du = t1 - tm.t[i];
      let k = 12 + (Math.max(0, len - 48) / 6) ** 2 + (i || j < n ? (Math.max(0, 14 - len) / 3) ** 2 : 0) + (Math.max(0, 2.3 - du) * 4) ** 2 + (Math.max(0, du - 11) * .9) ** 2;
      if (len > 72) k += 500 + len;
      if (j < n) k += [0, 40, 4000][hangs(w[j - 1])] + (!stop(j - 1) && (stop(j - 2) || stop(j - 3)) ? 60 : 0) + (/[\u06d6-\u06d8\u06da]/.test(w[j - 1]) ? -1 : /^و/.test(bare(w[j])) ? 48 : 62) + (tm.sure && !tm.sure[j] ? 160 : 0) + (/\u06d9/.test(w[j - 1]) ? 60 : 0);
      k += best[i][0]; if (k < best[j][0]) best[j] = [k, i];
    }
  }
  const cut = []; for (let j = n; j; j = best[j][1]) cut.unshift([best[j][1], j]);
  return cut.map(([i, j]) => ({ c, v, i, j, words: w.slice(i, j).concat(j === n ? ['\u06dd' + num(v)] : []), t: tm.t[i] }));
}

export async function cleanRefs() { return state.clean ??= await getJSON('data/clean.json'); }
export const size = (c, v) => letters(ayah(c, v));
