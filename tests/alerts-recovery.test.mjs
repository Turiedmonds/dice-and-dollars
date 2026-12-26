import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const online=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
const {Session,historyPage,rememberMove,moveCache}=Function(online+';return {Session,historyPage,rememberMove,moveCache}')()
const storage=new Map(), prefs={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const levels=[]
let vibrations=0,tones=0
class AudioContext {
 state='running'
 createOscillator(){return {frequency:{},connect:g=>g,start(){tones++},stop(){}}}
 createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(v){levels.push(v)},exponentialRampToValueAtTime(){}}}}
}
const device={vibrate(){vibrations++;return true}}
function load(){
 const box={},el=()=>({append(...children){this.children=children}})
 return Function('el','localStorage','navigator','window','document','$',html.slice(html.indexOf('// Device preferences'),html.indexOf('function localAlert'))+';return {bellControls,armAlerts,playAlert,promptKey,setAlerts,box: $("turnAlerts")}')(el,prefs,device,{AudioContext},{addEventListener(){}},()=>box)
}
const g=load()
assert.equal(g.box.checked,true)
g.armAlerts()
const state={turn:0,players:[{},{}],phase:'roll'}
const session=Object.assign(Object.create(Session.prototype),{g,uid:'B',actor:0,r:{status:'playing',members:['A','B']},chain:[],confirmed:state,rev:8})
session.alertOnHandoff(false)
session.alertOnHandoff(true)
assert.equal(vibrations,0)
session.actor=state.turn=1
session.alertOnHandoff(true)
session.alertOnHandoff(true)
assert.equal(vibrations,1)
state.auction={id:4,bidder:1}
session.alertOnHandoff(true)
state.auction.reveal=true
session.alertOnHandoff(true)
assert.equal(vibrations,3)
delete state.auction
session.chain.push({})
session.alertOnHandoff(true)
assert.equal(vibrations,4)
session.r.status='finished'
session.chain=[]
session.alertOnHandoff(true)
assert.equal(vibrations,4)
g.setAlerts(false)
load().playAlert()
assert.equal(vibrations,4)
delete device.vibrate
g.setAlerts(true)
assert.equal(tones,32)
const [label,test]=g.bellControls().children
const slider=label.children[1]
assert.equal(slider.value,80)
slider.value=100
slider.oninput()
await test.onclick()
assert.equal(tones,40)
assert.equal(levels.at(-8),.47)
assert.equal(load().bellControls().children[0].children[1].value,100)
slider.value=0
slider.oninput()
await test.onclick()
assert.equal(tones,40)
assert.equal(load().bellControls().children[0].children[1].value,0)
assert.equal(load().box.checked,true)
assert(!online.includes('setInterval('))
let reads=0
const api={history:async()=>{reads++;return []}}
rememberMove(moveCache('B','room'),{rev:1})
assert.deepEqual(await historyPage(api,'B','room',0,4),[{rev:1}])
assert.equal(reads,0)
await historyPage(api,'B','room',1,4)
await historyPage(api,'A','room',0,4)
await historyPage(api,'A','else',0,4)
assert.equal(reads,3)
const tasks=[]
const retry=online.slice(online.indexOf('    this.retryRecovery ='),online.indexOf('    this.back = async'))
const client={disconnected:true,back(){this.called=true}}
Function('document','navigator','setTimeout',retry).call(client,{}, {onLine:true},(fn,ms)=>{tasks.push({fn,ms});return tasks.length})
for(let i=0;i<7;i++){
 client.retryRecovery()
 client.retryRecovery()
 tasks[i].fn()
}
assert.deepEqual(tasks.map(t=>t.ms),[3000,6000,12000,24000,48000,60000,60000])
assert(client.called)
client.failed=true
client.retryRecovery()
assert.equal(tasks.length,7)
