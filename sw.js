/* سرویس‌ورکر سامانهٔ پروژه — اعلان (Web Push) و بازشدن فوری صفحه.
   فقط خودِ صفحهٔ اصلی (index.html) نگه داشته می‌شود: بار بعد بی‌درنگ از حافظه باز می‌شود
   و هم‌زمان نسخهٔ تازه از شبکه گرفته و جایگزین می‌شود (برای بار بعد). وقتی نسخهٔ تازه‌ای
   منتشر شده، خود صفحه با «?v=…» دوباره باز می‌شود و آن درخواست همیشه از شبکه می‌آید.
   هیچ داده‌ای (درخواست‌های سرور، فایل‌ها) ذخیره نمی‌شود. */
const PAGE_CACHE = 'pm-page-v3';
/* فایل‌های جدای برنامه (assets/app-<هش>.js و style-<هش>.css): نامشان با محتوا عوض می‌شود، پس همیشه اول از حافظه.
   صفحه فقط وقتی نگه داشته می‌شود که همهٔ فایل‌هایش هم رسیده باشند، تا بی‌اینترنت نیمه‌کاره باز نشود. */
const ASSET_CACHE = 'pm-asset-v1', assetInfl = new Map();
const assetsOf = txt => Array.from(new Set(txt.match(/assets\/[\w.-]+-[0-9a-f]{12}\.(?:js|css)/g) || [])).map(x => new URL(x, self.registration.scope).href);
async function assetGet(url){
  const c = await caches.open(ASSET_CACHE), hit = await c.match(url); if(hit) return hit;
  /* صفحه و نگه‌دارندهٔ صفحه هم‌زمان همان فایل را می‌خواهند؛ یک بار دانلود می‌شود */
  let p = assetInfl.get(url);
  if(!p){ p = fetch(url).then(async r => { if(!r.ok) throw new Error('asset ' + r.status); try{ await c.put(url, r.clone()); }catch(e){} return r; }); assetInfl.set(url, p);
    const done = () => assetInfl.delete(url); p.then(done, done); }
  return (await p).clone();
}
async function assetsKeep(urls, oldUrls){
  await Promise.all(urls.map(assetGet));
  const c = await caches.open(ASSET_CACHE), keep = new Set(urls.concat(oldUrls));
  await Promise.all((await c.keys()).filter(k => !keep.has(k.url)).map(k => c.delete(k)));
  return (await Promise.all(urls.map(u => c.match(u)))).every(Boolean);
}
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return; let u; try{ u = new URL(e.request.url); }catch(err){ return; }
  if(u.origin !== self.location.origin || !/\/assets\/[\w.-]+-[0-9a-f]{12}\.(js|css)$/.test(u.pathname) || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(assetGet(u.origin + u.pathname));
});
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ks = await caches.keys();
  await Promise.all(ks.filter(k => (k.startsWith('pm-page-') && k !== PAGE_CACHE) || (k.startsWith('pm-static-') && k !== STATIC_CACHE) || (k.startsWith('pm-asset-') && k !== ASSET_CACHE)).map(k => caches.delete(k)));
  await self.clients.claim();
})()));

/* فایل‌های ثابت: کتابخانه‌ها، آیکون‌ها و قلم‌ها.
   نسخه‌دار (مثل xlsx-0.18.5) و قلم‌ها: اول از حافظه. بی‌نسخه (cad-*.js): از حافظه و هم‌زمان تازه‌سازی برای بار بعد. */
