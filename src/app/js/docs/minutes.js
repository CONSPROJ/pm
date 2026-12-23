  /* ====== صورتجلسه: مسئول انجام و مسئول پیگیری ======
     برای مسئول پیگیری هر بند (در ثبت تازه یا تغییر بعدی) اعلان می‌رود. */
  async function mnNotify(id, subject, text, follower, owner, due){
    const me = activeUserName();
    if(!follower) return;
    const msg = 'شما مسئول پیگیری این بند صورتجلسه هستید: «' + (text || '') + '»'
      + (owner ? '\nمسئول انجام: ' + owner : '') + (due ? '\nموعد اقدام: ' + toFa(faDate(due) || due) : '') + '\nثبت: ' + me;
    try{ await nudgeTo(follower, 'minute', (subject || 'صورتجلسه') + (text ? ' — ' + String(text).slice(0, 60) : ''), msg, id, {raw: 1, from: me}); }catch(e){}
  }
  /* مسئول انجام بند هم اعلان می‌گیرد (پیش‌تر فقط مسئول پیگیری) */
  async function mnOwnerNotify(id, subject, text, owner, follower, due){
    const me = activeUserName();
    if(!owner || nameKey(owner) === nameKey(me)) return;
    const msg = me + ' ' + ADM_OWN_MSG + '\nبند صورتجلسه: «' + (text || '') + '»'
      + (follower ? '\nمسئول پیگیری: ' + follower : '') + (due ? '\nموعد اقدام: ' + toFa(faDate(due) || due) : '');
    try{ await nudgeTo(owner, 'minute', (subject || 'صورتجلسه') + (text ? ' — ' + String(text).slice(0, 60) : ''), msg, id, {raw: 1, from: me}); }catch(e){}
  }
  async function mnNotifyFollowers(created, item){
    for(let k = 0; k < created.length; k++){
      const it = (item.items || [])[k]; if(!it) continue;
      if(it.follower) await mnNotify(created[k].id, item.subject, it.text, it.follower, it.owner || item.owner, it.actionDate || item.actionDate);
      const ow = String(it.owner || item.owner || '').trim();
      if(ow && (!it.follower || nameKey(ow) !== nameKey(it.follower))) await mnOwnerNotify(created[k].id, item.subject, it.text, ow, it.follower, it.actionDate || item.actionDate);
    }
    try{ if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(e){}
  }
  /* بندهای یک جلسه یک کلید دارند: شناسهٔ جلسه، یا در داده‌های قدیمی موضوع و تاریخ */
  const mnMeetKey = row => String(pick(row,AD.mId) || '').trim() || (String(pick(row,AD.mSubject) || '') + '|' + String(pick(row,AD.mMeet) || ''));
  /* نمودار گردش فقط برای بندی که موعد و مسئول انجام دارد */
  const mnHasFlow = r => !!(pick(r,AD.mDate) && pick(r,AD.mOwner));


  /* آیا این نام از پرسنل پروژه است؟ و نام کوتاه/ناقص را به نام کامل پرسنل برمی‌گرداند */
  function isStaffName(n){
    const k = nameKey(n || ''); if(!k) return false;
    try{ if(listNames().some(x => nameKey(x) === k)) return true; }catch(e){}
    return false;
  }
  function staffResolve(n){
    n = String(n || '').trim(); if(!n || isStaffName(n)) return n;
    const k = nameKey(n);
    if(k.length < 3) return n;
    let all = []; try{ all = listNames(); }catch(e){}
    const hits = all.filter(x => nameKey(x).endsWith(k));
    return hits.length === 1 ? hits[0] : n;
  }


