# Dice & Dollars development handover

**Authoritative as of 13 December 2026.** Read this first. Update it and CHANGELOG.md after each significant development round. MULTIPLAYER.md records the original beta.1 implementation and economic audit.

## Release state

| Version | Branch / code commit | Address |
| --- | --- | --- |
| Live v0.63.2 | main · 2f917ee | [GitHub Pages](https://turiedmonds.github.io/dice-and-dollars/) |
| v0.64.0-beta.1 | a7858ce | [Original beta](https://dice-dollars-nz-beta.zippycarol1024.chatgpt.site) |
| v0.64.0-beta.2 | firebase-multiplayer · 10683ee | [Private beta.2](https://dice-dollars-nz-beta2.zippycarol1024.chatgpt.site) |

Beta.2 is a **trusted-player test build**. No production merge or release until Turi approves after physical testing. Beta.1 is already in use. Preserve its origin, deployment, player identities, rules and data. Never record real room codes here. Never test against live rooms.

## Architecture and changes in beta.2

- **index.html** contains the working module, board, UI, styles and economic engine. Search by function name because many older functions occupy one line. The separate app.js, board.js and engine.js are not the live entry point. Keep local multiplayer and existing games. Local save key remains `dice-dollars-alpha-054`. Online save() returns without touching it.
- **Court** in roll, render and requiredDecision. Reproduced beta.1's log-only fine on landing at 45 and passing to 46. The original dice thresholds and amounts remain. The recorded hearing survives save, can precede another landing event and clears only on acknowledgement. A summons persists across Payday until Court. Three doubles still send a player to prison and resolve an outstanding summons. Do not confuse civilCourt / courtDue (overdue loans) with a criminal summons.
- **Opportunities** in opportunities, opportunityPanel, careerCheck, ventureCheck, jobAllowed, trainingQuote, canUseLand, canMix, tenderAvailable and developmentQuote. The same venture check now drives availability, checklist, site selection and final purchase. A positive secured balance excludes the site. The actual reported player's mortgage status is unknown. Targets use focusSection, career and property tabs. No economic repricing.
- **UI** in #dash, fitBoard, personal, inspect and dismiss. Landscape uses an independently scrolling left dashboard and square board. Keep the original artwork and portrait layout. End turn and actor changes respect reduced motion for reminders. Viewer information uses a separate #reader and synchronous snapshot clone, because some quote helpers initialise state. Never globally substitute the viewer for current(s). The reader stays open across revisions and shows a snapshot until reopened. Generic Close, Escape and backdrop dismiss optional dialogs. Mandatory decisions use the confirmed actor and decision chain.
- **online.js** contains openOnline, lobby guidance and Session. Return to menu retains membership. Leave game lobby relinquishes a position. Readiness is separate from connection status. Counts are roster counts, not heartbeat presence. Session.describe prioritises confirmed actions. A delayed category hint can show financing, tenders, opportunities or review activity. No amounts or bids. Hints expire visually after 30 seconds or a new revision. A hint costs a transaction read, write and listener updates, so avoid a heartbeat.
- **Replay** in Session.tap, invoke, write, receive, apply, execute and restore. A move captures active-surface control indices and values. On decision handoff, stop the command and rebuild the proposal chain for the recipient. Replay runs the existing engine against the last confirmed base, using a deterministic room/revision seed. During submission restore the confirmed view, permit independent reading, suppress conflicting actions and only show Auto saved ✓ after server confirmation. #signal holds status, room details and Exit. Blind bids commit salted hashes and reveal after all commitments. Never add viewer-specific replay buttons or change action order, RNG or mandatory steps without a new protocol.
- **firebase-online.js / firestore.rules** use Firebase JS 13.5.0, anonymous Auth and Firestore on the existing free Spark project. No privileged keys or paid services. `tables/{code}` stores build, immutable started roster/settings, actor, revision, latest move and optional activity fields. `moves/{seq}` below it is append-only, atomically linked to the room. Earlier moves load in batches of 100. Rules allow 064b1 and 064b2 room creation. Only the current 064b2 actor can update hints at the matching revision. Each client rejects a different build. A retained beta.1 client is required for old moves.
- **sw.js / manifest.webmanifest** use relative paths and scope-specific shell caching. Local play stays offline. Update the cache name for any shell revision. Keep module query versions consistent between index.html, online.js, SDK adapter and tests. Close old tabs to activate an update. Changing the display version alone does not require changing the replay protocol.

## Test environment and evidence

From the repository root use Python with Playwright and Chromium, Node for syntax checks and Java 21. Use the [Firestore emulator 1.19.8](https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.19.8.jar). The browser harness injects mock identities and test hooks into temporary copies only. It loads the actual SDK modules. For the existing workspace use these commands, keeping emulator and tests in the same shell if localhost is isolated.

```sh
export CHROME=/tmp/chrome SDK_DIR=/tmp
java -XX:ActiveProcessorCount=2 -jar /tmp/fire.jar --host 127.0.0.1 --port 8091 --rules firestore.rules &
pid=$!
trap 'kill "$pid"' EXIT
until curl -fsS http://127.0.0.1:8091/ >/dev/null; do sleep 1; done
for t in beta2 lobby browser access races decisions endurance; do python tests/$t.py || exit 1; done
```

If temporary files have expired, unset SDK_DIR to fetch Firebase modules automatically, use CHROME pointing at a working Chromium binary and download the emulator again. Cached modules are named app, auth and firestore without extensions. tests/lobby.py needs git history for a7858ce. Run only affected suites for small fixes.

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

1. The owner reported working beta.1 live Auth and deployed rules. **Beta.2 rules have only run in the emulator.** Back up the current rules. Compare with a7858ce. If unchanged, publish the full [combined rules](firestore.rules) in the existing [default database](https://console.firebase.google.com/project/dice-and-dollars/firestore/databases/-default-/rules). Reconcile any other live changes first. Do not reset the database.
2. For testing, deploy only index.html, online.js, firebase-online.js, sw.js, icon.svg and manifest.webmanifest to the separate beta.2 site. Keep owner-only access. Test on two of the owner's devices with a new room. Confirm readable landscape tiles, mandatory court, approvals, privacy, delayed saves, return and rejoin in Safari and Windows. Live beta.2 Auth, production domain restrictions, physical touch behaviour, every opportunity combination and cross-browser replay remain unverified.
3. Before approval check the project Auth settings and any API-key HTTP referrer restrictions for turiedmonds.github.io. Test anonymous sign-in, transactions, reconnection and PWA updates on an isolated path on that origin with permission. Anonymous identity, local saves and bid secrets are origin and browser specific. Do not promise migration. Finish games at the original URL in the original browser. Keep both beta links available.
4. After explicit approval, record the current main SHA. Set displayed version to v0.64.0, bump sw.js cache, keep 064b2 only if replay stays identical, test and merge the reviewed branch. Check the Pages build, local offline reload and new online room. To roll back, revert the release on main with a new cache version. Keep compatible rules and clients for unfinished rooms. Reverting rules to beta.1 alone prevents new beta.2 rooms and breaks hints.
5. Block unrestricted competitive release. Rules cannot independently validate command contents, random outcomes, finances or the next actor. A modified client can stall a room, predict dice or consume quota. Room members can inspect shared game data. Lost browser identities or unrevealed bid secrets can block progress. Prioritise stronger action validation, protocol-independent command IDs, recovery and abuse controls before public competition. No new sign-in method, paid infrastructure or automatic deletion without approval.

## 13 December 2026 — Career guidance follow-up (4564db7)

Added explanatory text in index.html careerChoices: investor income/living-cost comparison, remaining Payday commitments, overseas contract terms and specific eligibility restrictions. No economic rules, action buttons or replay control order intentionally changed. Source inspection only; browser and replay regression not executed. Confirmation before committing remains outstanding because an extra action could affect replay compatibility. Not deployed; beta.2 site and main remain unchanged. Bump shell cache before deploying.

## 13 December 2026 — Court explanation follow-up (a83ced2)

Clarified criminal summons fine formula and itemised existing civil debt, missed repayments and reduced plan payments in index.html. No penalty formula or action controls changed. Reported $300k amount not reproduced; actual event and player balance unknown. Source inspection only; browser/replay tests and deployment outstanding. Main unchanged.

## 13 December 2026 — Debt warnings (4f1f3b8)

Payday now displays progressive missed repayment warnings with loan balances and scheduled payments. Bankruptcy confirmation explains permanent elimination and repayment plan alternative. No new action controls or financial calculations. Browser/replay verification and deployment outstanding. Original separate court verdict roll remains unimplemented; recover exact agreed escalation rules before changing replay protocol. Main unchanged.

## 13 December 2026 — Beta.3 implementation

Separate court verdict roll on arrival, first failure counts toward three attempts, existing compulsory release fee and custody economics retained. Investor confirmation added. Protocol 064b3 isolated from 064b1/064b2; combined rules retain earlier builds. Cache and module versions bumped. Source edits committed; no browser regression or live deployment performed. Existing beta origins must remain available. Publish combined rules and deploy separate beta.3 origin before physical testing. Main unchanged.
