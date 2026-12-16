# Void-Born multiplayer backend

Cloudflare Worker for private four-player co-op lobbies.

- Worker: REST lobby creation and WebSocket routing.
- Durable Object: one coordinated room per invite code.
- Hibernatable WebSockets: connections remain available while the room sleeps.
- Four players maximum per lobby.
- Invite codes expire after six hours; empty rooms are cleaned up after fifteen minutes.

The separate Cloudflare Worker is deployed as `void-born-multiplayer` at:

`https://void-born-multiplayer.dominik112911.workers.dev`

Do not replace or modify the existing `agent-five-auth` Worker when updating this service.

## Current scope

Lobby creation, invite-code joining, player roster, and player position/realm broadcasts. Combat, enemies, loot, world generation, save synchronization, and persistent friends/requests are later milestones.

The game client entry point is `multiplayer.js` in the repository root.
