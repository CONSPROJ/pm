  // حباب گفت‌وگو: پیام خودم راست، پیام طرف مقابل چپ
  /* متن پیام + پیوست‌ها: هر خطی که نشانی فایل باشد پیوست است؛ عکس‌ها بندانگشتی */
  /* پیش‌نمایش کوتاه: نشانی‌ها به «عکس» یا «فایل» */
  function cmPreview(msg){
    msg = String(msg || '').replace(/^⟦re:[^⟧]*⟧\n?/gm, '').replace(/^⟦ref:[a-z]+:[^:⟧]+:([^⟧]*)⟧$/gm, (m0, t) => (t ? 'پیوست: ' + t : 'پیوست'));
    const L = String(msg || '').split('\n'); let ni = 0, nf = 0, nv = 0; const t = [];
    L.forEach(l => { const u = l.trim(); if(/^(https?:\/\/|s3b?:)/.test(u)){ let a = null; try{ a = attachList(u)[0]; }catch(e){} if(a){ if(/^(m4a|mp3|webm|ogg|oga|wav|aac|opus)$/.test(a.ext)) nv++; else if(ATT_KIND(a.ext) === 'img') ni++; else nf++; return; } } t.push(l); });
    return [t.join(' ').trim(), nv ? 'پیام صوتی' : '', ni ? (ni > 1 ? toFa(ni) + ' عکس' : 'عکس') : '', nf ? (nf > 1 ? toFa(nf) + ' فایل' : 'فایل') : ''].filter(Boolean).join(' · ');
  }
  window.cmPreview = cmPreview;
  function cmBodyHtml(msg){
    const q0 = cmReSplit(msg); msg = q0.s;
    const sp0 = umSplit(msg), refs = sp0.refs; msg = sp0.text;
    return (q0.re ? '<button type="button" class="b-quote" data-cmjump="' + esc(q0.re.id) + '"><b>' + esc(q0.re.f) + '</b><span>' + esc(q0.re.t) + '</span></button>' : '')
      + (refs.length ? '<div class="um-cards">' + refs.map(umCardHtml).join('') + '</div>' : '') + cmBodyHtml0(msg);
  }
  function cmBodyHtml0(msg){
    const lines = msg.split('\n'), txt = [], att = [];
    lines.forEach(l => { let a = null; try{ a = /^(https?:\/\/|s3b?:)/.test(l.trim()) ? attachList(l.trim())[0] : null; }catch(e){} if(a) att.push(a); else txt.push(l); });
    const t = txt.join('\n').trim();
    const only = !t && att.length && att.every(a => ATT_KIND(a.ext) === 'img');
    const emoOnly = t && !att.length && /^(\p{Extended_Pictographic}|\u200d|\ufe0f|\s){1,8}$/u.test(t);
    const isAud = a => /^(m4a|mp3|webm|ogg|oga|wav|aac|opus)$/i.test(String(a.ext || ''));
    const auds = att.filter(isAud);
    const imgs = att.filter(a => ATT_KIND(a.ext) === 'img'), files = att.filter(a => ATT_KIND(a.ext) !== 'img' && !isAud(a));
    return (imgs.length ? '<div class="b-imgs n' + Math.min(imgs.length, 4) + '" data-fvl="' + esc(imgs.map(a => a.full).join('\n')) + '" data-fvtitle="پیام">' + imgs.slice(0, 4).map((a, i) => '<button type="button" class="b-img" data-fv="' + i + '">' + (attThumb(a) || '<span class="b-imgx">' + esc(a.name) + '</span>') + (i === 3 && imgs.length > 4 ? '<em>+' + toFa(imgs.length - 4) + '</em>' : '') + '</button>').join('') + '</div>' : '')
      + auds.map(a => { const sec = (String(a.name || '').match(/-(\d+)s\./) || [])[1];
          return '<div class="b-voice" data-vfull="' + esc(a.full || '') + '" data-vkey="' + esc(a.key || '') + '" data-vslot="' + (a.slot || 1) + '" data-vname="' + esc(a.name || '') + '">'
          + '<button type="button" class="bv-play" aria-label="پخش"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></button>'
          + '<span class="bv-bar"><i></i></span><span class="bv-t">' + (sec ? toFa(Math.floor(sec / 60)) + ':' + toFa(String(sec % 60).padStart(2, '0')) : 'صدا') + '</span></div>'; }).join('')
      + (files.length ? '<div class="b-files up-list">' + files.map(a => attachItemHtml(a, false)).join('') + '</div>' : '')
      + (t ? '<div class="b-text' + (emoOnly ? ' emo' : '') + '">' + cmAtHl(esc(t)) + '</div>' : (only ? '' : ''));
  }
  function msgRowHtml(r){
    const me = activeUserName();
    const mine = nameKey(pick(r,N.from)) === nameKey(me);
    const who = mine ? me : pick(r,N.from);
    const unread = !mine && pick(r,N.state) !== 'خوانده‌شده';
    const t = pick(r,N.time);
    const isNudge = pick(r,N.kind) !== MSG_KIND;
    const itemId = pick(r,N.itemId);
    const title = pick(r,N.title);

    const gone = String(pick(r,N.msg) || '') === MSG_DELETED, rm0 = !gone && cmRemOf(pick(r,N.id));
    return '<div class="chat-row'+(mine ? ' out' : ' in')+(!gone && cmAtMe(r) ? ' at-me' : '')+'" data-mid="'+esc(pick(r,N.id) || '')+'">'
      + avatarHtml(who, 'chat')
      + '<div class="bubble'+(mine ? ' mine' : '')+(unread ? ' unread' : '')+(isNudge ? ' nudge' : '')+(gone ? ' gone' : '')+'">'
      + (!gone && pick(r,N.id) && !isNudge ? cmToolsHtml(r) : '')
      + (isRoom(pick(r,N.to)) && !mine
          ? '<div class="b-from">'+esc(pick(r,N.from) || '')+'</div>' : '')
      + (isNudge
          ? '<button type="button" class="b-ref" data-goto-kind="'+esc(pick(r,N.kind))+'" '
            + 'data-goto-who="'+esc(pick(r,N.to) || '')+'" '
            + 'data-goto-id="'+esc(itemId || (pick(r,N.kind) === 'general' ? 'general' : ''))+'">'
            + (pick(r,N.kind) === 'general' ? UI_I.mega : UI_I.bell)
            + esc(title || 'تلنگر')+' ›</button>'
          : '')
      + (String(pick(r,N.msg) || '') === MSG_DELETED
          ? '<div class="b-text gone">' + esc(MSG_DELETED) + '</div>'
          : cmBodyHtml(String(pick(r,N.msg) || '')))
      + (String(pick(r,N.msg) || '') !== MSG_DELETED && pick(r,N.id)
          ? '<div class="b-rx">' + reactOpsHtml(pick(r,N.id)) + '</div>' : '')
      + (!mine && isRoom(pick(r,N.to)) && String(pick(r,N.msg) || '') !== MSG_DELETED
          ? '<button type="button" class="b-reply" data-reply-to="'+esc(pick(r,N.from) || '')+'" '
          + 'data-reply-mid="'+esc(pick(r,N.id) || '')+'">پاسخ خصوصی</button>' : '')
      + '<div class="b-meta">'
      + (rm0 ? '<span class="b-rem" title="یادآوری: ' + esc(cmRemWhen(rm0.at)) + '">' + CM_IC.rem + '</span>' : '')
      + '<span class="b-time">' + esc(clockOf(t) || stampFa(t) || '') + '</span>'
      + (mine ? '<span class="b-tick' + (pick(r,N.state) === 'خوانده‌شده' ? ' seen' : '') + '" title="'
          + (pick(r,N.state) === 'خوانده‌شده' ? 'خوانده شد' : 'ارسال شد') + '">'
          + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12.5l4.5 4.5L15 8.5"/>'
          + (pick(r,N.state) === 'خوانده‌شده' ? '<path d="M11.5 16l1 1L21 8.5"/>' : '') + '</svg></span>' : '')

      + (msgLogOf(r).length && String(pick(r,N.msg) || '') !== MSG_DELETED
          ? '<button type="button" class="b-hist" data-msg-hist="'+esc(pick(r,N.id))+'">'
            + 'ویرایش شد · ' + toFa(msgLogOf(r).length) + '</button>' : '')
      + (canEditMsg(r) || canDelMsg(r)
          ? '<span class="b-acts">'
            + (canEditMsg(r) ? '<button type="button" class="b-act" data-msg-edit="'+esc(pick(r,N.id))+'">ویرایش</button>' : '')
            + (canDelMsg(r) ? '<button type="button" class="b-act del" data-msg-del="'+esc(pick(r,N.id))+'">حذف</button>' : '')
            + '</span>' : '')
      + '</div></div></div>';
  }

  /* به‌روزرسانی متن پیام. اگر ستون «تاریخچه ویرایش» (edit_log) در پایگاه
     داده نباشد سرور ۴۰۰ می‌دهد؛ آن‌وقت بدون تاریخچه دوباره فرستاده می‌شود. */
  async function msgUpdate(id, text, log){
    let ok = await sendAction({action:'update', target:'nudge', id: id,
      values:{'پیام': text, 'تاریخچه ویرایش': log}});
    if(!ok){
      lastServerError = '';
      ok = await sendAction({action:'update', target:'nudge', id: id, values:{'پیام': text}});
    }
    return ok;
  }
