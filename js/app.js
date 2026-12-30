import { state, loadQuran, search, ayah, count, name, num } from './quran.js?v=26';
import { loadFonts } from './text.js?v=26';
import { SCENES, LIKE, GROUPS } from './scene.js?v=26';
import { recite, photo, Movie, Ready, Photos, Clip, Reel, save, range, MAXLEN } from './make.js?v=26';
const $ = i => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }, pick = a => a[Math.floor(Math.random() * a.length)];
const UA = navigator.userAgent, ios = /iPhone|iPad|iPod/i.test(UA), droid = /Android/i.test(UA), inside = /Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter/i.test(UA); // inside: opened within another app
// anonymous totals, sent to this site itself: how many opened, made and saved. No name, picture or visitor id, and nothing waits for it.
// VISITS: one visit in every so many is sent, and stands for all of them. 0 turns all counting off
const VISITS = globalThis.VISITS ?? 4, from = (r => /instagram/i.test(r) ? 'instagram' : /tiktok|musical_ly|bytedance/i.test(r) ? 'tiktok' : /FBAN|FBAV|facebook/i.test(r) ? 'facebook' : /snapchat/i.test(r) ? 'snapchat' : /whatsapp/i.test(r) ? 'whatsapp' : /twitter|\/\/t\.co\b|\/\/x\.com/i.test(r) ? 'x' : 'other')(UA + ' ' + document.referrer);
const post = (e, q) => fetch('https://ayat-aw.pages.dev/api/c', { method: 'POST', body: JSON.stringify({ e, from, device: ios ? 'iphone' : droid ? 'android' : 'computer', ...q }), keepalive: true, credentials: 'omit' });
const tally = (e, q = {}) => { try { if (!VISITS || !/^(ayat-aw\.pages\.dev|ahmadalwahidah-cell\.github\.io)$/.test(location.hostname) || /[?&](test|check)\b/.test(location.search)) return; post(e, q).catch(() => { }); } catch { } };
const timed = {}; if (/[?&]check\b/.test(location.search)) { // ?check: shows on the phone itself whether counting gets through
  const box = el('p', { id: 'check' }); box.style.cssText = 'grid-column:1/-1;background:var(--ink);color:var(--bg);border-radius:18px;padding:18px;font-size:19px;line-height:1.8;white-space:pre-line'; document.querySelector('.wrap').prepend(box);
  const show = t => { box.textContent = `فحص العدّاد\nالنتيجة: ${t}\nالعنوان: ${location.hostname === 'ayat-aw.pages.dev' ? 'الأساسي' : location.hostname}\nالنسخة: ٢٦\nالجهاز: ${ios ? 'آيفون' : droid ? 'أندرويد' : 'كمبيوتر'}، ${from}`; };
  let r0 = 'جارٍ الفحص'; const sec = x => (x / 1000).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + ' ثانية', all = t => { r0 = t || r0; show(r0); if (timed.made) box.textContent += `\nطول المقطع: ${sec(timed.dur * 1000)}\nزمن تجهيز المعاينة: ${sec(timed.ready)}\nزمن الإنشاء: ${sec(timed.made)}\nالألوان: ${range.full ? 'كاملة' : 'عادية'}، ${range.how}`; }; timed.show = () => all();
  all(); post('check', {}).then(r => all(r.status === 204 ? 'يعمل' : 'لا يعمل، الرمز ' + r.status), e => all('محجوب، ' + e.message));
}
let counted = null; const saved = b => { if (counted !== b) { counted = b; tally('saved'); } };
const how = () => { const t = ios ? 'اضغط «احفظ الفيديو»، ثم اختر من القائمة: حفظ الفيديو' : droid && !inside ? 'اضغط «احفظ الفيديو»، وستجده في التنزيلات أو معرض الصور' : ''; say(t); $('msg').className = t ? 'key' : ''; };
const S = { c: 0, a: 0, b: 0, rec: 'shuraim', bg: 'scene', scene: 'stream', files: [], video: null, how: 'topic', topic: '' };
const demo = globalThis.DEMO && new Set(Object.keys(globalThis.DEMO).map(k => k.split('/')[1])), has = (c, a, b) => { if (!demo) return true; for (let v = a; v <= b; v++) if (!demo.has(String(c).padStart(3, '0') + String(v).padStart(3, '0'))) return false; return true; };
const TOP = [['فرج وتيسير', 'فرج|يسر|تيسير|كرب|هم'], ['صبر', 'صبر'], ['طمأنينة', 'طمأنينة|سكينة|راحة|مطمئنة'], ['رزق', 'رزق'], ['جنة', 'جنة'], ['مغفرة وتوبة', 'مغفرة|توبة|استغفار'], ['دعاء', 'دعاء'], ['تحصين', 'تحصين|حفظ|معوذات'], ['الوالدان', 'الوالدين|أم|أب'], ['عزاء ومواساة', 'عزاء|ميت|موت'], ['شفاء', 'شفاء|مرض'], ['أبناء وأسرة', 'أبناء|ذرية|أسرة|زوج'], ['شكر ونعمة', 'شكر|نعمة|نعم'], ['ذكر وتسبيح', 'ذكر|تسبيح'], ['صدقة ويتيم', 'صدقة|يتيم|إطعام'], ['ليل وفجر', 'ليل|الليل|فجر|صباح|مساء'], ['عظمة الله', 'عظمة|توحيد|خلق|نور'], ['يوم القيامة', 'القيامة|حساب|آخرة']];
const reels = {};
let mv = null, src = null, snd = null, sndURL = null, raf = 0, job = 0, busy = false, clip = null, pics = null, blobURL = null, last = null;
const say = (t, bad) => { $('msg').className = ''; $('msg').textContent = t || ''; $('msg').style.color = bad ? 'var(--no)' : ''; };
const show = k => { $('none').hidden = k !== 'none'; $('cv').hidden = $('play').hidden = k !== 'live'; $('done').hidden = k !== 'done'; $('edit').hidden = k !== 'done'; $('luck').hidden = k === 'done'; $('sh').textContent = k === 'done' ? 'مقطعك جاهز' : 'المعاينة'; $('tip').textContent = k === 'done' ? 'شاهده واستمع إليه كاملًا، ثم احفظه إن أعجبك، أو اضغط «غيّر».' : k === 'live' ? 'اضغط زر التشغيل لتشاهده وتسمعه قبل إنشائه.' : ''; if (k !== 'done') { $('done').pause(); $('done').removeAttribute('src'); $('done').load(); } };
const wait = (t, p) => { $('wait').hidden = t == null; if (t != null) $('wt').textContent = t; $('wb').style.width = (p || 0) * 100 + '%'; };
const btn = (t, p) => { const b = $('make'); $('mt').textContent = t; b.classList.toggle('work', p != null); b.setAttribute('aria-busy', p != null); $('mb').style.transform = `scaleX(${p || 0})`; };
const press = (box, on) => [...box.children].forEach(b => b.setAttribute('aria-pressed', on(b)));
const refText = (c, a, b) => `سورة ${name(c)}، ${a === b ? 'الآية ' + num(a) : 'الآيات ' + num(a) + ' إلى ' + num(b)}`;

