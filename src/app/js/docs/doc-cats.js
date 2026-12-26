  /* ====== دستهٔ اسناد: یک شکل در همه‌جا ======
     هر دسته نشان و رنگ خودش را دارد (SEC_I و CATS در js/ui/icons.js). ظاهر: css/685-doc-cats.css
     docCats([[کلید، نام، تعداد، باز؟]], کلید ← ویژگی‌های دکمه، {tone: {کلید: رنگ}}) */
  const DCT_I = {all: 'files', '': 'files', gen: 'shield-check', late: 'clock', task: 'list-checks', fin: 'wallet', work: 'hard-hat', doc: 'envelope-simple'};
  const dcSec = k => k.replace(/^doc:/, '').split(':')[0], dcIcon = k => DCT_I[k] ? icon(DCT_I[k]) : secI(dcSec(k)), dcTone = k => k === 'late' ? 'var(--red-45)' : k === '' || k === 'all' ? 'var(--sky-btn,var(--sky))' : DCT_I[k] ? icC(DCT_I[k]) : secC(dcSec(k));
  /* نام دسته ← کلید؛ برای جاهایی که دسته فقط با نامش شناخته می‌شود */
  const dcKeyOf = t => Object.keys(KIND_LABEL).find(k => KIND_LABEL[k] === t) || ({'همه': '', 'فعالیت': 'task', 'مکاتبات': 'letter', 'قرارداد و صورت وضعیت': 'contract'})[t];
  const docCats = (L, at, cls) => '<div class="dct' + (cls ? ' ' + cls : '') + '" role="group" aria-label="دستهٔ اسناد">' + L.map(([k, t, n, on]) => '<button type="button" ' + at(k) + ' class="dct-b' + (on ? ' on' : '') + '" aria-pressed="' + !!on + '" style="--c:' + dcTone(k) + '"><i>' + dcIcon(k) + '</i><b>' + esc(t) + '</b>' + (n == null ? '' : '<em>' + toFa(n) + '</em>') + '</button>').join('') + '</div>';
  /* روی گوشی ردیف افقی است: دستهٔ باز همیشه جلوی چشم بیاید */
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('.dct-b')) setTimeout(() => document.querySelectorAll('.dct > .dct-b.on').forEach(b => { const x = b.parentElement, r = b.getBoundingClientRect(), p = x.getBoundingClientRect(); if(x.scrollWidth > x.clientWidth + 2) x.scrollBy({left: r.left + r.width / 2 - p.left - p.width / 2, behavior: 'smooth'}); }), 80); });
