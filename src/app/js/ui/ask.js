  /* ====== پرسیدن یک چیز از کاربر، به‌جای پنجرهٔ خام مرورگر ======
     const r = await askForm('رد درخواست', {sub: 'PTW-003 · نصب نما', label: 'دلیل', why: ['محل آماده نیست', …], need: 1, ok: 'رد', bad: 1});
     برمی‌گرداند {v: متن، pick: گزینهٔ دوم، ck: مواردِ تیک‌خورده، x: خانه‌های دیگر، file} یا null وقتی منصرف شد (دکمه، ✕، پس‌زمینه یا «برگشت» گوشی).
       kind: line | area | num | date | pass · why: پاسخ‌های آماده که با یک لمس نوشته می‌شوند · need: خالی پذیرفته نشود
       pick: {t, opts, v} یک انتخاب کنار متن · checks: {t, opts, v} فهرست تیک · test: v => پیام خطا
     more: [{k, t, v, kind, opts, list}] خانه‌های کوتاه یا انتخابی دیگر (در x برمی‌گردد) · top: خانهٔ اصلی پیش از آن‌ها · file: عنوان دکمهٔ پیوست (در file برمی‌گردد)
     askText همان است و فقط متن را برمی‌گرداند. */
  function askForm(title, o){ o = o || {};
    return new Promise(done => {
      const kind = o.kind || (o.why ? 'area' : 'line'), v0 = o.v == null ? '' : String(o.v), P = o.pick, C = o.checks, ty = kind === 'pass' ? 'password' : 'text';
      const box = kind === 'none' ? '' : kind === 'area' ? '<textarea data-askv rows="3" placeholder="' + esc(o.ph || '') + '">' + esc(v0) + '</textarea>'
        : '<input data-askv type="' + ty + '"' + (kind === 'num' ? ' inputmode="decimal"' : '') + (kind === 'pass' ? ' autocomplete="' + esc(o.auto || 'current-password') + '"' : ' autocomplete="off"') + (o.list ? ' list="' + esc(o.list) + '"' : '') + ' placeholder="' + esc(o.ph || (kind === 'date' ? '۱۴۰۵/۰۸/۱۵' : '')) + '" value="' + esc(kind === 'pass' ? v0 : toFa(v0)) + '">';
      const main = box ? '<label class="ask-f">' + (o.label ? '<u>' + esc(o.label) + (o.need ? '' : ' <small>اختیاری</small>') + '</u>' : '') + box + '</label>' : '';
      const m = fxModal('askM', esc(title), o.sub ? esc(o.sub) : '', '<form class="ask" novalidate>' + (o.text ? '<p class="ask-p">' + esc(o.text) + '</p>' : '')
        + (C ? '<div class="ask-f"><u>' + esc(C.t) + '</u><div class="rg-cl">' + C.opts.map(x => '<label class="' + ((C.v || {})[x] ? 'on' : '') + '"><input type="checkbox" data-askck="' + esc(x) + '"' + ((C.v || {})[x] ? ' checked' : '') + '><i></i><span>' + esc(x) + '</span></label>').join('') + '</div></div>' : '')
        + (o.top ? main : '') + (o.more || []).map(x => '<label class="ask-f"><u>' + esc(x.t) + '</u>' + (x.opts ? '<select data-askx="' + esc(x.k) + '">' + x.opts.map(y => '<option' + (y === x.v ? ' selected' : '') + '>' + esc(y) + '</option>').join('') + '</select></label>' : '<input data-askx="' + esc(x.k) + '" type="text" autocomplete="off"' + (x.kind === 'money' ? ' class="money-in" inputmode="numeric"' : '') + (x.list ? ' data-list="' + esc(x.list) + '"' : '') + (x.kind === 'num' ? ' inputmode="decimal"' : x.kind === 'date' ? ' placeholder="۱۴۰۵/۰۸/۱۵"' : '') + ' value="' + esc(x.kind === 'money' ? moneyFa(x.v) : toFa(x.v == null ? '' : x.v)) + '">' + (x.kind === 'money' ? '<small data-askm>' + (moneyNum(x.v) ? tomanOrDash(moneyNum(x.v)) + ' تومان' : '') + '</small>' : '') + '</label>')).join('')
        + (o.top ? '' : main)
        + (o.why && o.why.length ? '<div class="ask-w">' + o.why.map(x => '<button type="button" data-askw="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' : '')
        + (P ? '<div class="ask-f"><u>' + esc(P.t) + '</u><div class="ask-w one">' + P.opts.map(x => '<button type="button" class="' + (x === P.v ? 'on' : '') + '" data-askp="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div></div>' : '')
        + (o.file ? '<div class="ask-f"><button type="button" class="mini" data-askfile="1">+ ' + esc(o.file) + '</button></div>' : '')
        + '<p class="ask-e" role="alert" hidden></p><div class="ask-a"><button type="button" class="mini" data-fxx="1">انصراف</button><button type="submit" class="mini go' + (o.bad ? ' bad' : '') + '">' + esc(o.ok || 'ثبت') + '</button></div></form>');
      m.classList.add('ask-bg'); const f = m.querySelector('form'), i = m.querySelector('[data-askv]'), er = m.querySelector('.ask-e'); let out = null, file = null;
      const mo = new MutationObserver(() => { if(m.isConnected) return; mo.disconnect(); done(out); }); mo.observe(document.body, {childList: true});
      const say = t => { er.textContent = t; er.hidden = !t; if(t && i) i.focus(); };
      f.addEventListener('click', async e => { const fb = e.target.closest('[data-askfile]'); if(fb){ const g = await fxPick('image/*,application/pdf'); if(g){ file = g; fb.textContent = g.name; } return; } const w = e.target.closest('[data-askw]'), p = e.target.closest('[data-askp]');
        if(w){ const t = w.dataset.askw, L = i.value.split('، ').map(x => x.trim()).filter(Boolean), at = L.indexOf(t); if(at === -1) L.push(t); else L.splice(at, 1); i.value = L.join('، '); w.classList.toggle('on', at === -1); say(''); }
        if(p) f.querySelectorAll('[data-askp]').forEach(b => b.classList.toggle('on', b === p)); });
      f.addEventListener('change', e => { if(e.target.matches('[data-askck]')) e.target.closest('label').classList.toggle('on', e.target.checked); });
      f.addEventListener('input', e => { say(''); const h = e.target.matches('.money-in') && e.target.parentNode.querySelector('[data-askm]'); if(h) h.textContent = moneyNum(e.target.value) ? tomanOrDash(moneyNum(e.target.value)) + ' تومان' : ''; });
      f.addEventListener('submit', e => { e.preventDefault(); let v = i ? i.value : ''; if(kind !== 'pass') v = v.trim(); if(kind === 'num') v = toEn(v).replace(/[^\d.-]/g, ''); if(kind === 'date' && v){ v = normDate(v) || ''; if(!v){ say('تاریخ را مثل ۱۴۰۵/۰۸/۱۵ بنویسید.'); return; } }
        if(o.need && !v){ say(o.needT || 'این خانه را پر کنید.'); return; }
        const ck = {}; f.querySelectorAll('[data-askck]').forEach(x => { if(x.checked) ck[x.dataset.askck] = 1; });
        const x = {}; for(const d of o.more || []){ const t = f.querySelector('[data-askx="' + d.k + '"]').value.trim(); x[d.k] = d.kind === 'num' || d.kind === 'money' ? toEn(t).replace(/[^\d.]/g, '') : d.kind === 'date' ? normDate(t) || '' : t; if(d.need && !x[d.k]){ say('«' + d.t + '» را ' + (d.kind === 'date' ? 'مثل ۱۴۰۵/۰۸/۱۵ ' : '') + 'بنویسید.'); return; } }
        const bad = o.test && o.test(v, x); if(bad){ say(bad); return; }
        out = {v, x, file, pick: (f.querySelector('[data-askp].on') || {dataset: {}}).dataset.askp || '', ck}; m.remove(); });
      /* کسی که زودتر روی خانهٔ دیگری زده، نشانگرش جابه‌جا نمی‌شود */
      setTimeout(() => { if(i && m.isConnected && !m.contains(document.activeElement && document.activeElement.closest('input, select, textarea')) && !(o.why && window.matchMedia('(max-width:700px)').matches)){ i.focus(); if(kind === 'line') i.select(); } }, 60);
    }); }
  const askText = async (title, o) => { const r = await askForm(title, o); return r && r.v; };
