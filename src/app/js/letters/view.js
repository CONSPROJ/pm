  /* ====== مدارک و مکاتبات: خواندن یک مورد ======
     مسیر بالای صفحه، خود مدرک‌ها یا برگهٔ نامه در وسط، دکمه‌های کار در پایین و مشخصات در ستون کنار (در جای باریک زیر همان برگه).
     [data-ibbox] جعبه‌ای است که composer.js از آن مقدارها را می‌خواند. */
  const mdkWide = () => !mdkOne() && innerWidth >= 1280;
  const mdkFl = v => { try{ return attachList(v || ''); }catch(e){ return []; } };
  const mdkRv = d => window.dcRevLbl(d.rev || '0', d.suit || '');
  /* وضعیت و ویرایش از دنبالهٔ کد کامل: «…-S4-P02» */
  function mdkTail(d){ const c = String(d.code || ''), f = String(d.full || ''), T = c && f.indexOf(c) === 0 ? f.slice(c.length).split(/[-_. ]/).filter(Boolean) : []; return {st: T.find(x => /^([SAB]\d+|CR)$/i.test(x)) || '', rv: T.find(x => /^[PC]\d+/i.test(x)) || mdkRv(d)}; }
  const mdkExt = d => Array.from(new Set(mdkFl(d.files).concat(mdkFl(d.src)).map(a => String(a.ext || '').toUpperCase()).filter(Boolean)));
  const mdkFx = d => mdkExt(d).map(x => '<i>' + esc(x) + '</i>').join('');
  const mdkK = (r, cls) => { const R = ltRv(r); return R ? '<i class="mdk-k ' + (cls || '') + '" style="--h:var(--hs-' + R[2] + ');--c:var(--hm-' + R[2] + ')" title="' + esc(R[1]) + '">' + R[0] + '</i>' : ''; };
  const mdkPeople = o => (Array.isArray(o.cc) ? o.cc : String(o.cc || '').split('\n')).filter(Boolean);

  /* ---- عکس کوچک هر فایل: تصویر خودش، صفحهٔ اول PDF، و برای بقیه نشان نوع فایل ---- */
  const MDK_IM = new Map(); let mdkImQ = Promise.resolve();
  const mdkTh = a => '<span class="mdk-th">' + (a ? icon({pdf: 'file-pdf', img: 'image', xls: 'file-xls', cad: 'blueprint', zip: 'folder', vid: 'video-camera'}[ATT_KIND(a.ext)] || 'file-text') + (fvDocable(a) ? '<i class="mdk-im" data-mdkth="' + esc(a.full) + '"></i>' : '') : icon('file-dashed')) + '</span>';
  function mdkPic(full){
    if(MDK_IM.has(full)) return MDK_IM.get(full);
    const a = mdkFl(full)[0]; if(!a) return Promise.resolve('');
    const p = ATT_KIND(a.ext) === 'img' ? Promise.resolve(fxImg(full)).then(u => u || a.url || '') : cadIs(a) && a.thumb ? s3Url(a.thumb, 'thumb.webp', false, a.slot) : cadIs(a) && fvPdfTouch() ? Promise.resolve('') : (mdkImQ = mdkImQ.catch(() => {}).then(async () => { const d = await fvPdfDoc(a), c = await fvPageCv(await d.getPage(1), 760); return c.toDataURL('image/jpeg', .82); }));
    const r = Promise.resolve(p).catch(() => ''); MDK_IM.set(full, r); if(MDK_IM.size > 80) MDK_IM.delete(MDK_IM.keys().next().value); return r; }
  function mdkThumbs(root){ root.querySelectorAll('.mdk-im').forEach(h => { const k = h.dataset.mdkth; if(h.__k === k) return; h.__k = k; h.replaceChildren();
      mdkPic(k).then(u => { if(!u || h.__k !== k || !h.isConnected) return; const im = new Image(); im.alt = ''; im.decoding = 'async'; im.onload = () => { if(h.__k === k){ h.replaceChildren(im); chtRun1(im, [{opacity: 0}, {opacity: 1}], {duration: 260}); } }; im.src = u; }); }); }

  /* ---- کارت مدرک‌ها و پیوست‌ها؛ زدن هرکدام پنجرهٔ فایل را باز می‌کند و بین همه ورق می‌خورد ---- */
  function mdkCards(o){
    const D = o.docs && o.docs.length ? o.docs.map(d => ({a: mdkFl(d.files)[0] || mdkFl(d.src)[0], t: d.ti || d.code || 'مدرک', c: d.code, r: mdkTail(d).rv, x: mdkFx(d), k: d.rv, n: ltCmOf(d).length})) : mdkFl(o.files).map(a => ({a, t: a.name, c: '', r: '', x: a.ext ? '<i>' + esc(a.ext.toUpperCase()) + '</i>' : ''}));
    if(!D.length) return ''; const L = D.map(x => x.a).filter(Boolean); let n = -1;
    return '<div class="mdk-pk n' + Math.min(3, D.length) + '" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(mdkTi(o)) + '">' + D.map(x => { if(x.a) n++; const g = x.a ? 'button type="button" data-fv="' + n + '"' : 'div';
      return '<' + g + ' class="mdk-pc">' + mdkTh(x.a) + '<span class="mdk-pt"><b title="' + esc(toFa(x.t)) + '">' + esc(o.docs ? toFa(x.t) : x.t) + '</b>' + mdkK(x.k) + '</span><span class="mdk-ps">' + (x.c ? '<bdi dir="ltr" title="' + esc(x.c) + '">' + esc(x.c) + '</bdi><em dir="ltr">' + esc(x.r) + '</em>' : '') + '<span class="mdk-fx">' + x.x + '</span></span>' + (x.n ? '<small>' + toFa(x.n) + ' نظر</small>' : '') + '</' + (x.a ? 'button' : 'div') + '>'; }).join('') + '</div>'; }

  /* ---- مسیر ---- */
  function mdkFlowHtml(o){
    const at = s => { const m = /^(\d{4}\/\d\d?\/\d\d?)(?:\s+(\d\d?:\d\d))?/.exec(toEn(String(s || ''))); return !m ? toFa(String(s || '')) : m[1] === todayShamsi() ? toFa(m[2] || 'امروز') : toFa(m[1].slice(5)); };
    return '<ol class="mdk-fw">' + ltFlow(o, {me: mdkAct(o)}).map(x => '<li class="' + x.s + '">' + (x.s === 'ok' ? icon('check') : x.s === 'bad' ? icon('x') : '') + '<b>' + esc(x.p && !/^نزد/.test(x.t) ? cmShortName(x.t) : x.t) + '</b>' + (x.r && x.r.length ? x.r.map(r => mdkK(r[0], 's') + (x.r.length > 1 ? '<small>' + toFa(r[1]) + '</small>' : '')).join('') : '') + (x.d ? '<small>' + esc(at(x.d)) + '</small>' : '') + '</li>').join('') + '</ol>'; }

  /* ---- مشخصات، زنجیره، فایل‌ها، یادداشت‌ها و تاریخچه ---- */
  const mdkChain = o => { const at = id => ib.list.find(x => x.id === id), A = [], B = []; let x = o, g = 0; while(x && x.prev && g++ < 30 && (x = at(x.prev))) A.unshift(x); x = o; while(x && x.next && g++ < 60 && (x = at(x.next))) B.push(x); return A.concat(B); };
  function mdkInfo(o){
    const d = mdkDue(o), code = o.t === 'design' ? '' : ibCodeOf(o.t, o), cc = mdkPeople(o), F = o.docs ? o.docs.flatMap(x => mdkFl(x.files).concat(mdkFl(x.src))) : mdkFl(o.files), ch = mdkChain(o), P = ltPoi(o.poi);
    const kv = (t, v, c) => v ? '<div><dt>' + t + '</dt><dd' + (c ? ' class="' + c + '"' : '') + '>' + v + '</dd></div>' : '', ltr = v => v ? '<bdi dir="ltr">' + esc(v) + '</bdi>' : '', who = n => n ? esc(cmShortName(n)) : '';
    const res = c => { const R = (c.docs || []).map(y => y.rv).filter(Boolean), M = LT_RV.map(r => [r, R.filter(y => y === r[0]).length]).filter(y => y[1]); return M.length ? M.map(([r, n]) => n + ' ' + r[1]).join('، ') : mdkSt(c)[0]; };
    const N = (o.log || []).filter(e => e.m), H = (o.log || []).filter(e => !e.m).slice().reverse();
    return '<h4>مشخصات</h4><dl class="mdk-dl">' + kv('شماره', ltr(mdkNo(o))) + kv('کد سند', ltr(code)) + kv('هدف صدور', P ? esc(P[1]) + ' <bdi dir="ltr">(' + P[0] + ')</bdi>' : esc(o.poi || '')) + kv('قرارداد', esc(toFa(o.cn || ''))) + kv('مبلغ', ibMoney(o.amt) ? esc(dqlMoney(ibMoney(o.amt))) : '')
      + kv('فرستنده', who(o.by)) + kv('از طرف', o.party && o.party !== o.by ? esc(o.party) : '') + kv('گیرنده', who(o.to) || 'صف بررسی دفتر فنی') + kv('رونوشت', cc.map(who).join('، ')) + kv('تاریخ', esc(toFa(o.d || String(o.at || '').split(' ')[0]))) + kv('مهلت پاسخ', o.due ? esc(toFa(o.due)) + (d[0] ? '<small>' + esc(toFa(d[0])) + '</small>' : '') : '', d[1] ? 'hot' : '') + kv('بررسی‌کننده', who(o.rv)) + '</dl>'
      + (o.st === 'no' && o.why ? '<p class="mdk-why"><b>دلیل برگشت</b>' + esc(toFa(o.why)) + '</p>' : '')
      + (o.docs && o.desc ? '<h4>توضیح</h4><p class="mdk-tx">' + esc(toFa(o.desc)).replace(/\n/g, '<br>') + '</p>' : '')
      + (o.docs && o.docs.some(x => x.cm) ? '<h4>نظرهای بررسی</h4>' + o.docs.filter(x => x.cm).map(x => '<div class="mdk-cm"><p><b title="' + esc(toFa(x.ti || '')) + '">' + esc(toFa(x.ti || x.code || '')) + '</b>' + mdkK(x.rv, 's') + '</p><ol>' + ltCmOf(x).map(c => '<li>' + esc(toFa(c.t)) + '</li>').join('') + '</ol></div>').join('') : '')
      + (o.made && o.made.id ? '<button type="button" class="mdk-ln" data-ibgo="' + esc(o.made.kind + '|' + o.made.id) + '">' + icon('file-check') + '<span><b>ثبت شد در ' + esc(o.t === 'design' ? 'اسناد طراحی' : IB_T[o.made.kind] || 'اسناد') + '</b><small>دیدن سند</small></span></button>' : '')
      + (ch.length ? '<h4>ارسال‌های همین زنجیره<i>' + toFa(ch.length) + '</i></h4>' + ch.map(c => '<button type="button" class="mdk-ln" data-ibopen="' + esc(c.id) + '">' + icon(ibMine(c) ? 'arrow-up-right' : 'arrow-down-left') + '<span><b>' + (mdkNo(c) ? '<bdi dir="ltr">' + esc(mdkNo(c)) + '</bdi>' : esc(toFa(mdkTi(c)))) + '</b><small>' + esc(toFa(res(c)) + '، ' + ibDay(c)) + '</small></span></button>').join('') : '')
      + (F.length && (o.docs || mdkSheetOn(o)) ? '<h4>فایل‌ها<i>' + toFa(F.length) + '</i></h4>' + fileRowsHtml(F, {title: mdkTi(o)}) : '')
      + ((o.refs || []).length ? '<h4>پیوند با سامانه</h4><div class="um-cards">' + o.refs.map(umCardHtml).join('') + '</div>' : '')
      + '<h4>یادداشت‌ها' + (N.length ? '<i>' + toFa(N.length) + '</i>' : '') + '<button type="button" class="mdk-lk" data-mdknt="' + esc(o.id) + '">' + icon('plus') + 'یادداشت</button></h4>' + N.map(e => '<div class="mdk-n">' + chtAva(e.by, 'xs') + '<p><b>' + esc(cmShortName(e.by)) + '<time>' + esc(ibDay(e)) + '</time></b>' + esc(toFa(e.note || '')) + '</p></div>').join('')
      + '<details class="mdk-hs"><summary>تاریخچه<i>' + toFa(H.length) + '</i></summary><ul>' + H.map(e => '<li><b>' + esc(cmShortName(e.by || '')) + '</b><time>' + esc(toFa(e.at || '')) + '</time>' + (e.note ? '<p>' + esc(toFa(e.note)) + '</p>' : '') + (e.ch ? Object.keys(e.ch).map(k => { const f = IB_F.find(y => y[0] === k), [a, b] = e.ch[k]; return '<p>' + esc(f ? f[1] : k === 'files' ? 'پیوست‌ها' : k === 'cc' ? 'رونوشت' : k === 'refs' ? 'پیوندها' : k) + ': <s>' + esc(toFa(String(a || 'خالی')).slice(0, 60)) + '</s> ' + icon('arrow-left') + ' <ins>' + esc(toFa(String(b || 'خالی')).slice(0, 60)) + '</ins></p>'; }).join('') : '') + '</li>').join('') + '</ul></details>'; }

  /* ---- دکمه‌های کار ---- */
  const mdkFixOk = o => ibMine(o) && !o.next && !!o.docs && (o.st === 'no' || o.st === 'ok' && o.docs.some(d => d.rv === 'C' || d.rv === 'D'));
  const mdkCanEd = o => o.st === 'q' && (ibMine(o) || ibCanR() && mdkQ(o));
  function mdkBar(o){
    const R = ibCanR(), act = mdkAct(o) && R, B = [], b = (a, ic, t, p) => B.push('<button type="button" class="bt' + (p ? ' p' : ' g') + '" ' + a + '>' + icon(ic) + '<span>' + t + '</span></button>'), id = esc(o.id);
    if(act && o.docs && o.docs.length) b('data-mdkrv="' + id + '"', 'check', 'شروع بررسی', 1); else if(act){ b('data-ibok="' + id + '"', 'check', o.t === 'file' ? 'تأیید و بایگانی' : 'تأیید و ثبت', 1); b('data-ibno="' + id + '"', 'x', 'برگشت'); } else if(ibIn(o) && o.st === 'q') b('data-ibseen="' + id + '"', 'eye', 'دیدم', 1);
    if(mdkFixOk(o)) b('data-trresub="' + id + '"', 'upload-simple', 'بارگذاری اصلاحیه', 1);
    if(mdkAct(o)) b('data-mdkfw="' + id + '"', 'arrow-bend-up-left', 'ارجاع');
    if(o.by && !ibMine(o)) b('data-umreply="' + id + '"', 'at', 'پرسش از فرستنده'); else if(o.to && !ibIn(o)) b('data-umreply="' + id + '"', 'chat-circle', 'گفت‌وگو با گیرنده');
    return '<div class="mdk-ab">' + B.join('') + '<span class="mdk-sp"></span>' + chtIb('data-mdkpr="' + id + '"', 'چاپ یا PDF', 'printer') + chtIb('data-chtpop="1" data-mdkmu="' + id + '"', 'کارهای بیشتر', 'dots-three') + '</div>'; }
  const mdkMenuHtml = o => { const id = esc(o.id), F = o.docs ? o.docs.flatMap(d => mdkFl(d.files).concat(mdkFl(d.src))) : mdkFl(o.files);
    return (mdkCanEd(o) ? chtMi('data-mdked="' + id + '"', 'pencil-simple', ibMine(o) ? 'ویرایش ارسال' : 'اصلاح مشخصات') : '') + chtMi('data-mdknt="' + id + '"', 'notebook', 'یادداشت') + (o.docs && mdkAct(o) && ibCanR() ? chtMi('data-ibno="' + id + '"', 'x', 'برگشت کل ارسال') : '') + (mdkNo(o) ? chtMi('data-mdkcp="' + esc(mdkNo(o)) + '"', 'copy', 'کپی شماره') : '')
      + (F.length > 1 ? chtMi('data-mdkdl="' + id + '"', 'download-simple', 'دانلود همهٔ فایل‌ها') : '') + (ibAdm() ? chtMi('data-ibdel="' + id + '"', 'trash', 'حذف', 'dng') : ''); };

  /* ---- صفحهٔ یک مورد ---- */
  const mdkSheetOn = o => /^(letter|statement|contract)$/.test(o.t);
  function mdkHd(o, t, s, acts){ return '<div class="mdk-hd">' + chtIb('data-ibback="1"', 'بازگشت', 'caret-right') + (o ? mdkTile(o.t) : '') + '<div><b title="' + esc(toFa(t)) + '">' + esc(toFa(t)) + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>' + (acts || '') + '</div>'; }
  function mdkReadHtml(o){
    const one = mdkOne(), wide = mdkWide(), s = mdkSt(o), id = esc(o.id);
    if(MDK.ed) return '<section class="mdk-c" data-ibbox="' + id + '">' + mdkHd(o, 'ویرایش', esc(toFa(mdkTi(o)))) + '<div class="mdk-sc0">' + mdkEditHtml(o) + '</div></section>';
    const mid = (mdkSheetOn(o) ? '<div class="mdk-pp">' + mdkSheet(o) + '</div>' : o.desc && !o.docs ? '<p class="mdk-tx bx">' + esc(toFa(o.desc)).replace(/\n/g, '<br>') + '</p>' : '') + mdkCards(o);
    return '<section class="mdk-c" data-ibbox="' + id + '">' + (one ? mdkHd(o, mdkTi(o), mdkPill(s) + (mdkNo(o) ? '<bdi dir="ltr">' + esc(mdkNo(o)) + '</bdi>' : ''), hmbMob() ? '' : chtIb('data-chtsize="page"', 'بزرگ کردن', 'corners-out')) : '') + mdkFlowHtml(o)
      + '<div class="mdk-sc0">' + (one ? '' : '<div class="mdk-tt"><b>' + esc(toFa(mdkTi(o))) + '</b>' + mdkPill(s) + '</div>') + mid + (wide ? '' : '<div class="mdk-i in">' + mdkInfo(o) + '</div>') + '</div>' + mdkBar(o) + '</section>' + (wide ? '<aside class="mdk-i">' + mdkInfo(o) + '</aside>' : ''); }

  /* ---- کارهای یک مورد: ارجاع، یادداشت، ویرایش، چاپ ---- */
  async function mdkPatch(o, patch, ev, done){
    if(ib.busy) return; ib.busy = true; const me = activeUserName();
    try{ const n = Object.assign({}, o, patch, {log: (o.log || []).concat([Object.assign({by: me, at: mdkDate()}, ev)]).slice(-80)}); await ibSave(n); if(done) done(n); ibRender(); return n; }
    catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } finally{ ib.busy = false; } }
  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b; if(!mdkOn()) return; const at = id => ib.list.find(x => x.id === id);
    if((b = q('[data-mdkmu]'))){ const on = b.classList.contains('mu-on'); chtPopX(); const o = at(b.dataset.mdkmu); if(on || !o) return; chtPop(b, mdkMenuHtml(o)); b.classList.add('mu-on'); return; }
    if((b = q('[data-mdked]'))){ MDK.ed = 1; MDK.key = ''; if(!hmbMob() && CHT.m !== 'page') chtSize('page'); else ibRender(); return; }
    if((b = q('[data-mdkcp]'))){ try{ await navigator.clipboard.writeText(b.dataset.mdkcp); shrToast('شماره کپی شد'); }catch(er){} return; }
    if((b = q('[data-mdkdl]'))){ const o = at(b.dataset.mdkdl), F = o ? (o.docs ? o.docs.flatMap(d => mdkFl(d.files).concat(mdkFl(d.src))) : mdkFl(o.files)) : []; F.forEach((a, i) => setTimeout(() => { const l = document.createElement('a'); l.href = attachDownloadUrl(a); l.download = a.name; l.target = '_blank'; l.rel = 'noopener'; document.body.append(l); l.click(); l.remove(); }, i * 350)); return; }
    if((b = q('[data-mdkpr]'))){ const o = at(b.dataset.mdkpr); if(o) window.prPrint(mdkSheet(o), mdkTi(o) + (mdkNo(o) ? ' ' + mdkNo(o) : ''), {cls: 'mdk-prn'}); return; }
    if((b = q('[data-mdknt]'))){ const o = at(b.dataset.mdknt); if(!o) return; const t = await askText('یادداشت', {label: 'همهٔ کسانی که این مورد را می‌بینند، یادداشت را می‌بینند', kind: 'area', need: 1, ok: 'ثبت'}); if(t) mdkPatch(at(o.id) || o, {}, {note: t, m: 1}); return; }
    if((b = q('[data-mdkfw]'))){ const o = at(b.dataset.mdkfw); if(!o) return;
      chtPick({t: 'ارجاع به', s: mdkTi(o), go: async n => { if(!n || nameKey(n) === nameKey(o.to || '')) return; const me = activeUserName(), nn = await mdkPatch(at(o.id) || o, {to: n}, {note: 'ارجاع به ' + n, fw: [cmShortName(o.to || me), cmShortName(n)]}); if(!nn) return;
        ibNotify(n, 'ارجاع: ' + (MDK_T[o.t] || ['مکاتبه'])[0], me + ' «' + mdkTi(o) + '» را به شما ارجاع داد.', o.id); shrToast('به ' + cmShortName(n) + ' ارجاع شد'); }}); return; }
  });
