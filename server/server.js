const http = require("node:http");
const crypto = require("node:crypto");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT || 8080);
const MAX_PLAYERS = 4;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rooms = new Map();
const clients = new Map();

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "void-born-multiplayer", rooms: rooms.size }));
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });

function send(ws, type, data = {}) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type, ...data }));
}

function cleanName(value) {
  return String(value || "Voidwalker").replace(/[^a-zA-Z0-9 _-]/g, "").trim().slice(0, 18) || "Voidwalker";
}

function makeCode() {
  let code;
  do {
    code = "";
    for (let i = 0; i < 6; i++) code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
  } while (rooms.has(code));
  return code;
}

function publicPlayer(player) {
  return { id: player.id, name: player.name, x: player.x, y: player.y, realm: player.realm, host: player.host };
}

function snapshot(room) {
  return [...room.players.values()].map(publicPlayer);
}

function broadcast(room, type, data, exceptId) {
  for (const player of room.players.values()) {
    if (player.id !== exceptId) send(player.ws, type, data);
  }
}

function removeFromRoom(ws) {
  const client = clients.get(ws);
  if (!client || !client.code) return;
  const room = rooms.get(client.code);
  if (!room) {
    client.code = null;
    return;
  }
  const removed = room.players.get(client.id);
  room.players.delete(client.id);
  client.code = null;
  if (room.players.size === 0) {
    rooms.delete(room.code);
    return;
  }
  if (room.hostId === client.id) {
    const next = room.players.values().next().value;
    room.hostId = next.id;
    next.host = true;
    broadcast(room, "hostChanged", { hostId: next.id, hostName: next.name });
  }
  broadcast(room, "playerLeft", { playerId: client.id, playerName: removed ? removed.name : "Player" });
}

function joinRoom(ws, code, name, create) {
  const client = clients.get(ws);
  if (client.code) return send(ws, "error", { message: "Leave your current lobby first." });

  let room;
  if (create) {
    const roomCode = makeCode();
    room = { code: roomCode, hostId: client.id, players: new Map() };
    rooms.set(roomCode, room);
  } else {
    room = rooms.get(String(code || "").toUpperCase());
    if (!room) return send(ws, "error", { message: "That invite code was not found." });
  }

  if (room.players.size >= MAX_PLAYERS) return send(ws, "error", { message: "That lobby is full (4 players maximum)." });

  const player = {
    id: client.id,
    name: cleanName(name),
    ws,
    x: 0,
    y: 0,
    realm: "void",
    host: room.players.size === 0
  };
  room.players.set(player.id, player);
  client.code = room.code;
  send(ws, "welcome", {
    playerId: player.id,
    code: room.code,
    hostId: room.hostId,
    isHost: room.hostId === player.id,
    players: snapshot(room),
    maxPlayers: MAX_PLAYERS
  });
  broadcast(room, "playerJoined", { player: publicPlayer(player) }, player.id);
}

wss.on("connection", ws => {
  const id = crypto.randomUUID();
  clients.set(ws, { id, code: null, windowStart: Date.now(), messageCount: 0 });

  ws.on("message", raw => {
    const client = clients.get(ws);
    if (!client) return;
    const now = Date.now();
    if (now - client.windowStart > 10000) {
      client.windowStart = now;
      client.messageCount = 0;
    }
    if (++client.messageCount > 40) {
      send(ws, "error", { message: "Too many messages. Slow down." });
      return;
    }

    let msg;
    try { msg = JSON.parse(raw.toString()); }
    catch { return send(ws, "error", { message: "Invalid message format." }); }

    if (msg.type === "create") return joinRoom(ws, "", msg.name, true);
    if (msg.type === "join") return joinRoom(ws, msg.code, msg.name, false);
    if (msg.type === "leave") {
      removeFromRoom(ws);
      return send(ws, "left");
    }
    if (msg.type === "state") {
      const room = rooms.get(client.code);
      const player = room && room.players.get(client.id);
      if (!player) return;
      const x = Number(msg.x), y = Number(msg.y);
      if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1000000 || Math.abs(y) > 1000000) return;
      player.x = x;
      player.y = y;
      if (["void", "isle", "forest", "dng"].includes(msg.realm)) player.realm = msg.realm;
      broadcast(room, "playerState", { player: publicPlayer(player) }, player.id);
    }
  });

  ws.on("close", () => {
    removeFromRoom(ws);
    clients.delete(ws);
  });
  ws.on("error", () => {
    removeFromRoom(ws);
    clients.delete(ws);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Void-Born multiplayer server listening on port " + PORT);
});
