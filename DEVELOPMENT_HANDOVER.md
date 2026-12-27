## 0.66.48 · Minimise and reconnect controls
Exact Minimise labels in plain() and online control() receive the shared minimise-control class, title and aria-label without visible text. The CSS before element draws a non-emoji minus in a 44px button and uses the existing secondary styling/press feedback. All original callbacks remain and no gameAction is added. Same protocol 066f3; client 066f3-live4/cache 066f3-r4.
Dashboard connection-tools groups a span status and static SVG reconnect button. Use requestReconnect to retain original reconnect/resume flow and provide feedback during writes, replay, transfer or animation. Browser-offline and fatal states display Disconnected. Keep details in Menu; show Retry connection during recovery. No new gameAction or schema changes.
Use installIconTooltips for delegated touch/pen long press and keyboard focus on data-icon-tooltip controls; native title covers mouse hover. Cancel a hold on movement, suppress only the release click, and remove the transient tooltip from live view/clones. Tooltip is fixed, viewport-clamped, modal-aware with popover fallback and no gameAction.

## 0.66.47 · Opportunity dismissal
opportunityRows handles both canonical opportunityPanel and read-only inspect Opportunities. Individual ×, Dismiss all, Restore and Restore all use plain UI buttons and device-local preference sets keyed by room/seat or local seat. Keep canonical buttons in original DOM order; hide via op-dismissed CSS, never [hidden] or disabled, to preserve Session.buttons()/fields() indices. Exclude personal dismissal controls, dismissed rows and restore lists from public spectator/CPU copies. Do not change opportunity eligibility or record dismissal in game state. Reset local dismissals on new local game; preserve on resume. Opportunity labels count only visible IDs; a neutral My opportunities entry remains available to restore hidden reminders. Protocol and Firestore rules unchanged; client 066f3-live3/cache 066f3-r3.

## 0.66.46 · Notification and chat controls
Use temporaryNotice for room/nudge, chat-arrival and local accommodation confirmation; escape no game decisions. Each close control uses a regular UI button, not gameAction, and owns a cancellable expiry timer. Mount inside the active modal when necessary, with safe popover fallback. Pause expiry while the close control has keyboard focus. Dismiss/replacement/revision/exit clears the local notice and its timer; opening Chat, not dismissing arrivals, clears the unread route. Strip notice classes from published and reconstructed spectator panels and CPU/local decision clones. bindMessageEnter on Chat and Penny dispatches the existing Send button on unmodified Enter; Shift+Enter creates a line break, Space remains text, IME/held Enter are guarded. No extra gameplay fields, random draws, writes or Firestore rules. Same protocol 066f3, client 066f3-live2/cache 066f3-r2.

## 0.66.45 · Accommodation and auction rules
Keep rentalCapacity/rentalTerms/rentalCurrentText shared between the Management display, opportunity eligibility and Penny. Preserve the original rental select values, canonical button order, state fields, conversion fee, term and income formulas. The live UI disables no-change confirmation; replay retains a harmless former no-op step. The initial choice/guest fit-out links are plain UI controls and enter the canonical property/tab path (Session.browseProperty); legacy opportunity controls and their indices remain unchanged. Existing loan, joint ownership, phase and construction checks apply. Online confirmation compares prior and confirmed rental records for the authenticated seat only after a live own receipt. Ownership dots and summaries derive from ownership/controls, never from changing s.owners. Gold indicates strictly over 50%, no artificial majority.
Rules45 is enabled only for new local games and new online 066f3. Keep every 066f2 and earlier allowlist. First decline never auctions; later eligible offers use a seeded 25% trigger before the existing 60/40 mode and reserve draws. auctionRounds stores the round of each actually started auction (minimum completed own turns among active seats); auctionDeclinerUsed stores each property's seat-index entries when that decliner is eligible and included. A spent own-decline entry excludes only that current decliner, not other auctions; two bidders required, normal open rebids and blind auction behavior unchanged. Failed chance/affordability does not consume a successful auction slot or entry. Previous builds retain their existing RNG and rules. Hosting and Firestore rules together; client 066f3-live1/cache 066f3-r1.

## 0.66.44 · Device-local keyboard controls
Keep keyboard preferences in dd-keyboard-shortcuts-v1 localStorage, never in game or online state. The settings panel is outside the replay root in both prefs and reference. Six configurable single-key bindings: roll Space, end E, Penny P, Chat C, finances F, properties M; null means off, plus master switch and reset. Reject duplicate bindings and reserved/modified keys. The keydown handler ignores input/editable controls, open dialogs, repeated presses and unavailable actions; Space/Enter preserve focused native control behavior. Roll and End turn click the canonical board actions, checking phase, compulsory decisions, active human, online permission and disabled/inert state. Use existing personal buttons for finances/properties and existing local UI methods for Penny/chat. Keep the turn dock, action indices, existing saves and protocol 066f2 unchanged. Client 066f2-live5/cache 066f2-r5, hosting only.

## 0.66.43 · Responsive tablet presentation
Keep compact phone query (portrait max-width 700px or landscape max-height 520px) and existing wide mouse/trackpad desktop sizing. For portrait >=701px, set the board slot height from viewport dimensions independently of turn-specific dashboard heights; place stats/navigation below the board and make the page/activity scrollable. Observe the actual layout slot rather than variable whole-game height. Deliberately opening communication can still reserve space. Toolbar uses direct UI controls only; custom static bell SVG persists when the nudge is in flight, preserving accessibility and existing nudge behavior. Move management/transfer/reconnect/diagnostics to onlineSessionControls in both normal/replay and read-only menus. For the canonical menu, close via its real Close action before invoking room management so the navigation path clears. Keep host permission checks and guide/Penny mode settings intact, no new replay actions or fields. No rule, save schema or database changes; client 066f2-live4/cache 066f2-r4.

