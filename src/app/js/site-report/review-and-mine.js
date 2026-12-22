  /* ====== بازبینی پیش از ارسال ====== */
  function crewData(el){
    return {
      name: el.querySelector('.c-name').value.trim(),
      skill: el.querySelector('.c-skill').value.trim(),
      o: num(el.querySelector('.c-ostad').value),
      s: num(el.querySelector('.c-shagerd').value),
      z: el.querySelector('.c-zone').value.trim(),
      z2: el.querySelector('.c-sub').value.trim(),
      a: el.querySelector('.c-act').value.trim()
    };
  }

  function renderReview(){
    const block = document.getElementById('reviewBlock');
    const body = document.getElementById('reviewBody');
    const meta = document.getElementById('reviewMeta');
    const cards = Array.from(crewRows.querySelectorAll('.crew'));
    const items = cards.map((el,i) => Object.assign(crewData(el), {i}))
      .filter(x => x.name || x.a || x.o || x.s);
    const iss = Array.from(issueRows.querySelectorAll('.issue'))
      .map((el,i) => ({i,
        text: el.querySelector('.i-text').value.trim(),
        zone: el.querySelector('.i-zone').value.trim(),
        who:  el.querySelector('.i-who').value.trim()}))
      .filter(x => x.text);
    const issLines = [];
    iss.forEach(x => x.text.split(/\r?\n/).map(t => t.trim()).filter(Boolean)
      .forEach(t => issLines.push({i:x.i, text:t, zone:x.zone, who:x.who})));

    const mach = Array.from(machineRows.querySelectorAll('.machine'))
      .map((el,i) => ({i,
        name: el.querySelector('.m-name').value.trim(),
        zone: el.querySelector('.m-zone').value.trim(),
        sub:  el.querySelector('.m-sub').value.trim()}))
      .filter(x => x.name);
    if(reportType() === 'admin'){
      const a = collectAdmin();
      const cards = []
        .concat(a.statements.filter(x => x.contractName || x.number || x.amount).map(x =>
          '<div class="rv"><div class="top"><span class="pill kind">صورت وضعیت</span>'
          + '<b>'+esc(x.contractName || '—')+'</b>'
          + (x.number ? '<span class="pill">شماره '+esc(x.number)+'</span>' : '')
          + (x.amount ? '<span class="pill">'+esc(x.amount)+'</span>' : '')
          + (x.party ? '<span class="pill sk">'+esc(x.party)+'</span>' : '')
          + (x.notify ? '<span class="pill z">'+esc(x.notify)+'</span>' : '')
          + '</div>'+(x.note ? '<div class="act">'+esc(x.note)+'</div>' : '')+'</div>'))
        .concat(a.contracts.filter(x => x.title || x.number).map(x =>
          '<div class="rv"><div class="top"><span class="pill kind">قرارداد</span>'
          + '<b>'+esc(x.title || '—')+'</b>'
          + (x.number ? '<span class="pill">شماره '+esc(x.number)+'</span>' : '')
          + (x.party ? '<span class="pill sk">'+esc(x.party)+'</span>' : '')
          + (x.notify ? '<span class="pill z">'+esc(x.notify)+'</span>' : '')
          + '</div>'+(x.subject ? '<div class="act">'+esc(x.subject)+'</div>' : '')+'</div>'))
        .concat(a.minutes.filter(x => x.subject || x.items.length).map(x =>
          '<div class="rv"><div class="top"><span class="pill kind">صورتجلسه</span>'
          + '<b>'+esc(x.subject || '—')+'</b>'
          + (x.owner ? '<span class="pill sk">'+esc(x.owner)+'</span>' : '')
          + (x.actionDate ? '<span class="pill">'+esc(x.actionDate)+'</span>' : '')
          + '</div>'
          + x.items.map((t,i) => '<div class="iss-line">'+toFa(i+1)+') '+esc(t)+'</div>').join('')
          + '</div>'))
        .concat(a.letters.filter(x => x.subject || x.number).map(x =>
          '<div class="rv"><div class="top"><span class="pill kind">نامه</span>'
          + '<b>'+esc(x.subject || '—')+'</b>'
          + (x.number ? '<span class="pill">شماره '+esc(x.number)+'</span>' : '')
          + (x.sentDate ? '<span class="pill">'+esc(x.sentDate)+'</span>' : '')
          + (x.notify ? '<span class="pill z">'+esc(x.notify)+'</span>' : '')
          + '</div></div>'));
      if(!cards.length){ block.hidden = true; body.innerHTML = ''; return; }
      block.hidden = false;
      meta.textContent = toFa(cards.length) + ' مورد اداری';
      body.innerHTML = cards.join('');
      return;
    }
    if(!items.length && !iss.length && !mach.length){
      block.hidden = true; body.innerHTML = '';
      if(typeof rebuildWriteJump === 'function') rebuildWriteJump();
      return;
    }
    block.hidden = false;
    meta.textContent = toFa(items.length) + ' پیمانکار · ' + toFa(issLines.length) + ' مانع · ' + toFa(mach.length) + ' ماشین';

    body.innerHTML = items.map(x =>
      '<div class="rv"><div class="top"><span class="pill kind">گزارش</span><b>'+esc(x.name || 'بدون نام')+'</b>'
      + (x.skill ? '<span class="pill sk">'+esc(x.skill)+'</span>' : '')
      + '<span class="pill">'+toFa(x.o)+' + '+toFa(x.s)+' نفر</span>'
      + (x.z ? '<span class="pill z">'+esc(x.z)+'</span>' : '')
      + (x.z2 ? '<span class="pill z">'+esc(x.z2)+'</span>' : '')
      + '<span class="row-act"><button type="button" class="mini" data-rv-edit="'+x.i+'">ویرایش</button>'
      + '<button type="button" class="mini danger" data-rv-del="'+x.i+'">حذف</button></span></div>'
      + (x.a ? '<div class="act">'+esc(x.a)+'</div>' : '')
      + '</div>'
    ).join('') + issLines.map(x =>
      '<div class="rv issue-rv"><div class="top"><span class="pill kind iss">مشکل</span>'
      + '<span style="flex:1;min-width:0;font-size:13px;">'+esc(x.text)+'</span>'
      + issueMetaHtml(x)
      + '<span class="row-act"><button type="button" class="mini" data-ri-edit="'+x.i+'">ویرایش</button>'
      + '<button type="button" class="mini danger" data-ri-del="'+x.i+'">حذف</button></span></div></div>'
    ).join('') + mach.map(x =>
      '<div class="rv"><div class="top"><span class="pill mc">ماشین</span>'
      + '<b>'+esc(x.name)+'</b>'
      + machineMetaHtml(x)
      + '<span class="row-act"><button type="button" class="mini" data-rm-edit="'+x.i+'">ویرایش</button>'
      + '<button type="button" class="mini danger" data-rm-del="'+x.i+'">حذف</button></span></div></div>'
    ).join('');
  }

  function focusEl(el, input){
    el.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    input.classList.add('hl');
    input.focus();
    setTimeout(() => input.classList.remove('hl'), 1600);
  }

  document.getElementById('reviewBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    const crews = Array.from(crewRows.querySelectorAll('.crew'));
    const isss = Array.from(issueRows.querySelectorAll('.issue'));
    if(b.dataset.rvEdit != null){
      const el = crews[+b.dataset.rvEdit]; if(el) focusEl(el, el.querySelector('.c-name'));
    }else if(b.dataset.rvDel != null){
      const el = crews[+b.dataset.rvDel]; if(!el) return;
      el.remove();
      if(!crewRows.querySelector('.crew')) addCrew();
      renumber(); totals(); saveDraft();
    }else if(b.dataset.riEdit != null){
      const el = isss[+b.dataset.riEdit]; if(el) focusEl(el, el.querySelector('.i-text'));
    }else if(b.dataset.riDel != null){
      const el = isss[+b.dataset.riDel]; if(!el) return;
      el.remove();
      if(!issueRows.querySelector('.issue')) addIssue();
      renumber(); totals(); saveDraft();
    }else if(b.dataset.rmEdit != null){
      const el = machineRows.querySelectorAll('.machine')[+b.dataset.rmEdit];
      if(el) focusEl(el, el.querySelector('.m-name'));
    }else if(b.dataset.rmDel != null){
      const el = machineRows.querySelectorAll('.machine')[+b.dataset.rmDel];
      if(!el) return;
      el.remove();
      if(!machineRows.querySelector('.machine')) addMachine();
      renumber(); totals(); saveDraft();
    }
  });

  /* ====== ثبت‌شده‌های من + ویرایش و حذف روی گوگل‌شیت ====== */
  /* شناسهٔ هر جدول در پایگاه جداست (صورت وضعیت ۱۲ و نامهٔ ۱۲ و فعالیت ۱۲ هم‌زمان هستند).؛ کارتابل و کارت‌ها
     سند دیگری را نشان می‌دادند و ثبت‌ها روی ردیف اشتباه در حافظه می‌نشست. حالا با «نوع + شناسه». */
  const ROWK = new WeakMap();
  const rowKN = k => { k = String(k || ''); return /^(activity|issue|machine|report|day)$/.test(k) ? 'day' : (/^(task|tasks|فعالیت)$/.test(k) ? 'task' : k); };
  class RowMapK extends Map{
    constructor(){ super(); this.kk = new Map(); }
    setK(kind, id, row){ if(id == null || id === '' || !row) return; kind = rowKN(kind); this.kk.set(kind + ':' + String(id), row); try{ ROWK.set(row, kind); }catch(e){} super.set(id, row); }
    get(id, kind){
      if(!kind) return super.get(id);
      kind = rowKN(kind);
      const r = this.kk.get(kind + ':' + String(id)); if(r) return r;
      const r2 = super.get(id) || super.get(String(id));
      return (r2 && (!ROWK.has(r2) || ROWK.get(r2) === kind)) ? r2 : undefined;
    }
  }
  const rowMap = new RowMapK();

  // برگه‌های موانع و ماشین‌آلات جدا شده‌اند
  const I = {
    id:['شناسه','id'], rid:['شناسه گزارش'], time:['زمان ثبت'],
    text:['شرح مانع','مشکلات و موانع','مشکل'],
    zone:['محل مشکل','محل'], who:['پیمانکار مربوطه','پیمانکار'], photos:['عکس','photos']
  };
  const M = {
    id:['شناسه','id'], rid:['شناسه گزارش'], time:['زمان ثبت'],
    name:['ماشین‌آلات','ماشین آلات','machines'],
    zone:['محل کارکرد','محل'], sub:['محل جزء','موقعیت جزء','موقعیت']
  };

  // خروجی همیشه {rows, issues, machines} است؛ پاسخ قدیمیِ آرایه‌ای هم پشتیبانی می‌شود
  // کش کوتاه‌مدت مرورگر تا رفت‌وبرگشت‌های تکراری حذف شود
  const netCache = new Map();
  const NET_TTL = 180000;   // ۳ دقیقه؛ با هر نوشتن پاک می‌شود
  async function getJSON(url){
    const hit = netCache.get(url);
    if(hit && Date.now() - hit.t < NET_TTL) return hit.v;
    const res = await fetch(url, {cache:'no-store'});
    const v = await res.json();
    netCache.set(url, {t: Date.now(), v});
    return v;
  }
  function clearNetCache(){
    netCache.clear();
    if(typeof clearBundle === 'function') clearBundle();
    if(typeof heavyCache !== 'undefined') heavyCache = {t:0, data:null};
    try{ window.popCacheClear && window.popCacheClear(); }catch(e){}
  }

