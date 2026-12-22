#!/usr/bin/env bash
# انتشار: شمارهٔ ساخت را به‌روز می‌کند، سینتکس اسکریپت اصلی را می‌سنجد، کامیت و پوش می‌کند.
# استفاده: tools/deploy.sh "پیام کامیت"
set -e
# منبع برنامه src/app/ است؛ index.html ریشه ساخته می‌شود (tools/build.sh) و همان منتشر می‌شود.
cd "$(dirname "$0")/.."
B=$(date -u +%Y%m%d%H%M%S)
sed -i "s/<meta name=\"pm-build\" content=\"[0-9]*\">/<meta name=\"pm-build\" content=\"$B\">/" src/app/shell.html
# ساخت نسخهٔ انتشار از منبع (کوچک‌سازی JS و CSS)
tools/build.sh
echo "$B" > build.txt
# بایگانی نسخه‌ها برای «نسخه‌های قبلی سایت» (ادمین): رونوشت دست‌نخورده (git همان blob را دوباره ذخیره نمی‌کند)، ۱۰ نسخهٔ آخر
mkdir -p v
cp index.html "v/$B.html"
python3 - "$B" "$1" <<'PY'
import json, os, sys, glob
b, msg = sys.argv[1], sys.argv[2].split('\n')[0][:140]
p = 'v/list.json'
try: L = json.load(open(p))
except Exception: L = []
L = [x for x in L if str(x.get('b')) != b]
L.insert(0, {'b': b, 'm': msg})
L = L[:10]
keep = {str(x['b']) for x in L}
for f in glob.glob('v/*.html'):
    if os.path.basename(f)[:-5] not in keep: os.remove(f)
L = [x for x in L if os.path.exists('v/%s.html' % x['b'])]
json.dump(L, open(p, 'w'), ensure_ascii=False, indent=0)
PY
T=$(mktemp -d)
# بزرگ‌ترین اسکریپت درون‌خطی همان اسکریپت اصلی است (به جایگاهش وابسته نیست)
python3 -c "import re,sys;s=open('index.html').read();b=re.findall(r'<script>([\s\S]*?)</script>',s);open(sys.argv[1],'w').write(max(b,key=len))" "$T/main.js"
node --check "$T/main.js"
for f in $(grep -oE 'assets/[A-Za-z0-9._-]+' index.html | sort -u); do [ -s "$f" ] || { echo "فایل $f ساخته نشده"; exit 1; }; case "$f" in *.js) node --check "$f";; esac; done
# اسکریپت‌های کوچک‌تر هم سینتکس‌شان سنجیده شود
python3 -c "import re,sys;s=open('index.html').read();b=re.findall(r'<script>([\s\S]*?)</script>',s);[open(sys.argv[1]+'/s%d.js'%i,'w').write(x) for i,x in enumerate(b)]" "$T"
for f in "$T"/s*.js; do node --check "$f"; done
# آزمون پیش از انتشار (دسکتاپ و گوشی، دادهٔ ساختگی)؛ اگر خطا داشت انتشار متوقف می‌شود. رد کردن: SKIP_TEST=1
[ -n "$SKIP_TEST" ] || tools/test/run.sh
git add -A
git commit -q -m "$1"
BR=$(git branch --show-current)
for i in 1 2 3 4; do git push -q -u origin "$BR" && break; sleep $((2**i)); done
echo "pushed $(git rev-parse --short HEAD) build $B"
