# ONO integration handoff

The server and its API remain unchanged. The new screens run locally. Keep live rooms on version 5 until all participants and the server support a new shared protocol.

## Working today

- The existing online queue, room creation, six-character room join and original rules still use the server. An invitation link ends with a room code in the URL fragment. It prefills the form, and the player chooses Join. A loopback link works only on its host device.
- Daily deals, lessons, rewards, cosmetics, contacts, inbox preferences and personal results live in the browser. Opt-in test aliases use BroadcastChannel between same-origin tabs for friend requests, direct private invitations, quick queue alerts, reactions and chat. Messages live in page memory. Aliases do not establish identity or membership. Reports are local drafts. Profiles share browser storage.
- Local island play uses Game.islandDeal, Game.islandMove and Game.auto in public/game.js. The color choice is 0–3. Swap also takes an opponent seat. Color 4 denotes a wild card face, never an active color. A draw has index -1. House Wild uses one preselected effect for all three copies.
- Audit.island in public/audit.js creates a local deterministic replay. It contains the secret from the start. Never send that record to live participants during a game. The existing online proof format is specific to the original deck.

## Client integration points

In public/lobby.js replace send, presence and receive with authenticated delivery. Keep expiry checks, opt-outs and invitation acceptance. Require server membership for every table and club. Use server match IDs for replay storage, ratings and rewards. The current local archive stores up to eight completed records. Spectating runs against bots only. Human spectator feeds must exclude all hidden hands and unrevealed draw order.

Pi notifications require separate user consent and server-side API access. Keep credentials off the client. A local alias, group or saved contact does not imply consent to a notification.

## Suggested integration order

1. Bind player profiles, inventory, progress and settings to verified accounts. Use server-side match results and one reward per eligible event. Treat local progress as cosmetic data.
2. Connect Lobby.wait and the inbox to presence and matchmaking. Support invitation acceptance, expiry, cancellation and preferences. Add an explicit server decision for bot fill before changing the current ten-second countdown.
3. Connect the social, chat and alerts pages in public/lobby.js and tablePreview and reactions in public/app.js. Keep room messages scoped to members. Provide mute, block, report, moderation and delivery states before enabling public chat.
4. Introduce a versioned online island format. Validate color, target, card ownership, turn and draw eligibility on the server. Decide how to prove a legal +4 and how to represent shuffled and traded hidden hands. Keep the local v6 checker separate from any new online proof format.
5. Establish official challenge dates, attempts and standings on the server. Separate local and online leaderboards. Confirm paid inventory with Pi only after payment completion. No payment flow is present in this UI.

Run npm test, node build.js and node verify.js ../Sample-island.json before sharing the bundle.
