#!/usr/bin/env bash
# ساخت: src/app/ (منبعِ قابل ویرایش) ← src/index.html (یک‌تکه، در git نیست) ← index.html (کوچک‌شده، همان که منتشر می‌شود)
set -e
cd "$(dirname "$0")/.."
{ [ -d tools/node_modules/terser ] && [ -d tools/node_modules/css-tree ]; } || (cd tools && npm install --silent >/dev/null)
node tools/parts.js check
node tools/parts.js join
node tools/build.js src/index.html index.html
