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
            and tablename not in ('audit_log', 'nudges', 'feed_reads', 'push_subs', 'people_auth', 'people_sessions')
            and tablename not like '\_%'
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
