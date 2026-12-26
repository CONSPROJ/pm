/* آزمون به‌روزرسانی درجا (src/app/js/ui/repaint.js): نتیجهٔ uiPaint همیشه با innerHTML یکی است، سطرهای دست‌نخورده همان
   گره می‌مانند و نشانگر، متن نیمه‌نوشته و کارت باز از دست نمی‌رود. نیازی به سایت و سرور ندارد.
   استفاده: node tools/test/repaint.js   خروج غیرصفر = خراب */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), bad = []; let n = 0;
  p.on('pageerror', e => bad.push('pageerror: ' + e.message));
  await p.setContent('<meta charset="utf-8"><div id="A"></div><div id="B"></div>');
  await p.addScriptTag({content: fs.readFileSync(path.join(__dirname, '../../src/app/js/ui/repaint.js'), 'utf8')});
  const R = await p.evaluate(() => {
    const out = [], ok = (name, got) => { out.push([name, !!got]); };
    const A = document.getElementById('A'), B = document.getElementById('B');
    let seed = 7; const rnd = m => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % m; };
    /* صفحهٔ تصادفی از سطرهای کلیددار و بی‌کلید، فیلد، کشویی، جزئیات و متن */
    const row = i => { const k = rnd(9), on = rnd(2), t = 'م' + rnd(4);
      return ['<div class="r' + (on ? ' on' : '') + '" data-id="' + i + '"><b>' + t + '</b><i>' + rnd(3) + '</i></div>',
        '<p>' + t + '</p>', t + ' ', '<label data-k="' + i + '"><input type="text" value="' + t + '"' + (on ? ' disabled' : '') + '><input type="checkbox"' + (on ? ' checked' : '') + '></label>',
        '<select data-s="' + i + '"><option>۱</option><option' + (on ? ' selected' : '') + '>۲</option></select>', '<details' + (on ? ' class="x"' : '') + '><summary>' + t + '</summary>' + rnd(3) + '</details>',
        '<ul>' + Array.from({length: rnd(4)}, (_, j) => '<li' + (rnd(2) ? ' class="c"' : '') + '>' + j + rnd(2) + '</li>').join('') + '</ul>', '<textarea id="t' + i + '">' + t + '</textarea>', '<svg viewBox="0 0 9 9"><path d="M' + rnd(3) + ' 1"/></svg>'][k]; };
    const page = () => { const ids = Array.from({length: rnd(9)}, () => rnd(14)); return '<h4>' + rnd(3) + '</h4><section class="s' + rnd(2) + '">' + [...new Set(ids)].map(row).join('') + '</section>' + (rnd(3) ? '' : '<hr>'); };
    const vals = x => [...x.querySelectorAll('input,select,textarea')].map(i => i.type === 'checkbox' ? i.checked : i.value).join('|');
    /* دستکاری کدهای دیگر: کلاس، متن، گرهٔ افزوده یا برداشته، نوشتن در فیلد */
    const mess = () => { const L = [...A.querySelectorAll('section *')]; if(!L.length) return; const e = L[rnd(L.length)];
      [() => e.classList.toggle('zz'), () => { if(!e.closest('svg, select, textarea')) e.insertAdjacentHTML('beforeend', '<u>+</u>'); }, () => e.remove(), () => { if('value' in e) e.value = 'نوشته'; }, () => { if('checked' in e) e.checked = !e.checked; }, () => { if(!e.children.length && !e.closest('select, textarea, svg') && e.nodeName !== 'INPUT') e.textContent = 'دستی'; }, () => { e.hidden = true; }, () => { if(e.nodeName === 'UL') uiPaint(e, '<li>نو</li>'); }][rnd(8)](); };
    let diff = 0, first = '';
    for(let i = 0; i < 6000; i++){ const h = page(); const how = rnd(3); for(let j = 0; j < how; j++) mess(); uiPaint(A, h); B.innerHTML = h;
      if(A.innerHTML.replace(/ class=""/g, '') !== B.innerHTML || vals(A) !== vals(B)){ diff++; if(!first) first = '\n تازه: ' + B.innerHTML.slice(0, 600) + '\n درجا: ' + A.innerHTML.slice(0, 600) + '\n' + vals(A) + '\n' + vals(B); } }
    ok('۶۰۰۰ صفحهٔ تصادفی، برابر با ساخت کامل (' + diff + ' تفاوت)' + first, !diff);
    /* سطرهای دست‌نخورده همان گره‌اند، حتی با افزودن، حذف و جابه‌جایی */
    const li = (i, t, c) => '<div class="r' + (c || '') + '" data-id="' + i + '"><input value="' + t + '"><span class="ar">▾</span><div class="in"></div></div>';
    A.replaceChildren(); uiPaint(A, li(1, 'الف') + li(2, 'ب') + li(3, 'پ')); const [a, c, d] = A.children;
    uiPaint(A, li(9, 'نو') + li(1, 'الف') + li(3, 'پ۲')); ok('سطر برابر همان گره است', A.children[1] === a); ok('سطر عوض‌شده همان گره با مقدار تازه', A.children[2] === d && d.firstChild.value === 'پ۲'); ok('سطر حذف‌شده رفت', !c.isConnected);
    d.firstChild.focus(); d.firstChild.setSelectionRange(1, 1); uiPaint(A, li(3, 'پ۳') + li(1, 'الف')); ok('نشانگر نوشتن در همان فیلد ماند', document.activeElement === d.firstChild && d.firstChild.selectionStart === 1);
    ok('متن فیلدی که کاربر در آن است عوض نمی‌شود', d.firstChild.value === 'پ۲'); document.activeElement.blur();
    /* بی keep متنِ ثبت‌نشده پاک می‌شود (مثل innerHTML)؛ با keep می‌ماند */
    a.firstChild.value = 'نیمه'; uiPaint(A, li(1, 'الف') + li(3, 'پ')); ok('بی keep مقدار از html', a.firstChild.value === 'الف');
    a.firstChild.value = 'نیمه'; uiPaint(A, li(1, 'الف') + li(4, 'ت'), {keep: '.r'}); ok('با keep متن نیمه‌نوشته می‌ماند', a.firstChild.value === 'نیمه');
    a.firstChild.value = 'نیمه'; uiPaint(A, li(1, 'الف', ' q') + li(4, 'ت'), {keep: '.r'}); ok('با keep حتی اگر خود سطر عوض شود', a.firstChild.value === 'نیمه' && a.className === 'r q');
    /* باز ماندن کارتی که کاربر باز کرده */
    const O = {open: '.r', lazy: '.in', refresh: l => { if(!l.parentNode.classList.contains('open')) l.replaceChildren(); else uiPaint(l, '<em>' + (window.V || 'یک') + '</em>'); }};
    A.replaceChildren(); uiPaint(A, li(1, 'الف') + li(2, 'ب'), O); const e1 = A.children[0]; e1.classList.add('open'); O.refresh(e1.querySelector('.in')); e1.querySelector('.ar').textContent = '▴'; const em = e1.querySelector('em');
    uiPaint(A, li(1, 'الف') + li(2, 'ب۲'), O); ok('کارت باز و محتوایش دست نمی‌خورد', e1.classList.contains('open') && em.isConnected);
    window.V = 'دوباره'; uiPaint(A, li(1, 'الف۲') + li(2, 'ب۲'), O); ok('سطر عوض‌شده باز می‌ماند و محتوایش تازه می‌شود', e1.isConnected && e1.classList.contains('open') && em.isConnected && em.textContent === 'دوباره');
    ok('uiSwap یک سطر', uiSwap(e1, li(1, 'الف۳'), O) && e1.isConnected && e1.classList.contains('open') && e1.querySelector('input').value === 'الف۳');
    uiBefore(A.lastChild, li(7, 'ه')); const e7 = A.children[1]; uiPaint(A, li(1, 'الف۲') + li(7, 'ه') + li(2, 'ب۲'), O); ok('uiBefore: سطر افزوده جزو فهرست است', A.children[1] === e7 && e1.isConnected);
    uiDrop(e7); uiPaint(A, li(1, 'الف۲') + li(2, 'ب۲'), O); ok('uiDrop', e1.isConnected && A.children.length === 2);
    uiPaint(A, li(1, 'الف۲') + li(2, 'ب۲')); ok('بی open مثل innerHTML بسته می‌شود', !e1.classList.contains('open'));
    A.firstChild.insertAdjacentHTML('beforebegin', '<div data-uikeep="1" id="new"><input></div>'); const g = document.getElementById('new'); g.firstChild.value = 'x'; uiPaint(A, li(1, 'الف') + li(5, 'ب'), O); ok('کارت نیمه‌نوشتهٔ افزوده‌شده می‌ماند', g.isConnected && A.firstChild === g && g.firstChild.value === 'x' && A.children.length === 3);
    ok('uiPainted', uiPainted(A, li(1, 'الف') + li(5, 'ب'))); A.lastChild.remove(); ok('uiPainted پس از دستکاری', !uiPainted(A, li(1, 'الف') + li(5, 'ب')));
    /* جعبه‌ای که کد دیگری پرش می‌کند (نظرها): با عوض شدن مشخصاتش نوشته و باز بودنش می‌ماند؛ برای مورد دیگر از نو ساخته می‌شود */
    const cm = (k, t) => '<div class="cmx" data-cmp="' + k + '" data-title="' + t + '" hidden></div>', C = {own: '.cmx'}; A.replaceChildren(); uiPaint(A, cm('k1', 'الف'), C); const cx = A.firstChild; cx.hidden = false; cx.innerHTML = '<textarea></textarea>'; cx.firstChild.value = 'نیمه';
    uiPaint(A, cm('k1', 'ب'), C); ok('own: نوشته با ویژگی تازه می‌ماند', A.firstChild === cx && cx.firstChild && cx.firstChild.value === 'نیمه' && !cx.hidden && cx.dataset.title === 'ب'); uiPaint(A, cm('k2', 'ب'), C); ok('own: مورد دیگر خالی', A.firstChild !== cx && !A.firstChild.firstChild);
    return out; });
  R.forEach(([m, k]) => { n++; if(!k) bad.push(m); });
  bad.forEach(x => console.log('  ✗ ' + x)); console.log('repaint: ' + (n - bad.length) + ' درست، ' + bad.length + ' خطا');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
