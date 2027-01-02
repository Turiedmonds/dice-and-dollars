## 0.66.71
Hosting-only Penny repair. Protocol 066fc unchanged; client 066fc-live3 retains original replay and saved-game behaviour. No Firestore changes.

## 0.66.70
No gameplay protocol, saved-state or Firestore rules changes. Client 066fc-live2 retains protocol 066fc. Penny uses private in-memory context and existing local request allowance; no extra multiplayer reads or writes.

## 0.66.69
Protocol 066fc enables rules69. New CPU strategy and event choices run in deterministic replay; old protocol moves retain the earlier policy and action order. Computer trades use the existing human trade command path without handing control to a CPU seat. No additional Firestore reads/writes or Gemini requests are needed. Deploy Hosting and Firestore rules together.

## 0.66.68
New protocol 066fb adds deterministic rules68 card eligibility and waiting windows. Older rooms keep earlier card behaviour; local saved games retain their stored flags. No new wire actions or board IDs. New artwork applies across all versions; gameplay is unchanged for old versions. Hosting and Firestore rules deploy together.

## 0.66.64
The room and immutable action transaction are unchanged. Ordinary focus changes use the existing confirmed listener rather than a second server request. Long background return with stale confirmation and actual recovery still check the server. Optional live panel listener pauses after 30 seconds hidden; chat and nudge remain active. Repeated optional panel and activity updates coalesce, without delaying committed commands or required panels beyond existing debounce. Older clients/rooms remain supported. Diagnostics count local requests/callbacks, not billing. Hosting only; no rule migration.

## 0.66.59
Presentation-only release; room build stays 066f9 and previous rooms retain their existing replay rules. Client cache revision 066f9-live2 / 066f9-r2. No Firestore rule changes.

## 0.66.58
066f9 rooms use geographic-infrastructure and rules58, deterministic asset 39 identity, category benefits and new tender quotes. Prior builds retain their original route, names, colours and economics. No new wire commands; benefits derive from confirmed stakes and normal Payday calculations. Deploy Hosting and Firestore rules together.

## 0.66.57
066f8 rooms use geographic-grouped; 066f7 rooms still use geographic, all earlier rooms retain their existing routes. Keep old checkpoints and replay rules intact. No new commands; the permutation is selected at room creation/replay and IDs remain stable. Deploy Hosting and Firestore rules together.

## 0.66.56
066f7 rooms use geographic route; all earlier builds retain exactly their previous route and state shape. Card/corner IDs and all purchases stay stable. New navigation and progress controls are presentation-only, and old canonical action order is preserved. Deploy hosting and Firestore rules together.

## 0.66.55
Protocol 066f6 adds deterministic Opportunity investments and Council Office application results, separately from the prize draw. Board IDs stay in place; only new games use the new hotel and blue group. Older rooms retain their original gameplay and board. Hosting and Firestore rules must deploy together.

## 0.66.54
Protocol 066f5 enables rules54. 066f4 and older support unchanged. Travel/card decisions are normal canonical UI actions, resolved identically by every client. Artwork and travel indicator are visual only. Deploy hosting and Firestore rules together.

## 0.66.49 · Live property activity and statistics
The acting controller may publish a property id and allowlisted tab using the existing advisory activity write. Revision, matching server timestamps, actor permission and 120-second expiry guard the context; legacy clients publish generic hints. No financial drafts or bids. Stats and card panels read confirmed state independently of Follow. Card use confirmation derives from newly confirmed history entries, not speculative local actions. Existing saves without a statistics ledger can have partial coverage depending on the checkpoint. No new game protocol; deploy Hosting and Firestore rules together.

## 0.66.48 · Dashboard reconnect
Reconnect uses the existing recovery/resume flow from a dedicated SVG control; the indicator reports session/browser state and no longer opens diagnostics. Menu still offers connection details. A retry action is available on the recovery screen. Guard writes, updating, transfer and animation; no new command, database rules or changes to protocol 066f3.

