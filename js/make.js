// Puts recitation, verses and picture together; the same drawing code serves the preview and the saved video.
import * as M from '../lib/mediabunny.min.mjs';
import { state, loadTiming, wordTimes, cards, count, name, cleanRefs, size } from './quran.js';
import { voice, wordsLike } from './align.js';
import { verseLayer, titleLayer } from './text.js';
import { W, H, Renderer, SCENES, fit, measure, mask, fogmap, veil, backing, readyScene } from './scene.js';
const root = new URL('../', import.meta.url), RATE = 48000, FPS = 30, PRE = .8, POST = 1.4;
export const MAXLEN = 150;
const z3 = n => String(n).padStart(3, '0');
const local = globalThis.DEMO || null, packs = {};
const cache = new Map();
// same recordings on a second open host, used only when the first one fails
const SPARE = { afasy: 'Alafasy/mp3', shuraim: 'Shuraym/mp3', sudais: 'Sudais/mp3', basit: 'AbdulBaset/Murattal/mp3', basitm: 'AbdulBaset/Mujawwad/mp3', minshawi: 'Minshawi/Murattal/mp3', minshawim: 'Minshawi/Mujawwad/mp3', shatri: 'Shatri/mp3', rifai: 'Rifai/mp3' };

export async function ayahAudio(rec, c, v) {
  const key = rec.id + z3(c) + z3(v); if (cache.has(key)) return cache.get(key);
  const f = `${z3(c)}${z3(v)}`, urls = [`https://everyayah.com/data/${rec.dir}/${f}.mp3`, SPARE[rec.id] ? `https://verses.quran.com/${SPARE[rec.id]}/${f}.mp3` : `https://www.everyayah.com/data/${rec.dir}/${f}.mp3`];
  const pull = async k => { if (local) { if (!local[`${rec.id}/${f}`]) throw new Error('not in demo'); const [o, n] = local[`${rec.id}/${f}`]; packs[rec.id] ||= fetch(new URL(`audio/${rec.id}.mp3`, root)).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); }); try { return (await packs[rec.id]).slice(o, o + n); } catch (e) { delete packs[rec.id]; throw e; } } const r = await fetch(urls[k % urls.length]); if (r.status === 404 && !(k % 2)) throw Object.assign(new Error('404'), { gone: 1 }); if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); };
  const p = (async () => {
    let err; for (let k = 0; k < 4; k++) try {
      const b = await pull(k); const A = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
      const a = await new A(1, RATE, RATE).decodeAudioData(b); const L = a.getChannelData(0); if (a.numberOfChannels > 1) { const R = a.getChannelData(1); for (let i = 0; i < L.length; i++) L[i] = (L[i] + R[i]) / 2; }
      return L;
    } catch (e) { err = e; if (e.gone) throw new Error(`تسجيل هذه الآية غير متوفر بصوت ${rec.name}. اختر قارئًا آخر.`); await new Promise(r => setTimeout(r, 500 * (k + 1))); }
    throw new Error('تعذّر تحميل التلاوة. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.', { cause: err });
  })(); cache.set(key, p); p.catch(() => cache.delete(key)); return p;
}

