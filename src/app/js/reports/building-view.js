  /* محل و طبقه (lib/floor) این‌ها را از برنامه می‌گیرد: طبقهٔ دستی و نام اصلی محل، بلوک‌های پروژه و واحدهای پنت‌هاوس */
  setFloorHooks({
    override: z => zoneFloorOverride(z), canon: z => canonicalZone(z), blocks: () => window.pjBlocks ? window.pjBlocks() : [],
    pent: u => { const o = sp.units.get(u) || {}; return /پنت|PENT/i.test(String(o.ty || '') + ' ' + String(o.tp || '')); }
  });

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

