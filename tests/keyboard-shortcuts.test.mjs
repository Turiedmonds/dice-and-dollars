import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8'),source=html.slice(html.indexOf('// Keyboard settings are private'),html.indexOf('function promptKey('))
function fixture(saved=null){
 const writes=[],calls=[],nodes={},storage={getItem:()=>saved,setItem:(k,v)=>writes.push([k,JSON.parse(v)])}
 function node(label='',tag='button'){
  return {textContent:label,tagName:tag.toUpperCase(),dataset:{},children:[],attrs:{},isConnected:true,
   classList:{add(){}},closest:()=>null,append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},
   setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},focus(){},click(){calls.push(label);this.onclick?.()}}
 }
 const dice=node('roll'),end=node('end'),finances=node('Finances'),properties=node('Properties (2)'),mineFin=node('My finances'),mineProp=node('My properties (2)')
 nodes.board={querySelector:()=>({querySelector:sel=>sel==='.dice'?dice:end})}
 nodes.game={hidden:false};nodes.gamebar={querySelectorAll:()=>[properties,finances]};nodes.shortcuts={querySelectorAll:()=>[mineFin,mineProp]}
 const ctx={state:{phase:'roll',turn:0,players:[{}]},net:null,busy:false,playing:true,watching:false,dialog:false,pending:false,mode:'full'}
 const doc={body:{classList:{contains:key=>key==='playing'?ctx.playing:ctx.watching}},querySelector:()=>ctx.dialog?{}:null,querySelectorAll:()=>[dice,end].filter(b=>b.dataset.keyboardAction),addEventListener(type,fn){assert.equal(type,'keydown');this.handler=fn}}
 const g=Function('$','document','localStorage','el','plain','current','ctx','calls',`
 let s=ctx.state,net=null,busy=false
 const requiredDecision=()=>ctx.pending,assistantMode=()=>ctx.mode,assistantSnapshot=()=>s,assistantSeat=()=>0,openAssistant=()=>calls.push('Penny')
 `+source+`
 return {normalShortcutKey,cleanShortcutPrefs,keyboardControls,keyboardHint,shortcutConflict,saveShortcutPrefs,defaultShortcutPrefs,get prefs(){return shortcutPrefs},set prefs(v){shortcutPrefs=v},
 sync(){s=ctx.state;net=ctx.net;busy=ctx.busy}}
 `)(id=>nodes[id],doc,storage,(tag,label)=>node(label,tag),(label,fn)=>Object.assign(node(label),{onclick:fn}),s=>s.players[s.turn],ctx,calls)
 const press=(key,extra={})=>{
  g.sync();const event={key,target:node('','body'),preventDefault(){this.prevented=true},...extra};doc.handler(event);return event
 }
 return {ctx,g,press,calls,writes,dice,end,finances,properties,mineFin,mineProp,node}
}
{
 const f=fixture(),{ctx,press,calls,g,dice,end}=f
 assert.deepEqual(g.prefs.keys,{roll:' ',end:'e',penny:'p',chat:'c',finances:'f',properties:'m'})
 assert(press(' ').prevented);assert.deepEqual(calls,['roll'])
 assert(press(' ',{repeat:true}).prevented);assert.deepEqual(calls,['roll'])
 for(const extra of [{defaultPrevented:true},{shiftKey:true},{ctrlKey:true},{altKey:true},{metaKey:true},{isComposing:true}])assert(!press(' ',extra).prevented)
 for(const target of [{isContentEditable:true},{closest:sel=>sel.includes('textarea')?{}:null},{closest:sel=>sel.includes('button')?{}:null}]){
  assert(!press(' ',{target}).prevented)
 }
 const focusedDice={closest:sel=>sel.startsWith('button')?dice:null};assert(press(' ',{target:focusedDice}).prevented)
 assert.deepEqual(calls,['roll','roll'])
 for(const [key,value] of [['dialog',true],['busy',true],['watching',true],['playing',false],['pending',true]]){
  const prev=ctx[key];ctx[key]=value;assert(!press(' ').prevented,key);ctx[key]=prev
 }
 for(const key of ['cpu','eliminated','finished','retirement','gameOver']){
  const object=key==='gameOver'?ctx.state:ctx.state.players[0];object[key]=true;assert(!press(' ').prevented,key);delete object[key]
 }
 dice.disabled=true;assert(!press(' ').prevented);dice.disabled=false;dice.inert=true;assert(!press(' ').prevented);dice.inert=false
 dice.isConnected=false;assert(!press(' ').prevented);dice.isConnected=true
 ctx.state.phase='purchase';assert(!press(' ').prevented);assert(!press('e').prevented)
 ctx.state.phase='end';assert(press('e').prevented);assert.equal(calls.at(-1),'end')
 end.disabled=true;assert(!press('e').prevented);end.disabled=false
 ctx.state.phase='roll';assert(!press('e').prevented)
 assert(press('p').prevented);assert.equal(calls.at(-1),'Penny')
 ctx.mode='off';assert(!press('p').prevented);ctx.mode='full'
 assert(press('f').prevented);assert.equal(calls.at(-1),'Finances')
 assert(press('m').prevented);assert.equal(calls.at(-1),'Properties (2)')
 assert(!press('c').prevented)
 ctx.state.doubles=1;assert(press(' ').prevented)
 const before=JSON.stringify(ctx.state);g.keyboardHint(dice,'roll')
 assert.equal(dice.attrs['aria-keyshortcuts'],'Space');assert.match(dice.title,/Spacebar/)
 g.prefs.keys.roll='r';g.saveShortcutPrefs();assert.equal(dice.attrs['aria-keyshortcuts'],'R');assert(!press(' ').prevented);assert(press('r').prevented)
 g.prefs.enabled=false;g.saveShortcutPrefs();assert.equal(dice.attrs['aria-keyshortcuts'],undefined);assert(!press('r').prevented)
 assert.equal(JSON.stringify(ctx.state),before,'shortcuts do not directly change game state')
}
{
 const {ctx,press,calls}=fixture()
 let allowed=true;ctx.net={r:{},mine:true,allowed:()=>allowed,openChat:()=>calls.push('Chat')}
 assert(press(' ').prevented);assert.equal(calls.at(-1),'roll')
 allowed=false;assert(!press(' ').prevented)
 ctx.net.mine=false;ctx.watching=true
 assert(!press(' ').prevented);assert(!press('e').prevented)
 assert(press('f').prevented);assert.equal(calls.at(-1),'My finances')
 assert(press('m').prevented);assert.equal(calls.at(-1),'My properties (2)')
 assert(press('c').prevented);assert.equal(calls.at(-1),'Chat','first chat can open before its dialog exists')
 ctx.net.chatDialog={open:true};assert(!press('c').prevented);ctx.net.chatDialog.open=false
 ctx.net.replaying=true;assert(!press('c').prevented);ctx.net.replaying=false
 ctx.watching=false;ctx.net.mine=true;allowed=true;assert(press(' ').prevented)
}
{
 const {g,writes,press}=fixture()
 const panel=g.keyboardControls(),enable=panel.children[0].children[1],rows=panel.children[2],status=panel.children[4]
 const [roll,end]=rows.children
 const change=roll.children[1]
 function capture(key,extra={}){change.onkeydown({key,preventDefault(){},stopPropagation(){},...extra})}
 change.onclick();capture('e');assert.match(status.textContent,/already assigned/);assert.equal(g.prefs.keys.roll,' ')
 capture('Escape');assert.equal(g.prefs.keys.roll,' ')
 change.onclick();capture('Tab');assert.equal(g.prefs.keys.roll,' ')
 change.onclick();capture('r');assert.equal(g.prefs.keys.roll,'r');assert.equal(writes.at(-1)[1].keys.roll,'r');assert(press('r').prevented)
 change.onclick();capture('F5');assert.match(status.textContent,/single key/);capture('Escape')
 end.children[2].onclick();assert.equal(g.prefs.keys.end,null)
 enable.checked=false;enable.onchange();assert(!press('r').prevented)
 panel.children[3].onclick();assert.equal(g.prefs.keys.roll,' ');assert.equal(g.prefs.enabled,true);assert.equal(g.prefs.keys.end,'e')
 assert.equal(writes.at(-1)[0],'dd-keyboard-shortcuts-v1')
}
{
 const {g}=fixture(JSON.stringify({enabled:false,keys:{roll:'r',end:'r',penny:null,chat:'Escape',finances:'ArrowUp',properties:'m'}}))
 assert.deepEqual(g.prefs,{enabled:false,keys:{roll:'r',end:null,penny:null,chat:null,finances:'ArrowUp',properties:'m'}})
 const bad=fixture('{').g;assert.deepEqual(bad.prefs,bad.defaultShortcutPrefs())
}
assert.match(html,/id="keyboardSettings"/)
assert.match(html,/\$\('keyboardSettings'\)\.replaceChildren\(keyboardControls\(\)\)/)
assert.match(html,/if\(name==='Game settings'\)d\.append\(keyboardControls\(\)/)
assert.match(html,/keyboardHint\(diceButton,'roll'\)/)
console.log('Keyboard shortcuts: assignment, conflicts, persistence, real button dispatch, online permissions, repeat and focus guards passed')
