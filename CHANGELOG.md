## 0.66.73 — Penny keeps useful answers and shows game quotes

- Fixes the reported first-purchase question: an unsupported dollar amount no longer blocks the whole AI answer. Only unsupported explicit currency amounts are omitted; useful prose remains and the app adds independently calculated cash-purchase quotes for broad buying questions.
- Options use current engine facts, affordability, recurring net cash gain and eligibility. Future landings are conditional. No arbitrary reserve amount, automatic retry, extra AI request, or change to App Check, Spark, daily allowance, save data or multiplayer protocol.
- Matching a number in game facts does not prove the AI used it correctly. Treat the separately labelled game quotes and deterministic forecasts as authoritative.

## 0.66.72 — Penny game-backed strategy calculations
- Penny now calculates supported multi-Payday scenarios on a cloned game position before requesting Gemini. The calculation uses the actual Payday service, promotion, salary, investment costs, income tax, training, purchase, loan servicing and net worth functions. No game action, random draw, Firebase read/write or AI request is used.
- Career training is paid when it begins, after the required service years. The promotion applies BEFORE the salary calculation on the completion Payday. Net recurring cash already excludes tax and living/work costs.
- Compare career progression without a purchase against the same career with one named whole property (cash) or business share purchase (cash or financed). Between 1 and 40 Paydays; models the next promotion, not an automatic chain of promotions. Current market and council values are frozen; no random setbacks, repairs, bonuses, board charges or other player actions. Ineligible purchases are refused; future eligible landings are conditional, not available now. Complex private finance, court, ventures, projects and special future payments are not projected. The calculator validates cash and net worth identities before displaying figures.
- Conversation and consent, App Check, model, Spark, browser quota, save key, multiplayer protocol and Firestore rules remain unchanged. Questions outside the supported calculator continue through existing Penny chat; Gemini is instructed not to make up future totals. Cloud prose with an explicit dollar amount missing from the current structured game facts is withheld (the sent request still counts); this is a conservative amount check, not a proof of semantic correctness.
- Test: Police Officer starting with $100,000, one $40,000 Harbour House share bundle hypothetically purchased before Payday 1, fixed prices, no random events, no debt, standard living. Training starts only after 3 completed service years, costs $4,000, completes before Payday 4 salary. After 5 Paydays: career only $252,470 cash/net worth; career plus share $221,850 cash, $40,000 holding, $261,850 net worth. Difference $9,380 net worth and $30,620 less cash. The regression compares each projected cash balance and tax with the real Payday engine and freezes market/council values for valuation comparisons.

## 0.66.71 — Penny secure connection repair
- Obtain the normal App Check token before starting Firebase AI Logic; wait for cooldown before verification, reuse the SDK's session token and keep automatic background refresh off.
- Separate security, AI setup and generation errors. Show recognised SDK codes and HTTP status without exposing tokens, URLs, raw responses or game information.
- Preserve pre-dispatch allowance protection, manual retry, local advice, conversation context, Spark and App Check. No game rules, saves, protocol or Firestore changes.
- The live 0.66.70 failure was reproduced before generation; its exact Google rejection was not available. This release corrects the connection ordering and adds the missing diagnostics. Live verification after hosting deployment is still required.

## v0.66.70 — Penny conversation and allowance fix
- Send every eligible manual follow-up to Gemini, waiting for cooldown rather than silently substituting local advice. Include recent consented conversation, recompute current game facts before sending, and distinguish AI, local advice and request errors.
- Count only dispatched generation requests, check App Check first, and offer manual retry or free local advice. Dispatched provider errors may still count. Local follow-ups explain alternatives rather than repeat the recommendation.
- No change to Firebase billing, model, multiplayer protocol, saved game rules or artwork.

## 0.66.69 — Smarter computers, negotiated trades and property artwork
- Computer players compare cash reserves, earnings, remaining Paydays, actual purchase/loan quotes, share top-ups, career training, vacant-land use and property upgrades. They consider safe training credits, productive government contracts and passive investments instead of automatically declining every optional offer. No AI service calls.
- Humans can offer property and cash deals to computers, receive acceptances, counteroffers or declines and explicitly confirm revised terms. Existing human trades and their fees are unchanged; CPU deals do not include cards, visitor discounts or institutional shares.
- Replace the Opportunities sun with an open-door arrow. Enlarge main property pop-up art responsively, leaving board tile artwork, development overlays and trade thumbnails untouched.
- New games use rules69 / protocol 066fc; earlier saves and replay remain on their original CPU policy. Deploy Hosting and Firestore rules together.

## 0.66.68 — Detailed property illustrations and fairer card expiry
- Replace all 44 property base scenes with coordinated illustrations, shared by board squares and property details. Keep original dimensions, development stages, active land uses and renovation overlays; older Buller Power retains a separate wind generation scene.
- Review all 80 cards: defer training credits until service eligibility, defer first-property/share vouchers until usable access, skip structurally inapplicable project offers and contracts that cannot mature before a known lap finish. No changes to rewards, costs or odds. See CARD_EXPIRY_AUDIT.md.
- New games use rules68 / protocol 066fb; retain older saves and replay behaviour. Client 066fb-live1, cache 066fb-r1. Deploy Hosting and Firestore rules together. Penny remains optional on Spark.

## 0.66.67 — Penny understands game decisions
- Ground natural follow-up questions in current game facts, the open property/decision and selected share quantity. Provide engine-calculated cash flow, tax, loan quotes, upgrade costs and career forecasts. Give appropriately detailed answers without preset advice.
- Accept longer questions and messages, preserve recent consented conversation, support keyboard dictation, render plain text with headings and emphasis. No background AI calls, screenshot capture, automatic moves or changes to the daily allowance.
- Same protocol 066fa, client 066fa-live5, cache 066fa-r5. Hosting only; no save, game-rule or billing changes.

## 0.66.66 — Penny chat and adjustable AI allowance
- Give the conversation the available panel space; remove permanent instructions and preset prompts. Keep a compact AI settings/status control and message composer.
- Default 50 AI requests per browser per UTC day; selectable 20/50/100; show remaining requests. Retain usage on limit changes, local fallback, consent, cooldown, Spark-only configuration and host controls. Same protocol 066fa, client 066fa-live4, cache 066fa-r4. Hosting only.

