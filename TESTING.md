## 0.66.15 verification
Baseline: six Node suites passed before modification. New checks: board adjacency for all routes, every position and dice total 2–12, opening ties and deterministic setup, random profiles and distinct colours/careers, regional thresholds, backlog and national/local separation, mixed replay including new and legacy room builds, reconnect by reconstruction, release packaging and version checks. Run node --test tests/*.test.mjs tests/release-065.test.cjs and node scripts/prepare-hosting.mjs. Result: 7 suites passed, 0 failed; hosting preparation passed; syntax checks passed for online.js, firebase-online.js and sw.js. Browser smoke was attempted but Chromium executable was missing. Physical iPad, live Firebase, exact teleport reproduction, CPU display readability and economic balance in typical game lengths remain outstanding. Do not claim these have passed.

# Testing
No tests run yet. Before release: deterministic dice/turn tests, payday crossing, doubles/court, loan amortisation/default, auction privacy and affordability, construction timing, trade atomicity, partnership bankruptcy and creditor priority, tender obligations, council accounting, save/reconnect, access controls and concurrent actions. Simulate economy across player counts and modes; test on two phones. Record actual results and known issues here.

0.1: source committed, runtime not verified. Check board layout, two-player turns, doubles, purchase, payday, resume on Safari first. Known limitations in PROJECT_STATUS.md.

Owner screenshots confirm 0.1 board loads, 5+2 movement to Takapuna, unaffordable purchase disabled, player switch, doubles and $500 placeholder levy. 0.2 not yet tested: doubles on/off, direct reroll, third doubles, animation toggle, save migration.
