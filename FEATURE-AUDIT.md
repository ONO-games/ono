# ONO feature audit

## Personalization preview

Tap the lobby portrait or name to open Profile. Edit changes the display name locally. The profile portrait and Personalize open the avatar editor. Personalize opens Avatars directly. Frames, Cards, Effects and Scenes are adjacent categories. Tap a thumbnail to preview, then use the action beside the preview to equip. A green check marks your current choice. Owned only filters avatars and decks. Card themes and Scenes show the artwork on each option. Unlocking a paid cosmetic requires confirmation and spends local game points only.

Effects includes four categories. Card play changes how cards travel and land. ONO call triggers automatically with one card left. Wild color follows your chosen color. Victory plays at the end of a winning round. Replay the animation with the circular arrow. Reduced motion shows still previews. Chatter lets you pin a rabbit reaction, review phrases and preview gift reactions. No assets or currency are transferred by reactions.

Use View full deck in Personalize → Card themes or the deck shop to browse all four suits and Wild cards before unlocking. The setting applies to every copy of each face and leaves the island selection unchanged.

Deck and avatar previews show the selected artwork and balance before an unlock. Custom table shows seats, partners, rules and the timer. Play settings previews the quick messages in the selected language. The card guide, lesson, table, replay and deck shop share the same vector card renderer.

## What to try first

1. Open Card guide → Wild +4 → Try this card. Play the highlighted card and choose a color. The next player draws four and loses a turn. In a normal round, holding the active color prevents this play.
2. Open Clubhouse → Islands → Cherry garden, then start a game. When no card matches, the deck lights up and Draw +1 replaces Sort.
3. Open Clubhouse → Arcade. Try the timed duel or watch four bots play with hidden hands. You can pause the spectator table.
4. Finish a practice game. Open Profile to review the result and replay the moves. Use the result screen to save a score image.
5. For social testing, use the local server with two tabs of the same browser profile. Open Friends → Connect tabs in each and choose different aliases. Send a request, accept in Inbox, then use Invite or start Quick Match with the second tab in the lobby.

## Coverage

| Area | Available in this build | Remaining work |
| --- | --- | --- |
| Lobby | Classic, Go Wild, Fun Pack, Contest, friends, Clubhouse, rewards and deck shop | Production account sync |
| Island deck | 113 cards, eight action lessons, color picker, opponent selection, shuffle and configurable House Wild | Online protocol for new rules and proofs |
| Arcade | Blitz, Knockout, Weekly Chaos, ranked practice, custom tables and bot spectating | Human brackets, live spectating and authoritative ratings |
| Return play | Daily hand, streaks, missions, achievements, club goals and personal bests | Shared challenge dates, attempts, seasons and standings |
| Replays | Up to eight saved round records in browser storage, playback controls, shareable results and standalone checker | Persistent account history and signed results |
| Presentation | Eight 3D island palettes and landscapes with static fallbacks, card backs, frames, card movement and finish effects and audio | Real-device Pi Browser testing |
| Controls | Play confirmation, suit symbols, motion reduction, vibration where supported, mute and do not disturb | Complete localization and assistive-technology testing |
| Online play | Existing server queue with ten-second bot fill, private rooms, room links and 88-card rules | Cross-device presence, matchmaking changes and guaranteed rematches |
| Social | Connected tabs can exchange requests, invitations, lobby messages, table messages and quick reactions. Club planning is local. | Global delivery, durable friendships, private channels, push notifications and moderation |
| Economy | Local unlocks using game points, player-controlled customization | Paid purchases, purchase verification and restoration |
| Measurement | On-device play journal and personal stats | Consented aggregate analytics and retention measurement |

## Rules and privacy

This is an ONO house deck combining action cards from different editions. It prevents prohibited +4 plays, so there is no bluff challenge. Each House Wild uses the selected effect. A normal draw ends the turn. Online and Proof practice use the earlier rules described in README.md.

Profiles and progress belong to the browser. Tabs can share storage, so they are unsuitable for separate durable accounts. Chat uses a same-origin browser channel. Aliases are unverified and a channel is not a private messaging service. Reports are saved drafts. Replays can reconstruct hidden hands after a round. Clearing browser data removes local progress.

The local island checker tests replay consistency. It cannot certify who played, prove that a player never saw hidden cards, or validate rewards. See FAIRNESS.md and BACKEND-HANDOFF.md.

## Research references

- [Pi Next](https://minepi.com/pi-next/) informed the focus on repeat play and measurable participation. No retention increase has been measured.
- [Mattel edition FFK04](https://service.mattel.com/us/productPopup.aspx?prodno=FFK04&siteid=27) provides an example of edition-specific action cards.
- [Pi Platform API](https://developers.minepi.com/docs/api-reference/PlatformAPI) covers the platform integration needed for notifications.

This package is a local development build. It has not been published or submitted.