## 0.66.47 · Private opportunity dismissal
Dismiss individual or all optional opportunity reminders from your active panel or read-only My opportunities while watching. Local browser preferences are room/seat-scoped and do not sync to other devices. Restoring reminders never invokes a game command. Canonical action and field order, both old and current room replay, and protocol 066f3 are unchanged. Hosting only if current rules deployed.

## 0.66.46 · Local notices and chat Enter
Manual dismissal never acknowledges a game decision, modifies read counts, ends a turn or writes to Firestore. Notifications are excluded from public/spectator copies even when mounted in a modal. Chat keyboard send goes through the same private/public sender and in-flight guard as the Send button. Existing saves/replay unchanged; Hosting only if 0.66.45 rules are present.

## 0.66.45 · Accommodation UI and auction versioning
The initial accommodation and guest-fit-out opportunities are UI-only; use the existing Session.browseProperty and Management/Development paths. The original rental select values and recorded action/field order remain. Show accommodation success only after a live confirmed own receipt by comparing prior and new rental records. Dots and ownership text are presentation only. New rooms 066f3 enable rules45 and seeded auction trigger/round/decliner history. Persisted state and replay derive these from actions, not extra network calls. Retain 066f2 and older rules/replay behavior; old clients cannot join 066f3. New protocol allowlists cover room creation/join/start, host actions, device and seat takeover. Deploy Hosting and Firestore rules together.

## 0.66.44 · Keyboard controls
Bindings and enabled flags remain per browser in localStorage; no network preference sync. Roll/end dispatch the unchanged canonical controls through Session.tap only on a permitted human turn with the matching phase and no required decision. Penny/chat and read-only spectator finances/properties use the existing UI permission paths. The out-of-root settings UI introduces no action or field indices. Same protocol 066f2, room/checkpoint compatibility. Hosting only.

## 0.66.43 · Room UI cleanup
The toolbar shows connection status, public follow/browse, bell nudge and chat. The existing Menu groups room management and connection actions for current players and spectators; host-only controls keep their original checks and canonical menu navigation is closed before seat management. Penny remains in Game settings and private player shortcuts. Tablet-portrait sizing, toolbar layout, icons and menu controls are presentation-only; no new Firestore calls, commands, gameAction indices, fields or rules. Same protocol 066f2 and checkpoint compatibility; Hosting only.

## 0.66.42 · Cards and private countdowns
Cards retain identical definitions, shuffle, deterministic revision RNG, saved pile order, eligibility and card-use logic in 066f2 and older builds. Card explanations and the countdown are UI only; no new gameAction controls, replay fields, network requests or random draws. The online countdown reads the authenticated player's confirmed state and never another player's held cards. Public event decisions can be mirrored; private held-card lists are omitted from spectator serialization. Penny works locally and follows host restrictions. Same protocol/checkpoints, Hosting-only update.

## 0.66.41 · Chat notifications and compact turn actions
Two existing chat queries (latest 30 messages each) stay subscribed for an active room, even while Chat is minimised. First server-confirmed snapshots are silent; new incoming messages update independent public/direct unread counts and play a short alert if enabled. Initial history is not treated as unread; counts are device-memory only, and this is an in-app notification, not system push when the app is closed. Subscription lifetime increases Firestore reads relative to 0.66.40; no polling, new paths, additional writes or rules changes. Private inbox permissions are unchanged. Compact phone controls proxy the canonical replay actions without changing indices or protocol; 066f2 remains compatible. Deploy Hosting only if the 0.66.40 rules were previously deployed.

## 0.66.40 · Private guidance and quick nudges
New rooms use 066f2. Maintain support for 066f1 and earlier replay. The host owns the assistantMode room setting; only allowed values full/rules/off can change, without changing rev or immutable setup. Other clients apply snapshots and close/reset Penny on mode changes. All assistant questions and follow-ups remain device-local; never include them in chat, receipts, or live view. Chat subscriptions remain bounded to the open panel. Nudges are still actor/revision validated, but the room-wide 30-second limit has been removed; an in-flight send guard prevents duplicate writes. New clients are required for 066f2 rooms. Deploy rules with Hosting.

