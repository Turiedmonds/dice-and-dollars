import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync('index.html','utf8')
const cut=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const board=[{region:0,price:100},{region:2,price:300},{region:1,price:999}]
const {allocateIncomeTax,councils,ownershipFunding}=Function('regions','board','money','note','portion','assetValue',
 cut('function ownershipFunding','function economicYear')+cut('function councils','function taxQuote')+
 'return {allocateIncomeTax,councils,ownershipFunding}')(['A','B','C','D'],board,String,()=>{},(_s,p,id,value)=>value*(p.shares?.[id]??1),(_s,a)=>a.price)
const p={assets:[0,1],shares:{1:1/3}},s={rules15:true,rules16:true,owners:{0:0,1:0}}
allocateIncomeTax(s,20000,p)
assert.equal(s.prizeFund,5000)
assert.deepEqual(councils(s).map(c=>c.propertyFunding||0),[4500,0,4500,0])
assert.deepEqual(councils(s).map(c=>c.generalFunding||0),[6000,0,0,0])
assert.equal(councils(s).reduce((n,c)=>n+c.fund,0),15000)
allocateIncomeTax(s,20000,p)
assert.equal(councils(s)[1].generalFunding,6000)
assert.deepEqual(ownershipFunding(7,[1,1,1,0]),[3,2,2,0])
const empty={rules15:true,rules16:true,owners:{}}
allocateIncomeTax(empty,20000,{assets:[]})
assert.equal(councils(empty)[0].generalFunding,15000)
assert.equal(councils(empty)[0].propertyFunding,0)
const legacy={rules15:true,owners:{}}
allocateIncomeTax(legacy,20000,p)
assert.deepEqual(councils(legacy).map(c=>c.fund),[15000,0,0,0])
const regionCondition=Function(source.slice(source.indexOf('function regionalCondition'),source.indexOf('const minorCatalog'))+'return regionalCondition')()
assert.equal(regionCondition({},0),1)
assert(regionCondition({councils:[{backlog:20000,serviceCuts:['water']}]},0)<1)
const rank=Function(cut('function rankScoreboard','function refreshScoreboard')+'return rankScoreboard')()
assert.deepEqual(rank([{n:5},{n:15},{n:15},{n:99,eliminated:true},{n:10}],p=>p.n).map(x=>[x.i,x.rank]),[[1,1],[2,1],[4,3],[0,4]])
assert.match(source,/\.room-notice\.reminder\{inset:0;margin:auto/)
assert.match(source,/id="scoreboardButton"/)
assert.match(source,/id="cpuSpectator" hidden/)
assert.match(source,/detail\(a,'Overview',null,card\)/)
assert.match(source,/card\.inert=true;options\.inert=true/)
