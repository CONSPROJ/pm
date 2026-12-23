/* ====== حافظهٔ دستگاه برای هر پروژه جدا ======
   قاعدهٔ پایه: هر کلید siteLogM.* مال پروژه است (کلید@شناسهٔ پروژه) مگر آنچه واقعاً مال کاربر یا دستگاه است
   (ورود، پوسته، زبان، عکس پروفایل، صف ارسال…). پروژهٔ اصلی همان کلیدهای قبلی را می‌خواند. */
(function(){ try{
  var GLOBAL = /^siteLogM\.(user\.|tok\.|project\.|theme|lang|prefs|a2hs|pin$|pinAll|vm\.|backend|errSent|lastAct|userSeen|userEpoch|avatars|avaS3|avaMig|pplAvaMig|ptyAva|covers|people\.|pjReg|pjCol|permLists|pushFor|kxGuide|tour|sbMini|draft|outbox|bkPass|bkAutoTry|bkLast|maint|hd4Open|discToast|acSec|rules\.|modOff\.|viewDef|onbLater|org$|tmSend|roots|techs)/;
  var RX = {test: function(k){ return k.indexOf('siteLogM.') === 0 && !GLOBAL.test(k); }};
  var S = Storage.prototype, g = S.getItem, st = S.setItem, rm = S.removeItem;
  /* پروژهٔ هر زبانه جداست.؛ اگر در زبانهٔ (یا پنجرهٔ) دیگری پروژه عوض می‌شد،
     این زبانه هم بی‌خبر با سرآیند پروژهٔ دیگر داده می‌گرفت و گزارش‌های آن پروژه زیر نام این پروژه می‌آمد. حالا هر زبانه پروژهٔ خودش را
     (در sessionStorage همان زبانه) نگه می‌دارد؛ فقط جابه‌جایی پروژه در خود همین زبانه آن را عوض می‌کند. زبانهٔ تازه با آخرین پروژه شروع می‌شود. */
  var PK = 'siteLogM.project.v1', TK = 'siteLogM.tabPj', pin = null;
  try{ pin = g.call(window.sessionStorage, TK); if(pin == null){ pin = g.call(window.localStorage, PK) || 'p1'; st.call(window.sessionStorage, TK, pin); } }catch(e){}
  var pid = function(){ try{ return pin || g.call(window.localStorage, PK) || 'p1'; }catch(e){ return 'p1'; } };
  var k2 = function(self, k){ k = String(k); if(!RX.test(k) || k.indexOf('@') !== -1) return k; var p = pid(self); return p === 'p1' ? k : k + '@' + p; };
  S.getItem = function(k){ if(k === PK && this === window.localStorage && pin != null) return pin; return g.call(this, k2(this, k)); };
  S.setItem = function(k, v){ if(k === PK && this === window.localStorage){ pin = String(v); try{ st.call(window.sessionStorage, TK, pin); }catch(e){} } return st.call(this, k2(this, k), v); };
  S.removeItem = function(k){ if(k === PK && this === window.localStorage){ pin = null; try{ rm.call(window.sessionStorage, TK); }catch(e){} } return rm.call(this, k2(this, k)); };
}catch(e){} })();