const LIGHT = { afasy: 'Alafasy_64kbps', shatri: 'Abu_Bakr_Ash-Shaatree_64kbps', husary: 'Husary_64kbps', rifai: 'Hani_Rifai_64kbps' };
const known = new Map(); // reference voices already measured
async function listen(rec, c, v, x) { // word times for a reciter who has no timing file
  const dur = x.length / RATE, plain = wordTimes(null, c, v, dur); if (size(c, v) < 40) { const B = voice(x), k = (B.b - B.a) / 40 / (plain.end - plain.t[0]), s = B.a / 40; return { t: plain.t.map(t => s + (t - plain.t[0]) * k), end: B.b / 40 + .02, sure: plain.t.map(() => false) }; }
  const cl = await cleanRefs(), m = cl.m[c - 1][v - 1], ids = [...cl.ids.filter((_, k) => m >> k & 1), ...cl.ids.filter((_, k) => !(m >> k & 1))].filter(id => id !== rec.id && (!local || local[`${id}/${z3(c)}${z3(v)}`])).slice(0, 3);
  const refs = (await Promise.all(ids.map(async id => { const key = id + c + ':' + v; if (known.has(key)) return known.get(key); try { const T = await loadTiming(id); if (!T[c - 1][v - 1]) return null; const r = state.lib.reciters.find(q => q.id === id), y = await ayahAudio(LIGHT[id] ? { id, dir: LIGHT[id], name: r.name } : r, c, v), o = { v: voice(y), t: wordTimes(T, c, v, y.length / RATE).t }; known.set(key, o); return o; } catch { return null; } }))).filter(Boolean);
  if (!refs.length) throw new Error('تعذّر تجهيز توقيت الآيات. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
  return wordsLike(refs, voice(x));
}
// sound track + verse screens for c:a-b
export async function recite(rec, c, a, b, tick = () => { }) {
  const [T, ...P] = await Promise.all([rec.t ? loadTiming(rec.id) : null, ...Array.from({ length: b - a + 1 }, (_, i) => ayahAudio(rec, c, a + i).then(x => (tick(), x)))]);
  const TM = []; for (let i = 0; i < P.length; i++) TM.push(rec.t ? wordTimes(T, c, a + i, P[i].length / RATE) : await listen(rec, c, a + i, P[i]));
  let n = Math.round(PRE * RATE), segs = []; const at = [];
  P.forEach((x, i) => {
    const tm = TM[i]; let s0 = 0; if (!i) s0 = Math.max(0, Math.floor((tm.t[0] - .12) * RATE));
    const base = (n - s0) / RATE; at.push([x, s0, n]); for (const k of cards(c, a + i, tm)) segs.push({ ...k, t: base + k.t }); n += x.length - s0;
    if (i === P.length - 1) { const e = Math.min(x.length, Math.ceil((tm.end + .7) * RATE)); n -= x.length - e; at[i].push(e); }
  });
  const dur = Math.ceil((n / RATE + POST) * FPS) / FPS, pcm = new Float32Array(Math.round(dur * RATE)); for (const [x, s, o, e] of at) pcm.set(x.subarray(s, e ?? x.length), o);
  // level only: one gain for the whole recitation, never squeezed
  let peak = 0, q = []; for (let i = 0; i + 4800 <= pcm.length; i += 4800) { let e = 0; for (let j = i; j < i + 4800; j++) { const y = pcm[j]; e += y * y; if (Math.abs(y) > peak) peak = Math.abs(y); } q.push(e / 4800); }
  const m = q.filter(x => x > 1e-5), lev = Math.sqrt(m.filter(x => x > (m.reduce((s, y) => s + y, 0) / m.length) * .1).reduce((s, y, _, A) => s + y / A.length, 0)), g = Math.min(.135 / (lev || 1), .93 / (peak || 1));
  const fade = Math.round(.5 * RATE), end = n; for (let i = 0; i < pcm.length; i++) pcm[i] *= g * (i > end - fade ? Math.max(0, (end - i) / fade) : 1);
  segs.forEach((s, i) => { s.t0 = i ? s.t - .12 : 0; s.t1 = i + 1 < segs.length ? segs[i + 1].t - .12 : dur - .75; });
  return { rec, c, a, b, segs, pcm, dur };
}

// ---- backgrounds ----
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export class Ready { constructor(s) { this.s = s; this.seed = Math.random() * 40; this.flip = !s.fix && Math.random() < .5; } async init() { this.img ||= await readyScene(this.s); if (this.s.kind === 6) this.m ||= mask(this.s.m); if (this.s.kind === 3) this.m ||= fogmap(this.img); this.look = { cy: this.s.cy || 800, shade: this.s.st }; }
  at(t, dur) { return { a: this.img, kind: this.s.kind, mv: this.s.mv, m: this.m, t, seed: this.seed, flip: this.flip, za: [540, 1000, 1 + .055 * t / dur, 0] }; } }
export class Photos {
  constructor(files) { this.files = files; }
  async init() {
    if (this.im) return; this.im = [];
    for (const f of this.files) { const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight; this.im.push({ c: fit(i, w, h), wide: w / h > .86 }); } catch { throw new Error('تعذّر فتح الصورة: ' + f.name); } finally { URL.revokeObjectURL(u); } }
    const m = this.im.map(x => measure(x.c, x.wide)), any = this.im.some(x => x.wide), all = this.im.every(x => x.wide);
    this.look = { cy: any ? 560 : (m.length === 1 ? m[0].cy : 820), shade: Math.max(...m.map(x => x.shade)) + (any && !all ? .15 : 0) };
  }
  plan(p) { // change the picture where a new verse screen begins
    const n = Math.min(this.im.length, Math.max(1, Math.floor(p.dur / 3))), st = p.segs.map(s => s.t0); this.cut = [0]; for (let i = 1; i < n; i++) { const w = p.dur * i / n; let b = w; for (const s of st) if (Math.abs(s - w) < Math.abs(b - w) || (b === w && Math.abs(s - w) < p.dur / n * .45)) b = s; if (b - this.cut[i - 1] < 2) b = Math.max(w, this.cut[i - 1] + 2); this.cut.push(b); } this.cut.push(p.dur);
  }
  z(i, t) { const a = this.cut[i], b = this.cut[i + 1], u = (t - a + .6) / (b - a + 1.2), k = Math.min(.1, .035 + .0055 * (b - a)), up = i % 2 === 0, x = this.im[i].wide ? 540 : [540, 420, 660][i % 3], y = this.im[i].wide ? 1180 : [900, 1150, 760][i % 3]; return [x, y, 1 + k * (up ? u : 1 - u) + .002, 0]; }
  at(t) { let i = 0; while (i + 2 < this.cut.length && t >= this.cut[i + 1]) i++; const o = { a: this.im[i].c, za: this.z(i, t), t, kind: 0 }; const X = .9; if (i + 2 < this.cut.length && t > this.cut[i + 1] - X / 2) { o.b = this.im[i + 1].c; o.zb = this.z(i + 1, t); o.mix = ease((t - this.cut[i + 1] + X / 2) / X); } else if (i && t < this.cut[i] + X / 2) { o.b = this.im[i - 1].c; o.zb = this.z(i - 1, t); o.mix = 1 - ease((t - this.cut[i] + X / 2) / X); } return o; }
}
export class Clip { // the visitor's own video, its sound is dropped
  constructor(file) { this.file = file; }
  async init() {
    if (this.v) return; const v = this.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.loop = true; v.preload = 'auto'; v.src = URL.createObjectURL(this.file);
    await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error('تعذّر فتح الفيديو، جرّب مقطعًا آخر')); setTimeout(() => j(new Error('لم يُفتح الفيديو، جرّب مقطعًا آخر')), 20000); v.load(); });
    this.wide = v.videoWidth / v.videoHeight > .86; this.len = v.duration; if (!(this.len > 1)) throw new Error('الفيديو قصير جدًا'); this.cv = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
    const L = []; for (const k of [.1, .5, .85]) { await this.seek(this.len * k); L.push(measure(fit(v, v.videoWidth, v.videoHeight, this.cv[0]), this.wide)); } this.look = { cy: this.wide ? 560 : L[1].cy, shade: Math.max(...L.map(x => x.shade)) }; await this.seek(0);
  }
  seek(t) { const v = this.v; return new Promise(r => { const f = () => { clearTimeout(k); v.onseeked = null; r(); }, k = setTimeout(f, 2500); v.onseeked = f; v.currentTime = Math.min(t, this.len - .04); }); }
  time(t, dur) { const L = this.len, s = Math.min(1.35, Math.max(1, dur / L)); this.s = s; const l = L * s; if (l >= dur) return [t / s]; const X = Math.min(1, l / 3), cy = l - X, k = Math.floor(t / cy), a = t - k * cy; return a < X && k ? [a / s, (a + cy) / s, 1 - ease(a / X)] : [a / s]; }
  live() { fit(this.v, this.v.videoWidth, this.v.videoHeight, this.cv[0]); return { a: this.cv[0], live: 1, kind: 0, t: 0 }; }
  async open(dur, n) { // exact frames for the saved video
    this.input = new M.Input({ source: new M.BlobSource(this.file), formats: M.ALL_FORMATS }); const tr = await this.input.getPrimaryVideoTrack(); this.first = 0;
    if (!tr || !(await tr.canDecode())) { this.input = null; return; } this.first = await tr.getFirstTimestamp();
    const T = Array.from({ length: n }, (_, i) => this.time(i / FPS, dur)), clamp = x => Math.min(this.first + Math.max(0, x), this.first + this.len - .02); const mk = L => new M.CanvasSink(tr, { poolSize: 2 }).canvasesAtTimestamps(L);
    this.T = T; this.i0 = mk(T.map(x => clamp(x[0]))); const o = T.filter(x => x.length > 1).map(x => clamp(x[1])); this.i1 = o.length ? mk(o) : null;
  }
  async frame(i, t, dur) {
    if (!this.input) { const q = this.time(t, dur); await this.seek(q[0]); return this.live(); }
    const q = this.T[i], r = (await this.i0.next()).value; if (r) fit(r.canvas, r.canvas.width, r.canvas.height, this.cv[0]); const o = { a: this.cv[0], live: 1, kind: 0, t };
    if (q.length > 1) { const s = (await this.i1.next()).value; if (s) { fit(s.canvas, s.canvas.width, s.canvas.height, this.cv[1]); o.b = this.cv[1]; o.mix = q[2]; } } return o;
  }
  async close() { await this.i0?.return?.(); await this.i1?.return?.(); this.input?.dispose?.(); this.input = this.i0 = this.i1 = null; }
}

