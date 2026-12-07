-- رفع فوری قفل پایگاه‌داده (سایت روی «آفلاین» می‌ماند چون همهٔ کوئری‌ها منتظر می‌مانند)
-- کل فایل را یک‌جا در Supabase → SQL Editor اجرا کنید (Run). داده‌ای پاک نمی‌شود؛
-- فقط کوئری‌ها و تراکنش‌های گیرکرده بسته می‌شوند.

-- ۱) هر نشستی که جلوی دیگران را گرفته (قفل‌کننده) یا بیش از ۱ دقیقه «idle in transaction» مانده
with victims as (
  select distinct b.pid
  from pg_stat_activity a
  cross join lateral unnest(pg_blocking_pids(a.pid)) as b(pid)
  union
  select pid from pg_stat_activity
  where state in ('idle in transaction', 'idle in transaction (aborted)')
    and now() - state_change > interval '1 minute'
  union
  select pid from pg_stat_activity
  where state = 'active' and now() - query_start > interval '2 minutes'
    and backend_type = 'client backend'
)
select s.pid, s.usename, s.state, now() - coalesce(s.query_start, s.state_change) as dur,
       left(s.query, 140) as q,
       pg_terminate_backend(s.pid) as killed
from pg_stat_activity s
join victims v on v.pid = s.pid
where s.pid <> pg_backend_pid()
  and s.usename not in ('supabase_admin', 'supabase_replication_admin', 'supabase_read_only_user');

-- ۲) بعد از چند ثانیه: آیا هنوز کسی منتظر قفل است؟ (باید خالی باشد)
select a.pid, a.usename, a.wait_event_type, a.wait_event, now() - a.query_start as dur,
       left(a.query, 120) as q, pg_blocking_pids(a.pid) as blocked_by
from pg_stat_activity a
where a.wait_event_type = 'Lock';
