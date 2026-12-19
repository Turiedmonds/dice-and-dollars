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
 assert.equal(room.build,'066e9')
 for(let i=1;i<6-count;i++){
  user='guest'+i
  await api.lobby(code,'join',{name:user,colour:i})
 }
 user='extra'
 await assert.rejects(api.lobby(code,'join',{colour:9}),/Room full/)
 assert.equal(room.members.length,6-count)
 for(user of room.members)await api.lobby(code,'ready')
 user='host'
 await api.lobby(code,'start','{"bots":[],"opening":{}}')
 assert.equal(room.setup,'{"bots":[],"opening":{}}')
 await assert.rejects(api.lobby(code,'remove',null,'guest1'),/already started/)
}
for(const count of [-1,1.5,5])await assert.rejects(api.create({},{cpuCount:count}),/Invalid computer count/)
