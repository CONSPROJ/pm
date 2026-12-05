-- ۷۴۱: فقط خواندنی — هیچ چیزی را تغییر نمی‌دهد.
-- صورت وضعیت‌هایی که یک ویرایش، پرداخت (وضعیت/مبلغ/تاریخ پرداخت) یا مرحلهٔ گردششان را پاک یا عقب برده است.
-- علت احتمالی: باگ تداخل شناسه‌ها (رفع‌شده در نسخهٔ ۷۳۹) که کارت سند دیگری با همان شماره را نشان می‌داد و ذخیره روی این سند می‌نشست.
-- برای هر ردیف: در سایت، «سابقهٔ تغییرات» همان سند را باز کنید و کنار همان ویرایش «بازگردانی» را بزنید.

select
  a.at                                   as "زمان ویرایش",
  a.who                                  as "ویرایش‌کننده",
  s.id                                   as "شناسه",
  s.number                               as "شماره صورت وضعیت",
  s.party                                as "طرف",
  s.contract_name                        as "قرارداد",
  a.data -> 'pay_status' ->> 0           as "وضعیت پرداخت (قبل)",
  a.data -> 'pay_status' ->> 1           as "وضعیت پرداخت (بعد)",
  a.data -> 'paid' ->> 0                 as "مبلغ پرداختی (قبل)",
  a.data -> 'paid' ->> 1                 as "مبلغ پرداختی (بعد)",
  a.data -> 'review' ->> 0               as "وضعیت رسیدگی (قبل)",
  a.data -> 'review' ->> 1               as "وضعیت رسیدگی (بعد)"
from public.audit_log a
join public.statements s on s.id::text = a.row_id::text
where a.tbl = 'statements'
  and a.op = 'UPDATE'
  and a.at >= now() - interval '60 days'
  and (
        (a.data ? 'pay_status' and coalesce(a.data -> 'pay_status' ->> 0, '') <> '' and coalesce(a.data -> 'pay_status' ->> 1, '') = '')
     or (a.data ? 'paid'       and coalesce(a.data -> 'paid' ->> 0, '')       <> '' and coalesce(a.data -> 'paid' ->> 1, '')       = '')
     or (a.data ? 'review'     and a.data -> 'review' ->> 0 = 'پرداخت شده' and coalesce(a.data -> 'review' ->> 1, '') <> 'پرداخت شده')
  )
order by a.at desc;
