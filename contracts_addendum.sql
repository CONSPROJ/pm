-- ۷۱۰: الحاقیهٔ قرارداد — ستون‌های لازم برای ثبت الحاقیه (شمارهٔ الحاقیه و تاریخ اتمام)
-- یک بار در Supabase ← SQL Editor اجرا کنید. اجرای دوباره بی‌خطر است.
alter table public.contracts add column if not exists addendum_no text;
alter table public.contracts add column if not exists end_date text;
create index if not exists contracts_addendum_idx on public.contracts (number, addendum_no);
notify pgrst, 'reload schema';
select 'ستون‌های الحاقیه آماده است ✓' as "نتیجه";