## 0.66.39 · Computer takeover
In a new online game, the incoming player opens Join online game → Take over a computer in a running game, enters their name and sends the generated request code to the host. Before rolling on the host's turn, the host opens Manage players, selects an unused CPU seat, enters the code and sends the offer. The incoming player reviews the financial summary and accepts; host confirms. Codes expire after five minutes. The seat remains the original immutable seat ID and the new device restores the existing game. No new starting cash or career reset. Host can temporarily assign a computer to a non-host human and later return control to that player's existing device. Only new 066f1 online rooms support this; existing games remain resumable. Takeovers use a bounded ticket listener during the request and an atomic room/move/ticket commit, not recurring polling. Chat and device transfer follow the seat controller. Deploy rules and Hosting together.

## 0.66.38 · Chat and personal guidance
Chat is available during online play independently of turns. Everyone sends one document to the room's chatPublic collection. A direct message writes two matching documents in chatInbox/{seat}/messages (one per participant). Rules validate the authenticated seat controller, participants, timestamp and 500-character maximum; a paired private write must match. Queries load at most 30 public and 30 private messages while Chat is open. Closed chat has no listener or incoming notifications. Firestore billing also includes security-rule dependent reads, initial queries and reconnects; actual usage needs monitoring. Historical messages are not automatically deleted. Device handoff follows the permanent seat and revokes the old controller's server access; someone with server-admin access can still read stored messages. Assistant is local and not sent over the network. Minimise stops live-follow subscription; Follow player restarts it. Deploy both rules and hosting, unchanged game protocol 066f0.

## 0.66.36 · Career focus compatibility
Build 066f0 enables rules36 at authoritative game setup. All previous builds including 066ef remain supported. Existing rooms and local saves keep the original career focus economics. The same stored specialisation selection and existing seeded Payday draw determine income and loss; no extra asynchronous reads, writes or random draws. Guidance adds no replay action controls. Checkpoint format remains unchanged (066ed-live3). Deploy updated Hosting and Firestore rules together.

## 0.66.35 · Shareholder-only top-ups
New room build 066ef derives rules34 and rules35 from the room build. 066ee retains its landing-only policy; older builds are unchanged. Share ownership and purchase phase are deterministic, and the new opportunity and purchase checks add no network calls or random draws. Keep existing checkpoint schema and earlier move indices. Firestore build allowlists now also accept 066ef. Deploy Hosting and Firestore rules together.

## 0.66.34 · Landing-only share purchases
New rooms use 066ee and derive rules34 from the immutable build at reconstruction. Keep all previous room builds, opening setup, action indices, share quantities and local checkpoint schema. New rooms still use compass-court and rules27 bundles. The purchase eligibility gate is deterministic; no additional random draws or Firestore requests. Firebase rules extend existing build allowlists to 066ee. Deploy Hosting and rules together.

## 0.66.33 · Presentation-only help
New property, career and staff details use no replay buttons or form inputs and no network operations. Online blind auction also uses the property helper; sealed bid workflow and history remain unchanged. Protocol 066ed and checkpoint schema 066ed-live3 remain compatible; asset client revision 066ed-live6, cache 066ed-r6. No Firebase rule changes.

## 0.66.32 · Presentation update
Existing 066ed rooms, local checkpoints (066ed-live3) and replay remain compatible. Asset client revision 066ed-live5 and cache 066ed-r5; no Firebase rule changes or additional database requests.

## 0.66.31 · Presentation-only compatibility
Client revision 066ed-live4 uses the existing 066ed protocol and existing checkpoint schema 066ed-live3. Game-styled confirmations and expandable setup helpers are outside replay controls. Keep the existing select fields for command replay; custom buttons are presentation only. Payday sections and promotion explanations read existing receipt/state data; no network or security changes.

