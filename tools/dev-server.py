"""Dev server for design work.

Serves src/Orbit/wwwroot plus the real Orbit data folder under /data, so the UI runs
in a normal browser with your actual library:

    python tools/dev-server.py
    open http://127.0.0.1:8124/index.html?demo=1&data=/data

Use ?demo=1 for a demo library, ?demo=empty for the empty state.
"""
import http.server
import os
import sys
import urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "Orbit", "wwwroot")
DATA = os.path.join(os.environ.get("APPDATA", ""), "Orbit")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8124


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean = urllib.parse.urlparse(path).path
        if clean.startswith("/data/"):
            rel = clean[len("/data/"):]
            return os.path.join(DATA, *[p for p in rel.split("/") if p])
        if clean in ("", "/"):
            return os.path.join(ROOT, "index.html")
        return os.path.join(ROOT, *[p for p in clean.lstrip("/").split("/") if p])

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    os.chdir(ROOT)
    print(f"http://127.0.0.1:{PORT}/index.html?demo=1&data=/data")
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as httpd:
        httpd.serve_forever()
