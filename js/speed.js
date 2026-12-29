// ?speed: times each stage of making a video on this very phone. Not part of the visitor's page.
import * as M from '../lib/mediabunny.min.mjs';
import { recite, Movie, Ready, save, painter } from './make.js?v=22';
import { SCENES } from './scene.js?v=22';
import { state } from './quran.js?v=22';
import { loadFonts } from './text.js?v=22';
const box = document.createElement('p'); box.id = 'speed'; box.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:auto;background:#f6f1e4;color:#0b2622;padding:24px 22px;font-size:20px;line-height:1.9;white-space:pre-line'; document.body.append(box);
const L = [], n1 = x => x.toLocaleString('ar-EG', { maximumFractionDigits: 1 }), say = t => { box.textContent = 'قياس السرعة على هذا الجهاز\n' + L.join('\n') + '\n' + t; };
export async function run() {
  say('يجري التجهيز، أبقِ الصفحة مفتوحة'); try { await navigator.wakeLock?.request('screen'); } catch { }
  await loadFonts(); const p = await recite(state.lib.reciters.find(r => r.id === 'shuraim'), 94, 1, 8), n = Math.round(p.dur * 30), mv = await new Movie(p, new Ready(SCENES.find(s => s.id === 'stream'))).init(), pt = painter(), g = pt.g, px = new Uint8Array(4);
  const one = async (name, frames, f) => { say('الآن: ' + name); await new Promise(r => setTimeout(r, 500)); try { const a = performance.now(); await f(); const ms = performance.now() - a; L.push(`${name}: ${n1(ms / 1000)} ثانية، للإطار ${n1(ms / frames)}`); } catch (e) { L.push(`${name}: تعذّر، ${e.message}`); } };
  const loop = f => async () => { for (let i = 0; i < 200; i++) { f(i / 30); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i % 20 === 0) await new Promise(r => setTimeout(r)); } };
  await save(mv, () => { }, (k => () => ++k > 20)(0), { gl: 1 });
  await one('١ الطريقة الحالية', n, () => save(mv, () => { }));
  await one('٢ الطريقة الجديدة', n, () => save(mv, () => { }, undefined, { gl: 1 }));
  await one('٣ الجديدة بمشفّر الجهاز', n, () => save(mv, () => { }, undefined, { gl: 1, enc: { hardwareAcceleration: 'prefer-hardware' } }));
  await one('٤ المنظر وحده', 200, loop(t => { g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, 1080, 1920); g.useProgram(pt.p); pt.draw({ ...mv.bg.at(t, p.dur), cy: 800, shade: 1 }); }));
  await one('٥ الرسم الجديد كاملًا', 200, loop(t => pt.paint(mv, t, mv.bg.at(t, p.dur))));
  await one('٦ التشفير وحده', 200, async () => { const s = new M.CanvasSource(pt.c, { codec: globalThis.TEST_CODEC || 'avc', bitrate: 9e6, keyFrameInterval: 2 }), o = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() }); o.addVideoTrack(s, { frameRate: 30 }); await o.start(); for (let i = 0; i < 200; i++) await s.add(i / 30, 1 / 30); await o.finalize(); });
  say('\nانتهى القياس. صوّر هذه الشاشة.'); return L;
}
