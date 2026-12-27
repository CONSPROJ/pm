  /* ====== فرم گزارش روزانه در پوستهٔ یکتا (ui/form.js) ======
     چهار مرحله: روز، پیمانکاران، موانع، ماشین‌آلات. هر مرحله فهرستی از ردیف است؛ پس خلاصه و پیش‌نمایش را خودش می‌سازد. */
  const RPF = document.getElementById('reportForm');
  const rpfV = (el, c) => ((el.querySelector(c) || {}).value || '').trim();
  const rpfRows = (host, sel, key) => Array.from(document.querySelectorAll('#' + host + ' ' + sel)).filter(r => rpfV(r, key));
  const rpfGo = i => { if(RPF) frmGo(RPF, i); };
  RPF.__info = () => {
    const d = normDate(dateInput.value), who = rpfV(document, '#engineerName'), C = rpfRows('crewRows', '.rpf-crew', '.c-name'), M = rpfRows('machineRows', '.rpf-mac', '.m-name');
    const men = C.reduce((n, r) => n + num(rpfV(r, '.c-ostad')) + num(rpfV(r, '.c-shagerd')), 0), iss = rpfRows('issueRows', '.rpf-iss', '.i-text').reduce((n, r) => n + rpfV(r, '.i-text').split(/[\r\n]+/).filter(x => x.trim()).length, 0);
    return [{ok: d && who, miss: !d || !who, t: d ? faDateLong(d) : 'تاریخ را بنویسید'}, {ok: C.length, t: C.length ? toFa(C.length) + ' ردیف' + (men ? '، ' + toFa(men) + ' نفر' : '') : 'خالی'},
      {ok: iss, t: iss ? toFa(iss) + ' مورد' : 'اختیاری'}, {ok: M.length, t: M.length ? toFa(M.length) + ' ماشین' : 'اختیاری'}];
  };
  RPF.__rows = P => {
    const j = (a, s) => a.filter(Boolean).join(s || '، '), ph = (r, c) => { const n = attachList(rpfV(r, c)).length; return n ? toFa(n) + ' عکس' : ''; };
    if(P.id === 'secW1') return [{f: dateInput.closest('.field'), l: 'تاریخ گزارش', v: dateInput.value.trim() && faDateLong(normDate(dateInput.value) || dateInput.value), rq: 1}, {f: document.getElementById('fieldEngineer'), l: 'تهیه‌کنندهٔ گزارش', v: rpfV(document, '#engineerName'), rq: 1}];
    if(P.id === 'secW2') return rpfRows('crewRows', '.rpf-crew', '.c-name').map(r => { const o = num(rpfV(r, '.c-ostad')), s = num(rpfV(r, '.c-shagerd'));
      return {f: r, l: rpfV(r, '.c-name'), v: j([j([rpfV(r, '.c-skill'), o && toFa(o) + ' استادکار', s && toFa(s) + ' شاگرد', toFa(rpfV(r, '.c-zone')), toFa(rpfV(r, '.c-sub')), ph(r, '.c-photos')]), rpfV(r, '.c-act')], '\n')}; });
    if(P.id === 'secW3') return rpfRows('issueRows', '.rpf-iss', '.i-text').map((r, i) => ({f: r, l: 'مورد ' + toFa(i + 1), v: j([rpfV(r, '.i-text'), j([toFa(rpfV(r, '.i-zone')), rpfV(r, '.i-who'), ph(r, '.i-photos')])], '\n')}));
    return rpfRows('machineRows', '.rpf-mac', '.m-name').map(r => ({f: r, l: rpfV(r, '.m-name'), v: j([toFa(rpfV(r, '.m-zone')), toFa(rpfV(r, '.m-sub'))]) || 'در کارگاه'}));
  };
  function updateFormCounts(){ frmSync(RPF); const I = RPF.__info(), s = document.getElementById('rpfSt'), ok = I[0].ok && (I[1].ok || I[2].ok || I[3].ok), t = I[0].miss ? 'تاریخ گزارش لازم است' : ok ? 'آمادهٔ ثبت' : 'یک ردیف پیمانکار، مانع یا ماشین لازم است';
    if(s.dataset.t !== t){ s.dataset.t = t; s.className = 'af-st' + (ok ? ' ok' : ' hint'); s.innerHTML = (ok ? icon('check') : '') + t; } }
  frmGo(RPF, 0, true); try{ updateFormCounts(); }catch(e){}
