-- =====================================================================
--  دسترسی سمت‌محور روی سرور: همان چیزی که در «کنسول ← دسترسی‌ها» تعیین می‌شود
--  پیش‌نیاز: مراحل امنیت و project.sql. اجرای دوباره بی‌خطر است و هیچ داده‌ای حذف یا جابه‌جا نمی‌شود.
--  • بخشی که درجهٔ یک سمت در آن تعیین شده: فقط همان ملاک است (نه سطح کاربر، نه نام مشابه).
--  • بالادست، اجازهٔ پایین‌دست‌هایش را در همان بخش دارد (بالادست جدای هر بخش هم حساب می‌شود).
--  • بخشی که تعیین نشده، حساب‌های بیرونی و مدل v2: مثل قبل.
--  • ردیف «سمت سازمانی» را فقط مدیر می‌نویسد؛ وگرنه هر کس می‌توانست خودش را بالادست دیگران کند.
--  برگشت: همین فایل چیزی را پاک نمی‌کند؛ برای برگشت security_docs.sql و scale.sql را دوباره اجرا کنید.
-- =====================================================================

do $$ begin
  if to_regprocedure('public.pm_me()') is null or to_regprocedure('public.pm_is_admin()') is null then raise exception 'اول مراحل امنیت (security_phase1..4) را اجرا کنید.'; end if;
  if to_regprocedure('public.pm_project()') is null then raise exception 'اول project.sql را اجرا کنید.'; end if;
end $$;

