  /* ====== ظاهر ====== */
  const MQ_I = {
    plus: icon('plus'),
    x: icon('x'),
    cp: icon('copy'),
    tr: icon('trash'),
    back: icon('caret-right'),
    xl: icon('file-xls'),
    send: icon('paper-plane-tilt'),
    wall: icon('wall'),
    st: icon('columns'),
    dn: icon('caret-down')
  };
  const mqKpi = L => '<div class="mq-kpi">' + L.map(([l, v, s, c]) => '<div' + (c ? ' class="' + c + '"' : '') + '><span>' + l + '</span><b>' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>').join('') + '</div>';
  const mqEmpty = (t, s) => '<div class="mq-empty"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>';
  /* ورودی عدد جدولی */
  const mqIn = (attr, v, ph, ro, cls) => '<input type="text" inputmode="decimal" class="mq-ni' + (cls ? ' ' + cls : '') + '" ' + attr + ' value="' + esc(mqHas(v) ? toFa(v) : '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"' + (ro ? ' readonly tabindex="-1"' : '') + '>';
  const mqTx = (attr, v, ph, ro, cls) => '<input type="text" class="' + (cls || '') + '" ' + attr + ' value="' + esc(v || '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"' + (ro ? ' readonly tabindex="-1"' : '') + '>';
  /* تخصص‌ها به تفکیک رشته (ابنیه، تأسیسات مکانیکی، برقی، محوطه، …) */
  const mqDiscGroups = () => { const G = new Map(), order = MQ_CAT.map(c => c[0]); mqDiscs().forEach(d => { const g = d.g || 'سایر تخصص‌ها'; if(!G.has(g)) G.set(g, []); G.get(g).push(d); });
    return Array.from(G.entries()).sort((a, b) => (order.indexOf(a[0]) + 1 || 99) - (order.indexOf(b[0]) + 1 || 99)); };
  const mqDiscSel = (attr, v, lab) => { const D = mqDiscs(); return '<label class="mq-f mq-dsel"><span>' + (lab || 'تخصص') + '</span><select ' + attr + ' data-nons="1"><option value="">' + (D.length ? 'انتخاب تخصص' : 'هنوز تخصصی در فهرست بها نیست') + '</option>'
    + mqDiscGroups().map(([g, L]) => '<optgroup label="' + esc(g) + '">' + L.map(d => mqOpt(d.id, d.n || 'بی‌نام', v === d.id)).join('') + '</optgroup>').join('') + '</select></label>'; };
  /* پنل الگوی تخصص‌ها: تیک بزنید، تخصص با ردیف‌های رایجش ساخته می‌شود */
  function mqCatHtml(){
    const have = new Set(mqDiscs().map(d => d.n));
    return '<div class="mq-card mq-cat"><div class="mq-ch"><b>الگوی تخصص‌ها</b><small>تخصص‌های لازم را تیک بزنید؛ هر کدام با ردیف‌های رایج خودش (شرح و واحد) ساخته می‌شود. بها را بعد بنویسید یا از جدول بهای قرارداد بیاورید. ردیف‌ها قابل اصلاح و افزودن‌اند.</small><button type="button" class="mq-lk" data-mqcatx="1">بستن</button></div>'
      + MQ_CAT.map(([g, L]) => '<div class="mq-catg"><div class="mq-catgh"><b>' + esc(g) + '</b><button type="button" class="mq-lk" data-mqcatall="' + esc(g) + '">همه</button></div><div class="mq-catl">'
        + L.map(([n, it]) => '<label class="' + (have.has(n) ? 'has' : '') + '"><input type="checkbox" data-mqcat="' + esc(g + '¦' + n) + '"' + (have.has(n) ? ' disabled checked' : '') + '><span><b>' + esc(n) + '</b><small>' + esc(it.slice(0, 3).map(x => x[0]).join('، ')) + (it.length > 3 ? ' و ' + toFa(it.length - 3) + ' ردیف دیگر' : '') + '</small></span></label>').join('') + '</div></div>').join('')
      + '<div class="mq-ff"><span class="mq-live" data-mqcatn="1"></span><button type="button" class="mx-btn pri" data-mqcatgo="1">افزودن تخصص‌های انتخاب‌شده</button></div></div>';
  }
  function mqCatAdd(keys){
    let k0 = 0, first = ''; const ids = [];
    MQ_CAT.forEach(([g, L]) => L.forEach(([n, it]) => { k0++; if(keys.indexOf(g + '¦' + n) === -1 || mqDiscs().some(d => d.n === n)) return;
      const id = mqNid('d'), pre = String(k0).padStart(2, '0'); mq.d.set(id, {n, g, it: it.map(([t, u], i) => ({c: pre + String(i + 1).padStart(2, '0'), n: t, u, p: 0}))}); ids.push(id); if(!first) first = id; }));
    if(!ids.length) return;
    mq.cat = false; mq.ds = first; qtRender(); mqSaveMany(MQ_D, ids).then(() => { try{ shrToast(toFa(ids.length) + ' تخصص اضافه شد'); }catch(e){} }).catch(err => showDialog('err', 'ثبت نشد', friendlyErr(err)));
  }

