// Word times for a reciter without a timing file: his voice is matched, sound by sound,
// with another reciter whose word times for the same verse are known.
const SR = 16000, N = 512, HOP = 400, MEL = 26, CEP = 13; // 25 ms steps
const cos = new Float32Array(N / 2), sin = new Float32Array(N / 2), win = new Float32Array(N), rev = new Uint16Array(N);
for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = -Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) { win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)); let r = 0; for (let b = 0; b < 9; b++) r |= (i >> b & 1) << 8 - b; rev[i] = r; }
const mel = f => 2595 * Math.log10(1 + f / 700), hz = m => 700 * (10 ** (m / 2595) - 1), edge = Array.from({ length: MEL + 2 }, (_, i) => hz(mel(100) + (mel(6800) - mel(100)) * i / (MEL + 1)) * N / SR);
const FB = Array.from({ length: MEL }, (_, m) => { const o = []; for (let k = Math.ceil(edge[m]); k < edge[m + 2]; k++) o.push([k, k < edge[m + 1] ? (k - edge[m]) / (edge[m + 1] - edge[m]) : (edge[m + 2] - k) / (edge[m + 2] - edge[m + 1])]); return o; });
const DCT = Array.from({ length: CEP }, (_, c) => Float32Array.from({ length: MEL }, (_, m) => Math.cos(Math.PI * (c + 1) * (m + .5) / MEL)));
export function voice(x) { // 48 kHz samples → features of the voiced stretch, and its loudness
  const y = new Float32Array(Math.floor(x.length / 3)); for (let i = 0; i < y.length; i++) y[i] = (x[3 * i] + x[3 * i + 1] + x[3 * i + 2]) / 3; for (let i = y.length - 1; i > 0; i--) y[i] -= .95 * y[i - 1];
  const F = Math.max(1, Math.floor((y.length - N) / HOP) + 1), D = CEP * 2, o = new Float32Array(F * D), en = new Float32Array(F), re = new Float32Array(N), im = new Float32Array(N), lm = new Float32Array(MEL);
  for (let f = 0; f < F; f++) {
    let e = 0; for (let i = 0; i < N; i++) { const s = (y[f * HOP + i] || 0) * win[i]; e += s * s; re[rev[i]] = s; im[i] = 0; } en[f] = Math.log(e + 1e-7);
    for (let L = 2; L <= N; L <<= 1) { const h = L >> 1, st = N / L; for (let i = 0; i < N; i += L) for (let j = 0; j < h; j++) { const c = cos[j * st], s = sin[j * st], a = i + j, b = a + h, r = re[b] * c - im[b] * s, q = re[b] * s + im[b] * c; re[b] = re[a] - r; im[b] = im[a] - q; re[a] += r; im[a] += q; } }
    for (let m = 0; m < MEL; m++) { let s = 1e-6; for (const [k, w] of FB[m]) s += w * (re[k] * re[k] + im[k] * im[k]); lm[m] = Math.log(s); }
    for (let c = 0; c < CEP; c++) { let s = 0; for (let m = 0; m < MEL; m++) s += DCT[c][m] * lm[m]; o[f * D + c] = s; }
  }
  const so = [...en].sort((a, b) => a - b), hi = so[Math.floor(F * .9)], lo = so[Math.floor(F * .02)], th = Math.max(hi - 5.6, Math.min(lo + 1.4, hi - 3.6)); let a = 0, b = F - 1; while (a < b && !(en[a] > th && en[Math.min(F - 1, a + 2)] > th)) a++; while (b > a && !(en[b] > th && en[Math.max(0, b - 2)] > th)) b--;
  for (let f = 0; f < F; f++) for (let c = 0; c < CEP; c++) o[f * D + CEP + c] = (o[Math.min(F - 1, f + 2) * D + c] - o[Math.max(0, f - 2) * D + c]) * 1.1;
  const mu = new Float64Array(D), sd = new Float64Array(D); let n = 0; for (let f = a; f <= b; f++) if (en[f] > th) { n++; for (let c = 0; c < D; c++) mu[c] += o[f * D + c]; } for (let c = 0; c < D; c++) mu[c] /= n || 1; for (let f = a; f <= b; f++) if (en[f] > th) for (let c = 0; c < D; c++) sd[c] += (o[f * D + c] - mu[c]) ** 2; for (let c = 0; c < D; c++) sd[c] = Math.sqrt(sd[c] / (n || 1)) || 1;
  for (let f = 0; f < F; f++) for (let c = 0; c < D; c++) o[f * D + c] = en[f] > th ? Math.max(-3, Math.min(3, (o[f * D + c] - mu[c]) / sd[c])) * (c < CEP ? 1 : .7) : 0;
  return { o, en, th, a, b, D };
}
const STEP = HOP / SR, MID = N / 2 / SR;
export function map(A, B) { // A known, B new → seconds in A to seconds in B, with the cost of the match
  const n = A.b - A.a + 1, m = B.b - B.a + 1, D = A.D, qa = Uint8Array.from({ length: n }, (_, i) => A.en[A.a + i] <= A.th), qb = Uint8Array.from({ length: m }, (_, i) => B.en[B.a + i] <= B.th); let P = new Float32Array(m).fill(1e9), C = new Float32Array(m); const S = new Uint8Array(n * m);
  for (let i = 0; i < n; i++) {
    const band = Math.max(200, m * .22), c = i * m / n, j0 = Math.max(0, Math.floor(c - band)), j1 = Math.min(m - 1, Math.ceil(c + band)); C.fill(1e9); const ia = (A.a + i) * D;
    for (let j = j0; j <= j1; j++) {
      let d; if (qa[i] || qb[j]) d = qa[i] && qb[j] ? 0 : 1.15; else { d = 0; const jb = (B.a + j) * D; for (let k = 0; k < D; k++) { const e = A.o[ia + k] - B.o[jb + k]; d += e * e; } d = Math.sqrt(d / D); }
      if (!i && !j) { C[0] = d; continue; }
      const u = P[j] + d + (qa[i] ? -.75 : .12), l = j ? C[j - 1] + d + (qb[j] ? -.75 : .12) : 1e9, g = j ? P[j - 1] + d * 1.5 : 1e9;
      if (g <= u && g <= l) { C[j] = g; S[i * m + j] = 0; } else if (u < l) { C[j] = u; S[i * m + j] = 1; } else { C[j] = l; S[i * m + j] = 2; }
    }
    [P, C] = [C, P];
  }
  const lo = new Int32Array(n), hi = new Int32Array(n).fill(-1); let i = n - 1, j = m - 1; while (true) { if (hi[i] < 0) hi[i] = j; lo[i] = j; if (!i && !j) break; const s = S[i * m + j]; if (s === 0) { i--; j--; } else if (s === 1) i--; else j--; if (i < 0) i = 0; if (j < 0) j = 0; }
  const cost = P[m - 1] / (n + m);
  return { cost, at: t => { const f = Math.max(0, Math.min(n - 1, (t - MID) / STEP - A.a)), k = Math.floor(f); return (B.a + hi[k] + (f - k)) * STEP + MID; }, s: B.a * STEP + MID, e: B.b * STEP + MID };
}
// a new screen starts right after a breath when there is one close by
export function snap(B, t) { let best = t, d = .45; let z = 0; for (let i = B.a; i <= B.b; i++) if (B.en[i] <= B.th) z++; else { if (z >= 5) { const q = i * STEP + MID * .6; if (Math.abs(q - t) < d) { d = Math.abs(q - t); best = q; } } z = 0; } return best; }

const med = a => { a = [...a].sort((x, y) => x - y); const k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
// refs: [{ v: voice(), t: word starts }] → word times, and which of them the matches agree on
export function wordsLike(refs, B) {
  const ms = refs.map(r => { const m = map(r.v, B); return { m, t: r.t.map(m.at) }; }), n = refs[0].t.length, t = [], sure = [];
  for (let i = 0; i < n; i++) { const a = ms.map(x => x.t[i]), q = med(a), ok = a.length > 1 && a.filter(x => Math.abs(x - q) < .4).length >= Math.min(a.length, Math.max(2, Math.ceil(a.length * .6))); sure.push(ok); t.push(snap(B, ok ? q : Math.min(...a))); }
  for (let i = 1; i < n; i++) if (t[i] <= t[i - 1]) t[i] = t[i - 1] + .02; t[0] = ms[0].m.s; sure[0] = true;
  return { t, end: ms[0].m.e, sure };
}
