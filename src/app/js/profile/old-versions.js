  /* ====== نسخه‌های قبلی سایت (مدیر سامانه و پشتیبان فنی) ====== */
  const PMV_K = 'نسخهٔ سایت';
  const pmvTxt = b => { b = String(b || ''); if(b.length < 12) return b; try{ const d = new Date(Date.UTC(+b.slice(0,4), +b.slice(4,6) - 1, +b.slice(6,8), +b.slice(8,10), +b.slice(10,12))); return toFa(isoFa(d.toISOString().slice(0, 10))) + ' · ' + d.toLocaleTimeString('fa-IR', {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran'}); }catch(e){ return b; } };
  window.pmvTxt = pmvTxt;
  const pmvLS = (k, v) => { try{ if(v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){} };
  /* پین سراسری: بعد از ورود یک بار (و هر ۱۰ دقیقه) خوانده و رونوشتش نگه داشته می‌شود */
  /* نسخهٔ گذاشته‌شده برای همه: از کل سامانه یا همین پروژه، هر کدام تازه‌تر است */
  const pmvPin = async () => { const L = (await fxList(PMV_K, true) || []).filter(r => r.id === 'all' && r.o).map(r => r.o).sort((a, b) => (b.at || 0) - (a.at || 0)); return L[0] ? String(L[0].b || '') : ''; };
  async function pmvSync(){
    try{ const b = await pmvPin();
      const old = (function(){ try{ return localStorage.getItem('siteLogM.pinAll') || ''; }catch(e){ return ''; } })();
      if(b !== old){ pmvLS('siteLogM.pinAll', b || null);
        let me = ''; try{ me = localStorage.getItem('siteLogM.pin') || ''; }catch(e){}
        if(!me && window.__pmPinGo) window.__pmPinGo(b); } }catch(e){}
  }
  setTimeout(() => { pmvSync(); setInterval(pmvSync, 600000); }, 6000);
  async function pmVerOpen(){
    const m = fxModal('pmvM', 'نسخه‌های قبلی سایت', 'اگر نسخهٔ تازه مشکلی داشت، یک نسخهٔ قبلی را باز کنید؛ داده‌ها همان است و فقط ظاهر و رفتار برنامه برمی‌گردد', '<div class="fx-wait">در حال دریافت…</div>', true);
    const B = m.querySelector('.fx-bd'); let L = [];
    try{ const r = await fetch(new URL('v/list.json', document.baseURI).href + '?t=' + Date.now(), {cache: 'no-store'}); if(r.ok) L = await r.json(); }catch(e){}
    let all = ''; try{ all = await pmvPin(); }catch(e){}
    const me = (function(){ try{ return localStorage.getItem('siteLogM.pin') || ''; }catch(e){ return ''; } })();
    const cur = window.__pmArch || String((document.querySelector('meta[name="pm-build"]') || {}).content || '');
    
    const paint = () => {
      B.innerHTML = '<div class="pmv-now"><b>اکنون: ' + (window.__pmArch ? 'نسخهٔ ' + esc(pmvTxt(cur)) : 'آخرین نسخه') + '</b>'
        + '<small>' + (all ? 'برای همه روی نسخهٔ ' + esc(pmvTxt(all)) + ' گذاشته شده' : 'همه آخرین نسخه را می‌بینند') + (me && me !== 'latest' ? ' · خودتان: ' + esc(pmvTxt(me)) : '') + '</small>'
        + '<span>' + (me && me !== 'latest' || window.__pmArch ? '<button type="button" class="mini go" data-pmv="me|">برگشت به آخرین نسخه (من)</button>' : '') + (all ? '<button type="button" class="mini" data-pmv="all|">برداشتن برای همه</button>' : '') + '</span></div>'
        + (L.length ? '<div class="pmv-l">' + L.map((x, i) => { const b = String(x.b), on = b === cur;
            return '<div class="pmv-r' + (on ? ' on' : '') + '"><div><b>' + esc(pmvTxt(b)) + (i === 0 ? ' <em>آخرین</em>' : '') + (b === all ? ' <em class="a">برای همه</em>' : '') + '</b><small>' + esc(x.m || '') + '</small></div>'
              + (i === 0 ? '' : '<span><button type="button" class="mini" data-pmv="me|' + esc(b) + '">فقط برای من</button><button type="button" class="mini go" data-pmv="all|' + esc(b) + '">برای همه</button></span>') + '</div>'; }).join('') + '</div>'
          : '<div class="fx-e">هنوز نسخهٔ بایگانی‌شده‌ای نیست؛ از انتشار بعدی، هر نسخه این‌جا می‌آید.</div>')
        + '<small class="wx-nt">نسخهٔ قبلی فقط ظاهر و رفتار برنامه را برمی‌گرداند؛ داده‌ها، اسناد و گزارش‌ها همان است. «برای همه» تا وقتی برداشته نشود برای همهٔ کاربران باز می‌شود.</small>';
      B.querySelectorAll('[data-pmv]').forEach(bt => bt.onclick = async () => { const [who, b] = bt.dataset.pmv.split('|');
        if(who === 'me'){ pmvLS('siteLogM.pin', b || 'latest'); window.__pmPinGo(b) || location.reload(); return; }
        if(b && !(await askConfirm('همه به نسخهٔ قبلی بروند؟', 'همهٔ کاربران از باز کردن بعدی، نسخهٔ ' + pmvTxt(b) + ' را می‌بینند تا وقتی آن را بردارید.', 'برای همه'))) return;
        bt.disabled = true;
        try{ await opsPut(PMV_K, 'all', {b: b || ''}); }catch(e){ bt.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
        all = b || ''; pmvLS('siteLogM.pinAll', all || null); pmvLS('siteLogM.pin', null);
        if(!window.__pmPinGo(all)) paint(); }); };
    paint();
  }
  window.pmVerOpen = pmVerOpen;
