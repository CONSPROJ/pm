# سامانهٔ پروژه

- منبع برنامه `src/app/` است. فهرست فایل‌ها و ترتیبشان: `src/app/shell.html`. `src/index.html` و `index.html` ساخته می‌شوند؛ دستی ویرایش نشوند.
- ساخت: `tools/build.sh` · آزمون: `tools/test/run.sh` · انتشار: `tools/deploy.sh "پیام"`
- بررسی سریع پس از هر ویرایش: `node tools/parts.js check`
- خطای مرورگر در خط N از `src/index.html`: `node tools/parts.js where N`
- قواعد کار: `docs/FEATURE-RULES.md` · معماری و مرحله‌ها: `docs/ARCHITECTURE.md` · تاریخچه: `docs/CHANGELOG.md`
