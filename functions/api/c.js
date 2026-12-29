// anonymous totals only. No names, addresses, pictures or visitor ids are kept: just what was done, on what kind of device, from which country.
const OK = { e: /^(visit|made|saved|skill|error|check)$/, from: /^(instagram|tiktok|facebook|snapchat|whatsapp|x|other)$/, device: /^(iphone|android|computer)$/, reciter: /^[a-z]{2,16}$/, sura: /^([1-9]|[1-9]\d|10\d|11[0-4])$/, back: /^(photo|video|[a-z]{2,16})$/, why: /^(audio|make|other)$/ };
export async function onRequestPost({ request, env }) {
  const at = request.headers.get('origin'), home = new URL(request.url).origin, spare = 'https://ahmadalwahidah-cell.github.io';
  const end = s => new Response(null, { status: s, headers: { 'cache-control': 'no-store', vary: 'origin', ...(at === spare ? { 'access-control-allow-origin': spare } : {}) } });
  if (at !== home && at !== spare) return end(403);
  let q; try { const t = await request.text(); if (t.length > 300) return end(413); q = JSON.parse(t); } catch { return end(400); }
  const v = k => { const x = String(q?.[k] ?? ''); return OK[k].test(x) ? x : ''; }; if (!v('e')) return end(400);
  const n = v('e') === 'visit' && [1, 2, 4, 8, 16].includes(q.n) ? q.n : 1;
  env.COUNT?.writeDataPoint({ indexes: [v('e')], blobs: [v('e'), v('from'), v('device'), String(request.cf?.country || ''), v('reciter'), v('sura'), v('back'), v('why'), at === home ? 'main' : 'spare'], doubles: [n] });
  return end(env.COUNT ? 204 : 202);
}
