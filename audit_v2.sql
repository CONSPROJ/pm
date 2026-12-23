-- =====================================================================
--  لاگ کاربران — نسخهٔ ۲ (سند قابل استناد «چه کسی، کی، از کجا، چه کرد»)
--  • هر افزودن، ویرایش و حذف در همهٔ جدول‌ها با نام کاربرِ واردشده (از نشست سرور، نه مرورگر)،
--    زمان سرور، IP و دستگاه ثبت می‌شود؛ در ویرایش، مقدار قبلی و تازهٔ هر فیلد.
--  • از سایت نه ویرایش می‌شود نه حذف (فقط افزوده می‌شود)؛ فقط ادمینِ همان پروژه می‌خواند.
--  • پیش‌نیاز: security_phase4.sql و project_isolation3.sql. اجرای دوباره بی‌خطر است و هیچ داده‌ای پاک نمی‌شود.
-- =====================================================================

do $$ begin
  if to_regclass('public.audit_log') is null then raise exception 'اول security_phase4.sql را اجرا کنید.'; end if;
end $$;

alter table public.audit_log add column if not exists project_id text not null default '*';
alter table public.audit_log add column if not exists ip text;
alter table public.audit_log add column if not exists ua text;
create index if not exists audit_log_pj on public.audit_log(project_id, at desc);
create index if not exists audit_log_who on public.audit_log(who, at desc);

create or replace function public._pm_audit() returns trigger
language plpgsql security definer
set search_path = public
as $$
declare o jsonb; n jsonb; d jsonb := '{}'::jsonb; k text; rid text; pj text; h json; ip text; ua text;
begin
  if tg_op = 'DELETE' then
    o := to_jsonb(old); d := o;
  elsif tg_op = 'INSERT' then
    n := to_jsonb(new); d := n;
  else
    o := to_jsonb(old); n := to_jsonb(new);
    for k in select jsonb_object_keys(n) loop
      if (o -> k) is distinct from (n -> k) and k not in ('updated_at') then
        d := d || jsonb_build_object(k, jsonb_build_array(o -> k, n -> k));
      end if;
    end loop;
    if d = '{}'::jsonb then return null; end if;
  end if;
  rid := coalesce(coalesce(n, o) ->> 'id', coalesce(n, o) ->> 'name', coalesce(n, o) ->> 'kind');
  begin pj := coalesce(nullif(coalesce(n, o) ->> 'project_id', ''), case when tg_table_name in ('people', 'people_auth', 'people_sessions') then '*' else public.pm_project() end, '*');
  exception when others then pj := '*'; end;
  d := d - 'password_hash' - 'pw_bcrypt' - 'pass_hash';
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  if h is not null then
    ip := nullif(btrim(split_part(coalesce(h->>'x-forwarded-for', h->>'cf-connecting-ip', h->>'x-real-ip', ''), ',', 1)), '');
    ua := nullif(left(coalesce(h->>'user-agent', ''), 200), '');
  end if;
  insert into public.audit_log(who, tbl, op, row_id, data, project_id, ip, ua)
  values (public.pm_me(), tg_table_name, tg_op, rid, d, pj, ip, ua);
  if random() < 0.002 then delete from public.audit_log where at < now() - interval '400 days'; end if;
  return null;
end $$;
revoke all on function public._pm_audit() from public, anon, authenticated;

-- همهٔ جدول‌ها (به‌جز پیام‌ها، خوانده‌شده‌ها، اشتراک اعلان، نشست‌ها و رمزها)
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public'
            and tablename not in ('audit_log', 'nudges', 'feed_reads', 'push_subs', 'people_auth', 'people_sessions', 'app_sessions')
            and tablename not like '\_%' and tablename not like 'team\_%'
  loop
    execute format('drop trigger if exists pm_audit on public.%I', t);
    execute format('create trigger pm_audit after insert or update or delete on public.%I for each row execute function public._pm_audit()', t);
  end loop;
end $$;

-- فقط افزوده می‌شود: نه ویرایش، نه حذف از سایت
revoke insert, update, delete on public.audit_log from anon, authenticated;
grant select on public.audit_log to anon, authenticated;

notify pgrst, 'reload schema';
select 'لاگ کاربران نسخهٔ ۲ فعال شد ✓ (' || count(*) || ' جدول زیر نظر)' as "نتیجه"
  from information_schema.triggers where trigger_name = 'pm_audit' and event_manipulation = 'INSERT';