-- ۱) پیش‌فرض‌های برنامه: بخش و درجهٔ هر اجازه، سمت‌های پیش‌فرض، بالادست هر سمت (def) و کتابخانهٔ سمت‌ها (lib)
--    این تکه از خود برنامه ساخته می‌شود: WRITE=1 node tools/test/access.js URL
create or replace function public._pm_acc_def() returns jsonb language sql immutable as $def$ select
--DATA
'{"caps":{"tab.write":"site:2","tab.view":"pc:1","tab.tasks":"tasks:1","tab.admin":"docs:1","write.daily":"site:2","write.crew":"crew:2","write.adm":"docs:2","rep.time":"site:1","rep.week":"site:1","rep.month":"site:1","rep.adm":"pc:2","deck.manager":"pc:3","mgr.critical":"pc:3","task.general":"tasks:3","task.approve":"tasks:3","task.add":"tasks:2","task.edit":"tasks:3","rep.editAny":"site:3","adm.editAny":"docs:3","write.own":"docs:2","gen.edit":"tasks:3","adm.upload":"docs:3","ltr.tpl":"docs:3","task.seeMgr":"tasks:3","task.watchAll":"tasks:3","deck.allFirst":"tasks:3","home.mgr":"pc:3","notif.taskDone":"tasks:3","ib.review":"docs:3","sch.import":"tasks:3","pj.edit":"admin:2","crew.boss":"crew:3","adm.bulk":"docs:3","task.blockAdmin":"tasks:3","rpt.config":"site:3","pj.new":"admin:3","ds.desk":"design:2","due.set":"docs:3","adm.path":"docs:3","doc.coding":"docs:3","crew.manage":"crew:3","notif.missing":"site:3","crew.editAny":"crew:3","crew.instant":"crew:3","org.edit":"team:3","org.team":"team:2","rep.hr":"crew:1","rep.crew":"crew:1","rep.prc":"wh:1","rep.pc":"pc:2","write.prc":"wh:2","co.write":"qt:2","co.approve":"fin:3","co.view":"qt:1","sp.edit":"sp:3","sp.sale":"sp:3","sp.prog":"sp:2","qt.edit":"qt:2","qt.view":"qt:1","att.rec":"crew:3","att.ppl":"crew:3","att.view":"crew:1","att.edit":"crew:3","inbox.review":"docs:3","sp.view":"sp:1","mc.manage":"mc:3","mc.log":"mc:2","rep.mc":"mc:1","rep.cf":"cost:1","bud.manage":"cost:3","qc.request":"qc:2","qc.inspect":"qc:3","qc.manage":"qc:3","rep.qc":"qc:1","wh.manage":"wh:3","wh.request":"wh:2","wh.approve":"wh:3","rep.wh":"wh:1","rep.hse":"hse:1","write.hse":"hse:2","hse.notify":"hse:3","proc.notify":"wh:3","doc.statement":"fin:1","doc.contract":"fin:1","doc.letter":"docs:1","doc.minute":"docs:1","doc.design":"design:1","doc.secret":"docs:4","doc.mk":"docs:2","ptl.view":"team:3","doc.design.all":"design:2","xl.io":"admin:3","users.manage":"admin:3","ctr.contact":"team:3","ctr.callmgmt":"team:2","home.dash":"pc:2","home.tasks":"pc:2","home.docs":"pc:2","home.fin":"cost:1","home.site":"pc:1","rep.show":"pc:1","leave.approve":"crew:3","db.edit":"admin:3","alert.all":"pc:3","notif.fine":"crew:3","notif.task":"tasks:3","notif.pay":"fin:3","notif.qc":"qc:3","notif.wh":"wh:3","notif.ds":"design:3","notif.ib":"docs:3","notif.tr":"design:3","notif.ibres":"docs:3","fine.approve":"crew:3","deck.all":"tasks:3","deck.editAny":"tasks:3","review.tickAny":"tasks:3","comment.delAny":"team:3","nudge.presets":"team:3","msg.broadcast":"team:3","remind.others":"team:2","task.bulk":"tasks:3","task.export":"tasks:1","team.progress":"tasks:3","team.all":"tasks:3","ui.stats":"pc:2","sug.decide":"team:3","fc.edit":"tasks:3","reg.rfi":"design:2","reg.rfi.ok":"design:3","reg.trn":"design:2","reg.smt":"design:2","reg.itp":"qc:2","reg.qc.ok":"qc:3","reg.ptw":"hse:2","reg.ptw.ok":"hse:3","reg.mrc":"wh:2","reg.rcn":"wh:2","reg.rsk":"pc:2","reg.dly":"pc:2","reg.dly.ok":"pc:3","reg.tmp":"site:2","reg.mnt":"mc:2","reg.hov":"sp:2","reg.cc":"cost:3","reg.vnd":"pc:3","reg.pf":"admin:1"},"roles":{"org.edit":["مدیریت پروژه","کنترل پروژه","مدیر پروژه"],"org.team":["مدیر طراحی","مدیر طرح","سرپرست طراحی","مدیر مشاور","طراح ارشد","سرپرست تیم","مدیر فنی"],"wh.manage":["انبار"],"qc.inspect":["کیفیت","QC","ناظر"],"ds.desk":["طراح","BIM","نقشه"],"doc.statement":["مدیریت پروژه","مدیر پروژه","دفتر فنی","کنترل پروژه"],"doc.contract":["مدیریت پروژه","مدیر پروژه","دفتر فنی","کنترل پروژه"],"doc.design":["طراح","مشاور","هماهنگی طراحی","دفتر فنی"],"doc.design.all":["مدیریت پروژه","مدیر پروژه","دفتر فنی","کنترل پروژه","هماهنگی طراحی"],"notif.missing":["مدیریت پروژه","سرپرست کارگاه"],"fine.approve":["سرپرست کارگاه"],"notif.fine":["سرپرست کارگاه"],"reg.rfi.ok":["مشاور","طراح","دفتر فنی","هماهنگی طراحی"],"reg.qc.ok":["کنترل کیفیت","QC","مشاور","دفتر فنی"],"reg.ptw.ok":["HSE","ایمنی"],"reg.hov":["فروش","دفتر فنی"]},"def":{"مدیریت پروژه":"","مدیریت طرح":"","کنترل پروژه":"مدیریت پروژه","مسئول دفتر فنی":"مدیریت پروژه","دفتر فنی پروژه":"مسئول دفتر فنی","مسئول طراحی":"مسئول دفتر فنی","امور قراردادی":"مدیریت پروژه","امور مالی":"مدیریت پروژه","سرپرست کارگاه":"مدیریت پروژه","سرپرست اجرا":"سرپرست کارگاه","سرپرست طبقات":"سرپرست اجرا","سرپرست مشاعات":"سرپرست اجرا","مهندس اجرا":"سرپرست اجرا","مدیریت کارگران":"سرپرست کارگاه","مسئول تدارکات":"مدیریت پروژه","انباردار":"مسئول تدارکات","مدیر HSE":"مدیریت پروژه","کارشناس HSE":"مدیر HSE","کنترل کیفیت":"مسئول دفتر فنی","نمایندهٔ کارفرما":"","ناظر کارفرما":"نمایندهٔ کارفرما","تدارکات کارفرما":"نمایندهٔ کارفرما","طراح کارفرما":"نمایندهٔ کارفرما","مالی کارفرما":"نمایندهٔ کارفرما","دفتر فنی کارفرما":"نمایندهٔ کارفرما","کنترل پروژهٔ کارفرما":"نمایندهٔ کارفرما","مالک / سرمایه‌گذار":"","مشاور / ناظر":"","مالی مشاور":"مشاور / ناظر","نمایندهٔ پیمانکار":"","معاون مدیر پروژه":"مدیریت پروژه","مدیر اجرایی":"مدیریت پروژه","مدیر مهندسی":"مدیریت پروژه","کارشناس برنامه‌ریزی و کنترل پروژه":"کنترل پروژه","کارشناس متره و برآورد":"مسئول دفتر فنی","مسئول کنترل اسناد (DCC)":"مسئول دفتر فنی","مسئول BIM":"مسئول دفتر فنی","هماهنگ‌کنندهٔ طراحی":"مسئول طراحی","مسئول تأسیسات مکانیکی":"مدیر اجرایی","مسئول تأسیسات الکتریکال":"مدیر اجرایی","سرپرست نازک‌کاری":"سرپرست اجرا","سرپرست سفت‌کاری و سازه":"سرپرست اجرا","سرپرست نما":"سرپرست اجرا","مسئول نقشه‌برداری":"سرپرست کارگاه","نقشه‌بردار":"مسئول نقشه‌برداری","مسئول ماشین‌آلات":"سرپرست کارگاه","مسئول آزمایشگاه و مقاومت مصالح":"کنترل کیفیت","مسئول ایمنی شیفت":"مدیر HSE","حسابدار":"امور مالی","کارشناس قراردادها":"امور قراردادی","مسئول خرید":"مسئول تدارکات","کارپرداز":"مسئول تدارکات","امور اداری و منابع انسانی":"مدیریت پروژه","مسئول دبیرخانه":"امور اداری و منابع انسانی","سرپرست نگهبانی و حراست":"امور اداری و منابع انسانی","نگهبان":"سرپرست نگهبانی و حراست","مسئول خدمات و پشتیبانی":"امور اداری و منابع انسانی","راننده":"مسئول خدمات و پشتیبانی","مسئول تحویل واحدها":"مدیریت پروژه","مدیر پروژهٔ کارفرما":"نمایندهٔ کارفرما","ناظر مقیم کارفرما":"نمایندهٔ کارفرما","قراردادهای کارفرما":"نمایندهٔ کارفرما","نمایندهٔ مالک":"مالک / سرمایه‌گذار","ناظر مقیم":"مشاور / ناظر","ناظر سازه":"مشاور / ناظر","ناظر تأسیسات":"مشاور / ناظر","ناظر معماری":"مشاور / ناظر","سرپرست پیمانکار":"نمایندهٔ پیمانکار"},"lib":{"هماهنگ‌کنندهٔ پروژه":"مدیریت پروژه","جانشین مدیر پروژه":"مدیریت پروژه","هماهنگ‌کنندهٔ اجرا":"سرپرست کارگاه","هماهنگ‌کنندهٔ پیمانکاران":"سرپرست کارگاه","هماهنگ‌کنندهٔ BIM و تداخلات":"مسئول دفتر فنی","دبیرخانه و کنترل مکاتبات":"مسئول دفتر فنی","مدیر طراحی / هماهنگ‌کنندهٔ طراحی":"","مدیر طراحی معماری":"مدیر طراحی / هماهنگ‌کنندهٔ طراحی","مدیر طراحی سازه":"مدیر طراحی / هماهنگ‌کنندهٔ طراحی","مدیر طراحی تأسیسات مکانیکی":"مدیر طراحی / هماهنگ‌کنندهٔ طراحی","مدیر طراحی تأسیسات الکتریکال":"مدیر طراحی / هماهنگ‌کنندهٔ طراحی","مدیر طراحی داخلی":"مدیر طراحی / هماهنگ‌کنندهٔ طراحی","طراح معماری":"مدیر طراحی معماری","طراح سازه":"مدیر طراحی سازه","طراح تأسیسات مکانیکی":"مدیر طراحی تأسیسات مکانیکی","طراح تأسیسات الکتریکال":"مدیر طراحی تأسیسات الکتریکال","طراح داخلی":"مدیر طراحی داخلی","طراح محوطه و منظر":"مدیر طراحی / هماهنگ‌کنندهٔ طراحی","طراح نما":"مدیر طراحی معماری","مدل‌ساز BIM":"مدیر طراحی معماری","کنترل مدارک طراحی (DCC)":"مسئول دفتر فنی","برنامه‌ریز و کنترل زمان":"کنترل پروژه","متره و برآورد":"مسئول دفتر فنی","کمک انباردار":"انباردار","کارپرداز / مسئول خرید":"مسئول تدارکات","حسابدار کارگاه":"امور مالی","ناظر مقیم مشاور":"مشاور / ناظر","مدیر پروژهٔ پیمانکار":"نمایندهٔ پیمانکار","ایمنی پیمانکار":"مدیر پروژهٔ پیمانکار"}}'
--END
::jsonb $def$;
revoke all on function public._pm_acc_def() from public, anon, authenticated;

