/* نقش طرف‌های پروژه روی سرور (party_access.sql) با PostgreSQL محلی: چه کسی چند ردیف می‌بیند و چه اجازه‌ای دارد. جزو run.sh نیست.
   یک خوشهٔ موقت ساخته و پاک می‌شود. استفاده: node tools/test/party-sql.js */
require('./pgbox').test('party-sql', 5598, (db, eq) => {
  const {sql, file, as, lit, DOCS} = db, SITE = ['activities', 'issues', 'workers', 'worker_daily', 'worker_changes', 'worker_ot', 'material_move', 'machines'];
  db.base(`${DOCS.map(t => `create table ${t}(id serial, party text, status text);`).join('')} create table minutes(id serial, subject text, meet_date text, who text); create table tasks(id serial, assignee text);
    ${SITE.map(t => `create table ${t}(id serial); insert into ${t} default values;`).join('')}
    insert into people values ('مدیر', 'مدیریت پروژه', 1), ('کارشناس', 'دفتر فنی', 3), ('نماینده', '', 6), ('پیمانکار', '', 8);
    insert into lists(kind, value) values ('حساب طرف', 'نماینده¦شرکت آریا¦emp'), ('حساب طرف', 'پیمانکار¦شرکت نوین¦ctr');
    ${DOCS.map(t => `insert into ${t}(party, status) values ('شرکت آریا', 'x'), ('شرکت نوین', 'x'), ('دیگری', 'x');`).join('')}
    insert into minutes(who) values ('نماینده'), ('دیگری'); insert into tasks(assignee) values ('نماینده'), ('پیمانکار'), ('دیگری');`);
  for(const f of ['company_scope.sql', 'doc_visibility.sql', 'access_positions.sql']) file(f);
  const T = DOCS.concat('minutes', 'tasks', 'activities', 'machines');
  const see = me => as(me, 'select ' + T.map(t => `(select count(*) from ${t})`).join("||','||")), can = (me, k) => as(me, `select pm_can(${lit(k)}, array[2,3,6])`);
  const rules = o => sql(`delete from lists where kind = 'قوانین سامانه'; ` + (o ? `insert into lists(kind, value) values ('قوانین سامانه', ${lit('cfg¦' + JSON.stringify({v: o}))});` : ''));
  /* پیمانکاری که نوعش فقط روی حساب ثبت شده پیش از این فایل «مشاور» شمرده می‌شد و نقشه‌های در حال بررسی را می‌دید؛ حالا مثل برنامه */
  const ALL = '3,3,3,3,2,3,1,1', EMP = '1,1,1,3,1,1,0,0', CTR = '1,1,1,1,0,1,0,0', four = () => ['مدیر', 'کارشناس', 'نماینده', 'پیمانکار'].map(see); eq('پیش از اجرا', four(), [ALL, ALL, EMP, '1,1,1,3,0,1,0,0']);
  const c0 = can('نماینده', 'doc.statement'); file('party_access.sql'); file('party_access.sql');
  eq('بی‌تنظیم هیچ چیز عوض نمی‌شود', [four(), can('نماینده', 'doc.statement')], [[ALL, ALL, EMP, CTR], c0]);
  rules({'coScope.emp': 'all', 'coCaps.emp': 'doc.statement,doc.letter'});
  eq('راهبر کل پروژه را می‌بیند', see('نماینده'), ALL); eq('طرف‌های دیگر نه', see('پیمانکار'), CTR); eq('تیم اصلی مثل قبل', see('کارشناس'), ALL);
  eq('اجازه‌ها دقیقاً فهرست خودش', ['doc.statement', 'doc.contract', 'write.hse'].map(k => can('نماینده', k)), ['t', 'f', 'f']); eq('طرف دیگر بی‌تغییر', can('پیمانکار', 'doc.contract'), 't');
  eq('ثبت سند طرف دیگر', [as('نماینده', `insert into letters(party) values ('دیگری') returning 1`), as('پیمانکار', `insert into letters(party) values ('دیگری') returning 1`)], ['1', 'ERR']); sql(`delete from letters where id > 3`);
  sql(`insert into lists(kind, value) values ('دسترسی فرد', 'نماینده¦doc.statement=0')`); eq('استثنای فردی مقدم است', can('نماینده', 'doc.statement'), 'f');
  rules({'docVis.contract.emp': 'none', 'docVis.statement.emp': 'all', 'coDraft.emp': '0'}); eq('دید هر سند', see('نماینده'), '3,0,1,1,1,1,0,0');
  rules(null); sql(`insert into lists(kind, value, project_id) values ('قوانین سامانه', ${lit('sys¦' + JSON.stringify({v: {'coScope.ctr': 'all'}}))}, '*')`); eq('پیش‌فرض همهٔ پروژه‌ها', see('پیمانکار'), ALL);
  sql(`insert into lists(kind, value) values ('قوانین سامانه', ${lit('cfg¦' + JSON.stringify({v: {'coScope.ctr': 'own'}}))})`); eq('پروژه بر پیش‌فرض مقدم است', see('پیمانکار'), CTR);
  eq('تابع‌های داخلی بسته', as('پیمانکار', `select _pm_rule('coScope.ctr')`), 'ERR');
});
