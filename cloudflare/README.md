# ONO on Cloudflare (global)

Runs the online game on Cloudflare Workers with Durable Objects. Nothing runs on your own machine.

## How it works

- **Static files** (`public/`) are served from Cloudflare's edge in every region (Workers static assets, ETag revalidation, CSP via `dist/_headers`).
- **Worker** (`src/index.js`) signs players in, routes table actions and opens live connections. Sessions are HMAC-signed tokens (12 hours), so any location can verify them without a shared store.
- **Room** (`src/room.js`), one Durable Object per room code. Cloudflare creates it near the first player. It holds the game, runs the turn timer with alarms, and pushes every change to the seats over WebSockets (hibernation API, so idle tables cost nothing). After every change it saves its inputs and move list; a restart or deploy rebuilds the table by replaying the moves through the same engine (about 50 ms on average, 160 ms worst case measured), with identical proofs.
- **Matchmaker** (`src/match.js`), one per continent, variant and team mode. Quick match seats nearby players together.
- **Account** (`src/account.js`) enforces one live table per account.
- The app (`public/app.js`) uses the live connection when the page has `data-live="1"` (added by `build.mjs`) and falls back to HTTP polling while it is down. It pings every 5 s; Cloudflare answers pings without waking the room, and the ping time counts as presence for the 15 s away rule. A dropped connection gets the same 15 s grace.

Rules, proofs and timings are the same as `server.js`. Measured locally: a move reaches the other seat in about 21 ms over the live connection versus about 230 ms with polling.

## Limits

- Live messages: 8 per second per connection (burst 30). HTTP actions: 100 per 10 s per player. Sign-ins: 30 per minute per client address. Rate limits are counted per Cloudflare location.
- Durable Objects allow 30 s of CPU per request; table start costs about 30 ms.
- Workers Free plan: 100,000 requests a day (a WebSocket message counts as 1/20 of a request) and SQLite storage only (used here). Heavier traffic needs Workers Paid.

## Deploy

Requires Node 20+ and the Cloudflare account to deploy to.

```sh
cd cloudflare
npm install                                  # wrangler 4.86.0
npx wrangler secret put SESSION_SECRET       # paste 64 random hex characters, e.g. from `openssl rand -hex 32`
npm run deploy                               # builds dist/ from ../public and deploys
```

- Three Workers: `ono` (Pi Mainnet app, Pi sign-in only, `npm run deploy`), `ono-testnet` (the Testnet app Pi requires alongside a Mainnet app, `npm run deploy:testnet`) and `ono-guest` (guest play for testing outside Pi Browser, `npm run deploy:guest`). Each has its own `SESSION_SECRET`; pass `--env testnet` or `--env guest` to `wrangler secret put`.
- `npm run deploy:testnet` deploys the Pi Testnet app (`ono-testnet`, Pi sign-in only). Set its secrets with `--env testnet`, for example `npx wrangler secret put SESSION_SECRET --env testnet`. Pi verifies an app URL for one Developer Portal app only, so Testnet and Mainnet apps each need their own Worker.
- `PI_MODE` in `wrangler.jsonc`: `guest` (anyone can play as a guest), `sandbox` or `production` (Pi sign-in; also set the `PI_VALIDATION_KEY` secret for domain verification).
- Changing `SESSION_SECRET` signs everyone out.
- Store (Pi payments): set the app's Server API Key from the Pi Developer Portal with `npx wrangler secret put PI_API_KEY` (add `--env testnet` for the Testnet app). Without it the store opens but buying replies "Payments are not set up yet." Products and prices live in `../public/catalog.js`; the server approves a payment only when Pi's record matches a catalog product, amount and the signed-in Pi user, and credits it once, after Pi confirms completion. Purchases are kept per Pi account in the `Account` Durable Object as running coin/diamond totals, with a cloud copy of the player's profile. `PI_API_BASE` (optional var) points the Worker at a mock Pi API for local tests.
- Live tables survive deploys. Change the `migrations` list only when adding or renaming Durable Object classes.

## Local development

```sh
cd cloudflare
printf 'SESSION_SECRET=%s\n' "$(openssl rand -hex 32)" > .dev.vars
npm run dev                                  # http://127.0.0.1:8787, Durable Objects simulated locally
```
