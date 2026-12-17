import { constellations } from "/data.js";
import { createRealtimeTransport } from "/realtime.js";

const canvas = document.querySelector("#sky");
const ctx = canvas.getContext("2d");
const status = document.querySelector("#status");
const details = document.querySelector("#details");
const qrPanel = document.querySelector("#qrPanel");
const connectionBadge = document.querySelector("#connectionBadge");
let state = { yaw: 0, pitch: 0, active: "Ursa Major" };
let hover = null;
let positions = [];
let transport = null;

function createSessionId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

const url = new URL(location.href);
let sessionId = url.searchParams.get("session");
if (!sessionId) {
  sessionId = createSessionId();
  url.searchParams.set("session", sessionId);
  history.replaceState({}, "", url);
}

const phoneUrl = new URL("/phone.html", location.origin);
phoneUrl.searchParams.set("session", sessionId);

if (window.QRCode) {
  new QRCode(document.querySelector("#qr"), {
    text: phoneUrl.href,
    width: 180,
    height: 180,
    colorDark: "#ffffff",
    colorLight: "#05091a",
    correctLevel: QRCode.CorrectLevel.H
  });
}

try {
  transport = createRealtimeTransport(sessionId, "screen");
  transport.setStatusCallback(connected => {
    if (connected) {
      status.textContent = "Serveur connecté · en attente du téléphone…";
    } else {
      status.textContent = "Connexion au serveur indisponible";
    }
  });
  transport.setPresence();
  transport.onPresence(connected => {
    connectionBadge.textContent = connected
      ? "Télécommande connectée"
      : "Connexion télécommande : en attente";
    qrPanel.classList.toggle("hidden", connected);
  });
  transport.onState(remote => {
    if (!remote || typeof remote !== "object") return;
    state = {
      yaw: Math.max(-180, Math.min(180, Number(remote.yaw) || 0)),
      pitch: Math.max(-85, Math.min(85, Number(remote.pitch) || 0)),
      active: typeof remote.active === "string" ? remote.active : state.active
    };
  });
} catch (error) {
  status.textContent = error.message;
  connectionBadge.textContent = "Serveur WebSocket indisponible";
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize);
resize();

function project(c) {
  const scale = Math.min(innerWidth, innerHeight) / 5.8;
  const dx = ((((c.ra - 180 - state.yaw + 540) % 360) + 360) % 360) - 180;
  const dy = c.dec - state.pitch;
  return { x: innerWidth / 2 + dx * scale / 18, y: innerHeight / 2 - dy * scale / 18 };
}

function drawBackground() {
  ctx.fillStyle = "#020818";
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 160; i++) {
    const x = (i * 183.7) % innerWidth;
    const y = (i * 97.3) % innerHeight;
    const a = .18 + (i % 5) * .12;
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(x, y, i % 11 === 0 ? 1.2 : .55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function draw() {
  drawBackground();
  positions = [];
  for (const c of constellations) {
    const center = project(c);
    if (center.x < -180 || center.x > innerWidth + 180 || center.y < -180 || center.y > innerHeight + 180) continue;
    positions.push({ c, center });
    const active = c.name === state.active || c.name === hover;
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.strokeStyle = active ? "rgba(116,190,255,.9)" : "rgba(175,205,255,.55)";
    ctx.lineWidth = active ? 1.8 : 1;
    for (const [a, b] of c.lines) {
      ctx.beginPath();
      ctx.moveTo(c.stars[a][0], c.stars[a][1]);
      ctx.lineTo(c.stars[b][0], c.stars[b][1]);
      ctx.stroke();
    }
    for (const [x, y, r] of c.stars) {
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#79baff";
      ctx.shadowBlur = active ? 14 : 7;
      ctx.beginPath(); ctx.arc(x, y, r * (active ? 1.25 : 1), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.shadowBlur = 0;
    ctx.fillStyle = active ? "#fff" : "#bac7e3";
    ctx.font = `${active ? 600 : 500} 13px system-ui`;
    ctx.fillText(c.fr, center.x - 24, center.y + 58);
  }
  requestAnimationFrame(draw);
}
draw();

function openDetails(c) {
  state.active = c.name;
  document.querySelector("#name").textContent = c.fr;
  document.querySelector("#history").textContent = c.history;
  document.querySelector("#meaning").textContent = c.meaning;
  details.classList.add("open");
  sendState();
}

async function sendState() {
  if (transport) await transport.writeState(state).catch(() => {});
}

canvas.addEventListener("click", event => {
  let nearest = null;
  let distance = 85;
  for (const p of positions) {
    const d = Math.hypot(event.clientX - p.center.x, event.clientY - p.center.y);
    if (d < distance) { nearest = p.c; distance = d; }
  }
  if (nearest) openDetails(nearest);
});

document.querySelector("#close").addEventListener("click", () => details.classList.remove("open"));

addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") state.yaw -= 8;
  if (event.key === "ArrowRight") state.yaw += 8;
  if (event.key === "ArrowUp") state.pitch = Math.min(85, state.pitch + 8);
  if (event.key === "ArrowDown") state.pitch = Math.max(-85, state.pitch - 8);
  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) sendState();
});
