#!/usr/bin/env bash
# index.html ساخته‌شده را روی یک سرور موقت با آزمون smoke می‌سنجد
set -e
cd "$(dirname "$0")/../.."
# اگر منبع از نسخهٔ ساخته‌شده تازه‌تر است، اول ساخته شود؛ وگرنه آزمون روی نسخهٔ قبلی اجرا می‌شود و خطای تازه دیده نمی‌شود
node tools/tokens.js check
node tools/deps.js check
node tools/icon.js check
node tools/test/unit.js
node tools/test/repaint.js
node tools/parts.js join
[ index.html -nt src/index.html ] || tools/build.sh >/dev/null
PORT=${PORT:-8799}
python3 tools/test/serve.py "$PORT" >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null || true' EXIT
sleep 1
U="http://localhost:$PORT/index.html"
OUT=$(mktemp -d); trap 'kill $SRV 2>/dev/null || true; rm -rf "$OUT"' EXIT
# بیست و چهار آزمون؛ شکست هر کدام = توقف انتشار. سه‌تای اول هم‌زمان؛ crud و overlap خودشان چند صفحهٔ موازی دارند و تنها
# اجرا می‌شوند (همه با هم، پردازنده را پر می‌کند و خطای دروغین «هنوز بار نشده» می‌دهد)
# smoke: همهٔ بخش‌ها بی‌خطا باز شوند · crud: ثبت، ویرایش، حذف و رد سرور از روی خود فرم‌ها
# access: درجهٔ هر سمت در هر بخش، بالادست و پایین‌دست، بازخوانی و رد سرور
# idle: خروج خودکار پس از چند روز بی‌استفاده، هنگام باز شدن صفحه
# offline: فایل‌های جدا، حالت بی‌اینترنت، نسخهٔ تازه و بایگانی
# overlap: هیچ متنی روی متن دیگر نیفتد (گوشی و دسکتاپ، روشن و تیره)
# steady: با یک تغییر کوچک صفحه از نو ساخته نشود، نپرد و متن ثبت‌نشده نپرد
# login: ورود بی‌فهرست افراد، و متن کاربر هرگز به شکل کد به صفحه نرسد
# team: فضای خصوصی تیم از ساخت مدرک تا ارسال به پروژه و پروژهٔ دیگر؛ مدیر سامانه نبیند
# roles: مدیر اصلی، مدیر پروژه و پشتیبان فنی؛ حالت نگهداری، تاریخچهٔ اطلاعات پروژه و قفل مرحله
# console: کنسول مدیریت؛ کارهای منتظر، برگشت گوشی، جست‌وجو و اعمال همان‌لحظهٔ قوانین
# newproject: ساختن پروژه در سه قدم؛ نقش کارفرما و نماینده‌ها در همان پروژه، ساخت حساب نماینده و اولین ورود
# phase: عوض شدن مرحلهٔ پروژه پیش از ذخیره نشان داده شود، بخش داده‌دار خاموش نشود و خانه و میز کار دنبال مرحله بیاید
# handover: مالک از «واحد من» درخواست بدهد، تیم بپذیرد و به پیمانکار بسپارد، و مالک نتیجه یا دلیل را ببیند
# registers: دفترهای کارگاهی از ثبت تا رد با دلیل، ارسال دوباره و تأیید؛ خبر به ثبت‌کننده، «منتظر شما» از همان ورود و برگشت گوشی
# desk: پیشرفت فیزیکی از شروع خودکار تا ثبت درصد هر محل، همهٔ پروژه‌ها و مرخصی
# task: کارت فعالیت؛ شروع، درصد، مانع، نظر، پایان، برگشت و تأیید واقعاً ثبت شود، کارت همان لحظه عوض شود و جای خود را نگه دارد
# doclist: فهرست اسناد؛ ستون‌ها دقیقاً زیر سرستون، ردیف‌ها هم‌ارتفاع، عکس پیمانکار و مسئول، نوار مرحله‌ها، باز شدن ردیف در همان جا، جدول و گوشی
# machine: ماشین‌آلات؛ دستگاه تازه، کارکرد، خرابی و تعمیر، هزینه، مدرک و تحویل از روی کارت دستگاه
# owner: کارت مالک؛ واحد، قسط و پرداخت، انتخاب مصالح با رفت‌وبرگشت مالک و تیم، و ندیدن حساب مالک دیگر
# review: میز رسیدگی (کارت‌های فعالیت)؛ تأیید و برگرداندن با رفتن به مورد بعدی، «بعداً»، یادآوری گروهی، انتخاب چندتایی، برگشت گوشی
# home: خانه؛ چهار زبانه، تختهٔ کارها (کشیدن، شروع، فیلتر)، هفته، زبانه‌ها به اندازهٔ اجازهٔ هر کس، چیدمان قدیمی و گوشی
# motion: هر جابه‌جایی یک حرکت کوتاه، پنجره واقعاً بسته شود، و «کاهش حرکت» همه را خاموش کند
# excel: فایل اکسل بیرون از صفحه و کامل ساخته شود، از «⋯» گوشی هم بیاید و بی‌اجازه بسته باشد؛ همهٔ خروجی‌های سایت
# pdf: گزارش روی گوشی با لمس و با اینترنت کند باز شود، واقعاً فایل PDF شود، دکمهٔ «ذخیره» دیده شود و نشان‌ها رنگ خودشان را داشته باشند
# palette: نوشته و نشان هر دسته در همهٔ پالت‌ها، روز و شب، خوانا بماند
# frame: قاب دسکتاپ؛ دو نوار بالا، پنهان و ترتیب ستون کناری، پیش‌فرض مدیر، و پیدا شدن بخش پنهان
# uxrules: قواعد تجربهٔ کاربری (دکمهٔ تکراری، زبانهٔ «تازه»، صفر پررنگ، حالت خالی بی‌اقدام…) از خط مبنا بدتر نشود
run(){ local n=$1; shift; if node "tools/test/$n.js" "$U" "$@" >"$OUT/$n" 2>&1; then echo ok >"$OUT/$n.rc"; else echo bad >"$OUT/$n.rc"; fi; }
run smoke & A=$!; run offline & B=$!; run uxrules --gate & C=$!; run pdf & D=$!; wait $A $B $C $D
run crud & A=$!; run access & B=$!; run palette & C=$!; run frame & D=$!; wait $A $B $C $D
run steady & A=$!; run newproject & B=$!; run handover & C=$!; run desk & D=$!; wait $A $B $C $D
run idle & A=$!; run excel & B=$!; run phase & C=$!; run console & D=$!; wait $A $B $C $D
run login & A=$!; run team & B=$!; run roles & C=$!; run registers & D=$!; run task & E=$!; wait $A $B $C $D $E
run machine & A=$!; run owner & B=$!; run review & C=$!; run home & D=$!; wait $A $B $C $D
run motion
run overlap & A=$!; run doclist & B=$!; wait $A $B
FAIL=0
for n in smoke crud access idle steady login team roles console newproject phase handover registers desk task doclist machine owner review home motion excel pdf palette offline overlap uxrules frame; do echo "── $n: $(cat "$OUT/$n.rc")"; cat "$OUT/$n"; [ "$(cat "$OUT/$n.rc")" = ok ] || FAIL=1; done
exit $FAIL
