-- =====================================================================
--  سند محرمانه (۹۱۷): سندی که محرمانه شده از سرور هم فقط به این‌ها داده می‌شود:
--  مسئول، تهیه‌کننده، پیگیر و بررسی‌کنندهٔ همان سند؛ کسانی که برای همان سند انتخاب شده‌اند؛ و هر کس اجازهٔ «دیدن اسناد محرمانه» دارد.
--  نظرها و مشخصات جانبی همان سند هم همراهش پنهان می‌شود. تا سندی محرمانه نشود هیچ چیز عوض نمی‌شود.
--  پیش‌نیاز: access_positions.sql. اجرای دوباره بی‌خطر است و داده‌ای عوض نمی‌شود.
-- =====================================================================
do $$ begin
  if to_regprocedure('public._pm_acc_js(text)') is null or to_regprocedure('public.pm_can(text, integer[])') is null then raise exception 'اول access_positions.sql را اجرا کنید.'; end if;
end $$;

create or replace function public.pm_secret_ok() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.pm_can('doc.secret', array[1]), false)
$$;
revoke all on function public.pm_secret_ok() from public;
grant execute on function public.pm_secret_ok() to anon, authenticated;

-- کلید یک قرارداد یا صورت وضعیت در مشخصات جانبی: بی‌فاصله و علامت، با رقم لاتین
create or replace function public._pm_doc_key(v text) returns text language sql immutable as $$
  select lower(regexp_replace(translate(coalesce(v, ''), 'يىكۀةأإ۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', 'ییکههاا01234567890123456789'), '[^0-9A-Za-zء-ی]', '', 'g'))
$$;

-- سندهای محرمانه‌ای که این کاربر نباید ببیند (یک بار برای هر درخواست حساب می‌شود).
-- k: نوع سند؛ all_ids: شناسهٔ همهٔ نوع‌ها؛ keys: کلید قراردادها و صورت وضعیت‌ها در مشخصات جانبی
create or replace function public.pm_hidden_docs(k text) returns text[] language plpgsql stable security definer set search_path = public as $$
declare me text := public._pm_acc_nk(coalesce(public.pm_me(), '')); f record; t text; hit boolean; ids text[]; ks text[]; out_ids text[] := '{}';
begin
  if not exists (select 1 from public.lists where kind = 'سند محرمانه') or public.pm_secret_ok() then return out_ids; end if;
  for f in select split_part(split_part(value, '¦', 1), ':', 1) kd, split_part(split_part(value, '¦', 1), ':', 2) id, public._pm_acc_js(value) j from public.lists where kind = 'سند محرمانه' loop
    if (k not in ('all_ids', 'keys') and f.kd <> k) or f.id = '' or f.kd not in ('statement', 'contract', 'letter', 'minute', 'design') then continue; end if;
    t := f.kd || 's'; ids := array[f.id]; ks := '{}'; hit := false;
    if to_regclass('public.' || t) is not null then
      execute format('select coalesce(bool_or(exists (select 1 from unnest(array[r.j->>''owner'', r.j->>''engineer'', r.j->>''follower'', r.j->>''reviewers'']) v, regexp_split_to_table(coalesce(v, ''''), ''[|،,]'') n where btrim(n) <> '''' and public._pm_acc_nk(n) = $2)), false), array_agg(r.j->>''id''), array_agg(%s) from (select to_jsonb(d) j from public.%I d where id::text = $1%s) r',
        case f.kd when 'contract' then 'public._pm_doc_key(coalesce(nullif(btrim(r.j->>''number''), ''''), r.j->>''title''))'
          when 'statement' then 'public._pm_doc_key(coalesce(nullif(btrim(r.j->>''contract_no''), ''''), r.j->>''contract_name'')) || ''¦'' || public._pm_doc_key(r.j->>''number'')' else 'null::text' end,
        t, case when f.kd = 'minute' then ' or meeting_id::text = $1' else '' end) into hit, ids, ks using f.id, me;
    end if;
    hit := hit or (me <> '' and jsonb_typeof(f.j->'see') = 'array' and exists (select 1 from jsonb_array_elements_text(f.j->'see') n where public._pm_acc_nk(n) = me));
    if hit then continue; end if;
    out_ids := out_ids || case when k = 'keys' then array_remove(array_remove(coalesce(ks, '{}'), null), '') else f.id || coalesce(ids, '{}') end;
  end loop;
  return out_ids;
