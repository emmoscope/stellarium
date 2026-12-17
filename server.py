import json
import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent / "public"
STATE = {"yaw": 0, "pitch": 0, "active": "Ursa Major", "updatedAt": 0}


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, value):
        body = json.dumps(value).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/state":
            self.send_json(200, STATE)
            return

        if path == "/":
            file_path = ROOT / "index.html"
        elif path in ("/screen", "/screen.html"):
            file_path = ROOT / "screen.html"
        elif path in ("/phone", "/phone.html"):
            file_path = ROOT / "phone.html"
        else:
            file_path = ROOT / path.lstrip("/")

        try:
            content = file_path.read_bytes()
        except (FileNotFoundError, IsADirectoryError):
            self.send_error(404)
            return

        if not file_path.resolve().is_relative_to(ROOT.resolve()):
            self.send_error(403)
            return

        mime = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        if urlparse(self.path).path != "/api/state":
            self.send_json(404, {"error": "Not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", 0))
            if length > 16384:
                raise ValueError
            incoming = json.loads(self.rfile.read(length).decode("utf-8"))
            STATE["yaw"] = max(-180, min(180, float(incoming.get("yaw", 0))))
            STATE["pitch"] = max(-85, min(85, float(incoming.get("pitch", 0))))
            active = incoming.get("active", STATE["active"])
            STATE["active"] = str(active)[:40]
            STATE["updatedAt"] += 1
            self.send_json(200, {"ok": True})
        except (ValueError, TypeError, json.JSONDecodeError):
            self.send_json(400, {"error": "Invalid JSON"})

    def log_message(self, format, *args):
        print("%s - %s" % (self.address_string(), format % args))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "3000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"Stellarium running on http://localhost:{port}")
    print("Screen: /screen  Phone controller: /phone")
    server.serve_forever()
