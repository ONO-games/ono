# ONO • Zero cards. One winner.

A mobile-first, turn-based card game for two to four players. One server hosts both the client and the game engine. No npm packages or database required. Use Node.js 22 LTS or newer.

## Table and generated deck

The game uses two generated sprite sheets in src/art. The face atlas supplies the number and action artwork. The client maps the red ink into each of the other three suits. The theme atlas contains the remaining special faces and eight card backs. The build traces the outside of the printed oval on each sprite to keep the artwork behind the corner labels and off the center of all 57 faces. Original keeps its classic plain fronts. The shared sprite definitions live in public/index.html. Run `node src/card-atlas.cjs` with development dependencies installed to repack the sheets, then `node build.js` for the standalone game.

At the end of a checked round, the table reveals every remaining hand. Select Inspect cards to browse all seats without overlapping cards. View table in the results dialog returns to the reveal. For reference, remaining digits count at face value, colored actions count 20 and wilds count 50. The displayed totals do not change rewards or decide the winner.

## Arcade and social update

See [the feature audit](FEATURE-AUDIT.md) for a walkthrough, coverage and remaining production work. Open Clubhouse for Arcade, My club, Personalize, Chatter and Settings. To regenerate the alternate static backgrounds after installing development dependencies, run the following from the source directory. Use an existing temporary directory for the output.

```sh
for i in 1 2 3 4 5 6 7; do node src/render.cjs "$i" "/tmp/terrain$i.webp"; done
node src/scenery.cjs /tmp
node build.js
```

## Island update

Choose **Card guide → Wild +4 → Try this card** for an immediate playable example. Each lesson starts with the selected card available. Lessons award no points. Pick the House Wild effect before starting a normal island round.

