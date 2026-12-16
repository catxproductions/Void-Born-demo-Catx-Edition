# Void-Born multiplayer backend

Cloudflare Worker for private four-player co-op lobbies.

- Worker: REST lobby creation and WebSocket routing.
- Durable Object: one coordinated room per invite code.
- Hibernatable WebSockets: connections remain available while the room sleeps.
- Four players maximum per lobby.
- Invite codes expire after six hours; empty rooms are cleaned up after fifteen minutes.

Deploy this as a separate Worker named void-born-multiplayer. Do not replace the existing agent-five-auth Worker.

The root multiplayer.js client uses the deployed Worker URL. Replace WORKERS_SUBDOMAIN with the account's Workers subdomain after deployment.

Current scope: lobby creation, invite-code joining, player roster, and player position/realm broadcasts. Combat, enemies, loot, world generation, save synchronization, and persistent friends/requests are later milestones.
