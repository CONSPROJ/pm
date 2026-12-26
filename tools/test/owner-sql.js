/* حساب واحد روی سرور (owner_accounts.sql) با PostgreSQL محلی: هر مالک فقط حساب خودش. جزو run.sh نیست. استفاده: node tools/test/owner-sql.js */
require('./pgbox').test('owner-sql', 5599, (db, eq) => {
  const {sql, file, as, lit, DOCS, base} = db, K = 'حساب واحد', J = JSON.stringify;
  base(`${DOCS.map(t => `create table ${t}(id serial, party text, status text);`).join('')} create table minutes(id serial, subject text, meet_date text, who text); create table tasks(id serial, assignee text);
    ${['activities', 'issues', 'workers', 'worker_daily', 'worker_changes', 'worker_ot', 'material_move', 'machines'].map(t => `create table ${t}(id serial);`).join('')}
    insert into people values ('مدیر', 'مدیریت پروژه', 1), ('فروش', 'کارشناس', 3), ('عادی', 'کارشناس', 3), ('مالک یک', '', 6), ('نماینده', '', 6), ('مالک فروشنده', '', 3);
    insert into lists(kind, value) values ('حساب طرف', 'نماینده¦شرکت آریا¦own'), ('حساب طرف', 'مالک فروشنده¦مالک فروشنده¦own'), ('دسترسی فرد', 'فروش¦sp.sale=1'), ('دسترسی فرد', 'مالک فروشنده¦sp.sale=1'), ('دسترسی فرد', 'عادی¦sp.sale=0'),
      ('کارت واحد', ${lit('501¦' + J({own: 'مالك یک، خانم احمدی'}))}), ('کارت واحد', ${lit('502¦' + J({own: 'شرکت آریا'}))}), ('کارت واحد', ${lit('503¦' + J({own: 'دیگری'}))}),
      ${['501', '502', '503', '504'].map(u => `('${K}', ${lit('r' + u + '¦' + J({u, k: 'rec', a: 5}))})`).join(', ')}, ('${K}', ${lit('s1¦' + J({u: '', n: 'شرکت آریا', k: 'rec', a: 9}))}), ('${K}', 'bad¦{');`);
  for(const f of ['company_scope.sql', 'doc_visibility.sql', 'access_positions.sql', 'party_access.sql', 'owner_accounts.sql', 'owner_accounts.sql']) file(f);
  const W = ['مدیر', 'فروش', 'عادی', 'مالک یک', 'نماینده', 'مالک فروشنده'], see = me => as(me, `select coalesce(string_agg(split_part(value, '¦', 1), ',' order by value), '') from lists where kind = '${K}'`), all = 'bad,r501,r502,r503,r504,s1';
  eq('دیدن: تیم فروش همه، مالک فقط خودش', W.map(see), [all, all, '', 'r501', 'r502,s1', '']);
  eq('ثبت فقط تیم فروش', W.map((w, i) => as(w, `insert into lists(kind, value) values ('${K}', ${lit('n' + i + '¦' + J({u: '501', k: 'rec', a: 1}))}); select 'ok'`)), ['ok', 'ok', 'ERR', 'ERR', 'ERR', 'ERR']);
  eq('مالک پرداخت خودش را پاک یا زیاد نمی‌کند', ['مالک یک', 'فروش'].map(w => as(w, `with x as (delete from lists where kind = '${K}' and value like 'r501%' returning 1) select count(*) from x`)), ['0', '1']);
  eq('فهرست‌های دیگر مثل قبل', [as('عادی', `select count(*) from lists where kind = 'کارت واحد'`), as('عادی', `insert into lists(kind, value) values ('واحد', 'x'); select 'ok'`)], ['3', 'ok']);
});
