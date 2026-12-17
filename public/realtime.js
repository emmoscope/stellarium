export function createRealtimeTransport(sessionId, role) {
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(sessionId)) throw new Error("Identifiant de session invalide");

  let socket;
  let stateCallback = () => {};
  let presenceCallback = () => {};
  let statusCallback = () => {};
  let reconnectTimer;

  function connect() {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    socket = new WebSocket(`${protocol}//${location.host}/ws`);

    socket.addEventListener("open", () => {
      statusCallback(true);
      socket.send(JSON.stringify({ type: "join", session: sessionId, role }));
    });

    socket.addEventListener("message", event => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (message.type === "state") stateCallback(message.state);
      if (message.type === "presence") presenceCallback(message.connected, message.role);
    });

    socket.addEventListener("close", () => {
      statusCallback(false);
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connect, 1000);
    });

    socket.addEventListener("error", () => socket.close());
  }

  connect();

  return {
    setStatusCallback(callback) { statusCallback = callback; },
    setPresence() {},
    onPresence(callback) { presenceCallback = (connected, otherRole) => {
      if (otherRole === (role === "screen" ? "phone" : "screen")) callback(connected);
    }; },
    onState(callback) { stateCallback = callback; },
    writeState(state) {
      if (socket?.readyState !== WebSocket.OPEN) return Promise.reject(new Error("Serveur déconnecté"));
      socket.send(JSON.stringify({ type: "state", state }));
      return Promise.resolve();
    },
    disconnect() {
      clearTimeout(reconnectTimer);
      socket?.close();
    }
  };
}
