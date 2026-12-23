/* نقش طرف‌های پروژه روی سرور (party_access.sql) با PostgreSQL محلی: چه کسی چند ردیف می‌بیند و چه اجازه‌ای دارد. جزو run.sh نیست.
   یک خوشهٔ موقت ساخته و پاک می‌شود. استفاده: node tools/test/party-sql.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), BIN = process.env.PGBIN || '/usr/lib/postgresql/16/bin', PORT = '5598', rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'pmpty-')), root = process.getuid && process.getuid() === 0, run = (c, a, o) => root ? execFileSync('runuser', ['-u', 'postgres', '--', c, ...a], o) : execFileSync(c, a, o);
const psql = q => run('psql', ['-h', D, '-p', PORT, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-f', '-'], {input: q, stdio: ['pipe', 'pipe', 'pipe'], encoding: 'utf8'}).trim();
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";
let n = 0, bad = 0; const eq = (m, a, b) => { n++; if(JSON.stringify(a) !== JSON.stringify(b)){ bad++; console.log('✗ ' + m, JSON.stringify(a), '≠', JSON.stringify(b)); } };
try{
  if(root) execFileSync('chown', ['postgres', D]); run(BIN + '/initdb', ['-D', D + '/d', '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8'], {stdio: 'ignore'});
  run(BIN + '/pg_ctl', ['-D', D + '/d', '-w', '-l', D + '/log', '-o', '-p ' + PORT + ' -k ' + D + ' -c listen_addresses= -c fsync=off', 'start'], {stdio: 'ignore'});
  const DOCS = ['statements', 'contracts', 'letters', 'designs'], SITE = ['activities', 'issues', 'workers', 'worker_daily', 'worker_changes', 'worker_ot', 'material_move', 'machines'];
  psql(`create role anon; create role authenticated;
    create table people(name text, role text, level int, active boolean default true); create table lists(id bigserial, kind text, value text, project_id text default 'p1', unique(kind, value, project_id));
    create function pm_me() returns text language sql stable as $$ select nullif(current_setting('t.me', true), '') $$;
    create function pm_project() returns text language sql stable security definer as $$ select 'p1'::text $$;
    create function pm_is_admin() returns boolean language sql stable security definer as $$ select coalesce((select level = 1 from public.people where name = public.pm_me()), false) $$;
    create function pm_level() returns int language sql stable security definer as $$ select coalesce((select level from public.people where name = public.pm_me()), 3) $$;
    create function pm_can(k text, def_lv int[], def_roles text[]) returns boolean language sql as 'select true'; create function pm_can(p_cap text, p_def int[]) returns boolean language sql as 'select true';
    ${DOCS.map(t => `create table ${t}(id serial, party text, status text);`).join('')} create table minutes(id serial, subject text, meet_date text, who text); create table tasks(id serial, assignee text);
    ${SITE.map(t => `create table ${t}(id serial); insert into ${t} default values;`).join('')}
    ${DOCS.concat('minutes', 'tasks', SITE, 'lists').map(t => `alter table ${t} enable row level security; create policy base on ${t} for all using (true) with check (true);`).join('')}
    grant all on all tables in schema public to authenticated; grant all on all sequences in schema public to authenticated;
    insert into people values ('مدیر', 'مدیریت پروژه', 1), ('کارشناس', 'دفتر فنی', 3), ('نماینده', '', 6), ('پیمانکار', '', 8);
    insert into lists(kind, value) values ('حساب طرف', 'نماینده¦شرکت آریا¦emp'), ('حساب طرف', 'پیمانکار¦شرکت نوین¦ctr');
    ${DOCS.map(t => `insert into ${t}(party, status) values ('شرکت آریا', 'x'), ('شرکت نوین', 'x'), ('دیگری', 'x');`).join('')}
    insert into minutes(who) values ('نماینده'), ('دیگری'); insert into tasks(assignee) values ('نماینده'), ('پیمانکار'), ('دیگری');`);
  for(const f of ['company_scope.sql', 'doc_visibility.sql', 'access_positions.sql']) psql(rd(f));
  const T = DOCS.concat('minutes', 'tasks', 'activities', 'machines'), as = (me, q) => { try{ return psql(`set role authenticated; set t.me = ${lit(me)}; ${q}`); }catch(e){ return 'ERR'; } };
  const see = me => as(me, 'select ' + T.map(t => `(select count(*) from ${t})`).join("||','||")), can = (me, k) => as(me, `select pm_can(${lit(k)}, array[2,3,6])`);
  const rules = o => psql(`delete from lists where kind = 'قوانین سامانه'; ` + (o ? `insert into lists(kind, value) values ('قوانین سامانه', ${lit('cfg¦' + JSON.stringify({v: o}))});` : ''));
  /* پیمانکاری که نوعش فقط روی حساب ثبت شده پیش از این فایل «مشاور» شمرده می‌شد و نقشه‌های در حال بررسی را می‌دید؛ حالا مثل برنامه */
  const ALL = '3,3,3,3,2,3,1,1', EMP = '1,1,1,3,1,1,0,0', CTR = '1,1,1,1,0,1,0,0', four = () => ['مدیر', 'کارشناس', 'نماینده', 'پیمانکار'].map(see); eq('پیش از اجرا', four(), [ALL, ALL, EMP, '1,1,1,3,0,1,0,0']);
  const c0 = can('نماینده', 'doc.statement'); psql(rd('party_access.sql')); psql(rd('party_access.sql'));
  eq('بی‌تنظیم هیچ چیز عوض نمی‌شود', [four(), can('نماینده', 'doc.statement')], [[ALL, ALL, EMP, CTR], c0]);
  rules({'coScope.emp': 'all', 'coCaps.emp': 'doc.statement,doc.letter'});
  eq('راهبر کل پروژه را می‌بیند', see('نماینده'), ALL); eq('طرف‌های دیگر نه', see('پیمانکار'), CTR); eq('تیم اصلی مثل قبل', see('کارشناس'), ALL);
  eq('اجازه‌ها دقیقاً فهرست خودش', ['doc.statement', 'doc.contract', 'write.hse'].map(k => can('نماینده', k)), ['t', 'f', 'f']); eq('طرف دیگر بی‌تغییر', can('پیمانکار', 'doc.contract'), 't');
  eq('ثبت سند طرف دیگر', [as('نماینده', `insert into letters(party) values ('دیگری') returning 1`), as('پیمانکار', `insert into letters(party) values ('دیگری') returning 1`)], ['1', 'ERR']); psql(`delete from letters where id > 3`);
  psql(`insert into lists(kind, value) values ('دسترسی فرد', 'نماینده¦doc.statement=0')`); eq('استثنای فردی مقدم است', can('نماینده', 'doc.statement'), 'f');
  rules({'docVis.contract.emp': 'none', 'docVis.statement.emp': 'all', 'coDraft.emp': '0'}); eq('دید هر سند', see('نماینده'), '3,0,1,1,1,1,0,0');
  rules(null); psql(`insert into lists(kind, value, project_id) values ('قوانین سامانه', ${lit('sys¦' + JSON.stringify({v: {'coScope.ctr': 'all'}}))}, '*')`); eq('پیش‌فرض همهٔ پروژه‌ها', see('پیمانکار'), ALL);
  psql(`insert into lists(kind, value) values ('قوانین سامانه', ${lit('cfg¦' + JSON.stringify({v: {'coScope.ctr': 'own'}}))})`); eq('پروژه بر پیش‌فرض مقدم است', see('پیمانکار'), CTR);
  eq('تابع‌های داخلی بسته', as('پیمانکار', `select _pm_rule('coScope.ctr')`), 'ERR');
  console.log('party-sql: ' + n + ' آزمون، ' + bad + ' خطا');
} catch(e){ bad++; console.error('✗', String(e.stderr || e.stack || e).slice(0, 1200)); }
finally { try{ run(BIN + '/pg_ctl', ['-D', D + '/d', '-m', 'immediate', 'stop'], {stdio: 'ignore'}); }catch(e){} fs.rmSync(D, {recursive: true, force: true}); }
process.exit(bad ? 1 : 0);
