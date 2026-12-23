  /* ====== راهنمای کامل سامانه ======
     هر بخش: چه کاری می‌کند، کجاست (مسیر)، قدم‌به‌قدم و نکته‌ها؛ فقط بخش‌هایی
     که این کاربر دسترسی دارد. از «دسترسی سریع»، پایان معرفی و جست‌وجو باز می‌شود. */
  const vis = f => { try{ return !!f(); }catch(e){ return false; } };
  const HELP = () => [
    {k:'home', ic:'kart', c:'hc-sky', t:'خانه و کارتابل', s:'صفحهٔ اول هر کس، متناسب با کارش', w:['نوار پایین','خانه'],
     steps:['بالای صفحه، کارهای شما، گذشته از موعد و موعد تا ۷ روز را می‌بینید؛ روی هر عدد بزنید.','«کار امروز» یعنی گزارش‌هایی که امروز باید ثبت کنید، مرخصی یا جریمهٔ منتظر تأیید شما.','«دسترسی سریع» را باز کنید تا هر کار را با مسیرش ببینید.','کاشی‌های «کارتابل من» بنا به کاربری شما عوض می‌شوند؛ مثلاً انباردار، کاشی انبار دارد.','«اولویت‌ها» مهم‌ترین موارد دفتر فنی و اجرایی است که منتظر شماست.'],
     tips:['عدد قرمز روی کاشی یعنی چیزی منتظر اقدام شماست.'], go: () => switchTab('home')},
    {k:'crew', ic:'crew', c:'hc-sky', t:'گزارش روزانهٔ پیمانکاری', s:'نفرات، فعالیت، ماشین‌آلات و موانع روز', w:['ثبت تازه +','گزارش پیمانکاری'], show: () => hmCan('write.daily'),
     steps:['دکمهٔ + وسط نوار پایین را بزنید و «گزارش پیمانکاری» را انتخاب کنید.','تاریخ گزارش را بررسی کنید (پیش‌فرض: دیروز یا امروز).','برای هر پیمانکار: نام، تعداد استادکار و کارگر، شرح فعالیت، طبقه و محل کار.','ماشین‌آلات و موانع روز را در بخش‌های خودشان اضافه کنید؛ عکس هم می‌شود گذاشت.','آخر فرم «ثبت گزارش» را بزنید.'],
     tips:['اگر وسط کار بیرون بروید، پیش‌نویس می‌ماند و بعداً «ادامه» می‌دهید.','اگر برای همان روز گزارش داشته باشید، سامانه هشدار می‌دهد و همان را برای ویرایش باز می‌کند.'], go: () => homeWrite('crew')},
    {k:'wrk', ic:'wrk', c:'hc-grn', t:'گزارش کارگری', s:'حضور، کارکرد، اضافه‌کاری و انتقال مصالح', w:['ثبت تازه +','گزارش کارگری'], show: () => hmCan('write.crew'),
     steps:['+ ← «گزارش کارگری».','کارگرانی را که امروز با شما کار کرده‌اند با جست‌وجوی نام، سمت یا کد اضافه کنید.','ساعت ورود و خروج، محل و شرح کار هر نفر را بنویسید؛ یک ساعت ناهار خودکار کم می‌شود.','اضافه‌کاری و انتقال مصالح در زبانه‌های همان بخش است.','در پایان «ذخیره» را بزنید؛ ردیف‌ها پس از ذخیره قفل می‌شوند.'],
     tips:['برای غیبت، جریمه یا پاداش روی هر کارگر بزنید.','خروجی اکسل و PDF با امضای مسئولان آماده است.'], go: () => homeWrite('wrk')},
    {k:'hse', ic:'hse', c:'hc-amb', t:'گزارش HSE', s:'حادثه، عامل، تصویر و جریمه', w:['ثبت تازه +','گزارش HSE'], show: () => hmCan('write.hse'),
     steps:['+ ← «گزارش HSE».','نوع رویداد، محل و شرح را بنویسید و عکس بگذارید.','اگر جریمه دارد، پیمانکار یا کارگر و مبلغ را انتخاب کنید.','ثبت کنید؛ دریافت‌کنندگان اعلان HSE خبردار می‌شوند.'], tips:[], go: () => homeWrite('hse')},
    {k:'prc', ic:'prc', c:'hc-teal', t:'تدارکات و درخواست خرید', s:'از درخواست تا تحویل انبار', w:['ثبت تازه +','گزارش تدارکات'], show: () => hmCan('write.prc'),
     steps:['+ ← «گزارش تدارکات» ← «درخواست خرید تازه».','واحد درخواست‌کننده و اقلام (شرح، مقدار، واحد) را بنویسید؛ عکس یا پیش‌فاکتور هم بگذارید.','در «پیگیری خریدها» وضعیت هر قلم را عوض کنید: تأیید، در حال خرید، خریداری شد.','وقتی انبار رسید بزند، قلم خودکار «تحویل انبار» می‌شود.'],
     tips:['قلم‌های دیرمانده بحرانی می‌شوند و به مسئولان اعلان می‌رود.'], go: () => homeWrite('prc', 'new')},
    {k:'wh', ic:'wh', c:'hc-amb', t:'انبار', s:'موجودی، رسید، حواله، امانت و درخواست کالا', w:['ثبت تازه +','انبار'], show: () => window.whVisible && window.whVisible(),
     steps:['+ ← «انبار». انباردار: موجودی، رسید، حواله، درخواست‌ها و گردش. بقیه: درخواست کالا و درخواست‌های من.','رسید: کالاهای خریداری‌شده را از درخواست خرید تیک بزنید، یا «خرید مستقیم» را بزنید.','حواله: تحویل‌گیرنده (شخص یا پیمانکار)، طبقه و فعالیت را بنویسید؛ برای ابزار برگشتی «امانت» با موعد برگشت.','تحویل‌گیرنده در بخش انبار «تأیید دریافت» می‌زند.','درخواست کالا: کالا و مقدار و محل مصرف؛ پس از تأیید، انباردار حواله صادر می‌کند.','انبارگردانی: روی «شمارش» هر کالا بزنید و عدد واقعی را بنویسید.'],
     tips:['زیر حد سفارش، دکمهٔ «ساخت درخواست خرید» فرم تدارکات را خودکار پر می‌کند.','روی هر کالا بزنید تا کاردکس (همهٔ ورود و خروج‌ها) باز شود.'], go: () => homeWrite('wh', '')},
    {k:'qc', ic:'qc', c:'hc-sky', t:'کنترل کیفیت', s:'درخواست بازرسی، چک‌لیست و NCR', w:['ثبت تازه +','کنترل کیفیت'], show: () => window.qcVisible && window.qcVisible(),
     steps:['+ ← «کنترل کیفیت» ← «درخواست تازه»: پیمانکار، طبقه، فعالیت و چک‌لیست را انتخاب کنید.','بازرس در «درخواست‌های بازرسی» روی «بازرسی» می‌زند و هر بند را مطابق، نامطابق یا N/A علامت می‌زند.','نتیجه: پذیرفته، پذیرفته مشروط یا رد. در رد، NCR خودکار ساخته می‌شود.','پیمانکار در «عدم انطباق‌ها» اقدام اصلاحی را ثبت می‌کند و بازرس تأیید و می‌بندد.'],
     tips:['چک‌لیست‌ها را مدیر کیفیت در زبانهٔ «چک‌لیست‌ها» ویرایش یا اضافه می‌کند.','NCRهای دیرکرد قرمز می‌شوند.'], go: () => homeWrite('qc', '')},
    {k:'co', ic:'co', c:'hc-amb', t:'تغییرات و ادعاها', s:'دستور تغییر کار، ادعای پیمانکار و ادعا از کارفرما', w:['ثبت تازه +','تغییرات و ادعاها'], show: () => window.coVisible && window.coVisible(),
     steps:['+ ← «تغییرات و ادعاها» ← «ثبت تازه».','نوع، طرف، قرارداد مربوط، علت و عنوان را بنویسید.','اثر مالی (افزایش یا کاهش، به ریال) و اثر زمانی (روز) را وارد کنید و پیوست بگذارید.','تصمیم‌گیرنده: در بررسی، تأیید (با مبلغ تأییدشده)، یا رد.','پس از تأیید، «اعمال در صورت وضعیت» با شمارهٔ صورت وضعیت.'],
     tips:['جمع تغییرات تأییدشده در بودجه و جریان نقدی و پروندهٔ پیمانکار حساب می‌شود.'], go: () => homeWrite('co', 'list')},
    {k:'mc', ic:'mc', c:'hc-ind', t:'ماشین‌آلات', s:'کارکرد، خرابی، سرویس و هزینه', w:['ثبت تازه +','ماشین‌آلات'], show: () => window.mcVisible && window.mcVisible(),
     steps:['+ ← «ماشین‌آلات». مدیر: «دستگاه تازه» با نرخ ساعتی و دورهٔ سرویس.','روی کارت هر دستگاه: «کارکرد» (ساعت، اپراتور، محل)، «خرابی» (ساعت توقف، شرح) یا «سرویس».','پس از تعمیر، در «سوابق» روی «رفع شد» بزنید.'],
     tips:['نوار زیر هر دستگاه نشان می‌دهد چقدر تا سرویس بعدی مانده.'], go: () => homeWrite('mc', 'list')},
    {k:'tasks', ic:'task', c:'hc-ind', t:'لیست فعالیت', s:'کارهای ابلاغ‌شده، موعد، موانع و پیشرفت', w:['نوار پایین','میز کار'], show: () => tabOk('tasks'),
     steps:['از نوار پایین «میز کار» را بزنید.','با کاشی‌ها بین افراد، پیمانکاران، طبقات و تقویم جابه‌جا شوید.','روی هر کار بزنید: وضعیت، درصد پیشرفت، مانع، نظر و تلنگر.','افزودن فعالیت تازه با موعد (اگر دسترسی دارید).'],
     tips:['ادمین می‌تواند نمای پیش‌فرض (ترتیب و گروه‌بندی) را برای همه ذخیره کند.'], go: () => switchTab('tasks')},
    {k:'docs', ic:'doc', c:'hc-vio', t:'اسناد و دفتر فنی', s:'صورت وضعیت، قرارداد، نامه، صورتجلسه، اسناد طراحی', w:['نوار پایین','اسناد'], show: () => tabOk('admin'),
     steps:['از نوار پایین «اسناد» را بزنید و دسته را انتخاب کنید.','سند تازه: فرم دسته را پر کنید و فایل بکشید و رها کنید.','گردش بررسی: بررسی داخلی (چندنفره) ← کارفرما ← تأیید یا پرداخت؛ موعد هر مرحله روی خط زمان پیداست.','نمای فهرستی، تازه‌ترین‌ها یا جدولی (مثل DCC) را از نوار بالای فهرست انتخاب کنید.'],
     tips:['«همهٔ اسناد» یک جدول جامع مثل نوشن است با ستون‌های دلخواه.','خروجی اکسل و PDF هر دسته آماده است.'], go: () => switchTab('admin')},
    {k:'arc', ic:'doc', c:'hc-vio', t:'آرشیو و گالری پیشرفت', s:'همهٔ فایل‌ها، فرم‌های خام و عکس‌های کارگاه', w:['اسناد','آرشیو'], show: () => tabOk('admin'),
     steps:['اسناد ← کاشی «آرشیو».','«فایل‌ها»: همهٔ پیوست‌ها با جست‌وجو و فیلتر نوع.','«فرم‌ها»: فرم‌های خام برای دانلود (مجوز کار، چک‌لیست…).','«گالری پیشرفت»: عکس‌های کارگاه به ترتیب ماه؛ با «+ عکس پیشرفت» عکس تازه با طبقه و فعالیت بگذارید.'], tips:[], go: () => { switchTab('admin'); setTimeout(() => { const b = document.querySelector('[data-admcat="archive"]'); if(b) b.click(); }, 300); }},
    {k:'rep', ic:'chart', c:'hc-grn', t:'گزارش‌ها', s:'روزانه، هفتگی، مالی، نیرو، کنترل پروژه، بودجه، انبار، کیفیت', w:['نوار پایین','گزارش‌ها'], show: () => tabOk('view'),
     steps:['از نوار پایین «گزارش‌ها» را بزنید و کاشی گزارش را انتخاب کنید.','بازهٔ روزانه، هفتگی یا ماهانه و تاریخ را عوض کنید.','کنترل پروژه: منحنی S، تأخیرها و راندمان. بودجه و جریان نقدی: تعهد، پرداخت و پیش‌بینی.','خلاصهٔ پروژه را به‌صورت اسلاید ببینید (اگر دسترسی دارید).'],
     tips:['تقریباً همهٔ گزارش‌ها خروجی اکسل دارند.'], go: () => switchTab('view')},
    {k:'msg', ic:'msg', c:'hc-teal', t:'پیام‌ها و اعلان‌ها', s:'گفت‌وگو، تلنگر، نظرها و یادآوری‌ها', w:['بالای صفحه','پیام‌ها / زنگوله'],
     steps:['آیکن پیام بالای صفحه: گفت‌وگو با همکاران؛ عکس و فایل هم می‌شود فرستاد.','زنگوله: تلنگرها، نظرها، موعدها و نقص گزارش‌ها. روی هر اعلان بزنید تا به همان مورد بروید.','آیکن کارت‌ها: مرور کارت‌به‌کارت موارد نیازمند اقدام.'], tips:['صدای اعلان را از پروفایل ← تنظیمات روشن یا خاموش کنید.'], go: () => { const b = document.getElementById('bellBtn'); if(b) b.click(); }},
    {k:'find', ic:'search', c:'hc-teal', t:'جست‌وجوی سراسری', s:'سند، شخص، پیمانکار، فعالیت و بخش', w:['بالای صفحه','ذره‌بین'],
     steps:['ذره‌بین بالای صفحه (یا Ctrl+K در رایانه) را بزنید.','چند حرف بنویسید؛ نتیجه‌ها دسته‌بندی‌شده می‌آیند.','روی نتیجه بزنید تا مستقیم باز شود.'], tips:[], go: () => { const b = document.getElementById('spBtn'); if(b) b.click(); }},
    {k:'prof', ic:'people', c:'hc-sky', t:'پروفایل و تنظیمات', s:'عکس، کاور، ظاهر، اندازهٔ نوشته، مرخصی', w:['بالای صفحه','عکس شما'],
     steps:['روی عکس خود بالای صفحه بزنید.','عکس پروفایل و کاور را عوض کنید.','پوسته (روز، شب، خودکار)، اندازهٔ نوشته‌ها، حرکت و صدا را تنظیم کنید.','درخواست مرخصی و پیگیری آن هم همین‌جاست.'], tips:['معرفی سامانه و همین راهنما از پروفایل هم در دسترس است.'], go: () => { const b = document.getElementById('whoChip'); if(b) b.click(); }},
    {k:'off', ic:'shield', c:'hc-ind', t:'کار بدون اینترنت و امنیت', s:'ثبت در صف، خروج خودکار، رمز', w:['همه‌جا'],
     steps:['اگر اینترنت قطع شود، بالای صفحه «آفلاین» می‌آید. ثبت‌های انبار، کیفیت، تغییرات، ماشین‌آلات و گالری در صف می‌مانند.','با وصل شدن، صف خودکار فرستاده می‌شود؛ روی نشانگر هم می‌شود زد.','اگر ادمین «خروج خودکار» را روشن کرده باشد، بعد از مدتی بی‌کاری باید دوباره وارد شوید.','از پروفایل می‌توانید از همهٔ دستگاه‌های دیگر خارج شوید.'],
     tips:['رمز خود را به کسی ندهید؛ هر ورود و تغییر با نام شما ثبت می‌شود.']},
    {k:'adm', ic:'shield', c:'hc-amb', t:'مدیریت: کاربران، دسترسی، امنیت و پشتیبان', s:'فقط برای ادمین', w:['خانه','مدیریت سامانه'], show: () => isAdminUser(),
     steps:['مدیریت سامانه ← «حساب کاربران»: افزودن کاربر، سمت و رمز. دسترسی هر سمت و هر نفر در بخش «دسترسی‌ها» است.','«پشتیبان و امنیت»: وضعیت سرور، خروج خودکار، پشتیبان دانلودی و پشتیبان رمزدار در فضای ابری (دستی یا خودکار روزانه).','«سابقهٔ تغییرات»: هر افزودن، ویرایش، حذف و ورود با نام و دستگاه.','«یکی کردن نام‌های تکراری»: افراد، شرکت‌ها، طبقات و محل‌ها.'],
     tips:['رمز پشتیبان را جایی امن یادداشت کنید؛ بدون آن فایل‌های پشتیبان باز نمی‌شوند.'], go: () => window.acOpen('ov')}
  ].filter(x => !x.show || vis(x.show));
  const hc = {q: '', open: ''};
  function helpPaint(){
    const box = document.querySelector('.hc-list'); if(!box) return;
    const q = arcNorm(hc.q), L = HELP().filter(x => !q || arcNorm([x.t, x.s, x.steps.join(' '), (x.tips || []).join(' ')].join(' ')).indexOf(q) !== -1);
    box.innerHTML = L.length ? L.map((x, i) => '<div class="hc-it ' + x.c + (hc.open === x.k ? ' on' : '') + '" style="--q:' + i + '">'
        + '<button type="button" class="hc-h" data-hck="' + x.k + '"><span class="hc-ic">' + (HM_I[x.ic] || HM_I.help) + '</span><span class="hc-t"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span><span class="hc-cv">' + HM_I.go + '</span></button>'
        + '<div class="hc-bw"><div class="hc-b"><div class="hc-w"><u>کجاست:</u>' + x.w.map(p => '<i>' + esc(p) + '</i>').join('<em>' + HM_I.go + '</em>') + '</div>'
        +   '<ol class="hc-st">' + x.steps.map((st, j) => '<li style="--j:' + j + '"><span>' + toFa(j + 1) + '</span><p>' + esc(st) + '</p></li>').join('') + '</ol>'
        +   ((x.tips || []).length ? '<div class="hc-tips">' + x.tips.map(t => '<p>' + HM_I.flag + esc(t) + '</p>').join('') + '</div>' : '')
        +   (x.go ? '<button type="button" class="hc-go" data-hcgo="' + x.k + '">برو به همین بخش' + HM_I.go + '</button>' : '') + '</div></div></div>').join('')
      : '<div class="hc-none">موردی پیدا نشد؛ عبارت دیگری بنویسید.</div>';
  }
  function helpOpen(k){
    let bg = document.getElementById('helpCenter');
    if(!bg){
      bg = document.createElement('div'); bg.id = 'helpCenter'; bg.className = 'hc-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true'); bg.setAttribute('aria-label', 'راهنمای سامانه');
      bg.innerHTML = '<div class="hc-sh"><div class="hc-top"><span class="hc-logo">' + HM_I.help + '</span><span class="hc-tt"><b>راهنمای کامل سامانه</b><small>هر بخش کجاست و قدم‌به‌قدم چطور کار می‌کند</small></span><button type="button" class="hc-x" data-hcx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
        + '<label class="hc-q">' + HM_I.search + '<input type="search" data-hcq placeholder="دنبال چه می‌گردید؟ مثلاً حواله، NCR، مرخصی…"></label>'
        + '<div class="hc-acts"><button type="button" data-hcintro="1">' + HM_I.show + 'معرفی تصویری</button><button type="button" data-hctour="1">' + HM_I.compass + 'راهنمای روی صفحه</button></div>'
        + '<div class="hc-list"></div></div>';
      document.body.appendChild(bg);
      bg.addEventListener('click', e => {
        if(e.target === bg || e.target.closest('[data-hcx]')){ helpClose(); return; }
        const h = e.target.closest('[data-hck]'); if(h){ hc.open = hc.open === h.dataset.hck ? '' : h.dataset.hck; const it = h.closest('.hc-it'); bg.querySelectorAll('.hc-it.on').forEach(x => { if(x !== it) x.classList.remove('on'); }); it.classList.toggle('on', hc.open === h.dataset.hck); if(hc.open) setTimeout(() => { try{ it.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }catch(err){} }, 260); return; }
        const g = e.target.closest('[data-hcgo]'); if(g){ const x = HELP().find(y => y.k === g.dataset.hcgo); helpClose(); if(x && x.go) setTimeout(() => { try{ x.go(); }catch(err){} }, 200); return; }
        if(e.target.closest('[data-hcintro]')){ helpClose(); setTimeout(() => { try{ introShow(); }catch(err){} }, 250); return; }
        if(e.target.closest('[data-hctour]')){ helpClose(); setTimeout(() => { try{ switchTab('home'); tourStart(); }catch(err){} }, 250); return; }
      });
      bg.addEventListener('input', e => { if(e.target.matches('[data-hcq]')){ hc.q = e.target.value; helpPaint(); } });
      document.addEventListener('keydown', e => { if(e.key === 'Escape' && document.getElementById('helpCenter') && !document.getElementById('helpCenter').hidden) helpClose(); });
    }
    hc.q = ''; hc.open = k || ''; const qi = bg.querySelector('[data-hcq]'); if(qi) qi.value = '';
    bg.hidden = false; void bg.offsetWidth; bg.classList.add('in'); document.documentElement.classList.add('hc-open');
    helpPaint();
  }
  function helpClose(){ const bg = document.getElementById('helpCenter'); if(!bg) return; bg.classList.remove('in'); document.documentElement.classList.remove('hc-open'); setTimeout(() => { bg.hidden = true; }, 300); }
  window.helpOpen = helpOpen;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('[data-h3qs]')) return;
    const sec = e.target.closest('.h3-q'), q = arcNorm(e.target.value.trim());
    sec.classList.toggle('q', !!q);
    let n = 0;
    sec.querySelectorAll('.h3-qr').forEach(r => { const hit = !q || arcNorm(r.dataset.qs || '').indexOf(q) !== -1; r.classList.toggle('hit', !!q && hit); if(q && hit) n++; });
    const none = sec.querySelector('.h3-qnone'); if(none) none.hidden = !q || n > 0;
  });
  /* ابزارهای پیگیری و ابزارهای مدیریت هر کس. خانه، میز کار و کنسول مدیریت هر سه همین‌جا، در همان لحظه می‌پرسند؛
     فهرست مانده از رسم قبلی خانه پیش از رسیدن نقش کاربر خالی یا ناقص بود */
  const h3Tool = (k, t, sub, ic, c, n, alert, attr) => ({k, t, sub, ic, c, n, alert, attr: attr || 'data-h3k="' + k + '"'});
  function h3FolTools(){ const L = [], add = (...a) => L.push(h3Tool(...a));
    /* «نیازمند توجه» و «اخبار» همان دسته‌های کارت‌های فعالیت‌اند؛ کاشی جدا تکراری بود */
    let gen = false; try{ gen = canSendGeneral(); }catch(e){}
    if(gen){ add('gen', 'ابلاغ', 'فعالیت، صورت وضعیت، قرارداد', PF_I.mega, 'hc-grn'); /* «تقویم موعدها» همان زبانهٔ «تقویم» فعالیت‌هاست؛ تکرار نمی‌شود */ }
    else if(tabOk('tasks')) add('cal2', 'تقویم موعدها', 'موعدهای فعالیت‌ها', KT_I.cal, 'hc-ind', null, false, 'data-hm="cal"');
    try{ if(canRemind()) add('rem', 'یادآورها', 'ثبت و فهرست', PF_I.log, 'hc-amb'); }catch(e){}
    try{ if(wrkFineApprover()){ const nf = (wrkPending || []).filter(isFineAny).length; add('fine', 'جریمه‌ها', nf ? 'منتظر تأیید شما' : 'جریمهٔ تازه‌ای نیست', TD_I.warn, 'hc-amb', nf || null, nf); } }catch(e){}
    /* «پیام‌ها» دکمهٔ ثابت سربرگ است؛ در میز کار تکرار نمی‌شود */
    /* گزارش‌های پروژه در ردیف «گزارش‌ها» هست */
    if(hmCan('rep.hr')) add('ctr', 'پیمانکاران', 'جست‌وجو و پرونده', KT_I.ctr, 'hc-amb');
    return L; }
  function h3AdmTools(){ const L = [], add = (...a) => L.push(h3Tool(...a));
    const isA = (function(){ try{ return isAdminUser(); }catch(e){ return false; } })();
    const admU = isA || hmCan('users.manage'), ctT = hmCan('ctr.contact') || hmCan('rep.hr');
    const so = (k, t) => 'data-h3s="' + k + '|' + t + '"';
    if(admU) add('users', 'حساب کاربران', 'ساخت حساب، سمت، رمز و غیرفعال کردن', HM_I.people, 'hc-sky', null, false, so('users', 'حساب کاربران'));
    if(ctT) add('ct', 'مرکز پرونده‌ها', 'طرف‌ها، پرسنل، قرارداد و مالی، تطبیق نام‌ها', KT_I.ctr, 'hc-grn', null, false, so('ct', 'مرکز پرونده‌ها'));
    if(isA){ add('data', 'تطبیق و اصلاح داده‌ها', 'نام‌ها، محل‌ها و فضاها، رشته‌ها و تخصص‌ها — در مرکز پرونده‌ها', HM_I.doc, 'hc-amb', null, false, so('data', 'تطبیق و اصلاح داده‌ها'));
             add('rpt', 'مسئولان ثبت روزانه', 'چه کسانی هر روز باید ثبت کنند', HM_I.clock, 'hc-ind', null, false, so('rpt', 'مسئولان ثبت روزانه'));
             add('sec', 'پشتیبان و امنیت', 'گرفتن و برگرداندن پشتیبان و وضعیت سرور', BK_I.shield, 'hc-red', null, false, so('sec', 'پشتیبان و امنیت'));
             add('up', 'محل نگهداری فایل‌ها', 'فضای ابری یا گوگل درایو برای پیوست‌ها', UP_I.up, 'hc-sky', null, false, so('up', 'محل نگهداری فایل‌ها'));
             add('chain', 'ترتیب تأیید اسناد', 'سند از نظر چه کسانی بگذرد', RVC_I, 'hc-grn', null, false, so('chain', 'ترتیب تأیید اسناد'));
             add('mods', 'بخش‌های روشن سایت', 'خاموش کردن بخش‌های بی‌استفاده برای همه', HM_I.doc, 'hc-amb', null, false, 'data-modbtn="1"');
             add('dc', 'کدینگ اسناد', 'کد یکتای اسناد و نام فایل‌ها: پروژه، مرحله، تراز، دیسیپلین، نوع، شیت، ویرایش', HM_I.doc, 'hc-sky', null, false, 'data-dcopen="1"');
             add('crit', 'قواعد بحرانی شدن اسناد', 'مهلت هر مرحله، نزدیک موعد، زنگوله؛ چه چیزی سند را زرد یا قرمز می‌کند', HM_I.clock || HM_I.doc, 'hc-red', null, false, 'data-critopen="1"');
             add('drv', 'تأیید نقشه‌ها', 'تأییدکنندهٔ نقشه‌های هر رشته و اینکه تأیید نهایی با تیم اصلی است یا کارفرما', HM_I.doc, 'hc-sky', null, false, 'data-drvopen="1"');
             add('pct', 'وزن مراحل در پیشرفت', 'وزن هر مرحله در صورت وضعیت، قرارداد و اسناد طراحی؛ مرحله‌های بی‌استفاده در این پروژه', HM_I.doc, 'hc-sky', null, false, 'data-pctopen="1"');
             add('rules', 'قوانین و مهلت‌ها', 'هر قاعدهٔ ثابت سامانه: مهلت‌ها، روزهای هشدار، ساعت گزارش', HM_I.clock || HM_I.doc, 'hc-vio', null, false, 'data-rulesbtn="1"'); }
    /* نگهداری سایت: مدیر، و پشتیبان فنی که جز این‌ها چیزی از مدیریت نمی‌بیند (admin/upkeep.js) */
    if(isA || isTechUser()){ add('errs', 'خطاهای برنامه', 'خطاهایی که برای کاربران رخ داده، با بخش و نسخه', TD_I.warn, 'hc-red');
             add('maint', 'بستن موقت سایت', 'همه می‌بینند ولی چیزی ثبت نمی‌شود', ST2_I.ref, 'hc-amb');
             add('ver', 'نسخهٔ سایت', 'برگشت به نسخهٔ قبل، برای خودتان یا همه', ST2_I.ref, 'hc-ind'); }
    if(admU && hmCan('msg.broadcast')) add('bc', 'پیام به همه', 'یک پیام برای همهٔ کاربران', PF_I.mega, 'hc-vio', null, false, so('bc', 'پیام به همه'));
    if(admU) add('log', 'سابقهٔ ورود و کارها', 'چه کسی، کی، چه کاری کرد', PF_I.log, 'hc-teal', null, false, so('log', 'سابقهٔ ورود و کارها'));
    return L; }
  /* گروه‌های کاشی: «کارتابل من» بزرگ؛ بقیه کاشی‌های فشرده، هر گروه زیر یک سرتیتر */
  function h3Groups(work, tk){
    
    const G = {me: [], fol: [], prj: [], adm: []};
    const add = (g, ...a) => G[g].push(h3Tool(...a));
    add('me', 'mine', 'کارهای من', tk ? (tk.mineLate ? toFa(tk.mineLate) + ' مورد عقب از موعد' : tk.mine ? 'همه در موعد' : 'کار بازی ندارید') : 'در حال دریافت…', KT_I.mine, 'hc-ind', tk ? tk.mine : null, tk && tk.mineLate);
    /* کاشی‌های کاری هر کس بنا به کاربری‌اش: انبار، کیفیت، تدارکات */
    const go = (m, sub) => 'data-h3go="' + m + '|' + (sub || '') + '"';
    try{
      if(window.whVisible && window.whVisible()){
        const W = (typeof wh !== 'undefined' && wh.t) ? wh : null, me0 = nameKey(activeUserName());
        let mgr = false; try{ mgr = hmCan('wh.manage') || isAdminUser(); }catch(e){}
        if(mgr){
          const open = W ? W.reqs.filter(r => r.st === 'در انتظار تأیید' || r.st === 'تأیید شد').length : null;
          const low = W ? W.items.filter(i => !i.off && i.min > 0 && whStock(i.c) <= i.min).length : 0;
          add('me', 'wh', 'انبار', W ? (open ? toFa(open) + ' درخواست کالا منتظر' : low ? toFa(low) + ' کالا زیر حد سفارش' : 'موجودی، رسید و حواله') : 'موجودی، رسید و حواله', HM_I.wh, 'hc-amb', open || null, !!low, go('wh', open ? 'req' : 'stock'));
        }else{
          const mine = W ? W.reqs.filter(r => nameKey(r.by) === me0 && (r.st === 'در انتظار تأیید' || r.st === 'تأیید شد')).length : null;
          const toRecv = W ? W.moves.filter(m => (m.t === 'out' || m.t === 'loan') && !m.recv && nameKey(m.to) === me0).length : 0;
          add('me', 'whAsk', 'درخواست کالا', toRecv ? toFa(toRecv) + ' تحویل منتظر تأیید شما' : mine ? toFa(mine) + ' درخواست در جریان' : 'از انبار، با محل مصرف', HM_I.wh, 'hc-amb', (mine || 0) + (toRecv || 0) || null, !!toRecv, go('wh', toRecv || mine ? 'mine' : 'ask'));
        }
      }
    }catch(e){}
    try{
      if(window.qcVisible && window.qcVisible()){
        const Q = (typeof qc !== 'undefined' && qc.t) ? qc : null;
        const insp = (function(){ try{ return qcCanInsp(); }catch(e){ return false; } })();
        const wait = Q ? Q.irs.filter(r => r.st === 'در انتظار بازرسی').length : null, ncr = Q ? Q.ncrs.filter(n => n.st !== 'بسته').length : 0;
        add('me', 'qc', insp ? 'بازرسی‌ها' : 'کنترل کیفیت', Q ? (insp ? (wait ? toFa(wait) + ' درخواست بازرسی منتظر' : ncr ? toFa(ncr) + ' NCR باز' : 'بازرسی و NCR') : (ncr ? toFa(ncr) + ' NCR باز' : 'درخواست بازرسی و پیگیری')) : 'بازرسی و عدم انطباق',
          HM_I.qc, 'hc-sky', insp ? wait || null : ncr || null, !!(insp && wait), go('qc', insp ? (wait ? 'ir' : 'ncr') : 'new'));
      }
    }catch(e){}
    try{ if(window.coVisible && window.coVisible() && coCanA()){ const C0 = co.t ? co : null, p = C0 ? C0.list.filter(coOpen).length : null;
      add('me', 'co', 'تغییرات و ادعاها', C0 ? (p ? toFa(p) + ' مورد منتظر تصمیم شما' : 'موردی منتظر نیست') : 'تصمیم و پیگیری', HM_I.co, 'hc-amb', p || null, !!p, go('co', 'list')); } }catch(e){}
    if(hmCan('write.prc')){ let P = null; try{ P = homePrcStats(); }catch(e){}
      add('me', 'prc', 'خریدها', P ? (P.hot ? toFa(P.hot) + ' قلم بحرانی' : P.open ? toFa(P.open) + ' قلم در جریان' : 'خرید بازی نیست') : 'درخواست و پیگیری خرید', HM_I.prc, 'hc-teal', P ? P.open || null : null, !!(P && P.hot), go('prc', 'list')); }
    if(hmCan('write.daily')) add('me', 'rep', 'گزارش‌های من', 'گزارش روزانه و سابقه', KT_I.rep, 'hc-sky');
    let lw = 0, lm = 0; try{ lw = leaveWaiting().length; lm = leaveMine().filter(o => o.st === 'pending').length; }catch(e){}
    add('me', 'leave', 'مرخصی', lw ? 'منتظر تأیید شما' : lm ? 'درخواست در انتظار' : 'درخواست و پیگیری', LV_I.plane, 'hc-teal', lw || lm || null, lw);
    G.fol = h3FolTools(); G.adm = h3AdmTools();
    /* فهرست‌های بلند فقط چند ردیف اول را نشان می‌دهند؛ بقیه با «همه» باز می‌شود */
    const H3M = window.__h3more || (window.__h3more = new Set());
    const capL = (items, n, key) => '<div class="h3-cs' + (H3M.has(key) ? ' all' : '') + (key === 'me' ? ' h3-a" style="--i:2.5' : '') + '" data-h3mk="' + key + '">'
      + items.map((x, i) => sm(x, i >= n)).join('')
      + (items.length > n ? '<button type="button" class="h3-cm" data-h3more="1"><span>' + (H3M.has(key) ? 'بستن' : toFa(items.length - n) + ' مورد دیگر') + '</span><i>' + HM_I.go + '</i></button>' : '') + '</div>';
    const sm = (x, hid) => '<button type="button" class="h3-c ' + x.c + (x.alert ? ' alert' : '') + (hid ? ' x' : '') + '" ' + x.attr + '>'
      + '<span class="h3-ci">' + x.ic + '</span><span class="h3-cx"><b>' + esc(x.t) + '</b><small>' + x.sub + '</small></span>'
      + (x.n != null && x.n !== 0 ? '<span class="h3-cn">' + toFa(x.n) + '</span>' : '<span class="h3-cg">' + HM_I.go + '</span>') + '</button>';
    const grp = (cls, title, items, i, sub) => items.length ? '<section class="h3-sec ' + cls + ' h3-a" style="--i:' + i + '"><div class="h3-sh"><h3>' + title + '</h3>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + capL(items, cls === 'h3-g-adm' ? 3 : 4, cls) + '</section>' : '';
    /* خانه فقط موارد مهم پیگیری را نگه می‌دارد (ابلاغ، تقویم و هر چه منتظر است)؛
       بقیهٔ ابزارها و مدیریت سامانه در میز کار است */
    const folHome = G.fol.filter(x => x.n || x.alert || x.k === 'gen' || x.k === 'cal' || x.k === 'cal2' || x.k === 'rem');
    const admHome = G.adm.filter(x => x.k === 'users');
    const toolsN = G.fol.length - folHome.length + G.adm.length - admHome.length;
    if(toolsN > 0) folHome.push({k:'wsTools', t:'همهٔ ابزارها در میز کار', sub: toFa(toolsN) + ' ابزار دیگر: یادآور، پیام، پیمانکاران، مدیریت سامانه…', ic: WS_I.tasks, c:'hc-ind', attr:'data-hm="wsTools"'});
    G.fol = folHome; G.adm = admHome;
    G.me = G.me.filter(x => x.k !== 'leave' || x.n);
    const meSorted = G.me.slice().sort((a, b) => (!!b.alert - !!a.alert) || ((b.n ? 1 : 0) - (a.n ? 1 : 0)));
    return {
      folItems: G.fol.slice(), meItems: G.me.slice(),
      meList: capL(meSorted, 6, 'me'), folList: G.fol.length ? capL(G.fol, 6, 'fol') : '',
      meN: G.me.filter(x => x.alert).length, folN: G.fol.filter(x => x.alert || x.n).filter(x => x.k !== 'wsTools').length,
      me: '<section class="h3-sec"><div class="h3-sh h3-a" style="--i:2"><h3>کارتابل من</h3></div>' + capL(G.me.slice().sort((a, b) => (!!b.alert - !!a.alert) || ((b.n ? 1 : 0) - (a.n ? 1 : 0))), 5, 'me') + '</section>',
      fol: grp('h3-g-fol', 'پیگیری', G.fol, 5),
      prj: grp('h3-g-prj', 'پروژه و پیمانکاران', G.prj, 8),
      adm: grp('h3-g-adm', 'مدیریت سامانه', G.adm, 9, 'فقط برای مدیران')
    };
  }
