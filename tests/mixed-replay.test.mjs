// Exercise the shipped game engine and Session replay with a small DOM stand-in.
// Run from the repository root with node --test tests/mixed-replay.test.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chooseCpuAction} from '../cpu-player.mjs'
import {pennyPurchaseCandidates,pennyVerifiedReply} from '../penny-ai.mjs'
const read=file=>readFileSync(file,'utf8')
const source=read('index.html').split('<script type="module">')[1].split('</script>')[0]
const online=read('online.js').replace('export function openOnline','function openOnline')
 .replace('await import("./cpu-player.mjs?v=2")','{chooseCpuAction:policy}')
class Element {
 constructor(tag='div'){
  this.tagName=tag.toUpperCase()
  this.children=[]
  this.dataset={}
  this.style={setProperty(){}}
  this.classList={add(){},remove(){},toggle:(cls,on)=>{if(cls==='op-dismissed'){this.className=(this.className||'').split(' ').filter(v=>v!==cls).concat(on?[cls]:[]).join(' ')}},contains:cls=>cls==='op-dismissed'&&(this.className||'').split(' ').includes(cls)}
  this.innerHTML=''
  this.textContent=''
  this.value=''
 }
 getBoundingClientRect(){return {}}
 setAttribute(){} addEventListener(){} removeAttribute(){} remove(){} closest(){return null}
 append(...items){this.children.push(...items)}
 prepend(...items){this.children.unshift(...items)}
 replaceChildren(...items){this.children=items}
 insertBefore(item){this.children.unshift(item)}
 close(){this.open=false}
 showModal(){this.open=true}
 querySelectorAll(selector){
  const all=this.children.flatMap(e=>e instanceof Element?[e,...e.querySelectorAll('*')]:[])
  if(selector==='*')return all
  if(selector==='select,input')return all.filter(b=>['SELECT','INPUT'].includes(b.tagName))
  if(selector.startsWith('button'))return all.filter(b=>b.tagName==='BUTTON'&&(!selector.includes('data-cpu-choice')||b.dataset.cpuChoice&&!b.disabled))
  return []
 }
 querySelector(selector){if(selector.startsWith('.'))return this.querySelectorAll('*').find(b=>b.className===selector.slice(1))||new Element();return this.querySelectorAll(selector)[0]||new Element()}
}
class Observer{observe(){}}
const checkpoints=new Map(),opPrefs=new Map();
const storage={getItem(k){return (k.startsWith('dd-e1-dismissed-ops-')||k.startsWith('dd-e1-read-ops-')?opPrefs:checkpoints).get(k)||null},setItem(k,v){if(k.startsWith('dd-e1-dismissed-ops-')||k.startsWith('dd-e1-read-ops-'))opPrefs.set(k,v);else if(k==="dd-online-checkpoints-v1")checkpoints.set(k,v)},removeItem(k){opPrefs.delete(k)}}
function client(code,count,autoEnd,turns,build,mode="rounds",humanCount=2){
 const elements={}
 const get=id=>elements[id]??=new Element()
 get('game').append(...['board','route','gamebar','assets','stats','portfolio','cpuPace','watchCpu'].map(get))
 const doc={createElementNS:(_,t)=>new Element(t),getElementById:get,body:new Element(),createElement:t=>new Element(t),querySelectorAll:()=>[],querySelector:()=>new Element(),addEventListener(){}}
 const run=script=>Function('document','window','localStorage','sessionStorage','navigator','ResizeObserver','MutationObserver','policy',script)(doc,new Element(),storage,storage,{},Observer,Observer,chooseCpuAction)
 const motion={frames:0,interrupt:false,delays:[],previewFrames:0}
 doc.tick=ms=>{
  motion.delays.push(ms)
  if(get('cpuSpectator').hidden===false)motion.previewFrames++
  if(motion.cycle){
   const i=motion.frames%4
   const panel=get(i%2?'cpuPaceSettings':'cpuPace')
   const choices=panel.children[1].children
   assert.deepEqual(choices.map(b=>b.textContent),['Slow','Normal','Fast','Hyper'])
   choices[i].onclick()
  }
  motion.frames++
  if(motion.interrupt){motion.interrupt=false;get('watchCpu').onclick()}
 }
 const g=run(source.replace('const wait=ms=>new Promise(r=>setTimeout(r,ms))','const wait=async ms=>document.tick(ms)')+';return Object.assign(onlineAPI,{cpuReserve,cpuSmartPreRoll,cpuSmartBuy,cpuCompletePurchase,cpuTradeTerms,tradePanel,trainingQuote,trainingWait,expireCards,heldOpportunityCard,opportunity55Eligible,opportunity55Held,activateLandingCredit,cardExpiryStatus,cardDuration,projectCardEligible,propertySprite,courtOffence,courtReason,releaseFee,prisonImpact,courtRulesText,directPurchaseUnitPrice,directPurchaseAmount,boardPurchaseLabel,boardPropertyName,purchasePriceDetails,compactBoardMoney,namedProperty,auctionLot,infrastructureCategory,infrastructureControlCount,infrastructureBenefits,infrastructureSummary,tenderBudget,tenderBid,propertyName,color,deckFor,opp55Cards,opportunity55Discount,opportunity55Quote,startOpportunity55,settleOpportunities55,council55Options,applyCouncil55,configureBoard55,developmentQuote,purchase,collectTax,taxQuote,allocateIncomeTax,gov54Cards,card54Plan,card54Eligible,applyCard54,gov54IncomeFactor,card54Distance,life53Terms,applyLife53,workloadProjection,fatigueCost,insuranceLevel,propertyCoverTerms,policyChangeYear,schedulePropertyCover,insurancePremium,personalPolicy,schedulePersonalCover,repairIncident,personalClaim,jobAllowed,careerCheck,assistantAnswer,pennyCloudFacts,pennyProject,pennyProjectionAnswer,pennyProjectionIntent,startCareerTraining,resolveDistance,netWorth,purchaseLoanOptions,skipUnavailablePurchase,eventIllustration,cardTheme59,miniatureArt59,eventArt,propertyArt,completedArt,propertyArtDescription,fatigueInfo,shareQuote,buyStake,remainingShares,controls,ownership,shareSize,sharePercent,businessValue,trackIndex,spaceAt,startAuction,auctionAction,assetIncome,assetCost,assetValue,portion,sellStake,detail,propertyNavigator,careerComparison,careerProfile,careerOverview,careerFocusForecast,careerPay,promotionStages,staffForecast,ventureTerms,staffGuide,propertyGuide,careerTraining,careerPaths,opportunities,accommodationOpportunities,opportunityPanel,opportunityLabel,opportunityRows,opportunityDismissKey,dismissedOpportunityIds,clearLocalOpportunityDismissals,openAccommodationOpportunity,rentalTerms,rentalCurrentText,rentalConfirmation,rentalCapacity,accommodationUpgrades,ownershipEntries,ownershipMarker,ownershipSummary,prepareOpening,engineRoll:roll,statPayday,statLedger,consumeDevelopmentCards,cardUseMessages,openPrivateGamePanel,decks})')
 const {Session,buttons,fields,value,persistCheckpoint,readCheckpoint}=run(online+';return {Session,buttons,fields,value,persistCheckpoint,readCheckpoint}')
 const people=Array.from({length:humanCount},(_,i)=>String.fromCharCode(65+i))
 const profiles=Object.fromEntries(people.map((name,i)=>[name,{name,career:i,colour:i,gender:'male',skin:1}]))
 const r={build,host:people[0],members:['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(build)?[...people,...Array.from({length:count},(_,i)=>'CPU'+i)]:people,profiles,settings:{cpuCount:count,autoEnd,animations:false,careerMode:true,winMode:mode,winRounds:turns}}
 const session=Object.assign(Object.create(Session.prototype),{g,code,r,rev:0,actor:0,chain:[],path:[],replaying:true})
 g.connect(session)
 if(['066e7','066e8','066e9','066ea','066eb','066ec','066ed','066ee','066ef','066f0','066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(build))r.setup=JSON.stringify(g.createGameSetup(people.map(id=>profiles[id]),count,code))
 g.start(r)
 session.resetSeed()
 g.render()
 session.base=structuredClone(g.state)
 async function move(){
  const s=g.state,q=s.auction
  assert(!s.players[session.actor].cpu)
  if(session.cpuTail())return {cpuContinue:true}
  if(q?.mode==='blind'){
   const reveal='[0,"test"]'
   if(q.reveal)return {reveal}
   return {seal:Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(reveal))).toString('hex')}
  }
  const path=[]
  for(let i=0;i<2;i++){
   const list=buttons()
   const b=get('detail').open?list.find(b=>b.dataset.cpuChoice||/^(Ready to bid|Pass$)/.test(b.textContent)):
    list.find(b=>s.phase==='opening'?b.textContent==='Begin game':s.phase==='roll'?b.gameAction===g.animateRoll:b.textContent===(s.phase==='end'?'End turn':'Decline'))
   assert(b,'Missing action '+s.phase+' '+list.map(b=>b.textContent))
   path.push([list.indexOf(b),fields().map(value)])
   if(b.textContent!=='Ready to bid')return path
   session.invoke(b)
  }
 }
 return {session,g,get,move,motion,buttons,fields,value,persistCheckpoint,readCheckpoint,toggle:()=>get('watchCpu').onclick()}
}
// Cloud context is a fictional, seat-specific summary, not the multiplayer save.
{
 const {g}=client('PENNYAI65',0,false,20,'066fa','laps');
 const state=g.state;state.players[0].name='PRIVATE_PLAYER_NAME';state.players[1].name='OTHER_PLAYER_NAME';state.players[1].cash=987654321;
 const before=structuredClone(state),facts=g.pennyCloudFacts(state,0,'Local calculation');
 assert.equal(facts.cash,state.players[0].cash);assert.equal(facts.board.length,44);
 assert(facts.board.every(a=>Number.isFinite(a.listedPrice)&&Number.isFinite(a.yourPurchaseQuote)&&Number.isFinite(a.netGainAfterTaxAndRepayments)));
 assert(facts.careerDetail.nextPromotion);assert(Number.isFinite(facts.careerDetail.secondJob.withJob.estimatedPayday));
 assert.equal(facts.estimatedPayday,facts.paydayBreakdown.salary+facts.paydayBreakdown.secondJob+facts.paydayBreakdown.investmentIncome-facts.paydayBreakdown.investmentCosts-facts.paydayBreakdown.tax-facts.paydayBreakdown.living-facts.paydayBreakdown.workCosts-facts.paydayBreakdown.repayments-facts.paydayBreakdown.personalPremium+facts.paydayBreakdown.insuranceIncome);
 const pending=g.board.find(a=>a.price&&facts.board.some(x=>x.name===g.propertyName(a)&&x.unit==='share bundle'));
 const offered=structuredClone(state);offered.turn=0;offered.phase='purchase';offered.pending=pending.id;offered.players[0].pos=pending.id;
 const offerBefore=structuredClone(offered),screen=g.pennyCloudFacts(offered,0,'Is this worth buying?',[],{kind:'share purchase',property:g.propertyName(pending),units:2});
 assert.equal(screen.currentOffer,g.propertyName(pending));assert.equal(screen.screenContext.selection.units,2);
 assert(screen.financing.some(x=>x.name===screen.currentOffer&&!x.conditionalOnEligiblePurchase));assert.deepEqual(offered,offerBefore);
 const waiting=g.pennyCloudFacts({...offered,turn:1},0,'What is this?',[],{kind:'property',property:g.propertyName(pending)});
 assert.equal(waiting.currentOffer,null);assert.equal(waiting.phase,'waiting');
 const payload=JSON.stringify(facts);
 for(const secret of ['PRIVATE_PLAYER_NAME','OTHER_PLAYER_NAME','987654321'])assert(!payload.includes(secret));
 assert.deepEqual(g.state,before);
}
// Penny five-Payday regression: compare the read-only projection against
// actual engine Paydays, with no random setbacks/bonuses or market changes.
{
 const {g,session}=client('PENNYFORECAST',0,false,40,'066fc','laps');
 const original=structuredClone(g.state);original.turn=0;original.phase='roll';original.doubles=0;
 const officer=original.players[0];officer.career=0;officer.lifestyle='standard';
 g.state=original;
 const a=g.board.find(a=>g.propertyName(a)==='Harbour House');
 assert(a);assert.equal(officer.cash,100000);
 const before=structuredClone(original),plan={paydays:5,assetId:a.id,units:1,train:true};
 const question='What should I look to buy first?';
 const facts=g.pennyCloudFacts(original,0,question),candidates=pennyPurchaseCandidates(facts);
 assert(candidates.length>0,'Starting Police Officer must have affordable candidates');
 const reply=pennyVerifiedReply('Consider low-cost shares and keep $999,999,999 in reserve.',facts,question);
 assert.match(reply,/Consider low-cost shares/);assert(!reply.includes('$999,999,999'));
 assert.match(reply,/Current game quotes/);
 for(const row of candidates){
  const source=facts.board.find(x=>x.name===row.name);
  assert.equal(row.yourPurchaseQuote,source.yourPurchaseQuote);
  assert.equal(row.cashAfter,officer.cash-row.yourPurchaseQuote);
  assert.equal(row.netGainAfterTaxAndRepayments,source.netGainAfterTaxAndRepayments);
  assert.equal(row.canBuyNow,false);
  assert(reply.includes(row.name));
  assert(reply.includes('$'+row.yourPurchaseQuote.toLocaleString('en-NZ')));
 }
 assert.deepEqual(original,before);
 let randomCalls=0;session.random=()=>{randomCalls++;return .999};
 const base=g.pennyProject(original,0,plan),combined=g.pennyProject(original,0,{...plan,buy:true});
 assert(base.ok,base.reason);assert(combined.ok,combined.reason);
 assert.equal(randomCalls,0,'Projection must never consume game randomness');
 assert.deepEqual(original,before);assert.equal(g.state,original);
 assert.equal(base.actualTraining,false);assert.equal(combined.purchase.availableNow,false);
 assert.equal(combined.purchase.upfront,40000);
 assert.equal(base.finish.cash,252470);assert.equal(combined.finish.cash,221850);assert.equal(combined.finish.netWorth,261850);
 for(const result of [base,combined]){
  assert.deepEqual(result.rows.map(x=>x.trainingFee),[0,0,0,4000,0]);
  assert.deepEqual(result.rows.map(x=>x.promoted),[false,false,false,true,false]);
  assert.deepEqual(result.rows.map(x=>x.serviceYears),[1,2,3,4,5]);
  assert.equal(result.rows[3].role,'Senior constable');
  const actual=structuredClone(original);g.state=actual;const p=actual.players[0];
  if(result.purchase){actual.phase='purchase';actual.pending=a.id;p.pos=a.id;assert(g.buyStake(actual,p,a));}
  for(const row of result.rows){
   actual.phase='roll';actual.doubles=0;actual.pending=null;p.pos=0;
   const started=g.startCareerTraining(p);assert.equal(started,!!row.trainingFee);
   g.resolveDistance(actual,p,60);
   assert.equal(actual.payday.gross,row.salary);
   assert.equal(actual.payday.tax,row.tax);
   assert.equal(p.cash,row.cash,'Projected cash matches live Payday '+row.payday);
   // The forecast freezes public council investment and market valuation.
   if(original.councils)actual.councils=structuredClone(original.councils);else delete actual.councils;
   assert.equal(g.netWorth(p),row.netWorth);
  }
 }
 g.state=original;
 assert.equal(combined.finish.netWorth-base.finish.netWorth,combined.rows.reduce((n,x,i)=>n+x.recurring-base.rows[i].recurring,0));
 assert.equal(combined.finish.cash-base.finish.cash,combined.finish.netWorth-base.finish.netWorth-40000);
 const ctx={};const answer=g.pennyProjectionAnswer('Compare career alone versus career and buying Harbour House over five Paydays',original,0,ctx);
 assert.match(answer,/conditional on an eligible purchase/);assert.match(answer,/promotion completed before/);assert.match(answer,/Difference/);
 assert.match(g.pennyProjectionAnswer('Why is investing better?',original,0,ctx),/Both strategies pursue the same next promotion/);
 assert.match(g.pennyProjectionAnswer('What if I bought two shares instead?',original,0,ctx),/2 share bundles/);
 assert.equal(g.pennyProjectionIntent('Compare cash balance if I financed Harbour House over five Paydays').finance,true);
 assert.equal(g.pennyProjectionIntent('Compare buying Harbour House in cash over five Paydays').finance,false);
 assert.equal(g.pennyProjectionAnswer('What are the court rules?',original,0,ctx),null);
 assert.equal(g.pennyProject(original,0,{...plan,paydays:41}).ok,false);
 const poor=structuredClone(original);poor.players[0].cash=10;assert.equal(g.pennyProject(poor,0,{...plan,buy:true}).ok,false);
 const offered=structuredClone(original);offered.phase='purchase';offered.pending=a.id;offered.players[0].pos=a.id;
 assert.equal(g.pennyProject(offered,0,{...plan,buy:true}).purchase.availableNow,true);
 const waiting=structuredClone(offered);waiting.turn=1;assert.equal(g.pennyProject(waiting,0,{...plan,buy:true}).purchase.availableNow,false);
 const financed=g.pennyProject(original,0,{...plan,buy:true,finance:true});
 assert(financed.ok,financed.reason);assert(financed.purchase.borrowed>0);assert(financed.rows.every(x=>x.repayment>0));
 assert.deepEqual(original,before);
 console.log('Penny five-Payday forecast:',base.finish,combined.finish);
}
// Personal assistant uses only the requested seat and never mutates game state.
{
 const {g}=client('HELPER38',0,false,20,'066f0','laps');
 const state=g.state;state.players[0].cash=123456;state.players[1].cash=987654;
 const before=JSON.stringify(state);
 const hint=g.assistantAnswer('What should I consider next?',state,0);
 assert(hint.includes('$123,456'));assert(!hint.includes('$987,654'));
 const pay=g.assistantAnswer('What is my expected Payday?',state,0);assert(pay.includes('Estimated next Payday'));
 const shares=g.assistantAnswer('How do shares work?',state,0);assert(shares.includes('Existing shareholders'));
 assert(g.assistantAnswer('How do auctions work?',state,0).toLowerCase().includes('auction'));
 assert.equal(JSON.stringify(state),before);
 state.players[0].laps=19;assert(g.assistantAnswer('strategy',state,0).includes('last lap'));
 state.players[0].laps=4;state.players[0].cards=[{kind:'opportunity',id:2,expires:5}];state.players[0].pos=g.spaceAt(state,50)
 const context={},snapshot=JSON.stringify(state)
 const card=g.assistantAnswer('What does my development card do?',state,0,context)
 assert.match(card,/10%/);assert.match(card,/1 Payday remaining/);assert.match(card,/10 board spaces/);assert.match(card,/may expire on your next roll/)
 assert.match(g.assistantAnswer('How long does it last?',state,0,context),/1 Payday remaining/)
 assert.match(g.assistantAnswer('How many cards are there? Do they shuffle?',state,0,context),/60 cards/)
 assert.match(g.assistantAnswer('What is a development voucher?',state,0,{},'rules'),/third Payday/)
 assert(!g.assistantAnswer('What is a development voucher?',state,0,{},'rules').includes('1 Payday remaining'))
 assert.match(g.assistantAnswer('Should I get a second job?',state,0,context),/second job/i)
 assert.equal(JSON.stringify(state),snapshot)

}
// Exercise the real career helper in both host and join modes.
{
 const {g,get}=client('CAREER32',0,false,20,'066ed');
 const select=new Element('select');select.value='3';get('careerMode').checked=true;
 const flatten=node=>[node.textContent,...node.children.flatMap(flatten)];
 const helper=g.careerComparison(select);
 const rows=helper.children.at(-1).children[1].children[1].children;
 assert.equal(rows.length,20);
 const values=rows.map(row=>row.children.map(cell=>cell.children[1].textContent));
 assert.deepEqual(values[3],['Lawyer','$85,000','$180,000','8%','Start after 4 yr · $14,000 · Takes 2 yr']);
 assert(flatten(helper).join(' ').includes('Chance of losing pay: 8% each Payday. If it happens, you lose $8,000'));
 assert(flatten(helper).join(' ').includes('Money left from your job each Payday: $25,372'));
 get('careerMode').checked=false;
 const equal=g.careerComparison(select);
 const equalRows=equal.children.at(-1).children[1].children[1].children;
 assert(equalRows.every(row=>row.children.slice(1).map(cell=>cell.children[1].textContent).join('|')==='$100,000|$100,000|0%|Off'));
 const join=g.careerComparison(select,true);
 assert(flatten(join).join(' ').includes('The host chooses the rules'));
 assert(flatten(join).join(' ').includes('Starting salary: $85,000'));
 // Every career has exactly three promotions, using the untouched training table.
 for(let i=0;i<20;i++){
  const stages=g.promotionStages(i);assert.equal(stages.length,3);
  let prior=0;
  for(const [j,r] of stages.entries()){
   assert.equal(r.role,g.careerPaths[i][j]);
   assert.equal(r.required,g.careerTraining[i][j]);
   assert.equal(r.fee,g.careerTraining[i][j+3]);
   assert.equal(r.duration,g.careerTraining[i][j+6]);
   assert.equal(r.start,Math.max(prior,r.required));
   assert.equal(r.completed,r.start+r.duration);
   const pay=g.careerPay({career:i,careerLevel:j+1,laps:r.completed,serviceYears:r.completed},r.completed,{careerMode:true});
   assert.equal(r.salary,pay.gross);assert.equal(r.net,pay.net);prior=r.completed;
  }
  const forecasts=g.staffForecast(i);assert.equal(forecasts.length,9);
  forecasts.forEach((t,staff)=>{
   const actual=g.ventureTerms({career:i,venture:{capital:t.capital,staff}});
   assert.deepEqual({...actual,average:Math.round(actual.profit*(1-actual.risk)-actual.loss*actual.risk)},t);
  });
 }
 const lawyer=g.promotionStages(3);
 assert.deepEqual(lawyer.map(r=>r.completed),[6,11,16]);assert.deepEqual(lawyer.map(r=>r.salary),[109000,140000,180000]);
 assert.deepEqual(lawyer.map(r=>r.fee),[14000,28000,55000]);
 assert(flatten(helper).join(' ').includes('Law firm partner'));
 assert(flatten(helper).join(' ').includes('All 3 promotions · $97,000'));
 assert(flatten(helper).join(' ').includes('Legal practice'));
 assert(!flatten(equal).join(' ').includes('Law firm partner'));
 const forecast=g.staffForecast(3);
 assert.equal(forecast[0].profit,12600);assert.equal(forecast[1].profit,24100);
 assert.equal(forecast[0].loss,6300);assert.equal(forecast[1].loss,12800);
 assert(forecast[8].average<forecast[1].average);
 assert(flatten(g.staffGuide({career:3})).join(' ').includes('$6,500'));
 const snapshot=structuredClone(g.state);
 for(const a of g.board.filter(a=>a.price)){
  const help=g.propertyGuide(a,g.state,g.state.players[0]),copy=flatten(help).join(' ');
  assert(copy.includes('About this property and its costs'));
  assert(copy.includes('Current income: '+g.money(g.assetIncome(g.state,a))));
  assert(copy.includes('Running costs: '+g.money(g.assetCost(g.state,a))));
  assert(!help.querySelectorAll('select,input').length);
  assert(!help.querySelectorAll('button').length);
 }
 assert(flatten(g.propertyGuide(g.board[13],g.state)).join(' ').includes('do not hire staff simply by buying shares'));
 assert(flatten(g.propertyGuide(g.board[5],g.state)).join(' ').includes('$55,000 in wages'));
 assert(flatten(g.propertyGuide(g.board[1],g.state)).join(' ').includes('empty section normally earns no income'));
 assert.deepEqual(g.state,snapshot);
 console.log('All 60 promotions, staff forecasts for 20 careers, and all purchasable properties verified against live game calculations.');

}
async function game(code,count,autoEnd,turns,build="066e6",mode="rounds",humanCount=2){
 const create=()=>client(code,count,autoEnd,turns,build,mode,humanCount)
 const a=create(),b=create(),history=[]
 // One viewer interrupts the first CPU roll, then opts back in.
 const watch=code==='DDDDDD29'
 if(watch)b.motion.interrupt=true
 let resumed=false
 assert.equal(new Set(a.g.state.players.map(p=>p.colour)).size,count+humanCount)
 while(!a.g.state.gameOver){
  assert(history.length<turns*(mode==="laps"?(humanCount===6?250:120):25))
  const cmd=await a.move()
  const t=a.session
  await t.restore()
  const result=await t.execute(cmd)
  const m={rev:t.rev+1,command:JSON.stringify(cmd),by:t.r.members[t.actor],next:t.r.members[result.actor],finished:!!t.s.gameOver}
  assert(m.next)
  history.push(m)
  await t.apply(m)
  await b.session.apply(m,watch||['NEWGAME2','NEWGAME4','NEWGAME6'].includes(code))
  if(watch&&!resumed&&b.motion.frames){
   assert.equal(b.motion.frames,1)
   b.toggle()
   b.motion.cycle=true
   resumed=true
  }
  assert.deepEqual(t.s,b.g.state)
 }
 if(watch){
  assert(b.motion.frames>10)
  assert.equal(b.motion.delays[0],110)
  const timings=[[175,450,1100,4500],[135,240,750,3000],[110,120,400,1700],[45,140,350]]
  for(let i=2;i<b.motion.frames;i++)assert(timings[(i-1)%4].includes(b.motion.delays[i]))
 }
 if(code==='NEWGAME4')assert(b.motion.previewFrames>0,'CPU spectator should display during live replay')
 assert.equal(a.motion.frames,0)
 const c=create()
 for(const m of history)await c.session.apply(m)
 assert.deepEqual(c.g.state,a.g.state)
 assert.equal(c.motion.frames,0)
 assert.equal(c.motion.previewFrames,0)
 assert(a.g.state.players.every(p=>(mode==='laps'?p.laps:p.turns)>=turns&&Number.isFinite(p.cash)))
 if(['066eb','066ec','066ed','066ee','066ef','066f0','066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(build))assert(a.g.state.players.every(p=>p.finished&&(mode==='laps'?p.laps:p.turns)===turns))
 console.log(code,count,'computers',turns,'rounds',history.length,'writes',a.g.state.players.map(p=>p.assets.length))
}

// Actual game-state recovery: compare a full replay with a saved boundary
// plus only the missing immutable actions, including CPU decisions.
{
 const make=()=>client('CHECKP23',2,true,8,'066ed')
 const a=make(),history=[];
 let cpRoom;
 while(!a.g.state.gameOver){
  const t=a.session,cmd=await a.move();
  await t.restore();const result=await t.execute(cmd);
  const m={rev:t.rev+1,command:JSON.stringify(cmd),by:t.r.members[t.actor],next:t.r.members[result.actor],finished:!!t.s.gameOver};
  await t.apply(m);history.push(m);
  if(!cpRoom&&t.rev>=15&&!t.chain.length){
   cpRoom={...t.r,rev:t.rev,actor:m.next,last:m,status:m.finished?'finished':'playing'};
   Object.assign(t,{uid:'A',device:'laptop',r:cpRoom,confirmedRev:t.rev});
   assert(a.persistCheckpoint(t),'confirmed state should save');
  }
 }
 assert(cpRoom);
 const b=make(),s=b.session,last=history.at(-1),room={...s.r,rev:last.rev,actor:last.next,last,status:'finished'};
 let receipts=0;
 Object.assign(s,{uid:'A',device:'laptop',api:{receipt:async(_,rev)=>{receipts++;return history[rev-1]}}});
 const same=await b.readCheckpoint(s,cpRoom);assert.equal(receipts,0);assert.equal(same.rev,cpRoom.rev);
 const cp=await b.readCheckpoint(s,room);assert.equal(receipts,1);
 s.rev=cp.rev;s.actor=cp.actor;s.base=cp.state;b.g.state=structuredClone(cp.state);
 for(const m of history.slice(cp.rev))await s.apply(m);
 assert.deepEqual(JSON.parse(JSON.stringify(b.g.state)),JSON.parse(JSON.stringify(a.g.state)));
 s.device='phone';assert.equal(await b.readCheckpoint(s,room),null);s.device='laptop';
 assert.equal(await b.readCheckpoint(s,{...room,settings:{...room.settings,winRounds:99}}),null);
 console.log('Verified actual 066ed game recovery from checkpoint plus '+(history.length-cp.rev)+' later actions.');
}

await game('ABCDEF23',4,false,10,'066e4')
await game('DDDDDD29',2,true,10,'066e5')
await game('DDDDDD29',2,true,10)
await game('HUMAN222',0,false,5)
await game('NEWGAME2',4,false,10,'066e7')
await game('NEWGAME3',0,true,10,'066e7')
await game('NEWGAME4',4,false,10,'066e8')
await game('NEWGAME5',0,true,10,'066e8')
await game('NEWGAME6',4,false,15,'066e9')
await game('NEWGAME7',0,true,10,'066e9')
await game('INVITE23',2,false,10,'066ea')
await game('FINISH23',2,false,10,'066eb')
await game('FINISH24',0,true,5,'066eb')
await game('LAPS0002',1,true,5,'066eb','laps')
await game('SHARES27',2,true,5,'066ec','laps')
await game('SHARES28',2,false,10,'066ec')
for(let count=1;count<=4;count++)await game('GAME000'+(count-1),count,count%2===0,40)

// Local turns should pause on a human bid, cancel on exit, and restart from save.
{
 const ids={},get=id=>ids[id]??=new Element()
 const doc={getElementById:get,body:new Element(),createElementNS:(_,t)=>new Element(t),createElement:t=>new Element(t),querySelectorAll:()=>[],querySelector:()=>new Element(),addEventListener(){}}
 let queued,save
 const store={getItem:k=>k==='dice-dollars-066e1'?save:null,setItem:(k,v)=>{if(k==='dice-dollars-066e1')save=v}}
 const script=source.replace("await import('./cpu-player.mjs?v=2')","{chooseCpuAction:policy}").replace("const wait=ms=>new Promise(r=>setTimeout(r,ms))","const wait=async ms=>{}")
 const g=Function('document','window','localStorage','sessionStorage','navigator','ResizeObserver','MutationObserver','policy','setTimeout','clearTimeout',script+';return Object.assign(onlineAPI,{shareQuote,buyStake,remainingShares,controls,ownership,shareSize,sharePercent,businessValue,trackIndex,spaceAt,startAuction,auctionAction,assetIncome,assetCost,portion,sellStake,detail,propertyNavigator})')(doc,new Element(),store,storage,{},Observer,Observer,chooseCpuAction,fn=>queued=fn,()=>queued=null)
 const make=()=>g.start({members:['a'],profiles:{a:{name:'A',colour:0,career:0}},settings:{cpuCount:1,autoEnd:false,animations:false}})
 make()
 g.state.turn=1
 g.state.phase='end'
 g.render()
 assert(get('board').inert && queued)
 get('menu').onclick()
 assert(!queued)
 get('resume').onclick()
 await queued()
 assert.equal(g.state.turn,0)
 assert(!get('board').inert && !queued)
 for(const mode of ['open','blind']){
  make()
  g.state.phase='auction'
  g.state.pending=1
  g.state.auction={mode,id:1,bidder:1,active:[0,1],reserve:60000,bids:{},winner:null,high:0}
  g.render()
  await queued()
  assert.equal(g.state.auction.bidder,0)
  assert(!queued&&!get('detail').inert)
  get('detail').close()
 }
}

// Test the actual roll handler at the four restored corners in new rooms.
for(const [from,to] of [[12,45],[27,0],[57,15],[42,30]]){
 const {session,g}=client('CORNER23',1,false,10,'066e6')
 const p=g.state.players[0]
 p.pos=from
 if(to===45)p.summons=true
 const dice=[0,.2]
 session.random=()=>dice.shift()??.5
 g.roll()
 assert.equal(p.pos,to)
 assert.equal(p.laps,to===0?1:0)
 if(to===45)assert(p.courtTrial)
}

// Both presentation features work on old rules as well as new rooms.
for(const build of ['066e6','066e7','066e8']){
 const {g,get,toggle}=client('VIEWTEST',1,false,10,build)
 g.state.turn=2;g.state.phase='purchase';g.state.pending=1
 g.state.players[2].cash=0
 g.render()
 const before=structuredClone(g.state)
 const preview=await g.watchCpuDecision(()=>true,chooseCpuAction)
 assert.equal(preview.kind,'purchase')
 assert.equal(get('cpuSpectator').hidden,false)
 assert(get('cpuSpectator').children.filter(x=>['cpu-context','cpu-preview-options purchase-actions'].includes(x.className)).every(x=>x.inert))
 assert(get('cpuSpectator').querySelectorAll('button').every(x=>x.disabled))
 assert.deepEqual(g.state,before)
 g.cpuStep(chooseCpuAction)
 await g.showCpuOutcome(g.state.players[2],0,before.log[0],preview)
 assert.equal(get('cpuSpectator').hidden,true)
 g.state.phase='roll'
 const snapshot=structuredClone(g.state)
 get('scoreboardButton').onclick()
 assert.equal(get('scoreboardDialog').open,true)
 assert(get('scoreboardDialog').children.some(x=>x.className==='scoreboard-row'))
 assert.deepEqual(g.state,snapshot)
 get('scoreboardDialog').close()
 toggle()
 g.state.phase='purchase';g.state.pending=1
 assert.equal(await g.watchCpuDecision(()=>true,chooseCpuAction),undefined)
}


// All 60 spaces retain their canonical ID and use the display title in property
// details. Every renamed commercial asset uses the same title in the actual
// loan and outright purchase action, and historical activity is rendered
// without changing the saved text or the replay state.
{
 const {g,get,session}=client('NAMETEST',0,false,10,'066e8')
 session.uid='A'
 session.replaying=false
 const base=structuredClone(g.state)
 const textOf=node=>[node.textContent,...node.children.map(c=>c instanceof Element?textOf(c):String(c))].join(' ')
 let renamed=0
 for(const a of g.board){
  const canonical=a.name,title=g.propertyName(a)
  g.state=structuredClone(base)
  g.state.phase='roll';g.state.turn=0;g.render()
  const tile=get('board').querySelectorAll('button').find(b=>Number(b.dataset.space)===a.id)
  assert(tile,'Missing tile '+a.id)
  tile.gameAction()
  assert.equal(get('detail').children.find(x=>x.tagName==='H2').textContent,title,canonical)
  get('detail').close()
  assert.equal(a.name,canonical)
  if(title===canonical)continue
  renamed++
  assert.equal(g.displayPropertyText('A declined '+canonical),'A declined '+title)
  assert.equal(g.displayPropertyText(g.propertyLabel(a)),g.propertyLabel(a),'Keep business description intact')
  g.state.phase='purchase';g.state.pending=a.id;g.state.players[0].pos=a.id;g.state.players[0].cash=10000000
  g.state.log.unshift('A is considering '+canonical)
  g.render()
  assert(textOf(get('log')).includes(title))
  assert.equal(g.state.log[0],'A is considering '+canonical)
  assert.equal(get('location').textContent,title)
  const loan=get('board').querySelectorAll('button').find(b=>b.textContent==='Buy with loan')
  assert(loan,canonical);loan.gameAction()
  assert(textOf(get('detail')).includes(title),'Loan screen '+canonical)
  assert(!get('detail').children.some(x=>x.textContent===canonical),'Old loan title '+canonical)
  get('detail').close()
  g.render()
  const buy=get('board').querySelectorAll('button').find(b=>['Buy outright','Invest in business'].includes(b.textContent))
  assert(buy,canonical);buy.gameAction()
  if(get('detail').open){
   assert(textOf(get('detail')).includes(title),'Purchase screen '+canonical)
   assert(!get('detail').children.some(x=>x.textContent===canonical),'Old purchase title '+canonical)
   get('detail').close()
  }else{
   assert(textOf(get('log')).includes(title),'Purchase outcome '+canonical)
   assert(g.state.log.some(line=>line.includes(canonical)),'Canonical log retained '+canonical)
  }
  assert.equal(a.name,canonical)
  // Both auction modes and independent property inspection use the same title.
  for(const mode of ['open','blind']){
   g.state=structuredClone(base);g.state.turn=0;g.state.phase='auction'
   g.state.pending=a.id;g.state.auction={mode,id:a.id,bidder:0,active:[0,1],reserve:Math.floor(a.price/2),bids:{},winner:null,high:0}
   g.render()
   assert(textOf(get('detail')).includes(title),mode+' auction '+canonical)
   assert(!get('detail').children.some(x=>x.textContent===canonical))
   get('detail').close()
  }
  g.state=structuredClone(base);g.state.phase='roll'
  g.inspect('Property',a.id)
  assert(textOf(get('reader')).includes(title),'Independent property view '+canonical)
  get('reader').close()
 }
 assert.equal(renamed,26)
}

// Exercise the actual Payday roll (new and old builds) and the visible repair
// report. The old online room must never acquire the new replay state field.
for(const build of ['066e8','066e9','066ea','066eb']){
 const {g,get,session}=client('REPAIR23',0,false,10,build)
 const s=g.state,p=s.players[0]
 s.turn=0;s.phase='roll';p.pos=29;p.cash=2000000;p.assets=[34,54]
 s.owners={34:0,54:0};session.random=()=>.077
 g.render();g.roll([1,2])
 const payday=g.state.payday
 assert(payday&&payday.damage>0)
 const report=get('detail').children.find(x=>x.className==='repair-notice')
 assert(report,'Repair report visible')
 if(['066e9','066ea','066eb','066ec','066ed','066ee','066ef','066f0','066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(build)){
  assert.equal(payday.damage,25000)
  assert.equal(payday.damageDetails.length,2)
  assert.equal(payday.damageDetails.reduce((n,x)=>n+x.paid,0),25000)
  assert.equal(report.children.filter(x=>x.className==='repair-event').length,2)
 }else{
  assert(payday.damage>25000)
  assert(!('damageDetails' in payday))
  assert(!g.state.rules20)
 }
}

// The final lap stops on Payday, even on doubles with movement remaining.
// Advance after the existing Payday Continue action rather than granting a
// landing purchase/event or another turn. Retain the original rules for ea.
for(const build of ['066ea','066eb']){
 const {g,get,session}=client('LAPFIN23',0,false,40,build)
 const s=g.state,p=s.players[0],q=s.players[1]
 s.settings.winMode='laps';s.phase='roll';s.turn=0;s.opening.order=[0,1]
 p.pos=29;p.laps=38;q.laps=38;p.cash=200000;session.random=()=>.9
 const allText=n=>[n.textContent,...n.children.map(c=>c instanceof Element?allText(c):String(c))].join(' ')
 g.render();g.roll([1,2])
 assert.equal(p.laps,39)
 assert(s.payday)
 if(build==='066eb')assert.match(allText(get('detail')),/Final lap · 39 of 40/)
 get('detail').querySelectorAll('button').find(b=>b.textContent==='Continue').gameAction()
 // Force the next crossing to exercise an overrun and doubles.
 get('detail').close();s.phase='roll';s.turn=0;s.doubles=0;p.pos=29;g.render()
 g.roll([6,6])
 assert.equal(p.laps,40)
 assert(s.payday)
 if(build==='066ea'){
  assert(!p.finished);assert.notEqual(p.pos,0)
  continue
 }
 assert.equal(p.pos,0);assert.equal(s.doubles,0);assert.equal(s.phase,'end')
 assert.match(allText(get('detail')),/Final Payday · 40 laps completed/)
 const balance=p.cash
 get('detail').querySelectorAll('button').find(b=>b.textContent==='Continue').gameAction()
 assert.equal(p.finished.cash,balance)
 assert.equal(p.finished.netWorth,balance)
 assert.equal(s.turn,1);assert(!s.gameOver)
 const recorded=structuredClone(p.finished)
 // Later contractual income/value changes cannot alter the recorded score.
 p.cash+=1000000;assert.deepEqual(p.finished,recorded)
 get('detail').close();s.phase='roll';q.pos=29;q.laps=39;q.cash=500000;g.render()
 g.roll([2,3]);get('detail').querySelectorAll('button').find(b=>b.textContent==='Continue').gameAction()
 assert(q.finished);assert(s.gameOver)
 assert(q.finished.netWorth>p.finished.netWorth&&p.cash>q.cash)
 assert.equal(s.gameOver.ranking[0],1)
 assert.deepEqual(p.finished,recorded)
}
// CPU-only tail continues with a real human receipt owner, in deterministic
// bounded chunks. The owner cannot perform an ordinary human action.
{
 const {g,session,get}=client('TAIL0001',1,false,40,'066eb')
 const s=g.state;s.phase='roll';s.turn=2
 for(const p of s.players.slice(0,2)){p.turns=40;p.finished={netWorth:p.cash,cash:p.cash,debt:0,assets:0,passive:0,laps:p.laps,turns:40}}
 get('detail').close();g.render();session.base=structuredClone(s)
 assert(session.cpuTail())
 await assert.rejects(session.execute([[0,[]]]),/Computer turns continue automatically/)
 const cmd={cpuContinue:true}
 const result=await session.execute(cmd)
 assert.equal(result.actor,0)
 assert(s.players[2].turns>0)
 assert(!s.gameOver,'CPU chunk should yield before 40 turns')
 assert(session.cpuTail())
 const expected=structuredClone(s)
 await session.restore();await session.execute(cmd)
 assert.deepEqual(g.state,expected,'Deterministic CPU continuation')
 await assert.rejects(session.execute({cpuContinue:true,other:true}),/Action rejected/)
}
// Settings use one mode selector, with saved setting IDs retained.
assert(!source.includes('function applyPreset'))
const html=read('index.html')
assert(!html.includes('id="familyPreset"'))
assert.equal([...html.matchAll(/name="win-choice" value=/g)].length,4)
assert.match(html,/#prefs #winMode\{display:none!important\}/)

// New rooms store a stable bundle size; existing rooms retain the 1% rule.
// Use the real engine to land, purchase, auction existing shares, and sell.
for(const [build,length,unit] of [['066eb',10,1],['066ec',10,5],['066ec',20,2],['066ec',40,1]]){
 const {g,session,get}=client('EQUITY27',0,false,length,build,'laps')
 const s=g.state,a=g.board[35],p=s.players[0],q=s.players[1]
 assert.equal(s.shareUnit||1,unit);assert.equal(g.businessValue(s,a),3000000/unit)
 s.turn=0;s.phase='purchase';s.pending=a.id;p.cash=3000000;q.cash=3000000
 assert(g.buyStake(s,p,a,1))
 assert.equal(g.ownership(s,a.id)[0],unit)
 assert.equal(g.remainingShares(s,a),100/unit-1)
 assert.equal(g.portion(s,p,a.id,g.assetIncome(s,a)-g.assetCost(s,a)),1950)
 s.turn=1;s.phase='roll';q.pos=g.spaceAt(s,(g.trackIndex(s,a.id)+60-3)%60)
 g.roll([1,2])
 assert.equal(s.phase,build==='066ec'?'purchase':'end')
 if(build!=='066ec')continue
 assert.equal(s.pending,a.id)
 assert(g.buyStake(s,q,a,1));assert.equal(g.ownership(s,a.id)[1],unit)
 assert.equal(s.owners[a.id],0);assert.equal(p.assets.length,1);assert.equal(q.assets.length,1)
 // A competitive later auction may award several units without overwriting earlier holdings.
 s.turn=1;s.phase='purchase';s.pending=a.id;session.random=()=>0
 g.startAuction('open')
 const lot=s.auction.units;assert(lot>=2);assert(lot*unit<=10)
 const bidder=s.auction.bidder,other=1-bidder,cost=s.auction.reserve
 assert(g.auctionAction(cost));assert(g.auctionAction(null))
 assert.equal(s.stakes[a.id][bidder],1+lot);assert.equal(s.stakes[a.id][other],1)
 assert.equal(s.players[bidder].assets.filter(id=>id===a.id).length,1)
 assert.equal(s.owners[a.id],0)
 // Reach full ownership legally, reject further purchases; majority follows percent, not unit count.
 s.turn=0;s.phase='roll';p.cash=10000000
 const available=g.remainingShares(s,a);assert(g.buyStake(s,p,a,available))
 assert.equal(g.remainingShares(s,a),0);assert(g.controls(s,p,a))
 assert.equal(Object.values(g.ownership(s,a.id)).reduce((n,x)=>n+x,0),100)
 assert(!g.shareQuote(s,q,a,1).allowed)
 const old=p.cash;assert(g.sellStake(s,p,a,1));assert(p.cash>old);assert.equal(g.remainingShares(s,a),1)
 // Blind auction of the final bundle must not replace either shareholder.
 s.phase='purchase';s.pending=a.id;g.startAuction('blind');assert.equal(s.auction.units,1)
 const before={...s.stakes[a.id]},winner=s.auction.bidder,price=s.auction.reserve
 assert(g.auctionAction(price));assert(g.auctionAction(null))
 assert.equal(s.stakes[a.id][winner],before[winner]+1);assert.equal(s.stakes[a.id][1-winner],before[1-winner])
 assert.equal(g.remainingShares(s,a),0)
}
console.log('Share size, partial ownership landing, multi-unit auctions, limits, sales and legacy rules passed.')

// New games require a real landing offer for all direct share purchases.
{
 const {g,session,get}=client('LANDONLY',0,false,10,'066ee','laps')
 const s=g.state,a=g.board[35],b=g.board[39],p=s.players[0],q=s.players[1]
 assert(s.rules34);assert(s.rules27);assert.equal(s.shareUnit,5)
 p.cash=q.cash=3000000;s.turn=0;s.phase='roll';s.doubles=0
 const land=(player,asset,dice=[1,2])=>{
  s.phase='roll';s.doubles=0;s.pending=null;player.pos=g.spaceAt(s,(g.trackIndex(s,asset.id)+60-dice[0]-dice[1])%60);g.roll(dice)
 }
 const before=structuredClone(s)
 assert(!g.buyStake(s,p,a,1));assert(!g.buyStake(s,p,a,1,true));assert.deepEqual(s,before)
 land(p,a);assert.equal(s.phase,'purchase');assert.equal(s.pending,a.id)
 assert(!g.buyStake(s,p,b,1));assert(g.buyStake(s,p,a,2));assert.equal(g.ownership(s,a.id)[0],10)
 s.phase='roll';s.doubles=0
 // Standing on the square from last turn is not a fresh landing.
 assert.equal(p.pos,a.id);assert(!g.buyStake(s,p,a,1));assert(!g.buyStake(s,p,a,1,true))
 assert(!g.opportunities(p).some(o=>o.id.startsWith('shares')))
 g.detail(a);const buttons=get('detail').querySelectorAll('button')
 assert(buttons.filter(x=>/^Buy shares/.test(x.textContent)).length===2)
 assert(buttons.filter(x=>/^Buy shares/.test(x.textContent)).every(x=>x.disabled))
 assert(buttons.some(x=>x.textContent==='Sell shares'&&!x.disabled));get('detail').close()
 s.turn=1;assert(!g.buyStake(s,q,a,1));assert(!g.opportunities(q).some(o=>o.id.startsWith('shares')))
 land(q,a);assert.equal(s.pending,a.id);assert(g.shareQuote(s,q,a,1,true).allowed)
 assert(g.buyStake(s,q,a,1,true));assert(q.loans.some(l=>l.asset===a.id&&l.balance>0));assert.equal(g.ownership(s,a.id)[1],5)
 assert.equal(s.phase,'end');assert(!g.buyStake(s,q,a,1))
 // Doubles setting remains authoritative.
 s.settings.buyOnDoubles=false;land(q,a,[2,2]);assert.equal(s.phase,'roll');assert(!g.buyStake(s,q,a,1))
 s.settings.buyOnDoubles=true;land(q,a,[2,2]);assert.equal(s.phase,'purchase')
 assert(g.buyStake(s,q,a,1));assert.equal(s.phase,'roll');assert(!g.buyStake(s,q,a,1))
 // Later landing can trigger the established auction process.
 land(q,a);session.random=()=>0;g.startAuction('open');assert(s.auction)
 const bidder=s.auction.bidder,prior=s.stakes[a.id][bidder]||0,lot=s.auction.units
 assert(g.auctionAction(s.auction.reserve));assert(g.auctionAction(null));assert.equal(s.stakes[a.id][bidder],prior+lot)
 s.turn=0;s.phase='roll';s.doubles=0;assert(g.sellStake(s,p,a,1))
 land(p,a);assert(g.buyStake(s,p,a,g.remainingShares(s,a)));assert.equal(g.remainingShares(s,a),0)
 land(q,a);assert.notEqual(s.phase,'purchase')
 const saved=structuredClone(s);g.state=saved;assert(g.state.rules34)
 // Local new-game setup uses the same rule without changing its saved-state format.
 let n=0;g.prepareOpening(saved,()=>((n++%6)+.1)/6);assert(saved.rules34)
}
await game('LANDCPU1',2,true,5,'066ee','laps')
console.log('Landing-only direct shares, existing shareholders, auctions, doubles and CPU replay passed.')

// First investment requires a landing for each player, but current shareholders can add to it before rolling.
{
 const {g,get,session}=client('TOPUP035',0,false,10,'066ef','laps')
 const s=g.state,a=g.board[35],b=g.board[39],p=s.players[0],q=s.players[1]
 assert(s.rules34&&s.rules35);assert.equal(s.regionalRoute,'compass-court')
 p.cash=q.cash=3000000;s.turn=0;s.phase='roll';s.doubles=0
 const land=(player,asset)=>{
  s.phase='roll';s.doubles=0;s.pending=null;player.pos=g.spaceAt(s,(g.trackIndex(s,asset.id)+60-3)%60);g.roll([1,2])
 }
 assert(!g.buyStake(s,p,a,1));assert(!g.buyStake(s,p,a,1,true))
 land(p,a);assert(g.buyStake(s,p,a,1));assert.equal(g.ownership(s,a.id)[0],5)
 assert(!g.buyStake(s,p,a,1)); // no buying after a completed move
 s.phase='roll';p.pos=b.id
 assert(g.opportunities(p).some(o=>o.id==='shares'+a.id));assert(!g.opportunities(p).some(o=>o.id==='shares'+b.id))
 g.detail(a);let buttons=get('detail').querySelectorAll('button')
 assert(buttons.filter(x=>/^Buy shares/.test(x.textContent)).every(x=>!x.disabled));get('detail').close()
 assert(g.buyStake(s,p,a,1));assert.equal(s.phase,'roll');assert.equal(g.ownership(s,a.id)[0],10)
 assert(g.shareQuote(s,p,a,1,true).allowed);assert(!g.buyStake(s,p,b,1))
 assert(!g.buyStake(s,q,a,1));s.doubles=1;assert(!g.buyStake(s,p,a,1));s.doubles=0
 s.turn=1;q.pos=a.id
 assert(!g.opportunities(q).some(o=>o.id==='shares'+a.id))
 assert(!g.buyStake(s,q,a,1));assert(!g.buyStake(s,q,a,1,true))
 g.detail(a);buttons=get('detail').querySelectorAll('button')
 assert(buttons.filter(x=>/^Buy shares/.test(x.textContent)).every(x=>x.disabled));get('detail').close()
 land(q,a);assert(g.buyStake(s,q,a,1));assert.equal(g.ownership(s,a.id)[1],5)
 s.phase='roll';q.pos=b.id;assert(g.buyStake(s,q,a,1,true));assert(q.loans.some(l=>l.asset===a.id&&l.balance>0))
 // Sell all of the first player's holding; access is lost even though the other investor remains.
 s.turn=0;assert(g.sellStake(s,p,a,2));assert(!p.assets.includes(a.id));assert(g.remainingShares(s,a)>0)
 assert(!g.buyStake(s,p,a,1));assert(!g.opportunities(p).some(o=>o.id==='shares'+a.id))
 land(p,a);assert(g.buyStake(s,p,a,1))
 // Auction winner also becomes a shareholder; no board position requirement for the top-up.
 land(p,b);session.random=()=>0;g.startAuction('open')
 const bidder=s.auction.bidder;assert(g.auctionAction(s.auction.reserve));assert(g.auctionAction(null))
 s.turn=bidder;s.phase='roll';s.doubles=0;assert(g.buyStake(s,s.players[bidder],b,1))
 const saved=structuredClone(s);g.state=saved;assert(saved.rules35)
 let n=0;g.prepareOpening(saved,()=>((n++%6)+.1)/6);assert(saved.rules35)
}
await game('TOPUPCPU',2,true,5,'066ef','laps')
console.log('Shareholder-only top-ups, initial landing, finance, sale of all shares, auction eligibility and replay passed.')

// Court relocation preserves old rooms and requires nearly a full circuit to Payday.
for(const build of ['066ec','066ed']){
 const {g,session}=client('COURT028',0,false,20,build,'laps')
 const s=g.state,p=s.players[0];s.turn=0;s.phase='roll';p.pos=g.spaceAt(s,5);p.laps=3;s.doubles=2
 const cash=p.cash;g.roll([2,2])
 assert.equal(p.pos,45);assert.equal(p.laps,3);assert.equal(p.cash,cash)
 assert.equal(g.trackIndex(s,45),build==='066ed'?15:45)
 assert.equal(g.trackIndex(s,15),build==='066ed'?45:15)
 // Release without collecting a second Payday. Largest possible roll cannot reach it.
 delete p.prison;s.phase='roll';s.doubles=0;g.roll([6,6]);assert.equal(p.laps,3)
 // A summons halts at the actual Court corner, not the old location.
 s.phase='roll';s.doubles=0;s.hearing=null;p.summons=true;p.pos=g.spaceAt(s,g.trackIndex(s,45)-2)
 g.roll([1,2]);assert.equal(p.pos,45);assert(p.courtTrial);assert.equal(p.laps,3)
}
await game('COURTNEW',1,true,5,'066ed','laps')

// The switcher uses only the existing replay actions, and preserves Development.
{
 const {g,session,get,buttons,fields,value}=client('NAVPROP1',0,false,20,'066ed','laps')
 session.uid='A';session.allowed=()=>true;session.hint=()=>{};session.display=()=>{};session.fail=e=>{throw e}
 const s=g.state,p=s.players[0];s.turn=0;s.phase='roll';p.assets=[1,16,19];p.cash=500000;s.owners={1:0,16:0,19:0}
 session.base=structuredClone(s);session.confirmed=structuredClone(s);g.render()
 const d=get('detail'),title=()=>d.children.find(x=>x.tagName==='H2').textContent
 const bar=()=>d.children.find(x=>x.className==='property-navigator')
 await session.browseProperty(1,'Development')
 assert.equal(title(),g.propertyName(g.board[1]));assert.equal(session.path.length,2)
 assert(buttons().some(b=>b.textContent==='Install upgrade'))
 await bar().children[2].onclick();assert.equal(title(),g.propertyName(g.board[16]));assert.equal(session.path.length,2)
 await bar().children[0].onclick();assert.equal(title(),g.propertyName(g.board[1]))
 await bar().children[1].children[1].children[2].onclick();assert.equal(title(),g.propertyName(g.board[19]));assert.equal(session.path.length,2)
 const path=structuredClone(session.path);await session.restore();await session.execute(path)
 assert.equal(title(),g.propertyName(g.board[19]));assert.deepEqual(g.state.players,session.base.players)
 const upgrade=buttons().find(b=>b.textContent==='Install upgrade'&&!b.disabled)
 assert(upgrade);session.invoke(upgrade)
 assert(d.children.some(x=>x.textContent.includes(g.propertyName(g.board[19]))))
 d.close();session.path=[];g.inspect('Property',1)
 const reader=get('reader'),rbar=reader.children.find(x=>x.className==='property-navigator')
 rbar.children[2].onclick();assert.equal(reader.children.find(x=>x.tagName==='H2').textContent,g.propertyName(g.board[16]));assert.equal(session.path.length,0)
}
console.log('Court corner, summons, deterministic replay and property browsing passed.')

// Career guidance uses the same engine calculations across all 20 roles.
{
 const {g,get}=client('FOCUS036',0,false,20,'066f0','laps');
 const old=client('FOCUSOLD',0,false,20,'066ef','laps').g;
 assert(g.state.rules36&&g.state.rules35);assert(!old.state.rules36)
 const settings={careerMode:true},snapshot=structuredClone(g.state);
 const flatten=node=>[node.textContent,...node.children.flatMap(flatten)].join(' ');
 get('careerMode').checked=true;
 for(let career=0;career<20;career++){
  const local=g.careerProfile({career}),copy=flatten(local);
  for(const heading of ['Annual salary','Cash left each Payday','Promotions','Risk of losing pay','Starting a business','Salary increase','Training fee','The game checks automatically at Payday','Compare career focuses'])assert(copy.includes(heading),heading);
  assert.equal(local.querySelectorAll('select,input').length,0);assert.equal(local.querySelectorAll('button').length,0);
  const stages=g.promotionStages(career);
  for(const r of stages){assert(r.raise>0);assert(r.netRaise>0)}
  const p={career,careerLevel:1,laps:6,serviceYears:6},base=g.careerPay(p,7,settings);
  const rows=g.careerFocusForecast(career,p);
  assert.equal(rows.length,3);assert.equal(new Set(rows.map(r=>r.gross)).size,3)
  assert.equal(new Set(rows.map(r=>r.risk)).size,3);
  for(let i=0;i<3;i++){
   const r=rows[i],focused={...p,specialisation:i},actual=g.careerPay(focused,7,settings);
   for(const key of ['gross','net','risk','loss','professional'])assert.equal(r[key],actual[key]);
   assert.equal(actual.net,actual.gross-actual.tax-actual.professional-actual.living);
   const initial={...focused,careerLevel:0};assert.deepEqual(g.careerPay(initial,7,settings),g.careerPay({...initial,specialisation:undefined},7,settings));
   assert.deepEqual(g.careerPay(focused,7,{careerMode:false}),g.careerPay(p,7,{careerMode:false}));
   const legacy=old.careerPay(focused,7,settings);
   assert.deepEqual(legacy,g.careerPay(focused,7,settings,false));
   if(career!==5)assert.deepEqual(legacy,old.careerPay(p,7,settings));
   if(r.type==='Steady pay'){assert(r.gross<base.gross);assert(r.risk<base.risk);assert(r.loss<base.loss)}
   if(r.type==='Higher pay, higher risk'){assert(r.gross>base.gross);assert(r.risk>base.risk);assert(r.loss>base.loss);assert(r.professional>base.professional)}
   if(r.type==='Balanced')assert.equal(r.net,base.net)
  }
 }
 assert.deepEqual(g.state,snapshot);
 const local=structuredClone(g.state);let n=0;g.prepareOpening(local,()=>((n++%6)+.1)/6);assert(local.rules36);
}
await game('FOCUSCPU',2,true,5,'066f0','laps')
console.log('All 20 career summaries, 60 focus forecasts, promotion increases, equal pay, legacy calculations and new room replay passed.')

await game('TAKECPU1',2,true,5,'066f1','laps')

// A mid-game CPU takeover must be an immutable replay action, not a new player.
{
 const make=()=>client('TAKEOVER',2,true,5,'066f1','laps'),a=make(),b=make(),history=[];
 async function commit(cmd,claim=null){
  const t=a.session;
  await t.restore();
  const result=await t.execute(cmd);
  const m={rev:t.rev+1,command:JSON.stringify(cmd),by:t.r.members[t.actor],next:t.r.members[result.actor],finished:!!t.s.gameOver,...(claim?{claim}:{})};
  await t.apply(m);await b.session.apply(m);history.push(m);
  assert.deepEqual(t.s,b.g.state);
 }
 async function hostTurn(){
  for(let n=0;n<400;n++){
   if(a.session.actor===0&&a.g.seatChangeSafe(a.g.state)&&!a.session.chain.length)return;
   assert(!a.g.state.gameOver,'Host must have a safe turn');
   await commit(await a.move());
  }
  assert.fail('No safe host turn');
 }
 await hostTurn();
 // Advance into the game before the new human takes the computer.
 for(let i=0;i<12;i++)await commit(await a.move());
 await hostTurn();
 const index=2,before=structuredClone(a.g.state.players[index]);
 const profile={name:'New human',gender:'female',skin:3};
 const cmd={seatChange:{index,cpu:false,profile}};
 await commit(cmd,{seat:'CPU0',key:'AAAAAAAAAA',profile});
 assert.deepEqual(a.g.state.players[index],{...before,cpu:false,name:profile.name,gender:profile.gender,skin:profile.skin,claimedHuman:true});
 await commit({seatChange:{index:1,cpu:true,profile:null}});
 assert(a.g.state.players[1].cpu);
 let acted=false;
 for(let i=0;i<35&&!acted;i++){
  if(a.session.actor===index)acted=true;
  await commit(await a.move());
 }
 assert(acted,'New human gets a turn');
 await hostTurn();
 const paused=structuredClone(a.g.state.players[1]);
 await commit({seatChange:{index:1,cpu:false,profile:null}});
 assert.deepEqual(a.g.state.players[1],{...paused,cpu:false});
 const c=make();for(const m of history)await c.session.apply(m);
 assert.deepEqual(c.g.state,a.g.state);
 const state=structuredClone(a.g.state);
 state.auction={};assert(!a.g.seatChangeSafe(state));assert(!a.g.changeSeat(state,2,true));
 assert(!a.g.changeSeat(a.g.state,3,false,{name:'',gender:'male',skin:2}));
 console.log('Mid-game CPU claim, pause/restore, incoming human turn, blocked auction and cold replay passed.');
}

await game('PENNY040',2,true,5,'066f2','laps')
await game('AUCTION45',2,false,5,'066f3','rounds')
await game('LIFE0053',2,false,4,'066f4','laps')
await game('GOV0054A',2,false,4,'066f5','laps')
await game('OPP0055A',2,false,4,'066f6','laps')
await game('GEO0056A',2,false,4,'066f7','laps')
await game('GEO0057A',2,false,4,'066f8','laps')
await game('INF0058A',2,false,4,'066f9','laps')
await game('COURT063',2,false,4,'066fa','laps')
await game('CARDS068',2,false,4,'066fb','laps')
await game('SMART069',2,false,4,'066fc','laps')
// Optional full-length six-human deterministic replay; no Firebase traffic.
if(process.env.DD_LONG_TRAFFIC_TEST==='1')await game('BUDGET64',0,true,40,'066fa','laps',6)

{
 const {g}=client('PENNYQA1',0,false,20,'066f2','laps')
 const state=g.state,p=state.players[0];state.turn=0;state.phase='roll';state.doubles=0;p.cash=80000;p.laps=1
 const before=JSON.stringify(state),context={}
 const second=g.assistantAnswer('Should I get a second job?',state,0,context)
 assert.match(second,/I would consider taking the second job/);assert.match(second,/burnout risk/i)
 assert.match(g.assistantAnswer('What about fatigue?',state,0,context),/Fatigue/)
 assert.match(g.assistantAnswer('Should I invest after Payday?',state,0,context),/Projected cash after Payday/)
 assert.match(g.assistantAnswer('Should I change my lifestyle?',state,0),/modest:.*ordinary setback risk/)
 assert.match(g.assistantAnswer('Should I get a second job?',state,0,{},'rules'),/Rules only/)
 assert.match(g.assistantAnswer('Should I get a second job?',state,0,{},'off'),/disabled/)
 assert.equal(JSON.stringify(state),before)
 // Stake units in short games are larger than a single percent.
 const a=g.board.find(a=>a.id===35)
 p.assets=[a.id];state.owners[a.id]=0;state.stakes={[a.id]:{0:3}};state.shareUnit=5
 const strategy={};
 const initial=g.assistantAnswer('What should my strategy be from now on at this point in the game',state,0,strategy);
 const why=g.assistantAnswer('Explain why I should be looking to invest over something else why',state,0,strategy);
 assert.notEqual(why,initial);assert.match(why,/reason to consider|cannot find an affordable/);assert.match(why,/return, timing and liquidity/);
 assert.match(g.assistantAnswer('You repeated yourself',state,0,strategy),/You’re right/);
 const follow={}
 assert.match(g.assistantAnswer('Should I buy more shares?',state,0,follow),/You own 15%/)
 assert.match(g.assistantAnswer('How much more do I need?',state,0,follow),/40 more percentage points/)
 p.assets=[];state.owners={};state.stakes={};p.cash=0;state.players[1].cash=0
 const land=g.board[2];state.phase='purchase';state.pending=land.id;p.pos=land.id
 assert.equal(g.purchaseLoanOptions(p,land).length,0)
 assert.equal(g.skipUnavailablePurchase(state,p,land),true);assert.equal(state.phase,'end')
 state.phase='purchase';state.pending=land.id;p.cash=land.price
 assert.equal(g.skipUnavailablePurchase(state,p,land),false)
 p.cash=0;state.players[1].cash=0
 const old=g.propertyArt(land).innerHTML;state.landUses={[land.id]:'parking'}
 assert.notEqual(old,g.propertyArt(land).innerHTML);assert.match(g.propertyArtDescription(state,land),/Vehicle parking/)
 state.landUses={};state.upgrades={};state.minorImprovements={}
 for(const prop of g.board.filter(x=>x.price&&x.max>0)){
  const base=g.completedArt(state,prop,'base');state.upgrades[prop.id]=1
  assert.notEqual(g.completedArt(state,prop,'base'),base,prop.name);delete state.upgrades[prop.id]
 }
 state.minorImprovements[land.id]=[['Fencing']];assert.match(g.propertyArtDescription(state,land),/Fencing/)
 console.log('Penny decision intents, follow-up context, access modes, privacy, affordability, objective skip and artwork progression passed.')
}

// The accommodation UI reuses the legacy select and canonical confirmation;
// its first-time opportunities are presentation-only even in old rooms.
{
 const {g,session,get,buttons,fields}=client('RENTAL45',0,false,20,'066f2','rounds')
 const s=g.state,p=s.players[0],home=g.board.find(a=>a.type==='home'&&/rental/i.test(a.name)),section=g.board.find(a=>a.type==='land')
 assert(home&&section)
 s.turn=0;s.phase='roll';s.doubles=0;p.cash=1000000;p.laps=0;p.assets=[home.id];s.owners[home.id]=0
 assert(g.accommodationOpportunities(p).some(o=>o.id==='rental-ready-'+home.id))
 s.minorImprovements={[home.id]:[g.accommodationUpgrades[0]]}
 const extra=g.accommodationOpportunities(p).find(o=>o.asset===home.id);assert(extra?.id.startsWith('rental-first'))
 assert(!g.opportunities(p).some(o=>o.id.startsWith('rental')),'legacy action list stays unchanged')
 session.replaying=false
 // Session.tap sets preview during the live canonical navigation callback.
 session.preview=true;g.opportunityPanel();session.preview=false
 const firstRow=get('detail').querySelectorAll('button').find(b=>b.textContent.includes('Choose accommodation type'))
 assert(firstRow&&!firstRow.gameAction,'initial choice is presentation only')
 assert(!buttons().includes(firstRow))
 const dialog=get('detail'),beforeDismiss=JSON.stringify(s),actions=buttons(),fieldOrder=fields()
 const row=dialog.querySelectorAll('*').find(r=>r.children.includes(firstRow))
 const close=row.children.find(b=>b.className==='op-dismiss-control')
 const display=[...g.opportunities(p),...g.accommodationOpportunities(p)]
 assert(close&&!close.gameAction)
 close.onclick()
 assert(row.classList.contains('op-dismissed'));assert(!row.hidden)
 assert.deepEqual(buttons(),actions);assert.deepEqual(fields(),fieldOrder)
 assert(g.dismissedOpportunityIds(g.opportunityDismissKey(p)).has(extra.id))
 assert(JSON.parse(storage.getItem(g.opportunityDismissKey(p))).includes(extra.id),'preference survives refresh')
 assert(!g.dismissedOpportunityIds(g.opportunityDismissKey(s.players[1])).has(extra.id))
 assert.equal(JSON.stringify(s),beforeDismiss,'dismiss does not mutate game state')
 dialog.querySelectorAll('button').find(b=>b.textContent==='Dismiss all').onclick()
 assert.equal(g.opportunityLabel(p,display),'My opportunities (dismissed)')
 assert.equal(dialog.querySelectorAll('*').filter(r=>r.classList.contains('op-dismissed')).length,display.length)
 assert.deepEqual(buttons(),actions);assert.deepEqual(fields(),fieldOrder)
 assert.equal(JSON.stringify(s),beforeDismiss)
 dialog.close();g.opportunityPanel()
 assert.equal(dialog.querySelectorAll('*').filter(r=>r.classList.contains('op-dismissed')).length,display.length,'dismissal survives reopening')
 dialog.querySelectorAll('button').find(b=>b.textContent==='Restore').onclick()
 assert.equal(dialog.querySelectorAll('*').filter(r=>r.classList.contains('op-dismissed')).length,display.length-1)
 dialog.querySelectorAll('button').find(b=>b.textContent==='Restore all').onclick()
 assert.equal(dialog.querySelectorAll('*').filter(r=>r.classList.contains('op-dismissed')).length,0)
 assert.equal(g.dismissedOpportunityIds(g.opportunityDismissKey(p)).size,0)
 dialog.close()
 // A read-only watching panel supports the same dismiss/restore actions without recording a move.
 const reader=get('reader');g.opportunityRows(reader,p,[],[extra],false)
 reader.querySelectorAll('button').find(b=>b.textContent==='Dismiss all').onclick()
 assert(g.dismissedOpportunityIds(g.opportunityDismissKey(p)).has(extra.id))
 assert(reader.querySelectorAll('button').every(b=>!b.gameAction))
 reader.querySelectorAll('button').find(b=>b.textContent==='Restore all').onclick()
 assert.equal(g.dismissedOpportunityIds(g.opportunityDismissKey(p)).size,0)
 assert.equal(JSON.stringify(s),beforeDismiss)
 console.log('Individual/bulk opportunity dismissal, restore, reopen, seat isolation and unchanged recorded actions passed.')

 let browsed;session.allowed=()=>true;session.browseProperty=async(id,tab)=>{browsed=[id,tab]}
 await g.openAccommodationOpportunity(extra,p);assert.deepEqual(browsed,[home.id,'Management'])
 session.replaying=true
 const before=structuredClone(s)
 session.preview=true;g.detail(home,'Management');session.preview=false
 const select=fields().find(f=>f.tagName==='SELECT'&&f.children.some(o=>/Holiday accommodation/.test(o.textContent)))
 const confirm=buttons().find(b=>b.textContent==='Confirm rental choice')
 assert(select&&confirm);assert(confirm.disabled,'unchanged choice is disabled on the live UI')
 const capacity=g.rentalCapacity(s,home),long=g.rentalTerms(s,home,0),holiday=g.rentalTerms(s,home,1)
 assert.equal(long.income,g.assetIncome(s,home));assert(holiday.income<long.income);assert(holiday.visitor>0);assert.equal(holiday.fee,0)
 select.value=capacity;select.onchange();assert.equal(confirm.disabled,false)
 confirm.gameAction();assert.equal(s.rentals[home.id].mode,'holiday');assert.equal(s.rentals[home.id].until,2);assert.equal(p.cash,before.players[0].cash)
 assert.match(g.rentalConfirmation(before,s,0),/Accommodation updated successfully/);assert.equal(g.rentalConfirmation(s,s,0),null)
 assert.equal(g.rentalConfirmation(before,s,1),null)
 assert.match(g.rentalCurrentText(s,p,home),/2 more Paydays/)
 assert(!g.opportunities(p).some(o=>o.id.startsWith('rental')),'locked choices cannot appear as actionable')
 p.laps=2;assert(g.opportunities(p).some(o=>o.id.startsWith('rental')))
 const fee=Math.round(g.assetValue(s,home)*.02),cash=p.cash
 session.preview=true;g.detail(home,'Management');session.preview=false
 const sel2=fields().find(f=>f.tagName==='SELECT'&&f.children.some(o=>/Holiday accommodation/.test(o.textContent)))
 const confirm2=buttons().find(b=>b.textContent==='Confirm rental choice');assert(confirm2.disabled)
 sel2.value=0;sel2.onchange();assert(!confirm2.disabled);confirm2.gameAction()
 assert.equal(s.rentals[home.id].mode,'long');assert.equal(s.rentals[home.id].until,5);assert.equal(p.cash,cash-fee)
 const quoteBefore=JSON.stringify(s),context={}
 const answer=g.assistantAnswer('Compare accommodation types at '+g.propertyName(home),s,0,context)
 assert.match(answer,/Long-term rental/);assert.match(answer,/Holiday accommodation/);assert.match(answer,/Change fee/);assert.match(answer,/Wait 3 more Payday/);assert.equal(JSON.stringify(s),quoteBefore)
 assert.match(g.assistantAnswer('What about the commitment?',s,0,context),/commitment/i)
 const rules=g.assistantAnswer('What is holiday accommodation?',s,0,{},'rules')
 assert.match(rules,/Rules only/);assert(!rules.includes(g.propertyName(home)))
 p.assets.push(section.id);s.owners[section.id]=0;p.laps=5
 assert(!g.accommodationOpportunities(p).some(o=>o.asset===section.id))
 s.upgrades={[section.id]:2};assert(g.accommodationOpportunities(p).some(o=>o.asset===section.id&&o.id.startsWith('rental-first')))
 // A later shareholder can control a business without altering the original owner index.
 const a=g.board[5];s.shareUnit=1;s.owners[a.id]=0;s.stakes={[a.id]:{0:10,1:60}};p.assets.push(a.id);s.players[1].assets.push(a.id)
 const holdings=g.ownershipEntries(s,a.id);assert.deepEqual(holdings,[{seat:1,percent:60},{seat:0,percent:10}])
 assert.equal(g.ownershipMarker(s,a).children.length,2);assert.match(g.ownershipMarker(s,a).children[0].className,/majority/)
 assert(!g.ownershipMarker(s,a).children[1].className.includes('majority'))
 assert.match(g.ownershipSummary(s,a),/60% \(control\)/);assert.match(g.ownershipSummary(s,a),/30% available/)
 s.stakes[a.id]={0:40,1:40};assert(g.ownershipMarker(s,a).children.every(dot=>!dot.className.includes('majority')))
 assert.match(g.ownershipSummary(s,a),/No controlling shareholder/)
 s.stakes[a.id]={0:20};assert.equal(g.ownershipMarker(s,a).children.length,1)
 assert.equal(s.owners[a.id],0,'rendering holdings never mutates ownership')
 console.log('Accommodation eligibility, free and paid changes, confirmation, Penny, and real shareholder markers passed.')
}
// Verify the unchanged canonical tile → Management → existing select → Confirm
// path, including an old harmless no-change click. No additional recorded fields.
{
 const {g,session,get,buttons,fields,value}=client('RENTREPL',0,false,20,'066f2','rounds')
 Object.defineProperty(Element.prototype,'options',{configurable:true,get(){return this.children.map(x=>({value:String(x.value),disabled:x.disabled}))}})
 Element.prototype.dispatchEvent=function(e){this['on'+e.type]?.(e)}
 const a=g.board.find(x=>x.type==='home'&&/rental/i.test(x.name)),s=g.state,p=s.players[0]
 s.turn=0;s.phase='roll';s.doubles=0;p.cash=1000000;p.assets=[a.id];s.owners[a.id]=0;s.minorImprovements={[a.id]:[g.accommodationUpgrades[0]]}
 g.render()
 const initial=structuredClone(s),path=[]
 const record=(b,invoke=true)=>{assert(b&&!b.disabled);path.push([buttons().indexOf(b),fields().map(value)]);if(invoke)assert.equal(session.invoke(b),undefined)}
 record(buttons().find(b=>b.dataset.space===a.id))
 record(buttons().find(b=>b.textContent==='Management'))
 const confirm=buttons().find(b=>b.textContent==='Confirm rental choice')
 record(confirm) // legacy no-op is valid within an old recorded sequence
 const select=fields().find(f=>f.tagName==='SELECT'&&f.children.some(o=>/Holiday accommodation/.test(o.textContent)))
 select.value=String(g.rentalCapacity(s,a));record(confirm,false)
 get('detail').close();g.state=structuredClone(initial);g.render()
 const result=await session.execute(path)
 assert.equal(result.actor,0);assert.equal(g.state.rentals[a.id].mode,'holiday');assert.equal(g.state.players[0].cash,p.cash)
 console.log('Legacy rental replay, including a no-change confirmation step, passed.')
}

{
 const {g,session,get}=client('STATSTST',0,false,40,'066f3')
 const s=g.state,p=s.players[0],q=s.players[1]
 s.turn=0;s.phase='roll';s.doubles=0;p.cash=1000000
 const a=g.board[55]
 p.pos=g.spaceAt(s,g.trackIndex(s,a.id)-7);q.assets=[a.id];s.owners[a.id]=1
 g.engineRoll(s,[3,4])
 const row=s.gameStats.players[0],receiver=s.gameStats.players[1]
 assert.equal(row.rolls,1);assert.equal(row.diceTotal,7);assert.equal(row.dice7,1)
 assert.equal(row.landings,1);assert(s.visitorNotice?.amount>0)
 assert.equal(row.visitorPaid,1);assert.equal(row.visitorPaidValue,s.visitorNotice.amount)
 assert.equal(receiver.visitorReceived,1);assert.equal(receiver.visitorReceivedValue,s.visitorNotice.recipients[0].amount)
 delete s.visitorNotice;s.phase='roll';p.pos=45;p.courtTrial=true;p.offence=0
 g.engineRoll(s,[1,2])
 assert.equal(row.casesHeard,1);assert.equal(row.guilty,1);assert(row.courtFines>0);assert(row.courtPaid>0)
 delete s.hearing;s.phase='roll';p.courtTrial=true
 g.engineRoll(s,[2,2]);assert.equal(row.acquitted,1);assert.equal(row.casesHeard,2);assert.equal(row.rolls,3);assert.equal(row.diceTotal,14);assert.equal(row.doubles,1)
 g.statPayday(s,p,{gross:60000,side:10000,tax:10000,living:8000,professional:1000},5000,1500,1000,500,1000,-250,200,43550)
 assert.equal(row.salary,59000);assert.equal(row.secondJob,9500);assert.equal(row.employmentLost,1500);assert.equal(row.propertyIncome,5000);assert.equal(row.ventureLoss,250);assert.equal(row.paydayNet,43550)
 const card={kind:'government',id:0},before=structuredClone(s)
 p.cards=[card];g.consumeDevelopmentCards(s,p,a,{card})
 assert.equal(row.cardsUsed,1);assert.equal(p.cards.length,0);assert.deepEqual(g.cardUseMessages(before,s),[p.name+' · Used card: '+g.decks.government[0][0]+' at '+g.propertyName(a)])
 assert.deepEqual(g.cardUseMessages(s,s),[])
 const prior=structuredClone(s);delete prior.gameStats;assert.equal(g.statLedger(prior).fromStart,false);assert.equal(g.statLedger(prior).players.length,2)
 const nav=g.propertyNavigator({assets:[1,2]},2,()=>{});assert.equal(nav.children[1].children[0].textContent,g.propertyName(g.board[2]))
 session.uid=session.r.members[0];session.confirmed=structuredClone(s)
 g.openPrivateGamePanel('Stats');const lines=get('reader').querySelectorAll('*')
 assert(lines.some(e=>e.textContent==='Average roll'));assert(lines.some(e=>e.textContent==='4.67'));assert(lines.some(e=>e.textContent==='Court fines paid'))
 console.log('Actual dice, visitor payments, court outcomes, Payday ledger, card use, legacy coverage and Stats panel passed.')
}

{
 const {g}=client('NEWLIFE3',0,false,40,'066f4')
 const state=g.state,p=state.players[0];state.turn=0;state.phase='roll';state.doubles=0;p.cash=1000000;p.career=19;p.laps=2
 assert(state.rules53)
 const life=g.deckFor(state,'life'),old=g.deckFor({...state,rules53:false},'life')
 assert.equal(life.length,30);assert.equal(old.length,20);assert.equal(g.deckFor(state,'government').length,20);assert.equal(g.deckFor(state,'opportunity').length,20)
 const categories=life.map(([name,amount,action])=>['familyChoice','travelChoice','movingChoice','extraWork','holiday','trainingCredit','insuranceOffer'].includes(action)?'choice':['neutral'].includes(action)?'neutral':['payReview','inheritance','rest','savings'].includes(action)||amount>0?'good':'bad')
 assert.deepEqual(Object.fromEntries(['good','bad','choice','neutral'].map(k=>[k,categories.filter(x=>x===k).length])),{good:10,bad:10,choice:8,neutral:2})
 assert.equal(g.deckFor(state,'life')[23][0],'Time for a holiday')
 p.fatigue=3;const cash=p.cash
 assert(g.applyLife53(state,p,23,false));assert.equal(p.fatigue,3);assert.equal(p.cash,cash)
 assert(g.applyLife53(state,p,23,true));assert.equal(p.fatigue,1);assert.equal(p.cash,cash-1500)
 assert(g.applyLife53(state,p,21));assert.equal(p.lifeEffects.restructure.until,4)
 assert(g.applyLife53(state,p,24));assert.equal(p.lifeEffects.illness.claimRate,0)
 g.schedulePersonalCover(p,'comprehensive');assert.equal(g.personalPolicy(p,p.laps).level,'none');assert.equal(g.personalPolicy(p,p.laps+1).level,'comprehensive')
 assert.equal(g.careerPay(p,3).personalInsuranceIncome,0,'cannot insure an illness after it started')
 delete p.lifeEffects.illness;delete p.lifeEffects.restructure
 p.laps=3;assert(g.applyLife53(state,p,24));assert(g.careerPay(p,4).personalInsuranceIncome>0)
 p.fatigue=2;p.sideJob=true;p.lifestyle='standard';assert.deepEqual(g.workloadProjection(p),{before:2,after:3,risk:30,overseas:false,side:true,work:1})
 p.sideJob=false;p.overseasUntil=p.laps+2;assert.equal(g.workloadProjection(p).risk,50)
 p.overseasUntil=0;assert.equal(g.workloadProjection(p).after,0)
 p.career=4;assert(!g.jobAllowed(p),'high salary cannot start extra work')
 p.career=19;assert(g.jobAllowed(p));assert(g.opportunities(p).some(o=>o.id==='insurance-review-3'))
 const a=g.board.find(x=>x.type==='home'&&x.price),b=g.board.find(x=>x.type==='land'&&x.price)
 p.assets=[a.id,b.id];state.owners[a.id]=state.owners[b.id]=0
 const terms=['basic','standard','comprehensive'].map(l=>g.propertyCoverTerms(state,a,l));assert(terms[0].premium<terms[1].premium&&terms[1].premium<terms[2].premium);assert(terms[0].excess>terms[1].excess&&terms[1].excess>terms[2].excess)
 assert.notEqual(g.propertyCoverTerms(state,b,'basic').premium,terms[0].premium)
 assert.equal(g.insuranceLevel(state,a,p.laps),'basic');g.schedulePropertyCover(state,a,'comprehensive');assert.equal(g.insuranceLevel(state,a,p.laps),'basic');assert.equal(g.insuranceLevel(state,a,p.laps+1),'comprehensive')
 // Deterministic simulated annual incidents using all actual asset definitions and tiers.
 let cases=0;const results=[]
 for(const asset of g.board.filter(x=>x.price)){
   const costs=['basic','standard','comprehensive'].map(l=>{
     const t=g.propertyCoverTerms(state,asset,l);state.insurance??={};state.insurance[asset.id]={changes:[{year:0,level:l}]}
     let incidents=0,sum=0
     for(let i=0;i<1000;i++){const e=g.repairIncident(state,asset,(i+.5)/1000);if(e){incidents++;sum+=e.net}}
     cases+=1000;const expected=sum/1000
     return {premium:t.premium,incidents,expected,combined:t.premium+t.expectedOutOfPocket}
   })
   assert(costs[0].incidents>=costs[1].incidents&&costs[1].incidents>=costs[2].incidents)
   assert(costs[0].expected>=costs[1].expected&&costs[1].expected>=costs[2].expected)
   assert(costs[0].premium<costs[1].premium&&costs[1].premium<costs[2].premium)
   assert(costs[0].combined<costs[1].combined&&costs[1].combined<costs[2].combined,'More cover trades a modest expected cost for lower exposure')
   results.push(costs)
 }
 assert(cases>100000)
 assert.match(g.assistantAnswer('How many cards are there?',state,0),/70 cards: 30 Life Events/)
 assert.match(g.assistantAnswer('What about overseas fatigue?',state,0),/burnout risk/)
 console.log('New 066f4: 30 Life Events, exact balance, decisions, effect duration, no retroactive income protection, fatigue, annual renewal, '+cases+' incident simulations, Penny verified.')
}

{
 const {g}=client('NEWGOV54',0,false,40,'066f5','laps')
 const state=g.state,p=state.players[0];state.turn=0;state.phase='event';state.doubles=0;p.laps=1;p.cash=1000000
 assert(state.rules54&&state.rules53&&state.rules45)
 assert.deepEqual(['life','government','opportunity'].map(k=>g.deckFor(state,k).length),[30,30,20])
 assert.deepEqual(Object.fromEntries(['positive','negative','decision','regional'].map(k=>[k,g.gov54Cards.filter(c=>c[5]===k).length])),{positive:8,negative:8,decision:8,regional:6})
 assert.equal(g.deckFor({...state,rules54:false},'government').length,20)
 assert.match(g.assistantAnswer('How many cards are there?',state,0),/80 cards: 30 Life Events, 30 Government Events/)
 const at=step=>g.spaceAt(state,step)
 // Backward movement can cross Payday but must not pay or add a lap.
 p.pos=at(2);let laps=p.laps;state.event={kind:'life',id:16};const rolls=g.statLedger(state).players[0].rolls||0
 assert(g.applyCard54(state,p,'life',16));assert.equal(p.pos,at(59));assert.equal(p.laps,laps);assert.equal(g.statLedger(state).players[0].rolls||0,rolls);assert.equal(state.event,null)
 // Forward travel legitimately passes Payday exactly once.
 p.pos=at(58);state.phase='event';state.event={kind:'life',id:19};assert(g.applyCard54(state,p,'life',19));assert.equal(p.pos,at(3));assert.equal(p.laps,laps+1);assert.equal(g.statLedger(state).players[0].rolls||0,rolls)
 assert.equal(state.phase,'end');assert(state.payday);assert.equal(state.event,null,'no recursive draw from travel')
 delete state.payday
 // A pending summons prevents travel. A direct court visit doesn't credit Payday.
 p.summons=true;assert(!g.card54Eligible(state,p,'life',19));delete p.summons;state.phase='event';state.event={kind:'government',id:4};laps=p.laps
 assert(g.applyCard54(state,p,'government',4));assert.equal(p.pos,45);assert.equal(p.laps,laps);assert(p.courtTrial);delete p.courtTrial;delete state.hearing
 // A regional grant enters the existing infrastructure fund; damage creates backlog.
 p.pos=at(8);const region=g.board[p.pos].region;state.councils=Array.from({length:4},()=>({fund:0,collected:0}))
 assert(g.applyCard54(state,p,'government',24));assert.equal(state.councils[region].fund,15000)
 state.councils[region].fund=1000;assert(g.applyCard54(state,p,'government',27));assert.equal(state.councils[region].backlog,14000)
 // Effects and repeated optional acceptance cannot collect overlapping rebates.
 p.cash=100000;const cash=p.cash
 assert(g.applyCard54(state,p,'government',17,false));assert.equal(p.cash,cash)
 assert(g.applyCard54(state,p,'government',17,true));assert.equal(p.cash,cash-1500);assert.equal(p.lifeEffects.heatPump.govPayment,500)
 assert(!g.applyCard54(state,p,'government',17,true));assert(g.applyCard54(state,p,'government',17,false))
 const a=g.board.find(a=>a.region===region&&a.type==='business');const baseline=g.gov54IncomeFactor(state,a)
 assert(g.applyCard54(state,p,'government',26));assert.equal(g.gov54IncomeFactor(state,a),baseline+.08)
 state.economy={year:state.govEffects[0].until,factor:1};assert.equal(g.gov54IncomeFactor(state,a),1)
 // A player without a rental never receives its insulation bill.
 p.assets=[];assert(!g.card54Eligible(state,p,'government',13))
 // Viewing travel can be declined at no cost.
 p.pos=at(10);const position=p.pos;assert(g.applyCard54(state,p,'opportunity',12,false));assert.equal(p.pos,position)
 console.log('New 066f5: exact deck distribution, movement/payday/court, regional funds and expiry, card payments and eligibility verified.')
}
{
 const {g}=client('NEWOPP55',0,false,40,'066f6','laps')
 const state=g.state,p=state.players[0]
 state.turn=0;state.phase='roll';state.doubles=0;p.laps=1;p.cash=1000000
 assert(state.rules55)
 assert.equal(g.board[43].name,'Southern Gateway Hotel')
 assert.equal(g.board[42].group,g.board[43].group)
 assert.equal(g.board[43].group,g.board[44].group)
 g.configureBoard55({...state,rules55:false});assert.equal(g.board[43].type,'life')
 g.configureBoard55(state)
 assert.equal(g.deckFor(state,'opportunity').length,20)
 assert.equal(new Set(g.deckFor(state,'opportunity').map(c=>c[0])).size,20)
 const a=g.board[1]
 p.assets=[];p.cards=[{kind:'opportunity',id:9,expires:6}]
 state.phase='purchase';state.pending=a.id
 let cash=p.cash
 assert.equal(g.opportunity55Discount(state,p,'first55',a.price,a).amount,10000)
 g.purchase(state,true);assert.equal(p.cash,cash-a.price+10000);assert(p.everProperty55);assert.equal(p.cards.length,0)
 state.phase='roll';p.cards=[{kind:'opportunity',id:2,expires:6}]
 const q=g.developmentQuote(state,p,a)
 assert.equal(q.discount.amount,Math.min(30000,Math.round((q.cost+q.discount.amount)*.20)))
 state.councils=Array.from({length:4},()=>({fund:30000,collected:0,rate:.005}))
 p.councilCredit55={action:'rates',region:a.region,asset:a.id,cap:10000,rate:.20,until:4}
 const tax=g.taxQuote(state,p,a.region),before=p.cash
 assert(tax>0);g.collectTax(state,p,a.region,tax);assert.equal(p.cash,before-tax);assert(!p.councilCredit55)
 const council=g.council55Options(state,p);assert(council.some(o=>o.kind==='rates'))
 state.phase='event';state.event={kind:'council',offered:true};assert(g.applyCouncil55(state,p,council[0]));assert(!g.applyCouncil55(state,p,council[0]))
 p.cards=[{kind:'opportunity',id:6,expires:6}];p.everStartup55=false
 const v=g.opportunity55Quote(state,p,4,false);assert.equal(v.paid,500)
 cash=p.cash;assert(g.startOpportunity55(state,p,4,false));assert.equal(p.cash,cash-500);assert.equal(p.cards.length,0)
 assert.equal(g.settleOpportunities55(state,p),0);p.laps++;assert(v.returns.includes(g.settleOpportunities55(state,p)));assert.equal(g.settleOpportunities55(state,p),0)
 state.prizeFund=59000;g.allocateIncomeTax(state,20000,p);assert.equal(state.prizeFund,60000)
 let wins=0
 for(let i=0;i<30;i++){
  state.phase='roll';state.event=null;state.doubles=0;state.prizeFund=60000;p.pos=g.spaceAt(state,(g.trackIndex(state,30)+57)%60)
  delete state.prizeNotice;g.engineRoll(state,[1,2]);assert.equal(state.event.kind,'opportunity')
  if(state.prizeNotice){assert.equal(state.prizeNotice.amount,30000);assert.equal(state.prizeFund,30000);wins++}
 }
 assert(wins>0)
 console.log('New 066f6: legacy board, new colour group, card count, cash/discounts, maturity, council application and prize independence verified.')
}

{
 const {g}=client('NEWGEO56',0,false,40,'066f7','laps'),state=g.state
 assert.equal(state.regionalRoute,'geographic');assert(state.rules55)
 const ids=Array.from({length:60},(_,i)=>g.spaceAt(state,i))
 assert.equal(new Set(ids).size,60);assert.deepEqual(ids.slice(0,3),[0,57,58])
 for(let i=0;i<ids.length;i++)assert.equal(g.trackIndex(state,ids[i]),i)
 const original=client('OLDGEO55',0,false,40,'066f6','laps').g
 assert.equal(original.state.regionalRoute,'compass-court');assert.equal(original.spaceAt(original.state,1),46)
 assert.deepEqual([15,30,45].map(i=>ids[i]),[45,30,15])
 // Crossing Payday still pays and adds exactly one lap.
 const p=state.players[0];state.turn=0;state.phase='roll';state.doubles=0;p.pos=ids[58];p.laps=0
 g.engineRoll(state,[1,2]);assert.equal(p.pos,57);assert.equal(p.laps,1);assert(state.payday)
 console.log('066f7 geographic movement, old 066f6 route, corners, identity and Payday verified.')
}

{
 const {g}=client('NEWGEO57',0,false,40,'066f8','laps'),state=g.state
 assert.equal(state.regionalRoute,'geographic-grouped');assert(state.rules55)
 const ids=Array.from({length:60},(_,i)=>g.spaceAt(state,i))
 assert.deepEqual(ids.slice(0,15),[0,57,58,48,56,55,54,59,52,51,49,50,53,47,46])
 for(let i=0;i<60;i++)assert.equal(g.trackIndex(state,ids[i]),i)
 const older=client('OLDGEO56',0,false,40,'066f7','laps').g
 assert.equal(older.state.regionalRoute,'geographic')
 assert.deepEqual(Array.from({length:15},(_,i)=>older.spaceAt(older.state,i)),[0,57,58,51,49,52,54,59,55,56,53,48,47,50,46])
 const p=state.players[0];state.turn=0;state.phase='roll';state.doubles=0;p.pos=ids[58];p.laps=0
 g.engineRoll(state,[1,2]);assert.equal(p.pos,57);assert.equal(p.laps,1);assert(state.payday)
 console.log('066f8 grouped route, previous 066f7 room and Payday verified.')
}

{
 const {g}=client('INFTEST58',0,false,40,'066f9','laps'),state=g.state
 assert(state.rules58&&state.rules55);assert.equal(state.regionalRoute,'geographic-infrastructure')
 const utility=[22,39,40,52],transport=[5,6,7,44],p=state.players[0],q=state.players[1]
 state.shareUnit=1;state.stakes={};state.owners={}
 // The API uses stable board IDs; retrieve actual assets via shipped source.
 const board=Function(source.slice(source.indexOf('const board='),source.indexOf('const initial='))+'configureBoard55({rules55:true,rules58:true});return board')()
 assert.equal(g.propertyName(board[39]),'Buller Fibre')
 for(const id of utility){state.stakes[id]={0:1,1:49};state.owners[id]=0}
 const a=board[22],baseline=g.assetCost(state,a),budget=g.tenderBudget(a,state,p),premium=g.insurancePremium(state,a)
 assert.equal(g.infrastructureControlCount(state,p,'utility'),0);assert.equal(g.infrastructureBenefits(state,a).saving,0)
 state.stakes[22][0]=51;assert.equal(g.infrastructureControlCount(state,p,'utility'),1);assert.equal(g.assetCost(state,a),baseline)
 state.stakes[39][0]=51;assert.equal(g.infrastructureBenefits(state,a).saving,.05)
 assert.equal(g.assetCost(state,a),Math.round((baseline-premium)*.95)+premium)
 state.stakes[40][0]=51;assert.equal(g.infrastructureBenefits(state,a).saving,.10)
 assert.equal(g.assetCost(state,a),Math.round((baseline-premium)*.9)+premium)
 assert.equal(g.tenderBudget(a,state,p),budget)
 state.stakes[52][0]=51;assert(g.infrastructureBenefits(state,a).larger);assert.equal(g.tenderBudget(a,state,p),Math.round(budget*1.1))
 assert.equal(g.tenderBudget(a,state,q),budget)
 for(const id of transport){state.stakes[id]={0:1};state.owners[id]=0}
 assert.equal(g.infrastructureControlCount(state,p,'transport'),0)
 state.stakes[5][0]=51;state.stakes[6][0]=51
 assert.equal(g.infrastructureBenefits(state,board[5]).saving,.05);assert.equal(g.infrastructureBenefits(state,a).saving,.10)
 state.stakes[52][0]=50;assert.equal(g.tenderBudget(a,state,p),budget)
 state.stakes[39][0]=50;assert.equal(g.infrastructureBenefits(state,a).saving,.05)
 state.stakes[40][0]=50;assert.equal(g.infrastructureBenefits(state,a).saving,0)
 assert.equal(g.assetCost(state,a),baseline)
 const copy=structuredClone(state);delete copy.rules58;assert.equal(g.infrastructureBenefits(copy,a).saving,0);assert.equal(g.assetCost(copy,a),baseline)
 assert.match(g.assistantAnswer('How do utilities work?',state,0),/Utilities · 1\/4 controlled/)
 assert.match(g.assistantAnswer('What is the infrastructure portfolio?',state,0,{},'rules'),/Rules only/)
 console.log('066f9: independent control counts, minority holdings, 5/10% operating savings, insurance unchanged, larger tenders, loss of control and Penny verified.')
}

// 0.66.59: all card art is compact inline illustration and all property art shares the board renderer.
{
 const {g}=client('ARTTEST59',0,false,40,'066f9','laps'),state=g.state
 for(const mode of [{},{rules53:true},{rules53:true,rules54:true},{rules53:true,rules54:true,rules55:true}]){
  for(const kind of ['life','government','opportunity']){
   const cards=g.deckFor(mode,kind)
   for(let id=0;id<cards.length;id++){
    const theme=g.cardTheme59(mode,kind,id),art=g.miniatureArt59(theme,id)
    assert.match(art,/<svg viewBox="0 0 220 155"/)
    assert(!/<image|<img|undefined|NaN/.test(art),kind+' '+id+' '+theme)
   }
  }
 }
 for(const kind of ['life','government','opportunity']){
  const cards=g.deckFor(state,kind),art=cards.map((_,id)=>g.eventIllustration(kind,id))
  assert(art.every(v=>v.className.includes('cardart-miniature')&&v.dataset.artTheme&&v.innerHTML.includes('<svg')))
  assert(new Set(art.map(v=>v.innerHTML)).size>=cards.length*.8,kind+' variety')
 }
 const assets=g.board.filter(a=>a.price),arts=assets.map(a=>g.propertyArt(a).innerHTML)
 assert(arts.every(v=>v.includes('<svg')&&!/<img|undefined|NaN/.test(v)&&v.includes('property-scenes-')))
 const utility=[22,39,40,52].map(id=>g.propertyArt(g.board[id]).innerHTML)
 assert.equal(new Set(utility).size,4)
 assert.match(g.propertyArt(g.board[43]).innerHTML,/property-scenes-central/)
 for(const a of g.board.filter(a=>['tax','government','life'].includes(a.type)))assert(g.eventArt(a).dataset.artTheme)
 console.log('Compact shared property artwork, illustrated decks across rule versions and four individual utility scenes passed.')
}

// 0.66.60: each event category has a single consistent, distinct board illustration.
{
 const {g}=client('ARTTEST60',0,false,40,'066f9','laps')
 const art=kind=>g.board.filter(a=>a.type===kind).map(a=>g.eventArt(a).innerHTML)
 const life=art('life'),government=art('government')
 assert(life.length>=4&&government.length>=4)
 assert.equal(new Set(life).size,1);assert.equal(new Set(government).size,1)
 assert.notEqual(life[0],government[0])
 for(const svg of [life[0],government[0]]){assert.match(svg,/<svg viewBox="0 0 120 100"/);assert(!/<image|<img|<text|undefined|NaN/.test(svg))}
 assert.match(life[0],/#b65348/);assert.match(life[0],/#82b18a/);assert(!life[0].includes("M86 59C"));assert.match(government[0],/#eac56e/)
 assert.match(art('tax')[0],/<svg viewBox="0 0 220 155"/)
 console.log('Life and Government event category artwork is consistent and distinct; Regional Tax remains unchanged.')
}

// 0.66.62: audit all actual direct purchase debits, quotes and names.
{
 const {g}=client('PRICE062',0,false,40,'066f9','laps'),baseline=structuredClone(g.state)
 const ids=g.board.filter(a=>a.price).map(a=>a.id),names=new Set()
 assert.equal(ids.length,44)
 let shares=0
 for(const id of ids){
  g.state=structuredClone(baseline)
  const state=g.state,a=g.board[id],p=state.players[state.turn]
  state.phase='purchase';state.pending=id;state.doubles=0;p.pos=id;p.cash=100000000
  const q=g.boardPurchaseLabel(state,a)
  assert.equal(q.price,a.price);assert(q.available);assert.equal(g.boardPropertyName(a),g.propertyName(a))
  assert(!names.has(g.propertyName(a)));names.add(g.propertyName(a))
  assert.equal(g.namedProperty(g.propertyName(a).toLowerCase()).id,id)
  assert.equal(q.short.endsWith('/share'),q.shares)
  assert(g.purchasePriceDetails(state,a,p).includes(g.money(q.price)))
  if(q.shares)shares++
  const cash=p.cash;g.purchase(state,true);assert.equal(cash-p.cash,q.price,g.propertyName(a))
  state.upgrades??={};state.upgrades[id]=1
  const changed=g.boardPurchaseLabel(state,a)
  if(q.shares){
   assert.equal(changed.price,g.shareQuote(state,p,a,1).unit)
   const lot=g.auctionLot(state,a)
   assert.equal(lot.price,lot.units*changed.price)
   assert.match(g.auctionLabel(state,{id,units:lot.units,listedPrice:lot.price}),/\/share/)
  }else{assert.equal(changed.price,a.price);assert(!changed.available)}
 }
 assert.equal(shares,16)
 assert.equal(g.namedProperty('christchurch flats').id,42)
 assert.equal(g.displayPropertyText('Christchurch Flats'),g.propertyName(g.board[42]))
 assert.equal(g.compactBoardMoney(1500000),'$1.5m')
 assert.equal(g.compactBoardMoney(28050),'$28.1k')
 console.log('All 44 direct purchase debits, canonical names and price displays agree; share auctions use actual listed unit quotes.')
}

{
 const {g}=client('COURTTEST63',0,false,40,'066fa','laps'),base=structuredClone(g.state)
 assert(base.rules63&&base.rules58);assert.equal(base.regionalRoute,'geographic-infrastructure')
 const start=(offence=0)=>{g.state=structuredClone(base);const state=g.state,p=state.players[state.turn];state.phase='roll';state.pending=null;state.doubles=0;p.pos=45;p.offence=offence;p.courtTrial=true;return {state,p}}
 let innocent=0,guilty=0
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
  const {state,p}=start();g.engineRoll(state,[a,b])
  assert.equal(state.doubles,0);assert(!p.courtTrial)
  if(a+b>=7){innocent++;assert.equal(p.courtBalance||0,0);assert.equal(p.pos,g.spaceAt(state,g.trackIndex(state,45)+a+b))}
  else{guilty++;assert.equal(state.phase,'end');assert.equal(p.prison,undefined)}
 }
 assert.equal(innocent,21);assert.equal(guilty,15)
 for(let attempt=0;attempt<3;attempt++){
  const {state,p}=start(5);g.engineRoll(state,[1,2]);assert.equal(p.prison,0);assert.equal(p.prisonReason,'offence')
  for(let n=0;n<attempt;n++){delete state.hearing;state.phase='roll';g.engineRoll(state,[1,2]);assert.equal(p.prison,n+1)}
  delete state.hearing;state.phase='roll';const paid=state.gameStats.players[state.turn].courtPaid||0
  g.engineRoll(state,[2,2]);assert.equal(p.prison,undefined);assert.equal(p.courtBalance||0,0);assert.equal(state.gameStats.players[state.turn].courtPaid||0,paid);assert.equal(state.doubles,0)
 }
 const {state,p}=start(3);g.engineRoll(state,[1,2])
 for(let n=0;n<3;n++){delete state.hearing;state.phase='roll';g.engineRoll(state,[1,2])}
 assert.equal(p.prison,undefined);assert(state.gameStats.players[state.turn].courtFines>0)
 const trip=start();delete trip.p.courtTrial;trip.p.pos=0;trip.state.doubles=2;g.engineRoll(trip.state,[1,1]);assert.equal(trip.p.prison,0);assert.equal(trip.p.prisonReason,'threeDoubles');assert.equal(trip.p.offence,undefined)
 const before=JSON.stringify(trip.state),context={}
 assert.match(g.assistantAnswer('Should I pay to leave prison?',trip.state,trip.state.turn,context),/three consecutive doubles/)
 assert.match(g.assistantAnswer('How much?',trip.state,trip.state.turn,context),/Release fee/)
 assert.equal(JSON.stringify(trip.state),before)
 assert(!g.assistantAnswer('prison',trip.state,trip.state.turn,{},'rules').includes(g.money(trip.p.cash)))
 assert.match(g.courtRulesText(trip.state),/7 to 12/)
 const card=start();delete card.p.courtTrial;card.state.event={kind:'government',id:4,offence:1};card.state.phase='event'
 assert.match(g.assistantAnswer('Why have I been summoned to court?',card.state,card.state.turn),/Unsafe driving/)
 assert(g.applyCard54(card.state,card.p,'government',4));assert.equal(card.p.offence,1);assert(card.p.courtTrial);assert.match(g.courtReason(card.p,card.state),/Unsafe driving/)
 console.log('066fa: all 36 verdict rolls, free doubles release at every attempt, compulsory fees, distinct doubles reason, and Penny privacy/follow-up passed.')
}

// Rules68: a card must offer a real opportunity, without changing legacy outcomes.
{
 const {g}=client('CARDWIN68',0,false,40,'066fb','laps'),state=g.state,p=state.players[0]
 assert(state.rules68);state.phase='roll';state.turn=0;p.career=0;p.careerLevel=0;p.serviceYears=0;p.laps=0;p.cash=100000
 const life=g.deckFor(state,'life').findIndex(c=>c[2]==='trainingCredit'),gov=g.deckFor(state,'government').findIndex(c=>c[2]==='trainingCredit')
 assert.equal(g.deckFor(state,'life').length+g.deckFor(state,'government').length+g.deckFor(state,'opportunity').length,80)
 assert(g.card54Eligible(state,p,'government',gov))
 assert(g.applyCard54(state,p,'government',gov,true));assert.equal(p.lifeEffects.trainingCredit.until,5);assert.equal(p.lifeEffects.trainingCredit.waitingFor,'training')
 assert(!g.card54Eligible(state,p,'government',gov));assert(!g.opportunity55Eligible(state,p,5))
 for(let lap=1;lap<=3;lap++){p.laps=p.serviceYears=lap;g.expireCards(p);assert.equal(p.lifeEffects.trainingCredit.until,5)}
 assert(!p.lifeEffects.trainingCredit.waitingFor);assert(g.trainingQuote(p).allowed);assert.equal(g.trainingQuote(p).fee,2000)
 delete p.lifeEffects.trainingCredit;p.laps=p.serviceYears=0
 assert(g.applyLife53(state,p,life));assert.equal(p.lifeEffects.trainingCredit.until,5)
 delete p.lifeEffects.trainingCredit
 const credit=g.heldOpportunityCard(state,p,5,4);p.cards=[credit]
 assert.equal(credit.expires,7);assert.equal(g.cardExpiryStatus(state,p,credit).waitingFor,'training')
 p.laps=2;p.serviceYears=1;g.expireCards(p);assert.equal(credit.expires,8)
 p.laps=4;p.serviceYears=3;g.expireCards(p);assert.equal(credit.expires,8);assert(!credit.waitingFor)
 p.laps=8;g.expireCards(p);assert.equal(p.cards.length,0)
 p.laps=0;p.serviceYears=0;p.cards=[];p.assets=[];p.everProperty55=false
 assert(!g.opportunity55Eligible(state,p,2));assert(!g.opportunity55Eligible(state,p,3));assert(!g.opportunity55Eligible(state,p,7))
 const first=g.heldOpportunityCard(state,p,9,5);p.cards=[first];assert(!('expires' in first))
 p.laps=6;g.expireCards(p);assert.equal(p.cards.length,1)
 g.activateLandingCredit(state,p,g.board[1]);assert.equal(first.expires,11);assert(!first.waitingFor)
 const share=g.heldOpportunityCard(state,p,8,5);p.cards=[share];assert.equal(share.waitingFor,'landing')
 g.activateLandingCredit(state,p,g.board[5]);assert.equal(share.expires,11)
 p.cards=[];p.laps=39;p.serviceYears=0
 assert(!g.opportunity55Eligible(state,p,5));assert(!g.opportunity55Eligible(state,p,14));assert(!g.opportunity55Eligible(state,p,16));assert(g.opportunity55Eligible(state,p,4))
 const properties=g.board.filter(a=>a.price);assert.equal(properties.length,44)
 assert.equal(new Set(properties.map(a=>g.propertySprite(a.id))).size,44)
 for(const a of properties)assert.match(g.propertyArt(a).innerHTML,/property-scenes-/)
 const land=g.board[1],base=g.propertyArt(land).innerHTML
 state.upgrades={[land.id]:1};const serviced=g.propertyArt(land).innerHTML;assert.notEqual(base,serviced)
 state.upgrades[land.id]=2;const house=g.propertyArt(land).innerHTML;assert.notEqual(serviced,house)
 state.upgrades[land.id]=3;assert.notEqual(house,g.propertyArt(land).innerHTML)
 state.minorImprovements={[land.id]:[['Solar panels']]};assert.match(g.propertyArt(land).innerHTML,/upgrades/)
 const old=client('CARDOLD8',0,false,40,'066fa','laps').g,oldState=old.state,oldP=oldState.players[0]
 assert(!oldState.rules68);oldP.career=0;oldP.laps=oldP.serviceYears=0
 assert(old.applyCard54(oldState,oldP,'government',gov,true));assert.equal(oldP.lifeEffects.trainingCredit.until,2)
 assert.equal(old.heldOpportunityCard(oldState,oldP,5,4).expires,4)
 console.log('066fb: all 80 cards counted, training eligibility and deferred purchase windows, dead offers, endgame maturity, 44 artwork scenes and legacy expiry verified.')
}

// New CPU decisions use the actual engine's eligibility, quotes and state.
{
 const {g,get}=client('CPU069XX',1,false,40,'066fc','laps'),state=g.state
 assert(state.rules69&&state.rules68)
 const h=state.players[0],p=state.players.find(v=>v.cpu)
 state.phase='roll';state.turn=state.players.indexOf(p);p.cash=100000;p.career=0;p.laps=5;p.serviceYears=5
 const choice=g.cpuSmartPreRoll(p,chooseCpuAction);assert(choice&&choice.kind==='training')
 const cash=p.cash;choice.run();assert(p.trainingUntil>p.laps&&p.cash<=cash)
 // Vacant land can be productive: the computer starts a real land use.
 p.cash=100000;p.assets=[1];state.owners[1]=state.turn
 const land=g.cpuSmartPreRoll(p,chooseCpuAction);assert(land&&land.kind==='land');land.run();assert(state.landUses[1])
 // Offer CPU a property sale, then receive a counteroffer rather than an automatic transfer.
 state.turn=0;state.phase='roll';p.cash=1000000;h.cash=1000000;h.assets=[2];state.owners[2]=0
 const fee=Math.ceil(g.assetValue(state,g.board[2])*.01)
 const offer=g.cpuTradeTerms(h,p,[2],[],0,900000,fee,0)
 assert.equal(offer.status,'counter');assert(offer.n<900000);assert.deepEqual(h.assets,[2]);assert.deepEqual(p.assets,[1])
 assert.equal(g.cpuTradeTerms(h,p,[2],[],offer.m,offer.n,fee,0).status,'accept')
 const dialog=get('detail');dialog.replaceChildren();g.tradePanel(dialog)
 const partner=dialog.querySelectorAll('select,input').find(x=>x.tagName==='SELECT')
 partner.value=String(state.players.indexOf(p));partner.onchange()
 const fields=dialog.querySelectorAll('select,input').filter(x=>x.tagName==='INPUT')
 fields.find(x=>x.type==='checkbox').checked=true
 fields.filter(x=>x.type!=='checkbox').at(-1).value='900000'
 dialog.querySelectorAll('button').find(b=>b.textContent==='Review offer').gameAction()
 assert(dialog.children.some(x=>x.textContent.includes('counteroffer')))
 assert.equal(state.owners[2],0)
 dialog.querySelectorAll('button').find(b=>b.textContent==='Accept trade').gameAction()
 assert.equal(state.owners[2],state.players.indexOf(p));assert(p.assets.includes(2)&&!h.assets.includes(2))
 const legacy=client('CPU068XX',1,false,40,'066fb','laps');assert(!legacy.g.state.rules69)
 console.log('066fc: real training, productive land, negotiated counteroffer and legacy rule isolation passed.')
}