## 0.66.65 — Optional Penny AI developer test
- Add optional conversational Gemini guidance using the current player's calculated fictional game facts, recent consented messages and game rules. No automatic game actions, background AI calls, hidden auction data or other players' private balances.
- Keep original local Penny when offline, disabled, in rules-only mode, in auctions, or when the service fails. Host controls remain unchanged. Opt in per player/session; 20 requests per browser per UTC day, 5-second spacing, 18-second timeout, short answers.
- Default deployment is local-only. An eligible adult developer test requires confirmed Spark, public App Check site key, and opt-in. See PENNY_SETUP.md. No external model or live quota tests yet. Same protocol 066fa, client 066fa-live3, cache 066fa-r3. Hosting only.

## 0.66.64 — Lower optional Firebase traffic
- Avoid redundant room fetches during ordinary focus changes. After a long background period, check the room if no confirmed update arrived; disconnected and unconfirmed moves retain recovery.
- Coalesce successive optional public panels (1.5 seconds) and activity changes (2 seconds); first panels, compulsory decisions, clears and gameplay actions keep their existing paths. Cancel unsent brief visits; only retry legacy property-context hints on permission rejection.
- Pause the optional spectator listener after 30 seconds hidden, restore it on return, and save the confirmed checkpoint when hidden. Room, chat and nudge listeners continue. Add local connection counters; these are not billed operation totals.
- Same protocol 066fa, client 066fa-live2, cache 066fa-r2. No rules, game engine, save format, AI or billing changes. Hosting only; see FIREBASE_COST_PLAN.md.

## 0.66.63 — Simpler court, prison and regional corners
- New games: court cards show the reason and potential penalty; verdict totals 7–12 clear the player and 2–6 mean guilty. All prison sentences start with three release attempts. Doubles always release free; three failed rolls mean a compulsory fee. Three consecutive doubles no longer assigns a criminal offence; fee is $1,000 plus 0.5% of net worth, capped at $5,000.
- Show release attempt, reason, price and projected lost income/costs; Penny provides court-specific personal and rules-only advice and follow-up. Plain-language civil debt review. Join all four inner corners with adjacent regional colours; black playable corners, artwork, routes and asset prices unchanged.
- New protocol 066fa, client 066fa-live1, cache 066fa-r1. Older saved rooms keep original court rules. Deploy Hosting and Firestore rules together.

## 0.66.62 — Consistent property names and purchase prices
- Audit all 44 purchasable squares; see [PRICE_NAME_AUDIT.md](PRICE_NAME_AUDIT.md) for findings and initial prices. Use canonical names across the board, details, history, auctions and Penny.
- Compact k/m prices with /share on institutional investments; exact current direct issue quotes are distinct from assessed values, private discounts and auction bids.
- Presentation and advice corrections only; keep 066f9 protocol, client 066f9-live5, cache 066f9-r5, old saves and artwork. Hosting-only update.

## 0.66.61 — Life Events illustration correction
Replace the heart with a banknote and coin, representing the financial impact of everyday events. Government Events and black corners unchanged. Presentation only: protocol 066f9, client 066f9-live4, cache 066f9-r4.

## 0.66.60 — Event square illustrations
- Replace Life Events with an illustrated pair of cards featuring a home and heart; Government Events uses an official document and gold seal. Identical category art on each matching square and its details. Individual card effects and illustrations, property art, Regional Tax, routes, saves and multiplayer protocol unchanged. Client 066f9-live3, cache 066f9-r3. Hosting-only update.
- All four modern-board corners now have black backgrounds and white labels; keep the existing coloured corner icons and neutral infrastructure tiles.

## 0.66.59 — Cleaner tiles and compact illustrations
- Removed visible property-set letters and infrastructure symbols. Utilities and Transport have neutral tile backgrounds and individual service artwork; ordinary set colour bands remain unchanged.
- All property cards use the same vector artwork as the board, including Southern Gateway Hotel, with compact responsive image sizes. Corrected previously unreachable modern utility scenes and added water treatment detail. Life, Government, Opportunity and Regional Tax use small illustrated scenes.
- No board, economy, card effect, save or replay changes. Protocol 066f9, client 066f9-live2, cache 066f9-r2. Hosting-only deployment if 0.66.58 rules are already deployed.

## 0.66.58 — Infrastructure investments and clearer board
- For new games, Utilities (Taranaki Energy, Buller Fibre, Waimakariri Water, Fiordland Power) and Transport (Northport Freight, Harbour Rail, Bay Gateway, Canterbury Air) have distinctive petrol-teal and sky-blue bands and symbols. Buller Power becomes Buller Fibre with new telecom artwork; Taranaki and Fiordland use generation and hydro scenes. Stable asset IDs, values and independent share upgrades retained. Christchurch Flats and Southern Gateway Hotel remain the ordinary blue group.
- Control more than 50% of each business to qualify: two in the same category reduce ordinary operating costs 5%, three or four reduce them 10%; all four unlock 10% larger new tender budgets. Benefits are separate by category, shared through business expenses, never reduce insurance/debt/active tender costs, and adjust when control changes. Existing contract values are fixed.
- Property colours use the approved palette, full coloured name bands with calculated legible black/white text and matching A–O labels for ordinary sets. Infrastructure uses custom symbols. Four corners use ivory with dark text and existing icons. Regional borders and centre art remain unchanged.
- Swap Lower South Life/Government Events; Life Events are exactly 15 spaces apart. New geographic-infrastructure route; old saves and multiplayer rooms retain their previous board, identities and economic rules. Penny, property information, portfolio and tender opportunities explain categories.
- Protocol 066f9, client 066f9-live1, cache 066f9-r1. Deploy Hosting and Firestore rules together.

## 0.66.57 — Property sets and board colours
- Keep every property set consecutive, with Life Events, Government Events and Regional Tax separated on all four sides. Dunedin/Octagon remain first; Alpine Peaks Resort is followed by Regional Tax then Fiordland Power. Southern Harvest rejoins Southern Plains Meats and Southern Hills Station; Ōamaru/Timaru stay together. Canterbury's blue set is intact. Upper North Tax remains between Northland Gold and Hamilton rental.
- Fixed colour map keyed by group ID: Dunedin/Octagon raspberry red, Manawatū Engineering/New Plymouth rental copper orange, all other approved colours retained. Legacy Canterbury Air retains its standalone colour; the new blue trio shares one colour.
- New games use geographic-grouped route; previous saves/rooms keep their original routes. Stable IDs, values, artwork, costs, corners, regional rails and rules unchanged. Protocol 066f8, client 066f8-live1, cache 066f8-r1. Deploy Hosting and Firestore rules together.

