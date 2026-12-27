import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const online=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
const {Session,historyPage,rememberMove,moveCache,persistCheckpoint,readCheckpoint}=Function(online+';return {Session,historyPage,rememberMove,moveCache,persistCheckpoint,readCheckpoint}')()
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
 const box={},el=(_,textContent)=>({textContent,children:[],setAttribute(k,v){this[k]=v},append(...children){this.children.push(...children)}})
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
const [heading,choices,label,test]=g.bellControls().children
const slider=label.children[1]
assert.equal(slider.value,80)
slider.value=100
slider.oninput()
await test.onclick()
assert.equal(tones,40)
assert.equal(levels.at(-8),.47)
assert.equal(load().bellControls().children[2].children[1].value,100)
slider.value=0
slider.oninput()
await test.onclick()
assert.equal(tones,40)
assert.equal(load().bellControls().children[2].children[1].value,0)
assert.equal(load().box.checked,true)
assert.deepEqual(choices.children.map(b=>b.textContent),['Bell','Chime','Knock','Ping','Pulse'])
slider.value=80;slider.oninput()
for(const [i,n] of [[1,3],[2,6],[3,2],[4,3],[0,8]]){
 choices.children[i].onclick();const before=tones;await test.onclick();assert.equal(tones-before,n)
 assert.equal(load().bellControls().children[1].children[i]['aria-pressed'],'true')
 if(i!==0)assert(Math.max(...levels.slice(-n))>=.55,"Non-bell alert should have a strong peak")
}
const beforeChat=tones;g.playAlert('chat');assert.equal(tones-beforeChat,2);assert(Math.max(...levels.slice(-2))>=.55)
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

// Restoring a room must not animate any historical moves, including the last
globalThis.localStorage=prefs
// revision. A single later live roll may animate normally.
{
 const stopStates=[],applied=[],state={players:[{name:'A'}],turn:0,phase:'roll',gameOver:false}
 const ss=Object.assign(Object.create(Session.prototype),{
  uid:'A',code:'RECOVER9',rev:0,actor:0,chain:[],path:[],
  g:{start(){},render(){},state},api:{history:async()=>[{rev:1,by:'A'},{rev:2,by:'A'}]},
  beginRecovery(){this.recoveryPanel={querySelector:()=>({})};stopStates.push('start')},
  endRecovery(){this.recoveryPanel=null;stopStates.push('end')},
  resetSeed(){},lock(){this.updating=true},unlock(){this.updating=false},display(){assert.equal(this.recoveryPanel,null);assert.equal(this.updating,false)},
  async apply(m,live=false){applied.push([m.rev,live]);assert(this.updating||live);if(!live)assert(this.recoveryPanel);this.rev=m.rev},
  alertOnHandoff(){},receiveNudge(){},scheduleView(){},showLiveView(){},saved(){},cpuTail(){return false}
 })
 const r={members:['A'],actor:'A',status:'playing',rev:3,last:{rev:3,by:'A'}}
 await ss.receive(r)
 assert.deepEqual(applied,[[1,false],[2,false],[3,false]])
 assert.deepEqual(stopStates,['start','end'])
 await ss.receive({...r,rev:4,last:{rev:4,by:'A'}})
 assert.deepEqual(applied.at(-1),[4,true])
 ss.disconnected=true
 await ss.receive({...r,rev:5,last:{rev:5,by:'A'}})
 assert.deepEqual(applied.at(-1),[5,false])
 assert.equal(ss.recoveryPanel,null)
}

// Transfers are deliberately blocked during sealed auctions and approvals.
{
 const s=Object.assign(Object.create(Session.prototype),{r:{status:'playing'},g:{state:{auction:{mode:'blind'},players:[{}],settings:{}}},chain:[],cpuTail:()=>false})
 assert.equal(s.canTransfer(),false);delete s.g.state.auction
 assert.equal(s.canTransfer(),true);s.chain.push({});assert.equal(s.canTransfer(),false)
}

// Resume the same confirmed revision without any history query. If behind,
// verify one server receipt and apply only the missing moves.
{
 const state={players:[{name:'A'}],settings:{},turn:0,phase:'roll',gameOver:false,cash:100};
 const makeRoom=rev=>({build:'066ed',members:['A'],profiles:{A:{name:'A'}},settings:{},setup:'seed',actor:'A',status:'playing',rev,last:{rev,by:'A',next:'A',finished:false,command:'[]'}});
 const r=makeRoom(100);
 const cp={device:'D',uid:'A',code:'CHECKP24',r,rev:100,confirmedRev:100,actor:0,chain:[],base:state};
 assert(persistCheckpoint(cp));
 let receiptReads=0,historyReads=0;
 function make(){
  const applied=[];
  const ss=Object.assign(Object.create(Session.prototype),{
   device:'D',uid:'A',code:cp.code,rev:0,actor:0,chain:[],path:[],
   g:{start(){this.state={...state,cash:0}},render(){},state},
   api:{receipt:async(_,rev)=>{receiptReads++;return makeRoom(rev).last},history:async(_,from,until)=>{historyReads++;return Array.from({length:until-from-1},(_,i)=>makeRoom(from+i+1).last)}},
   beginRecovery(){this.recoveryPanel={querySelector:()=>({})}},endRecovery(){this.recoveryPanel=null},
   resetSeed(){},lock(){this.updating=true},unlock(){this.updating=false},display(){},
   async apply(m,live){assert(!live);applied.push(m.rev);this.rev=m.rev;this.g.state.cash++;this.base=structuredClone(this.g.state)},
   alertOnHandoff(){},receiveNudge(){},scheduleView(){},showLiveView(){},saved(){},cpuTail(){return false}
  });
  return {ss,applied};
 }
 let {ss,applied}=make();
 await ss.receive(r);
 assert.equal(ss.s.cash,100);assert.equal(ss.rev,100);assert.deepEqual(applied,[]);
 assert.equal(receiptReads,0);assert.equal(historyReads,0);
 ({ss,applied}=make());await ss.receive(makeRoom(103));
 assert.equal(ss.s.cash,103);assert.deepEqual(applied,[101,102,103]);
 assert.equal(receiptReads,1);assert.equal(historyReads,1);
 assert(persistCheckpoint(cp));
 ({ss}=make());ss.api.receipt=async()=>{throw Object.assign(Error('quota'),{code:'resource-exhausted'})};
 await assert.rejects(ss.receive(makeRoom(105)),{code:'resource-exhausted'});
 assert.equal(historyReads,1,'quota error must not trigger full-history fallback');
 assert(persistCheckpoint(cp));
 const saved=JSON.parse(storage.get('dd-online-checkpoints-v1'));saved[0].payload+=' ';
 storage.set('dd-online-checkpoints-v1',JSON.stringify(saved));
 assert.equal(await readCheckpoint(cp,r),null);
 assert(persistCheckpoint(cp));
 assert.equal(await readCheckpoint({...cp,device:'new-phone'},r),null);
 assert.equal(await readCheckpoint(cp,makeRoom(99)),null);
}
