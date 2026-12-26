-- =====================================================================
--  حساب واحد (۹۵۶): قیمت، قسط و پرداخت هر مالک. سرور این ردیف‌ها را فقط به مدیر سامانه، دارندهٔ اجازهٔ «وضعیت فروش و مالک واحد»
--  و خودِ مالکِ همان واحد می‌دهد؛ ثبت و تغییر فقط با دو گروه اول است. مالکی که حساب کاربری دارد حساب مالک دیگر را نمی‌بیند.
--  پیش‌نیاز: party_access.sql. اجرای دوباره بی‌خطر است و داده‌ای پاک نمی‌شود.
-- =====================================================================
do $$ begin
  if to_regprocedure('public.pm_pos_admin()') is null then raise exception 'اول access_positions.sql را اجرا کنید.'; end if;
  if to_regprocedure('public.pm_party_type()') is null then raise exception 'اول party_access.sql را اجرا کنید.'; end if;
end $$;

-- نام یکسان (ی/ک عربی، نیم‌فاصله و فاصله)؛ عنوان «آقای/خانم» کنار نمی‌رود تا دو نفر هم‌نام یکی نشوند
create or replace function public._pm_own_nk(t text) returns text language sql immutable as $$
  select lower(regexp_replace(translate(coalesce(t, ''), 'يكۀة‌', 'یکهه '), '\s+', '', 'g'))
$$;
-- تیم فروش: اجازهٔ فروش دارد و خودش حساب بیرونیِ «مالک» نیست
create or replace function public.pm_own_team() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.pm_is_admin() or public.pm_pos_admin() or (public.pm_can('sp.sale', '{1,2}'::integer[]) and public.pm_party_type() is distinct from 'own'), false)
$$;
-- این ردیف مال خود این کاربر است: نامش یا نام طرفی که حسابش به آن وصل است، در «مالک» همان واحد هست
create or replace function public.pm_own_mine(v text) returns boolean language sql stable security definer set search_path = public as $$
  with r as (select public._pm_acc_js(v) j), me as (select array_remove(array[nullif(public._pm_own_nk(public.pm_me()), ''), nullif(public._pm_own_nk(public.pm_party()), '')], null) k)
  select coalesce((select case when coalesce(r.j->>'u', '') = '' then public._pm_own_nk(r.j->>'n') = any(me.k)
    else exists (select 1 from public.lists l, regexp_split_to_table(coalesce(public._pm_acc_js(l.value)->>'own', ''), '[،,\n]+') n
      where l.kind = 'کارت واحد' and split_part(l.value, '¦', 1) = r.j->>'u' and l.project_id = coalesce(public.pm_project(), 'p1') and public._pm_own_nk(n) = any(me.k)) end from r, me), false)
$$;
revoke all on function public.pm_own_team() from public; revoke all on function public.pm_own_mine(text) from public;
grant execute on function public.pm_own_team() to anon, authenticated; grant execute on function public.pm_own_mine(text) to anon, authenticated;

drop policy if exists "pm own" on public.lists;
create policy "pm own" on public.lists as restrictive for select using (kind <> 'حساب واحد' or (select public.pm_own_team()) or public.pm_own_mine(value));
drop policy if exists "pm own ins" on public.lists;
create policy "pm own ins" on public.lists as restrictive for insert with check (kind <> 'حساب واحد' or (select public.pm_own_team()));
drop policy if exists "pm own upd" on public.lists;
create policy "pm own upd" on public.lists as restrictive for update using (kind <> 'حساب واحد' or (select public.pm_own_team())) with check (kind <> 'حساب واحد' or (select public.pm_own_team()));
drop policy if exists "pm own del" on public.lists;
create policy "pm own del" on public.lists as restrictive for delete using (kind <> 'حساب واحد' or (select public.pm_own_team()));

notify pgrst, 'reload schema';
select 'حساب واحد: آماده' as "نتیجه", (select count(*) from public.lists where kind = 'حساب واحد') as "ردیف‌ها";
