import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const port = Number(process.env.PORT || 3000);
const clients = new Set();

let state = { yaw: 0, pitch: 0, active: "Ursa Major", updatedAt: 0 };

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8"
};

function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

function broadcast() {
  const payload = `data: ${JSON.stringify(state)}\n\n`;
  for (const res of clients) res.write(payload);
}

async function handleStatic(req, res) {
  const url = new URL(req.url, "http://localhost");
  let pathname = url.pathname;
  if (pathname === "/") pathname = "/screen.html";
  if (pathname === "/screen") pathname = "/screen.html";
  if (pathname === "/phone") pathname = "/phone.html";

  const file = join(root, pathname);
  if (!file.startsWith(root)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const content = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream" });
    res.end(content);
  } catch {
    res.writeHead(404).end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive"
    });
    res.write(`data: ${JSON.stringify(state)}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (url.pathname === "/api/state" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 16_384) req.destroy();
    });
    req.on("end", () => {
      try {
        const input = JSON.parse(body);
        const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0));
        state = {
          yaw: clamp(input.yaw, -180, 180),
          pitch: clamp(input.pitch, -85, 85),
          active: typeof input.active === "string" ? input.active.slice(0, 40) : state.active,
          updatedAt: Date.now()
        };
        broadcast();
        sendJson(res, 200, { ok: true });
      } catch {
        sendJson(res, 400, { error: "Invalid JSON" });
      }
    });
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  await handleStatic(req, res);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Stellarium running on http://localhost:${port}`);
  console.log(`Screen: /screen  Phone controller: /phone`);
});