## 0.66.56 — Geographic route and compact dashboard
- New games travel clockwise from Payday via Dunedin Apartment and Octagon Retail, then remaining Lower South properties towards Timaru and District Court, up Upper South from Canterbury to Picton, across Lower North Wellington to Taupō, and down Upper North Lakeview Retreat to Kaitaia. Stable property IDs, corners, pricing, art and colour groups stay intact. Regional Tax between Northland Gold and Hamilton Rental; four tax gaps are 16, 12, 14 and 18 spaces.
- Compact sidebar: two activity entries, a single lap/turn target and progress bar, asset/player navigation, and Stats/History/Menu footer. Portfolio summaries moved inside Properties; CPU controls in Game settings. Keep responsive More and mandatory phone action dock.
- New protocol 066f7, client 066f7-live1, cache 066f7-r1. Old layouts remain on old saves/rooms. Deploy hosting and Firestore rules together.

## 0.66.55 — Opportunity Centre and Council Office
- Rebuild the 20-card Opportunity deck: cash rewards, capped one-use discounts, permission, investment and rental offers, and two travel cards. Card artwork uses a new illustrated atlas. Investments show cost, potential returns and probabilities, workload, maturity and expiry. The startup credit covers 50% of eligible cost up to $10,000.
- The Opportunity Centre always draws a card on eligible visits; independently, 25% chance of a community prize up to $30,000 when funded. Fund cap $60,000; 25% of income tax goes to the fund until full.
- Council Office: 30% chance of an application, 60% approval; optional rates relief, permission or targeted development/renovation funding.
- For new games, replace the extra Upper South Island Life Events square with Southern Gateway Hotel ($600,000). Christchurch Flats, hotel and Canterbury Air share the blue group; airport shares do not block ordinary development. Preserve previous board and decks for older games.
- New protocol 066f6, client 066f6-live1, cache 066f6-r1. Deploy hosting and Firestore rules together.

## 0.66.54 — Everyday Government Events and card travel

- 30 Government cards (8 positive, 8 negative, 8 decisions, 6 regional); Life remains 30 and Opportunity remains 20. Six movement cards replace repeated or neutral events across the three decks. The Opportunity deck's full expansion is deferred to its own review.
- Illustrated card scenes (32 original pictures shared across related cards); specific everyday titles and explanations, real eligibility, payment and expiry terms, regional effects, targeted costs, campaign fatigue and half ordinary employment pay for mayors.
- Card travel uses the normal position, Payday, purchase, tax and visitor-charge rules, without extra dice rolls or chained event draws. Immediate court travel bypasses Payday and requires a verdict roll. Movement does not bypass a pending summons. Previous saves and 066f4/earlier rooms keep legacy rules.
- New online protocol 066f5, client 066f5-live1, cache 066f5-r1. Deploy hosting and Firestore rules together.

## 0.66.53 · Life Events, fatigue and insurance renewal
- New games have 30 Life Events: 10 positive, 10 negative, eight decisions and two neutral. Government and Opportunity remain at 20 each until reviewed. Includes temporary earnings/living-cost changes, recovery, paid extra work, fixed pay review, training credit, inheritance, optional personal cover, and a resolution confirmation.
- Four-level fatigue workload, projected risk and loss warnings, recovery, meaningful burnout, income limit for new second jobs and periodic overseas work with recovery.
- Mandatory basic property cover includes a replacement-value estimate by asset type/stage, prorated share cost, three options, renewal scheduling, limited prevention and comprehensive interruption protection. Reallocate existing basic cost where possible. Optional personal tiers cover eligible vehicle and household bills and capped illness income. No retroactive claims.
- Annual dismissible insurance review, premiums and payouts on Payday/statistics, active effects and Penny explanations. New gameplay isolated to protocol 066f4; older saves/rooms keep their prior 20-card Life Events, mechanics and sequence.
- Hosting + Firestore rules required together. Client 066f4-live1/cache 066f4-r1.

## 0.66.52 · Player dashboard navigation and menu
- Group primary actions, asset actions and secondary tools; short labels, custom line icons, card/property/opportunity counts where available, and responsive More controls.
- Tablet portrait uses a bounded board slot, compact activity panel and two rows of four controls; phones use two rows of three and preserve the mandatory turn dock.
- Organise the session menu into Settings, Help & rules, Connection & session, finish/retirement and local testing. Save & exit remains distinct; existing actions and permissions are unchanged.
- Same game protocol and save schema (066f3); client 066f3-live8, offline cache 066f3-r8. Hosting-only deployment.

## 0.66.51 · Illustrated economy board
- Replace the dark Art Deco centre with Turi's approved playful miniature New Zealand property, transport, agriculture and commercial artwork on ivory. Restore the original red board logo and burgundy live text. No geometric decoration; four regional rail colours remain unchanged.
- Remove the visible Close tooltip from the modal X, retain its accessible name, focus and safe canonical callback.
- Optimised 1254×1254 WebP artwork is precached. Prior Art Deco assets remain in the repository and hosting bundle for rollback/older cached clients. Same protocol 066f3, client 066f3-live7/cache 066f3-r7. Hosting only if current rules deployed.

## 0.66.50 · Art Deco board and modal headers
- Original black, burgundy and silver Art Deco board artwork depicts property, industry, agriculture and investment. Metallic Dice & Dollars board wordmark; main menu and installed icon retained.
- Emerald Upper North, amber Lower North, amethyst Upper South and sapphire Lower South regional rails use their actual region identities, including legacy routes. Tiles, track positions, dice and turn controls are unchanged.
- Optional dialogs have a sticky shared title/control header and custom SVG X. The X delegates to the existing Close or safe cancellation/exit action. Mandatory decisions retain their labelled actions; Penny, Chat and live view retain Minimise.
- Presentation-only release, same saves, protocol 066f3 and Firestore rules; client 066f3-live6/cache 066f3-r6. Hosting only if current rules already deployed.

## 0.66.49 · Game statistics, cards and dashboard
- Connection indicator moves into the player information card; Reconnect is a labelled text button. Text controls are grouped before the bell icon.
- Property navigation displays the selected property name. Browse-board observers can see the active player's public property name and selected tab, without draft amounts or private bids.
- Permanent My cards and Stats shortcuts work for active and watching players. Cards include the existing explanations and expiry countdown. Consuming held development cards adds a public confirmed notice and history entry.
- Game statistics track actual dice, rounds, Paydays, visitor payments, earnings, expenses, purchases, development, auctions, court outcomes and card events. Older saves/checkpoints without the ledger label partial coverage. No change to economic rules or dice. Same protocol 066f3, client 066f3-live5/cache 066f3-r5. Deploy Hosting and Firestore rules together.

