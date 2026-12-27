import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const adapter=readFileSync('firebase-online.js','utf8')
const source=adapter.slice(adapter.indexOf('export const build')).replaceAll('export ','')
const docs=new Map(),stamp={toMillis:()=>Date.now()},copy=o=>o&&({...o,controllers:o.controllers&&{...o.controllers}})
let user='phone'
const path=(...p)=>(typeof p[0]==='string'?p:p.slice(1)).join('/')
const room='tables/ABCDEFGH'
const api=Function('identity','db','doc','runTransaction','serverTimestamp','setDoc','crypto',source+';return {seatFor,requestDevice,approveDevice,submit,requestTakeover,offerTakeover,acceptTakeover,confirmTakeover}')(
 async()=>user,{},path,async(_,fn)=>{
  const changes=[]
  const tx={get:async ref=>({data:()=>copy(docs.get(ref))}),update:(ref,data)=>changes.push([ref,{...docs.get(ref),...data}]),set:(ref,data)=>changes.push([ref,data])}
  const result=await fn(tx)
  for(const [ref,data] of changes)docs.set(ref,data)
  return result
 },()=>stamp,async(ref,data)=>docs.set(ref,data),crypto)
docs.set(room,{build:'066ed',members:['laptop','other'],profiles:{laptop:{name:'Turi'},other:{name:'Other'}},host:'laptop',actor:'laptop',rev:9,status:'playing',last:{rev:9,by:'other',next:'laptop'}})
const before=docs.get(room),key=await api.requestDevice(),ticket='deviceTransfers/'+key
assert.match(key,/^[A-HJ-NP-Z2-9]{10}$/);assert.equal(docs.get(ticket).target,'phone')
assert.equal(api.seatFor(before,'phone'),undefined)
await assert.rejects(api.approveDevice('ABCDEFGH',key,9),/Game changed/)
user='laptop'
await assert.rejects(api.approveDevice('ABCDEFGH',key,8),/Game changed/)
const expired='deviceTransfers/AAAAAAAAAA'
docs.set(expired,{target:'phone',created:{toMillis:()=>Date.now()-301000}})
await assert.rejects(api.approveDevice('ABCDEFGH','AAAAAAAAAA',9),/expired/)
docs.set('deviceTransfers/BBBBBBBBBB',{target:'other',created:stamp})
await assert.rejects(api.approveDevice('ABCDEFGH','BBBBBBBBBB',9),/already controls/)
await api.approveDevice('ABCDEFGH',key,9)
const transferred=docs.get(room)
for(const k of ['members','profiles','host','actor','rev','last','status'])assert.deepEqual(transferred[k],before[k],k)
assert.equal(api.seatFor(transferred,'phone'),'laptop');assert.equal(api.seatFor(transferred,'laptop'),undefined)
assert.equal(api.seatFor(transferred,'other'),'other')
assert.equal(docs.get(ticket).room,'ABCDEFGH');assert.equal(docs.get(ticket).seat,'laptop')
await assert.rejects(api.submit('ABCDEFGH',9,'[]','other',false),/Game state updated/)
user='phone'
await assert.rejects(api.approveDevice('ABCDEFGH',key,9),/expired or already used/)
await api.submit('ABCDEFGH',9,'[]','other',false)
assert.equal(docs.get(room).last.by,'laptop');assert.equal(docs.get(room).actor,'other');assert.equal(docs.get(room).rev,10)
assert.deepEqual(docs.get(room+'/moves/10'),docs.get(room).last)
user='laptop'
const back=await api.requestDevice()
user='phone'
await api.approveDevice('ABCDEFGH',back,10)
assert.equal(api.seatFor(docs.get(room),'laptop'),'laptop')
assert.equal(api.seatFor(docs.get(room),'phone'),undefined)
assert.equal(api.seatFor(docs.get(room),'other'),'other')
assert.equal(docs.get(room).rev,10)
// Static checks complement (not replace) rules-emulator tests.
const rules=readFileSync('firestore.rules','utf8')
assert.match(rules,/controlled\(old\(\),t.seat\)/)
assert.match(rules,/freshTicket\(q\) && !hasDevice\(old\(\),q.target\)/)
assert.match(rules,/after.room==code && after.seat==t.seat && after.approved==request.time/)
assert.match(rules,/controlled\(r,r.actor\)/)
assert.match(rules,/duration.value\(300,'s'\)/)
assert.match(rules,/fresh\(\).controllers.diff\(old\(\).get\('controllers',\{\}\)\).affectedKeys\(\).hasOnly\(\[t.seat\]\)/)
console.log('Device request, approval, expired/reused codes, duplicate devices, old controller rejection and stable move identity passed.')

// A new human can claim only an offered, accepted, vacant CPU seat at the same revision.
docs.set(room,{build:'066f1',members:['laptop','other','CPU0'],profiles:{},host:'laptop',actor:'laptop',rev:4,status:'playing'})
user='new-device'
const profile={name:'New player',gender:'female',skin:2}
const claimKey=await api.requestTakeover(profile)
assert.equal(api.seatFor(docs.get(room),'CPU0'),undefined)
const command=JSON.stringify({seatChange:{index:2,cpu:false,profile}})
const offer=()=>api.offerTakeover('ABCDEFGH',claimKey,4,'CPU0','Computer · $100,000')
const confirm=()=>api.confirmTakeover('ABCDEFGH',claimKey,4,command,'laptop',false)
user='other';await assert.rejects(offer(),/changed/)
user='laptop';await offer();await assert.rejects(confirm(),/no longer available/)
user='other';await assert.rejects(api.acceptTakeover(claimKey),/expired/)
user='new-device';await api.acceptTakeover(claimKey)
assert.equal(api.seatFor(docs.get(room),user),undefined)
user='laptop';await confirm()
assert.equal(api.seatFor(docs.get(room),'new-device'),'CPU0')
assert.deepEqual(docs.get(room+'/moves/5').claim,{seat:'CPU0',key:claimKey,profile})
assert.equal(docs.get(room).rev,5)
await assert.rejects(confirm(),/no longer available/)
console.log('Mid-game takeover offer, consent, atomic claim, and repeated claim rejection passed.')
