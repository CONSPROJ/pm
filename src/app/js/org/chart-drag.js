  /* کشیدن و رها کردن (با اشاره‌گر؛ موس و لمس): سرپرست تازه */
  (function(){
    let st = null;
    const isUnder = (a, b, P) => { let x = b, g = 0; while(x && g++ < 30){ if(nameKey(x) === nameKey(a)) return true; x = ogParentOf(x, P); } return false; };
    const tgAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('.og-edit [data-ogk]:not([data-ogk^="a:"])') : null; };
    /* زنجیرهٔ بالادستِ یک کلید (برای جلوگیری از گذاشتن کسی زیر زیرمجموعهٔ خودش) */
    const upOf = key => { if(/^g:/.test(key)){ const k = key.slice(2), u = (og.nodes.get('gp:' + k) || {}).up || ''; return u || (k === 'emp' || k === 'root' ? '' : 'g:emp'); }
      if(/^x:/.test(key)) return (og.nodes.get(key.slice(2)) || {}).up || ''; if(/^e:/.test(key)) return (og.nodes.get('o:' + key.slice(2)) || {}).up || '';
      if(/^p:/.test(key)){ const n = ogPeople().find(z => 'p:' + nameKey(z) === key); if(!n) return ''; const u = (og.per.get(nameKey(n)) || {}).up || ''; if(/^[exg]:/.test(u)) return u; const pp = ogParentOf(n, ogPeople()); return pp ? 'p:' + nameKey(pp) : ''; } return ''; };
    const under = (src, key) => { let k = key, g = 0; while(k && g++ < 40){ if(k === src) return true; k = upOf(k); } return false; };
    document.addEventListener('pointerdown', e => { if(e.button !== 0) return;
      /* قاب گروه اصلی هم از سربرگش کشیده می‌شود (جز کل پروژه) */
      const fl = e.target.closest && e.target.closest('.og-edit .ogc-frl');
      const fr = fl && fl.closest('.ogc-fr[data-ogk^="g:"]');
      if(fr && fr.dataset.ogk !== 'g:root' && !e.target.closest('button')){ st = {n: '', k: fr.dataset.ogk, card: fr, x: e.clientX, y: e.clientY, on: false, ghost: null, tg: null, grp: true}; return; }
      const c = e.target.closest && e.target.closest('.og-edit .ogc-n[data-ogk], .og-edit .ogc-team[data-ogk]'); if(!c || e.target.closest('button')) return;
      if(ogTeamLead() && !ogInMine(c.dataset.ogk)) return;
      st = {n: c.dataset.ogn || '', k: c.dataset.ogk, card: c, x: e.clientX, y: e.clientY, on: false, ghost: null, tg: null}; });
    document.addEventListener('pointermove', e => { if(!st) return;
      if(!st.on){ if(Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return; st.on = true; st.card.classList.add('og-drag');
        const g = st.grp ? Object.assign(document.createElement('div'), {className: 'ogc-n og-ghost', innerHTML: '<b>' + esc((st.card.querySelector('.ogc-frl b') || {}).textContent || 'گروه') + '</b><small>گروه</small>'}) : st.card.cloneNode(true); if(!st.grp) g.className = 'ogc-n og-ghost'; g.removeAttribute('data-ogn'); document.body.appendChild(g); st.ghost = g; document.body.classList.add('og-dragging'); }
      e.preventDefault();
      st.ghost.style.left = (e.clientX + 12) + 'px'; st.ghost.style.top = (e.clientY + 12) + 'px';
      let tg = tgAt(e.clientX, e.clientY); if(tg && (tg.dataset.ogk === st.k || (st.grp && st.card.contains(tg)) || under(st.k, tg.dataset.ogk) || (st.n && tg.dataset.ogn && isUnder(st.n, tg.dataset.ogn, ogPeople())))) tg = null;
      if(tg !== st.tg){ if(st.tg) st.tg.classList.remove('og-over', 'og-rel-sup', 'og-rel-peer', 'og-rel-sub'); if(tg) tg.classList.add('og-over'); if(tg || !st.keep) st.tg = tg; }
      /* شخص روی کارت شخص دیگر: بالای کارت = بالادستِ او، دو لبهٔ کناری = هم‌ترازِ او، وسط و پایین = زیردستِ او */
      if(st.n && st.tg && st.tg.dataset.ogn){ const r = st.tg.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
        const rel = fy < 0.3 ? 'sup' : (fx < 0.2 || fx > 0.8) ? 'peer' : 'sub'; if(rel !== st.rel){ st.rel = rel; st.tg.classList.remove('og-rel-sup', 'og-rel-peer', 'og-rel-sub'); st.tg.classList.add('og-rel-' + rel); } }
      else st.rel = ''; }, {passive: false});
    const end = async e => { if(!st) return; const S = st; st = null;
      /* هدف رها کردن پیش از برداشتن حالت کشیدن خوانده می‌شود؛ با پنهان شدن نوار «سطح اول» صفحه جابه‌جا می‌شد و کارت زیر نفر دیگری می‌رفت */
      if(S.ghost) S.ghost.style.display = 'none';
      { const t2 = tgAt(e.clientX, e.clientY); if(t2 && t2.dataset.ogk !== S.k && !under(S.k, t2.dataset.ogk) && !(S.grp && S.card.contains(t2))) S.tg = t2; }
      if(S.ghost) S.ghost.remove(); S.card.classList.remove('og-drag'); document.body.classList.remove('og-dragging'); if(S.tg) S.tg.classList.remove('og-over', 'og-rel-sup', 'og-rel-peer', 'og-rel-sub');
      if(S.tg && !S.tg.isConnected) S.tg = document.querySelector('.og-edit [data-ogk="' + CSS.escape(S.tg.dataset.ogk) + '"]');
      if(!S.on || !S.tg) return;
      S.card.__noClick = Date.now();
      await doMove(S); };
    /* همان منطق رها کردن، برای کشیدن و برای «انتقال به…» */
    const doMove = async S => {
      if(S.n && S.tg.dataset.ogn && (S.rel === 'sup' || S.rel === 'peer') && !(ogTeamLead() && !ogInMine(S.tg.dataset.ogk, true))){
        try{ await ogRelSet(S.n, S.tg.dataset.ogn, S.rel); ogRepaintChart(); try{ shrToast(S.n + (S.rel === 'sup' ? ' بالادستِ ' : ' هم‌ترازِ ') + S.tg.dataset.ogn + ' شد'); }catch(er){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
      if(ogTeamLead() && (S.grp || !ogInMine(S.tg.dataset.ogk, true))){ try{ shrToast('فقط داخل تیم خودتان جابه‌جا کنید'); }catch(er){} return; }
      const tk = S.tg.dataset.ogk, root = tk === 'g:root';
      /* گرهٔ آزاد یا فرد بیرونی (کارفرما، مشاور…): زیر هر کارت یا قاب */
      if(!S.n){
        try{
          if(/^g:/.test(S.k)){
            /* گروه اصلی زیر گروه/شخص/طرف دیگر؛ رها کردن روی کارفرما یا کل پروژه = سر جای پیش‌فرض */
            const id = 'gp:' + S.k.slice(2), back = tk === 'g:emp' || root;
            await ogSaveRow(OG_NODE_KIND, id, back ? null : {up: tk}); if(back) og.nodes.delete(id); else og.nodes.set(id, {up: tk});
            ogRepaintChart(); try{ shrToast(back ? 'گروه به جای پیش‌فرض برگشت' : 'گروه جابه‌جا شد'); }catch(er){}
            return;
          }
          /* سرفصل خودکار رشته: با رها کردن، سرفصل واقعی ساخته می‌شود و افرادش زیر آن می‌روند */
          if(/^a:/.test(S.k)){ const d = S.k.split(':').slice(2).join(':'), id = 'n' + Date.now().toString(36), nd = {n: d, r: '', up: root ? 'g:' + S.k.split(':')[1] : tk, team: 1, disc: d};
            await ogSaveRow(OG_NODE_KIND, id, nd); og.nodes.set(id, nd);
            for(const n of String(S.card.dataset.ogan || '').split('|').filter(Boolean)){ const cur = og.per.get(nameKey(n)) || {}, o = {side: cur.side || '', up: 'x:' + id, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); }
            ogRepaintChart(); try{ shrToast('سرفصل «' + d + '» جابه‌جا شد'); }catch(er){} return; }
          if(/^x:/.test(S.k)){ const id = S.k.slice(2), x = Object.assign({}, og.nodes.get(id) || {}, {up: tk}); await ogSaveRow(OG_NODE_KIND, id, x); og.nodes.set(id, x); }
          else{ const id = 'o:' + S.k.slice(2), o = Object.assign({}, og.nodes.get(id) || {}); if(root) delete o.up; else o.up = tk; const has = o.d || o.hide || o.up;
            await ogSaveRow(OG_NODE_KIND, id, has ? o : null); if(has) og.nodes.set(id, o); else og.nodes.delete(id); }
          ogRepaintChart(); try{ shrToast('جابه‌جا شد'); }catch(er){}
        }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
        return;
      }
      const n = S.n, up = S.tg.dataset.ogn || (root ? '' : tk);
      /* رها کردن روی قاب یک گروه (کارفرما، مشاور، پیمانکار، مالک، تیم پروژه): رنگ و گروه شخص همان گروه می‌شود؛ برای عضو تیم بیرونی یعنی نوع تیمش */
      let gside = ''; { const m = /^g:(pm|emp|own|cons|ctr)$/.exec(tk || ''); if(m && !S.tg.dataset.ogn) gside = m[1]; }
      if(gside){ let r = 'skip'; try{ r = await window.coSideApply(n, gside); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); return; } if(r === 'cancel') return; if(r === 'ok') gside = ''; }
      const cur = og.per.get(nameKey(n)) || {}; const o = {side: gside || cur.side || '', up, fl: cur.fl || []};
      const has = o.side || o.up || (o.fl && o.fl.length);
      try{ await ogSaveRow(OG_PER_KIND, n, has ? o : null); if(has) og.per.set(nameKey(n), Object.assign({n}, o)); else og.per.delete(nameKey(n)); ogRepaintChart();
        try{ shrToast(up ? n + ' جابه‌جا شد' : 'سرپرست ' + n + ' خودکار شد'); }catch(er){} }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } };
    /* «انتقال به…» — بدون کشیدن (به‌ویژه در گوشی): فهرست جاهای مجاز با جست‌وجو؛ برای شخص روی شخص: زیرمجموعه، هم‌سطح یا بالادست */
    window.ogMovePick = function(k){
      const src = document.querySelector('.og-edit [data-ogk="' + CSS.escape(k) + '"]'); if(!src) return;
      if(ogTeamLead() && !ogInMine(k)){ try{ shrToast('فقط تیم زیر خودتان را می‌توانید جابه‌جا کنید'); }catch(er){} return; }
      const sn = src.dataset.ogn || '', grp = /^g:/.test(k);
      const txt = (el, q) => String(((el.querySelector(q) || {}).textContent) || '').trim();
      const srcT = grp ? (txt(src, '.ogc-frl b') || txt(src, 'b')) : txt(src, 'b');
      const seen = new Set([k]), T = [];
      document.querySelectorAll('.og-edit .ogc [data-ogk]').forEach(el => { const tk = el.dataset.ogk; if(seen.has(tk) || /^a:/.test(tk)) return;
        if(under(k, tk) || (grp && src.contains(el)) || (sn && el.dataset.ogn && isUnder(sn, el.dataset.ogn, ogPeople()))) return;
        if(ogTeamLead() && !ogInMine(tk, true)) return; seen.add(tk);
        const isG = /^g:/.test(tk), isRoot = tk === 'g:root', team = el.classList.contains('ogc-team');
        const nm = isRoot ? 'سطح اول چارت' : isG ? (txt(el, '.ogc-frl b') || txt(el, 'b')) : txt(el, 'b'), sub = isRoot ? 'زیر خود پروژه' : isG ? 'گروه' : team ? 'سرفصل' : (txt(el, 'small') || '');
        if(!nm) return; T.push({tk, nm, sub, cat: isRoot ? 0 : isG ? 1 : team ? 2 : 3, per: !!el.dataset.ogn, sc: (el.style.getPropertyValue('--sc') || '').trim()}); });
      T.sort((a, b) => a.cat - b.cat);
      const CAT = ['', 'گروه‌های چارت', 'سرفصل‌ها', 'افراد و کارت‌ها'];
      const row = x => '<div class="ogmv-r" data-ogmvq="' + esc((x.nm + ' ' + x.sub).toLowerCase()) + '">'
        + (x.cat >= 3 ? avatarHtml(x.nm, 'sm', true) : '<i class="ogmv-ic c' + x.cat + '"' + (x.sc ? ' style="--sc:' + esc(x.sc) + '"' : '') + '></i>') + '<span class="ogmv-t"><b>' + esc(x.nm) + '</b>' + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>'
        + '<span class="ogmv-a' + (sn && x.per ? ' m3' : '') + '">' + (sn && x.per ? '<button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="sub">زیرمجموعه</button><button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="peer">هم‌سطح</button><button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="sup">بالادست</button>'
          : '<button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="sub">' + (x.cat === 0 ? 'انتقال' : 'زیر این') + '</button>') + '</span></div>';
      let html = '<input type="search" class="ogmv-q" placeholder="جست‌وجوی نام، سمت یا گروه…" autocomplete="off"><div class="ogmv-l">', last = -1;
      T.forEach(x => { if(x.cat !== last && x.cat){ html += '<div class="ogmv-h">' + CAT[x.cat] + '</div>'; } last = x.cat; html += row(x); });
      html += '</div>' + (T.length ? '' : '<div class="empty">جای مجازی برای انتقال نیست.</div>');
      const m = fxModal('ogMvM', 'انتقال «' + esc(srcT || 'کارت') + '»', 'جای تازه را انتخاب کنید؛ زیرمجموعه‌های خودش هم همراهش می‌آیند', html);
      const B = m.querySelector('.fx-bd'), q = B.querySelector('.ogmv-q');
      q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); B.querySelectorAll('.ogmv-r').forEach(r => { r.hidden = !!v && r.dataset.ogmvq.indexOf(v) === -1; });
        B.querySelectorAll('.ogmv-h').forEach(h => { let x = h.nextElementSibling, any = false; while(x && !x.classList.contains('ogmv-h')){ if(!x.hidden) any = true; x = x.nextElementSibling; } h.hidden = !any; }); });
      B.addEventListener('click', async e => { const b = e.target.closest('[data-ogmvto]'); if(!b) return;
        const tg = document.querySelector('.og-edit [data-ogk="' + CSS.escape(b.dataset.ogmvto) + '"]'); if(!tg){ m.remove(); return; }
        const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove();
        B.querySelectorAll('button').forEach(x => { x.disabled = true; });
        await doMove({n: sn, k, card: src, grp, tg, rel: b.dataset.ogmvrel === 'sub' ? '' : b.dataset.ogmvrel, on: true}); m.remove(); });
      try{ if(!window.matchMedia('(max-width:640px)').matches) q.focus(); }catch(e){}
    };
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogmv]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.ogMovePick(b.dataset.ogmv); }, true);
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', () => { if(st){ if(st.ghost) st.ghost.remove(); st.card.classList.remove('og-drag'); document.body.classList.remove('og-dragging'); st = null; } });
  })();
  /* بعد از باز شدن، چارت روی ریشه وسط‌چین می‌شود */
  /* تا کاربر خودش بزرگ‌نمایی نکرده، کل چارت در پهنای صفحه جا می‌شود */
  function ogCenter(){ requestAnimationFrame(() => { const c = document.querySelector('#ogDeskBody .ogc') || document.querySelector('#reportView .ogc'), z = c && c.querySelector('.ogc-z'); if(!c || !z) return;
    if(!og.zUser){ z.style.zoom = 1; const zr = z.getBoundingClientRect(), fw = (c.clientWidth - 34) / Math.max(z.scrollWidth, zr.width), fh = og.fs ? (c.clientHeight - 24) / Math.max(z.scrollHeight, zr.height, z.firstElementChild ? z.firstElementChild.getBoundingClientRect().height : 0) : 9; const f = og.fs ? Math.max(.35, Math.min(1, fw, fh)) : Math.max((window.innerWidth || 0) >= 900 ? .8 : .45, Math.min(1, fw)); og.z = Math.round(f * 100) / 100; z.style.zoom = og.z; const zi = document.querySelector('#reportView .ogc-zm i'); if(zi) zi.textContent = toFa(Math.round(og.z * 100)) + '٪'; }
    const d = c.scrollWidth - c.clientWidth; if(d > 0){ c.scrollLeft = -d / 2; if(c.scrollLeft === 0) c.scrollLeft = d / 2; } }); }
  window.ogCenter = ogCenter;
  function ogPerFormHtml(n, P){
    const I = ogPersonInfo(n), F = spFloors();
    return '<div class="ogp-f og-pf" data-ogpform="' + esc(n) + '">'
      + (function(){ let h = ''; try{ h = window.roleSelHtml(ogRoleOf(n) || ''); }catch(e){} return h ? '<label><u>سمت در این پروژه</u>' + h.replace('<select class="u-role"', '<select class="u-role" data-ogpf="role" data-nons="1" data-was="' + esc(ogRoleOf(n) || '') + '"') + '</label>' : ''; })()
      /* نوع دسترسی و تیم: همان جزء مشترک «نوع دسترسی» (تیم اصلی / تیم بیرونی) — جای انتخاب تیم جدا */
      + (function(){ let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm || isAdminName(n)) return ''; let L = 3; try{ L = lvStored(n) || 3; }catch(e){}
          return '<div class="ogp-acc"><u>نوع دسترسی</u><span class="lv-selw"><select data-ogpf="acc" data-nons="1" data-acc-who="' + esc(n) + '" data-was="' + esc(String(L)) + '">' + window.lvOptGroups(L, n) + '</select></span></div>'; })()
      + '<label><u>سرپرست مستقیم</u><select data-ogpf="up" data-nons="1"><option value="">خودکار از سمت</option>' + P.filter(x => nameKey(x) !== nameKey(n)).map(x => '<option value="' + esc(x) + '"' + (nameKey(I.up) === nameKey(x) ? ' selected' : '') + '>' + esc(x) + (ogRoleOf(x) ? ' — ' + esc(ogRoleOf(x)) : '') + '</option>').join('') + '</select></label>'
      + (function(){ const co = window.extPartyOf ? window.extPartyOf(n) : '';
          /* عضو تیم بیرونی: گروه چارت از نوع تیمش می‌آید و جدا انتخاب نمی‌شود (یک منبع) */
          if(co){ const t0 = window.coTypeOf(co); return '<label><u>تیم / گروه در چارت <em>نوع تیم «' + esc(co) + '»؛ عوض کردنش برای همهٔ اعضای این تیم است</em></u><select data-ogpf="side" data-nons="1" data-cosd="' + esc(t0) + '">' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (k === t0 ? ' selected' : '') + '>' + (k === 'pm' ? t + ' (برگشت به تیم اصلی)' : t) + '</option>').join('') + '</select></label>'; }
          return '<label><u>تیم / گروه در چارت</u><select data-ogpf="side" data-nons="1"><option value="">خودکار از سمت</option>' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + ((og.per.get(nameKey(n)) || {}).side === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'; })()
      + '<div class="og-fl"><u>محدودهٔ طبقات <small>برای سرپرست طبقات؛ خالی = کل پروژه</small></u><div>' + F.map(f => '<button type="button" data-ogfl="' + esc(f.key) + '" class="' + (I.fl.indexOf(f.key) !== -1 ? 'on' : '') + '">' + esc(f.label.replace(/^طبقهٔ\s*/, '')) + '</button>').join('') + '</div></div>'
      + (function(){ const lv = ogLvOf(n), L = ogLevels(), R = ogRelCfg(), cur = +R.lv[nameKey(n)] || 0, a = L[lv.i - 1] || {};
          return '<label class="og-lvf"><u>سطح سازمانی <em>' + (cur ? '' : 'خودکار: ' + esc(lv.t)) + '</em></u><select data-ogpf="lv" data-nons="1"><option value="0">خودکار از جایگاه در چارت</option>'
            + L.map((x, i) => '<option value="' + (i + 1) + '"' + (cur === i + 1 ? ' selected' : '') + '>' + toFa(i + 1) + ' · ' + esc(x.n) + '</option>').join('') + '</select>'
            + (a.d ? '<small class="og-lvd">' + esc(a.d) + (a.lim ? ' · سقف تأیید ' + esc(toFa(Number(a.lim).toLocaleString('en'))) + ' ریال' : '') + '</small>' : '') + '</label>'; })()
      + (function(){ const O = ogOvOf(n), B2 = ogOvBy(n); if(!O.length && !B2.length) return '';
          const chip = (k, a, b) => '<span class="og-ovc">' + esc(ogNameOfKey(k)) + '<button type="button" data-ogovdel="' + esc(a) + '" data-ogovto="' + esc(b) + '" aria-label="برداشتن نظارت">×</button></span>';
          return '<div class="og-ovl">' + (O.length ? '<div><u>ناظرانِ او</u><div>' + O.map(k => chip(k, k, nameKey(n))).join('') + '</div></div>' : '')
            + (B2.length ? '<div><u>ناظرِ این افراد است</u><div>' + B2.map(k => chip(k, nameKey(n), k)).join('') + '</div></div>' : '') + '</div>'; })()
      + '<div class="og-rel"><u>رابطه با دیگری <small>یک نفر را انتخاب کنید و رابطه را بزنید؛ «ناظر» یعنی نظارت کارکردی بدون سرپرستی مستقیم</small></u>'
      +   '<select data-ogrelx="1" data-nons="1"><option value="">انتخاب شخص…</option>' + P.filter(x => nameKey(x) !== nameKey(n)).map(x => '<option value="' + esc(x) + '">' + esc(x) + (ogRoleOf(x) ? ' — ' + esc(ogRoleOf(x)) : '') + '</option>').join('') + '</select>'
      +   '<span><button type="button" class="mini" data-ogrel="sub">زیردستِ او</button><button type="button" class="mini" data-ogrel="peer">هم‌ترازِ او</button><button type="button" class="mini" data-ogrel="sup">بالادستِ او</button><button type="button" class="mini" data-ogrel="ovr">ناظرِ او</button><button type="button" class="mini" data-ogrel="ovd">زیر نظارت او</button></span></div>'
      + '<div class="og-acts"><button type="button" class="mini" data-ogsup="p:' + esc(nameKey(n)) + '" data-ogsupn="' + esc(n) + '">+ بالادست تازه</button>'
      + ((og.per.get(nameKey(n)) || {}).hide ? '<button type="button" class="mini go" data-ogphide="' + esc(n) + '" data-v="0">برگرداندن به چارت</button>' : '<button type="button" class="mini bad" data-ogphide="' + esc(n) + '" data-v="1">برداشتن از چارت</button>') + '</div>'
      + '<div class="ogp-fa"><button type="button" class="mini go" data-ogpsave="1">ذخیره</button><button type="button" class="mini" data-ogcancel="1">انصراف</button></div></div>';
  }
  /* تغییر رابطهٔ دو نفر در چارت: زیردست، هم‌تراز (همان سرپرست) یا بالادست (اگر او قبلاً بالای این شخص بود، جابه‌جا می‌شوند) */
  async function ogRelSet(n, x, rel){
    /* ناظر — بی‌تغییر در سرپرستی؛ ovr = n ناظرِ x، ovd = x ناظرِ n */
    if(rel === 'ovr' || rel === 'ovd'){ const a = nameKey(rel === 'ovr' ? n : x), b = nameKey(rel === 'ovr' ? x : n), R = ogRelCfg();
      R.ov = Object.assign({}, R.ov); R.ov[a] = (R.ov[a] || []).filter(k => k !== b).concat([b]); if(R.ov[b]) R.ov[b] = R.ov[b].filter(k => k !== a); await ogRelCfgSave(R); return; }
    const P = ogPeople();
    const upKey = m => { const u = (og.per.get(nameKey(m)) || {}).up || ''; if(u) return u; return ogParentOf(m, P) || ''; };
    /* بی‌بالادست = رأس گروه خودش (صریح)، نه «خودکار از سمت» که ممکن است دوباره همان زیردست قبلی را بالادست کند و حلقه بسازد */
    const setUp = async (m, up) => { const cur = og.per.get(nameKey(m)) || {}; if(!up){ try{ up = 'g:' + ((ogPersonInfo(m) || {}).side || 'pm'); }catch(e){ up = 'g:pm'; } } const o = {side: cur.side || '', up: up || '', fl: cur.fl || []}; const has = o.side || o.up || (o.fl && o.fl.length);
      await ogSaveRow(OG_PER_KIND, m, has ? o : null); if(has) og.per.set(nameKey(m), Object.assign({n: m}, o)); else og.per.delete(nameKey(m)); };
    const isAnc = (a, b) => { let k = b, g = 0; while(k && g++ < 30){ const u = upKey(k); if(!u || /^[exg]:/.test(u)) return false; if(nameKey(u) === nameKey(a)) return true; k = u; } return false; };
    if(rel === 'sub'){ if(isAnc(n, x)) await setUp(x, upKey(n)); await setUp(n, x); }
    else if(rel === 'peer'){ const u = upKey(x); if(u && !/^[exg]:/.test(u) && nameKey(u) === nameKey(n)) await setUp(x, upKey(n)); await setUp(n, nameKey(upKey(x)) === nameKey(n) ? upKey(n) : upKey(x)); }
    else if(rel === 'sup'){ if(isAnc(x, n)) await setUp(n, upKey(x)); await setUp(x, n); }
  }
  window.ogChartHtml = ogChartHtml;
  window.ogPersonInfo = ogPersonInfo;
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const ps = t.closest('[data-ogpos]'); if(ps){ og.lib = false; og.sel = ps.dataset.ogpos; og.ed = ''; og.pm = ''; try{ permRepaint(); }catch(err){} return; }
    const pmb = t.closest('[data-ogpm]'); if(pmb){ og.pm = og.pm === pmb.dataset.ogpm ? '' : pmb.dataset.ogpm; try{ permRepaint(); }catch(err){} return; }
    const ed = t.closest('[data-ogedit]'); if(ed){ og.ed = og.ed === ed.dataset.ogedit ? '' : ed.dataset.ogedit; try{ permRepaint(); }catch(err){} return; }
    if(t.closest('[data-ognew]')){ og.sel = ''; og.ed = '__new'; const det = document.querySelector('.pp-d'); if(det) det.innerHTML = '<div class="pp-h" style="--sc:' + OG_SC.pm + '"><span class="pp-ic">+</span><div class="pp-ht"><b>سمت تازه</b><span class="pp-ch"><i>نام، طرف، واحد و سمت بالادست را تعیین کنید</i></span></div></div>' + ogPosFormHtml({n: '', side: 'pm'}); return; }
    if(t.closest('[data-ogcancel]')){ og.ed = ''; og.pm = ''; try{ permRepaint(); }catch(err){} ogRepaintChart(); return; }
    const tp = t.closest('[data-ogtpl]'); if(tp){ const x = ogPos(tp.dataset.ogtpl); if(!x) return; tp.disabled = true;
      try{ await ogApplyTpl([x]); permRepaint(); }catch(err){ tp.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const tpa = t.closest('[data-ogtplall]'); if(tpa){ tpa.disabled = true; try{ const n = await ogApplyTpl(ogTplMissing()); shrToast(toFa(n) + ' اجازه از قالب‌های پیشنهادی روشن شد'); permRepaint(); }catch(err){ tpa.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const sv = t.closest('[data-ogsave]'); if(sv){ const f = sv.closest('[data-ogform]'), v = k => String((f.querySelector('[data-ogf="' + k + '"]') || {}).value || '').trim();
      const n = v('n'); if(!n){ showDialog('warn', 'نام سمت', 'نام سمت را بنویسید.'); return; }
      const old = f.dataset.ogform, prev = og.pos.get(old) || {}, o = Object.assign({}, prev, {side: v('side') || 'pm', dept: v('dept'), up: v('up') === n ? '' : v('up')}); o.tier = +v('tier') || tierGuess(n, v('side') || 'pm'); delete o.us; if(v('us') && (v('side') || 'pm') === 'cons') o.us = v('us');
      { const ih = f.querySelector('[data-ogf="inh"]'); if(ih) o.inh = !!ih.checked; }
      const cpFrom = v('cp');
      { const on = parseInt(toEn(v('o')), 10); if(!isNaN(on)) o.o = on; }
      const base = OG_DEF.find(d => d.n === n); if(!base) o.tpl = (og.pos.get(old) || {}).tpl || [];
      sv.disabled = true;
      try{ if(old && old !== n && !OG_DEF.some(d => d.n === old)){ await ogSaveRow(OG_POS_KIND, old, null); og.pos.delete(old); await permPosRenamed(old, n); }
        await ogSaveRow(OG_POS_KIND, n, o); og.pos.set(n, o); og.sel = n; og.ed = ''; ogDescC = null;
        /* سمت تازه: اجازه‌ها از سمت مشابه رونوشت می‌شود */
        if(cpFrom && cpFrom !== n){ const ks = PERM_CAPS.map(c => c.k).filter(k => permRolesOf(k).indexOf(cpFrom) !== -1 && permRolesOf(k).indexOf(n) === -1);
          for(let i = 0; i < ks.length; i += 6) await Promise.all(ks.slice(i, i + 6).map(k => permRoleSave(k, permRolesOf(k).concat([n])))); } ogLoad({[OG_POS_KIND]: Array.from(og.pos.entries()).map(([k, x]) => k + '¦' + JSON.stringify(x)), [OG_PER_KIND]: Array.from(og.per.values()).map(x => x.n + '¦' + JSON.stringify({side: x.side, up: x.up, fl: x.fl}))}); permRepaint(); }
      catch(err){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const dl = t.closest('[data-ogdel]'); if(dl){ if(!(await askConfirm('حذف سمت', '«' + dl.dataset.ogdel + '» از فهرست سمت‌ها برداشته می‌شود. سمت افرادی که این سمت را دارند دست نمی‌خورد.', 'حذف'))) return;
      try{ await ogSaveRow(OG_POS_KIND, dl.dataset.ogdel, null); og.pos.delete(dl.dataset.ogdel); ogDescC = null; og.sel = ''; og.ed = ''; permRepaint(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    /* چارت: ویرایش سرپرست، طرف و محدودهٔ هر نفر */
    const pr = null; if(pr){ const n = pr.dataset.ogper; og.ed = og.ed === 'p:' + n ? '' : 'p:' + n; ogRepaintChart(); const eb = document.querySelector('#reportView .ogc-ed'); if(eb) eb.scrollIntoView({block: 'nearest', behavior: 'smooth'}); return; }
    const fl = t.closest('[data-ogfl]'); if(fl){ fl.classList.toggle('on'); return; }
    const od = t.closest('[data-ogovdel]'); if(od){ const R = ogRelCfg(), a = od.dataset.ogovdel, b = od.dataset.ogovto; R.ov = Object.assign({}, R.ov); R.ov[a] = (R.ov[a] || []).filter(k => k !== b);
      try{ await ogRelCfgSave(R); const c = od.closest('.og-ovc'); if(c) c.remove(); ogRepaintChart(); try{ shrToast('نظارت برداشته شد'); }catch(e2){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const rb = t.closest('[data-ogrel]'); if(rb){ const f = rb.closest('[data-ogpform]'), n = f.dataset.ogpform, x = (f.querySelector('[data-ogrelx]') || {}).value || '';
      if(!x){ try{ shrToast('اول شخص را انتخاب کنید'); }catch(er){} return; }
      rb.disabled = true;
      try{ await ogRelSet(n, x, rb.dataset.ogrel); og.ed = ''; og.pm = ''; ogRepaintChart(); try{ permRepaint(); }catch(e2){} try{ shrToast(rb.dataset.ogrel === 'ovd' ? x + ' ناظرِ ' + n + ' شد' : n + ' ' + ({sub: 'زیردستِ', peer: 'هم‌ترازِ', sup: 'بالادستِ', ovr: 'ناظرِ'})[rb.dataset.ogrel] + ' ' + x + ' شد'); }catch(e2){} try{ const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); }catch(e2){} }
      catch(err){ rb.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const pv = t.closest('[data-ogpsave]'); if(pv){ const f = pv.closest('[data-ogpform]'), n = f.dataset.ogpform;
      const sdS = f.querySelector('[data-ogpf="side"]');
      if(sdS && sdS.dataset.cosd != null && sdS.value !== sdS.dataset.cosd){ const r = await window.coSideApply(n, sdS.value); if(r === 'cancel') return; }
      const o = {side: sdS && sdS.dataset.cosd != null ? '' : sdS.value, up: f.querySelector('[data-ogpf="up"]').value, fl: Array.from(f.querySelectorAll('[data-ogfl].on')).map(b => b.dataset.ogfl)};
      const has = o.side || o.up || o.fl.length; pv.disabled = true;
      try{ const rs = f.querySelector('[data-ogpf="role"]'); if(rs && rs.value !== (rs.dataset.was || '')){ await savePerson(n, {role: rs.value || null}); try{ await loadPeople(true); }catch(e3){} }
        const as = f.querySelector('[data-ogpf="acc"]'); if(as){ await window.accApply(n, as); const L2 = window.accLvOf(as); if(String(L2) !== String(as.dataset.was || '')) await savePerson(n, {level: L2}); }
        { const ls = f.querySelector('[data-ogpf="lv"]'); if(ls){ const R = ogRelCfg(), v = +ls.value || 0; if((+R.lv[nameKey(n)] || 0) !== v){ R.lv = Object.assign({}, R.lv); R.lv[nameKey(n)] = v; await ogRelCfgSave(R); } } }
        await ogSaveRow(OG_PER_KIND, n, has ? o : null); if(has) og.per.set(nameKey(n), Object.assign({n}, o)); else og.per.delete(nameKey(n)); og.ed = ''; og.pm = ''; ogRepaintChart(); try{ permRepaint(); }catch(e2){} try{ shrToast('جایگاه ' + n + ' ذخیره شد'); }catch(e2){} }
      catch(err){ pv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-ogprint]')){ 
      /* چارت در یک برگ A4 افقی (حدود ۱۰۴۰ در ۵۶۰ پیکسل) جا می‌شود؛ چارت خیلی بلند تا ۴۲٪ کوچک و بقیه‌اش صفحهٔ بعد می‌آید */
      const r = t.closest('.og'), z = og.z || 1, B = Array.from(r.querySelectorAll('.ogc-t > li')).map(x => x.getBoundingClientRect());
      const w = Math.max(1, ...B.map(x => x.width)) / z, h = Math.max(1, ...B.map(x => x.height)) / z;
      r.style.setProperty('--prz', Math.min(1, 1040 / w, Math.max(.42, 560 / h)).toFixed(3)); prLive(r, 'چارت سازمانی'); return; }
  });
  function permPanelHtml0(){
    /* فقط ادمین سامانه می‌تواند دسترسی‌ها را عوض کند، وگرنه هر کس با
       اجازهٔ «مدیریت کاربران» می‌توانست اجازهٔ خودش را بالا ببرد. */
    if(!isAdminUser()) return '';
    const q = pcState.q || '';
    const capOk = c => pcHit(c.t + ' ' + c.g + ' ' + (c.d || ''), q);
    const capsMain = PERM_CAPS.filter(c => c.g !== 'اعلان‌ها' && capOk(c));
    const changed = permMap ? Object.keys(permMap).filter(k => permDefault(k).join(',') !== (permMap[k] || []).slice().sort().join(',')).length : 0;
    const nOv = Object.values(permUserMap || {}).reduce((t, o) => t + Object.keys(o || {}).length, 0);
    const people = (peopleRows || []).filter(p => p.active !== false && !p.pending).map(p => p.name)
      .filter(n => !isAdminName(n)).sort((a, b) => String(a).localeCompare(String(b), 'fa'));
    const cntL = {}; people.forEach(n => { const L = levelOf(n); cntL[L] = (cntL[L] || 0) + 1; });
    
    let body = '';
    if(pcState.tab === 'mx'){
      body = permRoleMatrixHtml(c => capOk(c) && !ntIs(c));
    }else if(pcState.tab === 'lv'){
      body = permMatrixHtml(permPosMode() ? capsMain.filter(c => permIsBase(c.k)) : capsMain, 'lv');
    }else if(pcState.tab === 'nt'){
      /* اعلان‌ها با همان ماتریس سمت‌ها (یک مؤلفه): هر ستون یک سمت، هر ردیف یک اعلان؛ استثنای فردی در «افراد و استثناها» */
      body = permRoleMatrixHtml(c => capOk(c) && ntIs(c), 'اعلان')
        + '<div class="pc-note">اعلان‌های شخصی (تلنگر، نظر روی مورد خودش، موعد کار خودش، پیام) همیشه به خودِ شخص می‌رسد. برای یک نفر خاص: «افراد و استثناها».</div>';
    }else if(pcState.tab === 'rl' && pcState.rlv !== 'grid'){
      body = ogPosPanelHtml(capOk);
    }else if(pcState.tab === 'rl'){
      const roles = ROLE_LIST.filter(r => r && r !== '—');
      body = '<button type="button" class="pc2-alt back" data-pcrlv="">بازگشت به نمای سمت به سمت</button><div class="pc-note">به یک سمت، فارغ از سطح، اجازه بدهید. مثلاً «سرپرست کارگاه» جریمه را تأیید کند. هر کس آن سمت را داشته باشد این اجازه را می‌گیرد.</div>'
        + '<div class="pm-list2">' + pcGroups(PERM_CAPS.filter(capOk)).map(g => {
            let nOn = 0;
            const rows = g.items.map(c => {
              const on = permRolesOf(c.k); if(on.length) nOn++;
              return '<div class="pc-rr"><div class="pc-rt"><b>' + esc(c.t) + '</b></div><div class="pc-rc">'
                + roles.map(r => '<button type="button" class="pc-chip' + (on.indexOf(r) !== -1 ? ' on' : '') + '" data-pcr="' + esc(c.k) + '" data-role="' + esc(r) + '">' + esc(r) + '</button>').join('')
                + '</div></div>';
            }).join('');
            return pcGrpHtml('rl', g, rows, nOn ? '<em class="pm-gc">' + toFa(nOn) + ' با سمت</em>' : '');
          }).join('') + '</div>';
    }else{
      /* اگر عبارت با نام یا سمت کسی جور است، فهرست افراد فیلتر می‌شود و همهٔ اجازه‌ها دیده می‌شوند؛
         وگرنه همهٔ افراد و فقط اجازه‌های جور با عبارت */
      const pplHit = q ? people.filter(n => pcHit(n + ' ' + roleOf(n), q)) : [];
      const byPerson = pplHit.length > 0;
      const pplShown = byPerson ? pplHit : people;
      const who = pcState.who && pplShown.some(n => nameKey(n) === nameKey(pcState.who)) ? pcState.who : (pplShown[0] || '');
      pcState.who = who;
      const list = '<aside class="pp-l"><div class="pp-lh"><b>افراد</b><em>' + toFa(pplShown.length) + '</em></div>'
        + '<label class="pp-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" data-ppq placeholder="فیلتر افراد…" autocomplete="off"></label>'
        + '<div class="pp-ls"><div class="pp-g" style="--sc:var(--accent)">' + pplShown.map(n => { const no = Object.keys(permUserMap[nameKey(n)] || {}).length;
            return '<button type="button" class="pp-it pp-pi' + (nameKey(n) === nameKey(who) ? ' on' : '') + '" data-pcp="' + esc(n) + '" data-ppn="' + esc(n + ' ' + (roleOf(n) || '')) + '">' + avatarHtml(n, '', true).replace(' data-person=', ' data-np=').replace('role="button" tabindex="0"', '') + '<span class="pp-in"><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || LEVEL_SHORT[levelOf(n)] || '') + '</small></span>' + (no ? '<em title="استثنای فردی">' + toFa(no) + '</em>' : '') + '</button>'; }).join('') + '</div></div></aside>';
      let det = '<div class="pc-none">کاربری نیست.</div>';
      if(who){
        const all = PERM_CAPS.filter(c => byPerson || capOk(c));
        const effOf = c => { try{ return canUser(who, c.k); }catch(e){ return false; } };
        const nHas = all.filter(effOf).length, nOvW = all.filter(c => permUserOf(who, c.k) != null).length;
        const f = pcState.f || 'all';
        const shown = all.filter(c => f === 'all' || (f === 'has' ? effOf(c) : f === 'no' ? !effOf(c) : permUserOf(who, c.k) != null));
        const fb = (k, t, n) => '<button type="button" class="' + (f === k ? 'on' : '') + '" data-pcf="' + k + '">' + t + ' <i>' + toFa(n) + '</i></button>';
        const I = (function(){ try{ return ogPersonInfo(who); }catch(e){ return {side: 'pm'}; } })();
        det = '<div class="pp-h" style="--sc:' + (OG_SC[I.side] || OG_SC.pm) + '">' + avatarHtml(who, '', true) + '<div class="pp-ht"><b>' + esc(who) + '</b><span class="pp-ch"><i class="sd">' + esc(OG_SIDE_T(I.side)) + '</i>' + (roleOf(who) ? '<i>' + esc(roleOf(who)) + '</i>' : '<i>بدون سمت</i>') + '<i>' + esc(LEVEL_SHORT[levelOf(who)] || '') + '</i></span></div></div>'
          + '<div class="pp-ks"><div><b>' + toFa(nHas) + '</b><u>اجازهٔ فعال از ' + toFa(all.length) + '</u></div><div><b>' + toFa(all.length - nHas) + '</b><u>بدون دسترسی</u></div><div' + (nOvW ? ' class="w"' : '') + '><b>' + toFa(nOvW) + '</b><u>استثنای فردی</u></div></div>'
          /* بخش‌های میز کار برای همین نفر: دادن، گرفتن یا خودکار (روی کلید اجازهٔ هر بخش) */
          + (function(){ let M = []; try{ M = window.wsModCaps ? window.wsModCaps() : []; }catch(e){} if(!M.length) return '';
              const stOf = m => { const ov = m.keys.map(k => permUserOf(who, k)), eff = m.keys.some(k => { try{ return canUser(who, k); }catch(e){ return false; } });
                const mode = ov.every(v => v == null) ? 'auto' : ov.every(v => v === false) ? 'off' : ov[0] === true ? 'on' : 'mix'; return {eff, mode}; };
              const R = M.map(m => ({m, st: stOf(m)})), nOn = R.filter(o => o.st.eff).length;
              return '<div class="pp-sec pp-mods"><div class="pp-sh"><b>بخش‌های میز کار</b><small>' + toFa(nOn) + ' از ' + toFa(R.length) + ' بخش را دارد · «بده» اجازهٔ پایهٔ همان بخش را به همین نفر می‌دهد؛ «بگیر» همهٔ اجازه‌های آن بخش را از او می‌گیرد</small></div><div class="pp-ml">'
                + R.map(({m, st}) => '<div class="pp-m2' + (st.eff ? ' on' : '') + (st.mode !== 'auto' ? ' x' : '') + '"><span class="pp-dot"></span><span class="pp-rt"><b>' + esc(m.t) + (m.off ? '<em class="off">خاموش در پروژه</em>' : '') + '</b><small>' + (st.mode === 'auto' ? (st.eff ? 'دارد، از سمتش' : 'ندارد، از سمتش') : st.mode === 'on' ? 'داده شده به همین نفر' : st.mode === 'off' ? 'گرفته شده از همین نفر' : 'استثنای جزئی') + '</small></span>'
                  + '<span class="pp-tri">' + [['auto', 'خودکار'], ['on', 'بده'], ['off', 'بگیر']].map(([v, t]) => '<button type="button" class="' + (st.mode === v ? 'on' : '') + '" data-pcmod="' + esc(m.k) + '" data-v="' + v + '">' + t + '</button>').join('') + '</span></div>').join('') + '</div></div>'; })()
          + '<div class="pp-sec"><div class="pp-sh"><b>دسترسی مؤثر</b><small>زیر هر اجازه آمده که از کجا آمده؛ برای استثنا «مجاز» یا «ممنوع» را بزنید</small></div>'
          + '<div class="pp-tb"><span class="pp-seg">' + fb('all', 'همه', all.length) + fb('has', 'دارد', nHas) + fb('no', 'ندارد', all.length - nHas) + fb('ov', 'استثناها', nOvW) + '</span></div>'
          + (shown.length ? '<div class="pp-gs">' + pcGroups(shown).map(g => {
              return '<section class="pp-pg"><div class="pp-pgh"><b>' + esc(g.g) + '</b><span>' + toFa(g.items.filter(effOf).length) + ' از ' + toFa(g.items.length) + '</span></div>'
                + g.items.map(c => { const ov = permUserOf(who, c.k), eff = effOf(c), why = permWhy(who, c.k);
                    const seg = (v, t) => '<button type="button" class="' + ((ov === v) ? 'on' : '') + '" data-pco="' + esc(c.k) + '" data-v="' + (v == null ? '' : (v ? '1' : '0')) + '">' + t + '</button>';
                    return '<div class="pp-r pp-ur' + (eff ? ' on' : '') + (ov != null ? ' x' : '') + '"><span class="pp-dot"></span><span class="pp-rt"><b>' + esc(c.t) + '</b><small class="pc-why' + (why.x ? ' x' : '') + '">' + esc(why.t) + '</small></span>'
                      + '<span class="pp-tri">' + seg(null, 'خودکار') + seg(true, 'مجاز') + seg(false, 'ممنوع') + '</span></div>'; }).join('') + '</section>'; }).join('') + '</div>' : '<div class="pc-none">موردی نیست.</div>')
          + '</div>';
      }
      body = '<div class="pp">' + list + '<section class="pp-d">' + det + '</section></div>';
    }
    /* در حالت سمت‌محور، وقتی همه سمت دارند «الگوهای پایه» لازم نیست (فقط برای افراد بی‌سمت معنا دارد) */
    const lvNeed = !permPosMode() || people.some(n => !permHasCatPos(n));
    const T = [['rl', PC_I.role, 'سمت‌ها'], ['mx', PC_I.lv, 'ماتریس'], ['us', PC_I.usr, 'افراد و استثناها'], ['nt', PC_I.bell, 'اعلان‌ها']].concat(lvNeed ? [['lv', PC_I.lv, 'الگوی افراد بی‌سمت']] : []);
    if(!lvNeed && pcState.tab === 'lv') pcState.tab = 'rl';
    const TD = {rl: 'هر سمت یک قالب اجازه دارد؛ مافوق، کار زیرمجموعه را هم می‌تواند. سمت تازه از «کتابخانه».', mx: 'همهٔ سمت‌ها کنار هم: هر خانه یعنی آن سمت آن کار را می‌تواند. خانهٔ کم‌رنگ = از زیرمجموعه.',
      us: 'دسترسی نهایی هر نفر و دلیلش؛ برای یک نفر خاص استثنا بگذارید (مجاز یا ممنوع).', nt: 'چه کسی کدام اعلان را می‌گیرد: بر اساس سمت، الگوی پایه یا نام.',
      lv: permPosMode() ? 'هر سمت بر اساس طرفش یک الگوی پایه دارد؛ در حالت سمت‌محور الگو فقط این کارهای مشترک را می‌دهد و بقیه از خود سمت می‌آید.' : 'هر سمت بر اساس طرفش (تیم پروژه، کارفرما، پیمانکار، مالک) یک الگوی پایه دارد: این‌جا کارهای هر الگو. پس از روشن کردن حالت سمت‌محور فقط پایهٔ مشترک از این‌جا می‌آید.'};
    let nPosN = 0; try{ nPosN = ogPositions().length; }catch(e){}
    const kp = (v, t) => '<span><b>' + toFa(v) + '</b><u>' + t + '</u></span>';
    return '<div class="pc pc2" id="permCenter">'
      + '<div class="pc2-hd"><div class="pc2-ht"><b>نقش‌ها و دسترسی</b><small>چه کسی چه کاری می‌کند و چه اعلانی می‌گیرد. ترتیب تصمیم: استثنای فردی ← سمت و زیرمجموعه‌اش ← الگوی پایهٔ سمت؛ مدیر سامانه همیشه همه‌چیز را دارد.</small></div>'
      +   '<div class="pc2-kp">' + kp(nPosN, 'سمت') + kp(people.length, 'نفر') + kp(PERM_CAPS.length, 'اجازه') + kp(nOv, 'استثنای فردی') + '</div></div>'
      + permSetupHtml(people)
      + '<nav class="pc2-tabs" role="tablist">' + T.map(([k, ic, t]) => '<button type="button" role="tab" class="' + (pcState.tab === k ? 'on' : '') + '" data-pctab="' + k + '">' + ic + '<span>' + t + '</span></button>').join('') + '</nav>'
      + '<p class="pc2-td">' + esc(TD[pcState.tab] || '') + '</p>'
      + (pcState.tab === 'lv' ? '<details class="pc-guide"><summary>الگوهای پایه و تعداد افراد<span>' + PERM_LEVELS.map(L => esc(PM_LV[L] || '') + ' ' + toFa(cntL[L] || 0)).join(' · ') + '</span></summary>'
      +   '<div class="pc-lvls2">' + PERM_LEVELS.map(L => '<div class="pc-lv2"><b>' + esc(LEVEL_SHORT[L] || '') + '<i>' + toFa(cntL[L] || 0) + ' نفر</i></b><small>' + esc(LV_DESC[L] || '') + '</small></div>').join('') + '</div></details>'
      + '<div class="pc-acts">' + (changed ? '<button type="button" class="mini" id="pmReset">بازگرداندن الگوها به پیش‌فرض</button>' : '')
      +   '<span class="pc-st">' + (changed ? toFa(changed) + ' اجازهٔ تغییرکرده' : 'الگوها پیش‌فرض') + '</span></div>' : '')
      + '<label class="pc-q pc2-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
      +   '<input type="search" id="pcQ" placeholder="جست‌وجوی اجازه' + (pcState.tab === 'us' ? '، نام یا سمت' : '') + '… (مثلاً یادآور، اکسل، جریمه)" value="' + esc(q) + '" autocomplete="off">'
      +   (q ? '<button type="button" class="pc-qx" data-pcqx="1" aria-label="پاک کردن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' : '') + '</label>'
      + '<div class="pc-body">' + body + '</div>'
      + '</div>';
  }
