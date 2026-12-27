import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
function el(tag,text){
 return {tag,textContent:text,dataset:{},children:[],classList:{toggle(){},remove(){},add(){}},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this[k]=v}}
}
const {Session,nudgeMessage}=Function('document',source+';return {Session,nudgeMessage}')({createElement:el})
const state={players:[{}],phase:'roll'}
const notes=[],centered=[]
const s=Object.assign(Object.create(Session.prototype),{
 uid:'a',rev:4,actor:0,follow:true,chain:[],confirmed:state,
 r:{members:['a','b'],actor:'a',status:'playing',profiles:{a:{name:'Alice'},b:{name:'Charn'}}},
 g:{el,requiredDecision:()=>false},showNotice:(t,center)=>{notes.push(t);centered.push(center)},updateNudgeButtons(){}
})
const stamp=Date.now()
const message={by:'b',to:'a',rev:4,updated:{toMillis:()=>stamp}}
for(const v of [{...message,to:'b'},{...message,rev:3},{...message,updated:{toMillis:()=>stamp-31000}},message,message]){
 s.pendingNudge=v;s.receiveNudge()
}
assert.equal(notes.length,1)
assert.equal(centered[0],true)
assert.equal(notes[0],"Charn nudged you. It’s your turn. Please roll the dice.")
s.pendingNudge={...message,by:'missing',updated:{toMillis:()=>stamp+1}}
s.receiveNudge()
assert.match(notes[1],/^A player nudged you\. /)
assert.match(nudgeMessage({...state,doubles:1},0,false,false),/roll again/)
assert.match(nudgeMessage({...state,phase:'end'},0,false,false),/End turn/)
assert.match(nudgeMessage({...state,phase:'end',payday:{}},0,false,true),/Payday/)
assert.match(nudgeMessage({...state,phase:'purchase'},0,false,false),/property/)
assert.match(nudgeMessage({...state,auction:{}},0,false,true),/bid or pass/)
assert.match(nudgeMessage(state,0,true,false),/pending decision/)
assert.equal(s.viewControls().children.some(b=>b.dataset.nudge),false)
s.uid='b'
const [browse,nudge,help,info]=s.viewControls().children
assert.match(browse.title,/Pause/)
assert.match(nudge.title,/roll.*decision.*end/)
assert.equal(nudge['aria-label'],'Nudge player');assert.match(nudge.innerHTML,/<svg[^>]*viewBox=/);assert.match(nudge.innerHTML,/<path/);assert.equal(nudge.className,'nudge-control')
assert(info.hidden)
help.onclick()
assert(!info.hidden)
s.follow=false
assert.match(s.viewControls().children[0].title,/public cards/)
let sent=0
s.api={nudge:async(code,rev,to)=>{sent++;assert.equal(to,'a');assert.equal(rev,4)}}
await Promise.all([s.sendNudge(),s.sendNudge()])
await s.sendNudge()
assert.equal(sent,2) // simultaneous taps coalesce; a subsequent deliberate nudge sends again
clearTimeout(s.nudgeTimer)

// The toolbar is only for connection, follow/browse, bell reminder and chat.
const toolbar=el('div'),persistent=Object.assign(Object.create(Session.prototype),{
 uid:'b',rev:4,actor:0,follow:true,chain:[],confirmed:state,r:s.r,bar:toolbar,
 liveDialog:{querySelectorAll:()=>[]},g:{el,state},chatButton:()=>el('button','Chat'),updateNudgeButtons(){},
});
persistent.status('Ready to roll');
assert.deepEqual(toolbar.children.map(b=>b.textContent),['Connected','','Chat'])
assert.equal(toolbar.children[0].className,'connection-status')
assert.equal(toolbar.children[0].dataset.state,'connected')
assert(toolbar.children[1].children.some(b=>b.dataset.nudge))
assert(!toolbar.children.some(b=>/Penny settings|Manage players|Switch device|Reconnect|Exit/.test(b.textContent||'')))
persistent.disconnected=true;persistent.status('Connection lost · reconnecting')
assert.equal(toolbar.children[1].dataset.state,'reconnecting')
const icon=toolbar.children[2].children.find(b=>b.dataset.nudge)
persistent.bar.querySelectorAll=()=>[icon]
const svg=icon.innerHTML
persistent.sendingNudge=true;Session.prototype.updateNudgeButtons.call(persistent)
assert(icon.disabled);assert.equal(icon['aria-label'],'Sending reminder');assert.equal(icon.innerHTML,svg)
persistent.sendingNudge=false;persistent.disconnected=false;Session.prototype.updateNudgeButtons.call(persistent)
assert(!icon.disabled);assert.equal(icon['aria-label'],'Nudge player');assert.equal(icon.innerHTML,svg)

// Both read-only/watching and canonical on-turn menus get the same session controls.
const html=readFileSync('index.html','utf8')
const calls=[]
const fake={uid:'a',r:{build:'066f2',host:'a'},allowed:()=>true,diagnostics:()=>calls.push('details'),reconnect:()=>calls.push('reconnect'),switchDevice:()=>calls.push('switch'),manageSeats:()=>calls.push('manage')}
const {onlineSessionControls,closeSessionMenu}=Function('net','plain',html.slice(html.indexOf('function onlineSessionControls('),html.indexOf('function referenceMenu('))+';return {onlineSessionControls,closeSessionMenu}')(fake,(textContent,onclick)=>({textContent,onclick}))
const menu=el('section')
onlineSessionControls(menu,async()=>calls.push('close'))
assert.deepEqual(menu.children.map(b=>b.textContent),['Connection details','Reconnect','Switch device','Manage players'])
assert(menu.children.every(b=>!b.gameAction))
await menu.children[3].onclick()
assert.deepEqual(calls,['close','manage'])
const close={gameAction(){},textContent:'Close',onclick:async()=>calls.push('canonical close')}
await closeSessionMenu({open:true,querySelectorAll:()=>[close],close:()=>calls.push('raw close')})
assert.equal(calls.at(-1),'canonical close')
fake.uid='b'
const guest=el('section');onlineSessionControls(guest,()=>{})
assert.deepEqual(guest.children.map(b=>b.textContent),['Connection details','Reconnect','Switch device'])
assert.match(html,/if\(name==='Game settings'&&active\).*Player guidance/)
assert.match(html,/onlineSessionControls\(session,\(\)=>closeSessionMenu\(d\)\)/)
assert.match(html,/onlineSessionControls\(session,\(\)=>d.close\(\)\)/)
console.log('Compact toolbar, custom bell, repeated nudge, host menu and canonical Close verified.')
