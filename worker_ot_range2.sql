-- ۷۴۶: بازهٔ دوم اضافه‌کاری (مثلاً ۱۷ تا ۱۹ و ۲۱ تا ۲۳)
-- یک‌بار در Supabase (SQL Editor) اجرا کنید. چیزی پاک یا عوض نمی‌شود؛ فقط دو ستون خالی اضافه می‌شود.
alter table public.worker_ot add column if not exists t_start2 text;
alter table public.worker_ot add column if not exists t_end2   text;
notify pgrst, 'reload schema';
