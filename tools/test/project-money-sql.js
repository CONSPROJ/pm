/* مبلغ پروژه روی سرور (project_money.sql) با PostgreSQL محلی: فقط مدیر و مالی. جزو run.sh نیست. استفاده: node tools/test/project-money-sql.js */
require('./pgbox').test('project-money-sql', 5597, (db, eq) => {
  const {sql, file, base, lit} = db, K = 'مبلغ پروژه';
  base(`insert into people values ('ریشه', '', 1), ('مدیر۲', '', 3), ('مالی', 'حسابدار', 3), ('عادی', 'کارشناس', 3), ('مالی‌ویراستار', 'مدیر مالی', 3);
    insert into lists(kind, value, project_id) values ('مدیر اصلی سامانه', 'ریشه', '*'), ('پروژه', 'p2¦{"name":"دو","mny":"fin"}', '*'), ('عضو پروژه', 'p2¦مدیر۲¦مدیر پروژه¦1¦فعال¦ریشه', '*'), ('عضو پروژه', 'p2¦مالی¦حسابدار¦3¦فعال¦ریشه', '*'),
      ('عضو پروژه', 'p2¦عادی¦کارشناس¦3¦فعال¦ریشه', '*'), ('عضو پروژه', 'p2¦مالی‌ویراستار¦مدیر مالی¦3¦فعال¦ریشه', '*'), ('دسترسی فرد', 'مالی¦rep.cf@p2=1', '*'), ('دسترسی فرد', 'مالی‌ویراستار¦rep.cf@p2=1', '*'), ('دسترسی فرد', 'مالی‌ویراستار¦pj.edit@p2=1', '*'), ('دسترسی فرد', 'عادی¦pj.edit@p2=1', '*');`);
  ['security_docs.sql', 'scale.sql', 'project.sql'].forEach(f => { try{ file(f); }catch(e){} });
  sql(`create or replace function pm_project() returns text language sql stable security definer as $$ select coalesce(nullif(current_setting('t.pj', true), ''), 'p1') $$`);
  ['system_owner.sql', 'access_sections.sql', 'access_positions.sql', 'project_money.sql', 'project_money.sql'].forEach(file);
  const as = (me, pj, q) => { try{ return sql(`set role authenticated; set t.me = ${lit(me)}; set t.pj = ${lit(pj)}; ${q}`); }catch(e){ return 'ERR'; } };
  const add = (me, k, v) => as(me, 'p2', `insert into lists(kind, value, project_id) values (${lit(k)}, ${lit(v)}, 'p2'); select 'ok'`), see = me => as(me, 'p2', `select count(*) from lists where kind = '${K}'`), W = ['ریشه', 'مدیر۲', 'مالی‌ویراستار', 'مالی', 'عادی'];
  eq('ثبت: مدیر، و مالیِ دارای ویرایش مشخصات', W.map((w, i) => add(w, K, 'cfg¦{"amount":"' + i + '"}')), ['ok', 'ok', 'ok', 'ERR', 'ERR']);
  eq('دیدن: مدیر و مالی', W.map(see), ['3', '3', '3', '3', '0']);
  eq('پاک کردن', ['عادی', 'مالی', 'مدیر۲'].map(w => as(w, 'p2', `with x as (delete from lists where kind = '${K}' and value like '%"0"%' returning 1) select count(*) from x`)), ['0', '0', '1']);
  eq('مشخصات پروژه و فهرست‌های دیگر مثل قبل', [as('عادی', 'p2', `select count(*) from lists where kind = 'پروژه'`), add('عادی', 'واحد', 'x')], ['1', 'ok']);
});
