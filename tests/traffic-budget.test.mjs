import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline');
let now=100000,seq=0;
const timers=new Map(),document={hidden:false};
const setTimeout=(fn,ms)=>{timers.set(++seq,{fn,at:now+ms});return seq};
const clearTimeout=id=>timers.delete(id);
const Date={now:()=>now};
let panelText='Overview',panelOpen=true;
const detail={get open(){return panelOpen},querySelector:()=>null,get childNodes(){return [{nodeType:3,textContent:panelText}]}};
document.getElementById=()=>detail;
const {Session}=Function('Date','setTimeout','clearTimeout','document',source+';return {Session}')(Date,setTimeout,clearTimeout,document);
async function advance(ms){
 const target=now+ms;
 while(true){
  const next=[...timers.entries()].filter(([,v])=>v.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];
  if(!next)break;
  now=next[1].at;timers.delete(next[0]);await next[1].fn();for(let i=0;i<8;i++)await Promise.resolve();
 }
 now=target;
}
const counts={view:0,hint:0,check:0,chat:0,stop:0,subscribe:0,checkpoint:0};
const views=[],hints=[];
let required=false,reject=null;
const s=Object.assign(Object.create(Session.prototype),{
 g:{state:{},requiredDecision:()=>required},uid:'A',actor:0,rev:5,r:{members:['A'],status:'playing'},chain:[],
 follow:true,allowed:()=>true,code:'test',lastCheck:now,
 api:{publishView:async(...args)=>{counts.view++;views.push(args)},activity:async(...args)=>{counts.hint++;hints.push(args);if(reject){const code=reject;reject=null;throw Object.assign(Error(code),{code})}},
 listenView:()=>{counts.subscribe++;return ()=>counts.stop++}},
 showLiveView(){},startChatListener(){counts.chat++},back(){counts.check++},saveCheckpoint(){counts.checkpoint++},
});
s.startViewListener();
assert.equal(counts.subscribe,1);
// Ordinary focus does not fetch the room or replace a live subscription.
await advance(60000);s.handleVisibility();s.handleVisibility();
assert.equal(counts.check,0);assert.equal(counts.subscribe,1);
document.hidden=true;s.handleVisibility();await advance(29999);
assert.equal(counts.stop,0);await advance(1);assert.equal(counts.stop,1);
document.hidden=false;s.handleVisibility();assert.equal(counts.check,1);assert.equal(counts.subscribe,2);
s.handleVisibility();assert.equal(counts.check,1);
document.hidden=true;s.handleVisibility();await advance(30001);s.lastCheck=now;
document.hidden=false;s.handleVisibility();assert.equal(counts.check,1);
s.disconnected=true;s.handleVisibility();assert.equal(counts.check,2);s.disconnected=false;
assert(counts.chat>0);assert.equal(counts.checkpoint,2);
// First public panel immediate after ordinary debounce; subsequent optional
// content coalesces to the latest, not the first queued tab.
s.scheduleView();await advance(350);assert.equal(counts.view,1);
panelText='Finances';s.scheduleView();await advance(500);
panelText='Development';s.scheduleView();await advance(1000);assert.equal(counts.view,2);
assert(views.at(-1)[2].includes('Development'));
required=true;panelText='Mandatory choice';s.scheduleView();await advance(350);
assert.equal(counts.view,3);
panelOpen=false;s.scheduleView();await advance(350);assert.equal(views.at(-1)[2],'[]');
required=false;
// A very brief visit causes neither a hint nor a redundant idle write.
s.hint('property',1,'Overview');await advance(100);s.hint('idle');await advance(800);assert.equal(counts.hint,0);
s.hint('property',1,'Overview');await advance(700);assert.equal(counts.hint,1);
s.hint('property',1,'Finances');await advance(800);s.hint('property',1,'Development');await advance(1200);
assert.equal(counts.hint,2);assert.equal(hints.at(-1)[4],'Development');
s.hint('idle');await advance(100);assert.equal(counts.hint,3);
s.rev++;reject='resource-exhausted';s.hint('property',1,'Overview');await advance(700);assert.equal(counts.hint,4);
s.rev++;reject='permission-denied';s.hint('property',1,'Overview');await advance(700);assert.equal(counts.hint,6);assert.equal(hints.at(-1).length,3);
s.rev++;s.hint('property',1,'Overview');s.rev++;await advance(700);assert.equal(counts.hint,6);
console.log('Optional traffic, required panels, background recovery and quota failure paths passed.');
