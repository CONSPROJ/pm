-- =====================================================================
--  نقش طرف‌های پروژه روی سرور (۹۱۶): همان چیزی که در «کنسول ← دسترسی‌ها ← طرف‌های پروژه» تعیین می‌شود
--  • coScope.<نوع> = all  ← این طرف کل پروژه را می‌بیند (راهبر پروژه، شریک مدیریت، ناظر)؛ وگرنه فقط سهم تیم خودش، مثل قبل
--  • coCaps.<نوع>          ← اگر تنظیم شده باشد، اجازه‌های آن طرف دقیقاً همین فهرست است (pm_can)
--  تا مدیر نقشی انتخاب نکند همان رفتار قبلی می‌ماند؛ فقط نوع طرف مثل خود برنامه اول از حساب وصل‌شده خوانده می‌شود، بعد از پرونده.
--  ادمین و تیم اصلی دست نمی‌خورند.
--  پیش‌نیاز: company_scope.sql، سپس doc_visibility.sql و access_positions.sql. اجرای دوباره بی‌خطر است و داده‌ای عوض نمی‌شود.
--  اگر بعداً company_scope.sql یا doc_visibility.sql دوباره اجرا شد، این فایل را هم دوباره اجرا کنید.
-- =====================================================================
do $$ begin
  if to_regprocedure('public.pm_party()') is null then raise exception 'اول company_scope.sql را اجرا کنید.'; end if;
  if to_regprocedure('public.pm_doc_vis(text)') is null then raise exception 'اول doc_visibility.sql را اجرا کنید.'; end if;
  if to_regprocedure('public._pm_acc_js(text)') is null then raise exception 'اول access_positions.sql را اجرا کنید.'; end if;
end $$;

-- مقدار یک قانون: خود پروژه، بعد پیش‌فرض همهٔ پروژه‌ها؛ نبود: null
create or replace function public._pm_rule(k text) returns text language sql stable security definer set search_path = public as $$
  select nullif(public._pm_acc_js(value)->'v'->>k, '') from public.lists
   where kind = 'قوانین سامانه' and ((value like 'cfg¦%' and project_id = coalesce(public.pm_project(), 'p1')) or (value like 'sys¦%' and project_id = '*'))
     and nullif(public._pm_acc_js(value)->'v'->>k, '') is not null
   order by (project_id = '*'), id desc limit 1
$$;
revoke all on function public._pm_rule(text) from public, anon, authenticated;

-- نوع طرف: اول نوعی که هنگام وصل کردن حساب ثبت شده (بخش سوم «حساب طرف»)، بعد نوع پروندهٔ طرف (مثل برنامه)
create or replace function public.pm_party_type() returns text language plpgsql stable security definer set search_path = public as $$
declare pty text := public.pm_party(); typ text;
begin
  if pty is null then return null; end if;
  select nullif(btrim(split_part(value, '¦', 3)), '') into typ from public.lists
   where kind = 'حساب طرف' and split_part(value, '¦', 2) = pty and btrim(split_part(value, '¦', 3)) <> '' and project_id in (coalesce(public.pm_project(), 'p1'), '*') order by id desc limit 1;
  if typ is null then select public._pm_acc_js(value)->>'t' into typ from public.lists where kind = 'پیمانکار — تماس' and split_part(value, '¦', 1) = pty limit 1; end if;
  if typ is null or typ not in ('cons', 'emp', 'ctr', 'own') then typ := 'cons'; end if;
  return typ;
end $$;
revoke all on function public.pm_party_type() from public;
grant execute on function public.pm_party_type() to anon, authenticated;

-- دادهٔ این کاربر به سهم تیمش محدود نیست: تیم اصلی، ادمین، یا طرفی که «کل پروژه» برایش باز شده
create or replace function public.pm_party_free() returns boolean language sql stable security definer set search_path = public as $$
  select case when public.pm_party() is null then true else coalesce(public._pm_rule('coScope.' || public.pm_party_type()), '') = 'all' end
$$;
revoke all on function public.pm_party_free() from public;
grant execute on function public.pm_party_free() to anon, authenticated;

create or replace function public.pm_party_draft_ok() returns boolean language sql stable security definer set search_path = public as $$
  select case when public.pm_party_free() then true else coalesce(public._pm_rule('coDraft.' || public.pm_party_type()) in ('1', 'true'), public.pm_party_type() in ('cons', 'emp')) end
$$;
create or replace function public.pm_doc_vis(k text) returns text language sql stable security definer set search_path = public as $$
  select case when public.pm_party_free() then 'all' else coalesce((select r from public._pm_rule('docVis.' || k || '.' || public.pm_party_type()) r where r in ('all', 'own', 'none')), 'own') end
$$;

-- قانون جدول‌ها: دادهٔ کارگاه، کارها، و ثبت و ویرایش و حذف سند. اجازهٔ خود کار (pm_can) جدا و مثل قبل سنجیده می‌شود
do $$
declare t text; free text := '(select public.pm_party_free())'; mine text := '((select public.pm_party_free()) or (select public.pm_party_ok(party)))';
begin
  foreach t in array array['activities', 'issues', 'workers', 'worker_daily', 'worker_changes', 'worker_ot', 'material_move', 'machines'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists "pm party scope" on public.%I', t);
      execute format('create policy "pm party scope" on public.%I as restrictive for select using (%s)', t, free);
    end if;
  end loop;
  if to_regclass('public.tasks') is not null then
    drop policy if exists "pm party scope" on public.tasks;
    create policy "pm party scope" on public.tasks as restrictive for select using ((select public.pm_party_free()) or (select public.pm_party_txt_ok(tasks::text)));
  end if;
  foreach t in array array['statements', 'contracts', 'letters', 'designs'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists "pm party write" on public.%I', t);
      execute format('create policy "pm party write" on public.%I as restrictive for insert with check (%s)', t, mine);
      execute format('drop policy if exists "pm party upd" on public.%I', t);
      execute format('create policy "pm party upd" on public.%I as restrictive for update using (%s) with check (%s)', t, mine, mine);
      execute format('drop policy if exists "pm party del" on public.%I', t);
      execute format('create policy "pm party del" on public.%I as restrictive for delete using (%s)', t, free);
    end if;
  end loop;
end $$;

-- اجازه‌های یک طرف: null یعنی تیم اصلی است یا مدیر چیزی تنظیم نکرده (مثل قبل)
create or replace function public._pm_party_can(k text) returns boolean language sql stable security definer set search_path = public as $$
  select case when public.pm_party() is null then null else (select k = any(string_to_array(r, ',')) from public._pm_rule('coCaps.' || public.pm_party_type()) r where r is not null) end
$$;
revoke all on function public._pm_party_can(text) from public, anon, authenticated;

notify pgrst, 'reload schema';
select tablename as "جدول", policyname as "قانون" from pg_policies where schemaname = 'public' and policyname like 'pm party%' order by 1, 2;
