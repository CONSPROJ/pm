  /* ====== چیدمان نوارها (دسکتاپ) ======
     هر کس نوار بالا، و بخش‌های ستون کناری خودش را برمی‌گزیند؛ مدیر در «برای همه» همان را پیش‌فرض می‌گذارد (قاعدهٔ frame، مثل پالت).
     «برای خودم» همان لحظه ذخیره می‌شود؛ «برای همه» اول روی قاب همین صفحه دیده می‌شود (FR.draft) و با دکمه ذخیره می‌شود.
     پنهان کردن فقط ظاهر است: دسترسی کسی عوض نمی‌شود و بخش پنهان از جست‌وجو و چرخ‌دندهٔ پایین ستون باز می‌شود. */
  window.frameCfgOpen = function(md0){
    let isA = false, root = false; try{ isA = isAdminUser(); root = isA && isRootUser(); }catch(e){}
    let mode = isA && md0 === 'all' ? 'all' : 'me', open = '', all = null, drag = '';
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), base = () => Object.assign({}, FR_BASE, frDef());
    const cfg = () => mode === 'all' ? all : frCfg();
    /* برای خودم: فقط چیزی که با پیش‌فرض فرق دارد نگه داشته می‌شود، تا تغییر پیش‌فرض مدیر به بقیه‌اش برسد */
    const put = p => { if(mode === 'all'){ all = Object.assign({}, all, p); FR.draft = all; } else { const m = Object.assign({}, frMine(), p), d = base(); Object.keys(m).forEach(k => { if(same(m[k], d[k])) delete m[k]; }); try{ if(Object.keys(m).length) localStorage.setItem(frMeKey(), JSON.stringify(m)); else localStorage.removeItem(frMeKey()); }catch(e){} }
      frBuild(); draw(); };
    const flip = (k, on) => { const h = new Set(cfg().h || []); on ? h.delete(k) : h.add(k); put({h: Array.from(h)}); };
    const sw = (k, on, t) => '<label class="frc-sw"><input type="checkbox" data-frcsw="' + esc(k) + '"' + (on ? ' checked' : '') + ' aria-label="نمایش ' + esc(t) + '"><i></i></label>';
    const mini = k => '<span class="frc-mn ' + (k === 'day' ? 'md' : 'mt') + '" aria-hidden="true"><u></u><s></s><i></i><i></i><i></i></span>';
    const card = (k, t, d) => { const on = (cfg().top === 'day' ? 'day' : 'tabs') === k; return '<button type="button" role="radio" aria-checked="' + on + '" class="frc-c' + (on ? ' on' : '') + '" data-frctop="' + k + '">' + mini(k) + '<b>' + t + '</b><small>' + d + '</small></button>'; };
    const shp = (k, t, d) => { const on = (cfg().mk === 'pill' ? 'pill' : 'join') === k; return '<button type="button" role="radio" aria-checked="' + on + '" class="frc-c' + (on ? ' on' : '') + '" data-frcmk="' + k + '"><span class="frc-mn ' + (k === 'pill' ? 'mp' : 'mt') + '" aria-hidden="true"><u></u><s></s><i></i><i></i><i></i><em></em></span><b>' + t + '</b><small>' + d + '</small></button>'; };
    const star = x => mode === 'me' ? window.starBtn(x.k[0], x.k.slice(2), 'frc-st') : (() => { const on = (all.pins || []).includes(x.k); return '<button type="button" class="frc-st' + (on ? ' on' : '') + '" data-frcpin="' + esc(x.k) + '" aria-pressed="' + on + '" title="ثابت برای همه" aria-label="ثابت برای همه">' + window.STAR_SVG + '</button>'; })();
    function subs(sec, hid){ return '<div class="frc-sub">' + frTree(sec, true).map(g => { const off = g.k && hid.has(g.k);
      return (g.k ? '<div class="frc-g' + (off ? ' off' : '') + '"><b>' + esc(g.t) + '</b>' + sw(g.k, !off, g.t) + '</div>' : '') + '<div class="frc-is' + (off ? ' off' : '') + '">' + g.L.map(x => '<span class="frc-i' + (hid.has(x.k) ? ' off' : '') + '">' + star(x) + '<b>' + esc(x.t) + '</b>' + sw(x.k, !hid.has(x.k), x.t) + '</span>').join('') + '</div>'; }).join('') + '</div>'; }
    function html(){ const c = cfg(), hid = new Set(c.h || []), S = frSecs(c.o), B = [['pins', mode === 'me' ? 'ثابت‌های من' : 'ثابت‌ها', 'بخش‌های ستاره‌دار؛ بی‌ستاره، پرکاربردها', 'star'], ['recent', 'اخیر', 'پنج پرونده و سند آخر', 'clock']]; if(frSec('ac')) B.push(['ac', 'مدیریت سامانه', 'همیشه در چرخ‌دندهٔ پایین ستون هم هست', 'shield-check']);
      return '<h4 class="frc-h">نوار بالا</h4><div class="frc-cs" role="radiogroup" aria-label="نوار بالا">' + card('tabs', 'زبانه‌های بخش', 'بخش‌های هم‌دسته کنار هم، با یک کلیک') + card('day', 'امروز پروژه', 'تاریخ، هوا، نفرات، عقب‌مانده‌ها و پیشرفت') + '</div>'
        + (c.top === 'day' ? '<div class="frc-cl">' + FR_CELL.map(([k, t]) => '<label><input type="checkbox" data-frcsw="c:' + k + '"' + (hid.has('c:' + k) ? '' : ' checked') + '><span>' + t + '</span></label>').join('') + '</div>' : '')
        + '<h4 class="frc-h">شکل بخش باز</h4><div class="frc-cs" role="radiogroup" aria-label="شکل بخش باز">' + shp('join', 'چسبیده به صفحه', 'بخش باز و صفحه یک‌تکه دیده می‌شوند') + shp('pill', 'کپسول جدا', 'بخش باز داخل نوار می‌ماند') + '</div>'
        + '<h4 class="frc-h">ستون کناری</h4><ol class="frc-l">' + S.map((x, i) => { const home = x.k === 'home', off = hid.has(x.k), T = FR_SUB.includes(x.k), op = open === x.k;
          return '<li class="frc-r' + (off ? ' off' : '') + '" draggable="true" data-frck="' + x.k + '"><span class="frc-dg" aria-hidden="true">⋮⋮</span><i>' + x.ic + '</i><b>' + esc(x.t) + '</b>'
            + (T ? '<button type="button" class="frc-x" data-frcx="' + x.k + '" aria-expanded="' + op + '">زیربخش‌ها' + icon('caret-down') + '</button>' : '') + '<span class="frc-mv"><button type="button" data-frcup="' + x.k + '" aria-label="بالا"' + (i ? '' : ' disabled') + '>' + icon('caret-up') + '</button><button type="button" data-frcdn="' + x.k + '" aria-label="پایین"' + (i < S.length - 1 ? '' : ' disabled') + '>' + icon('caret-down') + '</button></span>'
            + (home ? '<small class="frc-al">همیشه</small>' : sw(x.k, !off, x.t)) + (T && op ? subs(x.k, hid) + (x.k === 'tasks' && mode === 'me' ? '<button type="button" class="mini frc-wl" data-wslay="1">ترتیب دسته‌های خود میز کار</button>' : '') : '') + '</li>'; }).join('')
        + B.map(([k, t, d, ic]) => '<li class="frc-r bx' + (hid.has(k) ? ' off' : '') + '"><i>' + icon(ic) + '</i><b>' + t + '<small>' + d + '</small></b>' + sw(k, !hid.has(k), t) + '</li>').join('') + '</ol>'; }
    const T = isA ? '<div class="pal-md" role="tablist"><button type="button" role="tab" data-frcmd="me">برای خودم</button><button type="button" role="tab" data-frcmd="all">برای همه (پیش‌فرض)</button></div>' : '';
    const m = fxModal('frcM', 'چیدمان نوارها', '', T + '<div class="frc"></div><p class="frc-n">پنهان کردن فقط ظاهر را عوض می‌کند، نه دسترسی را. بخش پنهان از جست‌وجو و چرخ‌دندهٔ پایین ستون باز می‌شود.</p><div class="mod-f"><button type="button" class="mini" data-frcrst="1"></button><button type="button" class="mini go" data-frcok="1"></button></div>', false), B = m.querySelector('.fx-bd'), q = s => m.querySelector(s);
    q('.fx-hd > div').insertAdjacentHTML('beforeend', '<small class="fx-sub"></small>');
    function draw(){ const bx = q('.frc'), sc = B.scrollTop; uiPaint(bx, html()); B.scrollTop = sc; const own = Object.keys(frMine()).length, dirty = mode === 'all' && !same(all, base());
      q('.fx-sub').textContent = mode === 'me' ? 'فقط برای خودت و روی همین دستگاه؛ هر تغییر همان لحظه می‌نشیند.' : root ? 'پیش‌فرض همهٔ پروژه‌ها، برای هر کس که خودش عوضش نکرده باشد.' : 'پیش‌فرض این پروژه، برای هر کس که خودش عوضش نکرده باشد.';
      m.querySelectorAll('[data-frcmd]').forEach(b => { const on = b.dataset.frcmd === mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      const r = q('[data-frcrst]'), k = q('[data-frcok]'); r.textContent = mode === 'me' ? 'برگشت به پیش‌فرض' : 'برگشت به حالت اولیه'; r.disabled = mode === 'me' ? !own : same(all, FR_BASE); k.textContent = mode === 'me' ? 'تمام' : 'ذخیره برای همه'; k.disabled = mode === 'all' && !dirty; }
    const setMode = x => { mode = x; open = ''; all = x === 'all' ? base() : null; FR.draft = all; frBuild(); draw(); };
    const gone = m.remove.bind(m); m.remove = () => { FR.draft = null; frBuild(); gone(); };
    const move = (k, to) => { const o = frSecs(cfg().o).map(x => x.k), i = o.indexOf(k); if(i < 0 || to < 0 || to >= o.length) return; o.splice(i, 1); o.splice(to, 0, k); put({o}); }, at = k => frSecs(cfg().o).findIndex(x => x.k === k);
    B.addEventListener('change', e => { const c = e.target.closest('[data-frcsw]'); if(c) flip(c.dataset.frcsw, c.checked); });
    B.addEventListener('click', async e => { const g = s => e.target.closest(s); let b;
      if((b = g('[data-frcmd]'))){ if(b.dataset.frcmd !== mode) setMode(b.dataset.frcmd); return; }
      if((b = g('[data-frctop]'))){ put({top: b.dataset.frctop}); return; }
      if((b = g('[data-frcmk]'))){ put({mk: b.dataset.frcmk}); return; }
      if((b = g('[data-frcx]'))){ open = open === b.dataset.frcx ? '' : b.dataset.frcx; draw(); return; }
      if((b = g('[data-frcup]'))){ move(b.dataset.frcup, at(b.dataset.frcup) - 1); return; } if((b = g('[data-frcdn]'))){ move(b.dataset.frcdn, at(b.dataset.frcdn) + 1); return; }
      if((b = g('[data-frcpin]'))){ const P = (all.pins || []).slice(), i = P.indexOf(b.dataset.frcpin); i < 0 ? P.push(b.dataset.frcpin) : P.splice(i, 1); put({pins: P}); return; }
      if(g('[data-frcrst]')){ if(mode === 'me'){ try{ localStorage.removeItem(frMeKey()); }catch(er){} frBuild(); draw(); shrToast('چیدمان پیش‌فرض برگشت'); } else put(Object.assign({}, FR_BASE)); return; }
      if(!g('[data-frcok]')) return; if(mode === 'me'){ m.remove(); return; } if(B.dataset.busy) return; B.dataset.busy = '1';
      const v = {}; Object.keys(FR_BASE).forEach(k => { if(!same(all[k], FR_BASE[k])) v[k] = all[k]; }); const s = Object.keys(v).length ? JSON.stringify(v) : null;
      try{ if(root){ await sysRuleSet({frame: s}); if(window.__pmRules && window.__pmRules.frame) await coRuleSet({frame: null}); } else await coRuleSet({frame: s});
        shrToast('پیش‌فرض نوارها برای همه ذخیره شد' + (Object.keys(frMine()).length ? '؛ خودت چیدمان شخصی داری' : '')); draw(); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); }
      delete B.dataset.busy; });
    m.addEventListener('dragstart', e => { const li = e.target.closest('[data-frck]'); drag = li ? li.dataset.frck : ''; }); m.addEventListener('dragover', e => { if(drag) e.preventDefault(); });
    m.addEventListener('drop', e => { const li = e.target.closest('[data-frck]'); if(li && drag && li.dataset.frck !== drag){ e.preventDefault(); move(drag, at(li.dataset.frck)); } drag = ''; });
    const st = () => { if(!m.isConnected){ document.removeEventListener('starchange', st); return; } setTimeout(draw, 0); }; document.addEventListener('starchange', st);
    setMode(mode);
  };
