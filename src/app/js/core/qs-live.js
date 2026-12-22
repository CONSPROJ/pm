  /* جست‌وجوی سریع برای فهرست‌های بلند سلکتور («.a, .b, .c, …») که پویش‌های سراسری مدام تکرار می‌کنند و بیشترشان
     در صفحهٔ فعلی نیستند. نتیجه همیشه همان document.querySelectorAll(sel) است: نام هر کلاسی که تا حالا به صفحه آمده
     نگه داشته می‌شود و تکه‌هایی که کلاسشان هرگز نیامده یا idشان نیست کنار می‌روند. فهرست فقط بزرگ می‌شود (کلاس رفته
     ضرری ندارد، فقط کمی کندتر) و پیش از هر جست‌وجو با تغییرهای همان لحظه (takeRecords) تازه می‌شود. */
  const qsLive = (() => {
    const PARTS = new Map();
    /* کاماهای بیرون از پرانتز و کروشه */
    const split = s => { const o = []; let d = 0, a = 0; for(let i = 0; i < s.length; i++){ const c = s[i]; if(c === '(' || c === '[') d++; else if(c === ')' || c === ']') d--; else if(c === ',' && !d){ o.push(s.slice(a, i)); a = i + 1; } } o.push(s.slice(a)); return o.map(x => x.trim()).filter(Boolean); };
    /* آنچه تکه حتماً لازم دارد؛ داخل :is()، :not() و [ویژگی] حساب نمی‌شود */
    const need = p => { let q = p; while(/\([^()]*\)/.test(q)) q = q.replace(/\([^()]*\)/g, ''); q = q.replace(/\[[^\]]*\]/g, ''); return {p, c: (q.match(/\.[\w-]+/g) || []).map(x => x.slice(1)), i: (q.match(/#[\w-]+/g) || []).map(x => x.slice(1))}; };
    const have = new Set(), seen = new Set(); let mo = null;
    const add = e => { const k = e.getAttribute('class'); if(!k || seen.has(k)) return; seen.add(k); k.split(/\s+/).forEach(x => have.add(x)); };
    const absorb = R => { for(const m of R){ if(m.type === 'attributes') add(m.target); else for(const n of m.addedNodes) if(n.nodeType === 1){ add(n); if(n.firstElementChild) n.querySelectorAll('[class]').forEach(add); } } };
    const fresh = () => { if(mo) return absorb(mo.takeRecords()); mo = new MutationObserver(absorb); mo.observe(document, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']}); document.querySelectorAll('[class]').forEach(add); };
    return sel => {
      let L = PARTS.get(sel); if(!L){ L = split(sel).map(need); PARTS.set(sel, L); }
      fresh();
      const on = L.filter(x => x.c.every(k => have.has(k)) && x.i.every(k => document.getElementById(k)));
      return on.length ? document.querySelectorAll(on.length === L.length ? sel : on.map(x => x.p).join(',')) : [];
    };
  })();
