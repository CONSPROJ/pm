/* حالت نمایش دسکتاپ: «استودیو» (چیدمان دسکتاپ فعلی) یا «کلاسیک» (ستون فشردهٔ شبیه گوشی).
   کلاسیک یعنی قانون‌های (min-width:1180px) هیچ‌وقت و (max-width:1179px) همیشه برقرارند؛
   هم برای CSS (بازنویسی mediaText همین‌جا، پیش از اولین رسم) و هم برای matchMedia در کد. */
(function(){
  var mode = 'studio';
  /* «کلاسیک» برداشته شد؛ همیشه استودیو (انتخاب قدیمی هم پاک می‌شود) */
  try{ if(localStorage.getItem('siteLogM.vm.v1')) localStorage.removeItem('siteLogM.vm.v1'); }catch(e){}
  window.__vm = {mode: mode};
  if(mode !== 'classic') return;
  document.documentElement.classList.add('vm-classic');
  var fix = function(q){ return String(q).replace(/min-width:\s*(1180|1280)px/g, 'min-width: 100000px').replace(/max-width:\s*1179(\.\d+)?px/g, 'min-width: 0px'); };
  try{ var mm = window.matchMedia.bind(window); window.__vmMM = mm; window.matchMedia = function(q){ return mm(fix(q)); }; }catch(e){}
  var walk = function(list){ for(var i = 0; i < list.length; i++){ var r = list[i];
    if(r.type === 4 && r.media){ var t = r.media.mediaText, n = fix(t); if(n !== t) r.media.mediaText = n; }
    if((r.type === 4 || r.type === 12) && r.cssRules) walk(r.cssRules); } };
  try{ for(var k = 0; k < document.styleSheets.length; k++){ try{ walk(document.styleSheets[k].cssRules); }catch(e){} } }catch(e){}
})();