## 0.66.42 · Card information and expiry
Use cardTerms/cardDetails for all actual deck entries (20 life, 20 government, 20 opportunity), held-card inspection and testing previews. Keep the actual event and CPU/replay callbacks, labels, input order, amounts, RNG and expiry logic unchanged. Voucher is a one-use 10% major development discount, consent is one-use and grants persistent property-specific permission; both expire at the third subsequent lap. cardExpiryStatus calculates board spaces using trackIndex (including legacy routes), not a predicted number of rolls. The private live countdown is displayed for the current local human or authenticated online seat; warn on final lap and when within 12 spaces of Payday. Do not publish private held-card lists through spectator view. Penny uses the same explanation source and cloned state/actual development quotes, without game actions, external AI or private information in rules-only mode. No new Firestore calls or protocol changes. Client 066f2-live3/cache 066f2-r3.

## 0.66.41 · Compact actions and room chat lifecycle
Phone actions mirror the existing board buttons without extra gameAction attributes, input fields, RNG calls or replay indices. The actual buttons remain in the DOM; the fixed dock proxies route clicks through the original handlers, respect disabled/inert states and online permission checks, and re-render on orientation or action changes. Chat uses two existing bounded (30 recent) public/private listeners for the lifetime of an authenticated active room, including minimised chat. First confirmed snapshots establish a silent baseline; later new incoming IDs produce route-specific in-memory unread counts, and teardown or listener errors stop subscriptions. No message contents appear in arrival toasts. This increases reads compared with the previous open-panel-only policy; no polling or database rule changes. Same protocol 066f2 and save format; client 066f2-live2/cache 066f2-r2. Bell timbre and gain remain unchanged; other alerts have stronger peaks, and chat uses the device's existing alert and volume controls.

## 0.66.40 · Penny and evolving artwork
Main only. 066f2 extends 066f1 seat semantics. Only new local games and 066f2 rooms set rules40, which deterministically skips an unaffordable purchase landing when outright, every fixed/floating loan term, joint purchase and eligible auction are impossible. Earlier replay remains intact. Penny clones game state and uses actual quote helpers; rules-only and off modes are read-only presentation gates. Host-only room assistantMode (outside immutable settings/replay/checkpoints) is validated by rules; clients react to snapshots. Never add Penny inputs/buttons to replay or public view. Keep advice optional, private and non-binding. Chat and Penny dock without stopping board updates; compulsory game dialogs still take priority. Fatigue uses existing mechanics, not a new economic rule. Completed artwork reads upgrades, minorImprovements and active land use; no new asset state or random draws. Each nudge is in-flight guarded, with no 30s cooldown. Deploy Hosting and Firestore rules together.

## 0.66.39 · Mid-game seat ownership
New online rooms append permanent CPU0–CPU3 seat IDs at start, after original human members; the original setup and random seeds remain deterministic. Do not reorder members or modify original profiles. A new human claim is one immutable seatChange command plus a controller mapping and accepted ticket in a single Firestore transaction. Replay validates claim metadata and applies profile changes only to the originally unclaimed computer seat. Temporary CPU control uses a seatChange without a profile; the original controller remains assigned. The host alone can manage non-host seats on the host's clean pre-roll turn. No changes to the ownership indices or economics. Earlier online protocols remain readable; old local saves can switch control. Do not mix old clients with 066f1 rooms. Deploy Hosting and rules together.

## 0.66.38 · Player tools
Assistant answers are deterministic, not a generative AI. It clones the confirmed room state and calculates only the owning seat's figures with the same finance formulas. Local play uses the current human seat. Questions are not saved, sent or published; the helper buttons have no gameAction or replay form fields. The independent assistant/chat dialogs do not enter live view serialization. Minimise uses the existing Browse board action and stops the live listener. Chat has separate public and seat inbox collections, a limit of 30 recent documents per query, and listeners only while chat is open. Private sends atomically duplicate into each participant inbox and enforce identical copies with getAfter; permanent seat controllers govern reads and writing identity. No message edit, delete, typing or read receipts. Chat history remains in Firestore; no automatic retention cleanup yet. Keep alert sound and volume preferences device-local, with no gameplay or protocol changes. Deploy hosting plus rules together.

## 0.66.37 · Career responsive padding
Main only. The career-section used padding:10px 0, overriding generic section padding and causing text to touch the white card edges. Use the shared career-overview grid and 12–20 px card padding across local setup, online career help and in-game finance. Expand only the visible local player setup to 1040 px on wide viewports; keep compact outside gutters on narrow phones. Nested cards wrap without fixed minimum widths. Career comparison uses actual container width for card/table layouts and a single column under 360 px. Keep 16 px body text and usable 44 px summary targets. No game actions, state or multiplayer protocol changes. Client 066f0-live2, cache 066f0-r2.

## 0.66.36 · Categorised career guidance and career focus
Main only. careerOverview is the shared read-only summary for local setup, online help and in-game career selection; careerPay supplies the numbers. promotionStages derives all three promotions per career and compares the previous role at the same year to avoid counting ordinary service increases as promotion gains. careerFocusForecast shows like-for-like normal employment with standard living costs. careerFocusTypes maps each of 20 careers to a steady, balanced and higher-risk focus. New local games and build 066f0 set rules36; previous games preserve legacy sports expenses and other focus calculations. Focus is applied after first promotion and explicit selection, not in equal-pay mode or when ordinary employment is absent. No new random draws, replay controls or checkpoint format. Keep all prior protocol allowlists. Deploy Hosting and rules together.

## 0.66.35 · First investment by landing, then top-ups
Main only. Start new local games and online 066ef with rules34 and rules35. sharePurchaseAccess permits an active matching landing offer or a positive current stake on the player's unrestricted pre-roll turn (no doubles or pending Court trial). shareQuote also checks businessTurn and all existing financial restrictions. Use the same eligibility for property purchase controls and filter the opportunity list by the current player's stake. Selling the entire stake removes access; an auction win grants ownership normally. Prior 066ee rooms retain landing-only purchases, and other older builds retain their original mechanics and replay sequence. No changes to economics, CPU strategy, share sales or checkpoint schema. Deploy Hosting and Firestore rules; protocol 066ef, client 066ef-live1, cache 066ef-r1.

## 0.66.34 · Landing-only share purchases
Main only. New local games and new online build 066ee set rules34 at setup. Keep older games' original rules and replay button sequence. shareQuote is the authoritative purchase gate for cash and finance: landedShareOffer requires phase purchase, matching pending asset and current player position. A previous-turn position is not sufficient. shareLanding still makes partially owned businesses eligible when visited, subject to existing doubles rules. Do not list unrestricted share purchases in opportunities for rules34; sharePanel disables the purchase controls unless there is an active matching offer. Selling, development, auction bidding and existing financial calculations are unchanged. Client 066ee-live1, cache 066ee-r1, checkpoint schema unchanged (066ed-live3). Deploy Hosting and updated Firestore rules together.

