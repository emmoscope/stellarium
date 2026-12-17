import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer, WebSocket } from "ws";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const port = Number(process.env.PORT || 3000);
const sessions = new Map();

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      state: { yaw: 0, pitch: 0, active: "Ursa Major", updatedAt: 0 },
      clients: new Set()
    });
  }
  return sessions.get(sessionId);
}

function send(ws, message) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
}

function broadcast(sessionId, message, except = null) {
  for (const client of getSession(sessionId).clients) {
    if (client !== except) send(client, message);
  }
}

async function handleStatic(req, res) {
  const url = new URL(req.url, "http://localhost");
  let pathname = url.pathname;
  if (pathname === "/") pathname = "/index.html";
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

const server = http.createServer(handleStatic);
const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", ws => {
  ws.metadata = null;

  ws.on("message", raw => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (message.type === "join") {
      if (!/^[A-Za-z0-9_-]{12,80}$/.test(message.session || "") ||
          !["screen", "phone"].includes(message.role)) return;

      ws.metadata = { session: message.session, role: message.role };
      const session = getSession(message.session);
      session.clients.add(ws);
      send(ws, { type: "state", state: session.state });
      send(ws, { type: "presence", role: "screen", connected: [...session.clients].some(client => client.metadata?.role === "screen") });
      send(ws, { type: "presence", role: "phone", connected: [...session.clients].some(client => client.metadata?.role === "phone") });
      broadcast(message.session, { type: "presence", role: message.role, connected: true }, ws);
      return;
    }

    if (!ws.metadata) return;

    if (message.type === "state") {
      const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0));
      const session = getSession(ws.metadata.session);
      session.state = {
        yaw: clamp(message.state?.yaw, -180, 180),
        pitch: clamp(message.state?.pitch, -85, 85),
        active: typeof message.state?.active === "string" ? message.state.active.slice(0, 40) : session.state.active,
        updatedAt: Date.now()
      };
      broadcast(ws.metadata.session, { type: "state", state: session.state });
    }
  });

  ws.on("close", () => {
    if (!ws.metadata) return;
    const { session, role } = ws.metadata;
    const sessionData = getSession(session);
    sessionData.clients.delete(ws);
    broadcast(session, { type: "presence", role, connected: [...sessionData.clients].some(client => client.metadata?.role === role) });
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Stellarium running on http://localhost:${port}`);
  console.log(`Screen: http://<adresse-du-PC>:${port}/screen`);
  console.log(`Phone:  http://<adresse-du-PC>:${port}/phone`);
});
