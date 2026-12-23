-- عضویت و درخواست دسترسی (پس از access_positions.sql؛ اجرای دوباره بی‌خطر است).
-- هر کس، حتی «فقط مشاهده» و عضو تیم بیرونی، می‌تواند برای خودش درخواست دسترسی ثبت کند یا پس بگیرد؛
-- درخواست دیگران را فقط مدیر سامانه می‌بیند و می‌بندد. خود دسترسی همچنان فقط با تأیید مدیر داده می‌شود.
create or replace function public._pm_ask_mine(v text) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(split_part(v, '¦', 1) = public.pm_me(), false) $$;
revoke all on function public._pm_ask_mine(text) from public;
grant execute on function public._pm_ask_mine(text) to anon, authenticated;

drop policy if exists "pm ask ins" on public.lists;
create policy "pm ask ins" on public.lists for insert with check (kind = 'درخواست دسترسی' and public._pm_ask_mine(value));
drop policy if exists "pm ask upd" on public.lists;
create policy "pm ask upd" on public.lists for update using (kind = 'درخواست دسترسی' and public._pm_ask_mine(value)) with check (kind = 'درخواست دسترسی' and public._pm_ask_mine(value));
drop policy if exists "pm ask del" on public.lists;
create policy "pm ask del" on public.lists for delete using (kind = 'درخواست دسترسی' and public._pm_ask_mine(value));

drop policy if exists "pm ask see" on public.lists;
create policy "pm ask see" on public.lists as restrictive for select
  using (kind <> 'درخواست دسترسی' or public._pm_ask_mine(value) or (select public.pm_is_admin()));
drop policy if exists "pm ask own ins" on public.lists;
create policy "pm ask own ins" on public.lists as restrictive for insert
  with check (kind <> 'درخواست دسترسی' or public._pm_ask_mine(value) or (select public.pm_is_admin()));
drop policy if exists "pm ask own upd" on public.lists;
create policy "pm ask own upd" on public.lists as restrictive for update
  using (kind <> 'درخواست دسترسی' or public._pm_ask_mine(value) or (select public.pm_is_admin()))
  with check (kind <> 'درخواست دسترسی' or public._pm_ask_mine(value) or (select public.pm_is_admin()));
drop policy if exists "pm ask own del" on public.lists;
create policy "pm ask own del" on public.lists as restrictive for delete
  using (kind <> 'درخواست دسترسی' or public._pm_ask_mine(value) or (select public.pm_is_admin()));

select 'عضویت و درخواست دسترسی آماده شد ✓' as "نتیجه";