## 0.66.33 · Career and property explanations
Use promotionStages to derive all 60 career milestones from careerTraining, careerPaths and careerPay; earliest completion starts after required service and the previous promotion, plus the training duration. Show baseline estimates, not guarantees. staffForecast derives zero through eight staff quotes from ventureTerms, and staffHirePreview shows the cash fee and changes before the existing hire action. The ordinary property, shared business, career venture and tender are distinct. propertyGuide reads current assetIncome/assetCost and ownership structure; do not add staff charges or alter economics. Use details/summary for these helpers with no gameAction buttons, inputs or selects, so recorded multiplayer paths stay identical. Same protocol and checkpoint schema, client 066ed-live6, cache 066ed-r6.

## 0.66.32 · Responsive and readable dialogs
Use the shared dialog sizing at the end of the stylesheet. Simple confirmations remain compact; online setup expands for an open career comparison, finance/property/guide dialogs retain larger limits. Use actual available container width (720 CSS px threshold), not device names, to switch the career table between labelled cards and conventional columns. Keep header/cell roles and visible labels for small screens. Help uses normal-size dark text and exact careerPay/training figures; no new replay actions or changes to state. Protocol 066ed and checkpoint schema unchanged; client 066ed-live5, cache 066ed-r5.

## 0.66.31 · Game UI consistency
Use gameConfirm/gameMessage for live-app confirmation and information, not window alert/confirm/prompt; these async dialogs are independent of detail/reader and never enter the replay button sequence. All selects are hidden immediately, custom plain buttons stop default label forwarding and dispatch the original select's change event; keep original field order and values for replay. Do not add interactive gameAction controls to a presentation-only helper. setupHelp uses expandable text for local/online creation, career comparisons read salaryBands, careerProfiles, careerTraining, careerProfessionalCosts and careerPay; host settings may differ from joiner's preferences. Payday sections derive from immutable receipt fields; any older receipt adjustment reconciles to after-before, do not change money, random draws or recorded state. Career bonus and venture profit/loss share the historical bonus field. Promotion summary is derived from the recorded log; training comparison is an estimate. The separate app.js is retired and is not shipped by hosting preparation. Same protocol and checkpoint schema (066ed-live3), client 066ed-live4, cache 066ed-r4.

## 0.66.30 · Read efficiency and recovery
Keep protocol 066ed. Local checkpoint key dd-online-checkpoints-v1, schema version 066ed-live3; maximum three device+seat+room entries, each up to 450,000 characters. Store confirmed base only with an empty pending command chain, matching revision and immutable last receipt. Check room setup signature, checksum, actor, revision and server receipt before using it; if the checkpoint is current, the existing room snapshot supplies the receipt. Missing/corrupt/mismatched checkpoints use normal deterministic replay; a failed network verification must not start a full-history retry. Save at least every five revisions or eight seconds when actions arrive, and on pagehide/exit. No cloud checkpoint or trusted client-authored balance. Never put private draft inputs or sealed bids into a shared view. Direct category updates use existing rules for current actor/revision; no preflight transaction. Keep reader-only inspections out of live view publishing. Browse stops live-panel listening, Follow restores it. Healthy focus checks limited to 30 seconds; disconnected and awaiting-confirmation recovery remains immediate/backoff-based. VPN setting dd-network-compat is device-local, forces long polling only when enabled, requires reload. Preserve room subscriptions and rules. Actual billed operations depend on Firestore rule evaluation and listener billing; measure after deployment.

## 0.66.29 · Device switching and quiet reconnects
Main only; unchanged gameplay protocol 066ed. Permanent seat IDs remain the original members array, host, actor and move by/next fields. New optional controllers map overrides the authenticated UID for specific seats; use seatFor consistently, never rewrite history or profiles. In Firestore use controlled/hasDevice for room and move access, advance, activity, view and nudge. Destination requests a 10-character random code in deviceTransfers with server timestamp; only the original current controller can approve a matching pending request and change its own mapping. A paired transaction writes the room and request, validates both using getAfter, rejects duplicate controllers, expires after 300 seconds, and allows one approval. Transfers are disabled during auctions (blind secrets are device-local), pending approval chains, CPU-only tails and sync. No transfers in lobbies or local games. Code records are logically expired, not automatically deleted. Existing ongoing rooms can transfer after updating; no gameplay migration. Keep recovery overlay outside replay buttons and form fields; suppress animations when restoring or catching up to a newer revision. Reconnect uses existing state and reopens the room listener; transient failures retry with exponential backoff, no idle polling. Deploy Hosting and Firestore rules together.

## 0.66.28 · Property browsing and Court location
Main only. New local games and online build 066ed set regionalRoute to compass-court; keep the existing compass and legacy route variants for older rooms/saves. Only the track positions of IDs 15 and 45 change; all property, event and ownership IDs remain stable. Court summons and visual movement use trackIndex(s,45). Court relocations do not trigger Payday. Property navigation uses plain, non-replay buttons and a details selector with no form inputs. On the active online turn, Session.browseProperty rebuilds a canonical existing tile/tab path from the confirmed state, rather than adding a new replay command. Read-only inspection stays independent. Do not use the navigator for compulsory decisions or CPU previews. Deploy Hosting plus Firestore rules; do not alter investment returns or career balancing here.

## 0.66.27 · Accessible business shares
Main only. New local games and online build 066ec set rules27 and immutable shareUnit from the chosen game length; never apply to existing saves or rooms. Stored stakes remain counts of bundles, not percentages. sharePercent, equityPercentage, remainingShares, businessValue, controls and repairScale convert consistently. All per-bundle prices, operating returns and existing property IDs remain unchanged; cost of a complete business and its projects scales. Auction lot is stored in deterministic state as units/listedPrice, with largest affordable lot up to 10%, at least two eligible bidders at 75% reserve (single bundle fallback); never overwrite prior holdings. Existing buy-on-doubles setting still applies. Keep older replay behaviour, room build lists, and same-page recovery. Do not rebalance payback rates, career training or regional funding in this release. Deploy Hosting plus Firestore rules.

