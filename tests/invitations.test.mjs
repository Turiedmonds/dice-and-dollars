import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const storage=new Map()
const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const source=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
const navigator={clipboard:{writeText:async()=>{throw Error('unavailable')}}}
class Element {
 constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.style={}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this[k]=v}
 addEventListener(){}
 get options(){return this.children}
 showModal(){this.open=true;assert(this.children[0].children.some(n=>['Join game','Join room'].includes(n.textContent)))}
}
const document={body:new Element('body'),createElement:tag=>new Element(tag)}
const {roomCode,inviteLink,recentRooms,rememberRoom,rememberProfile,restoreProfile,copyInvite,shareInvitation,openOnline}=Function('localStorage','navigator','document',source+';return {roomCode,inviteLink,recentRooms,rememberRoom,rememberProfile,restoreProfile,copyInvite,shareInvitation,openOnline}')(localStorage,navigator,document)
assert.equal(roomCode('  abcdef23 '),'ABCDEF23')
assert.equal(roomCode('https://dice-and-dollars.web.app/?join=ABCDEF23'),'ABCDEF23')
for(const bad of ['','123','ABCDEFGI','https://dice-and-dollars.web.app/','<script>'])assert.equal(roomCode(bad),'')
assert.equal(inviteLink('ABCDEF23','https://dice-and-dollars.web.app/?join=OLD#test'),'https://dice-and-dollars.web.app/?join=ABCDEF23')
storage.set('dd-e1-last-room','ABCDEF23')
assert.equal(recentRooms()[0].code,'ABCDEF23')
for(const code of ['ABCDEFGH','ABCDEFGJ','ABCDEFGK','ABCDEFGM','ABCDEFGN','ABCDEFGP','ABCDEFGQ'])rememberRoom({code,players:['A','B']})
assert.equal(recentRooms().length,6)
rememberRoom({code:'ABCDEFGM',year:3})
assert.equal(recentRooms()[0].year,3)
assert.equal(recentRooms().filter(r=>r.code==='ABCDEFGM').length,1)
const profile={name:'Turi',colour:5,skin:2,career:4,gender:'female'}
rememberProfile(profile)
const name={},fields=Object.fromEntries(['colour','skin','career','gender'].map(k=>[k,{options:Array(k==='gender'?2:10)}]))
restoreProfile(name,fields)
assert.equal(name.value,'Turi')
assert.equal(fields.colour.value,'5')
assert.equal(fields.gender.value,'1')
const msg={},field={focus(){this.focused=true},select(){this.selected=true}}
await copyInvite('link',field,msg)
assert(field.focused&&field.selected)
assert.match(msg.textContent,/selected invite link/)
const rules=readFileSync('firestore.rules','utf8')
assert.match(rules,/old\(\).build in \['066ea','066eb','066ec','066ed','066ee','066ef','066f0','066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'\] && uid\(\)==old\(\).host && only\(\['updated','approved'\]\)/)
assert.match(rules,/old\(\).approved.hasAll\(old\(\).members\)/)
const html=readFileSync('index.html','utf8')
assert.match(html,/new URLSearchParams\(location.search\).get\('join'\)/)
assert.match(html,/openOnline\(onlineAPI,'join',invite\)/)
assert.match(source,/navigator.share\(/)
assert.match(source,/\!all,/)

// Full invitation message contains the ordinary browser link and visible code.
const link=inviteLink('ABCDEF23','https://dice-and-dollars.web.app/')
let copied,shared
navigator.clipboard.writeText=async value=>{copied=value}
navigator.share=async value=>{shared=value}
await shareInvitation('ABCDEF23',link,field,msg)
assert.equal(shared.url,link)
assert.match(shared.text,/Room code: ABCDEF23/)
assert.match(shared.text,/no download needed/)
assert.equal(copied,undefined)
navigator.share=async()=>{throw Object.assign(Error('cancelled'),{name:'AbortError'})}
await shareInvitation('ABCDEF23',link,field,msg)
assert.equal(copied,undefined)
navigator.share=async()=>{throw Error('not supported')}
await shareInvitation('ABCDEF23',link,field,msg)
assert(copied.includes('Room code: ABCDEF23')&&copied.endsWith(link))
assert.match(msg.textContent,/Invitation copied/)
delete navigator.share
copied=undefined
await shareInvitation('ABCDEF23',link,field,msg)
assert(copied.includes(link))
navigator.clipboard.writeText=async()=>{throw Error('unavailable')}
field.selected=false
await shareInvitation('ABCDEF23',link,field,msg)
assert(field.selected)
assert.match(msg.textContent,/selected invite link/)
await copyInvite(link,field,msg)
assert.match(msg.textContent,/selected invite link/)
// First visit with empty storage: a valid invite opens a complete join form
// without a user account, download step or manual room input.
storage.clear()
const g={el:(tag,text)=>new Element(tag,text),careers:['Teacher','Doctor'],skinTones:[['Light'],['Medium'],['Dark']],figure:()=>new Element('figure')}
openOnline(g,'join','ABCDEF23')
const invited=document.body.children.at(-1)
const form=invited.children[0].children
assert(invited.open)
assert.equal(form[0].textContent,'Join Dice & Dollars')
const room=form.find(n=>n['aria-label']==='Room code or invite link')
assert.equal(room.value,'ABCDEF23')
assert.equal(room.readOnly,true)
assert(form.some(n=>n['aria-label']==='Your name'))
assert(form.some(n=>n.textContent==='Join game'))
assert(form.some(n=>n.textContent.includes('No installation needed')))
openOnline(g,'join')
const manual=document.body.children.at(-1).children[0].children
assert.equal(manual.find(n=>n['aria-label']==='Room code or invite link').readOnly,false)
assert.equal(manual[0].textContent,'Join online game')
assert(manual.some(n=>n.textContent==='Join room'))
const manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'))
assert.equal(manifest.start_url,'./')
assert.equal(manifest.display,'standalone')
