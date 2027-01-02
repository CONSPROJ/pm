  /* ====== متن پیام و حباب ======
     cmPreview پیش‌نمایش یک‌خطی، cmBodyHtml بدنهٔ کامل (نقل‌قول، عکس، صدا، فایل، سند، متن). همین بدنه در نظرهای سند و کار هم کشیده می‌شود. */
  function cmPreview(msg){
    const P = chtParse(msg); if(P.ev) return '';
    const s = P.s.replace(/^⟦ref:[a-z]+:[^:⟧]+:([^⟧]*)⟧$/gm, (m0, t) => t ? 'سند: ' + t : 'سند'), n = {img: 0, file: 0, voice: 0}, t = [];
    s.split('\n').forEach(l => { const a = chtUrl(l); if(a) n[chtAud(a) ? 'voice' : ATT_KIND(a.ext) === 'img' ? 'img' : 'file']++; else if(l.trim()) t.push(l.trim()); });
    const c = (k, one) => n[k] ? (n[k] > 1 ? toFa(n[k]) + ' ' : '') + one : '';
    return [t.join(' '), c('voice', 'پیام صوتی'), c('img', 'عکس'), c('file', 'فایل')].filter(Boolean).join('، ');
  }
  window.cmPreview = cmPreview;
  /* متن کوتاه یک ردیف؛ رویداد گروه جملهٔ خودش را دارد */
  const chtText = r => { const P = chtParse(chtMsg(r)); return P.ev ? chtEvText(P.ev, chtMine(r) ? 'شما' : cmShortName(pick(r,N.from)), cmShortName) : pick(r,N.kind) === COMMENT_KIND || pick(r,N.kind) === MSG_KIND ? cmPreview(chtMsg(r)) : ndParse(chtMsg(r)).text || chtMsg(r); };
  const CHT_DK = {task: ['list-checks', 'blue'], ib: ['tray', 'violet'], statement: ['money', 'gold'], contract: ['briefcase', 'violet'], letter: ['envelope-simple', 'blue'], design: ['blueprint', 'teal'], minute: ['clipboard-list', 'clay']};
  const chtDk = k => CHT_DK[k] || ['file-text', 'slate'];
  const chtTile = (ic, h, cls) => '<span class="cht-av g ' + (cls || '') + '" style="--c:var(--hm-' + h + ');--cf:var(--hs-' + h + ')">' + icon(ic) + '</span>';
  /* @نام در متن پررنگ می‌شود (نام خودم با زمینه) */
  function cmAtHl(h){
    if(h.indexOf('@') === -1) return h;
    let L = []; try{ L = listNames().slice().sort((a, b) => b.length - a.length); }catch(e){}
    const keep = [], mk = chatKey(activeUserName());
    L.forEach(n => { const k = '@' + esc(n); if(h.indexOf(k) === -1) return; h = h.split(k).join('\u0001' + keep.length + '\u0002'); keep.push('<b class="cht-at' + (chatKey(n) === mk ? ' me' : '') + '">' + k + '</b>'); });
    return keep.length ? h.replace(/\u0001(\d+)\u0002/g, (m0, i) => keep[+i]) : h;
  }
  /* نشانی وب داخل متن پیوند می‌شود */
  const chtLinks = h => h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, a, u) => a + '<a href="' + u + '" target="_blank" rel="noopener noreferrer" dir="ltr">' + (u.length > 46 ? u.slice(0, 44) + '…' : u) + '</a>');
  const chtDoc = x => { const d = chtDk(x.k), st = cmDocSt(x.k, x.id), t = umLive(x.k, x.id) || x.t || UM_KL(x.k); return '<button type="button" class="cht-d" data-umgo="' + esc(x.k + '|' + x.id) + '" title="باز کردن ' + esc(t) + '">' + chtTile(d[0], d[1], 'q') + '<span><b>' + esc(toFa(t)) + '</b><small>' + esc([UM_KL(x.k), st].filter(Boolean).join('، ')) + '</small></span>' + icon('caret-left') + '</button>'; };
  /* موج هر صدا از نام فایلش ساخته می‌شود؛ جای پخش با رنگ جلو می‌رود و با زدن روی موج جابه‌جا می‌شود */
  const chtWave = s => { let h = 9; for(const c of String(s)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return Array.from({length: 30}, (x, i) => { h = (h * 1103515245 + 12345) >>> 0; return '<i style="height:' + (22 + (h >> 16) % 70 * (i < 2 || i > 27 ? .4 : 1) | 0) + '%"></i>'; }).join(''); };
  const chtClock = s => toFa(Math.floor(s / 60)) + ':' + toFa(String(Math.floor(s % 60)).padStart(2, '0'));
  const chtVoice = a => { const s = +(String(a.name || '').match(/-(\d+)s\./) || [])[1]; return '<div class="cht-v" data-vfull="' + esc(a.full || '') + '" data-vkey="' + esc(a.key || '') + '" data-vslot="' + (a.slot || 1) + '" data-vname="' + esc(a.name || '') + '"' + (s ? ' data-vsec="' + s + '"' : '') + '><button type="button" class="cht-vp" aria-label="پخش پیام صوتی">' + icon('play') + '</button><span class="cht-vw" role="slider" aria-label="جای پخش">' + chtWave(a.key || a.full || a.name) + '</span><span class="cht-vt">' + (s ? chtClock(s) : 'صدا') + '</span><button type="button" class="cht-vx" title="سرعت پخش" aria-label="سرعت پخش"><bdi dir="ltr">1×</bdi></button></div>'; };
  const chtTh1 = a => attThumb(a) || '<img class="att-th" src="' + esc(a.url) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="">';
  const chtImgs = (L, t) => { const n = Math.min(L.length, 4); return '<div class="cht-g n' + n + '" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="' + (t || 'عکس‌های پیام') + '">' + L.slice(0, 4).map((a, i) => '<button type="button" data-fv="' + i + '" title="' + esc(a.name) + '">' + chtTh1(a) + (i === 3 && L.length > 4 ? '<em><bdi dir="ltr">+' + toFa(L.length - 4) + '</bdi></em>' : '') + '</button>').join('') + '</div>'; };
  const chtFileIc = a => ({pdf: 'ft-pdf', xls: 'ft-xls', doc: 'ft-doc', cad: 'blueprint', zip: 'folder', vid: 'video-camera'})[ATT_KIND(a.ext)] || 'file';
  /* نقشه در گفتگو با عکس خودش می‌آید؛ روی گوشی فقط اگر عکس کوچکش هنگام بارگذاری ساخته شده باشد */
  const chtPlan = a => cadIs(a) && !!(attThumb(a) || !fvPdfTouch());
  const chtFileRows = L => '<div class="cht-fs" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="فایل‌های پیام">' + L.map((a, i) => '<button type="button" class="cht-d f' + (chtPlan(a) ? ' pl' : '') + '" data-fv="' + i + '" title="نمایش ' + esc(a.name) + '">' + (chtPlan(a) ? fvThHtml(a) : '') + '<span class="cht-av g q" style="--c:var(--hm-slate);--cf:var(--hs-slate)">' + icon(chtFileIc(a)) + '</span><span><b dir="auto">' + esc(a.name) + '</b><small>' + esc([String(a.ext || 'فایل').toUpperCase(), a.info, a.note].filter(Boolean).join('، ')) + '</small></span>' + icon('eye') + '</button>').join('') + '</div>';
  function cmBodyHtml(msg){
    const P = chtParse(msg), sp = umSplit(P.s), img = [], voice = [], file = [], txt = [];
    sp.text.split('\n').forEach(l => { const a = chtUrl(l); if(!a) txt.push(l); else (chtAud(a) ? voice : ATT_KIND(a.ext) === 'img' ? img : file).push(a); });
    const t = txt.join('\n').trim(), emo = t && !img.length && !file.length && !sp.refs.length && /^(\p{Extended_Pictographic}|\u200d|\ufe0f|\s){1,8}$/u.test(t);
    return (P.fw ? '<span class="cht-fw">' + icon('arrow-bend-up-left') + 'از پیام ' + esc(cmShortName(P.fw)) + '</span>' : '')
      + (P.re ? '<button type="button" class="cht-re" data-chtjump="' + esc(P.re.id) + '"><b>' + esc(P.re.f) + '</b><span>' + esc(toFa(P.re.t)) + '</span></button>' : '')
      + (img.length ? chtImgs(img) : '') + voice.map(chtVoice).join('') + (file.length ? chtFileRows(file) : '') + sp.refs.map(chtDoc).join('')
      + (t ? '<div class="cht-t' + (emo ? ' emo' : '') + '" dir="auto">' + chtLinks(cmAtHl(esc(t))) + '</div>' : '');
  }
  const chtPh = m => /^(https?:\/\/|s3b?:)/m.test(m) || /^⟦ref:/m.test(m);
  /* واکنش‌های گذاشته‌شده، زیر حباب؛ واکنش تازه در منوی پیام است */
  function chtRx(id){
    const rc = reactCache.get(String(id)); if(!rc) return ''; const mk = nameKey(activeUserName());
    const L = [['like', rc.like, '👍'], ['dislike', rc.dislike, '👎']].concat(Array.from(rc.emo.entries()).map(([e, m]) => ['e:' + e, m, e])).filter(x => x[1].size);
    return L.length ? '<span class="cht-rx">' + L.map(([k, m, e]) => '<button type="button" class="' + (Array.from(m.keys()).some(n => nameKey(n) === mk) ? 'on' : '') + '" data-cm-react="' + esc(k) + '" data-cid="' + esc(id) + '" title="' + esc(Array.from(m.keys()).map(cmShortName).join('، ')) + '">' + esc(e) + '<i>' + toFa(m.size) + '</i></button>').join('') + '</span>' : '';
  }
  const chtMore = id => '<button type="button" class="cht-mb" data-chtmu="' + esc(id) + '" title="پاسخ، کار، یادآوری…" aria-label="کارهای این پیام" aria-haspopup="menu">' + icon('dots-three') + '</button>';
  /* بی‌عکس: دو حرف درشت روی رنگی که همیشه مال همان آدم است؛ آدمک‌های هم‌شکل در فهرست از هم شناخته نمی‌شدند */
  const chtAva = (n, cls) => { const h = avatarOf(n) ? '' : grpHue(cmShortName(n)); return '<span class="cht-av ' + (cls || '') + (h ? ' i' : '') + ((presOf(n) || {}).on ? ' o' : '') + '" data-noava="1"' + (h ? ' style="--c:var(--hm-' + h + ');--cf:var(--hs-' + h + ')"' : '') + '>' + (h ? '<b data-person="' + esc(n) + '">' + esc(initialsOf(n)) + '</b>' : avatarHtml(n, '', true)) + '</span>'; };
  const CHT_CK = '<i class="ck">' + icon('check') + '</i>', chtSlc = id => CHT.sel && CHT.sel.has(String(id)) ? ' sl' : '';
  /* یک پیام در گفت‌وگوی افراد و گروه‌ها. o: {c پشت سر پیام قبلی همان نفر، l آخرین از آن‌ها، room} */
  function chtRow(r, o){
    const id = pick(r,N.id) || '', m = chtMsg(r), P = chtParse(m); if(P.ev) return '<div class="cht-e" data-mid="' + esc(id) + '"><span>' + esc(chtText(r)) + '</span></div>';
    const mine = chtMine(r), from = pick(r,N.from) || '', rm = cmRemOf(id), ed = msgLogOf(r).length, b = cmBodyHtml(m);
    return '<div class="cht-r' + (mine ? ' me' : '') + (o.c ? ' c' : '') + (o.l ? ' l' : '') + (cmAtMe(r) ? ' at' : '') + (b.includes('class="cht-g') ? ' im' : '') + chtSlc(id) + '" data-mid="' + esc(id) + '">' + (CHT.sel ? CHT_CK : '')
      + (mine ? '' : o.l ? chtAva(from, 's') : '<span class="cht-sp"></span>')
      + '<div class="cht-w"><div class="cht-b' + (chtPh(m) ? ' ph' : '') + '">' + (o.room && !mine && !o.c ? '<b class="cht-nm">' + esc(cmShortName(from)) + '</b>' : '')
      + b
      + '<span class="cht-mt">' + (rm ? '<i title="یادآوری: ' + esc(cmRemWhen(rm.at)) + '">' + icon('alarm') + '</i>' : '') + (ed ? '<button type="button" data-chthist="' + esc(id) + '" title="دیدن متن‌های قبلی">ویرایش‌شده</button>' : '') + '<time title="' + esc(stampFa(pick(r,N.time)) || '') + '">' + esc(clockOf(pick(r,N.time)) || '') + '</time>'
      + (mine ? chtTick1(r, CHT.to) : '') + '</span></div>' + chtRx(id) + '</div>' + chtMore(id) + '</div>';
  }
  /* یک نظر در گفت‌وگوی سند یا کار: کارت پهن با نام و سمت بالای متن */
  function chtTh(r, o){
    const id = pick(r,N.id) || '', from = pick(r,N.from) || '', nd = pick(r,N.kind) !== COMMENT_KIND, p = nd ? {} : cmParts(r), q = p.parent && cmRowById(p.parent), m = nd ? ndParse(chtMsg(r)).text || chtMsg(r) : chtMsg(r);
    return '<div class="cht-n' + (chtMine(r) ? ' me' : '') + (o.c ? ' c' : '') + (!nd && cmAtMe(r) ? ' at' : '') + (nd ? '' : chtSlc(id)) + '" data-mid="' + esc(id) + '">' + (CHT.sel && !nd ? CHT_CK : '') + (o.c ? '<span class="cht-sp"></span>' : chtAva(from, 's'))
      + '<div class="cht-w">' + (o.c ? '' : '<h5><b>' + esc(chtMine(r) ? 'شما' : cmShortName(from)) + '</b><small>' + esc(chtMine(r) ? '' : roleOf(from) || '') + '</small><time title="' + esc(stampFa(pick(r,N.time)) || '') + '">' + esc(clockOf(pick(r,N.time)) || '') + '</time>' + (chtMine(r) && !nd ? chtTick1(r, CHT.to) : '') + '</h5>')
      + (q ? '<button type="button" class="cht-re" data-chtjump="' + esc(p.parent) + '"><b>' + esc(cmShortName(pick(q,N.from))) + '</b><span>' + esc(toFa(chtText(q).slice(0, 110))) + '</span></button>' : '')
      + (nd ? '<span class="cht-fw">' + icon('bell') + 'پیگیری از ' + esc(cmShortName(pick(r,N.to))) + '</span>' : '') + cmBodyHtml(m) + (p.edited ? '<span class="cht-ed">ویرایش‌شده</span>' : '') + chtRx(id) + '</div>' + (nd ? '' : chtMore(id)) + '</div>';
  }
  /* پیامی که در راه است (صف ارسال در composer.js) */
  const chtGhost = q => '<div class="cht-r me l q' + (q.st === 'err' ? ' er' : '') + '" data-mid="' + esc(q.k) + '"><div class="cht-w"><div class="cht-b' + (q.files.length || q.refs.length ? ' ph' : '') + '">'
    + (q.files.length ? '<div class="cht-up">' + q.files.map(f => '<span class="cht-uf"' + (f.th ? '' : ' data-nm="1"') + '>' + (f.th ? '<img src="' + esc(f.th) + '" alt="">' : icon(chtFileIc(f)) + '<b dir="auto">' + esc(f.name) + '</b>') + (f.url ? '' : '<u style="--p:' + Math.round((f.p || 0) * 100) + '"></u>') + '</span>').join('') + '</div>' : '') + cmBodyHtml([q.re ? chtReTok(q.re.id, q.re.f, q.re.t) : '', q.text, q.refs.map(umTok).join('\n')].filter(Boolean).join('\n'))
    + '<span class="cht-mt">' + (q.st === 'err' ? '<button type="button" data-chtagain="' + esc(q.k) + '">ارسال نشد، دوباره</button><button type="button" data-chtdrop="' + esc(q.k) + '">برداشتن</button>' : '<i class="cht-ga" title="در حال ارسال"></i>') + '</span></div></div></div>';

  /* به‌روزرسانی متن پیام. اگر ستون «تاریخچه ویرایش» (edit_log) در پایگاه
     داده نباشد سرور ۴۰۰ می‌دهد؛ آن‌وقت بدون تاریخچه دوباره فرستاده می‌شود. */
  async function msgUpdate(id, text, log){
    if(await sendAction({action: 'update', target: 'nudge', id, values: {'پیام': text, 'تاریخچه ویرایش': log}})) return true;
    lastServerError = ''; return sendAction({action: 'update', target: 'nudge', id, values: {'پیام': text}});
  }
