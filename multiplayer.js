(() => {
  const el = id => document.getElementById(id);
  const panel = el("onlinePanel");
  if (!panel) return;

  let socket = null;
  let playerId = null;
  let lobbyCode = null;
  let hostId = null;
  let players = [];

  const status = message => { el("onlineStatus").textContent = message; };
  const renderPlayers = () => {
    const list = el("mpPlayers");
    list.replaceChildren();
    for (const player of players) {
      const item = document.createElement("li");
      item.textContent = player.name + (player.id === hostId ? " (Host)" : "") + (player.id === playerId ? " (You)" : "");
      list.append(item);
    }
    el("mpHost").textContent = "Host: " + ((players.find(p => p.id === hostId) || {}).name || "Unknown");
  };
  const showLobby = () => {
    el("mpLobby").hidden = !lobbyCode;
    if (lobbyCode) {
      el("mpCodeDisplay").textContent = lobbyCode;
      renderPlayers();
    }
  };
  const send = payload => {
    if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
  };

  function connect(action) {
    const address = el("mpServer").value.trim();
    const name = el("mpName").value.trim() || "Voidwalker";
    if (!/^wss?:\/\//i.test(address)) {
      status("Enter a WebSocket server address beginning with ws:// or wss://.");
      return;
    }
    if (socket) socket.close();
    localStorage.setItem("voidborn_mp_server", address);
    status("Connecting…");
    socket = new WebSocket(address);
    socket.addEventListener("open", () => {
      status("Connected. Joining lobby…");
      send(action === "create" ? { type: "create", name } : { type: "join", name, code: el("mpCode").value.trim().toUpperCase() });
    });
    socket.addEventListener("message", event => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      if (message.type === "welcome") {
        playerId = message.playerId;
        lobbyCode = message.code;
        hostId = message.hostId;
        players = message.players || [];
        status("Lobby ready. Share the invite code with your friends.");
        showLobby();
      } else if (message.type === "playerJoined") {
        if (!players.some(p => p.id === message.player.id)) players.push(message.player);
        renderPlayers();
        status(message.player.name + " joined the lobby.");
      } else if (message.type === "playerLeft") {
        players = players.filter(p => p.id !== message.playerId);
        renderPlayers();
        status(message.playerName + " left the lobby.");
      } else if (message.type === "hostChanged") {
        hostId = message.hostId;
        renderPlayers();
        status(message.hostName + " is now the host.");
      } else if (message.type === "playerState") {
        const index = players.findIndex(p => p.id === message.player.id);
        if (index >= 0) players[index] = message.player;
      } else if (message.type === "left") {
        lobbyCode = null;
        players = [];
        showLobby();
        status("You left the lobby.");
      } else if (message.type === "error") {
        status(message.message || "The multiplayer server returned an error.");
      }
    });
    socket.addEventListener("close", () => {
      if (lobbyCode) status("Disconnected from the lobby server.");
      lobbyCode = null;
      players = [];
      showLobby();
    });
    socket.addEventListener("error", () => status("Could not connect. Check the server address and try again."));
  }

  el("mpServer").value = localStorage.getItem("voidborn_mp_server") || "";
  el("onlineOpen").addEventListener("click", () => {
    el("intro").hidden = true;
    panel.hidden = false;
  });
  el("onlineClose").addEventListener("click", () => {
    panel.hidden = true;
    el("intro").hidden = false;
  });
  el("mpCreate").addEventListener("click", () => connect("create"));
  el("mpJoin").addEventListener("click", () => {
    if (!/^[A-Z0-9]{6}$/i.test(el("mpCode").value.trim())) {
      status("Invite codes are six letters or numbers.");
      return;
    }
    connect("join");
  });
  el("mpLeave").addEventListener("click", () => {
    send({ type: "leave" });
    if (socket) socket.close();
    socket = null;
    lobbyCode = null;
    players = [];
    showLobby();
    status("You left the lobby.");
  });
  window.addEventListener("beforeunload", () => {
    if (socket) socket.close();
  });
})();
