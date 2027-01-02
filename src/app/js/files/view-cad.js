  /* ====== عکس نقشه‌های DWG و DXF ======
     lib/cad-open.js نقشه را می‌خواند و به شکل سندِ PDF برمی‌گرداند (هر شیت یک صفحه)؛ پس پنجرهٔ فایل، مقایسهٔ دو رویژن، نشانه‌گذاری،
     بررسی مدارک و تصویر کوچک کارت‌ها همه از همان fvPdfDoc می‌خوانند. این فایل: باز کردن، عکس کوچک هنگام بارگذاری، و چاپ.
     اندازه‌گیری و مساحت همچنان در نقشه‌خوان (cad.html). */
  const cadIs = a => ATT_KIND(a.ext) === 'cad' && a.src !== 'drive' && typeof OffscreenCanvas !== 'undefined';
  /* نسخه‌ای از فایل که در سایت تصویر دارد: PDF، عکس یا نقشه */
  const fvDocable = a => a.src !== 'drive' && (/^(pdf|img)$/.test(ATT_KIND(a.ext)) || cadIs(a));
  const cadLib = () => import(new URL('lib/cad-open.js', document.baseURI).href);
  /* data: بایت‌های فایل؛ stage(k، p): dl گرفتن خواننده (فقط بار اول)، dwg خواندن، draw کشیدن */
  const cadOpen = async (data, stage) => (await cadLib()).cadDoc(data.byteOffset || data.byteLength !== data.buffer.byteLength ? data.slice().buffer : data.buffer, stage);
  const cadStageT = (k, p) => k === 'dl' ? 'آماده کردن نقشه‌خوان، ' + toFa(p) + '٪' : k === 'dwg' ? 'خواندن نقشه…' : 'کشیدن نقشه…';
  /* هنگام بارگذاری (فقط رایانه): عکس کوچک نقشه ساخته و کنار فایل نگه داشته می‌شود تا فهرست‌ها و گوشی بی‌خواندن خود نقشه عکس داشته باشند */
  async function cadThumbFile(file){
    if(!/\.(dwg|dxf)$/i.test(file.name || '') || fvPdfTouch() || typeof OffscreenCanvas === 'undefined' || file.size > 30 * 1048576) return null;
    const doc = await cadOpen(new Uint8Array(await file.arrayBuffer()));
    try{ const c = await fvPageCv(await doc.getPage(1), 640), blob = await new Promise(r => c.toBlob(r, 'image/webp', .8)); return blob ? new File([blob], blob.type === 'image/webp' ? 'thumb.webp' : 'thumb.png', {type: blob.type}) : null; }finally{ doc.destroy(); }
  }
  async function cadPrint(a, title){
    const doc = await fvPdfDoc(a), L = []; for(let i = 1; i <= Math.min(doc.numPages, 40); i++) L.push((await fvPageCv(await doc.getPage(i), 2600)).toDataURL('image/jpeg', .9));
    window.prPrint('<style>@page{size:A3 landscape;margin:8mm;} .cad-pr{break-after:page;height:276mm;display:flex;align-items:center;justify-content:center;} .cad-pr:last-child{break-after:auto;} .cad-pr img{max-width:100%;max-height:100%;}</style>' + L.map(u => '<div class="cad-pr"><img alt="" src="' + u + '"></div>').join(''), title || a.name);
  }
