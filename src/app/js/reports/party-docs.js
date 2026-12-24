  /* پروندهٔ اسناد یک طرف (پیمانکار، مشاور، کارفرما): کاشی هر نوع سند با فهرست بازشوی همان‌جا،
     و «آخرین اسناد». هم در کارت پیمانکار و هم در صفحهٔ مشاور/کارفرما همین یکی ساخته می‌شود.
     list(key): ردیف‌های هر بخش؛ extra(kd): ردیف‌های اضافه (مثلاً سند طراحی که نزد مشاور است). */
  function ctDocsParts(name, list, extra){
    const partyOf = (key, kd) => {
      const a = list(key).filter(r => (kd === 'minute' && window.mnPartyList ? window.mnPartyList(r) : ctrPartySplit(admParty(kd, r))).some(p1 => sameEntity(p1, name)));
      if(extra){ const seen = new Set(a.map(r => String(pick(r,AD.id) || ''))); (extra(kd) || []).forEach(r => { const i = String(pick(r,AD.id) || ''); if(!seen.has(i)){ seen.add(i); a.push(r); } }); }
      return a;
    };
    const byDate = kd => (x, y) => {
      const dx = faToDate(admSentDate(kd, x)), dy = faToDate(admSentDate(kd, y));
      return (dy ? dy.getTime() : 0) - (dx ? dx.getTime() : 0);
    };
    /* نامه‌ها دو کاشی جدا دارند: دریافتی (از او) و ارسالی (به او) */
    const DK = [['contract','contracts','قرارداد'],['statement','statements','صورت وضعیت'],
                ['letter','letters','نامهٔ دریافتی', r => ltrDirOf(r) === 'دریافتی', 'letter-in'],
                ['letter','letters','نامهٔ ارسالی', r => ltrDirOf(r) !== 'دریافتی', 'letter-out'],
                ['minute','minutes','صورتجلسه'],['design','designs','سند طراحی']];
    const docs = DK.map(([kd, key, lb, flt, tk]) => {
      const all = partyOf(key, kd).filter(flt || (() => true)).sort(byDate(kd));
      const last = all[0] || null;
      const al = all.filter(r => { try{ return !!admCardAlert(kd, r); }catch(e){ return false; } }).length;
      const no = !last ? '' : (kd === 'statement' ? pick(last,AD.sNo) : kd === 'contract' ? pick(last,AD.cNo)
                : kd === 'letter' ? pick(last,AD.lNo) : kd === 'design' ? pick(last,AD.dNo) : pick(last,AD.mIdx));
      return {kd, tk: tk || kd, lb, all, cnt: all.length, al, no, d0: last ? admSentDate(kd, last) : '',
              id: last ? String(pick(last,AD.id) || '') : ''};
    });
    /* کاشی هر نوع سند: با زدنش فهرست همان اسناد همین‌جا باز می‌شود (با دانلود)، نه رفتن به دفتر فنی */
    const docTiles = '<div class="rc-tw cf-dtw"><div class="cf-docs">' + docs.map(x =>
        '<' + (x.cnt ? 'button type="button" data-rctile="d-' + x.tk + '"' : 'span')
        + ' class="cfd k-' + x.kd + (x.cnt ? '' : ' zero') + '">'
        + '<span class="ict m cfd-ic">' + (CF_I[x.kd] || '') + '</span>'
        + '<span class="cfd-tx"><b>' + toFa(x.cnt) + '<u>' + x.lb + '</u></b>'
        + '<small>' + (x.cnt ? ((x.no ? 'آخرین ' + esc(toFa(x.no)) + ' · ' : '') + (x.d0 ? esc(faDate(x.d0)) : '')) : 'ثبت نشده') + '</small></span>'
        + (x.al ? '<em class="cfd-al" title="نیازمند پیگیری">' + toFa(x.al) + '</em>' : '')
        + '</' + (x.cnt ? 'button' : 'span') + '>').join('') + '</div>'
      + docs.filter(x => x.cnt).map(x => {
          const rows = x.all.slice().sort((p1, p2) => { const a1 = faToDate(admSentDate(x.kd, p1)), b1 = faToDate(admSentDate(x.kd, p2)); return (b1 ? +b1 : 0) - (a1 ? +a1 : 0); });
          return '<div class="rc-pane cfd-pane" data-rcp="d-' + x.tk + '" hidden>' + rows.map(r => {
              const id = String(pick(r,AD.id) || ''), d = admSentDate(x.kd, r);
              let t = ''; try{ t = arTitleOf(x.kd, r); }catch(e){ t = x.lb; }
              /* کل سطر می‌برد به همان سند (با همان کارت کامل دفتر فنی)؛ دکمهٔ دانلود جدا عمل می‌کند */
              return '<div class="cfdl-r"' + (id ? ' role="button" tabindex="0" data-goto-kind="' + x.kd + '" data-goto-id="' + esc(id) + '" title="باز کردن در دفتر فنی"' : '') + '>'
                + '<span class="cfdl-ic k-' + x.kd + '">' + (CF_I[x.kd] || '') + '</span>'
                + '<span class="cfdl-t"><b>' + esc(t) + '</b><small>' + esc(d ? toFa(faDate(d)) : '') + '</small></span>'
                + '<span class="cfdl-dls">' + admDlBtnHtml(x.kd, r, 'cfdl-dl') + '</span>'
                + (id ? '<span class="cfdl-go" aria-hidden="true">‹</span>' : '')
                + '</div>';
            }).join('') + '</div>';
        }).join('') + '</div>';
    const feedRows = [];
    docs.forEach(x => x.all.forEach(r => feedRows.push({kd: x.kd, tk: x.tk, r, d: admSentDate(x.kd, r)})));
    feedRows.sort((a, b) => { const x = faToDate(a.d), y = faToDate(b.d); return (y ? y.getTime() : 0) - (x ? x.getTime() : 0); });
    /* الحاقیه‌ها زیر قرارداد خودشان (تازه‌ترین اول)؛ ترتیب گروه = تازه‌ترین سند گروه */
    { const aN = r => window.ctAddNo ? window.ctAddNo(r) : 0, kN = r => window.ctNoKey ? window.ctNoKey(r) : '';
      const mains = new Map(); feedRows.forEach(f => { if(f.kd === 'contract' && !aN(f.r) && kN(f.r)) mains.set(kN(f.r), f); });
      const subs = new Map(), out = [];
      feedRows.forEach(f => { if(f.kd === 'contract' && aN(f.r) && mains.has(kN(f.r))){ const k = kN(f.r); if(!subs.has(k)) subs.set(k, []); subs.get(k).push(f); } });
      const done = new Set();
      feedRows.forEach(f => { if(f.kd !== 'contract'){ out.push(f); return; }
        const k = kN(f.r), isSub = aN(f.r) && mains.has(k);
        if(!isSub && !(k && mains.get(k) === f)){ out.push(f); return; }
        if(done.has(k)) return; done.add(k);
        const m = mains.get(k); out.push(m);
        (subs.get(k) || []).sort((a, b) => aN(b.r) - aN(a.r)).forEach(s => { s.sub = true; out.push(s); }); });
      feedRows.length = 0; out.forEach(f => feedRows.push(f)); }
    const stateOf = (kd, r) => {
      if(kd === 'statement' && isPaid(r)) return ['تسویه شده', 'ok'];
      if(kd === 'statement' || kd === 'contract'){
        const v = String(effectiveReview(r) || '');
        return [v || notifyLabel(admNotify(kd, r)) || '—', /^رد/.test(v) ? 'bad' : (v === 'تایید شده' ? 'ok' : '')];
      }
      if(kd === 'minute' && mnDone(r)) return [mnIsRecord(r) ? 'ثبت شد' : 'انجام شده', 'ok'];
      if(kd === 'design'){ const v = String(pick(r,AD.dStatus) || ''); return [v || '—', /تأیید|اجرا/.test(v) ? 'ok' : (/رد|اصلاح/.test(v) ? 'bad' : '')]; }
      return [notifyLabel(admNotify(kd, r)) || '—', ''];
    };
    /* عنوان دوسطری — موضوع سند درشت، شماره در نشان جدا، تاریخ؛ الحاقیه: «الحاقیهٔ N» */
    const ttlOf = (kd, r) => { try{
        if(kd === 'contract'){ const an = window.ctAddNo ? window.ctAddNo(r) : 0, no = String(pick(r, AD.cNo) || '').trim(), t = String(pick(r, AD.cTitle) || '').trim();
          return {t: an ? 'الحاقیهٔ ' + toFa(an) : (t || 'قرارداد'), no, an}; }
        const full = String(arTitleOf(kd, r) || ''), lab = KIND_LABEL[kd] || '', no = String(pick(r, AD[ADM_NO_KEYS[kd]] || []) || '').trim();
        let t = full; if(lab && t.indexOf(lab) === 0) t = t.slice(lab.length).trim(); if(no){ t = t.replace(no, '').replace(toFa(no), ''); } t = t.replace(/^[\s—\-–·:]+|[\s—\-–·:]+$/g, '');
        return {t: t || full || lab, no, an: 0};
      }catch(e){ return {t: arTitleOf(kd, r), no: '', an: 0}; } };
    let vis = 0;
    const H = feedRows.map(({kd, tk, r, d, sub}, fi) => {
        const [stx, scl] = stateOf(kd, r);
        let al = false; try{ al = !!admCardAlert(kd, r); }catch(e){}
        const ago = d ? daysSince(d) : null, T = ttlOf(kd, r);
        if(!sub) vis++;
        return '<button type="button" class="cff k-' + kd + (tk && tk !== kd ? ' k-' + tk : '') + (sub ? ' cff-sub' : '') + (vis > 6 ? ' cff-x' : '') + '" data-goto-kind="' + kd + '" data-goto-id="' + esc(String(pick(r,AD.id) || '')) + '" title="' + esc(arTitleOf(kd, r)) + '">'
          + '<span class="cff-ic">' + (sub ? '<i class="cff-an">' + toFa(T.an) + '</i>' : (CF_I[kd] || '')) + '</span>'
          + '<span class="cff-tx"><b>' + esc(T.t) + '</b>'
          +   '<small>' + (T.no && !sub ? '<em class="cff-no" dir="ltr">' + esc(toFa(T.no)) + '</em>' : '') + (d ? esc(faDate(d)) : 'بدون تاریخ') + (ago != null ? ' · ' + faDur(ago) + ' پیش' : '') + '</small></span>'
          + '<span class="cff-st' + (scl ? ' ' + scl : '') + '">' + esc(stx) + '</span>'
          + admDlBtnHtml(kd, r, 'cff-dl')
          + (al ? '<i class="cff-al" title="نیازمند پیگیری"></i>' : '')
          + '</button>';
      });
    /* قرارداد و الحاقیه‌هایش در یک جعبه (یک خانهٔ شبکه) */
    let fh = '';
    for(let i = 0; i < H.length; i++){
      if(feedRows[i + 1] && feedRows[i + 1].sub && !feedRows[i].sub){
        let j = i + 1, g = H[i]; while(feedRows[j] && feedRows[j].sub){ g += H[j]; j++; }
        fh += '<div class="cff-grp k-contract' + (/\bcff-x\b/.test(H[i].slice(0, 200)) ? ' cff-x' : '') + '"><span class="cff-gh">' + toFa(j - i - 1) + ' الحاقیه</span>' + g + '</div>'; i = j - 1;
      } else fh += H[i]; }
    const feed = feedRows.length ? '<div class="cf-feed">' + fh
      + (vis > 6 ? '<button type="button" class="cff-more" data-cffall="1">نمایش ' + toFa(feedRows.filter(f => !f.sub).length - 6) + ' سند دیگر</button>' : '')
      + '</div>' : '';
    return {docs, docTiles, feedRows, feed};
  }
  /* صفحهٔ مشاور و کارفرما با همان طراحی کارت پیمانکار: کپسول‌های بالا، زبانه‌های «خلاصه» و
     «اسناد»، کاشی‌های پروندهٔ اسناد با فهرست بازشو و «آخرین اسناد». */