create or replace function public._pm_acc_js(v text) returns jsonb language plpgsql immutable as $$
begin return substr(v, position('¦' in v) + 1)::jsonb; exception when others then return '{}'::jsonb; end $$;
revoke all on function public._pm_acc_js(text) from public, anon, authenticated;

-- نام یکسان‌شدهٔ اشخاص (مثل nameKey در برنامه: بی فاصله و عنوان)
create or replace function public._pm_acc_nk(t text) returns text language sql immutable as $$
  select regexp_replace(translate(regexp_replace(coalesce(t, ''), '[\s\u200c\u200e\u200f]', '', 'g'), 'يىك', 'ییک'), '^(آقای|خانم|مهندس|جناب|سرکار|دکتر)+', '')
$$;
revoke all on function public._pm_acc_nk(text) from public, anon, authenticated;

-- سمت و سطح این نفر در پروژهٔ جاری (پروژهٔ اصلی: حساب کاربری؛ بقیه: عضویت همان پروژه)
create or replace function public._pm_acc_me(out rl text, out lv integer) language plpgsql stable security definer set search_path = public as $$
declare me text := public.pm_me(); p text := public.pm_project();
begin
  if me is null or p is null then return; end if;
  if p = 'p1' then select x.role, x.level into rl, lv from public.people x where x.name = me limit 1;
  else select split_part(value, '¦', 3), nullif(regexp_replace(split_part(value, '¦', 4), '[^0-9]', '', 'g'), '')::integer into rl, lv from public.lists
        where kind = 'عضو پروژه' and split_part(value, '¦', 1) = p and split_part(value, '¦', 2) = me and split_part(value, '¦', 5) = 'فعال' limit 1; end if;
  rl := btrim(regexp_replace(coalesce(rl, ''), 'ت[أا]سیسات\s*برق[یي]?(?![\u0600-\u06FF])', 'تأسیسات الکتریکال', 'g')); if rl = '—' then rl := ''; end if;
