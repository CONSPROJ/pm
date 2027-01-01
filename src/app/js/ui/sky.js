  /* ====== آسمان زنده ======
     یک بوم کوچک که هوای واقعی را نشان می‌دهد: خورشید یا ماه و ستاره، ابر، مه، باران، برف و رعد. بی‌فایل و بی‌کتابخانه.
       const s = skyRun(canvas, {k: 'rain', alt: 30, wind: 12}); s.set({...}) هوای دیگر؛ s.stop() پایان
     k کلید WX_CODE است و alt ارتفاع خورشید (درجه). با بسته شدن صفحه یا پنهان شدن زبانه خودش می‌ایستد؛ با «کاهش حرکت» فقط یک قاب ثابت می‌کشد. */
  const SKY = {
    day: {sun: ['#2c74c4', '#86bdec'], pc: ['#3f7fbe', '#a6cae8'], cl: ['#62819b', '#aebfcc'], fog: ['#7f8f9c', '#b9c4cc'], rain: ['#35495d', '#70879a'], snow: ['#6f879c', '#bccad6'], storm: ['#1d2838', '#4b5c70']},
    eve: {sun: ['#3a5f9c', '#e2a983'], pc: ['#46628f', '#d3a48c'], cl: ['#54677f', '#a99c9b'], fog: ['#737e8c', '#aaa6a6'], rain: ['#303f52', '#6b7584'], snow: ['#5b6e85', '#aaacb6'], storm: ['#1a2231', '#474f60']},
    night: {sun: ['#0c1a33', '#2c4870'], pc: ['#101f38', '#314a6c'], cl: ['#1a2738', '#3e4f63'], fog: ['#26313d', '#4c5966'], rain: ['#131d2b', '#34465a'], snow: ['#1c2a3d', '#4b5f77'], storm: ['#0c121e', '#2b3749']}};
  const SKY_N = {cloud: {pc: .85, cl: 1, rain: 1, snow: .9, storm: 1, fog: .5}, drop: {rain: 150, storm: 210, snow: 110}};
  /* ارتفاع خورشید در آسمان کارگاه، به درجه (تقریب کافی برای روز، غروب و شب) */
  function skySun(lat, lng, at){ const t = at || new Date(), R = Math.PI / 180, n = (t - Date.UTC(t.getUTCFullYear(), 0, 0)) / 864e5, dec = -23.44 * Math.cos(R * 360 / 365 * (n + 10)), h = (t.getUTCHours() + t.getUTCMinutes() / 60) * 15 + lng - 180;
    return Math.asin(Math.sin(R * lat) * Math.sin(R * dec) + Math.cos(R * lat) * Math.cos(R * dec) * Math.cos(R * h)) / R; }
  /* ابر: یک بافت نرم که سرتاسر تکرار می‌شود و در دو لایه با دو سرعت می‌گذرد */
  let skyTex = null;
  function skyCloud(){ if(skyTex) return skyTex; const W = 768, H = 230, N = 128, r = [], F = new Float32Array(W * H);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for(let i = 0; i < N * N; i++) r.push(rnd());
    const g = (x, y, p) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (i, j) => r[((j % N) + N) % N * N + ((i % p) + p) % p]; return (q(X, Y) * (1 - a) + q(X + 1, Y) * a) * (1 - b) + (q(X, Y + 1) * (1 - a) + q(X + 1, Y + 1) * a) * b; };
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const q = (g(x / W * 8, y / W * 9 + 40, 8) - .5) * 26; let v = 0, amp = .52, p = 4; for(let o = 0; o < 6; o++){ v += g((x + q) / W * p, (y + q * .5) / W * p * 1.5 + o * 9, p) * amp; amp *= .5; p *= 2; }
      const e = Math.min(1, y / 40) * Math.min(1, (H - y) / 90); F[y * W + x] = Math.pow(Math.max(0, Math.min(1, (v - .44) * 5.6)), 1.1) * e; }
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'), I = x2.createImageData(W, H);
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const i = y * W + x, d = F[i], up = F[Math.max(0, y - 9) * W + x], l = Math.round(255 - Math.min(1, up * .9) * 62 - d * 14); I.data[i * 4] = l - 6; I.data[i * 4 + 1] = l; I.data[i * 4 + 2] = Math.min(255, l + 8); I.data[i * 4 + 3] = d * 250; }
    x2.putImageData(I, 0, 0); return (skyTex = c); }
  function skyRun(cv, o0){
    const x = cv.getContext('2d'); let o = o0, W = 0, H = 0, P = [], ST = [], raf = 0, last = 0, t = 0, mix = 1, bolt = 0, next = 3, off = false;
    const still = uiReduced(), R = Math.random;
    const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if(!w || (w === W && h === H)) return !!W; const q = Math.min(1.5, window.devicePixelRatio || 1); W = w; H = h; cv.width = w * q; cv.height = h * q; x.setTransform(q, 0, 0, q, 0, 0); seed(); return true; };
    const seed = () => { const n = Math.round((SKY_N.drop[o.k] || 0) * Math.max(.5, Math.min(1.5, W / 800))); P = Array.from({length: n}, () => ({x: R() * 1.2 - .1, y: R(), z: .35 + R() * .65, s: R() * 6.28})); ST = Array.from({length: 70}, () => ({x: R(), y: R() * .8, r: .4 + R() * .9, s: R() * 6.28})); };
    const draw = dt => {
      const tm = o.alt > 8 ? 'day' : o.alt > -6 ? 'eve' : 'night', C = SKY[tm][o.k] || SKY[tm].cl, night = tm === 'night', clear = o.k === 'sun' || o.k === 'pc', sx = W * (W > 600 ? .4 : .24), sy = H * .36;
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, W, H);
      if(night && (clear || o.k === 'cl')){ x.fillStyle = '#fff'; ST.forEach(s => { x.globalAlpha = (clear ? .75 : .25) * (.55 + .45 * Math.sin(t * 1.1 + s.s)) * mix; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, 7); x.fill(); }); }
      if(clear){ const r = Math.min(44, H * .13); x.globalAlpha = mix;
        if(night){ const c = document.createElement('canvas'), q = 2, d = Math.ceil(r * 2); c.width = c.height = d * q; const m = c.getContext('2d'); m.scale(q, q); m.fillStyle = '#f3efe2'; m.beginPath(); m.arc(r, r, r * .8, 0, 7); m.fill(); m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(r * 1.38, r * .78, r * .7, 0, 7); m.fill(); x.drawImage(c, sx - r, sy - r, d, d); }
        else { const L = Math.max(W, H) * .55; for(let i = 0; i < 9; i++){ const a = t * .03 + i * 2.4, w = .2 + .07 * Math.sin(t * .4 + i * 1.7); g = x.createRadialGradient(sx, sy, r, sx, sy, L); g.addColorStop(0, 'rgba(255,246,214,.085)'); g.addColorStop(1, 'rgba(255,246,214,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(sx, sy); x.arc(sx, sy, L, a - w, a + w); x.fill(); }
          g = x.createRadialGradient(sx, sy, r * .7, sx, sy, r * 4); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.beginPath(); x.arc(sx, sy, r * 4, 0, 7); x.fill();
          g = x.createRadialGradient(sx - r * .25, sy - r * .3, r * .1, sx, sy, r); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, tm === 'eve' ? '#ffc98a' : '#ffdf8e'); x.fillStyle = g; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); } }
      const ca = SKY_N.cloud[o.k]; if(ca){ const T = skyCloud(), v = 5 + Math.min(40, o.wind || 0) * .5, dim = night ? .34 : o.k === 'storm' ? .36 : o.k === 'rain' ? .5 : tm === 'eve' ? .75 : .95;
        [[1.9, .55, -.1, .6], [1.25, 1, 0, 1]].forEach(([z, a, y, sp]) => { const w = Math.round(Math.max(900, W) * z), h = H * (o.k === 'pc' ? .85 : 1.05) * (z > 1.5 ? 1.15 : 1), d = (t * v * sp + z * 340) % w; x.globalAlpha = ca * a * dim * mix; for(let i = -d; i < W; i += w) x.drawImage(T, Math.round(i), H * y, w, h); }); }
      if(o.k === 'fog'){ const T = skyCloud(); [0, 1, 2].forEach(i => { const w = Math.round(Math.max(900, W) * (2.2 + i * .5)), d = (t * (9 + i * 7) + i * 500) % w; x.globalAlpha = (night ? .22 : .5) * mix; for(let q = -d; q < W; q += w) x.drawImage(T, Math.round(q), H * (.1 + i * .22), w, H * .6); }); }
      if(o.k === 'rain' || o.k === 'storm'){ const k = .06 + Math.min(50, o.wind || 0) * .006; x.strokeStyle = '#dbe9f6'; x.lineCap = 'round'; P.forEach(p => { p.y += dt * (1.15 + p.z) * 1.05; p.x -= dt * k * p.z; if(p.y > 1.05){ p.y = -.08; p.x = R() * 1.2; } const l = 9 + p.z * 17; x.globalAlpha = (.1 + p.z * .34) * mix; x.lineWidth = .6 + p.z * .8; x.beginPath(); x.moveTo(p.x * W, p.y * H); x.lineTo(p.x * W - l * k * 1.6, p.y * H + l); x.stroke(); }); }
      if(o.k === 'snow'){ x.fillStyle = '#fff'; P.forEach(p => { p.y += dt * (.05 + p.z * .09); p.s += dt; if(p.y > 1.04){ p.y = -.04; p.x = R() * 1.2 - .1; } x.globalAlpha = (.3 + p.z * .6) * mix; x.beginPath(); x.arc((p.x + Math.sin(p.s * .8) * .012) * W - (o.wind || 0) * p.y * 1.2, p.y * H, .9 + p.z * 2.3, 0, 7); x.fill(); }); }
      if(o.k === 'storm'){ if(t > next){ next = t + 6 + R() * 5; const bx = W * (.12 + R() * .3); let X = bx, Y = 0; bolt = {t, L: [[X, Y]]}; while(Y < H * .72){ X += (R() - .5) * 34; Y += 12 + R() * 18; bolt.L.push([X, Y]); } }
        if(bolt){ const a = Math.max(0, 1 - (t - bolt.t) / .7); if(!a) bolt = 0; else { x.globalAlpha = a * .16; x.fillStyle = '#e8efff'; x.fillRect(0, 0, W, H); x.globalAlpha = a; x.strokeStyle = '#f4f7ff'; x.lineJoin = 'round'; [[5, .22], [1.6, 1]].forEach(([w, q]) => { x.globalAlpha = a * q; x.lineWidth = w; x.beginPath(); bolt.L.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }); } } }
      x.globalAlpha = 1; };
    /* حدود ۳۰ قاب در ثانیه بس است و گوشی را گرم نمی‌کند */
    const step = now => { raf = 0; if(off || !cv.isConnected) return; raf = requestAnimationFrame(step); if(now - last < 30 || document.hidden || !cv.offsetParent) return; const dt = Math.min(.06, (now - last) / 1000); last = now; t += dt; mix = Math.min(1, mix + dt * 1.8); if(fit()) draw(dt); };
    const once = () => { t = 4; if(fit()) draw(0); };
    if(still) requestAnimationFrame(once); else { mix = 0; raf = requestAnimationFrame(step); }
    return {set(n){ const ch = n.k !== o.k; o = n; if(ch){ bolt = 0; next = t + 1.2; if(W) seed(); if(!still) mix = 0; } if(still) once(); }, stop(){ off = true; cancelAnimationFrame(raf); }}; }