## 0.66.48 · Minimise icon and dashboard reconnect
- Penny, Chat and live spectator panels now use a consistent custom-drawn horizontal minus icon instead of the word Minimise. The 44-pixel button retains its tooltip, accessible name, keyboard focus, press feedback and original action. Close and decision buttons are unchanged.
- Presentation only. Same protocol 066f3, client 066f3-live4/cache 066f3-r4. Hosting only if 0.66.45 rules already deployed.
- Restore a dedicated circular-arrow Reconnect action next to a non-clickable connection indicator. Connected, Reconnecting and Disconnected reflect known session/browser status. Connection details remain in Menu. Equal 44px controls wrap left-aligned; recovery screen offers Retry connection.
- Icon labels appear on mouse hover, keyboard focus and touch/pen press-and-hold. Releasing a held icon does not activate it; a normal tap still works.

## 0.66.47 · Dismiss individual or all opportunities
- Each optional opportunity has a maroon × on white. Dismiss all hides every opportunity currently listed; the Dismissed section allows individual restoration or Restore all. Future opportunity IDs still appear normally. The board's New opportunities count excludes dismissed items.
- Works in the active turn panel and the read-only My opportunities panel while watching. Dismissals are saved locally per room/player seat or local player seat (reset for a new local game). They never remove an investment option, change gameplay, or affect another player.
- Same protocol 066f3, client 066f3-live3/cache 066f3-r3. Hosting-only if 0.66.45 rules already deployed.

## 0.66.46 · Dismissible notifications and keyboard messaging
- Nudge reminders, incoming chat notifications and temporary confirmations have a touch-sized × close control. They still expire automatically, and dismissal is local: chat unread counts, game decisions and history remain intact. Notices mounted above a modal are explicitly excluded from public live views and cloned decision previews.
- Enter sends a message in Chat and Penny; Shift+Enter inserts a new line, and Spacebar continues to type spaces. Use the existing send button and validation; ignore held/repeated Enter, IME composition and modified keys.
- Presentation only; same protocol 066f3 and Firestore rules, client 066f3-live2/cache 066f3-r2. Hosting-only update if the 0.66.45 rules are already deployed.

## 0.66.45 · Accommodation choices, ownership markers and fairer auctions
- My opportunities now includes a free initial accommodation choice once an eligible independently owned property can accept holiday guests, including completed residential development and renovations. An affordable guest fit-out is suggested when needed. Existing unlocked rental changes remain available, and the extra links open the original Management or Development controls without changing the recorded action list.
- Accommodation compares long-term, holiday and mixed options using actual income, running costs, visitor charges, one-off costs and commitment length. Confirm is inactive if there is no change; the current arrangement and countdown stay visible. Local success is shown after saving; online success appears only on server confirmation. Penny explains the same terms and actual property figures without making the decision.
- Board ownership markers show one dot per actual owner, with a gold outline for a controlling business shareholder. Property details identify holdings, control and unsold shares. The ownership ledger itself has not changed.
- New games only: first decline remains safe; subsequent declines have a 25% auction trigger chance, subject to two affordable bidders and at most one actual auction for each property per round. A player can enter an auction triggered by their own decline once per property per game, with normal bidding in that auction; still eligible for later auctions triggered by someone else. Prior rooms retain their original auction rules. Protocol 066f3, client 066f3-live1/cache 066f3-r1. Deploy Hosting and Firestore rules together.

## 0.66.44 · Custom keyboard shortcuts
- Device-local keyboard controls for Roll dice (Spacebar), End turn (E), Penny (P), online Chat (C), My finances (F) and My properties (M). Change each single key, turn individual shortcuts off, switch all shortcuts off, or restore defaults in Settings and rules / Menu → Game settings.
- Conflicting assignments are rejected. Reserved navigation keys, modified keys, text entry, open dialogs, inactive turns and repeated presses do not trigger shortcuts. Ordinary focused-button keyboard activation remains available. Chat/Penny and read-only personal shortcuts remain available while watching from the board, subject to existing permissions.
- Roll and End turn click their existing canonical controls; no new recorded controls, game state, RNG calls or networking. Existing games and phone/touch controls unchanged. Same protocol 066f2; client 066f2-live5/cache 066f2-r5. Hosting only.

## 0.66.43 · Stable iPad board and simplified room controls
- Tablet portrait (701 CSS pixels and above) uses a fixed viewport-derived board slot; activity has its own scroll area and changing player stats, portfolio and controls sit below the board. The board no longer uses whatever vertical space happens to remain when the turn changes. Desktop wide-board and compact phone action-dock layouts remain separate. The player may scroll the tablet dashboard; intentionally opening chat/Penny can still reserve board space.
- The online white toolbar is left-aligned with even spacing in both orientations: connection status, Follow/Browse, custom SVG bell for Nudge and Chat (with unread count). No duplicate Penny button or management shortcuts. Nudge retains accessible labels, tooltips and in-flight feedback.
- Host Penny controls are at the top of Menu → Game settings. Menu → Game session contains connection details, Reconnect, Switch device, Manage players (host only) and Save & exit. Both current-player and watching menus expose the session tools; canonical Close clears navigation before host management. Connection details also has recovery actions.
- Presentation only. Protocol 066f2, existing saves and replay indices unchanged. Client 066f2-live4/cache 066f2-r4. Hosting-only release.

## 0.66.42 · Clear cards, expiry countdowns and Penny
- All 60 actual event cards have visible What it does, How to use it and How long explanations, including cash charges/rewards, optional investments, Court, elections, development discounts and independent consent. Card actions keep their original labels and order in a compact footer.
- Held cards show the remaining Paydays and board spaces in Properties and a private live countdown on the player dashboard, including while watching an online opponent. Final-lap warnings highlight a card that expires at the next Payday; a stronger warning appears when a roll of up to 12 could cross Payday. No automatic use.
- Penny answers questions about the current or held card, duration, how to use it, deck counts/shuffling and suitable affordable development options; rules-only mode excludes personal holdings.
- The three decks contain 20 cards each. Their existing independent shuffle, eligibility, held-card exclusion, expiry and effect rules are unchanged. The same explanations appear in card previews and trades. Development quotes indicate automatic card use before cash or loan confirmation.
- Protocol 066f2 and saved games unchanged; client 066f2-live3/cache 066f2-r3. Hosting-only update.

## 0.66.41 · Phone turn controls, unread chat and audible alerts
- Compact portrait and short horizontal phone screens have a fixed turn-action card independent of the board. Property name, price, purchase options and Decline remain within reach; disabled loan options stay disabled. Other turn actions use the same card. Scrollable dashboard and bounded modal height retain access on short screens.
- Public and direct chat show unread counts and a brief notification even with Chat minimised. Arrivals play a separate short alert and vibration on supported devices; initial history and your own messages do not alert. Chat remains private to its intended participants, and messages do not block game decisions.
- Raised Chime, Knock, Ping and Pulse output substantially; Bell unchanged. Existing sound and volume settings remain device-local.
- Same gameplay protocol 066f2 and existing saves. Client 066f2-live2, cache 066f2-r2. Hosting-only update if 0.66.40 rules are already deployed.