end $$;
revoke all on function public._pm_acc_me() from public, anon, authenticated;

-- ۲) سهم سمت از تصمیم: true اجازه دارد، false ندارد و سطح هم حساب نمی‌شود، null سمت حرفی ندارد
create or replace function public._pm_pos_ok(k text, def_roles text[]) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare me text := public.pm_me(); p text := public.pm_project(); d jsonb := public._pm_acc_def(); rl text; lv integer; m text; dg integer; kk text; nk text;
  raw text; r text[]; sets text[]; is_set boolean; hit boolean; inh boolean := false; pj jsonb; pc boolean;
begin
  if me is null or p is null then return null; end if;
  -- عضو یک طرف بیرونی که مدیر نقشش را در «طرف‌های پروژه» تعیین کرده: فقط همان فهرست (party_access.sql)
  if to_regprocedure('public._pm_party_can(text)') is not null then execute 'select public._pm_party_can($1)' into pc using k; if pc is not null then return pc; end if; end if;
  select a.rl, a.lv into rl, lv from public._pm_acc_me() a;
  if p <> 'p1' and lv = 1 then return true; end if;   -- مدیر همین پروژه
  if coalesce(rl, '') = '' then return null; end if;
  kk := case when p = 'p1' then k else k || '@' || p end; nk := public._pm_acc_nk(me);
  select substr(value, length(kk) + 2) into raw from public.lists where kind = 'دسترسی نقش' and starts_with(value, kk || '=') order by id desc limit 1;
  if raw is not null then select coalesce(array_agg(btrim(x)), '{}') into r from unnest(string_to_array(raw, '|')) x where btrim(x) <> '';
  else r := coalesce(def_roles, (select array_agg(x) from jsonb_array_elements_text(d->'roles'->k) x), '{}'); end if;
  -- حساب بیرونی یا مدل v2: فقط قاعدهٔ قبلی
  if exists (select 1 from public.lists where kind = 'حساب طرف' and project_id in (p, '*') and public._pm_acc_nk(split_part(value, '¦', 1)) = nk)
     or exists (select 1 from public.lists where kind = 'قوانین سامانه' and value like 'cfg¦%' and project_id in (p, '*') and public._pm_acc_js(value)->'v'->>'accModel' = 'v2') then
    return case when exists (select 1 from unnest(r) x where position(x in rl) > 0) then true end;
  end if;
  m := d->'caps'->>k; dg := split_part(m, ':', 2)::integer; m := split_part(m, ':', 1);
  -- اگر سمتی چند ردیف داشت، تازه‌ترین ملاک است (مثل برنامه)
  select coalesce(array_agg(z.n), '{}') into sets from (select distinct on (split_part(value, '¦', 1)) split_part(value, '¦', 1) n, public._pm_acc_js(value)->'ms' ms from public.lists
     where kind = 'سمت سازمانی' and project_id in (p, '*') order by 1, id desc) z where jsonb_typeof(z.ms) = 'array' and z.ms ? m;
  is_set := rl = any(sets);
  if is_set then hit := rl = any(r);
  else hit := exists (select 1 from unnest(r) x where position(x in rl) > 0 and (x = rl or x <> all(sets))); end if;
  if not hit and cardinality(r) > 0 then
    select public._pm_acc_js(value) into pj from public.lists where kind = 'پروژه' and split_part(value, '¦', 1) = p limit 1;
    with recursive ps as (   -- سمت‌ها: ردیف پروژه روی پیش‌فرض برنامه
      select n, (array_agg(o order by w, i desc))[1] o from (
        select split_part(value, '¦', 1) n, 0 w, public._pm_acc_js(value) o, id i from public.lists where kind = 'سمت سازمانی' and project_id in (p, '*')
        union all select key, 1, '{}'::jsonb, 0 from jsonb_each(d->'def')
        union all select key, 2, jsonb_build_object('up', value), 0 from jsonb_each(d->'lib') where pj->>'posLib' in ('true', '1') and not coalesce(pj->'posDel' ? key, false)
        union all select role, 3, '{}'::jsonb, 0 from public.people where p = 'p1' and coalesce(role, '') <> ''
        union all select split_part(value, '¦', 3), 3, '{}'::jsonb, 0 from public.lists where kind = 'عضو پروژه' and split_part(value, '¦', 1) = p) q where n <> '' group by n
    ), up as (               -- بالادست هر سمت در همین بخش؛ بالادستی که وجود ندارد نادیده گرفته می‌شود
      select x.n, case when m <> '' and x.o->'mu' ? m and (coalesce(x.o->'mu'->>m, '') = '' or exists (select 1 from ps y where y.n = x.o->'mu'->>m)) then coalesce(x.o->'mu'->>m, '')
                     else coalesce(x.o->>'up', d->'def'->>x.n, '') end u from ps x
    ), ch as (               -- از هر سمتِ مجاز رو به بالا (union حلقه را می‌بندد)
      select n f, u from up where n = any(r) union select ch.f, up.u from ch join up on up.n = ch.u where ch.u <> ''
    )
    select exists (select 1 from ch join ps on ps.n = ch.u where ch.f <> ch.u and coalesce(ps.o->>'inh', 'true') <> 'false'
      and case when is_set or ps.n = any(sets) then ps.n = rl else position(ps.n in rl) > 0 end) into inh;
  end if;
  if not is_set then return case when hit or inh then true end; end if;
  if (hit or inh) and not (lv = 4 and dg > 1) then return true; end if;
  -- عضو تیم همان بخش («دسترسی: بخش»)
  return exists (select 1 from public.lists l, lateral (select public._pm_acc_js(l.value) j) a,
      lateral (select t->>'k' g, t->'p' pp from jsonb_array_elements(case when jsonb_typeof(j->'s') = 'array' then j->'s' else '[]' end) t
               union all select g0, j->g0 from unnest(array['mgr', 'lead', 'exp', 'view']) g0 where jsonb_typeof(j->'s') is distinct from 'array') t,
      lateral jsonb_array_elements_text(case when jsonb_typeof(t.pp) = 'array' then t.pp else '[]' end) w
    where l.kind = 'دسترسی: بخش' and l.project_id in (p, '*') and split_part(split_part(l.value, '¦', 1), '@', 1) = m
      and case t.g when 'mgr' then 3 when 'lead' then 3 when 'exp' then 2 when 'view' then 1 else -1 end >= dg and public._pm_acc_nk(w) = nk);
