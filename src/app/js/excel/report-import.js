  /* ====== ورود گروهی گزارش از اکسل ======
     گزارش‌های سابق را نمی‌شود یکی‌یکی در فرم زد. این بخش یک فرم
     اکسل می‌دهد با سه برگه — فعالیت‌ها، موانع، ماشین‌آلات — و همان
     فایل را که پر شد می‌خواند، ردیف‌ها را بر اساس تاریخ و
     گزارش‌دهنده دسته می‌کند و هر دسته را مثل یک گزارش روزانه ثبت
     می‌کند. تاریخ داخل خود فایل است، پس یک فایل می‌تواند چند روز
     داشته باشد. */
  const XLS_COLS = {
    acts: ['تاریخ','پروژه','گزارش‌دهنده','پیمانکار','تخصص','استادکار','شاگرد',
           'محل کارکرد','محل جزء','شرح فعالیت'],
    iss:  ['تاریخ','گزارش‌دهنده','شرح مانع','محل مشکل','پیمانکار مربوطه'],
    mac:  ['تاریخ','گزارش‌دهنده','ماشین‌آلات','محل کارکرد','محل جزء']
  };

  /* تاریخِ سلول اکسل: شمسی، میلادی یا شمارهٔ سریال اکسل */
  function xlDate(v){
    if(v == null || v === '') return '';
    if(v instanceof Date){
      try{ const j = g2j(v.getFullYear(), v.getMonth() + 1, v.getDate());
        const p2 = x => String(x).padStart(2,'0');
        return toFa(j[0] + '/' + p2(j[1]) + '/' + p2(j[2]));
      }catch(e){ return ''; }
    }
    if(typeof v === 'number' && v > 20000 && v < 80000){
      const ms = Math.round((v - 25569) * 86400000);
      return xlDate(new Date(ms));
    }
    const d = normDate(v);
    if(d) return d;
    const fp = faParts(v);
    if(fp){ const p2 = x => String(x).padStart(2,'0');
      return toFa(fp[0] + '/' + p2(fp[1]) + '/' + p2(fp[2])); }
    return '';
  }

  function xlsTemplate(){
    const today = normDate(dateInput.value) || todayShamsi();
    const proj = (document.getElementById('projectName').value || '').trim();
    const guide = [
      ['راهنمای تکمیل فرم'],
      [''],
      ['۱) در برگهٔ «فعالیت‌ها» هر سطر یعنی یک پیمانکار در یک محل، در یک روز.'],
      ['۲) تاریخ را شمسی بنویسید، مثل ' + today + ' — میلادی هم پذیرفته می‌شود.'],
      ['۳) ستون‌های سرصفحه را جابه‌جا یا حذف نکنید؛ سطرهای خالی نادیده گرفته می‌شوند.'],
      ['۴) استادکار و شاگرد فقط عدد. جمع نفرات خودکار حساب می‌شود.'],
      ['۵) برگه‌های «موانع» و «ماشین‌آلات» اختیاری‌اند.'],
      ['۶) هر ترکیب تاریخ و گزارش‌دهنده به‌صورت یک گزارش روزانهٔ جداگانه ثبت می‌شود.'],
      [''],
      ['نکته: اگر همین تاریخ و همین گزارش‌دهنده قبلاً ثبت شده باشد، ردیف‌های'],
      ['این فایل به آن اضافه می‌شوند، نه جایگزینش.']
    ];
    const who = xlsOpts('engineerList'), ctr = xlsOpts('contractorList'), zone = xlsOpts('zoneList'), sub = xlsOpts('subList'), D = {req: 1, help: 'تاریخ شمسی، مثل ' + today}, W = {req: 1, opts: who}, n = {type: 'num'};
    return xlsSave('فرم خام ثبت گزارش روزانه', [{name: 'راهنما', aoa: guide, w: [100]},
      {name: 'فعالیت‌ها', band: 'فعالیت‌های روز', form: 120, cols: [D, {}, W, {req: 1, opts: ctr}, {opts: xlsOpts('skillList')}, n, n, {opts: zone}, {opts: sub}, {}], w: [12, 20, 20, 24, 18, 10, 10, 15, 16, 50], aoa: [XLS_COLS.acts, [today, proj, '', '', '', '', '', '', '', '']]},
      {name: 'موانع', band: 'موانع روز', form: 60, cols: [D, W, {}, {opts: zone}, {opts: ctr}], w: [12, 20, 55, 16, 24], aoa: [XLS_COLS.iss, [today, '', '', '', '']]},
      {name: 'ماشین‌آلات', band: 'ماشین‌آلات روز', form: 60, cols: [D, W, {opts: xlsOpts('machineList')}, {opts: zone}, {opts: sub}], w: [12, 20, 26, 15, 16], aoa: [XLS_COLS.mac, [today, '', '', '', '']]}]);
  }

  /* برگه را با هر نام نزدیک پیدا می‌کند (فاصله و نیم‌فاصله مهم نیست) */
  function xlsFindSheet(wb, want){
    const nk = v => normKey(v).replace(/\s/g,'');
    const w = nk(want);
    return wb.SheetNames.find(n => nk(n) === w)
        || wb.SheetNames.find(n => nk(n).indexOf(w) !== -1) || null;
  }
  function xlsRows(wb, name){
    const sn = xlsFindSheet(wb, name);
    if(!sn) return [];
    const aoa = xlsPlain(XLSX.utils.sheet_to_json(wb.Sheets[sn], {header:1, raw:true, defval:''})), hi = Math.max(0, aoa.findIndex(r => r.length));
    if(!aoa.length) return [];
    const head = (aoa[hi] || []).map(x => normKey(x));
    return aoa.slice(hi + 1).map((r, i) => {
      const o = {__row: hi + i + 2};      // شمارهٔ واقعی سطر در فایل، برای پیام خطا
      head.forEach((h, k) => { if(h) o[h] = r[k]; });
      return o;
    }).filter(o => Object.keys(o).some(k =>
      k !== '__row' && String(o[k] == null ? '' : o[k]).trim() !== ''));
  }
  const xlsGet = (o, k) => { const v = o[normKey(k)]; return v == null ? '' : v; };
  const xlsStr = (o, k) => String(xlsGet(o, k)).trim();
  const xlsNum = (o, k) => { const n = Number(toEn(String(xlsGet(o, k))).replace(/[^\d.-]/g,'')); return isNaN(n) ? 0 : n; };

  let xlsParsed = null;   // {payloads:[…], nAct, nIss, nMac, bad:[…]}

  function xlsBuild(wb){
    const bad = [];
    const acts = xlsRows(wb, 'فعالیت‌ها');
    const iss  = xlsRows(wb, 'موانع');
    const mac  = xlsRows(wb, 'ماشین‌آلات');
    const fallbackProj = (document.getElementById('projectName').value || '').trim();
    const groups = new Map();
    /* کلید فقط تاریخ و گزارش‌دهنده است: مانع و ماشین‌آلات همان روز باید
       به همان گزارش بچسبند، نه اینکه چون ستون پروژه ندارند گزارش
       جداگانه بسازند. */
    const grab = (d, e, p2) => {
      const k = d + '¦' + nameKey(e);
      if(!groups.has(k))
        groups.set(k, {date:d, engineer:e, project:p2 || '', contractors:[], issues:[], machines:[]});
      const g = groups.get(k);
      if(!g.project && p2) g.project = p2;
      return g;
    };

    acts.forEach(o => {
      const d = xlDate(xlsGet(o,'تاریخ'));
      const e = xlsStr(o,'گزارش‌دهنده');
      if(!d){ bad.push('فعالیت‌ها، سطر ' + toFa(o.__row) + ': تاریخ خوانده نشد.'); return; }
      if(!e){ bad.push('فعالیت‌ها، سطر ' + toFa(o.__row) + ': گزارش‌دهنده خالی است.'); return; }
      const name = xlsStr(o,'پیمانکار');
      const act  = xlsStr(o,'شرح فعالیت');
      if(!name && !act){ bad.push('فعالیت‌ها، سطر ' + toFa(o.__row) + ': نه پیمانکار دارد نه شرح فعالیت.'); return; }
      grab(d, e, xlsStr(o,'پروژه') || fallbackProj).contractors.push({
        name: name, skill: xlsStr(o,'تخصص'),
        ostad: xlsNum(o,'استادکار'), shagerd: xlsNum(o,'شاگرد'),
        zone: xlsStr(o,'محل کارکرد'), subzone: xlsStr(o,'محل جزء') || xlsStr(o,'موقعیت جزء'),
        activity: act
      });
    });

    iss.forEach(o => {
      const d = xlDate(xlsGet(o,'تاریخ'));
      const e = xlsStr(o,'گزارش‌دهنده');
      const t = xlsStr(o,'شرح مانع');
      if(!t) return;
      if(!d || !e){ bad.push('موانع، سطر ' + toFa(o.__row) + ': تاریخ یا گزارش‌دهنده ناقص است.'); return; }
      grab(d, e, fallbackProj).issues.push({
        text: t, zone: xlsStr(o,'محل مشکل'), who: xlsStr(o,'پیمانکار مربوطه')
      });
    });

    mac.forEach(o => {
      const d = xlDate(xlsGet(o,'تاریخ'));
      const e = xlsStr(o,'گزارش‌دهنده');
      const n2 = xlsStr(o,'ماشین‌آلات');
      if(!n2) return;
      if(!d || !e){ bad.push('ماشین‌آلات، سطر ' + toFa(o.__row) + ': تاریخ یا گزارش‌دهنده ناقص است.'); return; }
      grab(d, e, fallbackProj).machines.push({
        name: n2, zone: xlsStr(o,'محل کارکرد'), sub: xlsStr(o,'محل جزء') || xlsStr(o,'موقعیت جزء')
      });
    });

    const payloads = Array.from(groups.values()).map(g => ({
      type:'daily', date: g.date, project: g.project, engineer: g.engineer,
      contractors: g.contractors, issues: g.issues, machines: g.machines,
      machineNames: g.machines.map(m => m.name).filter(Boolean),
      issueParties: g.issues.map(x => x.who).filter(Boolean),
      totalOstad: g.contractors.reduce((t, c) => t + (Number(c.ostad) || 0), 0),
      totalShagerd: g.contractors.reduce((t, c) => t + (Number(c.shagerd) || 0), 0)
    }));
    payloads.forEach(p2 => { p2.totalWorkers = p2.totalOstad + p2.totalShagerd; });
    payloads.sort((a2, b2) => String(a2.date).localeCompare(String(b2.date)));
    return {payloads, nAct: acts.length, nIss: iss.length, nMac: mac.length, bad};
  }

  function xlsPreview(){
    const box = document.getElementById('xlsPrev');
    if(!box) return;
    if(!xlsParsed){ box.innerHTML = ''; return; }
    const r = xlsParsed;
    const nRows = r.payloads.reduce((t, p2) => t + p2.contractors.length, 0);
    const days = new Set(r.payloads.map(p2 => p2.date));
    const engs = new Set(r.payloads.map(p2 => p2.engineer));
    const nIss = r.payloads.reduce((t, p2) => t + p2.issues.length, 0);
    const nMac = r.payloads.reduce((t, p2) => t + p2.machines.length, 0);
    box.innerHTML = '<div class="xls-sum">'
      + '<b>' + (nRows || nIss || nMac ? 'آمادهٔ ثبت' : 'ردیف معتبری پیدا نشد') + '</b>'
      + '<div class="xs-line">'
      +   '<span><i>' + toFa(nRows) + '</i> ردیف فعالیت</span>'
      +   '<span><i>' + toFa(nIss) + '</i> مانع</span>'
      +   '<span><i>' + toFa(nMac) + '</i> ماشین‌آلات</span>'
      +   '<span><i>' + toFa(days.size) + '</i> روز</span>'
      +   '<span><i>' + toFa(engs.size) + '</i> گزارش‌دهنده</span>'
      +   '<span><i>' + toFa(r.payloads.length) + '</i> گزارش</span>'
      + '</div>'
      + (r.bad.length
          ? '<div class="xls-bad">' + r.bad.slice(0,8).map(esc).join('<br>')
            + (r.bad.length > 8 ? '<br>… و ' + toFa(r.bad.length - 8) + ' مورد دیگر' : '')
            + '</div>' : '')
      + (r.payloads.length
          ? '<div class="xls-go"><button type="button" class="mini go" id="xlsSend">'
            + 'ثبت ' + toFa(r.payloads.length) + ' گزارش در سامانه</button></div>' : '')
      + '<div class="xls-prog" id="xlsProg"></div>'
      + '</div>';
  }

  async function xlsSendAll(){
    if(!xlsParsed || !xlsParsed.payloads.length) return;
    const btn = document.getElementById('xlsSend');
    const prog = document.getElementById('xlsProg');
    if(btn) btn.disabled = true;
    const list = xlsParsed.payloads;
    let done = 0, fail = 0;
    const failed = [], left = [];
    for(let i = 0; i < list.length; i++){
      if(prog) prog.textContent = 'در حال ثبت ' + toFa(i + 1) + ' از ' + toFa(list.length) + '…';
      try{
        const r = await post(list[i]);
        if(r && r.state === 'confirmed') done++;
        else { fail++; left.push(list[i]); failed.push(list[i].date + ' — ' + list[i].engineer); }
      }catch(e){ fail++; left.push(list[i]); failed.push(list[i].date + ' — ' + list[i].engineer); }
    }
    clearNetCache();
    if(prog) prog.textContent = '';
    /* بار بعد فقط گزارش‌های ثبت‌نشده فرستاده می‌شود تا بقیه دو بار ثبت نشوند */
    xlsParsed.payloads = left;
    if(btn){ btn.disabled = !fail; btn.textContent = fail ? 'ثبت ' + toFa(fail) + ' گزارش باقی‌مانده' : 'همه ثبت شد'; }
    showDialog(fail ? 'warn' : 'ok', fail ? 'ثبت با خطا' : 'ثبت شد',
      toFa(done) + ' گزارش ثبت شد'
      + (fail ? '، ' + toFa(fail) + ' گزارش ثبت نشد:\n' + failed.slice(0,6).join('\n') : '.'));
    /* نام‌های تازه به فهرست‌های کمکی اضافه شوند و گزارش‌ها تازه شوند */
    try{
      const all = list.reduce((t, p2) => t.concat(p2.contractors), []);
      remember('projectList', list.map(p2 => p2.project).filter(Boolean));
      remember('engineerList', list.map(p2 => p2.engineer).filter(Boolean));
      remember('contractorList', all.map(c => c.name).filter(Boolean));
      remember('skillList', all.map(c => c.skill).filter(Boolean));
      remember('zoneList', all.map(c => c.zone).filter(Boolean));
      remember('subList', all.map(c => c.subzone).filter(Boolean));
      setTimeout(syncLists, 1200);
    }catch(e){}
    try{ loadReports(); }catch(e){}
  }

  (function xlsInit(){
    const tpl = document.getElementById('xlsTpl');
    const pickB = document.getElementById('xlsPick');
    const file = document.getElementById('xlsFile');
    const prev = document.getElementById('xlsPrev');
    if(!tpl || !file) return;
    tpl.addEventListener('click', xlsTemplate);
    if(pickB) pickB.addEventListener('click', () => file.click());
    file.addEventListener('change', async () => {
      const f = file.files && file.files[0];
      const nm = document.getElementById('xlsName');
      if(!f) return;
      if(nm) nm.textContent = f.name;
      if(!(await xlEnsure())) return;
      try{
        const buf = await f.arrayBuffer();
        const wb = XLSX.read(buf, {type:'array', cellDates:true});
        xlsParsed = xlsBuild(wb);
        xlsPreview();
      }catch(err){
        xlsParsed = null; xlsPreview();
        showDialog('err','فایل خوانده نشد',
          'این فایل اکسل خوانده نشد. فرم را از همین‌جا دانلود کنید و همان را پر کنید.');
      }
      file.value = '';
    });
    if(prev) prev.addEventListener('click', e => {
      if(e.target.closest('#xlsSend')) xlsSendAll();
    });
  })();

  function downloadBlob(blob, filename){
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportExcel(m){
    const {acts, iss, mac} = sheetData(m);
    const S = [{name: 'فعالیت‌ها', aoa: acts, head: 0, foot: 1, band: 'گزارش روزانهٔ کارگاه — ' + toFa(m.date || ''), w: [5, 12, 16, 16, 18, 15, 9, 8, 10, 12, 14, 48]}, {name: 'موانع', aoa: iss, head: 0, w: [5, 12, 16, 60, 14, 18]}];
    if(mac.length > 1) S.push({name: 'ماشین‌آلات', aoa: mac, head: 0, w: [5, 12, 16, 22, 14, 18]});
    return xlsSave('daily-report-' + toEn(m.date).replace(/[^\d]/g, '-'), S);
  }

