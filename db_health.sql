-- بررسی و رفع گیر کردن پایگاه‌داده (سایت بالا نمی‌آید، همهٔ کوئری‌ها بی‌پاسخ)
-- در Supabase → SQL Editor اجرا کنید. مرحله به مرحله.

-- ۱) کوئری‌های در حال اجرا و مدت‌شان (طولانی‌ترین اول)
select pid, usename, state, wait_event_type, wait_event,
       now() - query_start as dur, left(query, 160) as q
from pg_stat_activity
where state <> 'idle' and pid <> pg_backend_pid()
order by dur desc nulls last
limit 30;

-- ۲) شمار اتصال‌ها (اگر نزدیک سقف باشد، پایگاه پاسخ نمی‌دهد)
select count(*) as connections,
       (select setting::int from pg_settings where name = 'max_connections') as max_conn
from pg_stat_activity;

-- ۳) قفل‌های منتظر (چه کسی جلوی چه کسی را گرفته)
select a.pid as waiting_pid, left(a.query, 100) as waiting_q,
       b.pid as blocking_pid, left(b.query, 100) as blocking_q, now() - b.query_start as blocking_dur
from pg_stat_activity a
join lateral unnest(pg_blocking_pids(a.pid)) as bp(pid) on true
join pg_stat_activity b on b.pid = bp.pid;

-- ۴) پایان دادن به کوئری‌هایی که بیش از ۲ دقیقه گیر کرده‌اند (کاربران عادی برنامه، نه سیستم)
select pid, pg_terminate_backend(pid) as killed, left(query, 100) as q
from pg_stat_activity
where state <> 'idle'
  and pid <> pg_backend_pid()
  and usename in ('authenticator', 'anon', 'authenticated', 'service_role', 'postgres')
  and now() - query_start > interval '2 minutes';