function item(c, a, b, go) { const e = el('button', { onclick: go }, el('q', { textContent: ayah(c, a).replace(/[۞۩]/g, '').trim() }), el('span', { className: 'dim', textContent: refText(c, a, b) })); e.setAttribute('aria-pressed', S.c === c && S.a === a && S.b === b); return e; }
function showTopic() {
  press($('topics'), b => b.textContent === S.topic); const r = TOP.find(x => x[0] === S.topic), w = r ? r[1].split('|') : [];
  const L = state.lib.passages.filter(p => has(p.c, p.a, p.b) && (!r || p.t.split(' ').some(x => w.includes(x))));
  $('tl').replaceChildren(...L.map(p => item(p.c, p.a, p.b, () => { choose(p); showTopic(); })));
}
function choose(p) { S.c = p.c; S.a = p.a; S.b = p.b; if (S.bg === 'scene' && p.s) { S.scene = pick(p.s.flatMap(x => LIKE[x])); showBg(); } refs(); change(); }
function refs() {
  $('su').value = S.c || ''; if (!S.c) return; const n = count(S.c), O = (f, t) => Array.from({ length: t - f + 1 }, (_, i) => f + i).filter(v => has(S.c, v, v)).map(v => el('option', { value: v, textContent: num(v) }));
  $('fr').replaceChildren(...O(1, n)); $('to').replaceChildren(...O(S.a, Math.min(n, S.a + 39))); $('fr').value = S.a; $('to').value = S.b;
}
function showHow() { press($('how'), b => b.dataset.v === S.how); for (const k of ['topic', 'ref', 'find']) $('p-' + k).hidden = S.how !== k; if (S.how === 'topic') showTopic(); }
let group = '', wide = false;
function showBg() { press($('bgk'), b => b.dataset.v === S.bg); $('scenes').hidden = S.bg !== 'scene'; $('photos').hidden = S.bg !== 'photo'; $('video').hidden = S.bg !== 'video'; press($('scenes'), b => b.dataset.v === S.scene); $('groups').hidden = S.bg !== 'scene'; press($('groups'), b => b.dataset.v === group); [...$('scenes').children].forEach((b, i) => { b.hidden = b.id === 'alls' ? !!group || wide : group ? b.dataset.c !== group : !wide && i >= 11 && b.dataset.v !== S.scene; }); }
let every = false; const showRec = () => { const L = [...$('rec').children].filter(b => b.dataset.v), top = state.lib.top; L.forEach((b, i) => { b.setAttribute('aria-pressed', b.dataset.v === S.rec); b.hidden = !every && i >= top && b.dataset.v !== S.rec; }); $('allr').hidden = L.length <= top; $('allr').textContent = every ? 'أقل' : `كل القراء (${num(L.length)})`; };
function mine() { $('mine').replaceChildren(...S.files.map((f, i) => { const d = el('div'); photo(f).then(p => { const t = el('canvas', { width: 180, height: 320 }); t.getContext('2d').drawImage(p.c, 0, 0, 180, 320); d.style.backgroundImage = `url(${t.toDataURL('image/jpeg', .8)})`; }).catch(() => { }); const x = el('button', { textContent: '×', onclick: () => { S.files.splice(i, 1); pics = null; mine(); change(); } }); x.setAttribute('aria-label', 'حذف الصورة'); d.append(x); return d; })); }

