/* تصمیم سرور (access_positions.sql) در برابر تصمیم خود برنامه، با سمت‌ها و اجازه‌های تصادفی. PostgreSQL محلی می‌خواهد؛ جزو run.sh نیست.
   یک خوشهٔ موقت ساخته و پاک می‌شود. استفاده: node tools/test/access-sql.js http://localhost:PORT/index.html [تعداد جهان‌ها] */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright'), { install } = require('./mock.js');
const ROOT = path.join(__dirname, '../..'), URL_ = process.argv[2], N = +(process.argv[3] || 12), BIN = process.env.PGBIN || '/usr/lib/postgresql/16/bin', rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'pmsql-')), asPg = process.getuid && process.getuid() === 0, run = (c, a, o) => asPg ? execFileSync('runuser', ['-u', 'postgres', '--', c, ...a], o) : execFileSync(c, a, o);
const psql = q => run('psql', ['-h', D, '-p', '5599', '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-f', '-'], {input: q, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1 << 28, encoding: 'utf8'});
const STUB = `create role anon; create role authenticated;
create table people(name text, role text, level int, active boolean default true); create table lists(id bigserial, kind text, value text, project_id text default 'p1', unique(kind, value, project_id));
create function pm_me() returns text language sql stable as $$ select nullif(current_setting('t.me', true), '') $$;
create function pm_project() returns text language sql stable security definer as $$ select nullif(current_setting('t.pj', true), '') $$;
create function pm_is_admin() returns boolean language sql stable security definer as $$ select coalesce((select level = 1 from public.people where name = public.pm_me()), false) $$;
create function pm_level() returns int language sql stable security definer as $$ select coalesce((select level from public.people where name = public.pm_me()), 3) $$;
create function _pm_drop_policies(t text) returns void language plpgsql as $$ declare r record; begin for r in select policyname from pg_policies where tablename = t loop execute format('drop policy %I on public.%I', r.policyname, t); end loop; end $$;
create table designs(id int, discipline text); create table statements(id int); create table letters(id int); create table contracts(id int); create table minutes(id int);
alter table lists enable row level security; create policy r on lists for select using (true); grant all on all tables in schema public to authenticated; grant all on all sequences in schema public to authenticated;
create function mat(ks text[], df jsonb, ps text[]) returns text language plpgsql as $$ declare o text := ''; a text; k text; begin foreach a in array ps loop perform set_config('t.me', a, true);
  foreach k in array ks loop o := o || case when public.pm_can(k, array(select x::int from jsonb_array_elements_text(df->k->0) x), array(select jsonb_array_elements_text(df->k->1))) then '1' else '0' end; end loop; end loop; return o; end $$;
`;
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";
(async () => {
  let bad = 0; const fail = (m, x) => { bad++; if(bad < 12) console.log('✗ ' + m, x || ''); };
  if(asPg) execFileSync('chown', ['postgres', D]); run(BIN + '/initdb', ['-D', D + '/d', '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8'], {stdio: 'ignore'});
  run(BIN + '/pg_ctl', ['-D', D + '/d', '-w', '-l', D + '/log', '-o', '-p 5599 -k ' + D + ' -c listen_addresses= -c fsync=off', 'start'], {stdio: 'ignore'});
  const b = await chromium.launch();
  try{
    psql(STUB + rd('security_docs.sql')); const sc = rd('scale.sql'); psql(sc.slice(sc.indexOf('create or replace function public._pm_js'), sc.indexOf('create or replace function public._pm_reg_guard')));
    const p = await (await b.newContext()).newPage(); await install(p);
    await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); });
    await p.goto(URL_); await p.waitForFunction(() => typeof window.accOpenAt === 'function' && window.__listsSrv, null, {timeout: 30000});
    const W = await p.evaluate(([n, sd]) => { let s = sd; const R = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = L => L[R() * L.length | 0];
      /* اجازه‌های PERM_SAME فقط در برنامه‌اند و هیچ قانون سروری آن‌ها را نمی‌پرسد */
      const caps = PERM_CAPS.map(c => c.k).filter(k => !PERM_SAME[k]), cat = OG_DEF.map(x => x.n).concat(OG_LIB.flatMap(x => x[1].map(y => y[0])).slice(0, 25)), ms = ACC_MODULES.map(x => x[0]), out = [], sfx = pid => pid === 'p1' ? '' : '@' + pid;
      window.pjGateCheck = () => {}; ogUsedRoles = () => U; let U = []; window.listNames = () => [];
      for(let i = 0; i < n; i++){ const pid = i % 3 === 2 ? 'p2x' : 'p1', set = i % 4 !== 0, L = {}, add = (k, v) => (L[k] = L[k] || []).push(v), P = [];
        const names = cat.filter(() => R() < .35).concat(['ناظر مقیم ویژه', 'کارشناس تأسیسات برقی']);
        names.slice(0, 26).forEach((x, j) => P.push({n: (j % 2 ? 'آقای شخص ' : 'خانم شخص ') + j, role: j % 9 === 8 ? '' : x, level: R() < .15 ? 4 : pick([2, 3, 5, 6, 7])}));
        const lib = R() < .5; add('پروژه', pid + '¦' + JSON.stringify({name: 'x', posLib: lib, posDel: [cat[cat.length - 1]]}));
        if(pid !== 'p1') P.forEach(x => add('عضو پروژه', [pid, x.n, x.role, x.level, 'فعال', ''].join('¦')));
        names.concat(['سمت ساختگی']).forEach(x => { if(R() < .5) return; const o = {tier: 3}; if(R() < .5) o.up = R() < .9 ? pick(names) : 'نیست'; if(R() < .2) o.inh = false;
          if(set){ o.ms = ms.filter(() => R() < .4); if(R() < .5){ o.mu = {}; ms.forEach(m => { if(R() < .4) o.mu[m] = R() < .2 ? '' : R() < .1 ? 'نیست' : pick(names); }); } } add('سمت سازمانی', x + '¦' + JSON.stringify(o)); });
        caps.forEach(k => { if(R() < .6) add('دسترسی نقش', k + sfx(pid) + '=' + Array.from({length: R() * 5 | 0}, () => R() < .85 ? pick(names) : pick(['طراح', 'ناظر', 'فنی'])).join('|')); });
        P.forEach(x => { if(R() < .3) add('دسترسی فرد', x.n + '¦' + pick(caps) + sfx(pid) + '=' + (R() < .5 ? 1 : 0)); if(R() < .1) add('حساب طرف', x.n + '¦شرکت الف¦cons'); });
        ms.forEach(m => { if(R() < .3) add('دسترسی: بخش', m + (R() < .3 ? '@emp' : '') + '¦' + JSON.stringify(R() < .3 ? {mgr: [P[0].n], exp: [P[1].n]} : {s: [{id: '1', t: 'م', k: pick(['mgr', 'lead', 'exp', 'view']), p: [pick(P).n]}]})); });
        /* همان ورودی به برنامه */
        try{ localStorage.setItem('siteLogM.project.v1', pid); }catch(e){} PJ.cur = pid; pjLoad(L); PJ.cur = pid; PJ_OFF = new Set(); U = Array.from(new Set(P.map(x => elecNorm(x.role)).filter(Boolean)));
        peopleRows = P.map(x => ({name: x.n, role: pid === 'p1' ? x.role : 'مهندس اجرا', level: pid === 'p1' ? x.level : 3, active: true}));
        ogLoad(L); acc.sec = new Map((L['دسترسی: بخش'] || []).map(v => [v.split('¦')[0], JSON.parse(v.split('¦')[1])])); extLoad(L); permMap = null; permLoad(L); ogDescC = null;
        const ix = ogIx(); let ui = '', st = ''; P.forEach(x => { const rl = roleOf(x.n), ext = !!window.extPartyOf(x.n); caps.forEach(k => { const c = capSec(ACC_CAP, k), t = permTraceUser(x.n, k), ov = permUserOf(x.n, k);
          ui += t.on ? 1 : 0; st += ext ? 'e' : ov != null ? 'o' : c && posIsSet(ix, rl, c.m) ? 's' : t.by === 'role' || t.by === 'inh' ? 'r' : t.by === 'team' ? 't' : '-'; }); });
        out.push({pid, L, P, people: peopleRows, ui, st, set}); }
      return {caps, out, df: Object.fromEntries(PERM_CAPS.filter(c => !PERM_SAME[c.k]).map(c => [c.k, [c.def, PERM_ROLE_DEF[c.k] || []]]))}; }, [N, +(process.env.SEED || 20261222)]);
    const load = w => 'truncate people, lists; insert into people(name, role, level) values ' + w.people.map(x => `(${lit(x.name)},${lit(x.role)},${x.level})`).join(',') + '; insert into lists(kind, value, project_id) values '
      + Object.entries(w.L).flatMap(([k, V]) => V.map(v => `(${lit(k)},${lit(v)},${lit(/^(سمت سازمانی|حساب طرف|دسترسی: بخش)$/.test(k) ? w.pid : '*')})`)).join(',') + ' on conflict do nothing;';
    const ask = w => 'begin;' + load(w) + `set local t.pj = ${lit(w.pid)}; select 'M' || mat(array[${W.caps.map(lit).join(',')}], ${lit(JSON.stringify(W.df))}::jsonb, array[${w.P.map(x => lit(x.n)).join(',')}]); commit;`;
    const go = () => psql(W.out.map(ask).join('\n')).split('\n').filter(x => x[0] === 'M').map(x => x.slice(1));
    const old = go(); const F = rd('access_positions.sql'); psql(F); psql(F); const now = go(); let n = 0, set = 0, inh = 0;
    W.out.forEach((w, i) => { const P = w.P.length, K = W.caps.length; for(let j = 0; j < P * K; j++){ n++; const u = w.ui[j], v = now[i][j], o = old[i][j], s = w.st[j], at = () => JSON.stringify([w.pid, w.P[j / K | 0], W.caps[j % K], 'ui' + u, 'old' + o, 'new' + v, s]);
      if(s === 's'){ set++; if(u !== v) fail('بخش تنظیم‌شده', at()); }
      else if(s === 'o'){ if(u !== v && !(u === '1' && v === '0')) fail('استثنای فردی', at()); }
      else if(s === 'r'){ if(o !== v) inh++; if(v !== '1') fail('اجازهٔ سمت', at()); }
      else if(!w.set && w.pid === 'p1' && o !== v && !(s === 't' && u === v)) fail('تغییر ناخواسته', at()); } });
    /* قانون‌ها: سند یک بار حساب می‌شود، ردیف سمت فقط با مدیر، تابع‌های داخلی بسته */
    const q = psql(`select count(*) from pg_policies where policyname = 'pm doc' and qual like '%SELECT%pm_can%' and with_check like '%SELECT%pm_can%'`).trim(); if(q !== '5') fail('قانون سند سریع نشد', q);
    psql(`truncate people, lists, statements; insert into people values ('م', 'مدیریت پروژه', 1), ('ع', 'مهندس اجرا', 3), ('ق', 'امور قراردادی', 3); insert into statements select generate_series(1, 5000);
      insert into lists(kind, value) values ('سمت سازمانی', 'امور قراردادی¦{"ms":["contract"]}'), ('دسترسی نقش', 'doc.statement=امور قراردادی'), ('سمت سازمانی', 'مهندس اجرا¦{"ms":["contract"]}');`);
    const as = (me, x) => { try{ return psql(`set role authenticated; set t.me = ${lit(me)}; set t.pj = 'p1'; ${x}`).trim(); }catch(e){ return 'ERR ' + String(e.stderr || e).slice(0, 160); } };
    [['ق', 'select count(*) from statements', '5000'], ['ع', 'select count(*) from statements', '0'], ['ع', `insert into lists(kind, value) values ('سمت سازمانی', 'مهندس اجرا¦{}')`, /row-level security/],
     ['ع', `delete from lists where kind = 'سمت سازمانی'; reset role; select count(*) from lists where kind = 'سمت سازمانی'`, '2'], ['م', `insert into lists(kind, value) values ('سمت سازمانی', 'تازه¦{}'); select 'ok'`, 'ok'], ['ع', 'select _pm_acc_def()', /permission denied/]]
      .forEach(([me, x, w]) => { const r = as(me, x); if(w instanceof RegExp ? !w.test(r) : r !== w) fail('قانون: ' + x, r); });
    console.log('access-sql: ' + n + ' مقایسه (' + set + ' در بخش تنظیم‌شده، ' + inh + ' اجازهٔ تازه‌شناخته)، ' + bad + ' خطا');
  } finally { await b.close(); run(BIN + '/pg_ctl', ['-D', D + '/d', '-m', 'immediate', 'stop'], {stdio: 'ignore'}); fs.rmSync(D, {recursive: true, force: true}); }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗', String(e.stderr || e.stack || e).slice(0, 1500)); process.exit(1); });