## 0.66.26 · Named nudges
Hosting only. Keep protocol 066eb. Client 066eb-live4 and cache 066eb-r4. Use the room profile for sender names and a generic fallback when missing.

## 0.66.25 · Bell alerts
Hosting only. Protocol 066eb, client 066eb-live3, cache 066eb-r3. Keep bellControls outside the replay surface. The device stores bell level separately from the master switch.

## 0.66.24 · Multiplayer and alerts
Main only. Hosting-only deployment. Client 066eb-live2, cache 066eb-r2, unchanged rules and protocol. Keep alerts outside replay and the action list. Test changes in actor, auction bidder, pending approvals and nudge timestamps. Do not reintroduce idle room polling. See MULTIPLAYER and TESTING.

## 0.66.23 · Individual fixed-game finishing
Main only. Keep existing winMode/winRounds stored identifiers. No presets: one visible radio mode selection syncs the hidden winMode field; game length only for fixed modes. Underlying custom selects remain in the DOM for replay fields but are display:none; suppress label default activation on custom buttons. New local games set rules23, new online build 066eb sets it during reconstruction. Do not migrate older saved games or old rooms to new finish mechanics. The last lap settles the existing Payday and stops at asset 0 before overshoot, landing or doubles; Continue uses the existing action, snapshots final net worth and advances. Fixed turns snapshot after ordinary end-turn progress. finished is distinct from eliminated/retirement: keep ownership and contracts, exclude from bids, joint/trade approvals, election votes, new private finance, and turn selection. Recovery sales involving a finished partner use the existing market-sale fallback rather than request approval. Scoreboard/final ranking use scoreWorth, never change a finished record. Unanimous early finish is disabled once any score is recorded. CPU-only tails use deterministic cpuContinue receipts in at most 64 steps; the originating real room member remains receipt owner, silently continues after confirmed snapshots and cannot issue manual game actions while CPUs play. Previous builds keep old command and gameplay behavior. Deploy Hosting and Firestore rules together.

## 0.66.22 · First-time invitation flow
Keep main only. Do not expand the invitation system beyond the browser link, plain-text room code and existing lobby. Share Invitation uses the original validated link and room code in text, with complete-message clipboard fallback; Copy invite link still copies only the URL. A direct invitation displays the code read-only and existing character choices; the manual join form stays editable. No installed app or new account is required; people can add the browser game to the home screen later, but saved seats still depend on the original browser identity. No changes to gameplay, Firebase rules or manifest; build 066ea, client 066ea-live2, cache 066ea-r2. Hosting-only release.

## 0.66.21 · Invitation links and lobby
Main only. Invite links use the current hosting root and a validated eight-character join query, never account credentials. Native share falls back to clipboard; if denied, select the visible link. Keep the invite on refresh until membership is confirmed, then remove the query. Explicit update recovery retains priority. Browser-local profile and recent room summaries are conveniences only, never substitutes for Firebase anonymous identity. New build 066ea stores approved:[host] on create; only host can append a current guest; removal clears approval; start requires all current humans approved and ready. Older rooms keep previous lobby policy and gameplay; 066ea uses the same deterministic rules15/16/20 and opening setup as 066e9. Do not add QR codes yet. Cache 066ea-r1, client 066ea-live1. Deploy Hosting and rules together, and verify native sharing/identity on iPhone, iPad and Windows.

## 0.66.20 · Accident risk rebalance
Keep main only. rules20 gates prospective repair and insurance economics. New local games and resumed local saves enable it; existing online 066e3–066e8 room replay must not gain it. New rooms use 066e9, still with 066e7 opening setup and rules16 funding. balancedRepairs draws exactly once per property/lap and stores incident severity, gross and insured net for all owners; institutional assets are valued per 1% share, so apply caps to the full company first, then split. Covered insurance and cap relief are separately displayed; they are simulated third-party payments, not drawn from council/prize funds. Legacy numeric local damage entries stay recorded, and future payer charges are capped without rerolling. Keep the single existing Continue action; repairNotice is read-only at the top of Payday. CPU online presentation now renders on a cloned state to prevent a viewing-only council initialization from changing replay. Deploy Hosting and Firestore rules together.

## 0.66.19 · Consistent property names
The existing businessNames map is keyed by immutable ID. Use propertyName(a) for any display title and propertyLabel(a) for a name plus business/location description. Preserve a.name in classification (factory, holiday accommodation, office, etc.), artwork selection and replay-stored log/state strings. Use displayPropertyText() at render time for saved log messages, historical expense breakdowns and incoming spectator text. Do not replace asset names or IDs in the actual board schema or mutate a snapshot for presentation. Keep room protocol 066e8; online module revision 066e8-live3, cache 066e8-r4.

## 0.66.18 · Desktop board width
The inline index.html fitBoard() uses boardDimensions() to measure the actual layout column. A wide, fine-pointer/hover screen (at least 1000 CSS px and 3:2 viewport ratio, horizontal orientation) uses independent width and height, while the existing square board is retained on other screens. The board-size variable remains the smaller axis for typography and pieces; board-width and board-height control its dimensions. The sidebar is clamped to 250–420 CSS px on wide displays. Do not change tileCell, spaceAhead or any route order to alter appearance. Protocol/client remain 066e8/066e8-live2; cache 066e8-r3.

## 0.66.17 · Presentation fix
Keep main only. Scoreboard is the first control in #dash, separate from the growing activity panel, with dedicated #scoreboardDialog. CPU viewing must not depend on economic rule flags or human spectator mode; presentation uses actual purchaseActions and cloned state. Never add spectator controls to replay input selectors, or display blind bids. Wait for local outcome before scheduling subsequent CPU action. Earlier rooms keep their economy and original ordering. Room protocol remains 066e8; updated client and cache revisions are 066e8-live2 and 066e8-r2.

