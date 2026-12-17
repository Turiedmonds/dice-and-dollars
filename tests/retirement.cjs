'use strict';
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const engine=part('','for(const dlg of document.querySelectorAll(\'dialog\'))').replace(/^window\.addEventListener.*$/gm,'')
 +part('function jobAllowed','const explainDisabled')+part('function requiredDecision','function dismiss');
Function('assert','source',engine+'\nlet net=null,randomDraw,document;('+test.toString()+')()')(assert,source);
function test(){
 function reset(){
  s=initial(['A','B','C'],{careerMode:true});
  s.players.forEach((p,i)=>Object.assign(p,{career:i,colour:i}));
  return current(s);
 }
 let p=reset();
 for(let career=0;career<20;career++){
  p.career=career;p.laps=0;
  const early=[5,6,14,18,19].includes(career);
  assert.equal(jobAllowed(p),early);
  assert.equal(opportunities(p).some(o=>o.id==='job'),early);
  assert(!opportunities(p).some(o=>o.id==='venture'));
  p.laps=1;assert(jobAllowed(p));
 }
 p=reset();s.legacyRules=true;assert(jobAllowed(p));assert(!canRetire(s,p));
 s.legacyRules=false;p.sideJob=true;assert(jobAllowed(p));
 p.employmentUntil=2;assert(!jobAllowed(p));
 for(const phase of ['event','auction','purchase','tax']){s.phase=phase;assert(!canRetire(s,p))}
 s.phase='end';assert(canRetire(s,p));assert(!canRetire(s,s.players[1]));
 s.doubles=1;assert(!canRetire(s,p));
 p=reset();const [,b,c]=s.players;
 s.privateLoans=[{borrower:0,lender:1,balance:18000},{borrower:2,lender:0,balance:5000,rate:0,payment:1000,deferOnce:true}];
 p.courtBalance=2000;p.loans=[{balance:10000}];s.finishVotes={0:true};
 s.retiring=true;finishRetirement(s,p);
 assert.equal(p.retirement.netWorth,75000);assert.equal(p.retirement.proceeds,75000);
 assert.equal(b.cash,118000);assert.equal(debts(c),5000);assert.equal(s.privateLoans.length,0);
 serviceLoans(s,c);assert.equal(debts(c),5000);serviceLoans(s,c);assert.equal(debts(c),4000);
 assert.equal(s.turn,1);assert(!s.finishVotes[0]);assert(p.eliminated);
 s.phase='end';end(s);s.phase='end';end(s);assert.equal(s.turn,1);
 voteToFinish(s,b);voteToFinish(s,c);assert.deepEqual(s.gameOver.ranking,[1,2]);
 for(const buy of [true,false]){
  p=reset();const partner=s.players[1],a=board.find(a=>a.price&&!institutionalValue(a)&&a.type!=='land'),id=a.id;
  partner.cash=10000000;p.assets=[id];partner.assets=[id];s.owners[id]=0;s.joint={[id]:{0:50,1:50}};
  const value=assetValue(s,a);
  s.retiring=true;s.recoveryApprovals=buy?{[id]:0}:{};finishRetirement(s,p);
  assert.equal(s.owners[id],buy?1:undefined);assert.equal(partner.assets.includes(id),buy);
  assert.equal(p.retirement.proceeds,100000+Math.round(value*(buy ? .5 : .4)));
  assert.equal(partner.cash,10000000+Math.round(value*(buy ? -.5 : .4)));
 }
 p=reset();const a=board.find(institutionalValue);
 s.stakes={[a.id]:{0:60,1:15}};s.owners[a.id]=0;p.assets=[a.id];s.players[1].assets=[a.id];
 s.retiring=true;finishRetirement(s,p);assert.deepEqual(s.stakes[a.id],{1:15});assert.equal(s.owners[a.id],1);
 p=reset();p.cash=3000;s.privateLoans=[{borrower:0,lender:1,balance:4000},{borrower:0,lender:2,balance:2000}];
 s.retiring=true;finishRetirement(s,p);
 assert.equal(p.retirement.shortfall,3000);assert.equal(s.players[1].cash,102000);assert.equal(s.players[2].cash,101000);
 p=reset();s.finishVotes={1:true,2:true};s.retiring=true;finishRetirement(s,p);
 assert.deepEqual(s.gameOver.ranking,[1,2]);
 assert(!source.includes('Planning ahead · business unavailable'));
 assert(source.includes('ventureSummary(sec,p)'));
 console.log('Career eligibility, retirement, loans, joint properties, shares and turn order passed.');
}
