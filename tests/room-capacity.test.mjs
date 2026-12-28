import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Supply a transaction double in place of Firebase's browser-only SDK.
const source=readFileSync('firebase-online.js','utf8').split('export const build')[1].replaceAll('export ','')
let room,user
const transaction={
 get:async()=>({exists:()=>!!room,data:()=>structuredClone(room)}),
 set:(ref,data)=>room=data,
 update:(ref,data)=>Object.assign(room,data)
}
const api=Function('identity','db','doc','runTransaction','serverTimestamp',
 'const build'+source+';return {create,lobby,submit}')(
 async()=>user,{},(...parts)=>parts,async(_,fn)=>fn(transaction),()=>1)
for(let count=0;count<=4;count++){
 room=null
 user='host'
 const code=await api.create({name:'host',colour:0},{cpuCount:count})
 assert.equal(room.settings.cpuCount,count)
 assert.equal(room.build,'066f8');assert.equal(room.assistantMode,'full');assert(!('assistantMode' in room.settings))
 assert.deepEqual(room.approved,['host'])
 for(let i=1;i<6-count;i++){
  user='guest'+i
  await api.lobby(code,'join',{name:user,colour:0})
  assert.equal(room.profiles[user].colour,i)
 }
 user='extra'
 await assert.rejects(api.lobby(code,'join',{colour:9}),/Room full/)
 assert.equal(room.members.length,6-count)
 for(user of room.members)await api.lobby(code,'ready')
 user='guest1'
 await assert.rejects(api.lobby(code,'approve',null,'guest1'),/Only the host/)
 user='host'
 await assert.rejects(api.lobby(code,'start','{}'),/Approve all players/)
 for(const guest of room.members.slice(1))await api.lobby(code,'approve',null,guest)
 await api.lobby(code,'remove',null,'guest1')
 assert(!room.approved.includes('guest1'))
 user='guest1'
 await api.lobby(code,'join',{name:user,colour:0})
 await api.lobby(code,'ready')
 user='host'
 await assert.rejects(api.lobby(code,'start','{}'),/Approve all players/)
 await api.lobby(code,'approve',null,'guest1')
 await api.lobby(code,'start','{"bots":[],"opening":{}}')
 assert.equal(room.members.length,6)
 assert.deepEqual(room.members.slice(6-count),Array.from({length:count},(_,i)=>'CPU'+i))
 assert.equal(room.setup,'{"bots":[],"opening":{}}')
 await assert.rejects(api.lobby(code,'remove',null,'guest1'),/already started/)
}
for(const count of [-1,1.5,5])await assert.rejects(api.create({},{cpuCount:count}),/Invalid computer count/)

// Legacy lobbies do not gain a new approval requirement or change setup.
room={build:'066e9',host:'host',members:['host','guest'],profiles:{host:{colour:0},guest:{colour:1}},settings:{cpuCount:0},ready:['host','guest'],status:'lobby'}
user='host'
await api.lobby('ABCDEFGH','start','{}')
assert.equal(room.status,'playing')
assert.equal(room.approved,undefined)

// The previous released protocol remains accessible after updating.
room={build:'066eb',host:'host',members:['host','guest'],profiles:{host:{colour:0},guest:{colour:1}},settings:{cpuCount:0},ready:['host'],approved:['host','guest'],status:'lobby'}
user='guest'
await api.lobby('ABCDEFGH','ready')
assert(room.ready.includes('guest'))
user='host'
await api.lobby('ABCDEFGH','start','{"bots":[],"opening":{}}')
assert.equal(room.status,'playing')
