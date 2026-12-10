-- =====================================================================
--  دسترسی: تیم و سمت‌های هر بخش (مثلاً مدیر اجرا، سرپرست کارگاه، کارشناس اجرا)
--  هر بخش برای هر طرف پروژه (تیم مدیریت پیمان، کارفرما، مالک، مشاور، پیمانکار) تیم جدا دارد.
--  هر سمت یکی از چهار سطح اختیار را دارد: مدیریت بخش، تأیید و سرپرستی، ثبت، مشاهده.
--  پیش‌نیاز: مراحل امنیت (pm_me، pm_is_admin) و project.sql (pm_project). اجرای دوباره بی‌خطر است.
--  • تیم هر بخش فقط با این تابع ذخیره می‌شود: ادمین، یا کسی که در همان پروژه سمتی با سطح «مدیریت بخش» در همان بخش دارد.
--  • ثبت مستقیم رکورد «دسترسی: بخش» فقط برای ادمین باز است؛ دیگران حتی با دستکاری مرورگر
--    نمی‌توانند خودشان را مدیر یا مسئول بخشی کنند.
--  • هیچ داده‌ای حذف یا جابه‌جا نمی‌شود.
-- =====================================================================

do $$ begin
  if to_regprocedure('public.pm_me()') is null or to_regprocedure('public.pm_is_admin()') is null then
    raise exception 'اول مراحل امنیت (security_phase1..4) را اجرا کنید.';
  end if;
  if to_regprocedure('public.pm_project()') is null then raise exception 'اول project.sql را اجرا کنید.'; end if;
end $$;

-- نام یکسان‌شده (ی/ک عربی، نیم‌فاصله، فاصله‌ها، حروف بزرگ)
create or replace function public._pm_nk(t text) returns text
language sql immutable
as $$
  select lower(regexp_replace(translate(coalesce(t, ''), 'يكۀة‌', 'یکهه '), '\s+', '', 'g'))
$$;

create or replace function public.pm_acc_team_save(p_m text, p_v text) returns void
language plpgsql security definer
set search_path = public
as $$
declare me text := public.pm_me(); pj text := public.pm_project(); cur text; ok boolean := false; v jsonb;
begin
  if me is null then raise exception 'ورود لازم است' using errcode = '42501'; end if;
  if pj is null then raise exception 'پروژه نامعتبر است' using errcode = '42501'; end if;
  -- کلید: «بخش» برای تیم اصلی، «بخش@طرف» برای همان بخش در کارفرما، مالک، مشاور یا پیمانکار
  if coalesce(p_m, '') !~ '^[a-z]{2,10}(@(emp|own|cons|ctr))?$' then raise exception 'بخش نامعتبر است'; end if;
  if public.pm_is_admin() then ok := true;
  else
    select value into cur from public.lists
     where kind = 'دسترسی: بخش' and project_id = pj and split_part(value, '¦', 1) = p_m
     order by id desc limit 1;
    if cur is not null then
      -- قالب سمت‌ها: {s:[{t,k,p:[نام‌ها]}]} — سمت با سطح «mgr»؛ قالب قدیمی: {mgr:[نام‌ها]}
      begin
        v := substr(cur, strpos(cur, '¦') + 1)::jsonb;
        ok := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v -> 's') = 'array' then v -> 's' else '[]'::jsonb end) e,
                                    jsonb_array_elements_text(case when jsonb_typeof(e -> 'p') = 'array' then e -> 'p' else '[]'::jsonb end) x
                       where e ->> 'k' = 'mgr' and public._pm_nk(x) = public._pm_nk(me))
           or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(v -> 'mgr') = 'array' then v -> 'mgr' else '[]'::jsonb end) x
                       where public._pm_nk(x) = public._pm_nk(me));
      exception when others then ok := false;
      end;
      v := null;
    end if;
  end if;
  if not ok then raise exception 'فقط مدیر سامانه یا مدیر همین بخش' using errcode = '42501'; end if;
  if coalesce(p_v, '') <> '' then
    v := p_v::jsonb;
    if jsonb_typeof(v) <> 'object' then raise exception 'دادهٔ نامعتبر'; end if;
  end if;
  delete from public.lists where kind = 'دسترسی: بخش' and project_id = pj and split_part(value, '¦', 1) = p_m;
  if v is not null then
    insert into public.lists(kind, value, project_id) values ('دسترسی: بخش', p_m || '¦' || v::text, pj)
    on conflict do nothing;
  end if;
end $$;
revoke all on function public.pm_acc_team_save(text, text) from public, anon;
grant execute on function public.pm_acc_team_save(text, text) to anon, authenticated;

drop policy if exists "pm acc team ins" on public.lists;
create policy "pm acc team ins" on public.lists as restrictive for insert
  with check (kind <> 'دسترسی: بخش' or (select public.pm_is_admin()));
drop policy if exists "pm acc team upd" on public.lists;
create policy "pm acc team upd" on public.lists as restrictive for update
  using (kind <> 'دسترسی: بخش' or (select public.pm_is_admin()))
  with check (kind <> 'دسترسی: بخش' or (select public.pm_is_admin()));
drop policy if exists "pm acc team del" on public.lists;
create policy "pm acc team del" on public.lists as restrictive for delete
  using (kind <> 'دسترسی: بخش' or (select public.pm_is_admin()));

notify pgrst, 'reload schema';

-- بررسی: باید سه سطر «pm acc team …» و تابع بیاید
select policyname from pg_policies where schemaname = 'public' and policyname like 'pm acc team%' order by 1;
select 'pm_acc_team_save' as fn, to_regprocedure('public.pm_acc_team_save(text,text)') is not null as ok;
