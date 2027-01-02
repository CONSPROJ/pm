  /* ====== مدارک و مکاتبات: برگه‌های رسمی ======
     یک برگه برای دیدن، پیش‌نمایش زندهٔ فرم و چاپ: نامهٔ سربرگ‌دار، ترنسمیتال مدارک فنی (Document Transmittal)، صورت وضعیت و قرارداد.
     همیشه کاغذ سفید است؛ در حالت شب هم رنگش عوض نمی‌شود. */
  const mdkPj = () => ckT(() => (window.pjCur() || {}).name, '') || '';
  const mdkCo = o => String(o.party || o.by || '').split(' — ')[0];
  const mdkMoneyTx = v => ibMoney(v) ? toFa(Math.round(ibMoney(v) / 10).toLocaleString('en-US')) + ' تومان' : '';
  const mdkLtr = v => '<bdi dir="ltr">' + esc(v) + '</bdi>';
  const mdkShHd = (o, right) => '<div class="sh-h"><div class="sh-lg"><i>' + icon('buildings') + '</i><div><b>' + esc(mdkCo(o) || 'فرستنده') + '</b>' + (mdkPj() ? '<small>پروژهٔ ' + esc(toFa(mdkPj())) + '</small>' : '') + '</div></div>' + right + '</div>';
  const mdkShSg = o => { const g = o.sig && o.sig.link, rl = ckT(() => roleOf(o.by), '') || ''; return '<div class="sh-sg"><div><small>با احترام</small><b>' + esc((o.sig && o.sig.name) || o.by || '') + '</b>' + (rl ? '<small>' + esc(rl) + '</small>' : '') + '</div>' + (g ? '<img data-fximg="' + esc(g) + '" alt="امضا">' : '') + '</div>'; };
  function mdkShLetter(o){
    const n = mdkFl(o.files).length, p = o.prev && ib.list.find(x => x.id === o.prev), r = (o.refs || [])[0], ps = v => esc(toFa(v)).split(/\n+/).map(t => '<p>' + t + '</p>').join('');
    return mdkShHd(o, '<dl class="sh-no"><div><dt>شماره</dt><dd>' + (o.no ? mdkLtr(toFa(o.no)) : '') + '</dd></div><div><dt>تاریخ</dt><dd>' + esc(toFa(o.d || '')) + '</dd></div><div><dt>پیوست</dt><dd>' + (n ? toFa(n) + ' فایل' : 'ندارد') + '</dd></div></dl>')
      + '<div class="sh-b"><b class="sh-to">' + esc(o.to ? ctrPxN(o.to) : 'دفتر فنی پروژه') + '</b><p class="sh-ti"><span>موضوع:</span> <b>' + esc(toFa(o.ti || '')) + '</b></p>' + (p ? '<p class="sh-rf">عطف به نامهٔ شمارهٔ ' + mdkLtr(toFa(p.no || '')) + ' مورخ ' + esc(toFa(p.d || '')) + '</p>' : r ? '<p class="sh-rf">عطف به ' + esc(toFa(r.t || '')) + '</p>' : '')
      + '<div class="sh-tx">' + (o.desc ? ps(o.desc) : '') + '</div></div>' + mdkShSg(o) + (mdkPeople(o).length ? '<p class="sh-cc">رونوشت: ' + esc(mdkPeople(o).join('، ')) + '</p>' : ''); }
  function mdkShTrn(o){
    const P = ltPoi(o.poi), pv = o.prev && ib.list.find(x => x.id === o.prev), cc = mdkPeople(o), D = o.docs || [], rv = D.some(d => d.rv), c = (t, v, w) => '<div' + (w ? ' class="w2"' : '') + '><dt>' + t + '</dt><dd>' + (v || '<span class="no">ندارد</span>') + '</dd></div>', fin = o.st !== 'q' && o.rv, rl = n => { const r = ckT(() => roleOf(n), ''); return esc(n) + (r ? '، ' + esc(r) : ''); };
    return mdkShHd(o, '<div class="sh-t1"><b>ترنسمیتال مدارک فنی</b><small dir="ltr">DOCUMENT TRANSMITTAL</small></div>')
      + '<dl class="sh-g">' + c('شمارهٔ ترنسمیتال', o.no ? mdkLtr(o.no) : '', 1) + c('تاریخ صدور', esc(toFa(o.d || String(o.at || '').split(' ')[0]))) + c('فرستنده', rl(o.by || '')) + c('گیرنده', o.to ? rl(o.to) : 'دفتر فنی پروژه') + c('رونوشت', esc(cc.join('، ')))
      + c('هدف صدور', P ? esc(P[1]) + ' ' + mdkLtr('(' + P[0] + ')') : esc(o.poi || '')) + c('مهلت پاسخ', esc(toFa(o.due || ''))) + c('عطف به', pv ? mdkLtr(pv.no || '') : '') + '</dl>'
      + '<p class="sh-ti"><span>موضوع:</span> <b>' + esc(toFa(o.ti || '')) + '</b></p>'
      + '<table class="sh-tb"><thead><tr><th>#</th><th>شناسهٔ مدرک</th><th>عنوان مدرک</th><th>فایل</th><th>وضعیت</th><th>ویرایش</th>' + (rv ? '<th>نتیجه</th>' : '') + '</tr></thead><tbody>'
      + D.map((d, i) => { const t = mdkTail(d); return '<tr><td>' + toFa(i + 1) + '</td><td>' + mdkLtr(d.code || '') + '</td><td>' + esc(toFa(d.ti || '')) + '</td><td>' + mdkLtr(mdkExt(d).join(', ')) + '</td><td>' + mdkLtr(t.st) + '</td><td><b>' + mdkLtr(t.rv) + '</b></td>' + (rv ? '<td><b>' + esc(d.rv || '') + '</b></td>' : '') + '</tr>'; }).join('') + '</tbody></table>'
      + (o.desc ? '<div class="sh-tx">' + esc(toFa(o.desc)).replace(/\n/g, '<br>') + '</div>' : '')
      + '<div class="sh-lb">' + LT_RV.map(r => '<span><b>' + r[0] + '</b>' + r[1] + '</span>').join('') + '</div>'
      + '<div class="sh-3"><div><small>صادرکننده</small><b>' + esc((o.sig && o.sig.name) || o.by || '') + '</b><span>' + esc(toFa(o.d || '')) + '</span>' + (o.sig && o.sig.link ? '<img data-fximg="' + esc(o.sig.link) + '" alt="امضا">' : '') + '</div><div><small>کنترل مدارک (DCC)</small>' + (o.id ? '<b>ثبت در سامانه</b><span>' + esc(toFa(o.at || '')) + '</span>' : '<i>پس از صدور</i>') + '</div><div><small>رسید گیرنده</small>' + (fin ? '<b>' + esc(o.rv) + '</b><span>' + esc(toFa(String(((o.log || []).slice(-1)[0] || {}).at || ''))) + '</span>' : '<i>در انتظار</i>') + '</div></div>'; }
  function mdkShFin(o){
    const st = o.t === 'statement', F = mdkFl(o.files), c = (t, v, w) => '<div' + (w ? ' class="w2"' : '') + '><dt>' + t + '</dt><dd>' + (v || '<span class="no">ندارد</span>') + '</dd></div>', k = ibCodeOf(o.t, o);
    return mdkShHd(o, '<div class="sh-t1"><b>' + (st ? 'صورت وضعیت' : 'قرارداد') + '</b><small dir="ltr">' + (st ? 'PAYMENT CERTIFICATE' : 'CONTRACT') + '</small></div>')
      + '<dl class="sh-g">' + c('عنوان', esc(toFa(o.ti || '')), 1) + c('شماره', o.no ? mdkLtr(noFa(o.no)) : '') + (st ? c('قرارداد', esc(toFa(o.cn || '')), 1) : c('کد سند', k ? mdkLtr(k) : '', 1)) + c('تاریخ', esc(toFa(o.d || ''))) + c('از طرف', esc(o.party || '')) + c('فرستنده', esc(o.by || '')) + c('گیرنده', esc(o.to || 'دفتر فنی پروژه')) + '</dl>'
      + '<div class="sh-sm"><span>' + (st ? 'مبلغ این صورت وضعیت' : 'مبلغ قرارداد') + '</span><b>' + (mdkMoneyTx(o.amt) || '<span class="no">نوشته نشده</span>') + '</b></div>'
      + (o.desc ? '<div class="sh-tx">' + esc(toFa(o.desc)).split(/\n+/).map(t => '<p>' + t + '</p>').join('') + '</div>' : '') + (F.length ? '<p class="sh-rf">پیوست: ' + toFa(F.length) + ' فایل</p>' : '') + mdkShSg(o); }
  const mdkSheet = o => '<article class="mdk-sh t-' + esc(o.t) + '">' + (o.t === 'design' ? mdkShTrn(o) : o.t === 'letter' || o.t === 'file' ? mdkShLetter(o) : mdkShFin(o)) + '</article>';
  onAdded('.mdk-sh', r => fxImgFill(r.parentNode || r));