## 0.66.40 · Penny, property artwork and decision controls
- Penny gives short, specific, read-only game guidance with follow-up context, current cash, share control targets, loan affordability, career, lifestyle and fatigue forecasts. No external AI requests or automatic decisions.
- Full, rules-only or disabled mode is set by the host. Online setting changes are host-authorised and shared; private dialogue stays in memory on the device.
- Penny and table chat use a compact dock beside/under the board. Fatigue and burnout risk are visible on player summaries. Completed developments, land uses and renovations update board/property artwork; interior work is identified by labels and markers.
- Unaffordable individual loans are disabled; new games skip landings only when there is no cash, loan, joint purchase or auction option. Auction actions are aligned, differently coloured and shorter; buttons respond on press. Nudge immediately re-enables after sending.
- New protocol 066f2, cache 066f2-r1, client 066f2-live1. Deploy Hosting and Firestore rules together. Earlier games retain their replay rules.

## 0.66.39 · Mid-game player takeovers
- Local games: switch any active player between human and computer control from Manage players before rolling. At least one human must remain.
- New online games: the host can offer an unused computer seat to a new human using a five-minute request code. The incoming player reviews the financial position and accepts; the host confirms. The seat's finances, career, position and progress are preserved.
- The host can temporarily let a computer play another human's seat and restore that same player later. The host remains human.
- New gameplay protocol 066f1, client 066f1-live1, cache 066f1-r1. Existing online games remain resumable without takeover support. Deploy Hosting and Firestore rules together.

## 0.66.38 · Player chat, personal assistant and alert sounds
- Added a private, typed game assistant using the existing game guide, personal holdings, cash, debt and expected Payday. No external AI or Firebase requests for questions.
- Added online table chat for Everyone and one-to-one conversations, with room and seat access checks.
- Minimise on a live decision returns to the board; Follow player restores the live view.
- Five device-local alert sounds: Bell (default), Chime, Knock, Ping and Pulse, using the existing alert toggle, vibration, volume and Test sound.
- Gameplay protocol 066f0 unchanged; client 066f0-live3, cache 066f0-r3. Deploy Hosting and Firestore rules together.

## 0.66.37 · Responsive career card spacing
- Restored 12–20 CSS px of padding on all sides of career sections, with consistent card spacing and dark readable text.
- Player setup can grow to 1040 CSS px on wider screens. Compact outer spacing on phones preserves reading width; career tables adapt to actual container width.
- No gameplay or save changes. Protocol 066f0, client 066f0-live2, cache 066f0-r2.

## 0.66.36 · Clear career choices
- Grouped career information by salary, actual cash left, promotions, lost pay and business options in local setup, online help and in-game career selection.
- All 60 promotions show requirements, training cost, duration, estimated salary and the increase in pay and cash left.
- All 20 careers have three comparable focuses with trade-offs in new games; prior saves and rooms retain their original calculations.
- Protocol 066f0, client 066f0-live1, cache 066f0-r1. Deploy Hosting and Firestore rules together.

## 0.66.35 · First landing, then shareholder top-ups
- A player's first direct share purchase requires an eligible landing. Existing shareholders can buy more before rolling on their own turn.
- Available opportunities and property controls offer top-ups only to players who currently own shares in that business. Cash and eligible loan purchases follow the same rule.
- Selling the entire stake removes top-up access until another landing or auction win. Auctions, prices, income, bundle sizes and doubles rules remain unchanged.
- Protocol 066ef, client 066ef-live1, cache 066ef-r1. Deploy Hosting and Firestore rules together.

## 0.66.34 · Land on a business to buy shares
- New local and online games offer direct share purchases only on a fresh eligible landing, including businesses already partly owned by any player.
- Remove general share purchases from Available opportunities; property browsing cannot buy shares outside a landing. Cash and loan purchases use the same rule.
- Retain auctions after a landing, share sales, ownership, prices, bundle sizes and doubles rules. Older rooms and saved games keep their original rules to protect replay.
- Protocol 066ee, client 066ee-live1, cache 066ee-r1. Deploy Hosting and Firestore rules together.

## 0.66.33 · Full career paths and property/business help
- Show all three promotions for each of 20 careers: role, service requirement, training fee and duration, earliest completion, estimated salary and job income after costs. Show total training fees, current progression and the career business startup option.
- Explain every purchasable property type and the difference between whole-property ownership, shares, a separate career business and contracts. Help appears in overview, read-only inspection, share/loan and auction screens.
- Compare the actual good year, loss year, risk, wages and average result for 0 to 8 career-business staff; preview the next hire before spending. Explain contract employee costs separately.
- Presentation only; unchanged financial mechanics, replay protocol 066ed and checkpoint schema. Client 066ed-live6, cache 066ed-r6.

## 0.66.32 · Readable, responsive pop-ups
- Increase modal width as screen space allows; the online career comparison can use up to 1040 CSS pixels. Narrow comparisons become labelled cards with no fixed table minimum width.
- Use dark, full-size helper text in pop-ups/local setup. Explain starting pay, money left at Payday, lost-pay chance and amount, and training start, fee and duration in plain language.
- Presentation only: keep game mechanics, saved games, protocol 066ed and checkpoint schema. Client 066ed-live5, cache 066ed-r5.

## 0.66.31 · Styled prompts, career help and clearer Payday
- Replaced browser-generated confirmation and alert boxes in the live app with game-styled dialogs. Cancel, Escape and confirmation preserve the intended action. Native selects remain hidden and use custom controls; OS sharing and keyboard are intentionally unchanged.
- Setup helpers cover player identity, appearance, computer seats, rules, room codes and VPN compatibility. All 20 careers can be compared using actual starting salary, ceiling, risk and first promotion cost/service. Career selection also shows estimated cash after employment deductions.
- Career training explains the projected salary increase, completed promotions are highlighted on Payday, and business options explain startup cost, profitable/loss years and expected result.
- Payday groups income, expenses/repayments, net change and resulting cash; preserves repair and property-cost details. Existing receipts combine career bonus and business result, so the line remains combined.
- Presentation only; protocol 066ed and checkpoint schema unchanged. Client 066ed-live4, cache 066ed-r4.

