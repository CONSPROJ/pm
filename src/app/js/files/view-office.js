  /* ====== اکسل، ورد، پاورپوینت و نقشهٔ CAD در پنجرهٔ فایل (viewer.js) ====== */
  /* نمایشگر اکسل (کتابخانهٔ xlsx همین سایت)، ورد (mammoth همین سایت) و پاورپوینت (نمایشگر آنلاین آفیس) */
  const fvLib = (glob, src) => window[glob] ? Promise.resolve(window[glob]) : new Promise((ok, no) => { const ex = document.querySelector('script[data-fvlib="' + glob + '"]');
    const sc = ex || document.createElement('script'); if(!ex){ sc.src = src; sc.dataset.fvlib = glob; document.head.appendChild(sc); }
    sc.addEventListener('load', () => window[glob] ? ok(window[glob]) : no(new Error('کتابخانه بارگذاری نشد'))); sc.addEventListener('error', () => { sc.remove(); no(new Error('کتابخانه بارگذاری نشد')); });
    if(window[glob]) ok(window[glob]); });
  function fvCleanHtml(html){
    const d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    d.querySelectorAll('script, style, iframe, object, embed, link, meta, form').forEach(x => x.remove());
    d.querySelectorAll('*').forEach(el => { Array.from(el.attributes).forEach(at => { const n = at.name.toLowerCase(), v = String(at.value || '');
      if(/^on/.test(n)) el.removeAttribute(at.name);
      else if((n === 'href' || n === 'src' || n === 'xlink:href') && !/^(https?:|data:image\/|#|mailto:)/i.test(v.trim())) el.removeAttribute(at.name); });
      if(el.tagName === 'A'){ el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); } });
    return d.body.firstChild.innerHTML;
  }
  async function fvOfficeOpen(m, a, keep){
    const box = m.querySelector('.fv-office'); const alive = () => fvS === keep && keep.L[keep.i] === a && box.isConnected;
    const fail = msg => { if(!alive()) return; box.innerHTML = '<div class="fv-none"><span class="fv-big">' + esc((a.ext || '').toUpperCase()) + '</span><b>باز نشد</b><small>' + esc(msg) + ' — فایل را دانلود کنید و با برنامهٔ خودش باز کنید.</small>'
      + '<a class="fv-dlbig" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a></div>'; };
    try{
      if(box.classList.contains('fv-on')){
        let u = a.src === 's3' ? await s3Url(a.key, a.name, false, a.slot) : String(a.url || '').split('#')[0];
        if(!/^https:/i.test(u || '')) throw new Error('این فایل نشانی عمومی ندارد');
        if(!alive()) return;
        box.innerHTML = '<iframe class="fv-frame" src="https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(u) + '" title="' + esc(a.name) + '"></iframe>'; return;
      }
      const bytes = await fvBytes(a); if(!alive()) return;
      if(box.classList.contains('fv-wd')){
        const mm = await fvLib('mammoth', 'lib/mammoth-1.8.0.browser.min.js'); if(!alive()) return;
        const r = await mm.convertToHtml({arrayBuffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)}); if(!alive()) return;
        box.innerHTML = '<div class="fv-wdp" dir="auto">' + (fvCleanHtml(r.value || '') || '<p>این سند متنی ندارد.</p>') + '</div>'; return;
      }
      const X = await fvLib('XLSX', 'lib/xlsx-0.18.5.full.min.js'); if(!alive()) return;
      /* CSV فارسی بی‌نشانهٔ کدبندی: اول UTF-8، اگر نشد کدبندی قدیمی ویندوز */
      const csv = /^csv$/i.test(a.ext || ''), tx = csv && (() => { try{ return new TextDecoder('utf-8', {fatal: true}).decode(bytes); }catch(e){ return new TextDecoder('windows-1256').decode(bytes); } })();
      const wb = csv ? X.read(tx, {type: 'string', raw: true}) : X.read(bytes, {type: 'array', cellDates: true, dense: false});
      const names = wb.SheetNames || []; if(!names.length) throw new Error('برگه‌ای در فایل نیست');
      const MAXR = 3000, MAXC = 60;
      const sheetHtml = i => { const ws = wb.Sheets[names[i]]; if(!ws || !ws['!ref']) return '<div class="fv-xe">این برگه خالی است.</div>';
        const R = X.utils.decode_range(ws['!ref']); const cut = R.e.r - R.s.r + 1 > MAXR || R.e.c - R.s.c + 1 > MAXC;
        const R2 = {s: R.s, e: {r: Math.min(R.e.r, R.s.r + MAXR - 1), c: Math.min(R.e.c, R.s.c + MAXC - 1)}};
        const ws2 = Object.assign({}, ws, {'!ref': X.utils.encode_range(R2)});
        let h = X.utils.sheet_to_html(ws2, {header: '', footer: '', editable: false});
        h = fvCleanHtml(h.replace(/^[\s\S]*?(<table[\s\S]*<\/table>)[\s\S]*$/i, '$1'));
        const colH = '<tr class="fv-xh"><th></th>' + Array.from({length: R2.e.c - R2.s.c + 1}, (_, j) => '<th>' + X.utils.encode_col(R2.s.c + j) + '</th>').join('') + '</tr>';
        let rn = R2.s.r; h = h.replace(/<table[^>]*>/i, '<table class="fv-xt">' + colH).replace(/<tr>/gi, () => '<tr><th class="fv-xr">' + (++rn) + '</th>');
        return h + (cut ? '<div class="fv-xe">فقط ' + toFa(Math.min(MAXR, R.e.r - R.s.r + 1)) + ' سطر و ' + toFa(Math.min(MAXC, R.e.c - R.s.c + 1)) + ' ستون اول نشان داده شد؛ برای همه فایل را دانلود کنید.</div>' : ''); };
      /* برگهٔ راست‌به‌چپ (پرچم خود فایل یا متن فارسی در سطرهای اول) راست‌به‌چپ نشان داده می‌شود */
      const dirOf = i => { try{ const v = ((wb.Workbook || {}).Views || [])[0]; if(v && v.RTL) return 'rtl'; const ws = wb.Sheets[names[i]]; let fa = 0, en = 0;
          Object.keys(ws).filter(k => k[0] !== '!').slice(0, 200).forEach(k => { const t = String((ws[k] || {}).v || ''); if(/[\u0600-\u06FF]/.test(t)) fa++; else if(/[A-Za-z]/.test(t)) en++; }); return fa >= en && fa ? 'rtl' : 'ltr'; }catch(e){ return 'ltr'; } };
      box.innerHTML = (names.length > 1 ? '<div class="fv-xtabs" role="tablist">' + names.map((n, i) => '<button type="button" role="tab" data-fvxs="' + i + '"' + (i ? '' : ' class="on"') + '>' + esc(n) + '</button>').join('') + '</div>' : '')
        + '<div class="fv-xw" dir="' + dirOf(0) + '">' + sheetHtml(0) + '</div>';
      box.__show = i => { box.querySelectorAll('[data-fvxs]').forEach(b => b.classList.toggle('on', +b.dataset.fvxs === i)); const w = box.querySelector('.fv-xw'); w.innerHTML = sheetHtml(i); w.dir = dirOf(i); w.scrollTop = 0; w.scrollLeft = 0; };
    }catch(err){ fail(String(err && err.message || err)); }
  }
  /* نقشهٔ DWG/DXF: فایل همین‌جا گرفته و به نقشه‌خوان سایت (cad.html) داده می‌شود */
  function fvCadOpen(fr, a, keep){
    /* دریافت با درصد پیشرفت برای نقشه‌خوان */
    const dlP = p => { try{ fr.contentWindow && fr.contentWindow.postMessage({cadDl: p}, location.origin); }catch(e){} };
    const get = a.src === 's3' ? s3Blob(a) : fetch(attachDownloadUrl(a)).then(async r => { if(!r.ok) throw new Error('fetch');
      const tot = +r.headers.get('content-length') || 0; if(!tot || !r.body) return r.blob();
      const rd = r.body.getReader(), parts = []; let got = 0, last = -1;
      for(;;){ const {done, value} = await rd.read(); if(done) break; parts.push(value); got += value.byteLength; const p = Math.min(99, Math.round(got / tot * 100)); if(p !== last){ last = p; dlP(p); } }
      return new Blob(parts); });
    let ready = false, buf = null;
    const go = () => { if(ready && buf && fvS === keep){ try{ fr.contentWindow.postMessage({cadFile: buf, name: a.name}, location.origin); }catch(e){} buf = null; } };
    window.addEventListener('message', function h(ev){ if(ev.source === fr.contentWindow && ev.data && ev.data.cadReady){ window.removeEventListener('message', h); ready = true;
      /* فهرست فضاهای پروژه برای «ثبت در کارت» */
      try{ const L = window.spCadLocs ? window.spCadLocs() : []; if(L.length) fr.contentWindow.postMessage({cadLocs: L}, location.origin); }catch(e){}
      go(); } });
    if(!window.__cadLinkOn){ window.__cadLinkOn = 1;
      window.addEventListener('message', async ev => { const d = ev.data || {}; if(ev.origin !== location.origin || !d.cadQt || !window.mqFromCad) return;
        const src = ev.source; try{ const n = await window.mqFromCad(d.cadQt.keys || [], d.cadQt.kind); src && src.postMessage({cadQtDone: d.cadQt.i, n}, location.origin); try{ shrToast(n ? toFa(n) + ' ردیف در داده پایهٔ متره ثبت یا به‌روز شد' : 'اندازه‌ای برای متره پیدا نشد'); }catch(e){} }
        catch(e){ src && src.postMessage({cadQtDone: d.cadQt.i, err: (e && e.message) || 'ثبت نشد'}, location.origin); } });
      window.addEventListener('message', async ev => { const d = ev.data || {}; if(ev.origin !== location.origin || !d.cadLink || !window.spCadLink) return;
        const src = ev.source;
        try{ const t = await window.spCadLink(d.cadLink); src && src.postMessage({cadLinked: d.cadLink.k, t, kind: d.cadLink.kind, i: d.cadLink.i}, location.origin); try{ shrToast('مساحت در کارت «' + t + '» ثبت شد'); }catch(e){} }
        catch(err){ let msg = ''; try{ msg = friendlyErr(err); }catch(e){ msg = String(err && err.message || err); } src && src.postMessage({cadLinkErr: 1, i: d.cadLink.i, msg}, location.origin); } }); }
    get.then(b => b.arrayBuffer()).then(x => { buf = x; go(); }).catch(() => {});
  }