// ---- preview ----
function halt() { cancelAnimationFrame(raf); if (src) { src = null; snd.pause(); } mv?.bg.v?.pause(); $('frame').classList.remove('playing'); $('ic').setAttribute('d', 'M7 4l14 8-14 8z'); $('play').setAttribute('aria-label', 'تشغيل المعاينة'); }
// a plain sound file, so it is heard even when the phone is on silent
function wav(x) { const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 48000, true); v.setUint32(28, 96000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, x.length * 2, true); const d = new Int16Array(b, 44); for (let i = 0; i < x.length; i++) d[i] = Math.max(-1, Math.min(1, x[i])) * 32767; return new Blob([b], { type: 'audio/wav' }); }
const cx = $('cv').getContext('2d', { alpha: false }); cx.setTransform(.5, 0, 0, .5, 0, 0); cx.imageSmoothingQuality = 'high';
function still() { const s = mv.p.segs[0]; mv.live(cx, Math.min(s.t0 + .8, s.t1 - .3)); }
let failed = false;
let timer = 0; const change = () => { failed = false; clearTimeout(timer); job++; halt(); mv = null; $('make').disabled = true; last = null; btn('يجري تجهيز المعاينة', 0); say(''); if (!S.c) { show('none'); wait(null); btn('اختر الآية أولًا'); $('what').textContent = ''; return; } show(S.bg === 'scene' || (S.bg === 'photo' ? S.files.length : S.video) ? 'live' : 'none'); $('none').textContent = S.bg === 'video' ? 'اختر الفيديو ليظهر مقطعك هنا' : 'اختر الصورة ليظهر مقطعك هنا'; $('what').textContent = refText(S.c, S.a, S.b); timer = setTimeout(build, 350); };
async function build() {
  const id = ++job; const live = () => id === job;
  if (S.bg === 'photo' && !S.files.length) { wait(null); btn('اختر صورة أولًا'); return say('اختر صورة من جهازك'); } if (S.bg === 'video' && !S.video) { wait(null); btn('اختر الفيديو أولًا'); return say('اختر مقطع فيديو من جهازك'); }
  try {
    let k = 0; const n = S.b - S.a + 1, rec = state.lib.reciters.find(r => r.id === S.rec), since = performance.now(); wait('يجري تحميل التلاوة', 0);
    // the picture is fetched together with the recitation, not after it
    const sc = SCENES.find(s => s.id === S.scene), back = S.bg === 'scene' ? (sc.clip ? (reels[sc.id] ||= (r => r.init().then(() => r))(new Reel(sc))).catch(() => { delete reels[sc.id]; const r = new Ready(sc); return r.init().then(() => r); }) : (r => r.init().then(() => r))(new Ready(sc))) : Promise.resolve(S.bg === 'photo' ? (pics ||= new Photos([...S.files])) : (clip ||= new Clip(S.video))); back.catch(() => { });
    const p = await recite(rec, S.c, S.a, S.b, () => live() && wait('يجري تحميل التلاوة', ++k / n)); if (!live()) return;
    if (p.dur > MAXLEN) { wait(null); btn('قلّل عدد الآيات'); return say(`المقطع طويل (${num(Math.round(p.dur))} ثانية). قلّل عدد الآيات، فالحد الأقصى دقيقتان ونصف.`, 1); }
    wait('يجري تجهيز الصورة', .9); const bg = await back; if (!live()) return;
    await (fonts ||= loadFonts()).catch(e => { fonts = null; throw e; }); const m = await new Movie(p, bg).init(); if (!live()) return; mv = m; if (sndURL) URL.revokeObjectURL(sndURL); sndURL = URL.createObjectURL(wav(p.pcm)); snd ||= new Audio(); snd.src = sndURL; snd.preload = 'auto'; still(); wait(null); $('make').disabled = false; btn('أنشئ المقطع'); timed.ready = performance.now() - since; $('what').textContent = `${refText(S.c, S.a, S.b)}، ${rec.name}، ${num(Math.round(p.dur))} ${p.dur < 10.5 ? 'ثوانٍ' : 'ثانية'}`;
  } catch (e) { console.error(e); if (live()) { wait(null); failed = !e.pick; if (failed) tally('error', { why: /التلاوة/.test(e.message) ? 'audio' : 'other' }); $('make').disabled = !failed; btn(failed ? 'حاول مرة أخرى' : 'تعذّر التجهيز، غيّر الاختيار'); say(/[\u0600-\u06ff]/.test(e.message) ? e.message : 'حدث خطأ، حاول مرة أخرى.', 1); } }
}
const again = () => { if (failed && !busy && !document.hidden) change(); }; addEventListener('online', again); document.addEventListener('visibilitychange', again);
$('play').onclick = () => {
  if (busy || !mv) return; if (src) { halt(); return still(); }
  const p = mv.p, me = mv, go = src = {}; snd.currentTime = 0; snd.onended = () => { if (src === go) { halt(); still(); } };
  snd.play().catch(() => { if (src === go) { halt(); say('تعذّر تشغيل الصوت، اضغط زر التشغيل مرة أخرى.', 1); } });
  const film = mv.bg.v; if (film) { film.currentTime = 0; film.playbackRate = 1; film.play().catch(() => { }); }
  $('frame').classList.add('playing'); $('ic').setAttribute('d', 'M6 4h4v16H6zM14 4h4v16h-4z'); $('play').setAttribute('aria-label', 'إيقاف المعاينة');
  let at = 0, since = performance.now(); const f = () => { if (src !== go || mv !== me) return; const now = performance.now(), real = snd.currentTime; let t = at + (now - since) / 1000; if (snd.paused || !real || Math.abs(t - real) > .09) { t = real; at = real; since = now; } me.live(cx, Math.min(p.dur - .02, t)); raf = requestAnimationFrame(f); }; f();
};
$('edit').onclick = () => { last = null; show('live'); still(); btn('أنشئ المقطع'); say(''); scrollTo({ top: 0, behavior: 'smooth' }); };
// ---- save ----
const fname = () => `سورة ${name(S.c)} ${S.a === S.b ? S.a : S.a + '-' + S.b}.mp4`;
async function give(blob) {
  const dl = window.claude?.use ? await window.claude.use('downloads') : null; if (dl) { await dl.save({ filename: fname(), data: blob }); return; }
  const f = new File([blob], fname(), { type: 'video/mp4' });
  if ((ios || droid && inside) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); saved(blob); return; } catch (e) { if (e.name === 'AbortError') return false; } }
  blobURL ||= URL.createObjectURL(blob); const a = el('a', { href: blobURL, download: fname() }); document.body.append(a); a.click(); a.remove(); saved(blob);
}
$('make').onclick = async () => {
  if (failed) return change();
  if (last) { try { if (await give(last) === false) how(); else say(ios ? 'تمّ. راجع الآيات قبل النشر.' : 'تمّ حفظ الفيديو. راجع الآيات قبل النشر.'); } catch { say('تعذّر الحفظ، اضغط مرة أخرى.', 1); } return; } if (busy || !mv) return;
  halt(); show('live'); busy = true; let quit = false; $('stop').hidden = false; $('luck').hidden = true; btn('جارٍ إنشاء المقطع', 0); $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('stop').onclick = () => { quit = true; }; $('make').disabled = $('luck').disabled = true; document.querySelector('main').inert = true; say('أبقِ الصفحة مفتوحة حتى يكتمل المقطع.'); let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch { }
  try { const me = mv, a = performance.now(), b = await save(me, u => { const q = num(Math.round(u * 100)); wait(`جارٍ إنشاء المقطع ${q}٪`, u); btn(`جارٍ إنشاء المقطع ${q}٪`, u); }, () => quit); globalThis.TOOK = timed.made = performance.now() - a; if (b) { timed.dur = me.p.dur; timed.show?.(); last = b; tally('made', { reciter: S.rec, sura: S.c, back: S.bg === 'scene' ? S.scene : S.bg }); btn('احفظ الفيديو'); how(); show('done'); if (blobURL) URL.revokeObjectURL(blobURL); blobURL = URL.createObjectURL(b); $('done').src = blobURL; $('done').play().catch(() => { }); } else { btn('أنشئ المقطع'); say('أُوقف الإنشاء.'); } }
  catch (e) { console.error(e); globalThis.FAIL = e.stack; tally('error', { why: 'make' }); btn('حاول مرة أخرى'); say(/[\u0600-\u06ff]/.test(e.message) ? e.message : 'تعذّر إكمال المقطع على هذا الجهاز. جرّب عددًا أقل من الآيات أو أغلق التطبيقات الأخرى.', 1); }
  busy = false; lock?.release?.(); $('stop').hidden = true; $('luck').hidden = !!last; wait(null); $('make').disabled = $('luck').disabled = false; document.querySelector('main').inert = false; if (!last) still();
};
const luck = () => { const p = pick(state.lib.passages.filter(p => has(p.c, p.a, p.b) && !(p.c === S.c && p.a === S.a))); S.rec = pick(recs.slice(0, state.lib.top)).id; showRec(); S.topic = ''; S.how = 'topic'; choose(p); showHow(); };
$('luck').onclick = luck; $('quick').onclick = () => { if (busy) return; if (S.bg !== 'scene') { S.bg = 'scene'; showBg(); } luck(); $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); };

