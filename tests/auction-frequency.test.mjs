import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const source=html.slice(html.indexOf('function declineProperty(){'),html.indexOf('function auctionDialog(){'))+html.slice(html.indexOf('function statLedger('),html.indexOf('function statRoll('))+html.slice(html.indexOf('function statAcquisition('),html.indexOf('function cardUseMessages('))
const board=[{id:0,name:'Test rental',price:100000},{id:1,name:'Another rental',price:100000}]
function fixture(newRules=true,count=3){
 let draws=[],drawCount=0
 const state={phase:'purchase',pending:0,turn:0,doubles:0,owners:{},players:Array.from({length:count},(_,i)=>({name:'Player '+i,cash:100000,turns:0,assets:[]})),log:[],rules45:newRules}
 const g=Function('s','board','randomDraw','note','render','purchase','institutionalValue',
  'const money=n=>String(n),playingSeat=p=>!p.eliminated&&!p.finished;'+source+';return {declineProperty,startAuction,auctionChance,auctionInfo,auctionRound,auctionedThisRound,declineAuctionUsed,auctionAction,auctionMinimum}'
 )(state,board,()=>{drawCount++;assert(draws.length,'Unexpected random draw');return draws.shift()},(s,t)=>s.log.unshift(t),()=>{},(s,buy)=>{assert.equal(buy,false);s.phase='end';s.pending=null},()=>0)
 const land=(turn=0,id=0)=>{state.turn=turn;state.phase='purchase';state.pending=id;delete state.auction}
 const decline=(...rng)=>{draws=rng;g.declineProperty();assert.equal(draws.length,0,'Unused random draw')}
 const passAll=()=>{while(state.auction)g.auctionAction(null)}
 return {state,g,land,decline,passAll,drawCount:()=>drawCount}
}
{
 const {state,g,land,decline,passAll,drawCount}=fixture()
 assert.equal(g.auctionChance(board[0]),0)
 decline();assert.equal(drawCount(),0);assert.equal(state.phase,'end');assert.equal(state.purchaseVisits[0],1)
 land();assert.equal(g.auctionChance(board[0]),25)
 decline(.25);assert(!state.auction);assert.equal(state.auctionRounds,undefined)
 land();decline(.249,.2,0);assert.equal(state.auction.mode,'open');assert.deepEqual(state.auction.active,[0,1,2])
 assert(g.declineAuctionUsed(state,board[0],0));assert.equal(state.auctionRounds[0],0)
 // A normal auction with multiple bids, including the decliner bidding after being outbid.
 assert.equal(state.auction.bidder,1);g.auctionAction(50000)
 assert.equal(state.auction.bidder,2);g.auctionAction(55000)
 assert.equal(state.auction.bidder,0);g.auctionAction(60000)
 assert.equal(state.auction.bidder,1);g.auctionAction(65000)
 assert.equal(state.auction.bidder,2);g.auctionAction(null)
 assert.equal(state.auction.bidder,0);g.auctionAction(70000)
 assert.equal(state.auction.bidder,1);g.auctionAction(null);assert(!state.auction);assert.equal(state.owners[0],0)
 // Simulate a later opportunity for the same property (e.g. a business share lot).
 land(1);assert.equal(g.auctionChance(board[0]),0);assert.match(g.auctionInfo(board[0]),/already been auctioned this round/);decline()
 state.players[0].turns=1;state.players[1].turns=1;assert.equal(g.auctionRound(state),0);state.players[2].turns=1;assert.equal(g.auctionRound(state),1)
 state.players[0].cash=100000
 land(0);decline(0,.8,0);assert.equal(state.auction.mode,'blind');assert.deepEqual(state.auction.active,[1,2]);passAll()
 // The same player can still participate when another person triggers a new auction.
 state.players.forEach(p=>p.turns=2);land(1);decline(0,.1,0);assert(state.auction.active.includes(0));assert(g.declineAuctionUsed(state,board[0],1));passAll()
 land(0,1);decline();land(0,1);decline(0,.2,0);assert(state.auction);assert(g.declineAuctionUsed(state,board[1],0));passAll()
}
{
 const {state,g,land,decline,passAll}=fixture(true,2)
 decline();land();decline(0,.1,0);passAll()
 state.players.forEach(p=>p.turns=1);land();assert.equal(g.auctionChance(board[0]),0);decline();assert(!state.auction)
}
{
 let triggered=0
 for(let i=0;i<100;i++){
  const {state,land,decline}=fixture()
  decline();land()
  const roll=i/100
  if(roll<.25){decline(roll,.1,0);assert(state.auction);triggered++}else{decline(roll);assert(!state.auction)}
 }
 assert.equal(triggered,25)
}
{
 const {state,g,land,decline,passAll}=fixture(false)
 decline();land();assert.equal(g.auctionChance(board[0]),100);decline(.9,0);assert.equal(state.auction.mode,'blind');passAll()
 land();decline(.1,0);assert.equal(state.auction.mode,'open');assert.equal(state.auctionRounds,undefined);assert.equal(state.auctionDeclinerUsed,undefined)
}
assert.match(html,/s.rules45=true;s.rules53=true;s.rules54=true;s.rules55=true;configureBoard55\(s\);s.shareUnit/)
assert.match(html,/\['066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'\]\.includes\(r.build\)\)s.rules45=true/)
console.log('Auction probability, round cap, one own-decline entry per asset/player, ordinary rebidding, two-bidder gate, and legacy behavior passed.')
