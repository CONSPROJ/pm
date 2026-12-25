  /* ====== رقم فارسی هنگام تایپ ======
     صفحه‌کلید لاتین «123» می‌نویسد؛ در همهٔ کادرهای متنی همان لحظه «۱۲۳» می‌شود
     (محاسبه‌ها همه با toEn انجام می‌شوند). تلفن، ایمیل، پیوند، رمز و کادرهای
     چپ‌به‌راستِ کد (مثل شمارهٔ مدرک لاتین) دست نمی‌خورند. */
  document.addEventListener('input', e => {
    const t = e.target;
    if(!t || e.isComposing) return;
    const isTxt = t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /^(text|search)$/i.test(t.type || 'text'));
    if(!isTxt || t.readOnly) return;
    if(t.matches('[dir="ltr"], [data-latin], [inputmode="tel"], [inputmode="email"], [inputmode="url"], [autocomplete="username"], [autocomplete$="password"], [id*="Pass"], [id*="pass"], .u-pass, .no-fa')) return;
    const v = t.value;
    if(!/[0-9]/.test(v)) return;
    const a = t.selectionStart, b = t.selectionEnd;
    t.value = v.replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    try{ if(a != null) t.setSelectionRange(a, b); }catch(err){}
  }, true);
