  /* ====== آپلود پیوست به گوگل درایو ====== */
  function fileToBase64(file){
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = () => reject(new Error('فایل خوانده نشد'));
      fr.onload = () => {
        const s = String(fr.result || '');
        const i = s.indexOf(',');
        resolve(i === -1 ? s : s.slice(i + 1));
      };
      fr.readAsDataURL(file);
    });
  }

  async function uploadToDrive(file, kind){
    const url = String(upCfg.driveUrl || DRIVE_UPLOAD_URL || SCRIPT_URL || '').trim();
    const folderId = (upCfg.driveFolders || {})[kind] || upCfg.driveFolder || DRIVE_FOLDER_ID;
    if(!url) throw new Error('آدرس آپلود تنظیم نشده است');
    if(file.size > DRIVE_MAX_MB * 1024 * 1024)
      throw new Error('حجم فایل بیشتر از ' + toFa(DRIVE_MAX_MB) + ' مگابایت است');
    const data = await fileToBase64(file);
    const res = await fetch(url, {
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify({
        action:'upload', folderId: folderId,
        name: file.name, mimeType: file.type || 'application/octet-stream', data
      })
    });
    if(!res.ok) throw new Error('کد ' + res.status + ' از سرور آپلود');
    let j = null;
    try{ j = await res.json(); }catch(e){}
    if(!j || j.ok !== true || !j.url)
      throw new Error((j && j.error) ? j.error : 'پاسخ سرور آپلود نامعتبر بود');
    return j.url;
  }

  /* ====== پیوست‌ها v2 ======
     مقصد اول: فضای ذخیره‌سازی Supabase (سطل attachments) — سریع، بدون
     محدودیت Apps Script و با نشانی مستقیم دانلود. اگر سطل هنوز ساخته
     نشده باشد، خودکار به همان آپلود گوگل درایو برمی‌گردد.
     هر سند می‌تواند چند فایل داشته باشد؛ نشانی‌ها در ستون «لینک»، هر
     کدام در یک خط، و نام اصلی فایل بعد از # در انتهای نشانی می‌ماند. */
  const STORAGE_BUCKET = 'attachments';
  const STORAGE_MAX_MB = 50;
  /* فضای ابری S3 فایل‌های بزرگ (نقشه، فیلم، فایل فشرده) را هم می‌گیرد */
  const upMaxMB = () => (typeof upCfg !== 'undefined' && upCfg.mode === 's3') ? 2048 : STORAGE_MAX_MB;
  const upMaxTxt = () => upMaxMB() >= 1024 ? toFa(upMaxMB() / 1024) + ' گیگابایت' : toFa(upMaxMB()) + ' مگابایت';
  let storageOff = false;