const STATIC_CACHE = 'pm-static-v2';
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  let u; try{ u = new URL(req.url); }catch(err){ return; }
  const font = u.hostname === 'fonts.gstatic.com' || u.hostname === 'fonts.googleapis.com';
  const own = u.origin === self.location.origin && /\/(lib|icons)\//.test(u.pathname);
  if(!font && !own) return;
  const versioned = font || /[-.]\d+\.\d+(\.\d+)?[.-]/.test(u.pathname) || /\.(png|svg|ico|woff2?)$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(STATIC_CACHE);
    const hit = await c.match(req);
    const net = fetch(req).then(res => { if(res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()).catch(() => {}); return res; });
    /* اسکریپت‌های بی‌نسخهٔ نقشه‌خوان (cad-*.js، libredwg-web.js): اول شبکه تا اصلاحیه‌ها همان بار اول برسند؛ قطع بودن = نسخهٔ نگه‌داشته */
    if(hit && !versioned && /\.m?js$/.test(u.pathname)){ try{ const r = await net; if(r && r.ok) return r; }catch(err){} return hit; }
    if(hit){ if(!versioned) e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || req.mode !== 'navigate') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  if(!url.pathname.startsWith(scope.pathname)) return;
  const rest = url.pathname.slice(scope.pathname.length);
  if(rest && rest !== 'index.html') return;
  const key = new Request(scope.href);
  /* شمارهٔ ساخت نسخهٔ نگه‌داشته کنار خودش؛ با build.txt (چند بایت) مقایسه می‌شود */
  const bkey = new Request(scope.href + '__pm_build');
  const buildNow = async ms => { try{ const r = await Promise.race([fetch(scope.href + 'build.txt?t=' + Date.now(), {cache: 'no-store'}), new Promise(z => setTimeout(() => z(null), ms))]); return r && r.ok ? String(await r.text()).trim() : null; }catch(err){ return null; } };
  const fromNet = async () => {
    const res = await fetch(req, {cache: 'no-cache'});
    /* پاسخ همان لحظه (جریانی) برمی‌گردد؛ ذخیره در حافظه در پس‌زمینه */
    if(res && res.ok && res.type === 'basic'){ const c1 = res.clone(), c2 = res.clone();
      e.waitUntil((async () => { try{ const c = await caches.open(PAGE_CACHE), txt = await c2.text();
        const was = await c.match(key), old = was ? assetsOf(await was.text()) : [];
        if(!(await assetsKeep(assetsOf(txt), old))) return;
        await c.put(key, c1); const m = /<meta name="pm-build" content="(\d+)"/.exec(txt.slice(0, 120000)); if(m) await c.put(bkey, new Response(m[1])); }catch(err){} })()); }
    return res;
  };
  /* صفحهٔ چند مگابایتی تازه حداکثر ms منتظر می‌ماند؛ بعد نسخهٔ نگه‌داشته باز می‌شود و دانلود در پس‌زمینه برای بار بعد ادامه دارد */
  const netOr = (ms) => { const net = fromNet(); e.waitUntil(net.then(() => {}, () => {}));
    return Promise.race([net.catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]); };
  const offline = () => new Response('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>سامانه پروژه</title>'
    + '<body style="font-family:Tahoma,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;background:#f4f5f7;color:#222;text-align:center">'
    + '<div><h3>سامانه باز نشد</h3><p>اتصال اینترنت را بررسی کنید.</p><p><button onclick="location.reload()" style="font:inherit;padding:10px 22px;border-radius:10px;border:0;background:#1d4a61;color:#fff">تلاش دوباره</button></p>'
    + '<p><a href="reset.html" style="color:#1d4a61">پاک کردن حافظهٔ وب‌اپ و باز کردن دوباره</a></p></div></body></html>', {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
  e.respondWith((async () => {
    const hit = await caches.match(key);
    /* نسخهٔ مشخص خواسته شده (به‌روزرسانی): از شبکه */
    if(url.searchParams.has('v')){ if(!hit){ try{ return await fromNet(); }catch(err){ return offline(); } } const res = await netOr(20000); return res && res.ok ? res : hit; }
    if(!hit){ try{ return await fromNet(); }catch(err){ return offline(); } }
    /* نسخهٔ نگه‌داشته همان آخرین نسخه است؟ فوری باز می‌شود (بی دانلود ۷ مگابایت). نسخهٔ تازه منتشر شده؟ همان نسخهٔ تازه یک بار از شبکه. */
    const have = await (async () => { try{ const r = await caches.match(bkey); return r ? String(await r.text()).trim() : null; }catch(err){ return null; } })();
    const latest = await buildNow(1200);
    if(latest && have && latest === have){ e.waitUntil(Promise.resolve()); return hit; }
    if(latest){ const res = await netOr(8000); if(res && res.ok) return res; return hit; }
    /* بی‌شبکه یا خیلی کند: مثل قبل — شبکه تا ۳ ثانیه، وگرنه نسخهٔ نگه‌داشته */
    const net = fromNet();
    e.waitUntil(net.then(() => {}, () => {}));
    const timer = new Promise(r => setTimeout(() => r(null), 3000));
    try{ const res = await Promise.race([net, timer]); if(res && res.ok) return res; }catch(err){}
    return hit;
  })());
});

self.addEventListener('push', e => {
  let d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(err){ d = {body: e.data ? e.data.text() : ''}; }
  const title = d.title || 'سامانه پروژه';
  e.waitUntil((async () => {
    /* هر push باید اعلان نشان دهد (شرط مرورگرها، به‌ویژه آیفون)؛ صفحهٔ باز هم خبر می‌گیرد تا زنگوله تازه شود */
    const L = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    L.forEach(c => c.postMessage({pmPush: 1}));
    await self.registration.showNotification(title, {
      body: d.body || '',
      tag: d.tag || undefined,
      renotify: !!d.tag,
      dir: 'rtl',
      lang: 'fa',
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      data: {url: d.url || './', open: d.open || ''}
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {};
  e.waitUntil((async () => {
    const L = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for(const c of L){
      if('focus' in c){ await c.focus(); c.postMessage({pmPushOpen: 1, open: data.open || ''}); return; }
    }
    await self.clients.openWindow(new URL((data.url || './') + (data.open ? '#pm-open=' + encodeURIComponent(data.open) : ''), self.registration.scope).href);
  })());
});
