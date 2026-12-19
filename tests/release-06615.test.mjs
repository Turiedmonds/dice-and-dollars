import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync('index.html','utf8')
const cut=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const {openingOrder,createGameSetup}=Function('pc','careers','skinTones',cut('function seededSetup','function cpuProfiles')+'return {openingOrder,createGameSetup}')(Array(10).fill(''),Array(20).fill(''),Array(6).fill(''))
let draws=[0,0,0,0,.9,.9,.4,.4]
const tie=openingOrder(2,()=>draws.shift())
assert.deepEqual(tie.order,[0,1])
assert.equal(tie.rolls[0].length,2)
const humans=[{colour:0,career:0},{colour:1,career:1}]
const variations=new Set()
for(let n=0;n<100;n++){
 const a=createGameSetup(humans,4,'ROOM'+n)
 assert.deepEqual(a,createGameSetup(humans,4,'ROOM'+n))
 assert.equal(new Set([...humans,...a.bots].map(p=>p.colour)).size,6)
 assert.equal(new Set([...humans,...a.bots].map(p=>p.career)).size,6)
 assert.equal(new Set(a.opening.order).size,6)
 variations.add(JSON.stringify(a.bots))
}
assert(variations.size>90)
const {allocateIncomeTax,regionalInvestment,councils}=Function('regions','board','money','note',
 cut('function allocateIncomeTax','function economicYear')+cut('function councils','function taxQuote')+
 'return {allocateIncomeTax,regionalInvestment,councils}')(['A','B','C','D'],[],String,()=>{})
const s={rules15:true,owners:{}}
allocateIncomeTax(s,40000)
assert.equal(s.prizeFund,10000)
assert.deepEqual(councils(s).map(c=>c.fund),[30000,0,0,0])
const c=councils(s)[0]
c.fund=49999;regionalInvestment(s,0);assert.equal(c.level,undefined)
c.fund=55000;c.backlog=6000;regionalInvestment(s,0);assert.equal(c.fund,49000);assert.equal(c.level,undefined)
c.fund+=1000;regionalInvestment(s,0);assert.equal(c.fund,0);assert.equal(c.level,1)
assert.equal(c.completed[0].cost,50000)
c.fund=100000;regionalInvestment(s,0);assert.equal(c.level,2);assert.equal(c.fund,0)
const legacy={owners:{}}
allocateIncomeTax(legacy,40000)
assert.deepEqual(councils(legacy).map(c=>c.fund),[7500,7500,7500,7500])