if (inside) $('inapp').hidden = false; // opened inside another app
let recs = [], fonts = null;
try {
  const kids = SCENES.map(s => { const b = el('button', { onclick: () => { S.scene = s.id; showBg(); change(); } }, el('img', { loading: 'lazy', decoding: 'async', alt: '', src: `photos/s/${s.id}.jpg` }), el('span', { textContent: s.name })); b.dataset.v = s.id; b.dataset.c = s.c; return b; });
  $('scenes').append(...kids, el('button', { id: 'alls', className: 'all', onclick: () => { wide = true; showBg(); } }, el('b', { textContent: num(SCENES.length) }), 'كل المناظر'));
  $('groups').append(...[['', 'الكل'], ...GROUPS].map(([v, n]) => { const b = el('button', { textContent: n, onclick: () => { group = v; showBg(); } }); b.dataset.v = v; return b; }));
  fonts = loadFonts(); fonts.catch(() => { }); await loadQuran();
  recs = state.lib.reciters.filter(r => !demo || Object.keys(globalThis.DEMO).some(k => k.startsWith(r.id + '/')));
  $('rec').append(...recs.map(r => { const b = el('button', { textContent: r.name, onclick: () => { S.rec = r.id; showRec(); change(); } }); b.dataset.v = r.id; return b; }), el('button', { id: 'allr', className: 'more', onclick: () => { every = !every; showRec(); } }));
  const T = TOP.filter(t => { const w = t[1].split('|'); return state.lib.passages.some(p => has(p.c, p.a, p.b) && p.t.split(' ').some(x => w.includes(x))); }); $('topics').append(...T.map(t => el('button', { textContent: t[0], onclick: () => { S.topic = S.topic === t[0] ? '' : t[0]; showTopic(); } })));
  $('su').append(el('option', { value: '', textContent: 'اختر السورة', disabled: true, hidden: true }), ...state.names.map((n, i) => [n, i + 1]).filter(([, c]) => !demo || [...demo].some(k => +k.slice(0, 3) === c)).map(([n, c]) => el('option', { value: c, textContent: `${num(c)} ${n}` })));
  $('su').onchange = e => { S.c = +e.target.value; S.a = 1; while (!has(S.c, S.a, S.a)) S.a++; S.b = count(S.c) <= 8 ? count(S.c) : S.a + 2; while (!has(S.c, S.a, S.b)) S.b--; refs(); change(); }; $('fr').onchange = e => { S.a = +e.target.value; S.b = Math.max(S.a, Math.min(S.b, S.a + 39)); while (!has(S.c, S.a, S.b)) S.b--; refs(); change(); }; $('to').onchange = e => { S.b = +e.target.value; change(); };
  for (const b of $('how').children) b.onclick = () => { S.how = b.dataset.v; showHow(); }; for (const b of $('bgk').children) b.onclick = () => { S.bg = b.dataset.v; showBg(); change(); };
  let qt; $('q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { const all = search(e.target.value), r = all.filter(([c, v]) => has(c, v, v)), box = $('fl'); const draw = () => box.replaceChildren(...r.map(([c, v]) => item(c, v, v, () => { choose({ c, a: v, b: v }); draw(); }))); if (r.length) draw(); else box.replaceChildren(e.target.value.trim().length > 1 ? el('p', { className: 'dim', textContent: demo && all.length ? `الآية موجودة (${refText(all[0][0], all[0][1], all[0][1])})، لكنها ليست ضمن النسخة التجريبية.` : 'لا توجد نتائج. تأكد من الكلمة أو جرّب جزءًا آخر من الآية.' }) : ''); }, 220); };
  $('fp').onchange = e => { S.files = [...S.files, ...e.target.files].slice(0, 12); e.target.value = ''; pics = null; mine(); change(); }; $('fv').onchange = e => { const f = e.target.files[0]; if (!f) return; S.video = f; if (clip) URL.revokeObjectURL(clip.v?.src); clip = null; $('vn').textContent = f.name; change(); };
  // a ready request in the address: #v=2:255 or #v=94:1-8, r=reciter, s=scene, b=photo|video
  const ask = () => {
    const h = new URLSearchParams(location.hash.slice(1)), m = (h.get('v') || '').match(/^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/); if (!m) return false; const [c, a, b] = [+m[1], +m[2], +(m[3] || m[2])];
    if (c < 1 || c > 114 || a < 1 || b < a || b > count(c) || !has(c, a, b)) return false; Object.assign(S, { c, a, b, how: 'ref' });
    if (recs.some(r => r.id === h.get('r'))) S.rec = h.get('r'); if (SCENES.some(x => x.id === h.get('s'))) S.scene = h.get('s'); if (/^(photo|video)$/.test(h.get('b'))) S.bg = h.get('b'); return true;
  };
  ask(); addEventListener('hashchange', () => { if (!busy && ask()) { showRec(); showBg(); refs(); showHow(); change(); } });
  showRec(); showBg(); refs(); showHow(); change(); $('quick').disabled = false; if (Math.random() * VISITS < 1) tally('visit', { n: VISITS });
  if (/[?&]speed\b/.test(location.search)) (await import('./speed.js?v=26')).run().catch(e => { document.getElementById('speed').textContent += '\n' + e.message; });
  document.querySelector('a[href="ayat-skill.zip"]')?.addEventListener('click', () => tally('skill'));
} catch (e) { console.error(e); wait('لم تُفتح الصفحة كاملة. حدّثها أو افتحها في سفاري أو كروم.', 0); }
