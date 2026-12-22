  /* ====== نمای ساختمان ======
     طبقات و واحدها از تعریف پروژه (سرور) می‌آیند؛ pjApply این آرایه را پر می‌کند. ترتیب از بالا به پایین. */
  const BUILDING = [];

  /* یک محل کارکرد ممکن است به چند طبقه مربوط باشد:
     «نما» بین همهٔ طبقات، «۱ تا ۷» بین همان بازه، و حیاط‌ها به تراز خودشان. */
  const FACADE_KEYS = [];
  const flNormEq = x => toEn(String(x || '')).replace(/[\u0654\u200cٔ\s]/g, '').toUpperCase();
  function floorKeysOf(zone){
    /* چند طبقه هر کدام با محل خودش («… · لابی؛ طبقهٔ ۶ · ۶۰۱»): طبقه‌های همهٔ بخش‌ها */
    if(String(zone || '').indexOf('؛') !== -1){
      const out = []; String(zone).split(/\s*؛\s*/).filter(Boolean).forEach(seg => (floorKeysOf(seg) || []).forEach(k => { if(out.indexOf(k) === -1) out.push(k); }));
      return out;
    }
    /* طبقهٔ دستی و نام اصلیِ محل (از «داده و نام‌ها ← محل و طبقه») */
    try{
      const ovr = zoneFloorOverride(zone);
      if(ovr) return ovr.slice();
      zone = canonicalZone(zone);
    }catch(e){}
    /* «نام طبقه · محل» از انتخابگر فضاها: طبقه همان سرِ متن است */
    { const z0 = String(zone || ''), i0 = z0.indexOf(' · ');
      const head = (i0 > 0 ? z0.slice(0, i0) : z0).trim();
      const hn = flNormEq(head);
      const hf = head && BUILDING.find(f => f.label === head || (i0 > 0 && f.key === head) || flNormEq(f.label) === hn || (i0 > 0 && flNormEq(f.key) === hn));
      if(hf) return [hf.key];
      /* چند طبقه: «طبقهٔ ۵، طبقهٔ ۶ · راهرو» */
      if(head && head.indexOf('،') !== -1){ const P = head.split(/\s*،\s*/).filter(Boolean); const L = P.map(h => BUILDING.find(f => f.label === h || f.key === h || flNormEq(f.label) === flNormEq(h))); if(L.length && L.every(Boolean)) return L.map(f => f.key); } }
    const v = toEn(String(zone || '')).trim();
    if(!v) return [];

    const set = new Set();
    const addAll = () => FACADE_KEYS.forEach(k => set.add(k));

    // حیاط‌ها
    if(/حیاط\s*جنوبی/.test(v)) set.add('B4');
    if(/حیاط\s*شمالی/.test(v)) set.add('GF');

    // نما، راه‌پله و محل‌هایی که کل ساختمان را در بر می‌گیرند
    if(/نما|نماکاری|راه\s*پله|راه‌پله|پله|stair/i.test(v)) addAll();

    // بازهٔ طبقات — «۳ تا ۷»، «طبقه ۲ الی ۹»، «۱۴-۱۶»، «5 to 9»، «منفی ۲ تا منفی ۵»
    const SEP = '(?:تا|الی|ta|to|[-–—~])';
    const m = v.match(new RegExp('(\\d{1,2})[^\\d]{0,14}?' + SEP + '[^\\d]{0,14}?(\\d{1,2})', 'i'));
    if(m){
      let a2 = +m[1], b2 = +m[2];
      if(a2 > b2){ const t2 = a2; a2 = b2; b2 = t2; }
      const under = /منفی|زیرزمین|^\s*B|\bB\d/i.test(v);
      for(let i = a2; i <= b2; i++){
        const k = under ? ('B' + i) : String(i);
        if(BUILDING.some(f => f.key === k)) set.add(k);
      }
    }

    if(set.size) return Array.from(set);

    const one = floorKeyOf(zone);
    return one ? [one] : [];
  }

  /* ====== طبقه‌ها با بلوک (یک منبع برای همهٔ فهرست‌ها) ======
     flOptions(cur): <option>های طبقه؛ اگر پروژه چند بلوک دارد، هر بلوک یک <optgroup> با «کل بلوک» در سرش. */
  function flBlkGroups(){ const G = new Map(); BUILDING.forEach(f => { const k = f.blk || ''; if(!G.has(k)) G.set(k, []); G.get(k).push(f); }); return G; }
  function flOptions(cur, sel){
    const opt = f => '<option value="' + esc(f.key) + '"' + ((sel ? sel(f.key) : cur === f.key) ? ' selected' : '') + '>' + esc(f.kind === 'blk' ? 'کل ' + String(f.label).replace(/\s*—\s*کل$/, '') : (f.blk && flBlkGroups().size > 1 ? String(f.label).replace(/^.*?·\s*/, '') : f.label)) + (/^B\d|^GF$/.test(f.key) ? ' (' + f.key + ')' : '') + '</option>';
    const G = flBlkGroups(); if(G.size <= 1 || !G.has(BUILDING[0] && BUILDING[0].blk || '')) return BUILDING.map(opt).join('');
    let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){}
    return Array.from(G.entries()).map(([k, L]) => { const b = B.find(x => x.c === k); return k ? '<optgroup label="' + esc((b && (b.n || b.c)) || k) + (b && b.use ? ' · ' + esc(b.use) : '') + '">' + L.map(opt).join('') + '</optgroup>' : L.map(opt).join(''); }).join('');
  }
  window.flOptions = flOptions; window.flBlkGroups = flBlkGroups;
  /* بلوکِ یک متن محل: کد (A:3) یا نام بلوک داخل متن (بلندترین نام، تا «ویلا ۱» با «ویلا ۱۲» اشتباه نشود) */
  function blkOfText(z){
    let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} if(B.length < 2) return null;
    const v = toEn(String(z || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim();
    const cm = v.match(/^([A-Za-z0-9-]{1,8}):/); if(cm){ const b = B.find(x => x.c === cm[1].toUpperCase()); if(b) return {b, rest: v.slice(cm[0].length)}; }
    let best = null; B.forEach(b => { const n = toEn(String(b.n || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim(); if(!n) return; const i = v.indexOf(n); if(i === -1) return;
      const after = v.charAt(i + n.length); if(/\d/.test(after)) return; if(!best || n.length > best.len) best = {b, len: n.length, i, n}; });
    return best ? {b: best.b, rest: (v.slice(0, best.i) + ' ' + v.slice(best.i + best.n.length)).replace(/^[\s·،\-—]+|[\s·،\-—]+$/g, '')} : null;
  }
  window.blkOfText = blkOfText;
  // نام محل کارکرد را به کلید طبقه می‌نگارد
  /* املاهای رایج هم شناخته می‌شوند: «طبقۀ ۵»، «ط۵»، «طبقه پنجم»، «لابی همکف»، «واحد ۵۰۲»، «۵ لابی»، «منفی ۲» */
  const FL_ORD = {'اول': 1, 'یکم': 1, 'دوم': 2, 'سوم': 3, 'چهارم': 4, 'پنجم': 5, 'ششم': 6, 'هفتم': 7, 'هشتم': 8, 'نهم': 9, 'دهم': 10,
    'یازدهم': 11, 'دوازدهم': 12, 'سیزدهم': 13, 'چهاردهم': 14, 'پانزدهم': 15, 'پونزدهم': 15, 'شانزدهم': 16, 'هفدهم': 17, 'هجدهم': 18, 'هیجدهم': 18, 'نوزدهم': 19, 'بیستم': 20};
  function floorKeyOf(zone){
    /* پروژهٔ چندبلوکی: اول بلوک، بعد طبقه داخل همان بلوک («ویلا ۱۲ · طبقهٔ ۲» → V12:2؛ فقط نام بلوک → V12:*) */
    { const bt = blkOfText(zone); if(bt){ const c = bt.b.c, has = k => BUILDING.some(f => f.key === k);
        const lab = BUILDING.find(f => f.blk === c && f.kind !== 'blk' && String(f.label).replace(/^.*?·\s*/, '') === String(bt.rest).trim()); if(lab) return lab.key;
        const k0 = bt.rest ? floorKeyOf0(bt.rest, c) : ''; return k0 && has(c + ':' + k0) ? c + ':' + k0 : (has(c + ':*') ? c + ':*' : ''); } }
    return floorKeyOf0(zone);
  }
  /* پروژه‌ای که طبقه‌ای به نام «پنت‌هاوس» ندارد: طبقهٔ واحدهای پنت‌هاوس (نوع/تیپ واحد)، وگرنه بالاترین طبقهٔ عددی. */
  function phFloorKey(blk){
    try{
      const F = BUILDING.filter(x => (!blk || x.blk === blk) && x.kind !== 'blk');
      const strip = k => blk ? String(k).slice(blk.length + 1) : String(k);
      if(typeof sp !== 'undefined' && sp.units && sp.units.size){
        const f = F.find(x => (x.units || []).some(u => { const o = sp.units.get(u) || {}; return /پنت|PENT/i.test(String(o.ty || '') + ' ' + String(o.tp || '')); }));
        if(f) return strip(f.key);
      }
      let top = null; F.forEach(x => { const n = +strip(x.key); if(isFinite(n) && String(n) === strip(x.key) && (!top || n > +strip(top.key))) top = x; });
      return top ? strip(top.key) : '';
    }catch(e){ return ''; }
  }
  function floorKeyOf0(zone, blk){
    const v = toEn(String(zone || '')).replace(/[\u0654\u200c\u0640]/g, '').replace(/ۀ|ة/g, 'ه').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim().toUpperCase();
    if(!v) return '';
    const has = k => BUILDING.some(f => f.key === (blk ? blk + ':' + k : k));
    const ok = k => (has(k) ? k : '');
    /* پنت‌هاوس و طبقهٔ فنی از نام طبقه‌های همین پروژه، نه کلید ثابت پروژهٔ اصلی */
    const byLabel = re => { const f = BUILDING.find(x => (!blk || x.blk === blk) && x.kind !== 'blk' && re.test(String(x.label))); return f ? (blk ? String(f.key).slice(blk.length + 1) : f.key) : ''; };
    { const bm = v.match(/(منفی|زیرزمین)\s*(\d{1,2})/); if(bm) return 'B' + (+bm[2]); }
    { const bm = v.match(/(?:منفی|زیرزمین)\s*(اول|یکم|دوم|سوم|چهارم|پنجم|ششم)/); if(bm) return 'B' + FL_ORD[bm[1]]; }
    if(/HELI|هلی/.test(v)) return 'HELIPAD';
    { const bm = v.match(/(?:^|[^A-Z])B\s*[-_.]?\s*(\d{1,2})(?!\d)/) || v.match(/^-\s*(\d{1,2})$/); if(bm) return 'B' + (+bm[1]); }
    if(/^(GF|G)$/.test(v) || /همکف|(?:^|[^A-Z])GF(?:$|[^A-Z])|GROUND/.test(v)) return 'GF';
    if(/پنت|PENT/.test(v)) return byLabel(/پنت/) || phFloorKey(blk) || ok('17');
    if(/فنی|MECH/.test(v)) return byLabel(/فنی/) || ok('18');
    let m;
    if((m = v.match(/طبقه\s*(\d+)/)) || (m = v.match(/(?:^|[\s(])ط\s*\.?\s*(\d+)/)) || (m = v.match(/FL(?:OOR)?\s*[-_.]?\s*(\d+)/))) return String(+m[1]);
    if((m = v.match(/طبقه\s*(اول|یکم|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|یازدهم|دوازدهم|سیزدهم|چهاردهم|پانزدهم|پونزدهم|شانزدهم|هفدهم|هجدهم|هیجدهم|نوزدهم|بیستم)/))) return String(FL_ORD[m[1]]);
    if((m = v.match(/^(\d{3,4})$/))) return String(Math.floor(+m[1] / 100));
    if((m = v.match(/^(\d{1,2})$/))) return String(+m[1]);
    /* شمارهٔ واحد در متن («واحد ۵۰۲»، «لابی ۱۰۱»): طبقهٔ صاحب همان واحد */
    if((m = v.match(/(?:^|\D)(\d{3,4})(?!\d)/))){ const u = m[1], f = BUILDING.find(x => (!blk || x.blk === blk) && ((x.units || []).indexOf(u) !== -1 || (blk && (x.units || []).indexOf(blk + '-' + u) !== -1))); if(f) return blk ? String(f.key).slice(blk.length + 1) : f.key; if(/واحد/.test(v)) return ok(String(Math.floor(+u / 100))); }
    /* عدد کوتاه سرِ متن: «۵ لابی»، «۵-راهرو» (عدد تهِ متن مثل «اتاق ۲» طبقه نیست) */
    if((m = v.match(/^(\d{1,2})(?=\s|[-·،,]|$)/))) return ok(String(+m[1]));
    return '';
  }

  /* نمای ساختمان: زدن پیمانکار روی هر طبقه ← فعالیت‌های همان پیمانکار در همان طبقه */
  const B2_ACTS = new Map();
  /* لغزندهٔ زمان نمای ساختمان: پخش نرم (درون‌یابی بین روزها با requestAnimationFrame)، عدد شمارنده و حالت تمام‌صفحه */
  let b2Anim = null;
  function b2Vals(v){ const T2 = window.__B2T; const n = T2.days.length; const out = {};
    if(v >= n) return null;
    const a = Math.max(0, Math.floor(v)), b = Math.min(n - 1, a + 1), f = v - a;
    Object.keys(T2.per).forEach(k => { const o = T2.per[k]; out[k] = (o[T2.days[a]] || 0) * (1 - f) + (o[T2.days[b]] || 0) * f; });
    return out; }
  function b2TlSet(v){
    const T2 = window.__B2T, box = document.getElementById('visualChart'); if(!T2 || !box) return;
    const n = T2.days.length, all = v >= n, di = Math.min(n - 1, Math.round(v)), day = all ? '' : T2.days[di];
    box.classList.toggle('b2-day', !all);
    const lab = box.querySelector('[data-b2tlv]'); if(lab) lab.textContent = all ? 'کل بازه' : (function(){ const q = toEn(day).split('/'); const MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']; return toFa(+q[2]) + ' ' + (MN[+q[1] - 1] || ''); })() + ' · روز ' + toFa(di + 1) + ' از ' + toFa(n);
    const V = all ? null : b2Vals(v);
    let mx = 1; if(V) Object.values(V).forEach(x => { mx = Math.max(mx, x); });
    if(V && !box.__b2mx) box.__b2mx = Math.max(1, ...T2.days.map(d => Math.max(0, ...Object.values(T2.per).map(o => o[d] || 0))));
    box.querySelectorAll('.bld2 > .b2f[data-b2k]').forEach(f => {
      const nb = f.querySelector('.b2-n'); if(!nb) return;
      if(f.__o == null){ f.__o = {h: f.style.getPropertyValue('--h'), on: f.classList.contains('on'), html: nb.innerHTML}; }
      if(all){ f.style.setProperty('--h', f.__o.h); f.classList.toggle('on', f.__o.on); nb.innerHTML = f.__o.html; return; }
      const m = V[f.dataset.b2k] || 0, M = box.__b2mx || mx;
      f.style.setProperty('--h', m >= .5 ? Math.max(.12, m / M).toFixed(3) : '0'); f.classList.toggle('on', m >= .5);
      const r = Math.round(m); if(nb.__r !== r){ nb.__r = r; nb.innerHTML = r ? '<b>' + toFa(r) + '</b><u>نفر</u>' : '<i>—</i>'; }
    });
    const rg = box.querySelector('[data-b2tl]'); if(rg && document.activeElement !== rg){ rg.value = Math.min(n, v); }
    const pr = box.querySelector('.b2-tlp'); if(pr) pr.style.width = (Math.min(n, v) / n * 100).toFixed(2) + '%';
  }
  function b2Stop(btn){ if(b2Anim){ cancelAnimationFrame(b2Anim.raf); b2Anim = null; } const b = btn || document.querySelector('[data-b2play]'); if(b){ b.classList.remove('on'); b.innerHTML = B2_PLAY; } }
  const B2_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>', B2_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>';
  document.addEventListener('input', e => { if(e.target.matches && e.target.matches('[data-b2tl]')){ b2Stop(); b2TlSet(+e.target.value); } });
  document.addEventListener('click', e => {
    const fs = e.target.closest && e.target.closest('[data-b2fs]');
    if(fs){ e.preventDefault(); const box = document.getElementById('visualChart'); if(!box) return; const on = !box.classList.contains('b2-fs'); box.classList.toggle('b2-fs', on); document.body.classList.toggle('b2-fs-on', on); fs.innerHTML = on ? B2_FSX : B2_FS; return; }
    const b = e.target.closest && e.target.closest('[data-b2play]'); if(!b) return; e.preventDefault();
    if(b2Anim){ b2Stop(b); return; }
    const T2 = window.__B2T; if(!T2) return; const n = T2.days.length;
    const r = b.parentElement.querySelector('[data-b2tl]'); let v0 = r && +r.value < n ? +r.value : 0;
    const SPEED = 1.4;   /* روز در ثانیه */
    b.classList.add('on'); b.innerHTML = B2_PAUSE;
    let t0 = null;
    const step = t => { if(!b.isConnected){ b2Anim = null; return; } if(t0 == null) t0 = t; const v = v0 + (t - t0) / 1000 * SPEED;
      if(v >= n - 1){ b2TlSet(n - 1); b2Anim = null; b.classList.remove('on'); b.innerHTML = B2_PLAY; return; }
      b2TlSet(v); b2Anim.raf = requestAnimationFrame(step); };
    b2Anim = {raf: requestAnimationFrame(step)};
  });
  const B2_FS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const B2_FSX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  document.addEventListener('keydown', e => { if(e.key === 'Escape'){ const box = document.querySelector('#visualChart.b2-fs'); if(box){ box.classList.remove('b2-fs'); document.body.classList.remove('b2-fs-on'); const f = box.querySelector('[data-b2fs]'); if(f) f.innerHTML = B2_FS; } } });
  function b2PopClose(){ if(!document.body.__b2n) return; const o = document.querySelector('.b2pop'); if(o) o.remove(); document.body.__b2n = 0; }
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('[data-b2c]');
    if(!c){ if(!(e.target.closest && e.target.closest('.b2pop'))) b2PopClose(); return; }
    e.preventDefault(); e.stopPropagation();
    const old = document.querySelector('.b2pop'); if(old && old.__k === c.dataset.b2f + '|' + c.dataset.b2c){ old.remove(); return; } b2PopClose();
    const name = c.dataset.b2c, L = ((B2_ACTS.get(c.dataset.b2f) || new Map()).get(name) || []).slice();
    const byD = new Map(); L.forEach(x => { const d = dayKey(x.d) || x.d || '—'; if(!byD.has(d)) byD.set(d, []); byD.get(d).push(x); });
    const days = Array.from(byD.keys()).sort().reverse(), men = L.reduce((t, x) => t + x.m, 0);
    const pop = document.createElement('div'); pop.className = 'b2pop'; pop.__k = c.dataset.b2f + '|' + name;
    pop.innerHTML = '<div class="b2p-h"><span class="b2p-av">' + ctrAvaIn(name) + '</span><span class="b2p-t"><b>' + esc(name) + '</b><small>' + esc(c.dataset.b2fl || '') + ' · ' + toFa(Math.round(men)) + ' نفر' + (days.length > 1 ? ' در ' + toFa(days.length) + ' روز' : '') + '</small></span>'
      + '<button type="button" class="b2p-x" data-b2pclose aria-label="بستن">×</button></div>'
      + '<div class="b2p-l">' + (L.length ? days.map(d => (days.length > 1 ? '<div class="b2p-d">' + esc(toFa(d)) + '</div>' : '') + byD.get(d).map(x =>
          '<div class="b2p-r"><span><b>' + esc(x.a || 'بدون شرح فعالیت') + '</b><small>' + [x.sk, x.u ? toFa(x.u) : '', x.z].filter(Boolean).map(esc).join(' · ') + '</small></span><em>' + toFa(Math.round(x.m)) + ' نفر</em></div>').join('')).join('')
        : '<div class="b2p-e">فعالیتی ثبت نشده است.</div>') + '</div>'
      + '<button type="button" class="b2p-go" data-hrprof="' + esc(name) + '">پروندهٔ ' + esc(name) + ' ‹</button>';
    document.body.appendChild(pop); document.body.__b2n = 1;
    const r = c.getBoundingClientRect(), W = pop.offsetWidth, H = pop.offsetHeight;
    let left = Math.min(window.innerWidth - W - 10, Math.max(10, r.left + r.width / 2 - W / 2));
    let top = r.bottom + 8; if(top + H > window.innerHeight - 10) top = Math.max(10, r.top - H - 8);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }, true);
  document.addEventListener('click', e => { if(e.target.closest && (e.target.closest('[data-b2pclose]') || e.target.closest('.b2pop [data-hrprof]'))) setTimeout(b2PopClose, 0); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') b2PopClose(); });
  window.addEventListener('scroll', () => b2PopClose(), {passive: true, capture: true});

  // «+n» روی یک طبقه: همهٔ پیمانکاران همان طبقه باز و بسته می‌شوند
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-b2more]');
    if(!b) return;
    const row = b.closest('.b2f, .b2-or');
    if(row) row.classList.toggle('x');
  });

  /* نمای برشی ساختمان: هر طبقه یک نوار، پرشدگی به نسبت نفرات آن روز */
  let bldMode = 'all';   // all | amani | peymani

