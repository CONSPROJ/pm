  /* ====== خواندن ردیف پیمانکار ====== */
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

  function focusEl(el, input){
    el.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    input.classList.add('hl');
    input.focus();
    setTimeout(() => input.classList.remove('hl'), 1600);
  }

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
  const NET_TTL = 180000;   // حافظهٔ بستهٔ روز: ۳ دقیقه؛ با هر نوشتن پاک می‌شود
  function clearNetCache(){
    if(typeof clearBundle === 'function') clearBundle();
    if(typeof heavyCache !== 'undefined') heavyCache = {t:0, data:null};
    try{ window.popCacheClear && window.popCacheClear(); }catch(e){}
  }

