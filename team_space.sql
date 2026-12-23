-- =====================================================================
--  فضای تیم (۹۱۹): مدارک و کارهای خصوصی هر تیم (طراح، مشاور، پیمانکار…)، بیرون از پروژه‌ها
--  • team_docs و team_tasks جدول‌های جدا هستند؛ در بستهٔ هیچ پروژه‌ای نمی‌آیند و در تاریخچهٔ تغییرات سامانه ثبت نمی‌شوند.
--  • project_id = '*' یعنی بایگانی یا کار خود تیم؛ وگرنه شناسهٔ پروژه‌ای که سند یا کار برای آن آماده می‌شود.
--  • دسترسی فقط با عضویت در تیم است. تیمی که سازمان دارد اعضایش را خودش تعیین می‌کند؛ تیم بی‌سازمان: عضو همان تیم در همان پروژه.
--    مدیر سامانه و مدیر پروژه نمی‌بینند.
--    چیزی که تیم با ترانسمیتال می‌فرستد جداست و مثل قبل در مکاتبات پروژه می‌نشیند.
--  • سازمان و اعضایش از همهٔ پروژه‌ها یکسان دیده می‌شوند (project_id '*').
--  • کارها و اسناد داخلی قبلی یک بار رونوشت می‌شوند؛ ردیف‌های قبلی پاک نمی‌شوند.
--  پیش‌نیاز: company_space.sql، co_docs.sql و org_space.sql. اجرای دوباره بی‌خطر است.
-- =====================================================================
do $$ begin
  if to_regprocedure('public.pm_orgs()') is null then raise exception 'اول org_space.sql را اجرا کنید.'; end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'designs' and column_name = 'co_space') then raise exception 'اول co_docs.sql را اجرا کنید.'; end if;
end $$;

-- ۱) سازمان و عضو سازمان همیشه سراسری: نام این ماشه بعد از pm_pj_global است و حرف آخر را می‌زند
create or replace function public._pm_pj_team() returns trigger language plpgsql as $$
begin
  if new.kind in ('سازمان', 'عضو سازمان') then new.project_id := '*'; end if;
  return new;
end $$;
drop trigger if exists pm_pj_team on public.lists;
create trigger pm_pj_team before insert on public.lists for each row execute function public._pm_pj_team();
-- نسخهٔ تکراری دقیقاً یکسان (همان سازمان، ثبت‌شده در دو پروژه) یکی می‌شود و بقیه سراسری
delete from public.lists a using public.lists b
 where a.kind in ('سازمان', 'عضو سازمان') and b.kind = a.kind and b.value = a.value and a.ctid <> b.ctid
   and (b.project_id = '*' and a.project_id <> '*' or (b.project_id = '*') = (a.project_id = '*') and a.ctid > b.ctid);
update public.lists set project_id = '*' where kind in ('سازمان', 'عضو سازمان') and project_id <> '*';

-- بار اول: هر کس امروز در پروژه‌ای به تیم وصل است عضو سازمان همان تیم هم می‌شود تا دسترسی کسی کم نشود (بعد از این با سرپرست تیم است)
do $$ begin
  if to_regclass('public.team_docs') is null then
    insert into public.lists (kind, value, project_id)
    select distinct 'عضو سازمان', x.o || '¦' || x.u || '¦¦0', '*'
      from (select btrim(split_part(value, '¦', 2)) as o, btrim(split_part(value, '¦', 1)) as u from public.lists where kind = 'حساب طرف') x
     where x.o <> '' and x.u <> ''
       and exists (select 1 from public.lists m where m.kind = 'عضو سازمان' and split_part(m.value, '¦', 1) = x.o)
       and not exists (select 1 from public.lists m where m.kind = 'عضو سازمان' and split_part(m.value, '¦', 1) = x.o and split_part(m.value, '¦', 2) = x.u);
  end if;
end $$;

-- ۲) اعضا و ادمین‌های سازمان را فقط ادمین همان سازمان عوض می‌کند؛ مدیر سامانه فقط وقتی سازمان ادمینی با حساب فعال ندارد
create or replace function public.pm_org_admin(o text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.lists where kind = 'عضو سازمان' and split_part(value, '¦', 1) = o and split_part(value, '¦', 2) = public.pm_me() and split_part(value, '¦', 4) = '1')
      or (public.pm_is_admin() and not exists (select 1 from public.lists l join public.people p on p.name = split_part(l.value, '¦', 2) and coalesce(p.active, true)
            where l.kind = 'عضو سازمان' and split_part(l.value, '¦', 1) = o and split_part(l.value, '¦', 4) = '1'));
$$;
revoke all on function public.pm_org_admin(text) from public; grant execute on function public.pm_org_admin(text) to anon, authenticated;

drop policy if exists "pm org upd" on public.lists;
create policy "pm org upd" on public.lists as restrictive for update
  using (kind not in ('سازمان', 'عضو سازمان') or public.pm_org_admin(split_part(value, '¦', 1)))
  with check (kind not in ('سازمان', 'عضو سازمان') or public.pm_org_admin(split_part(value, '¦', 1)));

