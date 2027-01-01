  /* ====== ساخت و ادارهٔ گروه ======
     نام، نشان و اعضا در یک صفحه. اعضا را می‌شود یکجا برداشت: یک تیم، یک شرکت یا یک سمت؛ گروهی با همان آدم‌ها تکرار نمی‌شود.
     تغییر اعضا بعد از ساخت، در ستون مشخصات گفت‌وگو هم هست (panel.js) و هر تغییر در خود گفت‌وگو نوشته می‌شود. */
  async function grpOpen(gid, pre){
    if(!(await chatSrvCheck())){ showDialog('warn', 'گروه هنوز فعال نیست', 'برای امنیت پیام‌های گروه، فایل chat_secure.sql یک بار در پایگاه‌داده اجرا شود. تا آن موقع ساخت گروه بسته است.'); return; }
    const g = gid ? chatGroups.get(gid) : null, me = activeUserName(); if(g && !grpCanEdit(g)) return;
    if(!g && !can('chat.group')){ showDialog('warn', 'اجازهٔ ساخت گروه ندارید', 'این اجازه در بخش دسترسی‌ها قابل تنظیم است.'); return; }
    chtPickX(); const own = g ? g.by : me, K = nameKey, F = {n: g ? g.n : '', d: g ? g.d : '', ic: g ? g.ic : '', h: g ? g.h : '', p: g ? g.p : '', up: 0, q: '', busy: false}, sel = new Map(); (g ? g.m : [me]).concat(pre || []).forEach(n => { if(n) sel.set(K(n), n); });
    const P = chtPeople().slice(); (g ? g.m : []).forEach(n => { if(K(n) !== K(own) && !P.some(x => K(x) === K(n))) P.push(n); });
    const of = n => hmtSf(() => window.ogTeamsOf(n) || [], []).concat([hmtSf(() => window.extPartyOf(n) || '', ''), roleOf(n) || '']), Q = grpQuick(P, n => Array.from(new Set(of(n))), 8);
    const m = fxModal('grpM', g ? 'ویرایش گروه' : 'گروه تازه', 'فقط اعضا پیام‌های گروه را می‌بینند', '<div class="gpf"></div>', true), B = m.querySelector('.gpf'), same = () => { const L = Array.from(sel.values()); return Array.from(chatGroups.values()).find(x => (!g || x.id !== g.id) && grpMine(x) && grpSame(x.m, L, K)); };
    const row = n => { const on = sel.has(K(n)), lk = K(n) === K(own), pr = presOf(n); return '<button type="button" class="cht-li' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-gp="' + esc(n) + '"' + (lk ? ' disabled' : '') + '>' + chtAva(n) + '<span class="cht-tx"><span><b>' + esc(n) + '</b></span><span><small>' + esc([lk ? 'مدیر گروه' : '', roleOf(n), hmtSf(() => window.extPartyOf(n) || '', ''), pr && pr.on ? 'آنلاین' : ''].filter(Boolean).join('، ')) + '</small></span></span><i class="ck">' + (on ? icon('check') : '') + '</i></button>'; };
    const paint = () => {
      const f = grpFace({n: F.n, ic: F.ic, h: F.h}), q = normName(F.q), L = P.filter(n => !q || normName(n + ' ' + of(n).join(' ')).includes(q)).sort((a, b) => (q ? 0 : sel.has(K(b)) - sel.has(K(a))) || 0), S = Array.from(sel.values()).filter(n => K(n) !== K(own)), dup = S.length && same();
      uiPaint(B, '<div class="gpf-a"><div class="gpf-i"><div class="gpf-p"><button type="button" data-gpic="1" aria-label="' + (F.p ? 'عوض کردن عکس گروه' : 'عکس گروه') + '"' + (F.up ? ' disabled style="--p:' + Math.round(F.up * 100) + '" class="up"' : '') + '>' + grpAva({n: F.n, ic: f[0], h: f[1], p: F.p}, 'xl') + '<i>' + icon('camera') + '</i></button><span>' + (F.up ? 'در حال فرستادن…' : F.p ? '<button type="button" data-gpic="1">عوض کردن</button><button type="button" class="dl" data-gpicx="1">برداشتن عکس</button>' : '<button type="button" data-gpic="1">گذاشتن عکس</button>') + '</span></div><div><label><span>نام گروه</span><input type="text" id="gpN" maxlength="60" autocomplete="off" placeholder="مثلاً تأسیسات طبقهٔ ۳" value="' + esc(F.n) + '"></label><label><span>توضیح کوتاه</span><input type="text" id="gpD" maxlength="90" autocomplete="off" placeholder="موضوع گروه، اگر لازم است" value="' + esc(F.d) + '"></label></div></div>'
        + (F.p ? '</div>' : '<h6>نشان، اگر عکس نمی‌گذارید</h6><div class="gpf-ic">' + GRP_ICONS.map(x => '<button type="button" class="' + (x === f[0] ? 'on' : '') + '" data-gic="' + x + '" aria-label="نشان ' + x + '" aria-pressed="' + (x === f[0]) + '">' + icon(x) + '</button>').join('') + '</div><h6>رنگ</h6><div class="gpf-h">' + GRP_HUES.map((x, i) => '<button type="button" class="' + (x === f[1] ? 'on' : '') + '" data-gh="' + x + '" style="--c:var(--hs-' + x + ')" aria-label="رنگ ' + toFa(i + 1) + '" aria-pressed="' + (x === f[1]) + '"></button>').join('') + '</div></div>')
        + '<div class="gpf-b"><h6>اعضا<small>' + toFa(sel.size) + ' نفر</small></h6>' + (S.length ? '<div class="gpf-s">' + S.map(n => '<span data-gs="' + esc(n) + '">' + chtAva(n, 'xs') + esc(cmShortName(n)) + '<button type="button" data-gp="' + esc(n) + '" aria-label="برداشتن ' + esc(n) + '">' + icon('x') + '</button></span>').join('') + '</div>' : '')
        + (Q.length ? '<div class="gpf-q">' + Q.map((x, i) => { const all = x.L.every(n => sel.has(K(n))); return '<button type="button" class="' + (all ? 'on' : '') + '" data-gq="' + i + '" aria-pressed="' + all + '">' + esc(x.t) + '<i>' + toFa(x.L.length) + '</i></button>'; }).join('') + '</div>' : '')
        + '<label class="cht-q">' + icon('magnifying-glass') + '<input type="search" id="gpQ" placeholder="نام، سمت یا شرکت" autocomplete="off"></label><div class="ls">' + (L.map(row).join('') || '<p class="cht-no">کسی با این نام نیست.</p>') + '</div></div>'
        + '<div class="gpf-f">' + (dup ? '<p>گروه «' + esc(dup.n) + '» همین اعضا را دارد. <button type="button" data-ggo="' + esc(dup.id) + '">باز کردن آن</button></p>' : '<span></span>') + '<button type="button" class="bt p" data-gok="1"' + (F.busy || F.up ? ' disabled' : '') + '>' + (F.busy ? 'در حال ثبت…' : g ? 'ذخیره' : 'ساختن گروه') + '</button></div>');
    };
    paint(); if(matchMedia('(hover:hover)').matches) setTimeout(() => { const i = chtEl('gpN'); if(i) i.focus(); }, 80);
    const tog = n => { if(K(n) === K(own)) return; if(sel.has(K(n))) sel.delete(K(n)); else sel.set(K(n), n); };
    B.addEventListener('input', e => { const i = e.target; if(i.id === 'gpN'){ F.n = i.value; paint(); } else if(i.id === 'gpD') F.d = i.value; else if(i.id === 'gpQ'){ F.q = i.value.trim(); paint(); } });
    B.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.id === 'gpQ'){ e.preventDefault(); const x = B.querySelector('.ls [data-gp]:not([disabled])'); if(x && F.q){ tog(x.dataset.gp); e.target.value = F.q = ''; paint(); } } });
    /* عکس: برش مربع، بعد بارگذاری؛ با زدن «ذخیره» روی گروه می‌نشیند */
    const pic = async () => {
      const fl = await fxPick('image/*'); if(!fl) return; let d = ''; try{ d = await imgCrop(fl, 1, 512, 'عکس گروه'); }catch(er){ showDialog('err', 'عکس باز نشد', imgErrText(er)); return; } if(!d) return; F.up = .02; paint();
      try{ const b = await (await fetch(d)).blob(), x = new File([b], 'group-' + Date.now().toString(36) + (/webp/.test(b.type) ? '.webp' : '.jpg'), {type: b.type}); F.p = await upEnqueue(() => upTry(x, p => { F.up = Math.max(.02, p); const u = B.querySelector('.gpf-p .up'); if(u) u.style.setProperty('--p', Math.round(p * 100)); }, 'chat')); }
      catch(er){ showDialog('err', 'عکس فرستاده نشد', friendlyErr(er)); } F.up = 0; paint();
    };
    B.addEventListener('click', async e => {
      const q = s => e.target.closest(s); let b; if(q('[data-gpicx]')){ F.p = ''; paint(); return; } if(q('[data-gpic]')){ pic(); return; }
      if((b = q('[data-gic]'))){ F.ic = b.dataset.gic; paint(); return; } if((b = q('[data-gh]'))){ F.h = b.dataset.gh; paint(); return; } if((b = q('[data-gp]'))){ tog(b.dataset.gp); paint(); return; }
      if((b = q('[data-gq]'))){ const L = Q[+b.dataset.gq].L, all = L.every(n => sel.has(K(n))); L.forEach(n => { if(all === sel.has(K(n))) tog(n); }); paint(); return; }
      if((b = q('[data-ggo]'))){ const id = b.dataset.ggo; m.remove(); openMessages(GRP_P + id); return; }
      if(!q('[data-gok]') || F.busy) return; const n = F.n.trim(); if(!n){ needField(chtEl('gpN'), 'نام گروه را بنویسید'); return; } if(sel.size < 2){ needField(chtEl('gpQ'), 'دست‌کم یک نفر دیگر را انتخاب کنید'); return; }
      F.busy = true; paint(); const f = grpFace({n, ic: F.ic, h: F.h});
      try{ const x = await grpPut(g || {id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), by: me, at: new Date().toISOString(), m: [me]}, {n, d: F.d.trim(), ic: f[0], h: f[1], p: F.p, m: Array.from(sel.values())}); m.remove(); shrToast(g ? 'گروه به‌روز شد' : 'گروه ساخته شد'); await openMessages(GRP_P + x.id); }
      catch(err){ F.busy = false; paint(); showDialog('err', 'انجام نشد', friendlyErr(err)); }
    });
  }
  window.grpOpen = grpOpen;
  /* کارهای گروه از ستون مشخصات */
  async function grpDo(f, t){ try{ await f(); if(t) shrToast(t); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } cmConvs(1); chtPaint(); }
  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b;
    if(q('[data-grpnew]')){ grpOpen(''); return; } if((b = q('[data-grpinfo]')) || (b = q('[data-grpadd]'))){ grpOpen(b.dataset.grpinfo || b.dataset.grpadd); return; }
    if(q('[data-chtgrpof]')){ grpOpen('', chtWho(CHT.to)); return; }
    if((b = q('[data-grpmem]'))){ const [id, n] = b.dataset.grpmem.split('|'), v = esc(id + '|' + n), at = b; setTimeout(() => chtPop(at, chtMi('data-chtgo="' + esc(n) + '"', 'chat-circle', 'گفت‌وگوی خصوصی') + chtMi('data-grpown="' + v + '"', 'key', 'سپردن ادارهٔ گروه') + chtMi('data-grpout="' + v + '"', 'x', 'برداشتن از گروه', 'dl'), 'mu'), 0); return; }
    if((b = q('[data-grpown], [data-grpout]'))){
      const out = b.dataset.grpout != null, [id, n] = (out ? b.dataset.grpout : b.dataset.grpown).split('|'), g = chatGroups.get(id); if(!g || !await askConfirm(out ? 'برداشتن از گروه' : 'سپردن ادارهٔ گروه', out ? n + ' دیگر پیام‌های «' + g.n + '» را نمی‌بیند.' : n + ' از این به بعد اعضا و نام «' + g.n + '» را اداره می‌کند.', out ? 'بردار' : 'بسپار')) return;
      grpDo(() => grpPut(g, out ? {m: g.m.filter(x => nameKey(x) !== nameKey(n))} : {by: n}), out ? 'از گروه برداشته شد' : 'ادارهٔ گروه سپرده شد'); return; }
    if((b = q('[data-grpleave]'))){ const g = chatGroups.get(b.dataset.grpleave); if(!g) return;
      if(nameKey(g.by) === nameKey(activeUserName()) && g.m.length > 1){ showDialog('warn', 'اول گروه را به کسی بسپارید', 'شما مدیر این گروه هستید. در فهرست اعضا، سه نقطهٔ کنار یک نفر و بعد «سپردن ادارهٔ گروه» را بزنید؛ بعد می‌توانید خارج شوید.'); return; }
      if(!await askConfirm('خروج از گروه', 'از «' + g.n + '» خارج می‌شوید و پیام‌هایش را دیگر نمی‌بینید.', 'خروج')) return;
      grpDo(async () => { await supaFetch('rpc/pm_chat_group_leave', {method: 'POST', body: {p_gid: g.id}}); chatGroups.delete(g.id); CHT.to = ''; }, 'از گروه خارج شدید'); return; }
    if((b = q('[data-grpdel]'))){ const g = chatGroups.get(b.dataset.grpdel); if(!g || !await askConfirm('حذف گروه', '«' + g.n + '» برای همهٔ اعضا حذف می‌شود و دیگر پیامی در آن فرستاده نمی‌شود.', 'حذف گروه')) return; grpDo(async () => { await listsDel(GRP_K, {eq: g.raw}); chatGroups.delete(g.id); CHT.to = ''; }, 'گروه حذف شد'); }
  });
