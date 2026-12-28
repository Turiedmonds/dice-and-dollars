# 0.66.62 — Property name and purchase price audit

Scope: all 44 assets in a new 066f9 game; prior room and save definitions stay intact. No purchase amounts, property valuations, artwork, routes, rule flags or ownership mechanics changed.

## Findings and corrections

- Christchurch Flats was a board-only alias for Christchurch apartments. Use the existing canonical name Christchurch apartments everywhere; Penny and historic display accept the old alias. Removed the separate board-only name mapping. The original spelling/case is retained to avoid changing deterministic stored actions.
- The colour-set list showed internal generic asset names rather than the display names. Use the canonical ID-based names listed below. Other names are intended presentation aliases, not extra properties; raw asset names remain for artwork, rules and historical replay. History and live mirrored text resolve legacy names at presentation time. Buller Power remains correct for old rooms; Buller Fibre is correct for rules58 rooms.
- Every institutional investment (16 squares) used a static opening price without /share. On first purchase the rule charges the base price; subsequent direct issues use the greater of base price and the assessed bundle value. All 16 now share the engine quote, even after upgrades or regional changes. The percentage represented by one share still depends on game length (1%, 2% or 5%); the board tooltip gives the exact price and percentage.
- The other 28 squares use the fixed listed whole-property purchase cost, even if assessed market value changes. Owned full properties and sold-out businesses show a reference price, not an offer to sell. Use the existing valuation separately on the detail panel.
- Owner and spectator property details previously presented starting cost beside assessed value without clarifying which is payable. They now identify listed direct purchase cost, availability, and separate business/asset valuation; eligible card/council discounts are shown only for the viewing player, not on the shared board.
- Local and online blind auctions now label the actual recorded lot price and, for modern share auctions, the per-share unit price; reserve, bid and sale proceeds remain distinct. Legacy lot rules are retained. No change to auction trigger or bid amount.
- Penny previously used raw price or assessed-share price in several affordability, control and future purchase projections. It now uses the direct issue quote and eligible purchase discount. Financed share income projections use the actual count rather than dividing discounted cost by list price. Old alias questions resolve to the canonical asset.
- The former board rounded all prices to whole thousands (including multi-million properties). Use compact k/m with up to one decimal for k and two for m; preserve an exact dollar price in the tile title and accessible label. The modal gives exact dollar amounts.

## Complete list — initial listed prices

Current quotes can differ for later share purchases; this is the initial price list, not a valuation table.

| ID | Canonical name | Internal/legacy name if different | Opening price | Unit |
|---:|---|---|---:|---|
| 1 | Kaitaia section | — | $100,000 | Whole property |
| 2 | Whangārei section | — | $140,000 | Whole property |
| 5 | Northport Freight | Whangārei port | $150,000 | Share |
| 6 | Harbour Rail | Auckland rail station | $100,000 | Share |
| 7 | Bay Gateway | Tauranga port | $500,000 | Share |
| 9 | Takapuna apartment | — | $450,000 | Whole property |
| 10 | Harbour House | Auckland offices | $40,000 | Share |
| 11 | Hamilton rental | — | $350,000 | Whole property |
| 12 | Northland Gold | Kerikeri orchard | $1,500,000 | Whole property |
| 13 | Waikato Pastures | Waikato dairy farm | $30,000 | Share |
| 14 | Lakeview Retreat | Rotorua holiday home | $450,000 | Whole property |
| 16 | Taupō section | — | $130,000 | Whole property |
| 17 | Taupō rental | — | $320,000 | Whole property |
| 19 | Napier section | — | $150,000 | Whole property |
| 20 | Hastings rental | — | $300,000 | Whole property |
| 21 | Heretaunga Orchards | Hawke’s Bay orchard | $1,800,000 | Whole property |
| 22 | Taranaki Energy | Taranaki energy site | $100,000 | Share |
| 24 | New Plymouth rental | — | $350,000 | Whole property |
| 26 | Manawatū Engineering | Palmerston North factory | $50,000 | Share |
| 27 | Levin rental | — | $250,000 | Whole property |
| 28 | Capital Workspaces | Wellington offices | $40,000 | Share |
| 29 | Wellington apartment | — | $450,000 | Whole property |
| 31 | Picton section | — | $150,000 | Whole property |
| 32 | Nelson section | — | $180,000 | Whole property |
| 34 | Wairau Estate | Marlborough vineyard | $2,000,000 | Whole property |
| 35 | Coastline Timber | West Coast forestry | $30,000 | Share |
| 36 | West Coast Mechanical | Greymouth workshop | $400,000 | Whole property |
| 37 | Tasman Retreat | Nelson holiday home | $450,000 | Whole property |
| 39 | Buller Fibre | Westport energy site / Buller Power (old games) | $80,000 | Share |
| 40 | Waimakariri Water | Rangiora water facility | $50,000 | Share |
| 42 | Christchurch apartments | Christchurch apartments (board: Christchurch Flats) | $1,500,000 | Whole property |
| 43 | Southern Gateway Hotel | — | $600,000 | Whole property |
| 44 | Canterbury Air | Christchurch airport | $300,000 | Share |
| 46 | Timaru section | — | $120,000 | Whole property |
| 47 | Ōamaru rental | — | $250,000 | Whole property |
| 49 | Southern Hills Station | Otago sheep farm | $25,000 | Share |
| 50 | Southern Harvest | Timaru processing plant | $40,000 | Share |
| 51 | Southern Plains Meats | Southland meatworks | $60,000 | Share |
| 52 | Fiordland Power | Manapōuri energy site | $350,000 | Share |
| 54 | Alpine Peaks Resort | Queenstown resort | $900,000 | Whole property |
| 55 | Central Grounds Café | Cromwell café | $400,000 | Whole property |
| 56 | Clutha Lodge | Cromwell holiday lodge | $400,000 | Whole property |
| 57 | Dunedin apartment | — | $300,000 | Whole property |
| 58 | Octagon Retail | Dunedin retail | $500,000 | Whole property |