**Classic → Island bots** uses 108 cards. Draw one voluntarily, play only the just-drawn card or pass. Challenge a Wild +4 to check for the previous color. A successful challenge makes the offender draw four. A failed challenge costs six and skips your turn. Select Play again for the same opponents until 500 points. See [Mattel’s Basic rules](https://service.mattel.com/instruction_sheets/UNO%20Basic%20IS.pdf).

With two cards, press Call ONO before playing down to one. You can still call until caught. A successful catch before the next play or draw triggers one hammer strike and two penalty cards. Bots may miss or catch calls. New games support this across decks. Previously saved rounds use their original rules.

Choose the landing sound in Settings → Sound. The daily gift prompt appears on the first eligible lobby visit after 8 am local time. Table chat uses the existing same-browser playtest channel.

Practice uses 113 cards. Each color has one zero, two copies of 1–9 and two each of Skip, Reverse and Draw Two. The deck also has four Wild, four Wild +4, one Swap Hands, one Shuffle Hands and three House Wild cards. This ONO mix combines cards from multiple editions. Both draw penalties skip the next turn. Wild +4 requires an empty hand of the active color. The game prevents illegal +4 plays, so there is no bluff challenge. Swap targets opponents only. Playing the final card wins before a hand exchange. Cards drawn from a penalty still count on the final move.

Open **Clubhouse** for the daily deal, missions, local stats and last twelve results, badges, unlockable card backs, island lighting and social previews. Daily deals use the local calendar date with fixed bot decisions and a Skip house rule. Only the first finish counts. Preferences and scores stay in the current browser. No real money is involved.

**Online rooms and Proof practice** retain the original 88-card game. New rounds use protocol v7 (v5 without draw proofs, since drawing is always legal); v5 records still verify. The new island deck uses a local v6 replay consistency check. It has no zero-knowledge proofs. See BACKEND-HANDOFF.md for the integration boundary.

## Play and test

- Open ONO-Play.html outside the source folder for offline practice. The file contains all assets for bot play. Rebuild it with `node build.js` from the source folder.
- Run `PI_MODE=local PORT=8317 npm start` and open http://127.0.0.1:8317 in two tabs. Create a private table in one, join with its code in the other and start the game. Each tab receives a temporary guest seat. This mode binds only to loopback. Never expose it publicly.
- Run `npm test` for simulated rounds and action card checks.
- Quick match waits up to ten seconds for other players before filling seats with bots. Private rooms require at least two humans. A turn expires after 25 seconds. If a player's app stops contacting the server for 15 seconds, their turns play at bot speed until they return. Leaving hands the seat to a bot. Each account holds one live table: creating or joining another leaves the previous one. In hosted mode, refreshing the tab lets a player reconnect by signing in again.
- In online rooms and Proof practice, match the top color, number or action. Skip passes over one player. Reverse changes direction and gives the same player another turn in a two-seat game. Draw Two makes the next player draw two and miss their turn. No stacking. You may draw one instead of playing, even with a matching card, and drawing ends your turn. When both piles are used up, a player with a match must play it. Teammates cannot catch each other. The first empty hand ends the round immediately.

## Lobby and modes

- Classic and Go Wild offer instant bot play or an online queue. Single is free-for-all. In 2v2, opposite seats win together as soon as either finishes. Go Wild allows any 8 to be played regardless of the discard. Its printed color becomes active.
- Play with Friends accepts a six-character code. Choose Classic or Go Wild and Single or 2v2 before creating a room. Private teams need all four humans to join. The offline file omits networking.
- Fun Pack offers bot challenges. Side by Side pairs you with the opposite bot. Open Draft lets you choose one of three opening hands. No Mercy starts with ten cards instead of seven. Winner Takes All is a five-card duel against one bot.
- Contest is a three-win cup against bots. A loss restarts the run. The free pass awards a bonus every five finished rounds. League reflects your personal trophy level.
- The daily gift is an optional claim based on the local date. The bonus grows over consecutive days and caps at day seven. Each table multiplier sets the local cosmetic points earned for a win, with no fee or stake. The selected tier does not change competitive matchmaking. Personalize → Avatars includes 20 new portraits. Six are free and the other 14 cost 200 game coins each. Existing avatars remain available. Ownership and the selected portrait are stored in this browser. Other seats use local portraits until profile syncing is implemented.
- Progress and game points are local to the browser, not a Pi balance or an authenticated leaderboard. They can be changed or lost if site data changes. The verifier checks game rules and deck consistency, not rewards or store balances.

## Verification and privacy

Tap **Checks** during a round and save the fingerprint separately. The same fingerprint should appear on all devices. After the results screen, choose **Save record with all hands**. Open the included ONO-Verify.html file in a separate browser, select your JSON and paste the saved fingerprint. An independent Node check is also available with `node verify.js /path/to/round.json [fingerprint]`. Use a trusted copy of the checker. Fingerprints from the record alone cannot authenticate the record.

Online play sends a server commitment before collecting each player's random contribution. The match server receives all moves and holds the deck. As players act, the client checks the public card slots, direction, pile, hand counts, commitments, card and draw proofs. After the round, the server reveals the secret for deterministic shuffle and rules replay. Everyone in the room can then reconstruct all hands. Exported records omit player names. See FAIRNESS.md for trust assumptions and limitations.

## Source and assets

Runtime and verification use built-in Node APIs and the included browser bundles. Run `node build.js` to rebuild both standalone pages. Use Node 22.12+ and `npm ci` only to regenerate the cryptography bundle and 3D scenery with `npm run assets`. That step uses Three.js geometry, an offline orthographic renderer and Sharp. The island uses Three.js with WebGL2 and OffscreenCanvas in a worker. When that is unavailable or startup times out, the pre-rendered view stays visible. Cards use CSS 3D, layered SVG faces, animated transforms, projected trajectories and contact shadows. Live graphics pause when the page is hidden. Reduced motion disables flights and uses the pre-rendered scene.

## Sound and controls

Use the speaker icon for mute. The effects volume is in How to play. Both persist on the device where supported. Card, action and end-of-round cues are synthesized with Web Audio after user interaction. No microphone or audio files are needed. ONO-Sounds.wav is a short preview. Practice waits for you while dialogs are open or the page is hidden. Online timers continue in the background.

Original deck opening cards are limited to digits 1–8. Island opening cards range from 0 to 9. Both v5 and v6 records are supported. Versions 3 and 4 remain readable under the earlier opening and terminal-turn rules. The rendered assets and library licenses are included.

## Deploy to Pi Browser

1. Confirm that you may publish the ONO name and the card artwork adapted from the supplied screenshots. Replace any artwork you do not have permission to publish. Register your app and complete developer verification in the [Developer Web Console](https://developers.minepi.com/). Register every hackathon participant separately if entering.
2. Deploy this folder as a single always-on Node web service with start command `npm start`, or build its Dockerfile. Use a public HTTPS domain, preserve the host's PORT and route all paths to that instance. A static file host alone cannot run rooms. Use PI_MODE=sandbox for development. Set PI_VALIDATION_KEY to the public domain validation value if requested by the console. The server returns it at /validation-key.txt. Never use an API secret for this variable.
3. Configure the console's development URL, then test in Pi Sandbox with two different accounts. Verify consent, cancellation, private rooms, quick match, rejoining and completion. Only the username scope is requested. The backend checks each Pi access token with https://api.minepi.com/v2/me. No wallet or payments are used.
4. For launch use PI_MODE=production, configure the production URL and complete the Mainnet console checklist. Test in Pi Browser on real devices. Configure PiNet in the console when eligible and check public access to practice. Use /privacy.html for the privacy URL, set a real support contact in the listing and review the policy against your host's logging practices.
5. Upload public/icon.png. The included screenshots are local previews. Capture final screenshots in production mode without the local test label. Review the [listing requirements](https://developers.minepi.com/docs/build-first-app/MainnetListing) and [hackathon submission steps](https://minepi.com/pi-next/). For Pi Next record a public demo of at most three minutes showing the game, its audience, the use of Pi sign-in and a live match. Submit through the console.

## Global hosting

`cloudflare/` runs the online game on Cloudflare Workers and Durable Objects, with live connections, per-room state that survives restarts, and quick match by continent. See `cloudflare/README.md`. `server.js` remains for single-machine hosting and local testing.

## Release limits

This is a single-instance pilot. Sessions and rooms live in memory and disappear on restart. Sessions time out after one inactive hour. Rooms expire after 15 inactive minutes, 30 minutes after creation if never started, or 10 minutes after the round ends. The app checks for updates about twice a second during a match and receives a small response while the sequence and seat types are unchanged. After the first update it receives only new transcript steps. Static files are read and compressed once at startup, so restart the server after changing anything in public/. HTML responses carry a Content-Security-Policy limited to framing by minepi.com pages; confirm the Pi Sandbox still loads after deploying. Repeated sign-ins by one Pi account reuse a single session.

### Capacity and limits

- Load tested on one Apple M4 process with simulated players doing quick match, polling and playing: 4000 concurrent players (1000 tables, ~7000 requests/s, ~600 moves/s) ran with p99 latency under 75 ms, no errors and about 300 MB RSS. At 5000 players the main thread saturates; new tables are refused with "Server busy" while existing tables keep playing. A typical cloud vCPU is slower, so plan on roughly 2000–3000 players per process and load test your host (`/healthz` reports rooms, sessions and event-loop lag).
- Deck commitments for new tables are computed on worker threads (`COMMIT_WORKERS`, default up to 4). Per-move proofs run on the main thread.
- Limits (environment variables): `MAX_ROOMS` (3000), `MAX_SESSIONS` (100000), `MAX_CONNECTIONS` (20000).
- Rate limits: 8 requests/s per session (burst 30), 300 requests/s per client address (burst 600), 30 sign-ins per address then one every 2 s, and at most 100 Pi API sign-in calls in flight. Client addresses come from `CF-Connecting-IP` / `X-Forwarded-For` only when the connection is from a local proxy (loopback). Raise the OS accept queue (`net.core.somaxconn`) and file-descriptor limit (`ulimit -n`) on the host.
- New tables are refused while event-loop p99 lag exceeds 250 ms, the heap is over 80% full or the commit queue is long.
- Uncaught errors are logged and the process keeps serving; more than 20 in a minute exits so a supervisor (systemd, Docker restart policy, pm2) can restart it. Run it under one. A restart drops all live tables.
- One process holds all state. To go beyond one process, move rooms and sessions to shared storage or shard rooms across processes behind a router. There is no persistent ranking, purchase, prize or wagering system. The app does not check trademark availability or guarantee store acceptance.

## Suggested listing

**ONO — Zero cards. One winner.**

Play a quick card match with friends or join a four-seat table. Match colors and numbers, reverse the direction or skip a seat. Check the round on your device and save a replay. Learn against bots, then sign in with Pi to play online. Free to play.

## License

ONO is released under the [PiOS License](LICENSE), which allows use within the Pi Network ecosystem. Third-party libraries keep their own licenses in `licenses/`.

Pi, Pi Network and the Pi logo are trademarks of the Pi Community Company.
