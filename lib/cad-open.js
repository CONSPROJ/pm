/* باز کردن نقشهٔ DWG/DXF برای نقشه‌خوان و پنجرهٔ فایل سایت.
   readCad(buf, stage) فایل را در یک Worker تازه می‌خواند؛ cadDoc(buf, stage) همان نقشه را به شکل «سند چندصفحه‌ای» برمی‌گرداند
   (numPages، getPage، getViewport، render؛ همان قراردادی که PDF دارد)، پس نمایش، بزرگ‌نمایی، مقایسه و نشانه‌گذاری PDF عیناً برای نقشه هم کار می‌کند.
   هر شیت (کادر دور نقشه) یک صفحه است؛ نقشهٔ بی‌کادر یک صفحه. */
/* هر فایل با Worker تازه خوانده و بعد بسته می‌شود (حافظهٔ WebAssembly کامل آزاد می‌شود)؛ خوانندهٔ کامپایل‌شده برای بار بعد می‌ماند */
let MOD = null;
const isDwg = buf => /^AC10/.test(new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(6, buf.byteLength))));
function readOnce(buf, stage){
  return new Promise((res, rej) => {
    let w; try{ w = new Worker(new URL('./cad-worker.js', import.meta.url), {type: 'module'}); if(MOD) w.postMessage({mod: MOD}); }catch(e){ rej(new Error('noworker')); return; }
    const end = f => { w.onmessage = w.onerror = null; try{ w.terminate(); }catch(e){} f(); };
    w.onmessage = e => { const d = e.data || {}; if(d.wasmMod){ MOD = d.wasmMod; return; } if(d.fatal) return end(() => rej(new Error('wasm ' + d.fatal)));
      if(d.stage){ if(stage) stage(d.stage, d.p || 0); return; } end(() => d.ok ? res(d) : rej(new Error(d.err))); };
    w.onerror = e => { if(e.preventDefault) e.preventDefault(); end(() => rej(new Error('noworker'))); };
    w.postMessage({buf, id: 1}, [buf]);
  });
}
export async function readCad(buf, stage){
  const copy = buf.slice(0);
  try{ return await readOnce(buf, stage); }
  catch(err){ if(!/noworker/.test(String(err))) return readOnce(copy, stage);
    /* بی Worker، DWG روی خود صفحه خوانده نمی‌شود (گوشی یخ می‌زند)؛ DXF کوچک اشکالی ندارد */
    if(isDwg(copy) || copy.byteLength > 4e6) throw err; const core = await import('./cad-core.js'); return Object.assign(core.buildDb(core.parseDxf(new TextDecoder('utf-8').decode(copy))), {head: ''}); }
}

/* ---- شیت‌ها ----
   کادر = چندخطیِ بستهٔ مستطیلی که بیشترِ نقشه درون آن‌هاست. خروجی قاب‌ها به مختصات نقشه [x0، y0، x1، y1]، از بالا به پایین و چپ به راست */
export function cadSheets(out){
  const F = out.snaps || [], n = F.length / 2, B = out.bounds; if(!B) return [[0, 0, 1, 1]];
  /* چند نقطهٔ پرت کنار نقشه نباید عکس را ریز کند */
  const step = Math.max(1, Math.floor(n / 20000)), X = [], Y = [], P = []; for(let i = 0; i < n; i += step){ X.push(F[i * 2]); Y.push(F[i * 2 + 1]); P.push([F[i * 2], F[i * 2 + 1]]); }
  const q = (A, p) => A[Math.max(0, Math.min(A.length - 1, Math.round(p * (A.length - 1))))]; let all = [B.x0, B.y0, B.x1, B.y1];
  if(X.length > 200){ X.sort((a, b) => a - b); Y.sort((a, b) => a - b); const t = [q(X, .004), q(Y, .004), q(X, .996), q(Y, .996)], w = (t[2] - t[0]) * .06, h = (t[3] - t[1]) * .06, g = [Math.max(all[0], t[0] - w), Math.max(all[1], t[1] - h), Math.min(all[2], t[2] + w), Math.min(all[3], t[3] + h)];
    if((g[2] - g[0]) * (g[3] - g[1]) < .3 * (all[2] - all[0]) * (all[3] - all[1])) all = g; }
  const inB = (p, b, e) => p[0] >= b[0] - e && p[0] <= b[2] + e && p[1] >= b[1] - e && p[1] <= b[3] + e;
  const R = (out.regions || []).filter(g => { if(g.h || g.r.length !== 1 || g.r[0].length > 12) return false; const w = g.b[2] - g.b[0], h = g.b[3] - g.b[1], k = Math.max(w, h) / Math.min(w, h); return k > 1.1 && k < 3.4 && g.a > .985 * w * h; }).map(g => g.b).sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]));
  const T = [], area = b => (b[2] - b[0]) * (b[3] - b[1]); for(const b of R){ if(T.length && area(b) < .04 * area(T[0])) break; const e = Math.sqrt(area(b)) * .002, m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; if(T.some(t => inB(m, t, e))) continue; T.push(b); if(T.length > 80) break; }
  const cnt = T.map(() => 0); let cov = 0; P.forEach(p => { for(let i = 0; i < T.length; i++) if(inB(p, T[i], 0)){ cnt[i]++; cov++; return; } });
  const S = T.filter((b, i) => cnt[i] >= Math.max(3, .004 * P.length)), pad = (b, k) => { const w = (b[2] - b[0]) * k, h = (b[3] - b[1]) * k; return [b[0] - w, b[1] - h, b[2] + w, b[3] + h]; };
  if(!S.length || cov < .72 * P.length) return [pad(all, .02)];
  const hh = S.map(b => b[3] - b[1]).sort((a, b) => a - b)[S.length >> 1]; S.sort((a, b) => Math.abs(a[3] - b[3]) > hh * .4 ? b[3] - a[3] : a[0] - b[0]);
  return S.map(b => pad(b, .006));
}

