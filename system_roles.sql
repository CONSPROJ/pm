-- =====================================================================
--  سه نقش سامانه روی سرور
--  • مدیر اصلی سامانه: همهٔ پروژه‌ها (system_owner.sql؛ عوض نمی‌شود)
--  • مدیر پروژه: عضو فعال یک پروژه با سطح ۱. تنظیم‌ها و اعضای همان پروژه را ثبت می‌کند؛ پروژهٔ دیگر و تنظیم‌های کل سامانه نه.
--  • پشتیبان فنی: فقط خطاهای برنامه، نسخهٔ سایت و حالت نگهداری. هیچ سند یا اطلاعات پروژه‌ای با این نقش باز نمی‌شود.
--  به‌علاوه: اطلاعات پروژه با همان اجازهٔ «ویرایش مشخصات پروژه» ثبت می‌شود و مدیر پروژه می‌تواند تغییر مرحله را برای خودش نگه دارد.
--  پیش‌نیاز: system_owner.sql، project.sql، security_docs.sql و access_positions.sql. اجرای دوباره بی‌خطر است و هیچ داده‌ای پاک نمی‌شود.
-- =====================================================================

do $$ begin
  if to_regprocedure('public.pm_is_root()') is null then raise exception 'اول system_owner.sql را اجرا کنید.'; end if;
  if to_regprocedure('public.pm_pos_admin()') is null then raise exception 'اول access_positions.sql را اجرا کنید.'; end if;
end $$;

-- ۱) پشتیبان فنی: فهرستش را فقط مدیر اصلی می‌نویسد
create or replace function public.pm_is_tech() returns boolean language sql stable security definer set search_path = public as $$
  select public.pm_is_root() or exists (select 1 from public.lists l join public.people p on p.name = l.value and coalesce(p.active, true) where l.kind = 'پشتیبان فنی سامانه' and l.value = public.pm_me())
$$;
revoke all on function public.pm_is_tech() from public;
grant execute on function public.pm_is_tech() to anon, authenticated;

drop policy if exists "pm tech list ins" on public.lists;
create policy "pm tech list ins" on public.lists as restrictive for insert with check (kind <> 'پشتیبان فنی سامانه' or (select public.pm_is_root()));
drop policy if exists "pm tech list upd" on public.lists;
create policy "pm tech list upd" on public.lists as restrictive for update using (kind <> 'پشتیبان فنی سامانه' or (select public.pm_is_root())) with check (kind <> 'پشتیبان فنی سامانه' or (select public.pm_is_root()));
drop policy if exists "pm tech list del" on public.lists;
create policy "pm tech list del" on public.lists as restrictive for delete using (kind <> 'پشتیبان فنی سامانه' or (select public.pm_is_root()));

-- ۲) چه کسی کدام ردیف تنظیم را می‌نویسد (افزون بر قاعده‌های قبلی)
--    نگهداری و نسخه: پشتیبان فنی همه‌جا · مدیر پروژه: تنظیم‌های همان پروژه، و اجازه‌هایی که نشان همان پروژه را دارند (کلید@پروژه)
create or replace function public._pm_ops_ok(k text, v text, pj text) returns boolean language plpgsql stable security definer set search_path = public as $$
declare p text := coalesce(public.pm_project(), 'p1');
begin
  if k in ('نسخهٔ سایت', 'حالت نگهداری') and public.pm_is_tech() then return true; end if;
  if p = 'p1' or not public.pm_pos_admin() then return false; end if;
  if k in ('قوانین سامانه', 'ماژول‌های پروژه', 'نسخهٔ سایت', 'حالت نگهداری') then return pj = p; end if;
  -- کلید اجازه (پیش از نخستین «=») باید به همین پروژه ختم شود
  return k in ('دسترسی سطح', 'دسترسی نقش', 'دسترسی فرد') and right(split_part(case when k = 'دسترسی فرد' then substr(v, position('¦' in v) + 1) else v end, '=', 1), length(p) + 1) = '@' || p;
end $$;
revoke all on function public._pm_ops_ok(text, text, text) from public;
grant execute on function public._pm_ops_ok(text, text, text) to anon, authenticated;
drop policy if exists "pm ops ins" on public.lists;
create policy "pm ops ins" on public.lists for insert with check (kind in ('نسخهٔ سایت', 'حالت نگهداری', 'قوانین سامانه', 'ماژول‌های پروژه', 'دسترسی سطح', 'دسترسی نقش', 'دسترسی فرد') and public._pm_ops_ok(kind, value, project_id));
drop policy if exists "pm ops del" on public.lists;
create policy "pm ops del" on public.lists for delete using (kind in ('نسخهٔ سایت', 'حالت نگهداری', 'قوانین سامانه', 'ماژول‌های پروژه', 'دسترسی سطح', 'دسترسی نقش', 'دسترسی فرد') and public._pm_ops_ok(kind, value, project_id));

-- نسخه و نگهداریِ «همهٔ پروژه‌ها» فقط با مدیر اصلی و پشتیبان فنی
drop policy if exists "pm ops all ins" on public.lists;
create policy "pm ops all ins" on public.lists as restrictive for insert with check (kind not in ('نسخهٔ سایت', 'حالت نگهداری') or project_id <> '*' or (select public.pm_is_tech()));
drop policy if exists "pm ops all upd" on public.lists;
create policy "pm ops all upd" on public.lists as restrictive for update using (kind not in ('نسخهٔ سایت', 'حالت نگهداری') or project_id <> '*' or (select public.pm_is_tech())) with check (kind not in ('نسخهٔ سایت', 'حالت نگهداری') or project_id <> '*' or (select public.pm_is_tech()));
drop policy if exists "pm ops all del" on public.lists;
create policy "pm ops all del" on public.lists as restrictive for delete using (kind not in ('نسخهٔ سایت', 'حالت نگهداری') or project_id <> '*' or (select public.pm_is_tech()));