end $$;
revoke all on function public._pm_pos_ok(text, text[]) from public, anon, authenticated;

-- استثنای فردی: 1، 0 یا null
create or replace function public._pm_acc_ov(k text) returns text language sql stable security definer set search_path = public as $$
  select right(value, 1) from public.lists where kind = 'دسترسی فرد' and public._pm_acc_nk(split_part(value, '¦', 1)) = public._pm_acc_nk(public.pm_me())
     and split_part(split_part(value, '¦', 2), '=', 1) = case when coalesce(public.pm_project(), 'p1') = 'p1' then k else k || '@' || public.pm_project() end order by id desc limit 1
$$;
revoke all on function public._pm_acc_ov(text) from public, anon, authenticated;

-- ۳) همان pm_can قبلی با سهم تازهٔ سمت؛ هر نسخه فقط اگر از قبل روی سرور هست عوض می‌شود
do $do$ begin
if to_regprocedure('public.pm_can(text, integer[], text[])') is not null then execute $f$
create or replace function public.pm_can(k text, def_lv int[], def_roles text[]) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare me text := public.pm_me(); lv int; v text; ok boolean; lvs int[];
begin
  if me is null then return false; end if;
  if public.pm_is_admin() then return true; end if;
  v := public._pm_acc_ov(k); if v is not null then return v = '1'; end if;
  select level into lv from public.people where name = me;
  if lv = 1 then return true; end if;
  ok := public._pm_pos_ok(k, def_roles); if ok is not null then return ok; end if;
  select array(select nullif(trim(x), '')::int from unnest(string_to_array(split_part(value, '=', 2), ',')) x where trim(x) ~ '^-?\d+$') into lvs
    from public.lists where kind = 'دسترسی سطح' and starts_with(value, k || '=') limit 1;
  return coalesce(lv = any(coalesce(lvs, def_lv)), false);