## 0.66.30 · Recovery points and network usage
Same-device reloads can resume from a local confirmed checkpoint, then replay only the missing immutable actions. At the latest server revision no history query or separate receipt lookup is necessary. Behind the room, one receipt lookup validates the recovery point; the suffix is replayed quietly. New devices and removed/invalid caches still need full history. Pending approval chains are never checkpointed; sealed auction secrets remain local to the original device. The server still authorizes the current device and each action. Browse board pauses live-panel reads; Follow player resumes them. Nudge, moves, auctions and turn alerts remain active. Connected diagnostics show the local recovery point and approximate operation counters, not Firebase billing. VPN compatibility (off by default) can be enabled in the online entry screen or Connected diagnostics to force long polling after reload. No change to protocol 066ed or Firestore rules.

## 0.66.29 · Device handoff and recovery
On the new device, choose Resume online game → Switch from another device and obtain the code. On the currently connected device choose Switch device, enter the code and approve. The new device automatically loads the existing game. The old device loses access to that seat, including writes, room/move reads, nudges and live view. Transfer back the same way. Codes are only requests, never authentication tokens; they expire after five minutes and are consumed atomically with the mapping change. The original device must be available to approve, and neither device can already control another seat in that room. Pause transfer during auctions or pending approvals. No change to game moves or room protocol; older rooms keep their original gameplay rules. Existing room identity remains unchanged without a transfer. New client resolves its stable seat ID from the authenticated device and optional controllers map. Recovery silently replays confirmed history behind a loading overlay; ordinary live moves still animate. Reconnecting resubscribes and fetches only if needed, with backoff, no constant polling.

## 0.66.28 compatibility
Build 066ed uses the swapped Court/Council corners from initial game setup. Build 066ec and earlier retain their original routes. Asset IDs and existing replay command format remain stable. The editable property navigator reconstructs the ordinary board tile and selected tab actions; previous/next and chooser controls themselves are not replay commands. Other players may browse their holdings independently in the read-only reader. All prior room admission, opening setup and share-bundle rules remain supported.

## 0.66.27 · Business share offers
Build 066ec adds rules27 and deterministic shareUnit from the original room settings. Existing numerical share stakes are counts of bundles. The auction stores units and listedPrice, including for sealed bid/reveal and CPU decisions; bidder eligibility and lot size depend only on confirmed game state. Earlier builds retain single-share purchases and prior landing behaviour. Deploy Hosting and Firestore rules together. No new room fields, security policy or polling.

## 0.66.26 · Named nudges
Resolve the verified nudge sender from the room profiles already in memory. No extra reads or schema changes.

## 0.66.25 · Bell alerts
Alert playback and testing are local to the device. No additional Firestore activity or protocol change.

## 0.66.24 · Multiplayer and alerts
Keep protocol 066eb. Use Firestore snapshot listeners instead of regular server reads. Recovery after disconnection or missing confirmation backs off from 3 to 60 seconds. Stop automatic recovery on quota failure. Reuse up to 2,000 confirmed moves in memory for the same room and identity. Reload still fetches history. Empty spectator panels need only clear an existing panel at that revision. Measure real usage after deployment.

## 0.66.23
New build 066eb retains 066ea lobby approval and 066e9 economics, adding rules23 fixed-mode finish state. Store each player's finished record in deterministic reconstructed state; do not mutate it later. Final lap stops at Payday; the existing Continue action completes the turn. Finished seats are never auction bidders or voluntary decision recipients. When a CPU sequence exceeds 64 steps in a new fixed game, Session returns the originating human as receipt owner; a confirmed CPU state permits only the automatic cpuContinue command, not human-indexed controls. Each continuation uses the normal revision seed, actor/revision transaction and replay path. Earlier rooms retain old behavior and approval requirements. A disconnected receipt owner must reconnect to resume automatic CPU play, same as other online actor recovery. Deploy Firestore rules and Hosting together; no new collection or permission scope.

## 0.66.22
Presentation-only invitation improvement. The browser invite carries the existing room code in its URL and share text; clipboard fallback copies both. Direct links show a prefilled join form without any installation step. Existing anonymous identity, room approval, ready state and replay remain unchanged. Build 066ea, client 066ea-live2, cache 066ea-r2. No new Firebase rules.

