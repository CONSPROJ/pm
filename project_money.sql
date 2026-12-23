-- =====================================================================
--  مبلغ قرارداد و بودجهٔ پروژه (۹۲۱): اگر مدیر پروژه «فقط مدیر و مالی» را انتخاب کرده باشد، مبلغ‌ها در ردیف جدای «مبلغ پروژه» است
--  و سرور آن را فقط به مدیر سامانه، مدیر همان پروژه و دارندهٔ اجازهٔ «بودجه و جریان نقدی» می‌دهد.
--  تا کسی آن گزینه را انتخاب نکند هیچ چیز عوض نمی‌شود. پیش‌نیاز: access_positions.sql. اجرای دوباره بی‌خطر است و داده‌ای پاک نمی‌شود.
-- =====================================================================
do $$ begin
  if to_regprocedure('public.pm_pos_admin()') is null then raise exception 'اول access_positions.sql را اجرا کنید.'; end if;
end $$;

create or replace function public.pm_money_ok(w boolean) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.pm_is_admin() or public.pm_pos_admin() or (public.pm_can('rep.cf', '{1,2}'::integer[]) and (not w or public.pm_can('pj.edit', '{1,2}'::integer[]))), false)
$$;
revoke all on function public.pm_money_ok(boolean) from public;
grant execute on function public.pm_money_ok(boolean) to anon, authenticated;

-- دیدن: مدیر و مالی · ثبت: همان‌ها، اگر اجازهٔ ویرایش مشخصات پروژه را هم دارند
drop policy if exists "pm money" on public.lists;
create policy "pm money" on public.lists as restrictive for select using (kind <> 'مبلغ پروژه' or (select public.pm_money_ok(false)));
drop policy if exists "pm money ins" on public.lists;
create policy "pm money ins" on public.lists as restrictive for insert with check (kind <> 'مبلغ پروژه' or (project_id <> '*' and (select public.pm_money_ok(true))));
drop policy if exists "pm money upd" on public.lists;
create policy "pm money upd" on public.lists as restrictive for update using (kind <> 'مبلغ پروژه' or (select public.pm_money_ok(true))) with check (kind <> 'مبلغ پروژه' or (project_id <> '*' and (select public.pm_money_ok(true))));
drop policy if exists "pm money del" on public.lists;
create policy "pm money del" on public.lists as restrictive for delete using (kind <> 'مبلغ پروژه' or (select public.pm_money_ok(true)));

notify pgrst, 'reload schema';
-- تابع‌های بسته باید با دسترسی خود کاربر اجرا شوند (security_docs.sql این کار را می‌کند) وگرنه این قانون دور زده می‌شود
select case when exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('bundle', 'bundle2', 'bundle3', 'day_only', 'day3') and p.prosecdef)
         then 'ناتمام: اول security_docs.sql را اجرا کنید' else 'مبلغ پروژه: آماده' end as "نتیجه", (select count(*) from public.lists where kind = 'مبلغ پروژه') as "پروژه‌هایی که مبلغشان جداست";