end $$;
revoke all on function public.pm_hidden_docs(text) from public;
grant execute on function public.pm_hidden_docs(text) to anon, authenticated;

do $$
declare t text; k text;
begin
  foreach t in array array['statements', 'contracts', 'letters', 'minutes', 'designs'] loop
    if to_regclass('public.' || t) is not null then
      k := left(t, length(t) - 1);
      execute format('drop policy if exists "pm secret" on public.%I', t);
      execute format('create policy "pm secret" on public.%I as restrictive for select using (id::text <> all ((select public.pm_hidden_docs(%L))::text[]))', t, k);
      execute format('drop policy if exists "pm secret upd" on public.%I', t);
      execute format('create policy "pm secret upd" on public.%I as restrictive for update using (id::text <> all ((select public.pm_hidden_docs(%L))::text[]))', t, k);
      execute format('drop policy if exists "pm secret del" on public.%I', t);
      execute format('create policy "pm secret del" on public.%I as restrictive for delete using (id::text <> all ((select public.pm_hidden_docs(%L))::text[]))', t, k);
    end if;
  end loop;
  -- نظرها و اعلان‌های همان سند
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'nudges' and column_name = 'item_id') then
    drop policy if exists "pm secret" on public.nudges;
    create policy "pm secret" on public.nudges as restrictive for select using (coalesce(item_id::text, '') <> all ((select public.pm_hidden_docs('all_ids'))::text[]));
  end if;
end $$;

-- مشخصات جانبی سند در «lists» (مبلغ، شرایط، مشخصات نامه و …) و خود علامت محرمانه
create or replace function public._pm_secret_side(v text, ids text[], ks text[]) returns boolean language sql immutable as $$
  select (cardinality(ids) > 0 and exists (select 1 from unnest(ids) i where length(i) > 7 and position(i in v) > 0))
      or (cardinality(ks) > 0 and (public._pm_doc_key(split_part(split_part(v, '¦', 1), '#', 1)) = any(ks)
          or public._pm_doc_key(split_part(v, '¦', 1)) || '¦' || public._pm_doc_key(split_part(v, '¦', 2)) = any(ks)))
$$;
drop policy if exists "pm secret" on public.lists;
create policy "pm secret" on public.lists as restrictive for select
  using (kind not in ('شرایط قرارداد', 'مبالغ صورت وضعیت', 'بهای قرارداد', 'اتمام قرارداد', 'الحاقیهٔ قرارداد', 'نظرات بررسی طراحی', 'محل سند', 'مشخصات نامه', 'برچسب سند', 'زنجیرهٔ تأیید داخلی', 'سطل بازیافت', 'اشتراک سند') or not public._pm_secret_side(value, (select public.pm_hidden_docs('all_ids'))::text[], (select public.pm_hidden_docs('keys'))::text[]));
drop policy if exists "pm secret ins" on public.lists;
create policy "pm secret ins" on public.lists as restrictive for insert with check (kind <> 'سند محرمانه' or (select public.pm_secret_ok()));
drop policy if exists "pm secret upd" on public.lists;
create policy "pm secret upd" on public.lists as restrictive for update using (kind <> 'سند محرمانه' or (select public.pm_secret_ok())) with check (kind <> 'سند محرمانه' or (select public.pm_secret_ok()));
drop policy if exists "pm secret del" on public.lists;
create policy "pm secret del" on public.lists as restrictive for delete using (kind <> 'سند محرمانه' or (select public.pm_secret_ok()));

notify pgrst, 'reload schema';
select tablename as "جدول", policyname as "قانون" from pg_policies where schemaname = 'public' and policyname like 'pm secret%' order by 1, 2;