-- ۳) تیم هر بخش و وصل کردن حساب به طرف: مدیر پروژه هم در پروژهٔ خودش
do $$ declare r record; c text;
begin
  for r in select p.policyname, p.cmd, x.k from pg_policies p join (values ('pm acc team ins', 'دسترسی: بخش'), ('pm acc team upd', 'دسترسی: بخش'), ('pm acc team del', 'دسترسی: بخش'),
      ('pm ext link admin', 'حساب طرف'), ('pm ext link admin del', 'حساب طرف')) x(n, k) on x.n = p.policyname where p.schemaname = 'public' and p.tablename = 'lists' loop
    c := format('(kind <> %L or (select public.pm_is_admin()) or (project_id <> ''*'' and (select public.pm_pos_admin())))', r.k);
    execute format('alter policy %I on public.lists %s %s', r.policyname, case when r.cmd <> 'INSERT' then 'using ' || c else '' end, case when r.cmd <> 'DELETE' then 'with check ' || c else '' end);
  end loop;
end $$;

-- ۴) اطلاعات و اعضای پروژه: مثل قبل، به‌علاوهٔ دارندهٔ اجازهٔ «ویرایش مشخصات پروژه» برای همان پروژه، و مدیر پروژه برای اعضای پروژهٔ خودش
create or replace function public._pm_pj_reg_ok(k text, v text) returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  if public.pm_level() <= 2 or public.pm_is_admin() then return true; end if;
  if split_part(v, '¦', 1) <> coalesce(public.pm_project(), '') then return false; end if;
  return public.pm_pos_admin() or (k = 'پروژه' and public.pm_can('pj.edit', '{1,2}'::integer[]));
end $$;
revoke all on function public._pm_pj_reg_ok(text, text) from public;
grant execute on function public._pm_pj_reg_ok(text, text) to anon, authenticated;
drop policy if exists "pm project registry" on public.lists;
create policy "pm project registry" on public.lists as restrictive for insert with check (kind not in ('پروژه', 'عضو پروژه') or public._pm_pj_reg_ok(kind, value));
drop policy if exists "pm project registry upd" on public.lists;
create policy "pm project registry upd" on public.lists as restrictive for update using (kind not in ('پروژه', 'عضو پروژه') or public._pm_pj_reg_ok(kind, value)) with check (kind not in ('پروژه', 'عضو پروژه') or public._pm_pj_reg_ok(kind, value));
drop policy if exists "pm project registry del" on public.lists;
create policy "pm project registry del" on public.lists as restrictive for delete using (kind not in ('پروژه', 'عضو پروژه') or public._pm_pj_reg_ok(kind, value));

-- ۵) مرحلهٔ پروژه: اگر مدیر پروژه آن را برای خودش نگه داشته (قانون pjPhaseBy = adm)، دیگران عوضش نمی‌کنند
create or replace function public._pm_pj_phase_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare p text := split_part(new.value, '¦', 1); was jsonb; r text;
begin
  if new.kind <> 'پروژه' or public.pm_me() is null then return new; end if;
  select public._pm_acc_js(value) into was from public.lists where kind = 'پروژه' and split_part(value, '¦', 1) = p order by id desc limit 1;
  if was is null or coalesce(was->>'status', '') = coalesce(public._pm_acc_js(new.value)->>'status', '') then return new; end if;
  select public._pm_acc_js(value)->'v'->>'pjPhaseBy' into r from public.lists where kind = 'قوانین سامانه' and project_id = p and value like 'cfg¦%' order by id desc limit 1;
  if r is null then select public._pm_acc_js(value)->'v'->>'pjPhaseBy' into r from public.lists where kind = 'قوانین سامانه' and project_id = '*' and value like 'sys¦%' order by id desc limit 1; end if;
  if r = 'adm' and not public.pm_is_admin() and not (public.pm_project() = p and public.pm_pos_admin()) then raise exception 'مرحلهٔ این پروژه را فقط مدیر پروژه عوض می‌کند.'; end if;
  return new;
end $$;
drop trigger if exists pm_pj_phase_guard on public.lists;
create trigger pm_pj_phase_guard before insert or update on public.lists for each row when (new.kind = 'پروژه') execute function public._pm_pj_phase_guard();

-- ۶) خطاهای برنامه در همهٔ پروژه‌ها (بی‌متن پیام و اطلاعات پروژه)، فقط برای مدیر اصلی و پشتیبان فنی
create or replace function public.pm_app_errors(p_since timestamptz default null, p_limit integer default 400) returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.pm_is_tech() then raise exception 'not allowed'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x)) from (select created_at, from_name, title, message, item_id, project_id from public.nudges
    where kind = 'خطای برنامه' and (p_since is null or created_at >= p_since) order by created_at desc limit least(greatest(coalesce(p_limit, 400), 1), 1000)) x), '[]'::jsonb);
end $$;
revoke all on function public.pm_app_errors(timestamptz, integer) from public;
grant execute on function public.pm_app_errors(timestamptz, integer) to anon, authenticated;

notify pgrst, 'reload schema';

select (select string_agg(value, '، ') from public.lists where kind = 'مدیر اصلی سامانه') as "مدیر اصلی سامانه",
       (select string_agg(value, '، ') from public.lists where kind = 'پشتیبان فنی سامانه') as "پشتیبان فنی",
       (select string_agg(split_part(value, '¦', 2) || ' (' || split_part(value, '¦', 1) || ')', '، ') from public.lists where kind = 'عضو پروژه' and split_part(value, '¦', 4) = '1' and split_part(value, '¦', 5) = 'فعال') as "مدیر پروژه";
