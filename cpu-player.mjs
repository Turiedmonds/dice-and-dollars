// Pure decision policy. No DOM, network, timers or direct game mutations.
// The engine adapter supplies legal actions and public/own financial data.
export const CPU_ENABLED = true;
export function chooseCpuAction(snapshot, actions) {
  const legal = actions.filter(a => a && a.legal === true);
  const mandatory = legal.find(a => a.required && ['roll','continue','end','court-roll'].includes(a.kind));
  if (mandatory) return mandatory.id;
  if (!legal.length) return null;
  const cash = Math.max(0, Number(snapshot.cash)||0);
  const reserve = Math.max(30000, Number(snapshot.reserve)||0);
  const score = a => {
    const cost = Number(a.cashCost??0);
    if (!Number.isFinite(cost) || cost<0) return -1000;
    const net = (Number(a.annualIncome)||0)-(Number(a.annualCost)||0)-(Number(a.annualRepayment)||0);
    if (['buy','shares','develop','renovate','bid'].includes(a.kind)) {
      if (!Number.isFinite(net) || cash-cost<reserve || net<=0 || cost<=0) return -1000;
      return net/cost*100 - (a.financed?4:0);
    }
    if (a.kind==='repay') return cash-cost>=reserve ? Math.max(0,Number(a.interestSaved)||0)/Math.max(1,cost)*100 : -1000;
    if (['decline','pass','end','continue','roll'].includes(a.kind)) return 0;
    return -1000;
  };
  const ranked = legal.map((a,i)=>({a,i,score:score(a)})).sort((a,b)=>b.score-a.score||a.i-b.i);
  return ranked[0].score>=0?ranked[0].a.id:null;
}
// Host/engine integration must revalidate every selected action and commit it
// through the same authoritative move pipeline as a human. Null requires a
// supported fallback or a visible pause, never a fabricated game action.
