  /* تیم‌های بیرونی پروژه (طراح، مشاور، پیمانکار، کارفرما، مالک) برای انتخاب در فرم‌ها */
  window.coParties = () => { const S = new Map(); try{ (window.pjPartyPeople ? pjPartyPeople() : []).forEach(o => { if(o && o.n) S.set(coNk(o.n), o.n); }); }catch(e){}
    try{ ctrContacts.forEach(c => { if(c && c.name && ['cons', 'emp', 'own', 'ctr'].indexOf(c.t) !== -1) S.set(coNk(c.name), c.name); }); }catch(e){}
    return Array.from(S.values()).sort((a, b) => a.localeCompare(b, 'fa')); };
  /* بستهٔ دادهٔ سرور برای کاربر تیمی: فقط سهم خودش (اسناد، کارها)؛ گزارش‌های روزانهٔ کارگاه به او نمی‌رسد */
  window.coScopeBundle = b => {
    const co = coScopeMe(); if(!co || !b || b.__co === co) return b;
    try{ const A = b.admin || {}; [['statements', 'statement'], ['contracts', 'contract'], ['minutes', 'minute'], ['letters', 'letter'], ['designs', 'design']].forEach(([k, kind]) => { if(Array.isArray(A[k])) A[k] = A[k].filter(r => coRowOk(kind, r, co)); }); }catch(e){}
    try{ let me = activeUserName(); if(Array.isArray(b.tasks)) b.tasks = b.tasks.filter(t => coRowOk('task', t, co)); void me; }catch(e){}
    try{ if(b.day){ b.day = Object.assign({}, b.day, {rows: [], issues: [], machines: []}); } }catch(e){}
    /* فضای تیم: اسناد پروژه این‌جا نیست (در فضای پروژه است) */
    try{ if(window.coSpaceCur && window.coSpaceCur() && b.admin){ const A = b.admin; Object.keys(A).forEach(k => { if(Array.isArray(A[k])) A[k] = []; }); } }catch(e){}
    try{ Object.defineProperty(b, '__co', {value: co, configurable: true, writable: true}); }catch(e){}
    return b; };
