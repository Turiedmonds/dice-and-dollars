## 0.66.19 verification
Results: 8 suites passed, 0 failed; hosting preparation and JavaScript syntax checks passed. Expanded the mixed-replay DOM harness to open all 60 spaces and verify the visible title. For the 26 renamed businesses, checks cover buying outright or acquiring shares, purchase loan, open and blind auctions, activity history and independent property inspection. Canonical board schema, business name table and stored Payday expense naming are unchanged from 0.66.18. Test historical name rendering without rewriting state or existing business descriptions. Browser/device visual validation remains outstanding.

## 0.66.18 verification
Added a regression exercising the actual fitBoard handler for a 1300×900 board column (wide), resize to 960×540, tablet mode (square) and phone mode (square). Verified the responsive media condition and CSS variable wiring. All 8 test suites passed, 0 failed; hosting preparation passed. Browser screenshot and actual iPad/laptop review remain unverified because the local Chromium browser executable is absent.

## 0.66.17 verification
Results: 8 test suites passed, zero failed; hosting preparation and JavaScript syntax checks passed. Added direct regression checks for CPU purchase preview and read-only controls, Watch CPU Moves off, outcome completion, scoreboard opening and unchanged state for builds 066e6, 066e7 and 066e8. Mixed replay also verifies state equivalence and silent historical restore. Actual browser visual testing is still unavailable (Chromium executable is absent); physical device and live Firebase testing remain outstanding.

## 0.66.16 verification
Run `node --test tests/*.test.mjs tests/release-065.test.cjs` and `node scripts/prepare-hosting.mjs`. Result: 8 test suites passed, 0 failed; hosting preparation and JavaScript syntax checks passed. New tests cover weighted regional funding including fractional ownership, exact rounding, no holdings, rotation, old economics, underinvestment and scoreboard ties; mixed replay runs 066e8 and 066e7 plus older builds, with live CPU viewers and history reconstruction. The separate legacy economy harness fails at the old “Accept loan and buy” UI label on both the unchanged 0.66.15 baseline and the new source; its initial asset, renovation, tender and loan-amortisation checks pass. Browser visuals, actual Firebase deployment, and testing on iPad/Windows remain unverified.

## 0.66.15 verification
Baseline: six Node suites passed before modification. New checks: board adjacency for all routes, every position and dice total 2–12, opening ties and deterministic setup, random profiles and distinct colours/careers, regional thresholds, backlog and national/local separation, mixed replay including new and legacy room builds, reconnect by reconstruction, release packaging and version checks. Run node --test tests/*.test.mjs tests/release-065.test.cjs and node scripts/prepare-hosting.mjs. Result: 7 suites passed, 0 failed; hosting preparation passed; syntax checks passed for online.js, firebase-online.js and sw.js. Browser smoke was attempted but Chromium executable was missing. Physical iPad, live Firebase, exact teleport reproduction, CPU display readability and economic balance in typical game lengths remain outstanding. Do not claim these have passed.

# Testing
No tests run yet. Before release: deterministic dice/turn tests, payday crossing, doubles/court, loan amortisation/default, auction privacy and affordability, construction timing, trade atomicity, partnership bankruptcy and creditor priority, tender obligations, council accounting, save/reconnect, access controls and concurrent actions. Simulate economy across player counts and modes; test on two phones. Record actual results and known issues here.

0.1: source committed, runtime not verified. Check board layout, two-player turns, doubles, purchase, payday, resume on Safari first. Known limitations in PROJECT_STATUS.md.

Owner screenshots confirm 0.1 board loads, 5+2 movement to Takapuna, unaffordable purchase disabled, player switch, doubles and $500 placeholder levy. 0.2 not yet tested: doubles on/off, direct reroll, third doubles, animation toggle, save migration.
