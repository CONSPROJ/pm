#!/usr/bin/env bash
# index.html ساخته‌شده را روی یک سرور موقت با آزمون smoke می‌سنجد
set -e
cd "$(dirname "$0")/../.."
# اگر منبع از نسخهٔ ساخته‌شده تازه‌تر است، اول ساخته شود؛ وگرنه آزمون روی نسخهٔ قبلی اجرا می‌شود و خطای تازه دیده نمی‌شود
node tools/parts.js join
[ index.html -nt src/index.html ] || tools/build.sh >/dev/null
PORT=${PORT:-8799}
python3 -m http.server "$PORT" >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null || true' EXIT
sleep 1
node tools/test/smoke.js "http://localhost:$PORT/index.html"
# هیچ متنی روی متن دیگر نیفتد (گوشی و دسکتاپ، روشن و تیره)؛ برخورد = توقف انتشار
node tools/test/overlap.js "http://localhost:$PORT/index.html"
# قواعد تجربهٔ کاربری (دکمهٔ تکراری، زبانهٔ «تازه»، صفر پررنگ، حالت خالی بی‌اقدام…)؛ هیچ قاعده‌ای از خط مبنا بدتر نشود
node tools/test/uxrules.js "http://localhost:$PORT/index.html" --gate
