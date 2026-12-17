import { constellations } from "/data.js";
import { createRealtimeTransport } from "/realtime.js";

let yaw = 0;
let pitch = 0;
let active = "Ursa Major";
let baseline = null;
let sending = 0;
let transport = null;

const sessionId = new URL(location.href).searchParams.get("session");
const phoneStatus = document.querySelector("#phoneStatus");
const sensorDot = document.querySelector("#sensorDot");

if (!sessionId) {
  phoneStatus.textContent = "Session manquante — scannez le QR code affiché sur l'écran";
} else {
  try {
    transport = createRealtimeTransport(sessionId, "phone");
    transport.setStatusCallback(connected => {
      phoneStatus.textContent = connected ? "Serveur connecté" : "Serveur déconnecté";
      sensorDot.classList.toggle("on", connected);
    });
    transport.setPresence();
    transport.onPresence(connected => {
      if (connected) {
        phoneStatus.textContent = "Écran connecté";
        sensorDot.classList.add("on");
      } else {
        phoneStatus.textContent = "Écran indisponible";
        sensorDot.classList.remove("on");
      }
    });
    transport.onState(remote => {
      if (!remote || typeof remote !== "object") return;
      yaw = Math.max(-180, Math.min(180, Number(remote.yaw) || 0));
      pitch = Math.max(-85, Math.min(85, Number(remote.pitch) || 0));
      active = typeof remote.active === "string" ? remote.active : active;
    });
  } catch (error) {
    phoneStatus.textContent = error.message;
  }
}

const list = document.querySelector("#constellations");
for (const c of constellations) {
  const button = document.createElement("button");
  button.className = "constellation" + (c.name === active ? " active" : "");
  button.innerHTML = `${c.fr}<span>${c.name}</span>`;
  button.addEventListener("click", () => select(c));
  list.append(button);
}

async function send() {
  if (sending) return;
  sending = requestAnimationFrame(async () => {
    sending = 0;
    if (transport) await transport.writeState({ yaw, pitch, active }).catch(() => {});
  });
}

function select(c) {
  active = c.name;
  yaw = c.ra - 180;
  pitch = c.dec;
  document.querySelectorAll(".constellation").forEach((b,i) => b.classList.toggle("active", constellations[i].name === c.name));
  document.querySelector("#learnName").textContent = c.fr;
  document.querySelector("#learnHistory").textContent = c.history;
  document.querySelector("#learnMeaning").textContent = c.meaning;
  document.querySelector("#learn").classList.add("open");
  send();
}

document.querySelectorAll(".pad button").forEach(button => {
  const move = () => {
    const d = button.dataset.d;
    if (d === "left") yaw -= 8;
    if (d === "right") yaw += 8;
    if (d === "up") pitch = Math.min(85, pitch + 8);
    if (d === "down") pitch = Math.max(-85, pitch - 8);
    send();
  };
  button.addEventListener("click", move);
  button.addEventListener("pointerdown", event => { event.preventTarget = true; });
});

function handleOrientation(event) {
  if (baseline === null) baseline = { alpha:event.alpha, beta:event.beta };
  const deltaAlpha = (event.alpha - baseline.alpha + 540) % 360 - 180;
  yaw = Math.max(-180, Math.min(180, deltaAlpha));
  pitch = Math.max(-85, Math.min(85, (event.beta - 45) * 1.8));
  document.querySelector("#orb div").style.transform = `translate(${Math.max(-18, Math.min(18, yaw / 5))}px,${Math.max(-18, Math.min(18, pitch / 5))}px)`;
  send();
}

async function enableMotion() {
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      const permission = await DeviceOrientationEvent.requestPermission();
      if (permission !== "granted") throw new Error("Permission refusée");
    }
    baseline = null;
    window.addEventListener("deviceorientation", handleOrientation);
    document.querySelector("#motionStatus").textContent = "Capteurs actifs";
    document.querySelector("#sensorDot").classList.add("on");
  } catch (error) {
    document.querySelector("#motionStatus").textContent = "Capteur indisponible — utilisez les boutons";
  }
}

document.querySelector("#enableMotion").addEventListener("click", enableMotion);
select(constellations[0]);