-- =====================================================================
--  نشست‌های کار با سایت: ورود، خروج، مدت حضور، بخش‌های دیده‌شده، آنلاین بودن
--  • هر بار که سایت باز می‌شود یک نشست (هر زبانه جدا) با زمان سرور، IP و دستگاه.
--  • هر ۲ دقیقه «هنوز اینجاست» و هنگام بستن «خروج» — فقط همان یک ردیف به‌روز می‌شود.
--  • نام کاربر از نشست سرور است نه مرورگر؛ هیچ‌کس نشست دیگری را عوض نمی‌کند.
-- =====================================================================
create table if not exists public.app_sessions (
  sid         text primary key,
  who         text not null,
  project_id  text not null default '*',
  started_at  timestamptz not null default now(),
  last_at     timestamptz not null default now(),
  ended_at    timestamptz,
  end_how     text,
  ip          text,
  ua          text,
  sec         text,
  views       jsonb not null default '{}'::jsonb,
  active_sec  integer not null default 0
);
create index if not exists app_sessions_pj on public.app_sessions(project_id, last_at desc);
create index if not exists app_sessions_who on public.app_sessions(who, last_at desc);
alter table public.app_sessions enable row level security;
revoke all on public.app_sessions from anon, authenticated;
drop trigger if exists pm_audit on public.app_sessions;

create or replace function public.pm_app_session(p_sid text, p_op text, p_sec text default null) returns boolean
language plpgsql security definer
set search_path = public
as $$
declare me text := public.pm_me(); pj text; h json; ip text; ua text; v_sec text := left(coalesce(p_sec, ''), 40);
begin
  if me is null or p_sid is null or length(p_sid) < 16 or length(p_sid) > 64 then return false; end if;
  if p_op not in ('open', 'ping', 'view', 'hide', 'close') then return false; end if;
  begin pj := coalesce(public.pm_project(), '*'); exception when others then pj := '*'; end;
  if p_op = 'open' then
    begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
    if h is not null then
      ip := nullif(btrim(split_part(coalesce(h->>'x-forwarded-for', h->>'cf-connecting-ip', h->>'x-real-ip', ''), ',', 1)), '');
      ua := nullif(left(coalesce(h->>'user-agent', ''), 200), '');
    end if;
    insert into public.app_sessions(sid, who, project_id, ip, ua, sec, views)
    values (p_sid, me, pj, ip, ua, nullif(v_sec, ''), case when v_sec <> '' then jsonb_build_object(v_sec, 1) else '{}'::jsonb end)
    on conflict (sid) do update set last_at = now(), ended_at = null, end_how = null
      where public.app_sessions.who = me;
    if random() < 0.01 then delete from public.app_sessions where last_at < now() - interval '400 days'; end if;
    return true;
  end if;
  -- زمان فعال: فاصلهٔ دو علامت پشت‌سرهم تا سقف ۳ دقیقه
  update public.app_sessions s set
    active_sec = s.active_sec + case when s.ended_at is null then least(180, greatest(0, extract(epoch from now() - s.last_at)::int)) else 0 end,
    last_at = now(),
    sec = case when v_sec <> '' then v_sec else s.sec end,
    views = case when p_op = 'view' and v_sec <> '' then s.views || jsonb_build_object(v_sec, coalesce((s.views->>v_sec)::int, 0) + 1) else s.views end,
    ended_at = case when p_op in ('close', 'hide') then now() else null end,
    end_how = case when p_op = 'close' then 'close' when p_op = 'hide' then 'hide' else null end
  where s.sid = p_sid and s.who = me;
  return found;
end $$;
revoke all on function public.pm_app_session(text, text, text) from public;
grant execute on function public.pm_app_session(text, text, text) to anon, authenticated;

-- خواندن نشست‌ها: ادمین همهٔ افراد همین پروژه؛ بقیه فقط خودشان
create or replace function public.pm_sessions(p_since timestamptz) returns jsonb
language plpgsql stable security definer
set search_path = public
as $$
declare me text := public.pm_me(); adm boolean := public.pm_is_admin(); pj text;
begin
  if me is null then return '[]'::jsonb; end if;
  begin pj := coalesce(public.pm_project(), '*'); exception when others then pj := '*'; end;
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.started_at desc) from (
    select sid, who, started_at, last_at, ended_at, end_how, ip, ua, sec, views, active_sec,
           (ended_at is null and last_at > now() - interval '4 minutes') as online
      from public.app_sessions
     where last_at >= coalesce(p_since, now() - interval '7 days')
       and (project_id = pj or project_id = '*')
       and (adm or who = me)
     order by started_at desc limit 4000) x), '[]'::jsonb);
end $$;
revoke all on function public.pm_sessions(timestamptz) from public;
grant execute on function public.pm_sessions(timestamptz) to anon, authenticated;

notify pgrst, 'reload schema';
select 'نشست‌های کاربران (ورود، خروج، آنلاین) فعال شد ✓' as "نتیجه";