export class Reel extends Clip { // a filmed scene of ours, fetched only when it is chosen; falls back to nothing if it cannot load
  constructor(s) { super(null); this.s = s; }
  async init() { if (this.v) return; if (!this.file) { const r = await fetch(new URL(`clips/${this.s.id}.mp4`, root)); if (!r.ok) throw new Error('تعذّر تحميل المنظر. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.'); this.file = await r.blob(); } await super.init(); this.look = { cy: this.s.cy || 800, shade: this.s.st }; }
  time(t) { return [t % this.len]; } // these files already loop without a seam
}

// ---- drawing ----
let R = null;
export class Movie {
  constructor(p, bg) { this.p = p; this.bg = bg; }
  async init() {
    await this.bg.init(); this.bg.plan?.(this.p); const L = this.look = { ...this.bg.look }; R ||= new Renderer(); this.rev = document.createElement('canvas'); this.rev.width = W; this.rev.height = H;
    this.title = titleLayer(name(this.p.c), this.p.rec.name, L.shade); this.lay = this.p.segs.map(s => verseLayer(s.words, L.cy, L.shade)); L.cy = this.lay.reduce((s, l) => s + (l.top + l.bottom) / 2, 0) / this.lay.length; this.dark = Math.min(.66, Math.max(.22, .2 + (L.shade - 1) * .8)); this.veils = this.lay.map(veil); this.tv = veil(this.title); return this;
  }
  paint(x, t, b) {
    const { p, look } = this, D = p.dur; x.globalAlpha = 1; x.drawImage(R.draw({ ...b, cy: look.cy, shade: look.shade }), 0, 0, W, H);
    // the very first frame is already complete: phones use it as the cover
    const al = Math.min(1, Math.max(0, (D - .5 - t) / .5)), now = p.segs.findIndex(s => t >= s.t0 && t < s.t1), u = now > 0 ? Math.min(1, (t - p.segs[now].t0) / .6) : 1, out = now === p.segs.length - 1 ? Math.min(1, (p.segs[now].t1 - t) / .24) : 1, v = ease(u);
    const parts = [[this.tv, al * .5]]; if (now >= 0) { parts.push([this.veils[now], v * out]); if (v < 1) parts.push([this.veils[now - 1], 1 - v]); } const B = i => this.lay[Math.max(0, i)].bottom, low = now < 0 ? B(this.lay.length - 1) : v < 1 ? B(now - 1) + (B(now) - B(now - 1)) * v : B(now); backing(x, x.canvas, parts, this.dark, low, al);
    if (al > 0) { x.globalAlpha = al; x.drawImage(this.title.c, 0, 0); }
    if (now < 0) return this.end(x, t); const L = this.lay[now]; x.globalAlpha = out; if (u >= 1) { x.drawImage(L.c, 0, 0); return this.end(x, t); }
    // the new screen replaces the old one from right to left, so there is always a verse to read
    const O = this.lay[now - 1], x0 = Math.min(L.x0, O.x0), x1 = Math.max(L.x1, O.x1), e = x1 + 60 - u * (x1 - x0 + 420), r = this.rev.getContext('2d');
    for (const [l, on] of [[O, 0], [L, 1]]) { r.globalCompositeOperation = 'copy'; r.drawImage(l.c, 0, 0); r.globalCompositeOperation = 'destination-in'; const g = r.createLinearGradient(e, 0, e + 300, 0); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(0,0,0,${on ? ease(k / 4 - 1) : 1 - ease(k / 4)})`); r.fillStyle = g; r.fillRect(0, 0, W, H); x.drawImage(this.rev, 0, 0); }
    this.end(x, t);
  }
  end(x, t) {
    const D = this.p.dur;
    const f = Math.min(1, Math.max(0, (D - t) / .6)); if (f < 1) { x.globalAlpha = 1 - f; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
  }
  live(x, t) { this.paint(x, t, this.bg.live ? this.bg.live(t) : this.bg.at(t, this.p.dur)); }
}

export async function save(mv, tick, stop = () => false) {
  const { p, bg } = mv, n = Math.round(p.dur * FPS); let w = W, h = H, bit = 9e6; const VC = globalThis.TEST_CODEC || 'avc';
  if (!('VideoEncoder' in globalThis)) throw new Error('هذا المتصفح قديم ولا يستطيع إنشاء الفيديو. حدّث جهازك أو افتح الموقع في كروم.');
  if (!(await M.canEncodeVideo(VC, { width: w, height: h, bitrate: bit }))) { w = 720; h = 1280; bit = 5e6; if (!(await M.canEncodeVideo(VC, { width: w, height: h, bitrate: bit }))) throw new Error('هذا المتصفح لا يستطيع إنشاء الفيديو. افتح الموقع في نسخة حديثة من سفاري أو كروم.'); }
  if (!(await M.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: RATE, bitrate: 192000 }))) (await import('../lib/mediabunny-aac-encoder.min.mjs')).registerAacEncoder();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high'; x.setTransform(w / W, 0, 0, h / H, 0, 0);
  const out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() }), vs = new M.CanvasSource(cv, { codec: VC, bitrate: bit, keyFrameInterval: 2 }), as = new M.AudioBufferSource({ codec: 'aac', bitrate: 192000 });
  out.addVideoTrack(vs, { frameRate: FPS }); out.addAudioTrack(as); await out.start(); await bg.open?.(p.dur, n);
  const chunk = RATE; let ap = 0; const feed = async to => { while (ap < p.pcm.length && ap / RATE < to) { const e = Math.min(p.pcm.length, ap + chunk), b = new AudioBuffer({ length: e - ap, numberOfChannels: 2, sampleRate: RATE }); for (const k of [0, 1]) b.copyToChannel(p.pcm.subarray(ap, e), k); await as.add(b); ap = e; } };
  try {
    for (let i = 0; i < n; i++) {
      if (stop()) { await out.cancel(); return null; }
      const t = i / FPS; await feed(t + 1); mv.paint(x, t, bg.frame ? await bg.frame(i, t, p.dur) : bg.at(t, p.dur)); await vs.add(t, 1 / FPS); if (i % 6 === 0) { tick(i / n); await new Promise(r => setTimeout(r)); }
    }
    await feed(1e9); await out.finalize();
  } finally { await bg.close?.(); }
  tick(1); return new Blob([out.target.buffer], { type: 'video/mp4' });
}
