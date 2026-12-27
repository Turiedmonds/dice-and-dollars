import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
function el(tag,text,cls=''){
 return {tag,textContent:text,className:cls,dataset:{},children:[],classList:{toggle(){},remove(){},add(){}},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this[k]=v}}
}
const network={onLine:true}
const {Session,nudgeMessage,control}=Function('document','navigator',source+';return {Session,nudgeMessage,control}')({createElement:el},network)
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

// Text controls grouped, then bell. Connection state is supplied to the personal card.
const toolbar=el('div'),labels=[],observed=[],persistent=Object.assign(Object.create(Session.prototype),{
 uid:'b',rev:4,actor:0,follow:true,chain:[],confirmed:state,r:s.r,bar:toolbar,
 liveDialog:{querySelectorAll:()=>[]},g:{el,state,updateConnectionBadge:l=>labels.push(l),updateObservedActivity:t=>observed.push(t)},chatButton:()=>el('button','Chat'),updateNudgeButtons(){},
});
persistent.status('Ready to roll');
const text=toolbar.children[0],icons=toolbar.children[1],reconnect=text.children[2]
assert.equal(text.className,'toolbar-text');assert.equal(icons.className,'toolbar-icons')
assert.deepEqual(text.children.map(b=>b.textContent),['Browse board','Chat','Reconnect'])
assert.equal(labels.at(-1),'Connected');assert.equal(persistent.connectionLabel,'Connected')
assert.equal(icons.children.length,1);assert(icons.children[0].dataset.nudge)
assert.match(reconnect.title,/Reconnect/);assert(!reconnect.gameAction);assert.equal(reconnect.type,'button')
let reconnects=0;const notices=[];persistent.reconnect=()=>reconnects++;persistent.showNotice=t=>notices.push(t)
reconnect.onclick();assert.equal(reconnects,1)
persistent.writing=true;reconnect.onclick();assert.equal(reconnects,1);assert.match(notices.at(-1),/finish/)
persistent.writing=false;reconnect.onclick();assert.equal(reconnects,2)
persistent.status('Ready to roll');assert.equal(toolbar.children[0].children[2],reconnect)
persistent.disconnected=true;persistent.status('Connection lost · reconnecting')
assert.equal(labels.at(-1),'Reconnecting')
network.onLine=false;persistent.status('Connection lost · reconnecting');assert.equal(labels.at(-1),'Disconnected')
network.onLine=true;persistent.status('Connection lost · reconnecting');assert.equal(labels.at(-1),'Reconnecting')
persistent.failed=true;persistent.status('Network failed');assert.equal(labels.at(-1),'Disconnected')
persistent.failed=false;persistent.status('Connection lost · reconnecting')
const icon=toolbar.children[2].children[0]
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

// All existing minimise buttons use an actual drawn minus, not a text/emoji glyph.
const plain=Function('el',html.slice(html.indexOf('function plain('),html.indexOf('function plain(')+html.slice(html.indexOf('function plain(')).indexOf('\n'))+';return plain')(el)
for(const make of [plain,control]){
 let clicked=0
 const minimise=make('Minimise',()=>clicked++)
 assert.equal(minimise.className,'minimise-control')
 assert.equal(minimise.textContent,'')
 assert.equal(minimise.title,'Minimise');assert.equal(minimise.dataset.iconTooltip,'Minimise')
 assert.equal(minimise['aria-label'],'Minimise')
 assert.equal(minimise.type,'button')
 assert.equal(minimise.dataset.actionStyle,'secondary')
 assert(!minimise.gameAction)
 minimise.onclick();assert.equal(clicked,1)
 assert.equal(make('Close',()=>{}).textContent,'Close')
}
assert.match(html,/#activityPanel \.netline button\{[^}]*height:44px;min-height:44px/)
assert.match(html,/card.append\(connectionBadge\(\)\)/)
assert.match(source,/control\("Retry connection",\(\)=>this\.requestReconnect\(\)\)/)
assert.match(html,/button\.minimise-control\{[^}]*min-width:44px[^}]*min-height:44px/)
assert.match(html,/button\.minimise-control::before\{content:"";[^}]*background:currentColor/)
assert.match(html,/plain\('Minimise',\(\)=>d\.close\(\)\)/)
assert.match(source,/control\("Minimise",\(\)=>this\.closeChat\(\)\)/)
assert.match(source,/control\("Minimise",\(\)=>this\.toggleFollow\(false\)\)/)
console.log('Custom accessible minimise icon on Penny, Chat and spectator view retains each original action.')


// Spectators get the public property name and tab, never draft values.
const activityStamp=Date.now(),time={toMillis:()=>activityStamp}
const activity=Object.assign(Object.create(Session.prototype),{uid:'b',rev:4,actor:0,chain:[],confirmed:{players:[{name:'Alice'}, {name:'Charn'}],turn:0,phase:'roll'},r:{members:['a','b'],actor:'a',status:'playing',hint:'property',hintRev:4,hintAsset:1,hintTab:'Development',hintAt:time,hintContextAt:time},g:{state:{players:[{name:'Alice'}, {name:'Charn'}],turn:0,phase:'roll'},board:[{}, {price:100000,name:'Kaitaia section'}],propertyName:a=>a.name,requiredDecision:()=>false}})
assert.equal(activity.describe(),'Alice is reviewing development options for Kaitaia section')
activity.r.hintContextAt={toMillis:()=>activityStamp-1}
assert.equal(activity.describe(),'Alice is reviewing a property')
activity.r.hintAt={toMillis:()=>activityStamp-121000}
assert.doesNotMatch(activity.describe(),/reviewing/)
clearTimeout(activity.expiry)
console.log('Property activity label, legacy fallback and expiry verified.')
