/* سند محرمانه روی سرور (confidential_docs.sql) با PostgreSQL محلی. جزو run.sh نیست. استفاده: node tools/test/confidential-sql.js */
require('./pgbox').test('confidential-sql', 5597, (db, eq) => {
  const {sql, as, lit} = db, ID = i => '00000000-0000-4000-8000-00000000000' + i;
  db.base(`${db.DOCS.map(t => `create table ${t}(id uuid, number text, title text, contract_no text, contract_name text, owner text, engineer text, reviewers text);`).join('')}
    create table minutes(id uuid, meeting_id text, owner text, engineer text, follower text, text text); create table nudges(id serial, item_id text, message text);
    insert into people values ('مدیر', 'مدیریت پروژه', 1), ('علی', 'دفتر فنی', 3), ('رضا', 'دفتر فنی', 3), ('سارا', 'کنترل پروژه', 3), ('مینا', 'حسابدار', 3);
    insert into contracts(id, number, title, owner, engineer, reviewers) values ('${ID(1)}', 'C-۱۲ / ۳', 'سازه', 'علی', 'سارا', 'رضا|مدیر'), ('${ID(2)}', 'C-99', 'نما', 'علی', 'علی', null);
    insert into statements(id, number, contract_no, owner) values ('${ID(3)}', '4', 'C-99', 'علی'), ('${ID(4)}', '5', 'C-99', 'علی'); insert into letters(id, title, owner) values ('${ID(5)}', 'x', 'علی'); insert into designs(id, title) values ('${ID(6)}', 'x');
    insert into minutes(id, meeting_id, owner, follower) values ('${ID(7)}', 'mtg-0001', 'علی، سارا', null), ('${ID(8)}', 'mtg-0001', 'علی', 'مینا'), ('${ID(9)}', 'mtg-0002', 'علی', null);
    insert into nudges(item_id, message) values ('${ID(1)}', 'نظر'), ('${ID(2)}', 'نظر'), (null, 'پیام');
    insert into lists(kind, value) values ('شرایط قرارداد', 'c 12 3¦{"ret":10}'), ('شرایط قرارداد', 'c 99¦{"ret":5}'), ('الحاقیهٔ قرارداد', 'C-12/3#A1¦{}'), ('مبالغ صورت وضعیت', 'c 99¦4¦{}'), ('مبالغ صورت وضعیت', 'c 99¦5¦{}'), ('مشخصات نامه', '${ID(5)}¦{}'), ('کالا', 'c 12 3');`);
  db.file('access_positions.sql');
  const T = ['contracts', 'statements', 'letters', 'designs', 'minutes', 'nudges', 'lists'], see = me => as(me, 'select ' + T.map(t => `(select count(*) from ${t} ${t === 'lists' ? "where kind <> 'سند محرمانه'" : ''})`).join("||','||"));
  const ALL = '2,2,1,1,3,3,7', F = process.env.SQLF || 'confidential_docs.sql'; db.file(F); db.file(F); eq('بی‌سند محرمانه هیچ چیز عوض نمی‌شود', ['مدیر', 'علی', 'مینا'].map(see), [ALL, ALL, ALL]);
  const mark = (k, id, o) => sql(`insert into lists(kind, value) values ('سند محرمانه', ${lit(k + ':' + id + '¦' + JSON.stringify(o || {see: []}))})`);
  mark('contract', ID(1)); eq('قرارداد: مسئول، تهیه‌کننده، بررسی‌کننده و مدیر می‌بینند', ['مدیر', 'علی', 'سارا', 'رضا'].map(see), [ALL, ALL, ALL, ALL]); eq('بقیه نه سند، نه نظر، نه شرایط و الحاقیه', see('مینا'), '1,2,1,1,3,2,5');
  eq('ویرایش و حذفش هم نمی‌شود', [as('مینا', `with x as (update contracts set title = 'y' where id = '${ID(1)}' returning 1) select count(*) from x`), as('مینا', `with x as (delete from contracts returning 1) select count(*) from x; rollback`)], ['0', '1']); sql(`insert into contracts(id, number, title, owner) select '${ID(2)}', 'C-99', 'نما', 'علی' where not exists (select 1 from contracts where id = '${ID(2)}')`);
  mark('minute', 'mtg-0001'); eq('صورتجلسه یک‌جا', [see('رضا'), see('سارا'), see('مینا')], ['2,2,1,1,1,3,7', ALL, '1,2,1,1,3,2,5']);
  mark('statement', ID(3)); mark('letter', ID(5), {see: ['مينا']}); mark('design', ID(6)); eq('هر نوع سند، نام انتخاب‌شده با ی عربی', [see('مینا'), see('رضا'), see('علی')], ['1,1,1,0,3,2,4', '2,1,0,0,1,3,5', '2,2,1,0,3,3,7']);
  eq('علامت را فقط دارندهٔ اجازه می‌گذارد یا برمی‌دارد', [as('علی', `insert into lists(kind, value) values ('سند محرمانه', 'x:1¦{}') returning 1`), as('علی', `with x as (delete from lists where kind = 'سند محرمانه' returning 1) select count(*) from x`), as('مدیر', `insert into lists(kind, value) values ('سند محرمانه', 'x:1¦{}') returning 1`)], ['ERR', '0', '1']);
  sql(`insert into lists(kind, value) values ('دسترسی فرد', 'مینا¦doc.secret=1')`); eq('اجازهٔ «دیدن اسناد محرمانه»', see('مینا'), ALL.replace(/7$/, '8'));
});
