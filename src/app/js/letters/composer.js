  /* ====== مکاتبات: نویسندهٔ نامه به سبک ایمیل‌های حرفه‌ای — نوع با یک سوییچ، به/از، موضوع، مشخصات فشرده، متن، پیوست؛
     کد سند زنده از کدینگ مرکزی (dcBuild همان نوع) ====== */
  const IB_META = ['no', 'd', 'due', 'cn', 'amt'];
  /* مسیر خودکار هر نوع: سمت‌های مسئول به ترتیب اولویت (قانون ibRoute.نوع = سمت‌ها با ویرگول؛ پیش‌فرض زیر) */
  const IB_ROUTE0 = {letter: ['مسئول دبیرخانه', 'مسئول کنترل اسناد (DCC)', 'مسئول دفتر فنی', 'دفتر فنی پروژه'], statement: [] /* صورت وضعیت بی‌گیرنده حدسی به سمت مالی نمی‌رود؛ صف بررسی دفتر فنی (مگر قانون ibRoute.statement تعیین شده باشد) */,
    contract: ['امور قراردادی', 'کارشناس قراردادها', 'امور مالی'], design: ['مدیر طراحی / هماهنگ‌کنندهٔ طراحی', 'هماهنگ‌کنندهٔ طراحی', 'مسئول کنترل اسناد (DCC)', 'مسئول طراحی', 'مسئول دفتر فنی', 'دفتر فنی پروژه']};
  function ibRoute(kind){ let L = null; try{ const v = window.pmRule && window.pmRule('ibRoute.' + kind, ''); if(v) L = String(v).split(/[،,]/).map(x => x.trim()).filter(Boolean); }catch(e){}
    L = L || IB_ROUTE0[kind] || []; const me = nameKey(activeUserName() || ''); const P = (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false && nameKey(p.name) !== me);
    for(const pos of L){ const hit = P.filter(p => { try{ return String(roleOf(p.name) || '') === pos; }catch(e){ return false; } }); if(hit.length) return {to: hit[0].name, pos, all: hit.map(p => p.name)}; } return null; }
  window.ibRoute = ibRoute;
  /* از طرف: تیم/شرکت بیرونی، پیمانکار، سازمان، وگرنه «تیم مدیریت پروژه» */
  /* کاربر بیرونی (پیمانکار، مشاور، کارفرما، تیم طراح شرکتی)؛ سندش را مستقیم ثبت نمی‌کند، از مکاتبات می‌فرستد */
  window.ibIsExt = () => { const me = activeUserName(); try{ if(window.coScopeMe && coScopeMe()) return true; }catch(e){} try{ if(window.extPartyOf && window.extPartyOf(me)) return true; }catch(e){} try{ if(window.ctrOfRep && window.ctrOfRep(me)) return true; }catch(e){} try{ const c = ctrContactOf(me); if(c && c.co) return true; }catch(e){} return false; };
  window.ibNewOf = k => { try{ if(k === 'design'){ window.trOpen(); return; } ib.kind = k; window.umOpenIb('new', ''); }catch(e){} };
  function ibMyParty(){ const me = activeUserName(); let v = ''; try{ v = (window.extPartyOf && window.extPartyOf(me)) || (window.ctrOfRep && window.ctrOfRep(me)) || ''; if(!v){ const c = ctrContactOf(me); v = (c && c.co) || ''; }
      if(!v && window.orgAll){ const o = window.orgAll().find(o => o.m.some(x => nameKey(x.u) === nameKey(me))); if(o) v = o.n; } }catch(e){}
    if(!v){ let pn = ''; try{ pn = (window.pjCur && window.pjCur().name) || ''; }catch(e){} v = 'تیم مدیریت پروژه' + (pn ? ' — ' + pn : ''); } return v; }
  const ibRouteRow = kind => { const R = ibRoute(kind); return '<label class="ibm-row"><u>به</u><input type="text" data-ibk="to" data-list="engineerList" value="' + esc(R ? R.to : '') + '" placeholder="گیرنده (خالی = صف بررسی دفتر فنی)" autocomplete="off">'
    + (R ? '<small class="ibm-rt0" title="مسیر خودکار از سمت‌ها">' + esc(R.pos) + '</small>' : '') + '</label>'; };
  const ibCodeOf = (t, o) => { try{ if(!window.dcBuild || !o.no) return ''; return window.dcBuild(t, {NO: String(o.no || ''), CNO: String(o.cn || ''), REV: '0', __noW: 2}); }catch(e){ return ''; } };
  function ibNewHtml(){
    if(IB_KC.indexOf(ib.kind) === -1) ib.kind = IB_KC[0];
    if(ib.kind === 'design') return '<div class="ib-new ibx-pane ibm"><div class="ibm-top"><button type="button" class="ibx-back" data-ibback="1" aria-label="بازگشت">›</button><b class="ibm-h">ارسال مدارک و نقشه‌ها</b>'
      + '<div class="ibm-seg" role="tablist">' + IB_KC.map(k => '<button type="button" role="tab" aria-selected="' + (ib.kind === k) + '" class="k-' + k + (ib.kind === k ? ' on' : '') + '" data-ibkind="' + k + '">' + IB_TI[k] + '<span>' + IB_T[k] + '</span></button>').join('') + '</div></div>' + trHtml() + '</div>';
    
    const party = ibMyParty();
    const o = {t: ib.kind, party, d: todayShamsi()}, K = {letter: 'نامهٔ تازه', statement: 'صورت وضعیت تازه', contract: 'قرارداد تازه'};
    return '<div class="ib-new ibx-pane ibm"><div class="ibm-top"><button type="button" class="ibx-back" data-ibback="1" aria-label="بازگشت">›</button><b class="ibm-h">' + esc(K[ib.kind] || 'مکاتبهٔ تازه') + '</b>'
      +   '<div class="ibm-seg" role="tablist">' + IB_KC.map(k => '<button type="button" role="tab" aria-selected="' + (ib.kind === k) + '" class="k-' + k + (ib.kind === k ? ' on' : '') + '" data-ibkind="' + k + '">' + IB_TI[k] + '<span>' + IB_T[k] + '</span></button>').join('') + '</div></div>'
      + '<div class="ibm-sheet">'
      +   ibRouteRow(ib.kind)
      +   '<label class="ibm-row"><u>از طرف</u><input type="text" data-ibk="party" value="' + esc(party) + '" data-list="contractPartyList" placeholder="شرکت یا تیم فرستنده" autocomplete="off"></label>'
      +   '<input type="text" class="ibm-subj" data-ibk="ti" placeholder="' + (ib.kind === 'statement' ? 'عنوان صورت وضعیت — مثلاً صورت وضعیت موقت شمارهٔ ۴' : ib.kind === 'contract' ? 'عنوان قرارداد' : 'موضوع نامه') + '" autocomplete="off">'
      +   '<div class="ib-form ibm-meta">' + ibFieldsHtml(o, true, IB_META) + '<div class="ibm-code" hidden><u>کد سند</u><code dir="ltr"></code></div></div>'
      +   '<textarea class="ibm-body" data-ibk="desc" rows="7" placeholder="' + (ib.kind === 'letter' ? 'متن نامه…' : 'توضیحات…') + '"></textarea>'
      +   '<div class="ibm-att">' + attachFieldHtml('', 'inbox') + '</div>'
      +   '<details class="ibm-refs"' + ((ib.preRefs || []).length ? ' open' : '') + '><summary>پیوند به اسناد و موارد سامانه</summary>' + umBoxHtml(ib.preRefs || []) + '</details>'
      + '</div>'
      + '<div class="ib-act ibx-bar ibm-bar"><button type="button" class="ib-go" data-ibsend="1">ارسال</button><small>نتیجهٔ بررسی به شما اعلان می‌شود.</small>'
      + '</div></div>';
  }
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const b = t.closest('.ibm'); if(!b || !t.matches('[data-ibk="no"], [data-ibk="cn"]')) return;
    const c = ibCodeOf(ib.kind, {no: (b.querySelector('[data-ibk="no"]') || {}).value, cn: (b.querySelector('[data-ibk="cn"]') || {}).value}), box = b.querySelector('.ibm-code'); if(box){ box.hidden = !c; box.querySelector('code').textContent = c; } });
  function ibSteps(o){
    const st = o.st || 'q', L = o.log || [], fin = L.slice().reverse().find(e => /تأیید|رد شد/.test(e.note || ''));
    const S = [['ارسال', 'done', ibAt(L[0] || o)], ['بررسی', st === 'q' ? 'cur' : 'done', st === 'q' ? 'در انتظار' : (o.rv || '')], [st === 'no' ? 'رد شد' : 'ثبت در سامانه', st === 'q' ? '' : (st === 'no' ? 'bad' : 'done'), fin ? toFa(fin.at || '') : '']];
    return '<ol class="ibx-steps">' + S.map(x => '<li class="' + x[1] + '"><i></i><b>' + x[0] + '</b>' + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</li>').join('') + '</ol>';
  }
  function ibRowHtml(o){
    const st = ibStOf(o), on = ib.open === o.id, R = ibCanR();
    const unread = (R && o.st === 'q' && !ibReadSet().has(o.id)) || (ibMine(o) && o.st !== 'q' && !ibSeen().has(o.id + ':' + o.st));
    let nf = 0; try{ nf = attachList(o.files || '').length; }catch(e){}
    return '<button type="button" class="ibx-row' + (on ? ' on' : '') + (unread ? ' new' : '') + '" data-ibopen="' + esc(o.id) + '">'
      + '<span class="ibx-av">' + rvAva(o.by || '?') + '</span>'
      + '<span class="ibx-rm"><span class="ibx-r1"><b>' + esc(o.by || '—') + '</b><time>' + esc(ibDay(o)) + '</time></span>'
      + '<span class="ibx-r2">' + esc(o.ti || '(بدون عنوان)') + '</span>'
      + '<span class="ibx-r3"><i class="ibx-kd k-' + esc(o.t) + '">' + esc(IB_T[o.t] || o.t) + (o.docs ? ' · ' + toFa(o.docs.length) + ' مدرک' : '') + '</i>'
      + '<em class="ibx-r3t">' + esc([o.party && o.party !== o.by ? o.party : '', ib.tab === 'mine' && o.to ? 'به ' + o.to : '', nf ? toFa(nf) + ' پیوست' : ''].filter(Boolean).join(' · ')) + '</em>'
      + '<span class="ib-st t-' + st[1] + '">' + st[0] + '</span></span></span></button>';
  }
  function ibReadHtml(o){
    const rv = ibCanR() && o.st === 'q' && (!o.to || ibIn(o)), ed = rv || (ibMine(o) && o.st === 'q'), seenOk = ibIn(o) && !ibCanR() && o.st === 'q';
    const refsV = (o.refs || []).length ? '<div class="ibm-sec"><u>اسناد و موارد سامانه</u><div class="um-cards">' + o.refs.map(umCardHtml).join('') + '</div></div>' : '';
    const log = (o.log || []).slice().reverse().map(e => '<li><span class="ibx-la">' + rvAva(e.by || '?') + '</span><div><b>' + esc(e.by || '') + '</b> <small>' + esc(toFa(e.at || '')) + '</small>'
      + (e.note ? '<p>' + esc(e.note) + '</p>' : '')
      + (e.ch ? '<p class="ch">' + Object.keys(e.ch).map(k => { const f = IB_F.find(x => x[0] === k); const [a, b] = e.ch[k]; return esc((f ? f[1] : k === 'files' ? 'پیوست‌ها' : k)) + ': <s>' + esc(toFa(a || '—').slice(0, 60)) + '</s> ← <ins>' + esc(toFa(b || '—').slice(0, 60)) + '</ins>'; }).join('<br>') + '</p>' : '') + '</div></li>').join('');
    const code = o.t !== 'design' ? ibCodeOf(o.t, o) : '', st = ibStOf(o);
    /* فقط مشخصاتی که بالا (عنوان، شماره، فرستنده، تاریخ، گیرنده) نیامده‌اند؛ یک ردیف سبک */
    const kv = ibFieldsHtml(o, false, ['poi', 'due', 'cn', 'amt'].concat(o.t === 'design' && !o.docs ? ['disc', 'dtype', 'rev'] : []));
    return '<div class="ibx-pane ibm-read" data-ibbox="' + esc(o.id) + '">'
      + '<div class="ibm-rh"><button type="button" class="ibx-back" data-ibback="1" aria-label="بازگشت">›</button><span class="ibx-ki k-' + esc(o.t) + '">' + (IB_TI[o.t] || '') + '</span>'
      +   '<div class="ibm-rt"><b>' + esc(o.ti || '(بدون عنوان)') + '</b><small><i class="ib-k k-' + esc(o.t) + '">' + esc(IB_T[o.t] || '') + '</i>' + (code ? '<code dir="ltr">' + esc(code) + '</code>' : o.no ? '<span dir="ltr">' + esc(noFa(o.no)) + '</span>' : '') + '<span class="ib-st t-' + st[1] + '">' + st[0] + '</span></small></div></div>'
      + '<div class="ibx-from">' + rvAva(o.by || '?') + '<div><b>' + esc(o.by || '—') + '</b><small>' + esc([o.party && o.party !== o.by ? o.party : '', o.to ? 'به ' + o.to : 'به صف بررسی دفتر فنی', ibAt(o)].filter(Boolean).join(' · ')) + '</small></div>'
      +   (ibMoney(o.amt) ? '<span class="ibx-amt"><u>مبلغ</u><b>' + esc(toFa(ibMoney(o.amt).toLocaleString('en-US'))) + '</b><small>ریال</small></span>' : '') + '</div>'
      + ibSteps(o)
      + (o.st === 'no' && o.why ? '<p class="ib-why"><b>دلیل رد:</b> ' + esc(o.why) + '</p>' : '')
      + (o.st === 'ok' && o.made ? '<p class="ib-made">ثبت شد در «' + esc(IB_T[o.made.kind] || o.made.kind || '') + '» <button type="button" class="ib-lk" data-ibgo="' + esc(o.made.kind + '|' + o.made.id) + '">دیدن سند ‹</button></p>' : '')
      + (o.desc ? '<div class="ibm-letter">' + esc(o.desc).replace(/\n/g, '<br>') + '</div>' : '')
      + (kv ? '<div class="ib-view ibm-kv">' + kv + '</div>' : '')
      + (o.prev || o.next ? '<div class="trx-chain">' + (o.prev ? '<button type="button" data-ibopen="' + esc(o.prev) + '">‹ ارسال قبلی (پیش از اصلاح)</button>' : '') + (o.next ? '<button type="button" data-ibopen="' + esc(o.next) + '">اصلاحیهٔ بعدی ›</button>' : '') + '</div>' : '')
      + (o.docs && o.docs.length ? trRegHtml(o) : '')
      + (!o.docs && ibFilesHtml(o.files) ? '<div class="ibm-sec"><u>پیوست‌ها</u>' + ibFilesHtml(o.files) + '</div>' : '')
      + refsV
      + (ed ? '<details class="ibm-edit"><summary>' + (rv ? 'اصلاح مشخصات پیش از تأیید' : 'اصلاح ارسال') + '<small>هر تغییر با نام شما در تاریخچه ثبت می‌شود</small></summary>'
          + '<div class="ib-form">' + ibFieldsHtml(o, true) + '</div>' + (o.docs ? '' : '<div class="ib-up"><u>پیوست‌ها</u>' + attachFieldHtml(o.files || '', 'inbox') + '</div>') + '<div class="ib-up"><u>اسناد و موارد سامانه</u>' + umBoxHtml(o.refs || []) + '</div>'
          + '<div class="ib-act"><button type="button" class="ib-sv" data-ibsave="' + esc(o.id) + '">ذخیرهٔ اصلاحات</button></div></details>' : '')
      + ((rv || seenOk || o.by) ? '<div class="ib-act ibx-bar ibm-bar">'
        + (rv && o.t !== 'file' ? '<button type="button" class="ib-go" data-ibok="' + esc(o.id) + '">' + (o.t === 'design' && o.docs ? 'ثبت نتیجهٔ بررسی و ثبت در اسناد طراحی' : 'تأیید و ثبت در ' + esc(IB_T[o.t])) + '</button>' : '')
        + (rv && o.t === 'file' ? '<button type="button" class="ib-go" data-ibok="' + esc(o.id) + '">تأیید و بایگانی</button>' : '')
        + (seenOk ? '<button type="button" class="ib-go" data-ibseen="' + esc(o.id) + '">دیدم</button>' : '')
        + (rv ? '<button type="button" class="ib-no" data-ibno="' + esc(o.id) + '">رد با دلیل</button>' : '')
        + (o.by && !ibMine(o) ? '<button type="button" class="ib-sv" data-umreply="' + esc(o.id) + '">پاسخ</button>' : '')
        + (ibMine(o) && o.to ? '<button type="button" class="ib-sv" data-umreply="' + esc(o.id) + '">گفت‌وگو با ' + esc(o.to) + '</button>' : '')
        + (ibAdm() ? '<button type="button" class="ib-del" data-ibdel="' + esc(o.id) + '" title="فقط مدیر سامانه">حذف</button>' : '')
        + '</div>' : (ibAdm() ? '<div class="ib-act ibx-bar ibm-bar"><button type="button" class="ib-del" data-ibdel="' + esc(o.id) + '">حذف</button></div>' : ''))
      + (log ? '<details class="ibx-log ibm-log"><summary>تاریخچه <small>' + toFa((o.log || []).length) + ' رویداد</small></summary><ul>' + log + '</ul></details>' : '')
      + '</div>';
  }
  /* فهرست مدارک ترانسمیتال در نمای خواندن: کد، عنوان، رشته، ویرایش و فایل‌ها */
  /* بررسی هر مدرک در صف: نتیجه (A تأیید، B تأیید مشروط، C اصلاح و ارسال دوباره، D رد) و نظر بررسی (CRS) همان‌جا؛ با «ثبت نتیجهٔ بررسی» هر مدرک با همان وضعیت و نظر در اسناد طراحی ثبت می‌شود */
  const TR_RV = [['A', 'تأیید شده', 'Approved'], ['B', 'تأیید مشروط', 'Approved with comments'], ['C', 'نیاز به اصلاح', 'Revise & resubmit'], ['D', 'رد شده', 'Rejected']];
  const trRvOf = c => TR_RV.find(x => x[0] === c);
  function trRegHtml(o){
    const fl = v => { let L = []; try{ L = attachList(v || ''); }catch(e){} return L.map(a => attachItemHtml(a, false)).join(''); };
    const rv = ibCanR() && o.st === 'q' && (!o.to || ibIn(o)) || (ibIn(o) && o.st === 'q');
    const fixOk = ibMine(o) && !o.next && (o.st === 'no' || (o.st === 'ok' && o.docs.some(d => d.rv === 'C' || d.rv === 'D')));
    return '<div class="ibx-card trr"><div class="ibx-sh">فهرست مدارک <small>' + toFa(o.docs.length) + ' مدرک' + (rv ? ' · برای هر مدرک نتیجه و نظر بررسی را ثبت کنید' : '') + '</small></div>'
      + o.docs.map((d, i) => { const R = trRvOf(d.rv);
        return '<div class="trr-r' + (R ? ' rv-' + R[0] : '') + '"><span class="trd-n">' + toFa(i + 1) + '</span><div class="trr-m"><code dir="ltr">' + esc(d.full || d.code || '—') + '</code><b>' + esc(d.ti || '') + '</b>'
        + '<small>' + esc([d.disc, d.dtype, 'ویرایش ' + window.dcRevLbl(d.rev || '0', d.suit || '')].filter(Boolean).join(' · ')) + '</small>'
        + (rv ? '<div class="trr-rv"><div class="trr-rb" role="radiogroup">' + TR_RV.map(x => '<button type="button" class="c-' + x[0] + (d.rv === x[0] ? ' on' : '') + '" data-trrvb="' + i + ':' + x[0] + '" title="' + esc(x[2]) + '"><b>' + x[0] + '</b>' + esc(x[1]) + '</button>').join('') + '<input type="hidden" data-trrv="' + i + '" value="' + esc(d.rv || '') + '"></div>'
              + '<textarea data-trcm="' + i + '" rows="2" placeholder="نظر بررسی (CRS) برای این مدرک — هر بند در یک خط">' + esc(d.cm || '') + '</textarea></div>'
            : (R ? '<div class="trr-res c-' + R[0] + '"><b>' + R[0] + ' · ' + esc(R[1]) + ' <em class="en" dir="ltr">' + esc(R[2]) + '</em></b>' + (d.cm ? '<p>' + esc(d.cm).replace(/\n/g, '<br>') + '</p>' : '') + '</div>' : '')
              + (fixOk && (o.st === 'no' || d.rv === 'C' || d.rv === 'D') ? '<div class="trr-fix" data-trfi="' + i + '"><u>بارگذاری نسخهٔ اصلاحی — ویرایش <code dir="ltr">' + esc(window.dcRevLbl((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1, d.suit || '')) + '</code> <em class="en" dir="ltr">Revised issue</em></u>' + attachFieldHtml('', 'design') + '</div>' : ''))
        + '</div><div class="trr-f">' + (d.files ? '<div class="ib-files">' + fl(d.files) + '</div>' : '') + (d.src ? '<div class="ib-files trr-src"><u>فایل منبع</u>' + fl(d.src) + '</div>' : '') + '</div></div>'; }).join('')
      + (fixOk ? '<div class="trr-fixbar"><button type="button" class="ib-go" data-trfix="' + esc(o.id) + '">ارسال نسخه‌های اصلاحی برای بررسی دوباره</button><small>هر مدرک با ویرایش بعدی و همان کد می‌رود؛ این ارسال و نظرهایش در تاریخچه می‌ماند.</small></div>' : '') + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trrvb]'); if(!b) return; const c = b.dataset.trrvb.split(':')[1], w = b.closest('.trr-rb');
    w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); w.querySelector('[data-trrv]').value = c; const row = b.closest('.trr-r'); row.className = row.className.replace(/\s*rv-[A-D]/g, '') + ' rv-' + c; });
  function ibRender(){
    const body = document.getElementById('ibBody'); if(!body) return;
    const R = ibCanR(), mine = ib.list.filter(ibMine), q = ib.list.filter(o => o.st === 'q' && !o.to), arc = ib.list.filter(o => o.st !== 'q' && (!o.to || ibIn(o) || R)), inb = ib.list.filter(ibIn);
    if(!ib.tab) ib.tab = R && q.length ? 'q' : inb.length ? 'in' : (mine.length ? 'mine' : 'new');
    if(!R && (ib.tab === 'q' || ib.tab === 'arc')) ib.tab = inb.length ? 'in' : 'mine';
    const tb = document.getElementById('ibTabs'); if(tb){ tb.innerHTML = ''; tb.hidden = true; }
    if(ib.tab === 'mine'){ ibMarkSeen(); }
    if(ib.open) ibMarkRead(ib.open);
    try{ ibBadge(); }catch(e){}
    const unreadQ = q.filter(o => !ibReadSet().has(o.id)).length;
    const unreadIn = inb.filter(o => o.st === 'q' && !ibReadSet().has(o.id)).length;
    const F = [['in', 'دریافتی', inb.length, unreadIn]].concat(R ? [['q', 'صف بررسی', q.length, unreadQ]] : []).concat([['mine', 'ارسالی', mine.length, ibNews().length]]).concat(R ? [['arc', 'بایگانی', arc.length, 0]] : []);
    const base = ib.tab === 'q' ? q : ib.tab === 'arc' ? arc : ib.tab === 'mine' ? mine : ib.tab === 'in' ? inb : (R ? q : mine);
    const qq = toEn(String(ib.q || '')).trim().toLowerCase();
    const L = base.filter(o => (!ib.tf || o.t === ib.tf) && (!ib.sf || o.st === ib.sf) && (!qq || toEn([o.ti, o.party, o.by, o.no, o.desc, o.cn].join(' ')).toLowerCase().indexOf(qq) !== -1));
    const cur = ib.open ? ib.list.find(o => o.id === ib.open) : null;
    const tc = t => base.filter(o => o.t === t).length;
    const side = '<aside class="ibx-side"><button type="button" class="ibx-new" data-ibtab="new"><span>+</span>ارسال تازه</button>'
      + '<button type="button" class="um-tochat" data-umchat="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5a2 2 0 01-2 2H8.5L4 20V6a2 2 0 012-2h12a2 2 0 012 2z"/></svg><b>گفت‌وگوها</b></button>'
      + '<nav class="ibx-fold">' + F.map(([k, t, n, u]) => '<button type="button" class="' + (ib.tab === k ? 'on' : '') + '" data-ibtab="' + k + '">' + IB_FI[k] + '<b>' + t + '</b>' + (u ? '<i class="u">' + toFa(u) + '</i>' : n ? '<i>' + toFa(n) + '</i>' : '') + '</button>').join('') + '</nav>'
      + '<div class="ibx-stat"><div><b>' + toFa(q.length) + '</b><small>در صف</small></div><div class="ok"><b>' + toFa(ib.list.filter(o => o.st === 'ok').length) + '</b><small>ثبت‌شده</small></div><div class="bad"><b>' + toFa(ib.list.filter(o => o.st === 'no').length) + '</b><small>رد شده</small></div></div></aside>';
    const listHtml = '<section class="ibx-list"><div class="ibx-lh"><label class="ibx-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" data-ibq placeholder="جست‌وجو: عنوان، فرستنده، شماره…" value="' + esc(ib.q || '') + '" autocomplete="off"></label>'
      + '<div class="ibx-tf"><button type="button" class="' + (!ib.tf ? 'on' : '') + '" data-ibtf="">همه <i>' + toFa(base.length) + '</i></button>' + Object.keys(IB_T).filter(k => tc(k)).map(k => '<button type="button" class="k-' + k + (ib.tf === k ? ' on' : '') + '" data-ibtf="' + k + '">' + IB_T[k] + ' <i>' + toFa(tc(k)) + '</i></button>').join('')
      + (ib.tab === 'arc' || ib.tab === 'mine' ? '<span class="ibx-sep"></span>' + [['', 'هر وضعیت'], ['q', 'در صف'], ['ok', 'ثبت‌شده'], ['no', 'رد شده']].filter(x => ib.tab === 'mine' || x[0] !== 'q').map(([k, t]) => '<button type="button" class="' + ((ib.sf || '') === k ? 'on' : '') + '" data-ibsf="' + k + '">' + t + '</button>').join('') : '') + '</div></div>'
      + (L.length ? '<div class="ibx-rows">' + L.map(ibRowHtml).join('') + '</div>'
         : '<div class="ibx-empty">' + IB_FI[ib.tab === 'mine' ? 'mine' : 'q'] + '<b>' + (qq || ib.tf ? 'موردی با این جست‌وجو نیست' : ib.tab === 'q' ? 'صف بررسی خالی است' : ib.tab === 'mine' ? 'هنوز چیزی نفرستاده‌اید' : 'موردی نیست') + '</b><small>' + (ib.tab === 'mine' ? 'با «ارسال تازه» صورت وضعیت، نامه، قرارداد یا فایل بفرستید.' : 'هر چه پیمانکاران و همکاران بفرستند اینجا می‌آید.') + '</small></div>') + '</section>';
    const reader = '<section class="ibx-read">' + (ib.tab === 'new' ? ibNewHtml() : cur ? ibReadHtml(cur)
      : '<div class="ibx-empty big">' + IB_FI.q + '<b>موردی را برای دیدن انتخاب کنید</b><small>مشخصات، پیوست‌ها، مراحل بررسی و تاریخچهٔ تغییرات اینجا نمایش داده می‌شود.</small></div>') + '</section>';
    const reading = ib.tab === 'new' || !!cur;
    const qf = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-ibq]');
    uiView(body, '<div class="ibx' + (reading ? ' reading' : '') + (ib.tab === 'new' ? ' composing' : '') + '">' + side + listHtml + reader + '</div>');
    if(qf){ const i = body.querySelector('[data-ibq]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} } }
  }
  document.addEventListener('input', e => { if(!(e.target && e.target.matches && e.target.matches('[data-ibq]'))) return; ib.q = e.target.value; clearTimeout(ibRender.__t); ibRender.__t = setTimeout(ibRender, 180); });
  window.ibRender = ibRender;
  /* رونوشت برای همهٔ کسانی که اعلان cap را دارند (از دسترسی‌ها ← اعلان‌ها)، بجز فرستنده و گیرندگان اصلی */
  function ntCc(cap, title, msg, skip){ try{ const me = activeUserName(), S = new Set([me].concat(skip || []).filter(Boolean).map(nameKey));
      (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false && !S.has(nameKey(p.name))).forEach(p => { let ok = false; try{ ok = canUser(p.name, cap); }catch(e){} if(ok) ibNotify(p.name, title, msg); }); }catch(e){} }
  window.ntCc = ntCc;
  /* اعلان مکاتبه با شناسهٔ خودِ مورد، تا زدنش همان مورد را باز کند */
  function ibNotify(to, title, msg, id){
    try{ return nudgeTo(to, IB_KIND, title, msg, id || ''); }catch(e){}
  }
  window.ibOpenAny = id => { const o = id ? ib.list.find(x => x.id === id) : null; let R = false; try{ R = ibCanR(); }catch(e){}
    if(!o){ try{ window.ibFresh && window.ibFresh().then(() => { const o2 = ib.list.find(x => x.id === id); umOpenIb(o2 ? (ibIn(o2) ? 'in' : ibMine(o2) ? 'mine' : R && o2.st === 'q' && !o2.to ? 'q' : R ? 'arc' : 'in') : (R ? 'q' : 'in'), o2 ? id : ''); }); }catch(e){ umOpenIb(R ? 'q' : 'in', ''); } return; }
    umOpenIb(ibIn(o) ? 'in' : ibMine(o) ? 'mine' : (R && o.st === 'q' && !o.to) ? 'q' : R ? 'arc' : 'in', id); };
  function ibReviewers(){ let L = []; try{ L = (peopleRows || []).filter(p => p.name && !p.pending && p.active !== false && canUser(p.name, 'ib.review')).map(p => p.name); }catch(e){} return L.filter(n => nameKey(n) !== nameKey(activeUserName())); }
  function ibDiff(a, b){ const ch = {}; IB_F.map(f => f[0]).concat(['files']).forEach(k => { const x = String(a[k] || ''), y = String(b[k] || ''); if(x !== y) ch[k] = [x, y]; });
    const ra = (a.refs || []).map(r => r.t).join('، '), rb = (b.refs || []).map(r => r.t).join('، '); if(b.refs && ra !== rb) ch.refs = [ra, rb]; return ch; }
  async function ibApprove(o){
    const p = {type: 'admin', date: todayShamsi(), project: (document.getElementById('projectName') || {}).value || '', engineer: activeUserName()};
    const note = [o.desc, 'از «دریافتی‌ها» — فرستنده: ' + (o.by || '')].filter(Boolean).join('\n');
    if(o.t === 'statement') p.statements = [{contractName: o.cn || '', party: o.party || o.by, number: o.no || '', amount: o.amt || '', sentDate: o.d || todayShamsi(), notify: '', review: 'بررسی داخلی', owner: activeUserName(), link: o.files || '', note}];
    else if(o.t === 'contract') p.contracts = [{title: o.ti || '', number: o.no || '', party: o.party || o.by, subject: o.desc || '', amount: o.amt || '', sentDate: o.d || todayShamsi(), notify: '', review: 'بررسی داخلی', owner: activeUserName(), link: o.files || ''}];
    else if(o.t === 'design' && o.docs && o.docs.length) p.designs = o.docs.map(d => ({title: d.ti || '', number: d.code || '', discipline: d.disc || '', revision: d.rev || '0', party: o.party || o.by, sentDate: o.d || todayShamsi(), status: ((d.rv === 'A' || d.rv === 'B') && window.dcFinEmp && window.dcFinEmp()) ? 'نزد مشاور/کارفرما' : ((trRvOf(d.rv) || [])[1] || TR_POI[o.poi] || 'در حال بررسی'), notify: '', dueDate: o.due || '', owner: activeUserName(), floor: d.floor || '', zone: d.zone || '',
      link: [d.files, d.src].filter(Boolean).join('\n'), note: [o.no ? 'ترانسمیتال ' + o.no : '', o.poi ? 'هدف ارسال (Purpose of Issue): ' + window.poiFull(o.poi) : '', d.rv ? 'نتیجهٔ بررسی' + ((d.rv === 'A' || d.rv === 'B') && window.dcFinEmp && window.dcFinEmp() ? ' داخلی (تأیید نهایی با کارفرما)' : '') + ': ' + d.rv + ' — ' + ((trRvOf(d.rv) || [])[1] || '') : '', d.cm ? 'نظر بررسی (CRS):\n' + d.cm : '', d.src ? 'فایل منبع پیوست است' : '', note].filter(Boolean).join('\n'), docType: d.dtype || ''}));
    else if(o.t === 'design') p.designs = [{title: o.ti || '', number: o.no || '', discipline: o.disc || '', revision: o.rev || '0', party: o.party || o.by, sentDate: o.d || todayShamsi(), status: 'دریافت', notify: '', dueDate: o.due || '', owner: activeUserName(), link: o.files || '', note: [o.poi ? 'هدف ارسال (Purpose of Issue): ' + window.poiFull(o.poi) : '', note].filter(Boolean).join('\n'), docType: o.dtype || ''}];
    else if(o.t === 'letter') p.letters = [{subject: o.ti || '', number: o.no || '', party: o.party || o.by, sentDate: o.d || todayShamsi(), notify: '', owner: activeUserName(), link: o.files || '', direction: 'دریافتی', note}];
    else return {};
    /* هشدار قرارداد یا نامهٔ تکراری پیش از ثبت در اسناد */
    if(window.admDupAsk && (p.contracts || p.letters)){ const k0 = p.contracts ? 'contract' : 'letter'; if(!(await window.admDupAsk(k0, (p.contracts || p.letters)[0]))) throw new Error('ثبت لغو شد: ' + (k0 === 'contract' ? 'قرارداد' : 'نامه') + ' تکراری'); }
    const r = await post(p);
    if(!r || r.state === 'failed') throw new Error(lastServerError || 'ثبت نشد');
    const c = (r.created || [])[0];
    return c ? {kind: c.kind, id: c.id} : {kind: o.t, id: ''};
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('ibArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tb = t.closest('[data-ibtab]'); if(tb){ ib.tab = tb.dataset.ibtab; ib.open = ''; ibRender(); return; }
    if(t.closest('[data-ibback]')){ ib.open = ''; if(ib.tab === 'new') ib.tab = ''; ibRender(); return; }
    const tf = t.closest('[data-ibtf]'); if(tf){ ib.tf = tf.dataset.ibtf; ibRender(); return; }
    const sf = t.closest('[data-ibsf]'); if(sf){ ib.sf = sf.dataset.ibsf; ibRender(); return; }
    const kd = t.closest('[data-ibkind]'); if(kd){ if(kd.dataset.ibkind !== 'design') ib.trPrefill = null; const box = host.querySelector('.ib-new'); const keep = box && !box.querySelector('.trx') && kd.dataset.ibkind !== 'design' ? ibRead(box) : {}; ib.kind = kd.dataset.ibkind; ibRender(); const nb = host.querySelector('.ib-new');
      if(nb) nb.querySelectorAll('[data-ibk]').forEach(i => { const v = keep[i.dataset.ibk]; if(v && i.dataset.ibk !== 'to') i.value = i.dataset.ibk === 'amt' ? toFa(ibMoney(v).toLocaleString('en-US')) : i.dataset.ibk === 'd' ? toFa(v) : v; }); return; }
    const op = t.closest('[data-ibopen]'); if(op){ ib.open = op.dataset.ibopen; ibRender(); try{ const r = document.querySelector('#ibBody .ibx-read'); if(r && r.parentElement && r.parentElement.offsetWidth < 760) window.scrollTo({top: Math.max(0, r.getBoundingClientRect().top + scrollY - 70)}); }catch(err){} return; }
    const go = t.closest('[data-ibgo]'); if(go){ const [k, id] = go.dataset.ibgo.split('|'); try{ if(!(window.deckOpenAt && window.deckOpenAt(k, id))) gotoAdminItem(k, id); }catch(err){} return; }
    if(t.closest('[data-umchat]')){ if(um.mode === 'ib') umIbExit(); else openMessages(''); return; }
    const rp = t.closest('[data-umreply]'); if(rp){ const o = ib.list.find(x => x.id === rp.dataset.umreply); if(!o) return; um.pre = [{k: 'ib', id: o.id, t: o.ti || IB_T[o.t] || 'مورد دریافتی'}]; umIbExit(); openMessages(ibMine(o) ? (o.to || '') : (o.by || '')); return; }
    if(ib.busy) return;
    const sn = t.closest('[data-ibseen]'); if(sn){
      const o = ib.list.find(x => x.id === sn.dataset.ibseen); if(!o) return;
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      ib.busy = true; sn.disabled = true;
      try{ await ibSave(Object.assign({}, o, {st: 'seen', rv: me, log: (o.log || []).concat([{by: me, at: now, note: 'دیده شد'}]).slice(-80)}));
        if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, 'دریافتی: دیده شد', 'موردی که فرستاده بودید دیده شد.', o.id); ibRender(); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); sn.disabled = false; }
      finally{ ib.busy = false; }
      return;
    }
    const sd = t.closest('[data-ibsend]'); if(sd){
      const box = host.querySelector('.ib-new'); if(ib.kind === 'design') trSeq(box); const o = ib.kind === 'design' ? trRead(box) : ibRead(box);
      if(ib.kind === 'design'){ const F = box.querySelectorAll('form.trd');
        for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
          if(!d.ti){ try{ needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید'); }catch(er){} return; }
          if(!d.disc){ try{ needField(f.querySelector('.a-dDisc'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
          if(!d.files && !d.src){ showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید.'); return; } }
        const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup){ showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.'); return; }
        if(!o.ti) o.ti = o.docs.length === 1 ? o.docs[0].ti : 'ارسال ' + toFa(o.docs.length) + ' مدرک — ' + (o.docs[0].disc || ''); }
      if(!o.ti && !o.files && !(o.refs || []).length){ showDialog('warn', 'چیزی برای ارسال نیست', 'عنوان را بنویسید، فایلی پیوست کنید یا سندی از سامانه انتخاب کنید.'); return; }
      if(o.to && nameKey(o.to) === nameKey(activeUserName())){ showDialog('warn', 'گیرنده خودتان هستید', 'نام شخص دیگری را بنویسید یا گیرنده را خالی بگذارید.'); return; }
      if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: ib.kind, st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ارسال شد'}]}, o);
      ib.busy = true; sd.disabled = true; sd.textContent = '…';
      try{ await ibSave(n); ib.preRefs = null;
        if(n.to) ibNotify(n.to, 'دریافتی: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای شما در «دریافتی» رسید.', n.id);
        else ibReviewers().forEach(r => ibNotify(r, 'دریافتی‌ها: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای بررسی در «دریافتی‌ها» رسید.', n.id));
        ntCc('notif.ib', 'رونوشت: ' + (IB_T[n.t] || 'مکاتبه'), (n.party || n.by || '') + ' — ' + (IB_T[n.t] || 'مکاتبه') + ' تازه ارسال کرد.', n.to ? [n.to] : ibReviewers());
        ib.trDraft = null; ib.tab = 'mine'; ib.open = n.id; ibRender(); showDialog('ok', 'ارسال شد', n.to ? 'برای ' + n.to + ' فرستاده شد؛ وضعیتش را در «ارسالی» می‌بینید.' : 'مورد در صف بررسی است؛ نتیجه را از «ارسالی» یا اعلان‌ها می‌بینید.'); }
      catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); sd.disabled = false; sd.textContent = ib.kind === 'design' ? 'ارسال ترانسمیتال' : 'ارسال'; }
      finally{ ib.busy = false; }
      return;
    }
    const sv = t.closest('[data-ibsave]'); if(sv){
      const o = ib.list.find(x => x.id === sv.dataset.ibsave); if(!o) return;
      const box = host.querySelector('[data-ibbox="' + CSS.escape(o.id) + '"]'), nv = ibRead(box), ch = ibDiff(o, nv);
      if(!Object.keys(ch).length){ showDialog('ok', 'تغییری نیست', 'چیزی عوض نشده است.'); return; }
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      const n = Object.assign({}, o, nv, {log: (o.log || []).concat([{by: me, at: now, ch}]).slice(-80)});
      ib.busy = true; sv.disabled = true;
      try{ await ibSave(n); ibRender(); }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      finally{ ib.busy = false; }
      return;
    }
    const ok = t.closest('[data-ibok]'); if(ok){
      const o0 = ib.list.find(x => x.id === ok.dataset.ibok); if(!o0) return;
      const box = host.querySelector('[data-ibbox="' + CSS.escape(o0.id) + '"]'), nv = box ? ibRead(box) : {}, ch = ibDiff(o0, Object.assign({}, o0, nv));
      const o = Object.assign({}, o0, nv);
      if(o.t === 'design' && o.docs && box){ o.docs = o.docs.map((d, i) => { const a = box.querySelector('[data-trrv="' + i + '"]'), c = box.querySelector('[data-trcm="' + i + '"]'); return Object.assign({}, d, {rv: a ? a.value : (d.rv || ''), cm: c ? c.value.trim() : (d.cm || '')}); });
        const miss = o.docs.findIndex(d => !d.rv); if(miss !== -1){ showDialog('warn', 'نتیجهٔ بررسی', 'برای مدرک ' + toFa(miss + 1) + ' («' + (o.docs[miss].ti || '') + '») یکی از A، B، C یا D را انتخاب کنید.'); return; } }
      if(!(await askConfirm('تأیید و ثبت', o.t === 'file' ? 'این مورد تأیید و بایگانی می‌شود.' : o.t === 'design' && o.docs && o.docs.length > 1 ? toFa(o.docs.length) + ' مدرک این ترانسمیتال هر کدام با کد خودش در «اسناد طراحی» ثبت می‌شوند و گردش بررسی فنی از همان‌جا ادامه می‌یابد.' : o.t === 'design' ? 'این مدرک در «اسناد طراحی» ثبت می‌شود و گردش بررسی فنی‌اش (تأیید، تأیید مشروط، اصلاح) از همان‌جا ادامه می‌یابد.' : 'این مورد به‌عنوان ' + IB_T[o.t] + ' تازه در دفتر فنی ثبت می‌شود و گردش بررسی‌اش شروع می‌شود.', 'تأیید و ثبت'))) return;
      ib.busy = true; ok.disabled = true; ok.textContent = '…';
      try{
        const made = await ibApprove(o);
        const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
        const n = Object.assign(o, {st: 'ok', made, rv: me, log: (o.log || []).concat(Object.keys(ch).length ? [{by: me, at: now, ch}] : []).concat([{by: me, at: now, note: 'تأیید و ثبت شد'}]).slice(-80)});
        await ibSave(n);
        if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, 'دریافتی‌ها: تأیید شد', 'موردی که فرستاده بودید تأیید و ثبت شد.', o.id);
        ntCc('notif.ibres', 'تأیید شد: ' + (o.no || IB_T[o.t] || ''), (o.party || o.by || '') + ' — ' + (o.ti || IB_T[o.t] || '') + ' تأیید شد.', [o.by]);
        clearNetCache();
        ibRender();
      }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); ok.disabled = false; }
      finally{ ib.busy = false; }
      return;
    }
    const no = t.closest('[data-ibno]'); if(no){
      const o = ib.list.find(x => x.id === no.dataset.ibno); if(!o) return;
      const why = (window.prompt('دلیل رد (برای فرستنده نوشته می‌شود):', '') || '').trim(); if(!why) return;
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      ib.busy = true;
      try{ await ibSave(Object.assign({}, o, {st: 'no', why, rv: me, log: (o.log || []).concat([{by: me, at: now, note: 'رد شد: ' + why}]).slice(-80)}));
        if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, 'دریافتی‌ها: رد شد', 'موردی که فرستاده بودید رد شد؛ دلیلش را در «ارسال‌های من» ببینید.', o.id);
        ntCc('notif.ibres', 'رد شد: ' + (o.no || IB_T[o.t] || ''), (o.party || o.by || '') + ' — ' + (o.ti || IB_T[o.t] || '') + ' رد شد.', [o.by]);
        ibRender(); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      finally{ ib.busy = false; }
    }
  });