/* قابی که همهٔ شیت‌ها را در بر می‌گیرد، بی نقطه‌های پرت */
export const cadView = out => cadSheets(out).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);

/* تکه‌ای از صفحه پیش از چرخش: برای بومی به اندازهٔ W×H در صفحهٔ چرخیدهٔ PW×PH (اندازهٔ بی‌چرخش) */
export function cadTile(rot, tx, ty, W, H, PW, PH){ return rot === 90 ? [ty, PH - tx - W, H, W] : rot === 180 ? [PW - tx - W, PH - ty - H, W, H] : rot === 270 ? [PW - ty - H, tx, H, W] : [tx, ty, W, H]; }

export async function cadDoc(buf, stage){
  if(typeof OffscreenCanvas === 'undefined') throw new Error('noworker');
  const out = await readCad(buf, stage); if(!out.bounds || !out.n) throw new Error('empty');
  const SH = cadSheets(out), rw = new Worker(new URL('./cad-render.js', import.meta.url), {type: 'module'}), Q = new Map(); let id = 0, dead = false;
  rw.onmessage = e => { const d = e.data || {}; if(d.png && Q.has(d.png)){ Q.get(d.png).ok(d.bmp); Q.delete(d.png); } };
  rw.onerror = e => { if(e.preventDefault) e.preventDefault(); Q.forEach(x => x.no(new Error('draw'))); Q.clear(); };
  /* کاغذ سفید مثل PDF، در روز و شب */
  rw.postMessage({data: out.layers, colors: {'var(--draw)': '#1d2430'}});
  const ask = (vb, W, H, lw) => new Promise((ok, no) => { if(dead){ no(new Error('closed')); return; } const k = ++id; Q.set(k, {ok, no}); rw.postMessage({png: {id: k, vb, W, H, bg: '#ffffff', lw}}); });
  const page = b => { const w = b[2] - b[0] || 1, h = b[3] - b[1] || 1, s = 1190 / Math.max(w, h), pw = w * s, ph = h * s;
    return {rotate: 0, cad: true, getViewport: o => { const sc = o.scale || 1, r = (((o.rotation || 0) % 360) + 360) % 360, t = r % 180; return {scale: sc, rotation: r, width: (t ? ph : pw) * sc, height: (t ? pw : ph) * sc, ox: -(o.offsetX || 0), oy: -(o.offsetY || 0)}; },
      render: o => ({cancel(){}, promise: (async () => { const g = o.canvasContext, v = o.viewport, W = g.canvas.width, H = g.canvas.height, sc = v.scale, T = cadTile(v.rotation, v.ox, v.oy, W, H, pw * sc, ph * sc), u = 1 / (s * sc);
        const bmp = await ask({x: b[0] + T[0] * u, y: -b[3] + T[1] * u, w: T[2] * u, h: T[3] * u}, Math.max(1, Math.round(T[2])), Math.max(1, Math.round(T[3])), Math.max(1, Math.min(2.4, sc * .8)));
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if(v.rotation === 90) g.transform(0, 1, -1, 0, W, 0); else if(v.rotation === 180) g.transform(-1, 0, 0, -1, W, H); else if(v.rotation === 270) g.transform(0, -1, 1, 0, 0, H); g.drawImage(bmp, 0, 0); g.restore(); bmp.close(); })()})}; };
  const PG = SH.map(page);
  return {cad: true, numPages: PG.length, n: out.n, getPage: async k => PG[k - 1], destroy: () => { dead = true; rw.terminate(); Q.clear(); }};
}
