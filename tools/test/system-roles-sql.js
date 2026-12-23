/* سه نقش سامانه روی سرور (system_roles.sql) با PostgreSQL محلی. جزو run.sh نیست. استفاده: node tools/test/system-roles-sql.js */
require('./pgbox').test('system-roles-sql', 5596, (db, eq) => {
  const {sql, file, base, lit} = db;
  base(`create table nudges(id bigserial primary key, created_at timestamptz default now(), project_id text default 'p1', from_name text, to_name text, kind text, item_id text, title text, message text, seen boolean);
    insert into people values ('ریشه', '', 1), ('فنی', '', 6), ('مدیر۲', '', 3), ('عادی', '', 3), ('ویراستار', 'کارشناس', 3), ('سطح۲', '', 2);
    insert into lists(kind, value, project_id) values ('مدیر اصلی سامانه', 'ریشه', '*'), ('پروژه', 'p1¦{"name":"یک","status":"طراحی"}', '*'), ('پروژه', 'p2¦{"name":"دو","status":"طراحی"}', '*'),
      ('عضو پروژه', 'p2¦مدیر۲¦مدیر پروژه¦1¦فعال¦ریشه', '*'), ('عضو پروژه', 'p2¦عادی¦کارشناس¦3¦فعال¦ریشه', '*'), ('عضو پروژه', 'p2¦ویراستار¦کارشناس¦3¦فعال¦ریشه', '*'), ('دسترسی فرد', 'ویراستار¦pj.edit@p2=1', '*');
    insert into nudges(kind, title, project_id) values ('خطای برنامه', 'الف', 'p1'), ('خطای برنامه', 'ب', 'p2'), ('پیام', 'خصوصی', '*');`);
  ['security_docs.sql', 'scale.sql', 'project.sql'].forEach(f => { try{ file(f); }catch(e){} });
  sql(`create or replace function pm_project() returns text language sql stable security definer as $$ select coalesce(nullif(current_setting('t.pj', true), ''), 'p1') $$`);
  sql(`drop policy if exists base on lists; drop policy if exists r on lists; create policy r on lists for select using (true)`);
  ['system_owner.sql', 'access_sections.sql', 'access_positions.sql', 'system_roles.sql', 'system_roles.sql'].forEach(file);
  const as = (me, pj, q) => { try{ return sql(`set role authenticated; set t.me = ${lit(me)}; set t.pj = ${lit(pj)}; ${q}`); }catch(e){ return /فقط مدیر پروژه/.test(String(e.stderr)) ? 'مرحله' : 'ERR'; } };
  const add = (me, pj, k, v, own) => as(me, pj, `insert into lists(kind, value, project_id) values (${lit(k)}, ${lit(v)}, ${lit(own || pj)}); select 'ok'`), del = (me, pj, w) => as(me, pj, `with x as (delete from lists where ${w} returning 1) select count(*) from x`);
  const T = 'پشتیبان فنی سامانه', V = 'نسخهٔ سایت', M = 'حالت نگهداری', R = 'قوانین سامانه';
  eq('پشتیبان فنی را فقط مدیر اصلی می‌گذارد', [add('فنی', 'p1', T, 'فنی', '*'), add('مدیر۲', 'p2', T, 'مدیر۲', '*'), add('سطح۲', 'p1', T, 'سطح۲', '*'), add('ریشه', 'p1', T, 'فنی', '*')], ['ERR', 'ERR', 'ERR', 'ok']);
  eq('نسخه و نگهداری برای همه: پشتیبان فنی بله، دیگران نه', [add('فنی', 'p1', V, 'all¦{"b":"1"}', '*'), add('فنی', 'p2', M, 'cfg¦{"on":true}', '*'), add('مدیر۲', 'p2', M, 'cfg¦{"on":1}', '*'), add('عادی', 'p1', M, 'cfg¦{"on":2}')], ['ok', 'ok', 'ERR', 'ERR']);
  eq('پشتیبان فنی به تنظیم، اجازه و پروژه دست نمی‌زند', [add('فنی', 'p1', R, 'cfg¦{}'), add('فنی', 'p1', 'دسترسی فرد', 'فنی¦users.manage=1', '*'), add('فنی', 'p1', 'پروژه', 'p1¦{"name":"x"}', '*'), add('فنی', 'p1', 'سمت سازمانی', 'x¦{}')], ['ERR', 'ERR', 'ERR', 'ERR']);
  eq('مدیر پروژه: تنظیم‌های پروژهٔ خودش', [add('مدیر۲', 'p2', R, 'cfg¦{"v":{"pjPhaseBy":"adm"}}'), add('مدیر۲', 'p2', 'ماژول‌های پروژه', 'cfg¦{}'), add('مدیر۲', 'p2', M, 'cfg¦{"on":true}'), add('مدیر۲', 'p2', 'دسترسی: بخش', 'docs¦{}')], ['ok', 'ok', 'ok', 'ok']);
  eq('مدیر پروژه: پروژهٔ دیگر و کل سامانه نه', [add('مدیر۲', 'p1', R, 'cfg¦{}'), add('مدیر۲', 'p2', R, 'sys¦{}', '*'), add('مدیر۲', 'p2', R, 'cfg¦{}', '*'), add('عادی', 'p2', R, 'cfg¦{"a":1}'), del('مدیر۲', 'p2', `kind = '${M}' and project_id = '*'`)], ['ERR', 'ERR', 'ERR', 'ERR', '0']);
  eq('اجازهٔ تکی فقط با نشان همان پروژه', [add('مدیر۲', 'p2', 'دسترسی فرد', 'عادی¦qc.inspect@p2=1', '*'), add('مدیر۲', 'p2', 'دسترسی نقش', 'qc.inspect@p2=کارشناس', '*'), add('مدیر۲', 'p2', 'دسترسی فرد', 'مدیر۲¦users.manage=1', '*'), add('مدیر۲', 'p2', 'دسترسی فرد', 'مدیر۲¦users.manage=x@p2=1', '*'), add('مدیر۲', 'p2', 'دسترسی نقش', 'users.manage=@p2=x', '*'), add('عادی', 'p2', 'دسترسی فرد', 'عادی¦qc.request@p2=1', '*')], ['ok', 'ok', 'ERR', 'ERR', 'ERR', 'ERR']);
  eq('اعضای پروژه با مدیر همان پروژه', [add('مدیر۲', 'p2', 'عضو پروژه', 'p2¦نو¦¦3¦فعال¦', '*'), add('مدیر۲', 'p2', 'عضو پروژه', 'p3¦مدیر۲¦¦1¦فعال¦', '*'), add('عادی', 'p2', 'عضو پروژه', 'p2¦عادی¦¦1¦فعال¦', '*')], ['ok', 'ERR', 'ERR']);
  eq('مشخصات: دارندهٔ اجازه بله، مرحله نه؛ بی‌اجازه هیچ', [add('ویراستار', 'p2', 'پروژه', 'p2¦{"name":"دو۲","status":"طراحی"}', '*'), add('ویراستار', 'p2', 'پروژه', 'p2¦{"name":"دو۲","status":"اجرا"}', '*'), add('عادی', 'p2', 'پروژه', 'p2¦{"name":"نه","status":"طراحی"}', '*'), add('ویراستار', 'p2', 'پروژه', 'p1¦{"name":"نه","status":"طراحی"}', '*')], ['ok', 'مرحله', 'ERR', 'ERR']);
  eq('مرحله با مدیر پروژه و مدیر اصلی', [add('مدیر۲', 'p2', 'پروژه', 'p2¦{"name":"دو۲","status":"اجرا"}', '*'), add('ریشه', 'p1', 'پروژه', 'p2¦{"name":"دو۲","status":"تحویل"}', '*')], ['ok', 'ok']);
  eq('بی‌قانون، مثل قبل', [add('سطح۲', 'p1', 'پروژه', 'p1¦{"name":"یک","status":"اجرا"}', '*'), del('سطح۲', 'p1', `kind = 'پروژه' and value like '%"یک","status":"طراحی"%'`)], ['ok', '1']);
  const er = (me, pj) => as(me, pj, `select jsonb_array_length(pm_app_errors(null, 400))`); eq('خطاهای همهٔ پروژه‌ها فقط برای فنی و مدیر اصلی', [er('فنی', 'p1'), er('ریشه', 'p2'), er('مدیر۲', 'p2'), er('عادی', 'p1')], ['2', '2', 'ERR', 'ERR']);
  sql(`update people set active = false where name = 'فنی'`); eq('حساب بسته شد، نقش هم بسته', er('فنی', 'p1'), 'ERR');
});
