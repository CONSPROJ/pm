  /* ====== فونت سایت (مدیریت سامانه) ======
     مدیر بستهٔ خریداری‌شده (zip) یا خود فایل‌ها را می‌دهد؛ lib/font-pack.mjs فایل‌های لازم را جدا می‌کند، این‌جا درستی و اندازه‌اش سنجیده،
     روی نمونه دیده و برای همه فعال می‌شود. مدیر اصلی برای همهٔ پروژه‌ها، مدیر پروژه برای همان پروژه (مثل رنگ سایت).
     فایل فونت در فضای فایل‌های سایت می‌ماند و هرگز در کد نمی‌آید (مجوز فونت). بارگذاری هنگام باز شدن: boot/site-font.js. ظاهر: css/700-site-font.css */
  const FNT_S = [['t', 'متن سایت', 'همهٔ نوشته‌ها و عددها'], ['h', 'تیترها', 'نام صفحه‌ها و بخش‌ها'], ['p', 'چاپ و PDF', 'نامه، گزارش و فرم چاپی']];
  const FNT_WN = {100: 'خیلی نازک', 200: 'خیلی نازک', 300: 'نازک', 400: 'معمولی', 500: 'متوسط', 600: 'نیمه‌ضخیم', 700: 'ضخیم', 800: 'خیلی ضخیم', 900: 'سیاه'};
  const FNT_MAX = 3 * 1048576, FNT_TRY = {t: 'PmTryT', h: 'PmTryH', p: 'PmTryP'}, FNT_BASE = '"Vazirmatn",sans-serif';
  let fnt = null;   // {S: {t, h, p: null یا {name, faces: [{w, blob, link, base}], m, chk, fams, src}}, zoom, view, cmp, old, m}
  /* پیوند فونت به خود فایل؛ آدرس مستقیم یا لینک امضاشدهٔ فضای ابری */
  async function fntGet(link){ const a = attachList(link)[0]; if(!a) throw new Error('نشانی فایل فونت درست نیست.');
    const r = await fetch(a.src === 's3' ? await s3Url(a.key, a.name, false, a.slot) : a.url); if(!r.ok) throw new Error('فایل فونت از فضای فایل‌ها خوانده نشد (کد ' + r.status + ').'); return await r.blob(); }
  /* پس از رسیدن قانون‌ها از سرور: فونت تازه همان لحظه جای قبلی می‌نشیند */
  let fntTm = 0;
  window.fontSync = () => { clearTimeout(fntTm); return window.pmFont.apply(window.pmFont.cfg(), fntGet).then(() => window.dispatchEvent(new Event('resize'))).catch(() => { fntTm = setTimeout(window.fontSync, 60000); }); };

  /* ---- سنجش ---- */
  const FNT_TX = 'صورت وضعیت شماره ۱۲ پیمانکار گچ‌کاری، تأیید کارفرما ۱۴۰۵', fntCx = () => fntCx.c || (fntCx.c = document.createElement('canvas').getContext('2d'));
  const fntMs = (fam, w, tx) => { const c = fntCx(); c.font = w + ' 100px ' + fam; return c.measureText(tx); };
  /* اندازه و جای خط با فونت پایه یکی می‌شود تا هیچ دکمه یا ستونی جابه‌جا نشود: پهنای نوشته حداکثر ۳٪ بیشتر، میانهٔ حروف در همان ارتفاع */
  function fntFit(fam){ const B = FNT_BASE, F = '"' + fam + '",' + B, wr = Math.min(...[400, 700].map(w => fntMs(B, w, FNT_TX).width / fntMs(F, w, FNT_TX).width));
    const b = fntMs(B, 400, 'ا'), f = fntMs(F, 400, 'ا'), hr = b.actualBoundingBoxAscent / f.actualBoundingBoxAscent, k = Math.max(.85, Math.min(1.25, Math.min(hr, wr * 1.03)));
    const mv = (f.actualBoundingBoxAscent * k - b.actualBoundingBoxAscent) / 2, r = x => Math.round(x * 10) / 10;
    return [r(k * 100), r((b.fontBoundingBoxAscent + mv) / k), r((b.fontBoundingBoxDescent - mv) / k)]; }
  /* حرفی که در فونت نیست از فونت پشتیبان می‌آید؛ پهنایش با دو پشتیبان متفاوت، متفاوت می‌شود */
  const fntHas = (fam, ch) => { const a = ['monospace', 'serif'].map(x => fntMs('"' + fam + '",' + x, 400, ch).width); return Math.abs(a[0] - a[1]) < .01; };
  function fntCheck(fam, x){ const L = [], miss = Array.from('پچژگکیءأۀ‌۰۱۲۳۴۵۶۷۸۹،؛؟').filter(c => c !== '‌' && !fntHas(fam, c)), D = Array.from('۰۱۲۳۴۵۶۷۸۹').map(d => fntMs('"' + fam + '"', 400, d).width), one = x.faces.length === 1 && x.faces[0].w !== '100 900';
    if(miss.length) L.push(['bad', 'این حروف در فونت نیست: ' + miss.join(' ') + '؛ با فونت همراه سایت نشان داده می‌شود']); else L.push(['ok', 'همهٔ حروف و عددهای فارسی را دارد']);
    L.push(x.faces.some(f => f.w === '100 900') ? ['ok', 'همهٔ وزن‌ها در یک فایل است'] : one ? ['warn', 'فقط یک وزن دارد؛ نوشته‌های ضخیم از روی همین ساخته می‌شود'] : ['ok', 'وزن‌ها: ' + x.faces.map(f => FNT_WN[f.w] || toFa(f.w)).join('، ')]);
    L.push(Math.max(...D) - Math.min(...D) < 1 ? ['ok', 'عددها هم‌عرض‌اند؛ ستون مبلغ‌ها تراز می‌ماند'] : ['warn', 'عددها هم‌عرض نیستند؛ ستون مبلغ‌ها کمی ناتراز دیده می‌شود']);
    const kb = x.faces.reduce((a, f) => a + f.blob.size, 0) / 1024; if(kb > 700) L.push(['warn', 'حجم فایل‌ها زیاد است (' + toFa(Math.round(kb)) + ' کیلوبایت)؛ نسخهٔ woff2 سبک‌تر است']);
    return L; }

  /* ---- خواندن فایل‌ها ---- */
  const fntInflate = raw => new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  /* فایل متغیر واقعاً وزن می‌گیرد؟ نام فایل کافی نیست */
  async function fntFace(fam, w, blob){ const f = new FontFace(fam, await blob.arrayBuffer(), {weight: String(w)}); await f.load(); document.fonts.add(f); return f; }
  async function fntIsVar(blob){ const f = await fntFace('PmProbe', '100 900', blob); const d = Math.abs(fntMs('"PmProbe"', 200, FNT_TX).width - fntMs('"PmProbe"', 800, FNT_TX).width); document.fonts.delete(f); return d > 4; }
  async function fntRead(files){ const src = new Map(); let zip = 0;
    for(const f of files){ if(f.size > 80 * 1048576) throw new Error('«' + f.name + '» خیلی بزرگ است. فقط بستهٔ وب فونت را بدهید.'); const b = await f.arrayBuffer(), k = fontKind(b);
      if(k === 'rar') throw new Error('فایل rar در مرورگر باز نمی‌شود. آن را روی رایانه باز کنید و فایل‌های woff2 داخلش را بدهید.');
      if(k === 'zip'){ zip++; const L = zipList(b); if(!L) throw new Error('فایل «' + f.name + '» سالم نیست.'); L.forEach(x => src.set(x.path, () => zipRead(b, x, fntInflate))); } else if(k) src.set(f.name, () => Promise.resolve(b)); }
    const G = fontPick(Array.from(src.keys())); if(!G.length) throw new Error(zip ? 'در این بسته فایل فونت وب (woff2) پیدا نشد.' : 'این فایل فونت نیست. فایل woff2 یا بستهٔ zip فروشگاه را بدهید.');
    return {G, src}; }
  async function fntBuild(R, i){ const g = R.G[i], get = async f => { const b = await R.src.get(f.path)(), k = fontKind(b); if(!k || k === 'zip') throw new Error('فایل «' + f.base + '» فونت سالمی نیست.'); if(b.byteLength > FNT_MAX) throw new Error('فایل «' + f.base + '» بیش از ' + toFa(3) + ' مگابایت است. نسخهٔ woff2 را بدهید.'); return new Blob([b], {type: 'font/' + k}); };
    let faces = []; if(g.v){ const b = await get(g.v); if(await fntIsVar(b)) faces = [{w: '100 900', blob: b, base: g.v.base}]; else if(!g.files.length) faces = [{w: 400, blob: b, base: g.v.base}]; }
    if(!faces.length) faces = await Promise.all(g.files.map(async f => ({w: f.w, blob: await get(f), base: f.base})));
    return {name: g.name, faces, src: R, at: i}; }
  /* نشاندن روی نمونه: یک بار بی‌تنظیم برای سنجش، بعد با همان اندازه‌ای که در سایت می‌نشیند */
  async function fntSeat(s, x){ if(!x.m || !x.chk){ const F = await Promise.all(x.faces.map(f => fntFace('PmProbe2', f.w, f.blob))); await document.fonts.load('400 20px Vazirmatn'); x.m = x.m || fntFit('PmProbe2'); x.chk = fntCheck('PmProbe2', x); F.forEach(f => document.fonts.delete(f)); }
    fnt.S[s] = x; fntTry(); }
  function fntTry(){ if(!fnt) return; const c = {m: {}}, U = new Map(); FNT_S.forEach(([s]) => { const x = fnt.S[s]; if(!x) return; c.m[s] = x.m; c[s] = x.faces.map((f, i) => { const k = s + i; f.u = f.u || URL.createObjectURL(f.blob); U.set(k, f.u); return [f.w, k]; }); });
    let e = document.getElementById('fntTry'); if(!e){ e = document.createElement('style'); e.id = 'fntTry'; document.head.appendChild(e); } const t = window.pmFont.css(c, k => U.get(k), FNT_TRY); if(e.textContent !== t) e.textContent = t; }

  /* ---- پنجره ---- */
  const fntFam = s => { const S = fnt.S, a = []; if(fnt.cmp === 'new'){ if(S[s]) a.push('"' + FNT_TRY[s] + '"'); if(S.t) a.push('"PmTryT"'); return a.concat([FNT_BASE]).join(','); } return fnt.base[s]; };
  const fntSig = () => JSON.stringify([FNT_S.map(([s]) => fnt.S[s] && [fnt.S[s].name, fnt.S[s].faces.map(f => f.link || f.base + f.blob.size)]), fnt.zoom]);
  function fntView(){ const v = fnt.view, h = 'style="font-family:' + esc(fntFam('h')).replace(/"/g, '&quot;') + '"', R = [['صورت وضعیت شمارهٔ ۱۲', 'پیمانکار گچ‌کاری · طبقهٔ ۳', '۱۲٬۴۵۰٬۰۰۰٬۰۰۰', 'تأیید شد', 'g'], ['قرارداد تأسیسات مکانیکی', 'پیمانکار تأسیسات · همهٔ طبقات', '۸٬۹۱۱٬۱۷۰٬۰۰۰', 'نزد کارفرما', 'c'], ['صورت وضعیت شمارهٔ ۱۱', 'پیمانکار نما · ضلع شمالی', '۷۴۰٬۰۰۰٬۰۰۰', 'برگشت خورد', 'r'], ['نامهٔ ابلاغ نقشه‌های اجرایی', 'مشاور معماری · ویرایش ۲', '۱۴۰۵/۰۲/۱۸', 'در حال تنظیم', 'n']];
    if(v === 'card') return '<div class="fnt-vc"><h3 ' + h + '>پیشرفت پروژه در اردیبهشت</h3><p>این هفته بتن‌ریزی سقف طبقهٔ ۵ تمام شد و دیوارچینی طبقه‌های ۲ و ۳ ادامه دارد. تأخیر نما به‌خاطر نرسیدن سنگ است و برنامهٔ جبرانی تا ۲۵ اردیبهشت تنظیم شده.</p><div class="fnt-vb">' + [['سازه', 82], ['دیوارچینی', 46], ['تأسیسات', 31]].map(([t, n]) => '<span><b>' + t + '</b><i><u style="width:' + n + '%"></u></i><em>' + toFa(n) + '٪</em></span>').join('') + '</div><div class="fnt-vw">' + [[400, 'معمولی'], [500, 'متوسط'], [700, 'ضخیم'], [900, 'سیاه']].map(([w, t]) => '<span style="font-weight:' + w + '">' + t + ' ۱۲۳۴۵</span>').join('') + '</div></div>';
    if(v === 'print') return '<div class="fnt-vp" style="font-family:' + esc(fntFam('p')).replace(/"/g, '&quot;') + '"><header><b>سامانهٔ پروژه</b><span>شماره: ۱۴۰۵/۱۲۸<br>تاریخ: ۱۴۰۵/۰۲/۱۸</span></header><h3>موضوع: ابلاغ نقشه‌های اجرایی طبقهٔ سوم</h3><p>با سلام و احترام</p><p>به پیوست نقشه‌های اجرایی طبقهٔ سوم (ویرایش ۲) برای اجرا ابلاغ می‌شود. خواهشمند است پیش از شروع کار، ابعاد بازشوها با وضع موجود کنترل و هر مغایرت حداکثر تا سه روز کاری اعلام شود.</p><p>مبلغ برآورد این بخش ۱۲٬۴۵۰٬۰۰۰٬۰۰۰ ریال است.</p><footer>دفتر فنی</footer></div>';
    return '<div class="fnt-vl"><h3 ' + h + '>صورت وضعیت و قرارداد</h3>' + R.map(r => '<div><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span><em>' + r[2] + '</em><i style="--n:var(--q-' + r[4] + ')">' + r[3] + '</i></div>').join('') + '</div>'; }
  function fntRow([s, t, d]){ const x = fnt.S[s], fam = x ? '"' + FNT_TRY[s] + '",' + FNT_BASE : s !== 't' && fnt.S.t ? '"PmTryT",' + FNT_BASE : FNT_BASE, kb = x ? Math.round(x.faces.reduce((a, f) => a + f.blob.size, 0) / 1024) : 0;
    return '<li class="fnt-r"><span class="fnt-g" aria-hidden="true" style="font-family:' + esc(fam).replace(/"/g, '&quot;') + '">اب</span><span class="fnt-t"><b>' + t + '</b><small>' + (x ? '<bdi>' + esc(x.name) + '</bdi> · ' + toFa(kb) + ' کیلوبایت' : s === 't' ? 'وزیرمتن، همراه سایت' : 'مثل متن سایت') + '</small></span>'
      + (x ? '<button type="button" class="ico-btn" data-fntrm="' + s + '" aria-label="برداشتن فونت ' + t + '" title="برداشتن">' + icon('x') + '</button>' : '') + '<button type="button" class="mini" data-fntpick="' + s + '" title="' + d + '">' + (x ? 'تعویض' : 'انتخاب فایل') + '</button>'
      + (x && x.src && x.src.G.length > 1 ? '<div class="fnt-m"><span>در این بسته ' + toFa(x.src.G.length) + ' فونت هست:</span>' + frmSeg(x.src.G.slice(0, 6).map((g, i) => [i, '<bdi>' + esc(g.name) + '</bdi>']), x.at, 'data-fntfam', s + ':') + '</div>' : '')
      + (x && x.chk ? '<ul class="fnt-c">' + x.chk.map(([k, m]) => '<li class="' + k + '">' + icon(k === 'ok' ? 'check' : 'warning') + '<span>' + toFa(m) + '</span></li>').join('') + '</ul>' : '') + '</li>'; }
  const fntSg = (L, cur, a) => '<div class="fnt-sg" role="tablist">' + L.map(([k, t]) => '<button type="button" role="tab" ' + a + '="' + k + '" class="' + (k === cur ? 'on' : '') + '" aria-selected="' + (k === cur) + '">' + t + '</button>').join('') + '</div>';
  function fntPaint(){ const m = document.getElementById('fntModal'); if(!m || !fnt) return; const any = !!fnt.S.t || !!fnt.S.h || !!fnt.S.p, dirty = fntSig() !== fnt.old;
    uiPaint(m.querySelector('.fnt-a'), '<section><h4>فونت</h4><ul class="fnt-l">' + FNT_S.map(fntRow).join('') + '</ul><p class="fnt-n">بستهٔ zip فروشگاه یا فایل‌های woff2 را انتخاب کنید یا همین‌جا رها کنید. فایل‌های لازم خودکار جدا و اندازه‌شان با سایت یکی می‌شود.</p></section>'
      + '<section class="frm"><h4>اندازهٔ نوشته برای همه</h4>' + frmSeg([['s', 'ریز'], ['m', 'معمولی'], ['l', 'درشت'], ['xl', 'خیلی درشت']], fnt.zoom, 'data-fntz') + '<p class="fnt-n">هر کس در تنظیمات خودش می‌تواند عوضش کند.</p></section>');
    uiPaint(m.querySelector('.fnt-b'), '<div class="fnt-h">' + fntSg([['list', 'فهرست'], ['card', 'متن و عدد'], ['print', 'برگهٔ چاپی']], fnt.view, 'data-fntv') + (any ? fntSg([['old', 'فعلی'], ['new', 'تازه']], fnt.cmp, 'data-fntcmp') : '') + '</div><div class="fnt-v" style="font-family:' + esc(fntFam('t')).replace(/"/g, '&quot;') + ';--fz:' + ({s: .92, l: 1.08, xl: 1.16}[fnt.zoom] || 1) + '">' + fntView() + '</div>');
    const f = m.querySelector('.mod-f'), rs = f.querySelector('[data-fntrst]'), go = f.querySelector('[data-fntgo]'), tr = f.querySelector('[data-fnttry]'); rs.hidden = !any; tr.hidden = !fnt.S.t || !dirty; go.disabled = !dirty || (any && !fnt.S.t); m.querySelector('.fnt').classList.toggle('busy', !!fnt.busy); }
  async function fntTake(s, files){ if(!files || !files.length || fnt.busy) return; const me = fnt; me.busy = 1; fntPaint();
    try{ const R = await fntRead(Array.from(files)); if(fnt !== me) return; await fntSeat(s, await fntBuild(R, 0)); me.cmp = 'new'; if(s === 'p') me.view = 'print'; }
    catch(er){ showDialog('warn', 'فونت خوانده نشد', friendlyErr(er)); } finally{ me.busy = 0; if(fnt === me) fntPaint(); } }
  const fntAsk = s => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = '.zip,.woff2,.woff,.ttf,.otf'; i.onchange = () => fntTake(s, i.files); i.click(); };
  /* آزمایش روی همین دستگاه، تا بستن یا تازه کردن صفحه؛ چیزی ذخیره یا فرستاده نمی‌شود */
  const fntCfg = () => { const c = {n: {}, m: {}}; FNT_S.forEach(([s]) => { const x = fnt.S[s]; if(!x) return; c.n[s] = x.name.slice(0, 40); c.m[s] = x.m; c[s] = x.faces.map(f => [f.w, f.link]); }); return c; };
  function fntTrial(){ const c = {m: {}}, U = []; FNT_S.forEach(([s]) => { const x = fnt.S[s]; if(!x) return; c.m[s] = x.m; c[s] = x.faces.map(f => { U.push(f.u); return [f.w, f.u]; }); });
    let e = document.getElementById('pmFontTry'); if(!e){ e = document.createElement('style'); e.id = 'pmFontTry'; } document.head.appendChild(e); e.textContent = window.pmFont.css(c, u => u).replace('html:root', 'html:root:root'); document.documentElement.classList.toggle('pf-h', !!c.h || !!(window.pmFont.cfg() || {}).h);
    let b = document.getElementById('fntBar'); if(!b){ b = document.createElement('div'); b.id = 'fntBar'; document.body.appendChild(b); } b.innerHTML = '<span>آزمایش فونت، فقط روی همین دستگاه</span><button type="button" data-fntback="1">برگشت به فونت سایت</button><button type="button" data-fntend="1">پایان</button>'; moIn(b, 'up'); }
  function fntTrialEnd(){ ['pmFontTry', 'fntBar'].forEach(i => { const e = document.getElementById(i); if(e) e.remove(); }); document.documentElement.classList.toggle('pf-h', !!(window.pmFont.cfg() || {}).h); window.dispatchEvent(new Event('resize')); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fntBar button'); if(!b) return; const keep = fntTrial.st; fntTrialEnd(); if(b.dataset.fntback){ window.acOpen('prj'); acRun('font'); fnt = Object.assign(fnt, keep); fntTry(); fntPaint(); } });
  async function fntSave(btn){ if(fnt.busy || btn.disabled) return; const me = fnt, root = isRootUser(); me.busy = 1; fntPaint(); btn.disabled = true; const t0 = btn.textContent;
    try{ const F = [].concat(...FNT_S.map(([s]) => (me.S[s] || {faces: []}).faces)).filter(f => !f.link); let i = 0;
      /* هر فایل پس از فرستادن یک بار از همان راهی که کاربران می‌گیرند خوانده می‌شود؛ فضایی که اجازهٔ خواندن ندهد همین‌جا معلوم می‌شود */
      for(const f of F){ btn.textContent = 'فرستادن فایل ' + toFa(++i) + ' از ' + toFa(F.length); const l = await uploadAny(new File([f.blob], f.base, {type: f.blob.type}), null, 'font'); let back = null; try{ back = await fntGet(l); }catch(e){} if(!back || back.size !== f.blob.size) throw new Error('فایل فونت فرستاده شد ولی از فضای فایل‌ها خوانده نمی‌شود. «محل نگهداری فایل‌ها» را روی فضای ابری یا فضای سامانه بگذارید.'); f.link = l.split('#')[0] + '#' + encodeURIComponent(f.base.replace(/[^\w.-]/g, '').slice(-24)); }
      const v = {font: me.S.t ? JSON.stringify(fntCfg()) : null, fontZ: me.zoom === 'm' ? null : me.zoom};
      if(root){ await sysRuleSet(v); const R = window.__pmRules || {}; if(R.font || R.fontZ) await coRuleSet({font: null, fontZ: null}); } else await coRuleSet(v);
      fntTrialEnd(); await window.fontSync(); uprefApply(); me.old = fntSig(); shrToast(me.S.t ? 'فونت سایت برای همه عوض شد' : 'ذخیره شد');
    }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } finally{ me.busy = 0; btn.textContent = t0; if(fnt === me){ me.base = fntNow(); fntPaint(); } } }
  const fntNow = () => { const c = getComputedStyle(document.documentElement), g = k => c.getPropertyValue(k).trim(), t = g('--ffa') || FNT_BASE; return {t: t + ',sans-serif', h: (g('--ffh') || t) + ',sans-serif', p: (g('--ffp') || t) + ',sans-serif'}; };
  window.fontOpen = async function(){
    const root = isRootUser(), m = fxModal('fntModal', 'فونت سایت', root ? 'فونت و اندازهٔ نوشته برای همهٔ پروژه‌ها و همهٔ کاربران' : 'فونت و اندازهٔ نوشته برای همهٔ کاربران این پروژه',
      '<div class="fnt"><div class="fnt-a"></div><div class="fnt-b"></div></div><div class="mod-f"><button type="button" class="mini" data-fntrst="1">برگشت به وزیرمتن</button><span class="fnt-sp"></span><button type="button" class="mini" data-fnttry="1">آزمایش روی همین دستگاه</button><button type="button" class="mini go" data-fntgo="1">فعال کردن برای همه</button></div>', true);
    const me = fnt = {S: {t: null, h: null, p: null}, zoom: window.pmRule('fontZ', 'm'), view: 'list', cmp: 'new', base: fntNow(), old: '', busy: 0}; me.old = fntSig();
    m.addEventListener('click', async e => { const g = a => e.target.closest('[' + a + ']'); let b; if(!fnt) return;
      if((b = g('data-fntpick'))) fntAsk(b.dataset.fntpick);
      else if((b = g('data-fntrm'))){ fnt.S[b.dataset.fntrm] = null; fntTry(); fntPaint(); }
      else if((b = g('data-fntfam'))){ const [s, i] = b.dataset.fntfam.split(':'), x = fnt.S[s]; if(+i !== x.at && !fnt.busy){ fnt.busy = 1; fntPaint(); try{ await fntSeat(s, await fntBuild(x.src, +i)); }catch(er){ showDialog('warn', 'فونت خوانده نشد', friendlyErr(er)); } fnt.busy = 0; fntPaint(); } }
      else if((b = g('data-fntz'))){ fnt.zoom = b.dataset.fntz; fntPaint(); }
      else if((b = g('data-fntv'))){ fnt.view = b.dataset.fntv; fntPaint(); }
      else if((b = g('data-fntcmp'))){ fnt.cmp = b.dataset.fntcmp; fntPaint(); }
      else if(g('data-fntrst')){ fnt.S = {t: null, h: null, p: null}; fntTry(); fntPaint(); }
      else if(g('data-fnttry')){ fntTrial.st = {S: fnt.S, zoom: fnt.zoom, view: fnt.view, cmp: fnt.cmp}; fntTrial(); m.remove(); acCloseMe(); }
      else if((b = g('data-fntgo'))) fntSave(b); });
    m.addEventListener('dragover', e => { e.preventDefault(); m.classList.add('fnt-dr'); }); m.addEventListener('dragleave', e => { if(!m.contains(e.relatedTarget)) m.classList.remove('fnt-dr'); });
    m.addEventListener('drop', e => { e.preventDefault(); m.classList.remove('fnt-dr'); fntTake('t', e.dataTransfer.files); });
    fntPaint();
    /* فونت فعال فعلی: از حافظهٔ همین دستگاه، وگرنه از فضای فایل‌ها */
    const c = window.pmFont.cfg(); if(!c) return; me.busy = 1; fntPaint();
    try{ for(const [s] of FNT_S){ if(!(c[s] || []).length) continue; const faces = await Promise.all(c[s].map(async ([w, link]) => ({w, link, base: (attachList(link)[0] || {}).name || '', blob: await (await fetch(await window.pmFont.load(link, fntGet))).blob()}))); if(fnt !== me) return; await fntSeat(s, {name: (c.n || {})[s] || 'فونت سایت', faces, m: (c.m || {})[s]}); } me.old = fntSig(); }
    catch(er){ showDialog('warn', 'فونت فعلی خوانده نشد', friendlyErr(er)); } me.busy = 0; if(fnt === me) fntPaint();
  };