## 0.66.21
Room build 066ea adds a lobby-only approved list. The host starts approved; join does not grant approval. Only the host may append one current member; removal also clears that member's approval; the server requires all members approved and ready before start. Legacy 066e3–066e9 rooms remain supported without retroactive approval. Join links carry only the room code and amending the URL does not bypass Firebase authority. Opening setup, actor handoff, RNG, damage and regional finance use the same replay flags as 066e9. Browser-local recent rooms and profile are not credentials. A different browser or installed PWA identity may need to join separately while the lobby is open. Client 066ea-live1, cache 066ea-r1. Deploy Hosting and rules together.

## 0.66.20
New room build 066e9, old 066e3–066e8 remain compatible. New rules20 changes damageLedger values from numeric bills to incident objects or zero, and adds damageDetails to the new Payday state only. Generate one seeded draw per property/lap; no unsynchronized presentation draws. Retain canonical numeric legacy state and legacy insurance formula in older rooms. Repair notice is a visual section of existing Payday with no additional replay controls. View-only CPU board render runs on a snapshot so looking at a turn cannot initialize canonical state. Firestore rules add 066e9 to the existing build allowlists; no other access changes. Deploy both Hosting and rules.

## 0.66.19
Presentation-only business name consistency. Room protocol stays 066e8. Legacy board names remain in canonical replay state; new clients translate saved log and older spectator text at display time. Use propertyName() in online purchase status, auction headers and spectator property matching. Clients must continue to submit the same ordered action indices and field values.

## 0.66.17
Room build stays 066e8. CPU presentation applies to older supported room builds without altering their economics and can be toggled independently of human spectator following. Reconnection and history replay still skip viewing delays. Scoreboard uses confirmed game state; all spectator controls remain outside replay command inputs.

## 0.66.16 protocol
New rooms use 066e8 and the same immutable opening setup as 066e7. Older room builds remain accepted and retain their original tax formulas. Property-based tax allocation is deterministic using the current owned value, portion and tax distribution counter, with exact integer allocation. Spectator cards, CPU speed, Watch CPU Moves, and the scoreboard are presentation only; do not serialize these as moves. History and reconnection replay without CPU decision delays. Nudge recipients see a centred eight-second notice. Deploy Firestore rules with Hosting.

## 0.66.15 protocol
New rooms use 066e7; keep 066e3–066e6 compatibility. The host stores a deterministic opening setup (CPU profiles, dice and ranked seat indices) as a bounded JSON string when starting. Clients recompute it from the immutable room code and final roster and reject mismatches. Revision zero still belongs to the host; Begin game records the first action and automatically advances through CPU seats until a human decision is needed. Existing move history remains immutable. Seat indices are not reordered, only turn progression. CPU preview cards and delay preferences never determine game logic. Firestore rules accept the new build and bounded setup only on host start. Rules are not a full authoritative simulation. Deploy Hosting and rules together.

# Dice & Dollars v0.64.0-beta.1