-- سرپرست تیم بیرونی شاید در پروژه «فقط مشاهده» باشد؛ اعضای تیم خودش را باز هم خودش تعیین می‌کند
do $$ declare c text := 'kind in (''سازمان'', ''عضو سازمان'') and (public.pm_org_admin(split_part(value, ''¦'', 1)) or public.pm_org_boot(split_part(value, ''¦'', 1)))';
begin
  drop policy if exists "pm org own ins" on public.lists; execute format('create policy "pm org own ins" on public.lists for insert with check (%s)', c);
  drop policy if exists "pm org own del" on public.lists; execute format('create policy "pm org own del" on public.lists for delete using (%s)', c);
end $$;

-- تیم من در همین پروژه، اگر هنوز سازمان جدا ندارد (وگرنه خالی: عضویت را خود تیم تعیین کرده است)
create or replace function public.pm_team_here() returns text
language sql stable security definer set search_path = public as $$
  select p from (select public.pm_party() as p) x where p is not null and not exists (select 1 from public.lists where kind = 'عضو سازمان' and split_part(value, '¦', 1) = p);
$$;
revoke all on function public.pm_team_here() from public; grant execute on function public.pm_team_here() to anon, authenticated;

-- سرپرست تیم: ادمین سازمان، یا «مدیر شرکت» همان تیم در همین پروژه
create or replace function public.pm_team_lead(o text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.lists where kind = 'عضو سازمان' and split_part(value, '¦', 1) = o and split_part(value, '¦', 2) = public.pm_me() and split_part(value, '¦', 4) = '1')
      or exists (select 1 from public.lists where kind = 'مدیر شرکت' and value = public.pm_me() || '¦' || o and project_id in (coalesce(public.pm_project(), 'p1'), '*'));
$$;
revoke all on function public.pm_team_lead(text) from public; grant execute on function public.pm_team_lead(text) to anon, authenticated;

-- ۳) جدول‌ها (نام ستون‌ها همان designs و tasks است تا برنامه یک شکل بخواند) و رونوشت یک‌بارهٔ داده‌های قبلی
do $$
declare d boolean := to_regclass('public.team_docs') is null; t boolean := to_regclass('public.team_tasks') is null; c text; cols text;
begin
  create table if not exists public.team_docs (id text primary key default gen_random_uuid()::text, created_at timestamptz not null default now(), project_id text not null default '*', co_space text not null,
    title text, number text, discipline text, doc_type text, floor text, zone text, revision text, party text, status text, owner text, engineer text, note text, link text, date_fa text, project text, co_log text);
  create table if not exists public.team_tasks (id text primary key default gen_random_uuid()::text, created_at timestamptz not null default now(), project_id text not null default '*', co_space text not null,
    title text not null, note text, owner1 text, side text, start_date text, due_date text, doing boolean not null default false, done boolean not null default false, created_by text);
  foreach c in array array['team_docs|designs|' || d, 'team_tasks|tasks|' || t] loop
    continue when split_part(c, '|', 3) <> 'true';
    select string_agg(quote_ident(a.column_name), ', ') into cols from information_schema.columns a join information_schema.columns b on b.table_schema = 'public' and b.table_name = split_part(c, '|', 2) and b.column_name = a.column_name
     where a.table_schema = 'public' and a.table_name = split_part(c, '|', 1) and a.column_name not in ('id', 'doing', 'done', 'title', 'project_id', 'created_at');
    execute format('insert into public.%1$I (id, title, project_id, created_at, %3$s%4$s) select id::text, coalesce(title, ''—''), coalesce(project_id, ''p1''), coalesce(created_at, now()), %3$s%5$s from public.%2$I where co_space is not null on conflict (id) do nothing',
      split_part(c, '|', 1), split_part(c, '|', 2), cols, case when c like 'team_tasks%' then ', doing, done' else '' end, case when c like 'team_tasks%' then ', coalesce(doing, false), coalesce(done, false)' else '' end);
  end loop;
end $$;
create index if not exists team_docs_co on public.team_docs (co_space, project_id);
create index if not exists team_tasks_co on public.team_tasks (co_space, project_id);

-- ۴) دسترسی: خواندن، ساختن به نام خود، ویرایش توسط هم‌تیمی، حذف توسط سازنده یا سرپرست
do $$
declare r record; m text := 'co_space = any((select public.pm_orgs())::text[]) or (co_space = (select public.pm_team_here()) and project_id = (select public.pm_project()))';
begin
  for r in select * from (values ('team_docs', 'engineer'), ('team_tasks', 'created_by')) x(t, who) loop
    execute format('alter table public.%I enable row level security', r.t);
    execute format('drop policy if exists "pm team read" on public.%I', r.t); execute format('create policy "pm team read" on public.%I for select using (%s)', r.t, m);
    execute format('drop policy if exists "pm team ins" on public.%I', r.t); execute format('create policy "pm team ins" on public.%I for insert with check ((%s) and %I = (select public.pm_me()))', r.t, m, r.who);
    execute format('drop policy if exists "pm team upd" on public.%I', r.t); execute format('create policy "pm team upd" on public.%I for update using (%s) with check (%s)', r.t, m, m);
    execute format('drop policy if exists "pm team del" on public.%I', r.t); execute format('create policy "pm team del" on public.%I for delete using ((%s) and (%I = (select public.pm_me()) or public.pm_team_lead(co_space)))', r.t, m, r.who);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', r.t);
  end loop;
end $$;
notify pgrst, 'reload schema';
select (select count(*) from public.team_docs) as "مدارک تیم‌ها", (select count(*) from public.team_tasks) as "کارهای تیم‌ها", (select count(*) from public.lists where kind = 'سازمان') as "سازمان‌ها";
