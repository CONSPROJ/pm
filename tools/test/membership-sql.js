/* درخواست دسترسی روی سرور (membership.sql) با PostgreSQL محلی: هر کس فقط درخواست خودش. جزو run.sh نیست. استفاده: node tools/test/membership-sql.js */
require('./pgbox').test('membership-sql', 5596, (db, eq) => {
  const {sql, file, as, base} = db, K = 'درخواست دسترسی';
  base(`insert into people values ('مدیر', '', 1), ('علی', 'دفتر فنی', 3), ('ناظر', '', 4);`);
  /* قاعدهٔ واقعی فهرست‌ها: «فقط مشاهده» چیزی ثبت نمی‌کند */
  sql(`drop policy base on lists; create policy "r" on lists for select using (true); create policy "w" on lists for insert with check (pm_level() not in (4, 6)); create policy "d" on lists for delete using (pm_level() not in (4, 6)); create policy "u" on lists for update using (pm_level() not in (4, 6))`);
  const ins = (me, k, v) => as(me, `insert into lists(kind, value) values ('${k}', '${v}'); select 'ok'`), del = (me, v) => as(me, `with x as (delete from lists where value = '${v}' returning 1) select count(*) from x`), see = me => as(me, `select count(*) from lists where kind = '${K}'`);
  eq('پیش از اجرا «فقط مشاهده» نمی‌تواند', ins('ناظر', K, 'ناظر¦{}'), 'ERR'); file('membership.sql'); file('membership.sql');
  eq('هر کس برای خودش', [ins('ناظر', K, 'ناظر¦{}'), ins('علی', K, 'علی¦{}')], ['ok', 'ok']);
  eq('به نام دیگری نه', [ins('ناظر', K, 'علی¦{"q":1}'), ins('علی', K, 'ناظر¦{"q":1}')], ['ERR', 'ERR']);
  eq('بقیهٔ فهرست‌ها مثل قبل', [ins('ناظر', 'واحد', 'x'), ins('علی', 'واحد', 'x')], ['ERR', 'ok']);
  eq('دیدن', ['مدیر', 'علی', 'ناظر'].map(see), ['2', '1', '1']);
  eq('بستن: خودش یا مدیر', [del('علی', 'ناظر¦{}'), del('ناظر', 'ناظر¦{}'), del('مدیر', 'علی¦{}')], ['0', '1', '1']);
});
