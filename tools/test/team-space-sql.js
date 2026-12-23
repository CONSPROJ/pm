/* فضای خصوصی تیم روی سرور (team_space.sql) با PostgreSQL محلی: فقط اعضای تیم. جزو run.sh نیست. استفاده: node tools/test/team-space-sql.js */
require('./pgbox').test('team-space-sql', 5595, (db, eq) => {
  const {sql, file, base, lit} = db, O = 'طرح نو', Q = 'سازهٔ شرق';
  base(`create table designs(id bigserial primary key, created_at timestamptz default now(), project_id text default 'p1', title text, number text, party text, engineer text, status text);
    create table tasks(id bigserial primary key, created_at timestamptz default now(), project_id text default 'p1', title text, note text, owner1 text, created_by text, doing boolean, done boolean, tasks text);
    insert into people values ('مدیر', '', 1), ('سرپرست', '', 6), ('طراح', '', 5), ('تازه', '', 5), ('سازه', '', 5), ('همکار', '', 3), ('بیرونی', '', 5);
    insert into lists(kind, value) values ('سازمان', '${O}¦{}'), ('عضو سازمان', '${O}¦سرپرست¦¦1'), ('حساب طرف', 'سرپرست¦${O}'), ('حساب طرف', 'طراح¦${O}'), ('حساب طرف', 'سازه¦${Q}');
    insert into lists(kind, value, project_id) values ('سازمان', '${O}¦{}', 'p2');`);
  sql(`create or replace function pm_project() returns text language sql stable security definer as $$ select coalesce(nullif(current_setting('t.pj', true), ''), 'p1') $$`);
  const as = (me, q, pj) => { try{ return sql(`set role authenticated; set t.me = ${lit(me)}; set t.pj = ${lit(pj || 'p1')}; ${q}`); }catch(e){ return 'ERR'; } };
  ['company_scope.sql', 'company_space.sql', 'co_docs.sql', 'org_space.sql'].forEach(file);
  sql(`insert into designs(title, engineer, co_space) values ('پلان', 'طراح', '${O}'), ('رسمی', 'طراح', null); insert into tasks(title, created_by, co_space, done) values ('کار', 'سرپرست', '${O}', null), ('کار پروژه', 'همکار', null, false)`);
  /* قاعدهٔ واقعی فهرست‌ها: «بیرونی» و «فقط مشاهده» چیزی ثبت نمی‌کنند؛ جز اعضای تیم خودشان */
  sql(`drop policy base on lists; create policy "r" on lists for select using (true); create policy "w" on lists for insert with check (pm_level() not in (4, 6)); create policy "d" on lists for delete using (pm_level() not in (4, 6)); create policy "u" on lists for update using (pm_level() not in (4, 6))`);
  file('team_space.sql'); file('team_space.sql');
  const n = (me, t, pj) => as(me, `select count(*) from ${t}`, pj);
  const add = (me, o, pj, who) => as(me, `insert into team_docs(co_space, project_id, title, engineer) values ('${o}', '${pj}', 'x', '${who || me}'); select 'ok'`, pj === '*' ? 'p1' : pj);
  const run = (me, q, pj) => as(me, `with x as (${q} returning 1) select count(*) from x`, pj);
  eq('رونوشت یک‌باره، بی‌تکرار و بی‌حذف', [sql('select count(*) from team_docs'), sql('select count(*) from team_tasks'), sql('select count(*) from designs')], ['1', '1', '2']);
  eq('سازمان تکراری یکی و سراسری', sql(`select string_agg(distinct project_id, ',') || count(*) from lists where kind = 'سازمان'`), '*1');
  eq('عضو وصل‌شده عضو ماند', sql(`select count(*) from lists where kind = 'عضو سازمان' and value = '${O}¦طراح¦¦0'`), '1');
  eq('فقط اعضای تیم می‌بینند', ['سرپرست', 'طراح', 'مدیر', 'همکار', 'سازه', 'بیرونی', ''].map(u => n(u, 'team_docs') + n(u, 'team_tasks')), ['11', '11', '00', '00', '00', '00', '00']);
  eq('عضو از پروژهٔ دیگر هم می‌بیند', n('طراح', 'team_docs', 'p2'), '1');
  eq('افزودن: بایگانی و پروژه بله؛ به نام دیگری، تیم دیگر و مدیر نه', [add('طراح', O, '*'), add('طراح', O, 'p2'), add('طراح', O, 'p1', 'سرپرست'), add('طراح', Q, 'p1'), add('مدیر', O, 'p1')], ['ok', 'ok', 'ERR', 'ERR', 'ERR']);
  eq('تیم بی‌سازمان: فقط همان پروژه', [add('سازه', Q, 'p1'), add('سازه', Q, 'p2'), add('سازه', Q, '*'), n('سازه', 'team_docs')], ['ok', 'ERR', 'ERR', '1']);
  as('مدیر', `insert into lists(kind, value) values ('حساب طرف', 'تازه¦${O}')`);
  eq('وصل کردن در پروژه، در تیم سازمان‌دار را باز نمی‌کند', [n('تازه', 'team_docs'), add('تازه', O, 'p1')], ['0', 'ERR']);
  eq('ویرایش و حذف', [run('سرپرست', `update team_docs set title = 'y' where project_id = '*'`), run('مدیر', `update team_docs set title = 'z'`), run('سازه', `delete from team_docs where co_space = '${O}'`), run('سرپرست', `delete from team_docs where project_id = 'p2'`)], ['1', '0', '0', '1']);
  sql(`insert into team_docs(co_space, title, engineer) values ('${O}', 'مال سرپرست', 'سرپرست')`);
  eq('عضو عادی مدرک دیگری را حذف نمی‌کند', run('طراح', `delete from team_docs where title = 'مال سرپرست'`), '0');
  const mem = (me, v) => as(me, `insert into lists(kind, value) values ('عضو سازمان', '${v}'); select 'ok'`);
  eq('اعضا فقط با سرپرست تیم', [mem('مدیر', O + '¦مدیر¦¦1'), mem('طراح', O + '¦بیرونی¦¦0'), run('مدیر', `delete from lists where kind = 'عضو سازمان'`), run('طراح', `update lists set value = '${O}¦طراح¦¦1' where value = '${O}¦طراح¦¦0'`), mem('سرپرست', O + '¦تازه¦¦0'), n('تازه', 'team_docs')], ['ERR', 'ERR', '0', '0', 'ok', '3']);
  eq('عضو تازه هم سراسری ثبت شد', sql(`select project_id from lists where value = '${O}¦تازه¦¦0'`), '*');
  sql(`update people set active = false where name = 'سرپرست'`);
  eq('حساب سرپرست بسته شد: مدیر سامانه سرپرست تازه می‌گذارد، بی‌آن‌که خودش ببیند', [mem('مدیر', O + '¦طراح¦¦1'), n('مدیر', 'team_docs'), mem('مدیر', O + '¦مدیر¦¦1')], ['ok', '0', 'ERR']);
  eq('ساختن تیم مستقل با یک درخواست', [as('مدیر', `insert into lists(kind, value) values ('سازمان', '${Q}¦{}'), ('عضو سازمان', '${Q}¦سازه¦¦1'), ('عضو سازمان', '${Q}¦بیرونی¦¦1'); select 'ok'`), n('بیرونی', 'team_docs')], ['ok', '1']);
});
