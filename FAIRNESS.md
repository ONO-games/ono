# ONO round checks, protocol v5

This experimental, off-chain protocol has no independent cryptographic audit. It is intended for casual games without wagers. No transaction or proof is posted to Pi or any other chain.

The v5 and v7 fingerprints bind the rules version, mode and team flag. The checker retains v3, v4 and v5 paths. In v5 Go Wild records, draws also carry separate proofs that each hidden rank differs from eight. Team victory is derived from the winning seat and seat parity. Tier multipliers and device-local rewards are outside the proof. Open Draft uses a local choice between three candidate deals, so its record verifies only the selected deal.

## What the browser checks

1. The room sends SHA-256 of a domain-separated server secret and room code before collecting the browser's random contribution. The browser pins that commitment and its contribution for the active match. It verifies their inclusion again when the match closes. Bots contribute the public string "bot". Offline practice runs both roles locally.
2. The server derives a seed from the room code, secret and ordered contributions. Fisher–Yates uses SHA-256 counter output and rejection sampling. The opening card is the first number. Seven cards per seat come from the end. Each slot gets separate color and rank commitments on secp256k1. The fingerprint binds the initial commitments, opening card, room, player count, inputs and seed commitment.
3. The verifier runs the public part of the game against anonymous card slots. The proof for a played card must refer to a slot the player holds. Its tag openings, matching rule, resulting direction, turn, visible pile, card counts and winner must check. The client rejects a changed transcript prefix. Recycled cards receive fresh slot identifiers and commitments. Their order is checked at the end.
4. Drawing is always legal (v7), so a draw carries no proof; the verifier only checks that the draw step is well-formed and the visible state matches. v5 records, where a draw required no-match proofs against both public tags for every held slot, still verify. Draw Two uses the public rule. A client missing several moves verifies each intermediate step.
5. After the last play, clients recompute the seed, all slot commitments, deck order and moves, including recycled cards, and compare previously seen hand snapshots. Saved records allow independent replay of the final transcript, not verification of another device's historic UI.

## Proof construction

For a color or rank tag v the commitment is C = rG + vH, where G is the curve generator and H is a hash-to-curve point. The prover shows knowledge of the discrete log of C − vH relative to G. It uses a Schnorr proof with a SHA-256 Fiat–Shamir challenge bound to the slot, face and move. The blind is derived separately for each slot and tag.

For a target tag t, let D = C − tH. To show inequality, the prover demonstrates knowledge of a representation H = aD + bG. For a nonzero d = v − t, use a = 1/d and b = −r/d in the curve scalar field. If d = 0, a representation would imply knowledge of the discrete log of H relative to G for someone who knows r. The proof uses two nonce scalars and checks z1 D + z2 G = A + e H. See src/crypto.js and public/audit.js. This is an application-specific composition, not a standardized or audited suite.

## Boundaries

- The server sees every hand. Opponents receive proofs and slot identifiers, then the complete deck becomes reconstructible at round end. The in-round proofs do not keep the completed game secret.
- A correct replay shows consistency with this implementation. It cannot establish who clicked a button, honest timing, bot honesty, absence of collusion, uniform entropy from every participant, or that a server did not abort unwanted games. The server sees player inputs and could manipulate seating, other contributions or give clients different views. Compare fingerprints independently. No public ledger or signed move receipts are provided.
- Full deck validity is checked upon reveal. Faults may be detected only at the end. Disconnects and missing reveals prevent final verification. A client resuming without its original tab data lacks the initial commitment pin. A modified server could also distribute modified verification code. Check exports with a separately trusted build.
- This single-process demonstration performs synchronous curve operations and returns complete transcripts on state changes. Load testing, independent review and production hardening remain necessary.

## References

The construction draws on [Schnorr NIZK, RFC 8235](https://www.rfc-editor.org/rfc/rfc8235.html) and [ZKDocs on Pedersen commitments](https://www.zkdocs.com/docs/zkdocs/commitments/pedersen/). For comparison, [ZKShuffle](https://zkholdem.xyz/wp-content/themes/zkholdem-theme/zkshuffle.pdf) describes a mental-poker approach with encrypted shuffles. ONO retains a central dealer.
