#!/usr/bin/env python3
"""سرور موقت آزمون‌ها: python3 tools/test/serve.py PORT
همان http.server با صف بلندتر. صف پیش‌فرض پنج‌تایی است و وقتی چند مرورگر با هم بار می‌شوند درخواست جا می‌ماند؛
مرورگر بعد از ۱، ۳، ۷ و ۱۵ ثانیه دوباره می‌فرستد و آزمون بی‌دلیل «دیر شد» می‌دهد."""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Server(ThreadingHTTPServer):
    request_queue_size = 256
    daemon_threads = True


Server(('', int(sys.argv[1])), SimpleHTTPRequestHandler).serve_forever()
