/* یک خوشهٔ موقت PostgreSQL برای آزمون فایل‌های SQL؛ در پایان پاک می‌شود. const db = require('./pgbox')(درگاه); db.sql(q)، db.file('x.sql')، db.as(نام, q)، db.close() */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), BIN = process.env.PGBIN || '/usr/lib/postgresql/16/bin';
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";
module.exports = port => {
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'pmsql-')), root = process.getuid && process.getuid() === 0, P = String(port), quiet = {stdio: 'ignore'};
  const run = (c, a, o) => root ? execFileSync('runuser', ['-u', 'postgres', '--', c, ...a], o) : execFileSync(c, a, o);
  const sql = q => run('psql', ['-h', D, '-p', P, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-f', '-'], {input: q, stdio: ['pipe', 'pipe', 'pipe'], encoding: 'utf8'}).trim();
  const close = () => { try{ run(BIN + '/pg_ctl', ['-D', D + '/d', '-m', 'immediate', 'stop'], quiet); }catch(e){} fs.rmSync(D, {recursive: true, force: true}); };
  try{ if(root) execFileSync('chown', ['postgres', D]); run(BIN + '/initdb', ['-D', D + '/d', '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8'], quiet);
    run(BIN + '/pg_ctl', ['-D', D + '/d', '-w', '-l', D + '/log', '-o', '-p ' + P + ' -k ' + D + ' -c listen_addresses= -c fsync=off', 'start'], quiet); }catch(e){ close(); throw e; }
  /* کمینهٔ پایگاه: افراد، فهرست‌ها، سندها و تابع‌های هویت؛ کاربر جاری با t.me تعیین می‌شود */
  const DOCS = ['statements', 'contracts', 'letters', 'designs'];
  const base = more => sql(`create role anon; create role authenticated;
    create table people(name text, role text, level int, active boolean default true); create table lists(id bigserial, kind text, value text, project_id text default 'p1', unique(kind, value, project_id));
    create function pm_me() returns text language sql stable as $$ select nullif(current_setting('t.me', true), '') $$;
    create function pm_project() returns text language sql stable security definer as $$ select 'p1'::text $$;
    create function pm_is_admin() returns boolean language sql stable security definer as $$ select coalesce((select level = 1 from public.people where name = public.pm_me()), false) $$;
    create function pm_level() returns int language sql stable security definer as $$ select coalesce((select level from public.people where name = public.pm_me()), 3) $$;
    create function pm_can(k text, def_lv int[], def_roles text[]) returns boolean language sql as 'select true'; create function pm_can(p_cap text, p_def int[]) returns boolean language sql as 'select true';
    ${more}
    do $$ declare t text; begin for t in select tablename from pg_tables where schemaname = 'public' and tablename <> 'people' loop
      execute format('alter table %I enable row level security', t); execute format('create policy base on %I for all using (true) with check (true)', t); end loop; end $$;
    grant all on all tables in schema public to authenticated; grant all on all sequences in schema public to authenticated;`);
  return {sql, close, lit, DOCS, base, file: f => sql(fs.readFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), 'utf8')),
    as: (me, q) => { try{ return sql(`set role authenticated; set t.me = ${lit(me)}; ${q}`); }catch(e){ return 'ERR'; } }};
};
/* اجرای یک آزمون: (db, eq) => …؛ گزارش و کد خروج */
module.exports.test = (name, port, f) => { let n = 0, bad = 0, db; const eq = (m, a, b) => { n++; if(JSON.stringify(a) !== JSON.stringify(b)){ bad++; console.log('✗ ' + m, JSON.stringify(a), '≠', JSON.stringify(b)); } };
  try{ db = module.exports(port); f(db, eq); console.log(name + ': ' + n + ' آزمون، ' + bad + ' خطا'); }catch(e){ bad++; console.error('✗', String(e.stderr || e.stack || e).slice(0, 1200)); } finally { if(db) db.close(); } process.exit(bad ? 1 : 0); };