end $$ $f$; end if;
if to_regprocedure('public.pm_can(text, integer[])') is not null then execute $f$
create or replace function public.pm_can(p_cap text, p_def integer[]) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare lv integer; v text; ok boolean; lvs integer[]; raw text;
begin
  if public.pm_me() is null then return false; end if;
  if public.pm_is_admin() then return true; end if;
  lv := public.pm_level(); if lv = 1 then return true; end if;
  v := public._pm_acc_ov(p_cap); if v is not null then return v = '1'; end if;
  ok := public._pm_pos_ok(p_cap, null); if ok is not null then return ok; end if;
  select substr(value, length(p_cap) + 2) into raw from public.lists where kind = 'دسترسی سطح' and starts_with(value, p_cap || '=') limit 1;
  if raw is not null then select coalesce(array_agg(x::integer), '{}') into lvs from unnest(string_to_array(raw, ',')) x where x ~ '^-?[0-9]$';
  else lvs := p_def; end if;
  if lv = any(lvs) then return true; end if;
  if -lv = any(lvs) then return false; end if;
  if lv = 7 and 3 = any(lvs) then return true; end if;
  return lv in (8, 9) and 6 = any(lvs);
end $$ $f$; end if;
-- نگهبان تأییدها: سمتی که درجه‌اش در «کنترل کیفیت» تعیین شده دیگر از روی واژهٔ «کیفیت» یا «ناظر» در نامش اجازه نمی‌گیرد
if to_regprocedure('public._pm_reg_ok(text, text)') is not null and to_regprocedure('public.pm_can(text, integer[])') is not null then execute $f$
create or replace function public._pm_reg_ok(k text, st text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare qc boolean;
begin
  if public.pm_is_admin() then return true; end if;
  qc := public.pm_can('qc.inspect', array[1,2]) or public.pm_can('qc.request', array[1,2,3,5]) or public.pm_can('write.hse', array[1,2,3])
        or (public._pm_pos_ok('qc.inspect', null) is not false and coalesce((select role from public.people where name = public.pm_me() limit 1), '') ~* '(کیفیت|QC|ناظر)');
  return case
    when k = 'مجوز کار' and st in ('ok', 'no') then public.pm_can('write.hse', array[1,2,3])
    when k = 'کنترل ورود مصالح' and st in ('acc', 'cond', 'rej') then qc
    when k = 'ارسال مدارک فنی' and st in ('A', 'B', 'C') then qc
    when k = 'بازرسی و آزمون' and st in ('pass', 'fail') then qc
    when k = 'تأخیر و آب‌وهوا' and st in ('ok', 'no') then false
    when k in ('کد هزینه', 'ارزیابی تأمین‌کننده') then false
    else true end;
end $$ $f$; end if;
end $do$;

-- ۴) قانون سندها یک بار برای هر درخواست حساب شود، نه برای هر ردیف (همان شرط، سریع‌تر)
do $$
declare r record; q text; c text; pat text := '(?<!SELECT )(?:public\.)?pm_can\((''[^'']+''::text), ((?:ARRAY\[[^]]*\]|''[^'']*''::integer\[\])), ((?:ARRAY\[[^]]*\](?:::text\[\])?|''[^'']*''::text\[\]))\)';
begin
  for r in select * from pg_policies where schemaname = 'public' and policyname = 'pm doc' and tablename in ('statements', 'contracts', 'letters', 'minutes', 'designs') loop
    q := regexp_replace(r.qual, pat, '(select public.pm_can(\1, \2, \3))', 'g'); c := regexp_replace(r.with_check, pat, '(select public.pm_can(\1, \2, \3))', 'g');
    if q is not null and c is not null and (q <> r.qual or c <> r.with_check) then execute format('alter policy "pm doc" on public.%I using (%s) with check (%s)', r.tablename, q, c); end if;
  end loop;