## 0.66.16 · Main branch release
Continue on main only. Live implementation is the inline module in index.html. New games use rules16/online build 066e8 (client 066e8-live1, cache 066e8-r1). Keep 066e3–066e7 replay compatible, and leave existing save keys and asset IDs unchanged. Old games keep their previous funding algorithm. The presentation-only CPU spectator uses a cloned state and the actual property renderer or a copy of the event card; never add its buttons to replay controls or disclose sealed bids. CPU pace and Watch CPU Moves are device preferences. Scoreboard reads confirmed state online, does not change win rules and hides ranks during auctions. See TESTING.md for verification limits. Deploy Hosting and Firestore rules together.

## 0.66.15 · Main branch release
Turi approved direct development on main; do not create a new branch. Current production origin is dice-and-dollars.web.app. The live entry point remains index.html. New online rooms use 066e7; 066e3–066e6 retain their movement, CPU profile, turn sequence and economic rules. Existing local saves retain their original economics and order; the local save key is unchanged. Opening setup is generated from the room code and final human roster, stored once at lobby start and checked on reconstruction. The host confirms Begin game before the winning seat takes control, including a computer. Do not move gameplay RNG or change replay controls in existing room builds. Cache 066e7-r1, online module 066e7-live1. Deploy rules with Hosting only after review; no live deploy performed. See TESTING.md for evidence and gaps.

## 0.66.14 · Board route and update refresh

Board cells and regional labels now follow the active room route, including legacy rooms. Added regional vector scenery and collapsed device-local CPU controls behind CPU settings. Updated the guide. Cache revision 066e6-r3; room protocol unchanged. Added perimeter adjacency regression checks. Full Node suite, physical gameplay and Firebase deployment remain to be verified.

## 0.66.12 · Local CPU speed preference

CPU speed uses plain buttons outside the list of replay actions. Keep this preference per device. No Firebase rules or room version change. Mixed replay tests exercise both sets of buttons while comparing confirmed states.

## 0.66.11 · Board and online help

Use displaySteps for all board coordinates, trackIndex for asset to route step and spaceAt for the inverse. Local saves and new 066e6 rooms follow the displayed route. Preserve legacy 066e3 through 066e5 room movement during replay. Publish rules with Hosting. Test labels and hover help on desktop and tap ? on touch devices. Check nudging at roll and end phases. Automated layout, reminders and replay checks use simulated clients. Live verification remains pending.

## 0.66.10 · Fixed board corners

Keep Watch CPU moves device-local. The activity button is outside the replay inputs. Only confirmed live CPU rolls animate online. Preview, history and reconnect must stay instant. Mixed replay tests check toggling during playback without changing the outcome.

Keep space IDs stable. Use trackIndex to translate between IDs and steps on the route. Never add dice to an asset ID directly. New local games and 066e5 rooms use regionalRoute. Existing saves and 066e3/066e4 rooms keep their previous step order with the original corners. Deploy Firestore rules with Hosting. Layout, roll and replay tests cover both routes. Device visual review pending.

## Computer players · 0.66.9

New 066e4 rooms store cpuCount in immutable settings. Firestore members, ready and actor contain authenticated people only. Keep 066e3 replay support. Deploy rules before or with Hosting. The hosting script includes cpu-player.mjs and the service worker caches revision 066e4-r1.

CPU seats follow human seats. Session.afterComputers runs deterministic choices within a human command, including open bids and blind commitment and reveal steps, stopping for every human decision. Never use a local clock or unseeded randomness for online CPU decisions. Preserve this policy for 066e4 replay when changing strategies. Local timers cancel on exit. Update the computer choice marker when adding a mandatory dialog.

