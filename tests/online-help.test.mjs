import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
function el(tag,text){
 return {tag,textContent:text,dataset:{},children:[],append(...nodes){this.children.push(...nodes)},setAttribute(k,v){this[k]=v}}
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
