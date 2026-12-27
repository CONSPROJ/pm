/* ورود و متن کاربر (جزو run.sh):
   ۱) صفحهٔ ورود بی‌فهرست افراد کار کند (نام از سرور پرسیده شود) و پس از ورود فهرست بیاید
   ۲) متنی که کاربر وارد کرده هرگز به شکل کد به صفحه نرسد: به متن‌های آزاد سرور ساختگی یک برچسب آزمایشی اضافه و در همهٔ صحنه‌ها دنبالش می‌گردد
   استفاده: node tools/test/login.js http://localhost:PORT/index.html */
const { chromium } = require('playwright'), { install, tables } = require('./mock.js'), SC = require('./scenes.js'), URL_ = process.argv[2] || 'http://localhost:8765/index.html';
const J = (r, o) => r.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify(o)});
async function login(b, bad){
  const p = await (await b.newContext({viewport: {width: 1200, height: 800}})).newPage(), U = 'آقای آرش صدری'; p.on('pageerror', e => bad.push('ورود: ' + e.message)); await install(p);
  await p.route(/rest\/v1\/(people|rpc\/(pm_login_find|login_check|pm_whoami))/, async r => { const q = r.request(), u = q.url(), t = q.headers()['x-pm-token']; if(q.method() === 'OPTIONS') return r.fallback();
    if(/pm_login_find/.test(u)){ const k = JSON.parse(q.postData()).p_q.replace(/\s/g, ''); return J(r, tables.people.map(x => x.name).filter(n => n.replace(/\s/g, '').includes(k)).slice(0, 3)); }
    if(/login_check/.test(u)) return J(r, {ok: true, token: 't'.repeat(40), epoch: 0});
    if(/pm_whoami/.test(u)) return J(r, {v: 1, name: t ? U : null, admin: false, locked: true});
    return t ? r.fallback() : J(r, []); });
  await p.goto(URL_); await p.waitForTimeout(3500); await p.fill('#authSearch', 'صدری'); await p.waitForTimeout(1200);
  const L = await p.$$eval('#userList .user-btn:not(.hide)', A => A.map(x => x.dataset.user)); if(L.join() !== U){ bad.push('ورود: نام پیدا نشد ' + L); return; }
  await p.press('#authSearch', 'Enter'); await p.waitForTimeout(300); await p.fill('#userPassInput', 'abcd1234'); await p.click('#userPassGo'); await p.waitForFunction(() => (document.getElementById('userModal') || {}).hidden && (window.__peopleAll || []).length > 1, null, {timeout: 25000}).catch(() => {});   /* تا آمدن فهرست، نه زمان ثابت؛ شرط خط بعد همان است */
  const s = await p.evaluate(() => [document.getElementById('userModal').hidden, localStorage.getItem('siteLogM.user.v1'), (window.__peopleAll || []).length]); if(!s[0] || s[1] !== U || s[2] < 2) bad.push('ورود: پس از ورود ' + s); }
const INIT = () => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
  const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); };
  window.__hit = {}; window.__inj = 0; const NO = /^(id|.*_id|.*_at|at|.*date.*|level|role|review|status|st|kind|type|t|pay_status|amount|paid|engineer|owner|name|by|to|from_name|to_name|project.*|notify|reviewers.*|photos?|f|files?|url|revs|raw|k|m1|m2|month)$/;
  const mut = (o, p) => { if(Array.isArray(o)) return o.map(x => x && typeof x === 'object' ? mut(x, p) : x); const r = {}; for(const k in o){ const v = o[k];
    if(k === 'value' && typeof v === 'string' && v.includes('¦{')){ const i = v.indexOf('¦'); try{ r[k] = v.slice(0, i + 1) + JSON.stringify(mut(JSON.parse(v.slice(i + 1)), o.kind || p)); }catch(e){ r[k] = v; } }
    else if(typeof v === 'string' && v && k !== 'value' && !NO.test(k) && !/^[\d\s/.:,|-]*$/.test(v)){ r[k] = v + ' "\'><i data-xss="' + p + '.' + k + '"></i>'; window.__inj++; }
    else r[k] = v && typeof v === 'object' ? mut(v, p) : v; } return r; };
  const of = window.fetch; window.fetch = async function(u){ const res = await of.apply(this, arguments), m = /rest\/v1\/([\w/]+)/.exec(String(u && u.url || u)); if(!m || !res.ok) return res;
    try{ const j = JSON.parse(await res.clone().text()); return j && typeof j === 'object' ? new Response(JSON.stringify(mut(j, m[1])), {status: res.status, headers: res.headers}) : res; }catch(e){ return res; } };
  new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(n => { if(n.nodeType !== 1) return; (n.matches('[data-xss]') ? [n] : Array.from(n.querySelectorAll('[data-xss]'))).forEach(e => { window.__hit[e.dataset.xss] = window.__sc; }); }))).observe(document, {childList: true, subtree: true}); };
async function text(b, bad, i, n){
  const p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage(); await install(p); await p.addInitScript(INIT); await p.goto(URL_); await p.waitForTimeout(6000);
  for(const [j, s] of SC.entries()){ if(j % n !== i) continue; await p.evaluate(x => { window.__sc = x; }, s[0]); await p.evaluate(s[1]).catch(() => {}); await p.waitForTimeout(700); await p.keyboard.press('Escape').catch(() => {}); }
  const r = await p.evaluate(() => [window.__hit, window.__inj]); if(r[1] < 1000) bad.push('متن آزمایشی به صفحه نرسید: ' + r[1]); for(const k in r[0]) bad.push('متن کاربر بی‌محافظ در صفحه: ' + k + ' (' + r[0][k] + ')'); return r[1]; }
(async () => { const b = await chromium.launch(), bad = []; const R = await Promise.all([login(b, bad), text(b, bad, 0, 2), text(b, bad, 1, 2)]);
  bad.slice(0, 15).forEach(x => console.log('✗ ' + x)); console.log('login: ورود و ' + (R[1] + R[2]) + ' متن آزمایشی در ' + SC.length + ' صحنه، ' + bad.length + ' خطا'); await b.close(); process.exit(bad.length ? 1 : 0); })().catch(e => { console.error('✗', e.message); process.exit(1); });