Run node --test tests/*.test.mjs tests/release-065.test.cjs and node scripts/prepare-hosting.mjs. The Node tests simulate the DOM, transaction storage and two replay clients. Check live room creation, CPU seat capacity, auctions, reconnect and standings on two physical devices after deployment. No live verification yet.

## Board purchase synchronisation · 19 December 2026

- Show the same central purchase actions to spectators, inert while waiting. Remove automatic property spectator dialogs. Public required decisions use modal overlays, not document-flow dialogs.
- Feed successful transaction results into the serialized room receive queue; shorten waiting recovery to two seconds. Keep protocol 066e2, client live4 and cache 066e2-r11. Increased recovery reads may affect Firebase quota. Browser and live deployment verification pending.

## Local spectator cards · 19 December 2026

- Render pending property purchases locally using the existing property detail renderer and cloned purchase controls. Capture locally replayed public required-decision dialogs before closing the engine surface. Spectator copies are inert and separate from replay controls; auctions are excluded. Remote structured views remain a fallback. No rule or room protocol changes.
- Module query live3; cache 066e2-r10. Verify property cards, reader dismissal, turn transitions, event outcomes and private decisions on two devices. Source changes not yet browser-tested or deployed.

## Multiplayer recovery and spectator updates · 19 December 2026

- Apply server-confirmed recovery snapshots through the normal room receive queue; check delayed lobby starts and waiting sessions periodically. Reject stale revisions.
- Default to live following. Remove the separate blocking spectator summary dialog. Mirror public decision-card structure with disabled buttons and no editable input values; retain independent inspection and hide private decisions. Recent confirmed activity shows up to three log entries.
- Keep room protocol 066e2 and save format unchanged. Module query live2; shell cache 066e2-r9. Structured spectator payloads require updated clients for live viewing. No gameplay action ordering intentionally changed.
- Source changes only: run syntax, release and multiplayer replay tests, then test two physical devices (start, doubles, handoff, decision outcomes, private bids, reconnect) before deploying. Live deployment not performed.

**Retirement and career opportunities · 17 December 2026**

New rooms use 066e2. Keep the local save key and session storage unchanged. Replay 066e1 rooms with legacyRules to preserve button positions and second-job timing. Deploy hosting and Firestore rules together. Check two devices for partner handoff, reconnect and final victory. Run node tests/retirement.cjs alongside release and economy tests.

Retirement records net worth before market sales. The bank assumes private receivables. Pay secured debt, court balance, remaining bank loans and then private lenders pro rata. Log any shortfall. The seat remains for replay and spectating.

**App artwork · 17 December 2026**

Use icon.svg as the single source for the menu, board and favicon. The hosting script now validates and copies three committed PNGs. For future edits, render the SVG at 2048 px with Inkscape, then downsample to opaque square PNGs at 180 (apple-touch-icon.png), 192 (icon-192.png) and 512 (icon-512.png). Bump asset URLs together in index.html, manifest.webmanifest and sw.js, plus the cache revision in sw.js and the release test. Current cache is 066e1-r4. No new install or build dependency for players or Firebase deployment. Test on a physical iPad after deployment.

**Gameplay theme · 17 December 2026**

The shared palette lives in the inline stylesheet in index.html. The board copies the home logo with separate SVG IDs. The online portrait uses the same stylesheet. Cache 066e1-r3 replaces r2. Display version, rules, saves and room protocol stay unchanged. Desktop and phone layout previews used a compatibility copy in an older Qt web engine. Test the production build on physical devices and with live rooms.

**Menu branding update (17 December 2026):** Red/ivory/silver 3D-style home logo, grouped menu and matching generated home-screen icons. User-facing label Version 0.66 (preview) is cosmetic; protocol remains 066e1. Cache 066e1-r2. Hosting script regenerates apple-touch-icon.png, icon-192.png and icon-512.png. Existing Firebase deployment has not been changed. Test iOS Add to Home Screen, PWA offline menu, local/resume and online host/join/resume before release.
**Hosting check (17 December 2026)** · Run `node tests/release-065.test.cjs` to exercise the actual hosting preparation script in a temporary directory. The display label can change independently of the 066e1 protocol. The test checks that a stale online import fails before replacing the bundle.

# Dice & Dollars development handover

**Branch policy from Turi** · Continue work on `firebase-multiplayer`. Create a new branch only when Turi explicitly requests one. Keep game versioning and save compatibility separate from branch selection.
## Economic branch update · 17 December 2026

**Unreleased 0.66.0-econ.1** is integrated into `firebase-multiplayer`. Do not use the legacy deployment instructions below for this version. No Firebase rules or hosting changes have been published. Protocol 066e1 rejects older rooms. Older builds must keep their original URLs and service worker scopes. Use a separate origin for any future playtest.

Run `node tests/release-065.test.cjs` and `node tests/economy.cjs` from the root. The latter uses the inline game module with seeded draws, a minimal DOM for button callbacks and a standalone room guard. It does not run Firestore or a browser. Test two real clients, reconnect, refresh, blind bidding, saved games and the Firestore rules before release.

### Provisional balance

200 trials per strategy, cycling all 20 starting careers across 40 Paydays. Each trial uses the actual Payday roll with a controlled crossing, including pay, living expenses, risk, damage, tax and loan servicing. No promotions, trading, board events, auction luck or landing constraints. The farm scenarios start with one Otago sheep farm share. Ten declined loan applicants retained cash. The median time counts only players who reached $500,000.

| Strategy | Cash by Payday 13 | Qualified for Tauranga finance by 13 | Cash by Payday 40 | Median Payday to $500k | Median final net worth |
| --- | ---: | ---: | ---: | ---: | ---: |
| Save | 21 | 40 | 186 | 18 | $981,354 |
| Finance farm share | 13 | 32 | 175 | 19 | $986,259 |
| Buy farm share outright | 16 | 47 | 182 | 19 | $1,002,082 |

The finance column tests eligibility for a hypothetical first share at list price. No port purchase is executed. A separate dice estimate with 1,000 samples per length gave 2.2, 5.1, 7.8 and 13.4 mean Paydays in 20, 40, 60 and 100 turns before interruptions. A $500,000 share or $150,000 deposit plus serviceability will constrain access in short games. These tests do not establish that majority ownership of a $50m asset is attainable in fixed rounds. Keep the valuations provisional.


**Authoritative as of 13 December 2026.** Read this first. Update it and CHANGELOG.md after each significant development round. MULTIPLAYER.md records the original beta.1 implementation and economic audit.

## Release state

| Version | Branch / code commit | Address |
| --- | --- | --- |
| Live v0.63.2 | main · 2f917ee | [GitHub Pages](https://turiedmonds.github.io/dice-and-dollars/) |
| v0.64.0-beta.1 | a7858ce | [Original beta](https://dice-dollars-nz-beta.zippycarol1024.chatgpt.site) |
| v0.64.0-beta.2 | firebase-multiplayer · 10683ee | [Private beta.2](https://dice-dollars-nz-beta2.zippycarol1024.chatgpt.site) |
| v0.64.0-beta.3 | firebase-multiplayer · 44c878b | [Private beta.3](https://dice-dollars-nz-beta3.zippycarol1024.chatgpt.site) |

Beta.3 is a **trusted-player test build**. No production merge or release until Turi approves after physical testing. Keep both earlier betas available at their original addresses. Preserve their deployments, player identities, rules and data. Never record real room codes here. Never test against live rooms.

## Beta.3 deployment and implementation

Private deployment appgdep_6b1e769bc8b081919992d5e9c7e85eb9 succeeded. Local play is available. Publishing the combined rules remains with the Firebase owner. Live multiplayer is unverified. No live rooms were used in testing. Keep recovery in the original browser profile at the original URL. Clearing site data can lose a seat. No email linking or cross-device recovery.

- **Court** stops movement at District Court on landing or passing with a summons. The saved hearing requires a new verdict roll. Doubles acquit and move the player. A failed verdict counts as the first of three attempts. Prison rolls and paid release are separate from the verdict. A third failure charges 5% of net worth with a $5,000 minimum. Three doubles still send a player straight to custody.
- **Civil debt** shows progressive Payday warnings and itemises overdue loans. Players can review assistance, pay arrears, take a reduced plan, sell eligible security or explicitly confirm bankruptcy. Employment changes show the salary impact, return date and overseas restrictions. Returning to the previous job requires confirmation and retains progression.
- **Inspection and saving** keep optional dismissal separate from required decisions. During other turns the reader includes development costs and financing information. Landscape keeps the dashboard on the left. Delayed online saves allow continued inspection. Protocol 064b3 and cache 064b3-r3 apply to this deployment.

## Architecture

- **index.html** contains the working module, board, UI, styles and economic engine. Search by function name because many older functions occupy one line. The separate app.js, board.js and engine.js are not the live entry point. Keep local multiplayer and existing games. Local save key remains `dice-dollars-alpha-054`. Online save() returns without touching it.
- **Opportunities** in opportunities, opportunityPanel, careerCheck, ventureCheck, jobAllowed, trainingQuote, canUseLand, canMix, tenderAvailable and developmentQuote. The same venture check now drives availability, checklist, site selection and final purchase. A positive secured balance excludes the site. The actual reported player's mortgage status is unknown. Targets use focusSection, career and property tabs. No economic repricing.
- **UI** in #dash, fitBoard, personal, inspect and dismiss. Landscape uses an independently scrolling left dashboard and square board. Keep the original artwork and portrait layout. End turn and actor changes respect reduced motion for reminders. Viewer information uses a separate #reader and synchronous snapshot clone, because some quote helpers initialise state. Never globally substitute the viewer for current(s). The reader stays open across revisions and shows a snapshot until reopened. Generic Close, Escape and backdrop dismiss optional dialogs. Mandatory decisions use the confirmed actor and decision chain.
- **online.js** contains openOnline, lobby guidance and Session. Return to menu retains membership. Leave game lobby relinquishes a position. Readiness is separate from connection status. Counts are roster counts, not heartbeat presence. Session.describe prioritises confirmed actions. A delayed category hint can show financing, tenders, opportunities or review activity. No amounts or bids. Hints expire visually after 30 seconds or a new revision. A hint costs a transaction read, write and listener updates, so avoid a heartbeat.
- **Replay** in Session.tap, invoke, write, receive, apply, execute and restore. A move captures active-surface control indices and values. On decision handoff, stop the command and rebuild the proposal chain for the recipient. Replay runs the existing engine against the last confirmed base, using a deterministic room/revision seed. During submission restore the confirmed view, permit independent reading, suppress conflicting actions and only show Auto saved ✓ after server confirmation. #signal holds status, room details and Exit. Blind bids commit salted hashes and reveal after all commitments. Never add viewer-specific replay buttons or change action order, RNG or mandatory steps without a new protocol.
- **firebase-online.js / firestore.rules** use Firebase JS 13.5.0, anonymous Auth and Firestore on the existing free Spark project. No privileged keys or paid services. `tables/{code}` stores build, immutable started roster/settings, actor, revision, latest move and optional activity fields. `moves/{seq}` below it is append-only, atomically linked to the room. Earlier moves load in batches of 100. Combined rules allow 064b1, 064b2 and 064b3. Only the current actor on beta.2 or beta.3 can update activity at the matching revision. Each client rejects a different build. Use the matching client to resume old moves.
- **sw.js / manifest.webmanifest** use relative paths and scope-specific shell caching. Local play stays offline. Update the cache name for any shell revision. Keep module query versions consistent between index.html, online.js, SDK adapter and tests. Close old tabs to activate an update. Changing the display version alone does not require changing the replay protocol.

## Test environment and evidence

From the repository root use Python with Playwright and Chromium, Node for syntax checks and Java 21. Use the [Firestore emulator 1.19.8](https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.19.8.jar). The browser harness injects mock identities and test hooks into temporary copies only. It loads the actual SDK modules. For the existing workspace use these commands, keeping emulator and tests in the same shell if localhost is isolated.

```sh
export CHROME=/tmp/chrome SDK_DIR=/tmp
java -XX:ActiveProcessorCount=2 -jar /tmp/fire.jar --host 127.0.0.1 --port 8091 --rules firestore.rules &
pid=$!
trap 'kill "$pid"' EXIT
until curl -fsS http://127.0.0.1:8091/ >/dev/null; do sleep 1; done
for t in beta3 lobby browser access races; do python tests/$t.py || exit 1; done
```

If temporary files have expired, unset SDK_DIR to fetch Firebase modules automatically, use CHROME pointing at a working Chromium binary and download the emulator again. Cached modules are named app, auth and firestore without extensions. tests/lobby.py needs git history for a7858ce. Run only affected suites for small fixes.

Beta.3 passed the five scripts above. tests/beta3.py covers separate verdicts, custody, compulsory release, save and replay, hardship, bankruptcy cancellation, repayment plan, employment confirmations, venture eligibility, six viewport sizes and independent reading during a delayed save. The other scripts covered 2, 3 and 6 players, auctions, approvals, recovery, access and write conflicts, original beta.1 writes and mixed-version refusal. A separate Chromium check passed offline reload, local start and touch dismissal using the deployment files. No endurance or economic simulation rerun.

### Historical beta.2 evidence only

| Executed suite | Evidence |
| --- | --- |
| beta2.py | Direct and passing fines, acquittal, custody, Payday, local and online recovery, required acknowledgement, business with and without secured debt, direct action, independent reading, activity, delayed submission, toast expiry. Board sizes 758, 756, 758, 1070, 378 and 380 px square at 1024×768, 768×1024, 1366×768, 1920×1080, 390×844 and 844×390. |
| lobby.py | Ready/cancel/return/leave, original beta.1 create/start/write against combined rules, beta.2 refusal of an older room. |
| browser.py | Two, three and six independent contexts, loans, joint approval, guarantees, rejection, turn reminder, open and sealed auctions, recovery and game completion. |
| access.py and races.py | Permission denials, stale revisions, simultaneous writes, double taps, quota rollback, interrupted trade, invalid code, legacy offline save and spectator exit. |
| decisions.py | Joint insurance, improvement, buyout, election with reload, forced share sale. |
| endurance.py | Original script stopped correctly at the new court gate. Added the acknowledgement action. Rerun completed 20 rounds in 134 moves, including midgame and final reloads with matching states. |

No new economic simulations. Prior results in tests/results.json and tests/improvements.csv. Revisit negative cash, forced resale margins, stage payback and strategy balance separately. Preserve household expenses, prices, interest, rents and upgrades until authorised.

## Activation, release and rollback

1. No Firebase admin access was available. Back up the existing [default Firestore rules](https://console.firebase.google.com/project/dice-and-dollars/firestore/databases/-default-/rules) in dice-and-dollars. Compare them with [combined rules](firestore.rules). If they match an earlier game version, paste the complete combined file and select Publish. Preserve any unrelated rules or custom changes. Do not reset the database. If already identical, skip publishing.
2. Beta.3 is deployed privately with index.html, online.js, firebase-online.js, sw.js, icon.svg and manifest.webmanifest. Check live anonymous sign-in and a new room on two devices using the private link. Check physical touch, browser recovery and cross-browser replay. Leave existing games at their original URLs.
3. Before approval check the project Auth settings and any API-key HTTP referrer restrictions for turiedmonds.github.io. Test anonymous sign-in, transactions, reconnection and PWA updates on an isolated path on that origin with permission. Anonymous identity, local saves and bid secrets are origin and browser specific. Do not promise migration. Finish games at the original URL in the original browser. Keep all beta links available.
4. After explicit approval, record the current main SHA. Set displayed version to v0.64.0, bump sw.js cache, keep 064b3 only if replay stays identical, test and merge the reviewed branch. Check the Pages build, local offline reload and new online room. To roll back, revert the release on main with a new cache version. Keep compatible rules and clients for unfinished rooms. Reverting rules to beta.1 alone prevents new beta.2 and beta.3 rooms and breaks hints.
5. Block unrestricted competitive release. Rules cannot independently validate command contents, random outcomes, finances or the next actor. A modified client can stall a room, predict dice or consume quota. Room members can inspect shared game data. Lost browser identities or unrevealed bid secrets can block progress. Prioritise stronger action validation, protocol-independent command IDs, recovery and abuse controls before public competition. No new sign-in method, paid infrastructure or automatic deletion without approval.

## Next update backlog — user physical gameplay feedback (14 December 2026)

- Share confirmed public event names, decisions and financial outcomes with all players: Government Events, Life Events, regional tax, Opportunity Centre, court outcomes, amounts paid/received. Keep blind bids and other confidential data private; no viewer mutations or interruptions.
- Use available widescreen horizontal space better: widen dashboard and board where height permits, improve square/name legibility, retain responsive iPad layout.
- Give latest confirmed public activity a prominent dedicated highlighted container, with player, event, outcome and amount, updating automatically without modal or input interference. Retain history.
- Redesign read-only property inspection (example Wellington Apartments): reuse normal property visual hierarchy, wider responsive modal, grouped overview/development/improvements and financial information, less vertical scrolling, no mutation controls. Await screenshot for exact visual feedback.
- Backlog only; do not alter current playable deployment while user tests. Preserve silent autosave, optional backdrop dismissal, independent inspection and existing room compatibility.

### Additional physical testing feedback — property reader and notification lifecycle

- User screenshots of Wellington apartment show narrow tall reader, oversized art, plain text, repeated scrolling, sticky Close plus redundant Done. Use wider responsive layout, compact art, grouped property overview and development comparison (current/projected value, income, expenses, net before tax/debt), finance terms and structured improvements table with installed status, cost, value added, separate income/savings or clearly labelled combined benefit. Retain all underlying figures and read-only safety. One clear close action plus optional backdrop dismissal. Use horizontal space on laptops, responsive stacking on small screens.
- Separate opportunity eligibility from unread notification state. Clicking a specific notification opens exact relevant page/section, scrolls to and visibly highlights the specific option. After viewing and closing, mark that notification read even if player declines or takes no action. Keep opportunity accessible in normal menus. Persist per-player read state across turns/reconnects without mutating other players' decisions or replay control order; only re-notify on genuinely new opportunity or materially changed eligibility, not every render. Provide dismiss/mark-read option. Mandatory decisions and serious debt warnings remain separate. Backlog only; no live changes requested.

## Release candidate v0.65.0-rc.1 — 14 December 2026

The source of truth for the new multiplayer candidate is branch `firebase-multiplayer`. Version `v0.65.0-rc.1`, protocol `064b5` (previous game rooms use separate `064b4` and older protocols). The old `main` branch is untouched. The new branch contains 20 career progressions, profession costs, bonuses, specialisations, tender competitor logic and bid records, 16 large-enterprise equity investments, local property upgrade categories, voluntary finish voting, online character preview, confirmed game save summary, full game rankings and history. Some financial figures are game-calibrated illustrations, not verified NZ market valuations. Full browser/endurance testing and 5-, 10-, 20- and 30-year economic balance simulations are still needed.

### Windows Firebase deployment after retrieving the branch

Prior local work left `index.html` and `sw.js` staged and a local-only `firebase.json`. Preserve those local changes in a stash, then retrieve the already-committed new files:

```powershell
cd C:\Users\turi-\dice-and-dollars
git stash push -u -m "Old local Firebase and release setup"
git pull --ff-only
firebase deploy
```

The committed `.firebaserc` selects `dice-and-dollars`. The committed `firebase.json` runs `node scripts/prepare-hosting.mjs` before deploy, rebuilding `hosting-public` from only six current files. It also deploys `firestore.rules` to permit 064b5. Previous Firebase-rooms retain their older build protocol; new rooms on the Hosting origin cannot take over old beta-browser seats (anonymous identity is origin-specific). Deploying does not transfer or delete older room documents.

**Caution**: `git stash push -u` preserves existing staged and untracked changes in a local stash. Do not run `git stash pop` after deploying unless you intentionally want to reapply old release files. A failed Git pull should be investigated, not resolved by force-pushing.

### Checks

`node tests/release-065.test.cjs` verifies structure and value sanity. `node --check online.js`, `node --check firebase-online.js` and `node --check sw.js` check module parsing. A GitHub Actions workflow is committed to run these checks, but it has not yet produced a verified run at the time of writing. The game should still be tested interactively in multiple real browsers before a production release.


## Mandatory guidebook maintenance

Every gameplay development must include a review of the in-game How to Play guidebook, Game Rules and read-only Game Settings. When a change affects rules, eligibility, prices, calculations, property types, ownership, controls, strategy, risks or player-facing behaviour, update the affected guide chapters and examples in the same release. Use shared gameplay constants and calculations for numerical rules wherever practical. Explain mechanics in plain language and keep lengthy guidance out of ordinary gameplay screens. The guide must remain accessible before and during play, including another player's turn. Current settings must reflect the active game, not setup defaults. Record guide updates in CHANGELOG.md and verify the guide against the implemented behaviour before marking a release complete. For changes with no guide impact, explicitly record that review. Until the guidebook is implemented, carry affected documentation requirements forward as outstanding work; do not claim the guide is current.
