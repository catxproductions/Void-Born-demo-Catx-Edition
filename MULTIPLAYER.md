# Void-Born Multiplayer Server

This is the first multiplayer milestone: private 4-player lobbies, six-character invite codes, player lists, host handoff, and a WebSocket foundation for later movement/world synchronization.

## Run locally

Requires Node.js 20 or newer.

```sh
cd server
npm install
npm start
```

The server listens on port 8080 by default. Check `http://localhost:8080/health`.

## Connect the game

1. Deploy this folder as a Node.js service on a host that supports persistent WebSocket connections.
2. Use the deployed secure WebSocket address (`wss://...`) in the game's Server address field.
3. Open the game, choose PC or mobile controls, select Play Online, then create a lobby or enter a friend's invite code.

For local testing, use `ws://localhost:8080` from a browser running on the same computer as the server.

## Current scope

- Lobby creation and joining with six-character invite codes.
- Four-player lobby cap.
- Host handoff when the host disconnects.
- Online player roster.
- Validated player-state message route reserved for the next synchronization milestone.
- No accounts, persistent friends list, or shared gameplay simulation yet. Those need a durable identity/storage layer and the authoritative gameplay sync implementation.