[Private test app](https://dice-dollars-nz-beta.zippycarol1024.chatgpt.site) · [Production](https://turiedmonds.github.io/dice-and-dollars/)

For testing with trusted players only. Production remains v0.63.2. The new site is private to the owner. Test with two of your own devices signed into the site, using a separate browser profile on each. Never share account credentials. The app's Firebase identity is separate from access to the site.

## Activate the beta

1. Open [firestore.rules](firestore.rules) on the firebase-multiplayer branch. Use the copy raw file button.
2. Open [Firestore Rules for dice-and-dollars](https://console.firebase.google.com/project/dice-and-dollars/firestore/databases/-default-/rules). Check the project and the default database.
3. Save a copy of the current rules. If they still deny all access, replace the entire editor contents with the file and choose Publish. If there are now rules for other data, stop and reconcile those first. Do not enable test mode or change plans.
4. On device one choose Host online game, set your player and rules, then Create room. On device two choose Join online game and use the code and a different colour. Both tap Ready. The host taps Start game.
5. Try a loan or donation before rolling. Confirm only the recipient can accept. Refresh during the offer, use Resume online game, and confirm both balances. Try an auction and a joint purchase. Compare dice, log, ownership and balances on both screens.
6. Save the code for each room. Resume suggests the last code. Use the same browser, site and profile. Clearing site data, private browsing expiry, changing origins or switching between Safari and an installed PWA may lose the seat. Blind bids also need the original local secret.

No production Firebase write, deployment of rules or live Authentication test is included in the emulator results. If a browser cannot load the SDK or authentication, check network restrictions and API referrer settings before changing any permissions.

## Changes and integrity limits

- The lobby loads on demand. The host sets the existing presets and settings before creating a room. Locked settings, ordered seats, character choices, readiness and removal precede host start. The roster shows registered seats and readiness. It does not prove that a device is still connected.
- The original inline module runs the game. Local saves still use dice-dollars-alpha-054. Online render and animation never write state. The original local button callbacks run directly. Online controls route through Session.tap. The player badge, dialog cancellation, exit controls, custom selects, input events, render-time mutations, tender result and election sequence have separate handling.
- The durable record is the immutable initial setup plus one create-only move per revision. A transaction compares actor and revision, appends the move and mirrors it on the room. Each client rebuilds an action using the active dialog or board, control order and validated input values. It runs the existing handlers locally, rejecting disabled controls, extra actions across a decision boundary and mismatched recipients or completion flags. No client-supplied financial snapshot is applied. Replay ignores cosmetic dice randomness. The current speculative view stays hidden until server confirmation. A failed submission restores the previous state and pending decision.
- Decision IDs come from the room and move number. The sequence records proposer, next participant and each response. A proposal freezes other actions. Replaying the proposal reconstructs its ownership, affordability and terms before acceptance. This covers trades with cards, cash and discounts, donations, private loans, joint purchases and guarantees, buyouts, development, insurance, minor upgrades, partnerships, recovery sales and election votes. Only blind bids are secret. Other game information and proposals can be inspected by members.
- Blind auctions publish a SHA-256 commitment with a 256-bit local random salt. Each participant reveals only after everyone commits. No unattended fallback or bid substitution. A lost browser or a player refusing to reveal can stall the game.
- Firestore enforces membership, lobby transitions, actor, revision, immutable moves, bounded fields and the atomic link between the room and move. Listing rooms is denied. Authenticated users knowing the exact code can inspect a lobby to join. Only members can read started games and bounded move pages. No deletes. No admin credentials or paid functions.
- The rules cannot interpret the serialized control sequence, enforce the economics or independently derive the next actor. A modified active client can submit an invalid command or actor and break replay. The deterministic room and revision seed makes outcomes predictable to someone studying the code. Anonymous clients can consume quota. Do not use this for adversarial competition. Public release needs stronger adjudication and abuse controls.
- Keep the control ordering and game logic pinned for the life of a room. Change build ID, import versions, cache and corresponding rules together for a new protocol. Retain an old client and compatible rules for unfinished games. The worker caches the local shell in a scope-specific cache. Close all tabs to activate an update. The beta and production have separate origins and saves.
- The guarantee fix limits support to the scheduled repayment. It no longer covers unrelated negative cash or counts the new guarantee debt as missed on the same payday. Existing overdue balances can still leave cash negative.

## Capacity

[Official Firestore quotas](https://firebase.google.com/docs/firestore/quotas) give 50,000 reads and 20,000 writes per day, 1 GiB stored and 10 GiB outbound per month. Estimates below are planning numbers, not billing measurements. Allow two writes per move, one transaction read, one listener read per connected device and up to three additional rule lookups. At 3.5 moves per player turn over 40 rounds:

| Players | Moves | Writes | Estimated reads |
| --- | ---: | ---: | ---: |
| 2 | 280 | 560 | 840–1,680 |
| 6 | 840 | 1,680 | 5,880–8,400 |

Add lobby, retries, rule evaluation, reconnects and extra decisions. A full reload reads the room and earlier moves in pages of up to 100 plus membership checks. The room stores only the last move, with a 16,000-byte client limit and a 16,000-character rules limit. The in-memory activity list keeps 500 entries and displays 40. Move storage grows linearly, with no automatic deletion. Monitor the Firebase Usage tab and retain unfinished games.

## Test record

The tests use Chromium with separate contexts at 1024×768, 390×844 and 1440×900, Firebase web modules 13.5.0 and the Java Firestore emulator 1.19.8 with mock identities. The tests inject helpers into temporary copies only. No live Firebase project is required.

Run from the repository root with Python Playwright, Chromium and Java installed. Set CHROME to the browser executable if needed. Start the [Firestore emulator](https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.19.8.jar) in a separate terminal.

```sh
java -jar cloud-firestore-emulator-v1.19.8.jar --host 127.0.0.1 --port 8091 --rules firestore.rules
```

```sh
python tests/browser.py
python tests/access.py
python tests/races.py
python tests/decisions.py
python tests/endurance.py
python tests/economy.py
```

- Browser scenarios passed for two, three and six seats. Includes private loan reload, joint purchase refusal and acceptance with guarantees, open and blind auctions with reload, game completion and independent state comparisons. Targeted scenarios inject starting positions.
- Access and race scenarios passed for blocked reads and writes, invalid code, duplicate seat and colour, host controls, late join, simultaneous identical submissions, rapid double tap, stale revision, injected quota rejection and rollback, disconnection during trade, spectator exit to local, a synthetic legacy save and offline PWA reload.
- Joint insurance, minor work, buyout, three-player voting with refresh and a forced share purchase passed. Individual card swaps, every career path, multi-owner partnership combinations and all failure timings have not been exhaustively tested.
- The first two-player 20-round run finished after 132 actions but exceeded the 15-second final reload limit. After batching history and skipping historical board art, another 20-round run finished after 143 moves, passed midgame and final reloads, and matched the other device. This script declines purchases and passes auctions. Game lengths and dice vary.
- [Strategy results](tests/results.json) cover 40 seeded three-player games at 40 rounds, 4,800 completed turns, 256 purchase loans, 328 minor upgrades, 22 cash builds, one financed build, 40 joint purchases and 83 trades. Strategies run five games each. The harness skips layout, declines optional risks, bypasses auctions on declined purchases and settles court defaults by bankruptcy. It checks balances and ownership. No bankruptcy occurred naturally. Separate fixtures test forced sale, recovery after three missed payments, financed development, negative cash guarantees and joint bankruptcy at six ownership splits.
- The 316 negative player-balance observations include repeated observations of the same deficit. They are not 316 defaults. There were 32 observations of missed bank payments at payday. The existing engine allows expenses to take cash below zero. Conservative and cash-only runs had no negative observations. Results do not establish strategy balance.
- [Improvement audit](tests/improvements.csv) covers 43 properties and 1,083 stage and upgrade scenarios. Each quotes an installed cost, verifies the deduction and completion, and compares valuation, income, costs, visitor charge, mortgage capacity and forced resale. Simple payback excludes visitors, financing and tax. Financing estimates assume a 20-year construction loan where applicable. The model has no separate consent invoice. 23 rows have no positive annual net increase at default use. All 43 first stages add slightly more forced resale value than base construction cost. Forced sales require recovery, so this is a balancing concern, not proof of a repeatable profit loop. No automatic economic repricing was applied.

## Rollback

Leave main unchanged. To suspend testing restore the saved deny-all rules and close the beta. This blocks access without deleting rooms. Keep this client available for resuming existing rooms. For a source rollback use a new reverting commit on the development branch against the pre-beta head 92ec1f8. Do not publish the former prototype rules. Physical iPad testing, live anonymous sign-in, deployment of rules and a live multi-device smoke test remain release gates.

## 0.66.53 new room protocol
New rooms use 066f4; existing 066f3 and earlier rooms retain rules. Both Hosting and Firestore rules must be deployed together.
