  /* ====== خروجی اکسل: تنها راه ساختن فایل ======
     await xlsSave('نام فایل', [برگه، …], {free: true برای خروجی‌های بیرون از اجازهٔ «ورود و خروج اکسل»})
     برگه‌ها در lib/xls-worker.js توضیح داده شده. اگر داده باید اول از سرور بیاید، به‌جای آرایه یک تابع بدهید (async () => برگه‌ها)؛ هیچ برگرداند = چیزی برای
     دانلود نیست و پیامش را خودش داده. برای خروجی بزرگ، برگه‌ها را مولد (async function*) بسازید تا صفحه بین برگه‌ها نفس بکشد. */
  const XL_LIB = 'lib/xlsx-0.18.5.full.min.js';
  /* کتابخانهٔ اکسل در خود صفحه: فقط برای خواندن فایل، همان لحظه‌ای که لازم شد */
  const xlLib = () => fvLib('XLSX', XL_LIB);
  async function xlEnsure(){ try{ await xlLib(); return true; }catch(e){ showDialog('err', 'ابزار اکسل بارگذاری نشد', 'اینترنت را بررسی کنید و دوباره بزنید.'); return false; } }
  /* کار سنگین روی صفحه: هر چند سطر یک بار صدا زده شود؛ بیش از ۲۴ میلی‌ثانیه پشت هم صفحه را نگه نمی‌دارد */
  let xlsLast = 0;
  async function xlsBreath(){ if(performance.now() - xlsLast < 24) return; await new Promise(r => setTimeout(r)); xlsLast = performance.now(); }
  /* سازنده: Worker، و اگر نشد (مرورگر قدیمی، فایل محلی) همان کد در خود صفحه */
  async function xlsMaker(){
    try{
      const w = new Worker('lib/xls-worker.js'), wait = () => new Promise((ok, no) => { w.onmessage = e => e.data.err ? no(new Error(e.data.err)) : ok(e.data); w.onerror = e => { e.preventDefault(); no(new Error(e.message || 'worker')); }; });
      try{ await wait(); }catch(e){ w.terminate(); throw e; }
      return {add: s => w.postMessage(s), out: async () => { const p = wait(); w.postMessage('out'); return (await p).buf; }, end: () => w.terminate()};
    }catch(e){ await fvLib('xlsBook', 'lib/xls-worker.js'); return Object.assign({end(){}}, window.xlsBook()); }
  }
  /* سربرگ فایل: نام پروژه، تهیه‌کننده و تاریخ */
  function xlsMeta(){ const m = {}; try{ m.project = String((pjCur() || {}).name || ''); m.by = activeUserName() || ''; m.date = todayShamsi(); }catch(e){} return m; }
  /* خواندن فایل‌های خودمان: سطرهای عنوان و «جمع» بالای سرستون خالی می‌شوند؛ شمارهٔ سطرها همان شمارهٔ فایل می‌ماند. فایل بی‌سربرگ دست نمی‌خورد */
  function xlsPlain(aoa){ const full = r => (r || []).filter(v => v != null && v !== '').length, sum = r => (r || []).some(v => v === 'جمع ردیف‌های دیده‌شده'), h = aoa.slice(0, 14).findIndex(r => full(r) > 1 && !sum(r)); return h > 0 ? aoa.map((r, i) => i < h ? [] : r) : aoa; }
  /* مقدارهای یک فهرست سایت برای ستون کشویی فرم */
  const xlsOpts = id => { const d = document.getElementById(id); return d ? [...new Set(Array.from(d.options, o => String(o.value).trim()).filter(Boolean))].slice(0, 800) : []; };
  const xlsRun = new Set();   /* فایلی که در حال ساخته شدن است با کلیک دوباره دو بار ساخته نشود */
  async function xlsSave(name, sheets, o){
    if(!(o && o.free) && !xlOk()){ xlNo(); return false; }
    if(xlsRun.has(name)) return false; xlsRun.add(name);
    let slow = false; const mk = xlsMaker(), t = setTimeout(() => { slow = true; shrToast('فایل اکسل ساخته می‌شود؛ می‌توانید به کارتان ادامه دهید'); }, 700);
    try{
      const L = typeof sheets === 'function' ? await sheets() : sheets, W = await mk; if(!L) return false; W.add({meta: xlsMeta()});
      for await (const s of L){ W.add(s); await xlsBreath(); }
      const buf = await W.out();
      downloadBlob(new Blob([buf], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), String(name).replace(/[\\/:*?"<>|]/g, '-') + '.xlsx');
      if(slow) shrToast('فایل اکسل آماده شد'); return true;
    }catch(e){ showDialog('err', 'فایل اکسل گرفته نشد', friendlyErr(e)); return false; }
    finally{ clearTimeout(t); xlsRun.delete(name); mk.then(w => w.end(), () => {}); }
  }
  /* عرض هر ستون از روی سرستون و چند سطر اول */
  const xlsWidths = (aoa, max) => { const top = aoa.slice(0, 80); return (aoa[0] || []).map((h, j) => Math.min(max || 48, Math.max(10, ...top.map(r => String(r[j] == null ? '' : r[j]).length + 2)))); };
  const xlsDay = () => toFa(todayShamsi()).replace(/\//g, '-');   /* تاریخ امروز برای نام فایل */