## 0.66.30 · Lower multiplayer read usage and connection compatibility
- Resume from the latest verified local recovery point; fetch only missing actions. Checkpoints are device/seat/room scoped, bounded to three games and saved only at confirmed, complete command boundaries. A first visit still loads history.
- Avoid duplicate focus/wake checks, let the live room listener handle manual reconnect before the fallback read, skip duplicate activity and panel updates, and stop the live-panel subscription while browsing independently.
- Add VPN compatibility in the online entry screen and Connected diagnostics. Off by default (SDK automatic network detection); On forces long polling after reload. No change to game mechanics, protocol, saves or rules.
- Connected diagnostics show local recovery revision and approximate connection activity since page load. Firebase Usage remains the billing source. Client 066ed-live3, cache 066ed-r3.

## 0.66.29 · Device switching and quiet reconnects
- Resume online game → Switch from another device displays a temporary 10-character code. On the current device, Switch device approves that code. No sign-up, new character, or new room needed. The previous device loses control through Firestore rules.
- The same player ID, turn, profile and move history remain in place. Codes expire after five minutes and are single-use. Switch between auctions and pending approvals; local saves are unchanged.
- Recovery uses a loading screen rather than showing old rolls or decisions. Manual reconnect refreshes and resubscribes without unnecessarily rebuilding an already loaded game. Transient room listener errors retry with backoff; focus, visibility and online events check for missed updates. No idle polling.
- Protocol 066ed remains unchanged; client 066ed-live2, cache 066ed-r2. Deploy Hosting and Firestore rules together.

## 0.66.28 · Property browsing and Court location
- Switch between owned properties in the existing property window using Previous, Next or Choose property. The selected tab stays open on your turn; read-only online inspection also supports switching. Browsing cannot purchase, renovate or develop anything.
- New games swap District Court (now bottom left) and Council Office (now top right). The longer route back to Payday removes the short Court-to-Payday shortcut. Summons and animations follow the actual position of Court; property and corner IDs are unchanged.
- Protocol 066ed, client 066ed-live1, cache 066ed-r1. Existing saves and rooms retain their original routes and rules. Deploy Hosting and Firestore rules together.

## 0.66.27 · Accessible business shares
- New games offer unpurchased shares when landing on partly owned businesses, or before rolling through the property and My opportunities screens. Existing share owners remain intact.
- Fixed games use 5% bundles for up to 10 laps, 2% for up to 20 laps, and 1% for longer games; fixed turns estimate eight turns per lap. Other modes keep 1%. Price and base return per bundle are unchanged; total business value, majority thresholds, expansion costs, repair and insurance apportionment, and contract size follow the bundle size.
- Auctions can offer multiple remaining bundles (up to 10% ownership); select the largest lot affordable at a 75% reserve by two eligible bidders, otherwise use a single bundle. Existing minimum and open/blind bidding mechanisms remain. Winning adds to holdings, never replaces them.
- New room protocol 066ec, client 066ec-live1, cache 066ec-r1. Earlier games retain their original gameplay rules. Deploy Hosting and Firestore rules together.

## 0.66.26 · Named nudges
Centred reminders now name the player who nudged you before explaining the pending action.

## 0.66.25 · Bell alerts
Turn, decision and nudge alerts ring twice alongside longer vibration pulses. Added Bell volume and Test sound.

## 0.66.24 · Multiplayer and alerts
Added device alerts for turns, bids, approvals and nudges. Removed lobby and game polling, skipped redundant live updates, added recovery backoff and reused confirmed history on same-page reconnect.

## 0.66.23
- Remove Quick setup presets. Choose one winning condition with explanatory radio cards, a mode-specific length, live winning summary, separate career earnings and collapsible doubles rules. Hide native controls underneath custom selectors to prevent double pickers.
- New fixed-lap games warn on the last lap, stop exactly at the final Payday even on doubles, settle that Payday and record final net worth. Fixed-turn games record it at the end of the target turn. Finished humans and computers watch, are skipped in play, and cannot take new actions, bids or voluntary multi-player decisions. The highest recorded score wins once remaining players finish; tied scores share victory.
- Existing ownership and contractual payments remain in the simulated economy; later cash or value changes do not affect recorded scores. Finish together remains available before the first score is recorded, not afterward.
- New room build 066eb, client 066eb-live1, cache 066eb-r1. Earlier online rooms and local saves keep original finish mechanics. Deploy Hosting and Firestore rules together.

## 0.66.22
- Invite friends sends a ready-to-share message with the browser link and visible room code. Without device sharing, copy the complete invitation; the separate Copy invite link and Copy code controls remain.
- First-time invite recipients see a clear Join Dice & Dollars form with the code filled in, name and existing character choices. No installation or sign-up required; home-screen installation stays optional.
- No gameplay, room protocol, security rules, save keys or manifest changes. Keep build 066ea; client 066ea-live2 and cache 066ea-r2.

## 0.66.21
- Host lobby: Invite friends uses the device share sheet when available; Copy invite link and Copy code remain available. Links open the join form with the room already selected; pasted invite links also work. No QR code.
- Remember the last confirmed player profile and six recent rooms on the current browser. Rejoin last game and recent game buttons reconnect using the existing anonymous identity. If a preferred colour is occupied, choose an unused colour in the join transaction.
- New rooms require host approval for guests before starting. Guests may mark ready while awaiting approval. Removing a guest also removes approval; older rooms retain their previous lobby rules.
- Room build 066ea, client 066ea-live1, cache 066ea-r1. Game economy and deterministic replay are unchanged from 066e9. Deploy Hosting and Firestore rules together.

## 0.66.20
- Rebalance accidental repairs: 5% minor (1% of full value, $3k cap), 2.5% moderate (3%, $10k cap), 0.5% major (5%, $20k cap); 92% no incident. $25k maximum annual out-of-pocket repair cost per player. Shared properties use one deterministic incident per financial year; owners pay their share.
- Insurance premium 0.1% of full property value, capped at $600; excess 0.5%, capped at $1k. Shareholders pay their portion.
- Repair report at the top of Payday shows the property, reason, charge, insurance, cap relief and actual deduction. Older rooms show recoverable historic charge lines. Repairs remain a payment to simulated services outside the player economy, not council revenue.
- New online room build 066e9 and client 066e9-live1, cache 066e9-r1. Existing online rooms retain original repair economics; future Paydays in resumed local saves use the new limits without changing settled history.

## 0.66.19
- Use the same display name for all 26 renamed businesses on board tiles, property details, purchase/share/loan screens, auctions, developments, finances, property inspections, CPU/public cards and activity history. Include location and business descriptions in financing and property views.
- Retain canonical board names in saved game state, historical logs, asset type checks and artwork selection. Convert old text at display time only. No gameplay or protocol change; client 066e8-live3, cache 066e8-r4.

