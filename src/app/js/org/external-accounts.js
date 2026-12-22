  /* ====== حساب‌های بیرونی ======
     هر کاربر بیرونی (کارفرما، مشاور، پیمانکار، مالک) به پروندهٔ خودش در نیروی انسانی وصل می‌شود:
     «حساب طرف» = «نام کاربر¦نام پرونده». روی سرور (external_accounts.sql) پیمانکارِ وصل‌شده فقط
     صورت وضعیت، قرارداد، نامه و سند طراحیِ همان طرف را می‌خواند. کاربران بیرونی چیزی را مستقیم
     ویرایش نمی‌کنند؛ «پیشنهاد اصلاح» می‌فرستند و مدیر پروژه می‌پذیرد یا رد می‌کند. */
  const EXT_KIND = 'حساب طرف', SUG_KIND = 'پیشنهاد اصلاح', CO_MGR_KIND = 'مدیر شرکت';
  /* coTeamT: نوع هر تیم (cons/emp/ctr/own) که هنگام وصل کردن از «نوع دسترسی» ثبت شده (بخش سوم مقدار «حساب طرف»: کاربر¦تیم¦نوع) */
  var extParty = new Map(), sugList = [], coMgr = new Set(), coTeamT = new Map();
  function extLoad(lists){
    extParty.clear(); sugList = []; coMgr.clear(); coTeamT.clear();
    (lists[CO_MGR_KIND] || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i > 0) coMgr.add(nameKey(v.slice(0, i))); });
    (lists[EXT_KIND] || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i <= 0) return; const r = v.slice(i + 1), j = r.indexOf('¦'), co = j > 0 ? r.slice(0, j) : r; extParty.set(nameKey(v.slice(0, i)), co); if(j > 0 && r.slice(j + 1)) coTeamT.set(co, r.slice(j + 1)); });
    (lists[SUG_KIND] || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i <= 0) return; try{ sugList.push(Object.assign({key: v.slice(0, i), raw: v}, JSON.parse(v.slice(i + 1)))); }catch(e){} });
    sugList.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  }
  window.extPartyOf = n => extParty.get(nameKey(n || '')) || '';
  window.extSaveParty = (u, p, t) => extSave(u, p, t);
  /* پیمانکاری که این کاربر نماینده‌اش است: از پروندهٔ پیمانکار («حساب کاربری نماینده») یا اتصال حساب بیرونی */
  function ctrOfRep(u){
    const k = nameKey(u || ''); if(!k) return '';
    let hit = ''; try{ ctrContacts.forEach((c, key) => { if(!hit && c && c.sv && c.sv.u && nameKey(c.sv.u) === k) hit = c.name || key; }); }catch(e){}
    if(!hit){ const p = extParty.get(k); if(p){ try{ const t = ctrTypeOf(p); if(!t || t === 'ctr') hit = p; }catch(e){ hit = p; } } }
    return hit ? (function(){ try{ return ctrCanon(hit); }catch(e){ return hit; } })() : '';
  }
  window.ctrOfRep = ctrOfRep;
  /* ====== دسترسی تیمی ======
     کاربری که در «حساب طرف» به یک تیم (طراح، مشاور، پیمانکار، کارفرما) وصل شده، فقط اطلاعات همان تیم را می‌بیند:
       • صورت وضعیت، قرارداد، نامه و سند طراحیِ همان تیم (فیلد طرف/طراح)
       • نقشه‌های «منتشرشده» (تأییدشده) همهٔ تیم‌ها برای هماهنگی
       • صورتجلسه و کاری که نام او یا تیمش در آن آمده
     ادمین و مدیر کل پروژه هرگز محدود نمی‌شوند. همین قاعده روی سرور هم هست (company_scope.sql). */
  const coNk = v => { try{ return normName(String(v || '')); }catch(e){ return String(v || '').trim(); } };
  function coScopeMe(){ let me = ''; try{ me = activeUserName(); }catch(e){} if(!me) return ''; try{ if(isRootUser() || isAdminName(me)) return ''; }catch(e){}
    return extParty.get(nameKey(me)) || ''; }
  window.coScopeMe = coScopeMe;
  /* تیم (شرکت/سازمان بیرونی) هر شخص: برای تقویم برنامهٔ زمان‌بندی */
  window.schTeamOf = n => { try{ return extParty.get(nameKey(n)) || ''; }catch(e){ return ''; } };
  /* ====== فضای تیم ======
     کاربر تیمی دو فضا دارد: «پروژه» (کار با تیم اصلی: نقشه، نامه، کارهایی که تیم اصلی به او سپرده و تأیید می‌کند)
     و «تیم ما» (مدیریت تیم خود تیم: ابلاغ کار، پیگیری، تأیید، اعلان). کارهای فضای تیم برچسب co_space دارند
     و روی سرور فقط اعضای همان تیم (و مدیر اصلی برای رفع اشکال) آن‌ها را می‌بینند (company_space.sql). */
  const SPACE_K = 'siteLogM.space';
  window.coSpaceCur = () => { const co = coScopeMe(); if(!co) return ''; let v = ''; try{ v = localStorage.getItem(SPACE_K) || ''; }catch(e){} return v === 'co' ? co : ''; };
  window.coSpaceSet = on => { try{ on ? localStorage.setItem(SPACE_K, 'co') : localStorage.removeItem(SPACE_K); }catch(e){} try{ clearBundle(); }catch(e){} location.reload(); };
  window.coIsMgr = n => coMgr.has(nameKey(n || activeUserName()));
  /* نوع یک تیم (طراح/مشاور، کارفرما، پیمانکار، مالک) برای همهٔ اعضایش */
  window.coTeamTypeSet = async (co, t) => { const A = window.listNamesAll ? window.listNamesAll() : []; const U = []; extParty.forEach((p, u) => { if(p === co) U.push(A.find(a => nameKey(a) === u) || u); });
    for(const u of U) await extSave(u, co, t); coTeamT.set(co, t); };
  /* گروه چارت برای عضو تیم بیرونی = نوع تیمش: جابه‌جایی به گروه دیگر نوع کل تیم را عوض می‌کند؛ «تیم مدیریت پیمان» یعنی برگشت به تیم اصلی.
     خروجی: 'skip' (وصل نیست) · 'ok' · 'cancel' */
  window.coSideApply = async (n, side) => { const co = extParty.get(nameKey(n || '')) || ''; if(!co) return 'skip';
    const cur = coTypeOf(co); if(!side || side === cur) return 'ok';
    const T = {cons: 'طراح و مشاور', emp: 'کارفرما', ctr: 'پیمانکار', own: 'مالک'};
    if(side === 'pm'){ if(!(await askConfirm('برگشت به تیم اصلی', n + ' از تیم «' + co + '» جدا و عضو تیم مدیریت پروژه می‌شود؛ دسترسی‌اش دوباره از روی سمتش می‌آید.', 'جدا کن'))) return 'cancel'; await extSave(n, ''); return 'ok'; }
    if(!T[side]) return 'skip';
    const cnt = Array.from(extParty.values()).filter(p => p === co).length;
    if(!(await askConfirm('نوع تیم', 'نوع تیم «' + co + '» «' + T[side] + '» شود؟' + (cnt > 1 ? ' (برای هر ' + toFa(cnt) + ' عضوش)' : '') + ' دسترسی اعضا از قواعد همین نوع می‌آید.', 'تغییر نوع'))) return 'cancel';
    await window.coTeamTypeSet(co, side); try{ shrToast('تیم «' + co + '»: ' + T[side]); }catch(e){} return 'ok'; };
  window.coMgrSet = async (u, on) => { await recDel(CO_MGR_KIND, String(u)).catch(() => {});
    if(on) await kxListAdd(CO_MGR_KIND, u + '¦' + (extParty.get(nameKey(u)) || '')); on ? coMgr.add(nameKey(u)) : coMgr.delete(nameKey(u)); };
  /* اجازه‌ها در فضای تیم: سرپرست تیم مثل مدیر روی تیم خودش؛ عضو فقط کارهای خودش */
  const CO_SP_MGR = /^(tab\.tasks|task\.(add|edit|general|approve)|deck\.(all|manager)|alert\.all|remind\.use|write\.editOwn|leave\.approve|org\.team|mgr\.critical)$/;
  const CO_SP_MEM = /^(tab\.tasks|task\.add|remind\.use|write\.editOwn)$/;
  /* کار خام سرور در فضای فعلی است؟ (پروژه: بی‌برچسب؛ تیم: برچسب همان تیم). برای همه، حتی ادمین: کارهای تیم‌ها در فضای پروژه نمی‌آید */
  /* ستون co_space روی سرور هست؟ (company_space.sql) */
  window.__coSpaceCol = false;
  setTimeout(async () => { window.__coSpaceCol = await colProbe('tasks?select=co_space&limit=1', supaFetchRaw); }, 2500);
  window.coTaskSpaceOk = x => !x || (String(x.co_space || '')) === (window.coSpaceCur() || '');
  /* داخل تیم: تنظیم ادمین برای هر نوع تیم (coSpMgr.نوع / coSpMem.نوع)، وگرنه پیش‌فرض */
  const coSpListOf = (role, t) => { let v = ''; try{ v = window.pmRule ? window.pmRule((role === 'mgr' ? 'coSpMgr.' : 'coSpMem.') + t, '') : ''; }catch(e){} return v ? String(v).split(',').filter(Boolean) : null; };
  window.coSpOn = (role, t, k) => { const L = coSpListOf(role, t); return L ? L.indexOf(k) !== -1 : (role === 'mgr' ? CO_SP_MGR : CO_SP_MEM).test(k); };
  window.coSpaceCapOk = k => window.coSpOn(window.coIsMgr() ? 'mgr' : 'mem', window.coTypeOf ? window.coTypeOf(coScopeMe()) : 'cons', k);
  /* کاربر تیمی: گزارش‌ها، ثبت گزارش کارگاه و مدیریت از ستون کناری و نوار پایین برداشته می‌شود */
  uiSync(() => { try{ const on = !!coScopeMe(), de = document.documentElement; if(de.classList.contains('co-scoped') !== on) de.classList.toggle('co-scoped', on); }catch(e){} }, 3000);
  const coMembers = co => { const k = coNk(co), out = []; extParty.forEach((p, u) => { if(coNk(p) === k) out.push(u); }); return out; };
  /* این مقدار (طرف/طراح سند) مال همین تیم است؟ */
  function coMatch(v, co){ const a = coNk(v), b = coNk(co); if(!a || !b) return false; if(a === b || a.indexOf(b) !== -1 || b.indexOf(a) !== -1) return true;
    return coMembers(co).some(u => { const x = coNk(u); return x && (a.indexOf(x) !== -1 || x.indexOf(a) !== -1); }); }
  window.coMatch = coMatch;
  /* یک سند برای کاربر تیمی دیده شود؟ */
  /* دید اسناد تیم‌های بیرونی (ماتریس «دید اسناد»): برای هر نوع سند و نوع تیم — all همه، own سهم خودش، none هیچ.
     قانون پروژه docVis.<نوع سند>.<نوع تیم>؛ پیش‌فرض own (رفتار قبلی). همین قاعده روی سرور: doc_visibility.sql */
  const DV_KINDS = [['statement', 'صورت وضعیت'], ['contract', 'قرارداد'], ['letter', 'نامه'], ['minute', 'صورتجلسه'], ['design', 'اسناد طراحی']];
  const DV_TYPES = [['cons', 'طراح و مشاور'], ['emp', 'کارفرما'], ['ctr', 'پیمانکار'], ['own', 'مالک']];
  function docVisOf(kind, co){ let v = ''; try{ v = window.pmRule ? window.pmRule('docVis.' + kind + '.' + coTypeOf(co), '') : ''; }catch(e){} return v === 'all' || v === 'none' ? v : 'own'; }
  window.docVisOf = docVisOf;
  /* ثبت سند تازه در «پروژه» برای تیم‌های بیرونی، جدا از دیدن (قانون docNew.<نوع>.<نوع تیم> = '1'|'0').
     پیش‌فرض: طراح و مشاور ← سند طراحی و نامه؛ پیمانکار ← صورت وضعیت و نامه؛ کارفرما ← نامه؛ مالک ← هیچ؛ قرارداد و صورتجلسه فقط تیم اصلی */
  const DN_DEF = {cons: {design: 1, letter: 1}, ctr: {statement: 1, letter: 1}, emp: {letter: 1}, own: {}};
  function docNewRule(kind, t){ let v = ''; try{ v = window.pmRule ? String(window.pmRule('docNew.' + kind + '.' + t, '')) : ''; }catch(e){} return v === '1' ? true : v === '0' ? false : !!((DN_DEF[t] || {})[kind]); }
  /* تیم بیرونی سند را مستقیم در دفتر فنی ثبت نمی‌کند؛ فقط از مکاتبات (نامه، صورت وضعیت) و ترانسمیتال (نقشه) می‌فرستد تا در صف بررسی تیم اصلی بنشیند.
     docSendOk = چه نوع‌هایی را می‌تواند بفرستد (قانون docNew.*)؛ docNewOk = فرم مستقیم دفتر فنی (برای تیم بیرونی همیشه نه) */
  function docSendOk(kind){ let co = ''; try{ co = coScopeMe(); }catch(e){} if(!co) return true; return docNewRule(kind, coTypeOf(co)); }
  function docNewOk(kind){ let co = ''; try{ co = coScopeMe(); }catch(e){} return !co; }
  window.docNewOk = docNewOk; window.docSendOk = docSendOk;
  /* اشتراک یک سند با تیم‌های مشخص، بی‌تغییر قاعدهٔ کلی (lists: اشتراک سند → «نوع:شناسه¦{to:[تیم‌ها], by, at}») */
  const SHR_K = 'اشتراک سند', SHR = new Map();
  async function shrLoad(force){ try{ const L = await fxList(SHR_K, force); SHR.clear(); (L || []).forEach(x => { if(x && x.id && x.o && Array.isArray(x.o.to)) SHR.set(x.id, x.o); }); }catch(e){} }
  window.shrLoad = shrLoad; setTimeout(() => shrLoad(), 2500);
  const shrOf = (kind, r) => { const id = String(pick(r, AD.id) || ''); return id ? SHR.get(kind + ':' + id) || null : null; };
  window.shrOf = shrOf;
  function coRowOk(kind, r, co){ if(!co) return true; if(!r) return false;
    { const sh = shrOf(kind, r); if(sh && sh.to.some(t => coNk(t) === coNk(co))) return true; }
    /* صورتجلسه برای حاضرانش (خودم یا هم‌تیمی‌هایم) هم دیده می‌شود */
    if(kind === 'minute' && window.mnIsMine && window.mnIsMine(r, co)) return true;
    if(DV_KINDS.some(x => x[0] === kind)){ const dv = docVisOf(kind, co); if(dv === 'all') return true; if(dv === 'none') return false; }
    let me = ''; try{ me = activeUserName(); }catch(e){}
    if(kind === 'statement') return coMatch(pick(r, AD.sParty), co);
    if(kind === 'contract') return coMatch(pick(r, AD.cParty), co);
    if(kind === 'letter') return coMatch(pick(r, AD.lParty), co);
    if(kind === 'design'){ if(coMatch(pick(r, AD.dParty), co)) return true; if(coDraftOk(co)) return true; try{ return dsCls(r) === 'ok'; }catch(e){ return false; } }
    let txt = ''; try{ txt = JSON.stringify(r); }catch(e){} const t = coNk(txt);
    return (!!me && t.indexOf(coNk(me)) !== -1) || t.indexOf(coNk(co)) !== -1; }
  window.coRowOk = coRowOk;
  /* نقشه‌های در حال بررسی تیم‌های دیگر برای این نوع تیم دیده شود؟ (قانون پروژه coDraft.نوع؛ پیش‌فرض: طراح/مشاور و کارفرما بله، پیمانکار و مالک فقط تأییدشده‌ها) */
  const CO_DRAFT_DEF = {cons: true, emp: true, ctr: false, own: false};
  window.coTypeOf = co => coTypeOf(co);
  /* نوع تیم: اول نوعی که هنگام وصل کردن انتخاب شده، بعد نوع پروندهٔ تیم؛ پیش‌فرض طراح/مشاور */
  const coTypeOf = co => { let t = coTeamT.get(co) || ''; if(!t){ try{ t = ctrTypeOf(co) || ''; }catch(e){} } return CO_DRAFT_DEF.hasOwnProperty(t) ? t : 'cons'; };
  function coDraftOk(co){ const t = coTypeOf(co); let v = null; try{ v = window.pmRule ? window.pmRule('coDraft.' + t, '') : ''; }catch(e){} return v === '' || v == null ? CO_DRAFT_DEF[t] : (v === '1' || v === true || v === 'true'); }
  window.coDraftOk = coDraftOk;
  window.coDraftSet = async (t, on) => { const L = await fxList('قوانین سامانه', true); const x = (L || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x && x.o && x.o.v) || {}); cur['coDraft.' + t] = on ? '1' : '0';
    await fxPut('قوانین سامانه', 'cfg', {v: cur, by: activeUserName(), at: Date.now()}); try{ Object.assign(window.__pmRules, cur); localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){} };
  window.CO_DRAFT_DEF = CO_DRAFT_DEF;
  async function docNewSet(kind, t, on){ const L = await fxList('قوانین سامانه', true); const x = (L || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x && x.o && x.o.v) || {}); const k = 'docNew.' + kind + '.' + t;
    const def = !!((DN_DEF[t] || {})[kind]); if(on === def) delete cur[k]; else cur[k] = on ? '1' : '0'; await fxPut('قوانین سامانه', 'cfg', {v: cur, by: activeUserName(), at: Date.now()});
    try{ if(k in cur) window.__pmRules[k] = cur[k]; else delete window.__pmRules[k]; localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){} }
  async function docVisSet(kind, t, v){ const L = await fxList('قوانین سامانه', true); const x = (L || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x && x.o && x.o.v) || {}); const k = 'docVis.' + kind + '.' + t;
    if(v === 'own') delete cur[k]; else cur[k] = v; await fxPut('قوانین سامانه', 'cfg', {v: cur, by: activeUserName(), at: Date.now()}); try{ if(v === 'own') delete window.__pmRules[k]; else window.__pmRules[k] = v; localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){} }
  /* «قابل مشاهده برای» و «اشتراک با…» در جزئیات هر سند (فقط تیم اصلی می‌بیند) */
  const coTeams = () => { const M = new Map(); try{ extParty.forEach(co => { if(co && !M.has(coNk(co))) M.set(coNk(co), co); }); }catch(e){} return Array.from(M.values()); };
  window.docShareHtml = function(kind, r){ try{ if(coScopeMe()) return ''; }catch(e){ return ''; } if(!DV_KINDS.some(x => x[0] === kind)) return '';
    const id = String(pick(r, AD.id) || ''); if(!id) return ''; const T = coTeams(); let adm = false; try{ adm = canAny('tab.admin'); }catch(e){}
    const sh = shrOf(kind, r), shared = new Set(((sh && sh.to) || []).map(coNk));
    const vis = T.filter(co => { try{ return coRowOk(kind, r, co); }catch(e){ return false; } });
    const chip = co => { const via = shared.has(coNk(co)) ? 'shr' : (docVisOf(kind, co) === 'all' ? 'all' : 'own'); return '<span class="dsh-c ' + via + '" title="' + (via === 'shr' ? 'با اشتراک' + (sh && sh.by ? ' — ' + esc(sh.by) : '') : via === 'all' ? 'قاعدهٔ «همه» برای این نوع تیم' : 'سهم خود این تیم') + '"><i></i>' + esc(co) + (via === 'shr' ? '<em>اشتراک</em>' : '') + '</span>'; };
    return '<div class="dsh" data-dshk="' + esc(kind + ':' + id) + '"><div class="dsh-h"><b>قابل مشاهده برای</b>' + (adm ? '<button type="button" class="dsh-b" data-dshare="' + esc(kind + ':' + id) + '">اشتراک با…</button>' : '') + '</div>'
      + '<div class="dsh-l"><span class="dsh-c main"><i></i>تیم مدیریت پروژه</span>' + vis.map(chip).join('') + (T.length && !vis.length ? '<small>هیچ تیم بیرونی این سند را نمی‌بیند</small>' : '') + '</div></div>'; };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-dshare]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const key = b.dataset.dshare, [kind, id] = key.split(':'), r = (typeof rowMap !== 'undefined' && rowMap.get(id, kind)) || {}; const T = coTeams();
    if(!T.length){ try{ showDialog('info', 'تیم بیرونی تعریف نشده', 'برای اشتراک، اول تیم‌های بیرونی (طراح، مشاور، کارفرما، پیمانکار) را در «مدیریت سامانه ← کاربران و تیم‌ها» تعریف کنید.'); }catch(er){} return; }
    const cur = new Set(((SHR.get(key) || {}).to || []).map(coNk));
    const rows = T.map(co => { const byRule = (() => { try{ const sv = SHR.get(key); SHR.delete(key); const ok = coRowOk(kind, r, co); if(sv) SHR.set(key, sv); return ok; }catch(er){ return false; } })();
      return '<label class="dsh-o' + (byRule ? ' rule' : '') + '"><input type="checkbox" value="' + esc(co) + '"' + (byRule || cur.has(coNk(co)) ? ' checked' : '') + (byRule ? ' disabled' : '') + '><span><b>' + esc(co) + '</b><small>' + (byRule ? 'از قاعدهٔ «دید اسناد» می‌بیند' : esc((DV_TYPES.find(t => t[0] === coTypeOf(co)) || ['', ''])[1])) + '</small></span></label>'; }).join('');
    const m = fxModal('dshM', 'اشتراک سند با تیم‌ها', 'تیم‌هایی که علاوه بر قاعدهٔ کلی، همین سند را ببینند', '<div class="dsh-m">' + (rows || '<p>تیم بیرونی‌ای به پروژه وصل نیست.</p>') + '<div class="dsh-f"><button type="button" class="mini go" data-dshsave="1">ذخیره</button></div></div>', false);
    m.addEventListener('click', async ev => { const sv = ev.target.closest('[data-dshsave]'); if(!sv) return; sv.disabled = true;
      const to = Array.from(m.querySelectorAll('input:checked:not(:disabled)')).map(i => i.value);
      try{ if(to.length) await fxPut(SHR_K, key, {to, by: activeUserName(), at: Date.now()}); else await fxPut(SHR_K, key, null); }catch(er){ sv.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); return; }
      if(to.length) SHR.set(key, {to, by: activeUserName(), at: Date.now()}); else SHR.delete(key);
      to.filter(co => !cur.has(coNk(co))).forEach(co => { try{ coMembers(co).forEach(u => { const n = (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === u) || u; nudgeTo(n, kind, 'سندی با تیم شما به اشتراک گذاشته شد', (KIND_LABEL && KIND_LABEL[kind] || 'سند') + ' در «اسناد» پروژه برای تیم شما دیده می‌شود.', id); }); }catch(er){} });
      m.remove(); shrToast('اشتراک ذخیره شد'); document.querySelectorAll('.dsh[data-dshk="' + CSS.escape(key) + '"]').forEach(el => { const tmp = document.createElement('div'); tmp.innerHTML = window.docShareHtml(kind, r); el.replaceWith(tmp.firstElementChild || document.createTextNode('')); }); }); }, true);
  window.dvOpen = function(){ let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm) return;
    const DV_S = [['all', 'همه'], ['own', 'سهم خودش'], ['none', 'نمی‌بیند']];
    const mem = t => { const out = []; try{ const A = window.listNamesAll ? window.listNamesAll() : []; extParty.forEach((co, u) => { if(coTypeOf(co) === t) out.push({u: A.find(a => nameKey(a) === u) || u, co}); }); }catch(e){} return out; };
    const paint = () => '<div class="dv"><div class="dv-sc"><table class="dv-t"><thead><tr><th>سند</th>' + DV_TYPES.map(([t, n]) => { const M = mem(t); return '<th><b>' + n + '</b><small>' + (M.length ? toFa(M.length) + ' نفر' : 'کسی وصل نیست') + '</small>' + (M.length ? '<button type="button" class="dv-va" data-vago="' + esc(M[0].u) + '" title="صفحه را همان‌طور که ' + esc(M[0].u) + ' (' + esc(M[0].co) + ') می‌بیند ببینید">دیدن به‌جای او</button>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>'
      + DV_KINDS.map(([k, n]) => '<tr><th>' + n + '</th>' + DV_TYPES.map(([t]) => { let v = ''; try{ v = window.pmRule('docVis.' + k + '.' + t, ''); }catch(e){} v = v === 'all' || v === 'none' ? v : 'own';
        const nw = docNewRule(k, t);
        return '<td><span class="dv-seg">' + DV_S.map(([sv, sn]) => '<button type="button" class="' + (sv === v ? 'on ' + sv : '') + '" data-dvk="' + k + '" data-dvt="' + t + '" data-dvv="' + sv + '">' + sn + '</button>').join('') + '</span>'
          + '<label class="dv-new"><input type="checkbox" data-dnk="' + k + '" data-dnt="' + t + '"' + (nw ? ' checked' : '') + '> می‌تواند بفرستد</label></td>'; }).join('') + '</tr>').join('') + '</tbody></table></div>'
      + '<p class="dv-n">«می‌تواند بفرستد»: آن تیم این نوع را از مکاتبات (و نقشه با ترانسمیتال) برای صف بررسی تیم اصلی بفرستد؛ تیم بیرونی مستقیم در دفتر فنی ثبت نمی‌کند. تیم اصلی همیشه همه را می‌بیند. «سهم خودش» یعنی سندهایی که طرف یا طراح آن همان تیم است؛ در اسناد طراحی، نقشه‌های تأییدشدهٔ همه هم دیده می‌شوند. این فقط دید «پروژه» است؛ فضای خود تیم جداست و دست نمی‌خورد.</p></div>';
    const m = fxModal('dvM', 'دید اسناد تیم‌های بیرونی', 'هر تیم بیرونی از هر نوع سند چه چیزی را در «اسناد» ببیند', paint(), true), B = m.querySelector('.fx-bd');
    B.addEventListener('change', async e => { const c = e.target.closest('[data-dnk]'); if(!c) return; c.disabled = true;
      try{ await docNewSet(c.dataset.dnk, c.dataset.dnt, c.checked); shrToast('ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); c.checked = !c.checked; } c.disabled = false; });
    B.addEventListener('click', async e => { const va = e.target.closest('[data-vago]'); if(va){ e.stopPropagation(); window.viewAsStart(va.dataset.vago); return; } const b = e.target.closest('[data-dvk]'); if(!b || b.classList.contains('on')) return; b.closest('.dv-seg').querySelectorAll('button').forEach(x => x.disabled = true);
      try{ await docVisSet(b.dataset.dvk, b.dataset.dvt, b.dataset.dvv); B.innerHTML = paint(); shrToast('ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); B.innerHTML = paint(); } }); };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-critopen]')){ e.preventDefault(); e.stopPropagation(); window.rulesOpen('اسناد و هشدارها'); } }, true);
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-dvopen]')){ e.preventDefault(); e.stopPropagation(); window.dvOpen(); } }, true);
  /* اجازه‌های هر نوع تیم: تنظیم ادمین (قانون coCaps.نوع = فهرست کلیدها)، وگرنه پیش‌فرض محدود */
  const CO_TYPES = [['cons', 'طراحان و مشاوران'], ['emp', 'کارفرما'], ['ctr', 'پیمانکاران'], ['own', 'مالک و سرمایه‌گذار']];
  const coCapsOf = t => { let v = ''; try{ v = window.pmRule ? window.pmRule('coCaps.' + t, '') : ''; }catch(e){} return v ? String(v).split(',').filter(Boolean) : null; };
  window.coCapOk = (k, co) => { const L = coCapsOf(coTypeOf(co)); return L ? L.indexOf(k) !== -1 : CO_OK.test(k); };
  /* پیش‌فرض همهٔ پروژه‌ها (فقط مدیر اصلی): ردیف sys در «قوانین سامانه» با project_id='*' */
  async function sysRuleSet(patch){ if(!isRootUser()) throw new Error('فقط مدیر اصلی سامانه.');
    const L = await fxList('قوانین سامانه', true); const y = (L || []).find(r => r.id === 'sys'); const cur = Object.assign({}, (y && y.o && y.o.v) || {}, patch); Object.keys(cur).forEach(k => { if(cur[k] === null) delete cur[k]; });
    await listsDel('قوانین سامانه', {like: 'sys¦*'}).catch(() => {});
    await supaFetch('lists', {method: 'POST', body: [{kind: 'قوانین سامانه', value: 'sys¦' + JSON.stringify({v: cur, by: activeUserName(), at: Date.now()}), project_id: '*'}]});
    try{ const S = window.__pmSysRules; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, cur); localStorage.setItem('siteLogM.rules.sys', JSON.stringify(cur)); }catch(e){} }
  window.sysRuleSet = sysRuleSet;
