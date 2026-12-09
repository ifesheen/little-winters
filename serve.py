#!/usr/bin/env python3
"""Run Little Winters:  python3 -B serve.py   (then open http://127.0.0.1:4325)

Whatever is inside new-works/ becomes a new globe on the next reload.
Before putting the site online, run  python3 -B serve.py --build  to write new-works.js.
"""
import json
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
IMAGES = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"}
FILMS = {".mp4", ".webm", ".mov", ".m4v"}


def pretty(stem):
    words = re.sub(r"[-_]+", " ", stem).strip()
    return words[:1].upper() + words[1:]


def media(path):
    ext = path.suffix.lower()
    kind = "img" if ext in IMAGES else "film" if ext in FILMS else None
    if not kind:
        return None
    return {"type": kind, "src": quote(path.relative_to(ROOT).as_posix()), "cap": pretty(path.stem)}


def new_works():
    folder = ROOT / "new-works"
    works = []
    if folder.exists():
        for item in sorted(folder.iterdir()):
            if item.name.startswith((".", "_")) or item.name.lower().startswith("readme"):
                continue
            info = {}
            if item.is_dir():
                files = sorted(item.iterdir())
                note = item / "info.json"
                if note.exists():
                    try:
                        info = json.loads(note.read_text(encoding="utf-8"))
                    except ValueError as error:
                        print(f"  {note}: {error}")
                title = pretty(item.name)
            else:
                files, title = [item], pretty(item.stem)
            found = [m for m in (media(f) for f in files if not f.name.startswith(".")) if m]
            if found:
                works.append({"id": quote(item.name), "title": title, "media": found, **{
                    k: info[k] for k in ("title", "ritual", "riddle", "line", "link", "linkTitle") if k in info}})
    return "window.NEW_WORKS = " + json.dumps(works, ensure_ascii=False, indent=1) + ";\n"


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] == "/new-works.js":
            body = new_works().encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        # phones (Safari) only play video when the server can send parts of a file
        wanted = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", ""))
        path = Path(self.translate_path(self.path))
        if not (wanted and any(wanted.groups()) and path.is_file()):
            return super().do_GET()
        size = path.stat().st_size
        first, last = wanted.groups()
        if first:
            start, end = int(first), min(int(last) if last else size - 1, size - 1)
        else:
            start, end = max(size - int(last), 0), size - 1
        if start > end:
            self.send_error(416)
            return
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        with path.open("rb") as handle:
            handle.seek(start)
            left = end - start + 1
            while left:
                chunk = handle.read(min(left, 65536))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    return
                left -= len(chunk)


if __name__ == "__main__":
    if "--build" in sys.argv:
        (ROOT / "new-works.js").write_text(new_works(), encoding="utf-8")
        print("new-works.js written")
    else:
        port = int(os.environ.get("PORT", 4325))
        print(f"Little Winters: http://127.0.0.1:{port}")
        ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(ROOT))).serve_forever()
