'use strict';
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
// Use the actual game module up to DOM event registration, replacing only random draws.
const engine=source.slice(0,source.indexOf("for(const dlg of document.querySelectorAll('dialog'))")).replace(/^window\.addEventListener.*$/gm,'');
Function('assert',engine+'\nlet net=null,randomDraw,document;function plain(t,f){const b=el("button",t);b.onclick=f;return b}('+run.toString()+')()')(assert);
function run(){
 let seed=21;
 function draw(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function reset(){
  s=initial(['A','B'],{careerMode:true});
  s.players.forEach((p,i)=>Object.assign(p,{career:i,colour:i}));
  assert.equal(s.players[0].cash,100000);
  return current(s)
 }
 function offer(a){s.phase='purchase';s.pending=a.id}
 const businesses=board.filter(institutionalValue);
 assert.equal(businesses.length,16);
 assert.equal(board.filter(a=>a.price).length,43);
 let upgrades=0;
 for(const a of board.filter(a=>a.price)){
  const p=reset();p.cash=100000000;
  offer(a);purchase(s,true);s.phase='roll';
  for(let level=0;level<a.max;level++){
   s.upgrades={[a.id]:level};
   const next=projected(s,a);
   assert(next.value>assetValue(s,a)&&next.income>=assetIncome(s,a)&&next.cost>=0,a.name);
   for(const u of minorOptions(s,a)){
    assert(u[1]>0&&u[2]>=0&&u[2]<=u[1],a.name+' '+u[0]);
    upgrades++
   }
  }
 }
 for(const a of businesses){
  const p=reset(),b=s.players[1];p.cash=b.cash=100000000;
  assert.equal(a.price*100,institutionalValue(a));
  offer(a);assert(buyStake(s,p,a));s.phase='roll';
  assert(!buyStake(s,b,a));s.turn=1;
  for(const n of [0,-1,1.5,100,Infinity,NaN])assert(!buyStake(s,b,a,n));
  assert(buyStake(s,b,a,50));assert(!startBusinessProject(s,b,a));assert(!tenderAvailable(b,a));
  assert(buyStake(s,b,a,49));assert(!buyStake(s,b,a));
  assert(sellStake(s,b,a,48));assert.equal(stakeUnits(s,b,a.id),51);
  assert(startBusinessProject(s,b,a));assert(!sellStake(s,b,a,1));assert(!startBusinessProject(s,b,a));
  for(let i=0;i<4;i++)progressProjects(s,b);
  assert.equal(stage(s,a.id),1);
  const cash=b.cash;assert(buyStake(s,b,a,2));assert(sellStake(s,b,a,2));assert(b.cash<cash);
  const u=minorOptions(s,a)[0];
  if(u){
   const value=assetValue(s,a);assert(startBusinessProject(s,b,a,u));
   while(b.projects.length)progressProjects(s,b);
   assert.equal(assetValue(s,a)-value,Math.round(u[2]/100));
   assert(!startBusinessProject(s,b,a,u))
  }
  if(tenderSites.includes(a.id)){
   assert(tenderAvailable(b,a));
   s.contracts={[a.id]:{owner:1,income:1000,cost:600,until:5}};
   assert.equal(institutionalContract(s,b,'income'),1000);
   assert.equal(institutionalContract(s,p,'income'),0);
   assert.equal(tenderIncome(s,a),0)
  }
  assert(sellStake(s,b,a));assert(!activeTender(s,a));
  assert(buyStake(s,b,a));assert(!activeTender(s,a));
  assert(sellStake(s,b,a,51));assert(!b.assets.includes(a.id));
  s.turn=0;assert(sellStake(s,p,a));assert.equal(s.owners[a.id],undefined);assert.equal(stage(s,a.id),0)
 }
 for(const id of tenderSites){
  const a=board[id],p=reset();p.assets=[id];
  let viable=false;
  for(const capital of [4,8,12])for(const price of [85,100,115])for(let staff=1;staff<=tenderCapacity(s,a);staff++){
   const q=tenderBid(s,p,a,capital,staff,price);
   if(q.margin*tenderDuration(a)>q.cap+tenderFee(a)&&q.score>tenderCompetitor(s,a,p).score)viable=true
  }
  assert(viable,'No profitable winning bid at '+a.name)
 }
 const a=board[49],p=reset();offer(a);
 assert(buyStake(s,p,a,1,true));assert.equal(p.cash,92500);assert.equal(debts(p),17500);
 s.phase='roll';assert(!sellStake(s,p,a));assert(!buyStake(s,p,a,1,true));
 for(let i=0;i<20;i++)serviceLoans(s,p);
 assert.equal(debts(p),0);assert(sellStake(s,p,a));
 console.log('43 assets, '+upgrades+' stage-specific renovation quotes, 16 businesses, '+tenderSites.length+' tenders and loan amortisation passed.');
 // Minimal DOM for testing the game handlers, without a network or a real browser.
 class Element{
  constructor(){this.children=[];this.classList={contains:()=>false,toggle(){},add(){}};this.dataset={};this.style={}}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=nodes}
  setAttribute(){}
  showModal(){this.open=true}
  close(){this.open=false}
  querySelector(){return new Element()}
  addEventListener(){}
 }
 const dlg=new Element();
 document={getElementById:()=>dlg,createElement:()=>new Element(),body:new Element()};
 render=()=>{};
 const click=label=>{
  const button=dlg.children.find(x=>x.textContent===label);
  assert(button&&!button.disabled,label);button.onclick()
 };
 const owner=reset();offer(a);shareDialog(a,false,true);click('Accept loan and buy');
 s.phase='roll';loanPanel(dlg,owner);click('Repay in full');assert.equal(debts(owner),0);assert.equal(owner.cash,75000);
 owner.cash=5000000;
 shareDialog(a);const entry=dlg.children[3];entry.value='100';entry.oninput();
 assert(dlg.children[6].disabled);entry.value='60';entry.oninput();click('Confirm purchase');
 shareDialog(a,true);dlg.children[3].value='10';dlg.children[3].oninput();click('Confirm sale');
 assert.equal(stakeUnits(s,owner,a.id),51);
 businessDevelopment(dlg,owner,a);click('Start expansion');assert.equal(owner.projects[0].remaining,4);
 console.log('Share dialog quantity, loan, early payoff, bulk sale and expansion handlers passed.');
 // Random movement only estimates lap counts. It omits prison, event movement and other interruptions.
 const lengths=[20,40,60,100];
 for(const turns of lengths){
  let laps=0;for(let trial=0;trial<1000;trial++){
   let distance=0;
   for(let t=0;t<turns;t++)for(let r=0;r<3;r++){
    const x=1+Math.floor(draw()*6),y=1+Math.floor(draw()*6);
    if(r===2&&x===y)break;
    distance+=x+y;if(x!==y)break
   }
   laps+=Math.floor(distance/board.length)
  }
  console.log(turns+' turns: '+(laps/1000).toFixed(1)+' mean Paydays without interruptions.')
 }
 // Controlled Payday trials: isolate salary, taxes, expenses, risk, damage and loan service.
 randomDraw=draw;
 for(const strategy of ['save','finance','cash']){
  seed=21;
  const results=[],hits=[],eligible=[];let shortfalls=0,declined=0;
  for(let i=0;i<200;i++){
   const p=reset();p.career=i%20;
   if(strategy!=='save'){offer(a);if(!buyStake(s,p,a,1,strategy==='finance')){assert.equal(strategy,'finance');declined++;s.pending=null}}
   for(let year=1;year<=40;year++){
    s.phase='roll';s.doubles=0;p.pos=57;s.players[1].laps=year;
    roll(s,[1,2]);assert.equal(p.laps,year);assert(Number.isFinite(p.cash));
    if(p.cash<0){shortfalls++;break}
    if(!p.eligible){
     const phase=s.phase;offer(board[7]);
     if(shareQuote(s,p,board[7],1,true).allowed){p.eligible=true;eligible.push(year)}
     s.phase=phase;s.pending=null
    }
    if(p.cash>=board[7].price&&!p.hit){hits.push(year);p.hit=true}
   }
   results.push(netWorth(p))
  }
  const median=arr=>arr.sort((a,b)=>a-b)[Math.floor(arr.length/2)];
  console.log(strategy,{medianWorth:median(results),reached500k:hits.length,medianYear:median(hits),shortfalls,declined,financeBy13:eligible.filter(x=>x<=13).length,cashBy13:hits.filter(x=>x<=13).length})
 }
}
// Exercise the actual room guard without importing the remote Firebase SDK.
const read=path=>require('node:fs').readFileSync(path,'utf8');
const adapter=read('firebase-online.js');
const check=Function('const build="066e2";'+adapter.slice(adapter.indexOf('function check(r)'),adapter.indexOf('export async function create('))+'return check')();
assert.throws(()=>check({build:'064b8'}),/different version/);
assert.equal(check({build:'066e2'}).build,'066e2');
assert.equal(check({build:'066e1'}).build,'066e1');
assert(!source.includes('dice-dollars-alpha-054'));
assert(source.includes("key='dice-dollars-066e1'"));
assert(!/dd-(last-|refresh-|seal:|prefs|read-ops)/.test(source+read('online.js')));
assert(read('firestore.rules').includes("'064b8','066e1','066e2'"));
console.log('Room guard and local save namespaces passed.');