## 0.66.18
- Wide desktop/laptop screens now use the full measured board column width and height rather than forcing a square. Keep the existing square board on narrow and touch-first displays. Slightly larger, more readable tile labels and a compact dashboard width on wide screens. Presentation only; no movement or save/protocol changes. Cache 066e8-r3.

## 0.66.17
- Move Scoreboard to the first gameplay control, with its own read-only dialog; available before and during CPU turns (rankings still hidden in auctions).
- CPU viewing works independently of room economic rules and the human Follow player toggle. Purchase previews use the same game action buttons, made read-only; actual cash outcomes are shown and local CPU waits for the result before advancing.
- Presentation-only update. Keep build 066e8, bump client revision to 066e8-live2 and cache to 066e8-r2.

## 0.66.16
- Incoming online nudges display in the centre for eight seconds. The sender's confirmation and existing cooldown remain.
- Watch CPU Moves now displays centred read-only property details, actual event cards, public auction and improvement options, selected outcomes and cash changes. Viewing and pace stay device-local; sealed bids remain private.
- Added a live scoreboard ranked by net worth after debt, with shared ranks for ties. Existing win conditions remain.
- New games direct 60% of the infrastructure share of each player's national tax to their property regions by owned value (including shares). The rest rotates between regions; maintenance and underinvestment penalties remain.
- Clarified shared ownership and available shares. Version 0.66.16, room build 066e8 and cache 066e8-r1; older games retain their tax rules.

## 0.66.15
- Opening dice, tie rerolls and persistent order for new games; randomised CPU profiles with distinct colours and careers. New online setup is persisted at lobby start.
- Route adjacency and all dice lengths tested across historical and current routes; court verdict animation corrected. No reproduction of the reported live teleport was captured.
- CPU activity displays read-only public decisions and cash outcomes at slower speeds; sealed bids remain private. Existing CPU strategy does not borrow.
- Added interior regional scenery, fictional commercial business labels and descriptions, removed connection toolbar help toggle.
- Regional projects cost $50k/$100k/$150k/$250k/$500k; backlog takes priority, local rates stay local, national infrastructure grants go to one region per payment via deterministic activity/need weighting.
- New protocol 066e7 and cache 066e7-r1; retain earlier room replay and save key. Guide, rules, settings and tests updated.

## 0.66.14 · Board route and update refresh

Board cells and regional labels now follow the active room route, including legacy rooms. Added regional vector scenery and collapsed device-local CPU controls behind CPU settings. Updated the guide. Cache revision 066e6-r3; room protocol unchanged. Added perimeter adjacency regression checks. Full Node suite, physical gameplay and Firebase deployment remain to be verified.

## 0.66.12 · CPU speed

Added Slow, Normal, Fast and Hyper to Settings and Game activity. Fast keeps the previous normal CPU pace. The choice is saved per device and applies during a roll. Updated the guide and active settings. Human movement and online room rules are unchanged.

## 0.66.11 · Regional layout and multiplayer controls

Kept the four corners fixed. Upper North is at the top, Lower North on the right, Lower South at the bottom and Upper South on the left. Updated the guide and rules. All local games and new 066e6 rooms use the new path. Old online games retain their historical landing order.

Added hover descriptions and a touch help button to the activity panel and spectator window. Nudges distinguish rolling, responding and ending a turn. The sender receives confirmation.

## 0.66.10 · Board layout

Added Watch CPU moves to settings and the in-game activity panel. It defaults to on and remembers each device’s choice. Turning it off skips the rest of the current animation.

Restored the four original corner positions. Regional labels now have dedicated inner tracks. Updated Getting started and Game rules. New games use the regional route. Existing games retain their original movement order and settings.

## 0.66.9 · Computer players

- Choose up to four computer seats when hosting online. At least two people must join and press ready. Local games can have one person and up to five computers.
- CPU turns, auctions, upgrades, event responses and court decisions run automatically. The activity panel can expand recent CPU moves.
- Updated Getting started, Game rules and active Game settings. The room count is fixed at creation. New rooms use 066e4, and existing 066e3 rooms keep their human seats.
- Deploy Firestore rules and Hosting together. Simulated replay and save tests passed. Live Firebase and device tests remain outstanding.

## 066e3 — financial and multiplayer update

- Fixed turns/laps, optional auto-end, regional income-tax funding and announcements, player finance inspection, expense breakdown, spectator decisions and nudges.
- New multiplayer rooms use 066e3; older room histories are retained but must use their original client. Deploy Firestore rules with hosting. Browser and multiplayer regression tests remain required.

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

## Retirement and career opportunities · 17 December 2026
- Menu → Retire from game permanently leaves the game after confirmation. The last player wins. Joint owners decide on buyout or sale.
- Careers starting at $70,000 or less can take a second job immediately. Others wait one Payday. Pay rates and commitments are unchanged.
- Find the business checklist under Finances → Career. Opportunities lists eligible actions only.

## Shared Dice & Dollars icon · 17 December 2026
- Replaced the figure-eight coin with a gold coin carrying a drawn dollar sign. The menu, board and favicon now use the same SVG. Apple and Android icons are exports from that file.
- Updated offline cache to 066e1-r4. The hosting script validates and copies PNGs. No gameplay, guide, room or save changes.

## Full game colour update · 17 December 2026
- Extended red, ivory and silver styling to gameplay, setup, dialogs, the guide and multiplayer. Reused the menu logo on the board. Retained property sets, player colours and status indicators.
- Updated the shell cache to 066e1-r3. Reviewed the guide and settings. No rule or save format changes.

## Home menu and brand refresh · 17 December 2026
- Fixed the predeploy check to use internal identifiers independently of the menu label. Tested 066e1-r2 packaging and rejection of mixed client versions. No gameplay or guide changes.
- Reordered local, online and guide/settings actions without changing their existing IDs or online session functions.
- Added a red, silver and ivory 3D-style game logo, matching PWA / Apple home-screen icons and a responsive menu.
- Simplified only the displayed version label to Version 0.66 (preview); retained internal 066e1 room, save and module identities. Updated shell cache to 066e1-r2.
- Changes limited to presentation and hosting icon generation; deployment and physical device tests outstanding.

# Changelog
## 0.66.0-econ.1 · 17 December 2026 · integrated into firebase-multiplayer

