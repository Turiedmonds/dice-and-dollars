import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync('index.html','utf8')
const board=[{id:0,type:'home',value:1000000},{id:1,type:'farm',value:900000},{id:2,type:'industry',value:50000,shares:true},{id:3,type:'land',value:100000}]
const {repairIncident,balancedRepairs,insuranceTerms,insurancePremium}=Function('board','assetValue','institutionalValue','portion','note','money',
 source.slice(source.indexOf('function repairScale('),source.indexOf('function assetCost('))+
 'return {repairIncident,balancedRepairs,insuranceTerms,insurancePremium}')(
 board,(_s,a)=>a.value,a=>a.shares?5000000:0,(s,p,id,amount)=>Math.round(amount*(p.portions?.[id]??1)),
 (s,t)=>(s.log??=[]).push(t),String)
const state={rules20:true}
for(const [draw,severity,gross] of [[0,'Minor',3000],[.049999,'Minor',3000],[.05,'Moderate',10000],[.074999,'Moderate',10000],[.075,'Major',20000],[.079999,'Major',20000]]){
 const event=repairIncident(state,board[0],draw)
 assert.equal(event.severity,severity)
 assert.equal(event.gross,gross)
 assert.equal(event.net,gross)
 assert(event.reason)
}
assert.equal(repairIncident(state,board[0],.08),0)
assert.equal(repairIncident(state,board[0],.999),0)
assert.equal(repairIncident(state,board[3],.01).gross,1000)
assert.equal(repairIncident(state,board[3],.06).gross,3000)
assert.equal(repairIncident(state,board[3],.077).gross,5000)
assert.deepEqual(insuranceTerms(state,board[0]),{premium:600,excess:1000})
assert.deepEqual(insuranceTerms(state,board[3]),{premium:100,excess:500})
assert.deepEqual(insuranceTerms({},board[0]),{premium:8000,excess:5000})
assert.equal(insurancePremium(state,board[0]),0)
const covered={rules20:true,insurance:{0:{active:true},2:{active:true}}}
assert.equal(insurancePremium(covered,board[0]),600)
assert.equal(repairIncident(covered,board[0],.077).net,1000)
assert.deepEqual(insuranceTerms(covered,board[2]),{premium:6,excess:10})
const p={laps:1,assets:[0,1]}
let draws=0;const next=()=>{draws++;return .077}
const result=balancedRepairs(state,p,next)
assert.equal(draws,2)
assert.equal(result.damage,25000)
assert.deepEqual(result.details.map(x=>[x.gross,x.paid,x.relief]),[[20000,20000,0],[20000,5000,15000]])
assert(!state.councils)
const coowner={laps:1,assets:[0],portions:{0:.5}}
assert.equal(balancedRepairs(state,coowner,next).damage,10000)
assert.equal(draws,2,'Shared damage event must not reroll')
p.laps++;balancedRepairs(state,p,next);assert.equal(draws,4)
const investor={laps:1,assets:[2],portions:{2:25}}
const shared=balancedRepairs(covered,investor,next)
assert.deepEqual(shared.details.map(x=>[x.gross,x.insurance,x.paid]),[[5000,4750,250]])
assert.equal(shared.damage,250)
const old={rules20:true,damageLedger:{'0:1':112200}}
const legacy=balancedRepairs(old,{laps:1,assets:[0]},()=>{throw new Error('Must not reroll historical incident')})
assert.equal(legacy.damage,20000)
assert.equal(legacy.details[0].relief,92200)
assert.equal(old.damageLedger['0:1'],112200)
assert.equal(legacy.details[0].legacy,true)
console.log('Repair probabilities, caps, insurance, shared incidents and local legacy migration passed.')
