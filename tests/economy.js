// Test harness only. Reuse the game's handlers, skipping layout and persistence.
let net = null,
  seed = 12345;
function randomDraw() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function handoff() {}
render = () => {};
save = () => {};
const check = (ok, msg) => {
  if (!ok) throw Error(msg);
};
const d = $("detail");
function choose(label, last = false) {
  const bs = [...d.querySelectorAll("button")].filter(
    (b) => !b.disabled && b.textContent === label,
  );
  if (!bs.length) return false;
  bs.at(last ? -1 : 0).click();
  return true;
}
function fresh(n = 2) {
  s = initial(
    Array.from({ length: n }, (_, i) => "Player " + i),
    { careerMode: true, winMode: "rounds", winRounds: 40 },
  );
  s.players.forEach((p, i) => (p.career = i));
  return current(s);
}
function property(p, id) {
  p.assets.push(id);
  s.owners[id] = s.players.indexOf(p);
}
function metrics(a) {
  return [
    assetValue(s, a),
    assetIncome(s, a),
    assetCost(s, a),
    standardVisitorCharge(s, a),
    loanQuote(current(s), a, "mortgage").amount,
    Math.floor(assetValue(s, a) * 0.8),
  ];
}
function audit() {
  const rows = [
    [
      "Asset",
      "Stage before",
      "Improvement",
      "Installed price",
      "Value change",
      "Annual income change",
      "Annual cost change",
      "Visitor change",
      "Mortgage capacity change",
      "Forced resale change",
      "Simple payback years before tax excluding visitors",
      "20-year development interest estimate",
    ],
  ];
  for (const a of board.filter((a) => a.price)) {
    for (let l = 0; l <= Math.min(a.max, landSites[a.id]?.[4] ?? a.max); l++) {
      const setup = () => {
        const p = fresh();
        p.cash = 2000000;
        property(p, a.id);
        s.upgrades = { [a.id]: l };
        return p;
      };
      setup();
      const before = metrics(a);
      function record(name, cost, interest = "") {
        const delta = metrics(a).map((x, i) => x - before[i]);
        check(delta.every(Number.isFinite) && cost > 0, "invalid " + a.name);
        const flow = delta[1] - delta[2];
        rows.push([
          a.name,
          l,
          name,
          cost,
          ...delta,
          flow > 0 ? +(cost / flow).toFixed(2) : "No positive annual net",
          interest,
        ]);
      }
      for (const u of minorOptions(s, a)) {
        const p = setup();
        check(
          installMinor(s, p, a, u) && p.cash === 2000000 - u[1],
          "price " + a.name,
        );
        progressProjects(s, p);
        check(!installMinor(s, p, a, u), "duplicate");
        record(u[0], u[1]);
      }
      const p = setup();
      if (l < Math.min(a.max, landSites[a.id]?.[4] ?? a.max)) {
        p.consents = [a.id];
        const q = developmentQuote(s, p, a),
          f = developmentFunding(p, a, q);
        d.replaceChildren();
        developmentPanel(d, p, a);
        check(
          choose("Start development") && p.cash === 2000000 - q.cost,
          "stage " + a.name,
        );
        for (let k = 0; k < q.turns; k++) progressProjects(s, p);
        check(stage(s, a.id) === l + 1, "completion");
        let interest = 0,
          b = f.amount;
        for (let i = 0; i < 20 && b > 0; i++) {
          const v = Math.round(b * f.rate);
          interest += v;
          b += v - f.payment;
        }
        record("Stage " + (l + 1), q.cost, interest);
      }
    }
  }
  return rows;
}
function stress() {
  {
    const p = fresh();
    property(p, 1);
    const q = s.players[1];
    s.joint = { 1: { 0: 50, 1: 50 } };
    q.assets = [1];
    p.cash = -4000;
    p.loans = [
      { asset: 1, guarantor: 1, balance: 8000, payment: 900, rate: 0.05 },
    ];
    serviceLoans(s, p);
    servicePrivate(s, p);
    check(
      q.cash === 99100 && p.cash === -4000 && s.privateLoans[0].missed === 0,
      "guarantee cap",
    );
  }
  {
    const p = fresh();
    property(p, 1);
    developmentLoanPanel(p, board[1]);
    check(
      choose("Choose loan", true) &&
        choose("Confirm construction") &&
        p.loans[0].balance === 11200,
      "construction loan",
    );
    progressProjects(s, p);
    check(stage(s, 1) === 1, "financed project");
  }
  const a = board[1];
  for (const x of [1, 25, 33, 50, 67, 99]) {
    const p = fresh(),
      q = s.players[1];
    property(p, 1);
    q.assets = [1];
    s.joint = { 1: { 0: x, 1: 100 - x } };
    for (const n of [assetIncome(s, a), assetCost(s, a), 12345, -99])
      check(portion(s, p, 1, n) + portion(s, q, 1, n) === n, "split");
    p.cash = 0;
    p.loans = [
      { asset: 1, guarantor: 1, balance: 8000, payment: 900, rate: 0.05 },
    ];
    serviceLoans(s, p);
    check(q.cash === 99100 && s.privateLoans[0].balance === 900, "guarantee");
    bankrupt(s, p);
    check(
      p.eliminated && !q.assets.length && s.owners[1] === undefined,
      "joint liquidation",
    );
  }
  let p = fresh();
  property(p, 1);
  p.cash = 0;
  const l = { asset: 1, balance: 13000, rate: 0.05, payment: 2000 };
  p.loans = [l];
  for (let i = 0; i < 3; i++) serviceLoans(s, p);
  check(
    l.missed === 3 &&
      recoveryRequired(p) &&
      !loanQuote(p, board[1], "mortgage").allowed,
    "default",
  );
  liquidate(s, p, 1);
  settleDebt(s, p, l);
  p.loans = p.loans.filter((x) => x.balance > 0);
  check(!recoveryRequired(p) && p.cash > 0, "recovery");
}
function simulate(style, stats) {
  fresh(3);
  for (let guard = 0; guard < 900; guard++) {
    const alive = s.players.filter((p) => !p.eliminated);
    if (alive.length <= 1 || alive.every((p) => p.turns >= 40)) {
      stats.games++;
      stats.net += alive.reduce((n, p) => n + netWorth(p), 0);
      return;
    }
    const p = current(s),
      kind =
        style === "mixed"
          ? ["aggressive", "joint", "development"][s.turn]
          : style;
    d.close();
    if (courtDue(p).length) {
      bankrupt(s, p);
      stats.bankrupt++;
    }
    if (s.phase === "roll") {
      if (!s.doubles && p.prison === undefined) {
        if (["aggressive", "development"].includes(kind)) {
          for (const id of p.assets) {
            const a = board[id],
              q = developmentQuote(s, p, a);
            if (developmentFunding(p, a, q).allowed) {
              developmentLoanPanel(p, a);
              if (choose("Choose loan", true) && choose("Confirm construction"))
                stats.financed++;
              break;
            }
            if (q.allowed) {
              d.replaceChildren();
              developmentPanel(d, p, a);
              if (choose("Start development")) stats.built++;
              break;
            }
            const u = minorOptions(s, a).find(
              (u) => minorEligible(s, p, a, u) && p.cash >= u[1],
            );
            if (u && installMinor(s, p, a, u)) {
              stats.minor++;
              break;
            }
          }
        }
        if (kind === "trading" && p.assets.length) {
          d.replaceChildren();
          tradePanel(d);
          const box = d.querySelector("input[type=checkbox]:not(:disabled)");
          if (box) {
            box.checked = true;
            const inputs = d.querySelectorAll("input[type=text]");
            inputs[1].value = "20000";
            choose("Review offer");
            if (choose("Accept trade")) stats.trades++;
          }
        }
      }
      d.close();
      roll(s, [
        1 + Math.floor(randomDraw() * 6),
        1 + Math.floor(randomDraw() * 6),
      ]);
      if (s.payday) {
        stats.misses += (p.loans || []).filter((l) => l.missed > 0).length;
        s.payday = null;
      }
      delete s.visitorNotice;
      delete s.prizeNotice;
    }
    if (s.phase === "tax") {
      taxDialog();
      check(choose("Continue"), "tax");
    }
    if (s.phase === "event") {
      eventDialog();
      check(
        ["Continue", "Acknowledge", "Decline", "Keep card"].some((x) =>
          choose(x),
        ),
        "card",
      );
    }
    if (s.phase === "purchase") {
      const a = board[s.pending],
        reserve =
          kind === "conservative" ? 40000 : kind === "aggressive" ? 0 : 5000;
      if (kind === "joint") {
        jointPurchase(a);
        d.querySelector("input[type=checkbox]").checked = true;
        choose("Review joint purchase");
        if (choose("Accept")) stats.joint++;
        d.close();
      }
      if (s.phase === "purchase") {
        const q = loanQuote(p, a, "purchase");
        if (
          kind === "income" &&
          assetIncome(s, a) - assetCost(s, a) < a.price * 0.055
        )
          purchase(s, false);
        else if (
          kind !== "cash" &&
          !(kind === "development" && p.cash >= a.price + reserve) &&
          q.allowed &&
          p.cash - q.deposit >= reserve
        ) {
          borrowDialog(a, "purchase");
          check(choose("Choose 20 years") && choose("Confirm loan"), "bank");
          stats.borrowed++;
        } else {
          const buy = p.cash - a.price >= reserve;
          purchase(s, buy);
          if (buy) stats.cash++;
        }
      }
    }
    if (s.phase === "end") {
      end(s);
      stats.turns++;
    }
    for (const v of s.players) {
      check(
        Number.isFinite(netWorth(v)) && Number.isSafeInteger(v.cash),
        "invalid balance",
      );
      check(
        new Set(v.assets).size === v.assets.length &&
          v.assets.every((id) => ownership(s, id)[s.players.indexOf(v)]),
        "ownership",
      );
      if (v.cash < 0) stats.negative++;
    }
  }
  throw Error("game did not finish");
}
window.study = () => {
  const auditRows = audit();
  stress();
  const games = {};
  for (const style of [
    "conservative",
    "aggressive",
    "cash",
    "development",
    "income",
    "trading",
    "joint",
    "mixed",
  ]) {
    const stats = (games[style] = {
      games: 0,
      turns: 0,
      net: 0,
      borrowed: 0,
      cash: 0,
      minor: 0,
      financed: 0,
      built: 0,
      joint: 0,
      trades: 0,
      misses: 0,
      bankrupt: 0,
      negative: 0,
    });
    for (let i = 0; i < 5; i++) simulate(style, stats);
  }
  return {
    properties: board.filter((a) => a.price).length,
    scenarios: auditRows.length - 1,
    games,
    audit: auditRows,
  };
};
