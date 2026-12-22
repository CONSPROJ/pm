  /* ستون کناری دسکتاپ: «پرکاربرد» (کاشی‌های بخش‌هایی که هر کس بیشتر باز می‌کند) و «اخیر» (آخرین پرونده‌ها و اسناد) */
  const SB_USE = 'siteLogM.sbUse', SB_REC = 'siteLogM.sbRec';
  const sbJ = (k, d) => { try{ return JSON.parse(localStorage.getItem(k) || '') || d; }catch(e){ return d; } };
  function sbUse(key){ if(!key) return; const u = sbJ(SB_USE, {}); u[key] = (u[key] || 0) + 1; try{ localStorage.setItem(SB_USE, JSON.stringify(u)); }catch(e){} try{ window.sbQuickPaint && sbQuickPaint(); }catch(e){} }
  function sbRecent(o){ let L = sbJ(SB_REC, []); const id = o.t + ':' + (o.n || (o.k + '/' + o.id)); L = L.filter(x => (x.t + ':' + (x.n || (x.k + '/' + x.id))) !== id); L.unshift(o); L = L.slice(0, 5);
    try{ localStorage.setItem(SB_REC, JSON.stringify(L)); }catch(e){} try{ window.sbQuickPaint && sbQuickPaint(); }catch(e){} }
  window.sbUse = sbUse; window.sbRecent = sbRecent;
  /* گوشی: کشوی کناری با دکمهٔ ☰ — همهٔ بخش‌ها (فقط آن‌هایی که زبانه‌شان برای این نفر پیداست)، پیام‌ها، کارت‌ها، تم و زبان */
  (function(){
    const head = document.querySelector('.app-head'), page = document.querySelector('.page'); if(!head || !page) return;
    const MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h11M4 17h16"/></svg>';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'drw-btn'; btn.title = 'همهٔ بخش‌ها'; btn.setAttribute('aria-label', 'همهٔ بخش‌ها'); btn.innerHTML = MENU + '<i></i>';
    head.insertBefore(btn, head.firstChild);
    page.classList.add('drw-pg');
    const dw = document.createElement('aside'); dw.className = 'drw'; dw.setAttribute('aria-label', 'بخش‌های سامانه'); document.body.appendChild(dw);
    const catcher = document.createElement('div'); catcher.className = 'drw-catch'; document.body.appendChild(catcher);
    const vis = el => !!el && !el.hidden && el.style.display !== 'none';
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const cnt = id => { const e = document.getElementById(id); return e && !e.hidden && e.textContent.trim() ? e.textContent.trim() : ''; };
    const dotSync = () => { btn.classList.toggle('dot', !!(cnt('msgCount') || (vis(document.getElementById('ibBtn')) && cnt('ibCount')))); };
    setInterval(dotSync, 4000); setTimeout(dotSync, 1500);
    function build(){
      let pj = {}, pjN = 0; try{ pj = window.pjCur() || {}; pjN = window.pjMineList().length; }catch(e){}
      const logo = (document.querySelector('.app-head .brand-logo svg') || {}).outerHTML || '';
      let cv = ''; try{ cv = window.pjCoverOf ? window.pjCoverOf(pj, 'dw-cv') : ''; }catch(e){}
      let i = 0; const st = () => ' style="--i:' + (i++) + '"';
      let h = '<div class="dw-pj"' + st() + '>' + (cv && cv.indexOf('<img') !== -1 ? '<span class="lg dw-ph">' + cv + '</span>' : '<span class="lg">' + logo + '</span>') + '<div><b>' + esc(pj.name || 'سامانه پروژه') + '</b>' + (pjN > 1 ? '<button type="button" data-dwpj="1">تغییر پروژه ▾</button>' : '<small>' + esc(pj.status || 'سامانه پروژه') + '</small>') + '</div></div>';
      h += '<div class="dw-h"' + st() + '>بخش‌ها</div>';
      ['tabHome', 'tabTasks', 'tabAdmin', 'tabFiles', 'tabView', 'tabQr', 'tabAc'].forEach(id => {
        const t = document.getElementById(id); if(!t || t.hidden) return;
        const lb = (t.querySelector('.lb') || {}).textContent || t.dataset.title || ''; if(!lb.trim()) return;
        const ic = (t.querySelector('.ic') || {}).innerHTML || '';
        h += '<button type="button" class="dw-it' + (t.getAttribute('aria-selected') === 'true' ? ' on' : '') + '" data-dwtab="' + id + '"' + st() + '><span class="ic">' + ic + '</span>' + esc(lb.trim()) + '</button>';
      });
      h += '<hr' + st() + '>';
      const ex = [['msgBtn', 'پیام‌ها', 'msgCount'], ['ibBtn', 'دریافتی‌ها', 'ibCount']];
      ex.forEach(([id, t, c]) => { const b = document.getElementById(id); if(!b || b.hidden) return; const n = cnt(c);
        h += '<button type="button" class="dw-it" data-dwbtn="' + id + '"' + st() + '><span class="ic">' + ((b.querySelector('svg') || {}).outerHTML || '') + '</span>' + t + (n ? '<em>' + esc(n) + '</em>' : '') + '</button>'; });
      if(window.thPickHtml) h += '<div class="dw-th"' + st() + '><div class="dw-h">تم</div>' + window.thPickHtml() + '</div>';
      if(document.getElementById('langBtn')) h += '<button type="button" class="dw-it" data-dwbtn="langBtn"' + st() + '><span class="ic"><b style="font-size:11px">EN</b></span>English</button>';
      dw.innerHTML = h;
    }
    let mvT = 0; const R = document.documentElement;
    const open = () => { build(); clearTimeout(mvT); if(!R.classList.contains('drw-mv')) page.style.background = getComputedStyle(document.body).backgroundColor; R.classList.add('drw-mv'); page.style.clipPath = 'inset(' + window.scrollY + 'px 0 ' + Math.max(0, page.offsetHeight - window.scrollY - window.innerHeight) + 'px round 30px)'; void page.offsetWidth; R.classList.add('drw-on'); page.style.transformOrigin = '50% ' + (window.scrollY + window.innerHeight / 2) + 'px'; btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { if(!R.classList.contains('drw-on')) return; R.classList.remove('drw-on'); btn.setAttribute('aria-expanded', 'false'); clearTimeout(mvT); mvT = setTimeout(() => { R.classList.remove('drw-mv'); page.style.clipPath = ''; page.style.transformOrigin = ''; page.style.background = ''; }, 640); };
    window.drwClose = close;
    btn.addEventListener('click', e => { e.stopPropagation(); document.documentElement.classList.contains('drw-on') ? close() : open(); });
    catcher.addEventListener('click', close);
    document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if(window.innerWidth > 640) close(); });
    dw.addEventListener('click', e => {
      const t = e.target.closest('[data-dwtab]'), b = e.target.closest('[data-dwbtn]'), pj = e.target.closest('[data-dwpj]');
      if(!t && !b && !pj) return;
      close();
      setTimeout(() => { try{
        if(t) document.getElementById(t.dataset.dwtab).click();
        else if(b) document.getElementById(b.dataset.dwbtn).click();
        else { document.getElementById('tabHome').click(); setTimeout(() => { const s = document.querySelector('#homeView [data-pjsw]'); if(s) s.click(); }, 450); }
      }catch(er){} }, 260);
    });
  })();