end $$;

-- ۵) سمت‌ها (بالادست و بخش‌های تعیین‌شده) را فقط مدیر سامانه یا مدیر همان پروژه می‌نویسد
create or replace function public.pm_pos_admin() returns boolean language sql stable security definer set search_path = public as $$
  select public.pm_is_admin() or (coalesce(public.pm_project(), 'p1') <> 'p1' and coalesce((select a.lv from public._pm_acc_me() a), 0) = 1)
$$;
revoke all on function public.pm_pos_admin() from public;
grant execute on function public.pm_pos_admin() to anon, authenticated;
drop policy if exists "pm pos ins" on public.lists;
create policy "pm pos ins" on public.lists as restrictive for insert with check (kind <> 'سمت سازمانی' or (select public.pm_pos_admin()));
drop policy if exists "pm pos upd" on public.lists;
create policy "pm pos upd" on public.lists as restrictive for update using (kind <> 'سمت سازمانی' or (select public.pm_pos_admin())) with check (kind <> 'سمت سازمانی' or (select public.pm_pos_admin()));
drop policy if exists "pm pos del" on public.lists;
create policy "pm pos del" on public.lists as restrictive for delete using (kind <> 'سمت سازمانی' or (select public.pm_pos_admin()));

notify pgrst, 'reload schema';

-- ۶) نتیجه
select 'صفحهٔ دسترسی‌ها روی سرور هم اعمال می‌شود' as "وضعیت",
       (select count(*) from public.lists where kind = 'سمت سازمانی' and jsonb_typeof(public._pm_acc_js(value)->'ms') = 'array' and jsonb_array_length(public._pm_acc_js(value)->'ms') > 0) as "سمت‌های تنظیم‌شده",
       (select count(*) from pg_policies where schemaname = 'public' and policyname = 'pm doc') as "جدول‌های سند";