- Added bulk share sales, secured initial and follow-on purchases, majority-funded expansion, renovations and majority-controlled insurance. Kept starting cash, roll rules and early repayment.
- Repriced later shares to prevent immediate resale gains after expansion. End operator rights on loss of control. Include tender cash flow and professional costs in forecasts.
- Updated How to play, Game rules and Game settings. Replaced the stale ten-share limit and added financing, control and tender examples.
- Separated protocol 066e1, recovery storage, local saves, cache and blind bid secrets. Kept older build identifiers in the proposed Firestore rules. No deployment.
- Added tests/economy.cjs for transactions, project costs, annual cash flow, tender viability and compatibility.

## 2026-12-13 — planning baseline
- Repository created by owner.
- Recorded design baseline and handoff status.
- No application code or deployment yet.

## 0.1 local alpha
- Added board data, responsive board UI, turn engine, cash purchases, basic income, placeholder events and single browser save.
- Deferred Firebase until local testing.

## 0.2
- Configurable doubles purchases, direct reroll, animated dice and tokens, group colours, compact gameplay header.

## v0.63.2 · 2f917ee

- Aligned mortgage valuation and recovery with minor improvements. This is the live local build.

## 13 December 2026 · v0.64.0-beta.1 · a7858ce

- Introduced anonymous rooms, transactional replay, device-specific approvals, private bid commitments and same-browser recovery.
- Added emulator tests, economic simulations and a separate private test deployment.

## 13 December 2026 · v0.64.0-beta.2 · 10683ee

- Added mandatory criminal court outcomes, recovery and clear separation from civil debt proceedings.
- Redesigned landscape play around a full-height square board. Added independent player inspection, visible turn changes, reduced-motion support and a gentle End turn reminder.
- Moved multiplayer status and diagnostics to the dashboard. Added temporary activity categories and silent saving with a confirmation pill.
- Clarified lobby readiness, leaving and resuming. Added optional dialog dismissal and retained mandatory decisions.
- Unified career business eligibility, excluded secured sites, added requirement checks and focused opportunity actions. No economic repricing.
- Isolated the new replay protocol on a separate site. Added dual-version rules and targeted regression tests. See [DEVELOPMENT_HANDOVER.md](DEVELOPMENT_HANDOVER.md) for release gates.

## 13 December 2026 — Career guidance follow-up (4564db7)

Added explanatory text in index.html careerChoices: investor income/living-cost comparison, remaining Payday commitments, overseas contract terms and specific eligibility restrictions. No economic rules, action buttons or replay control order intentionally changed. Source inspection only; browser and replay regression not executed. Confirmation before committing remains outstanding because an extra action could affect replay compatibility. Not deployed; beta.2 site and main remain unchanged. Bump shell cache before deploying.

## 13 December 2026 — Court explanation follow-up (a83ced2)

Clarified criminal summons fine formula and itemised existing civil debt, missed repayments and reduced plan payments in index.html. No penalty formula or action controls changed. Reported $300k amount not reproduced; actual event and player balance unknown. Source inspection only; browser/replay tests and deployment outstanding. Main unchanged.

## 13 December 2026 — Debt warnings (4f1f3b8)

Payday now displays progressive missed repayment warnings with loan balances and scheduled payments. Bankruptcy confirmation explains permanent elimination and repayment plan alternative. No new action controls or financial calculations. Browser/replay verification and deployment outstanding. Original separate court verdict roll remains unimplemented; recover exact agreed escalation rules before changing replay protocol. Main unchanged.

## 13 December 2026 — Beta.3 implementation

Separate court verdict roll on arrival, first failure counts toward three attempts, existing compulsory release fee and custody economics retained. Investor confirmation added. Protocol 064b3 isolated from 064b1/064b2; combined rules retain earlier builds. Cache and module versions bumped. Source edits committed; no browser regression or live deployment performed. Existing beta origins must remain available. Publish combined rules and deploy separate beta.3 origin before physical testing. Main unchanged.

## 13 December 2026 — v0.64.0-beta.3 deployed privately

- [Play beta.3](https://dice-dollars-nz-beta3.zippycarol1024.chatgpt.site) from firebase-multiplayer commit 44c878b. Main remains v0.63.2. Keep earlier beta sites and rooms intact. v0.64.0 awaits Turi's approval.
- Required a separate verdict roll at Court, corrected movement and release feedback, added civil assistance and bankruptcy safeguards, and clarified investor, return-to-work and overseas options.
- Updated optional dialog dismissal, waiting-player development inspection, game exit and status messages. Retained silent saving, same-browser recovery and the left dashboard in landscape. Isolated 064b3 replay and 064b3-r3 shell cache.
- Passed Chromium and Firestore emulator checks for court, debt, careers, layouts, delayed writes, multiplayer recovery, legacy compatibility, permissions and concurrent writes. Offline local start and touch dismissal passed. No economic simulation rerun.
- Owner action remains to publish the combined firestore.rules if absent. No live Firebase admin access or live multiplayer verification. See [handover](DEVELOPMENT_HANDOVER.md) for activation instructions.

## 14 December 2026 · v0.65.0-rc.1 · multiplayer protocol 064b5

- Rebalanced all 20 career salary ranges, three training milestones, realistic professional expenses, variable bonuses and career specialisations. Rookie sports stars no longer lose salary automatically; cleaner/retail and other lower-paid careers advance sooner and cheaper. Career costs and income are included in Payday calculations.
- Changed tenders to scored bids against repeatable competitors, variable staff capacities, bid histories and five-to-ten-year contracts. Tenders supplement existing property income.
- Added large-enterprise values for 16 sites and fractional equity units purchasable by multiple players. Investor returns, tax and net worth are proportional to purchased units. Minority investors cannot control whole-site development.
- Added different upgrades for individual apartments, apartment blocks, offices, factories and sheep farms; construction progress and value/income benefits on completion; property preview before purchase.
- Added named online character artwork, compact current activity, online saved-game name/year/date, Save and Exit, voluntary finish requiring all active players to agree, financial standings and history.
- Separated the 064b5 replay protocol from older 064b1-064b4 rooms; retained earlier Firestore build support. Created version-checked Firebase Hosting predeploy that copies the current source files automatically.
- Source syntax checked. Executed structural regression checks for all 20 careers, fractional equity, deterministic tenders and unanimous finish through V8; individual game-engine equity/contract/voting checks passed. Browser-based multiplayer sessions and large economic simulations not yet performed. **Not deployed.**

## Guidebook update (v0.65.0-rc.4)
- Added searchable in-game guide, read-only active rules and settings, property types and share investment explanations. Guide maintenance required for future releases. Browser verification pending.

- Consolidated turn and connection indicators into one activity panel; updated multiplayer guide chapter. Visual testing pending.
