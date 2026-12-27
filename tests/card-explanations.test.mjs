import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const code=html.slice(html.indexOf('const decks='),html.indexOf('function eventArt('))+html.slice(html.indexOf('function statLedger('),html.indexOf('function statRoll('))
function el(tag,textContent='',className=''){
 return {tag,textContent,className,children:[],style:{},dataset:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(q){return flatten(this).find(e=>e.tag==='button')}}
}
const flatten=e=>[e,...e.children.flatMap(flatten)]
const button=(label,gameAction,disabled=false)=>Object.assign(el('button',label),{gameAction,disabled})
const cpuButton=(...args)=>{const b=button(...args);b.dataset.cpuChoice='true';return b}
const money=n=>'$'+n.toLocaleString('en-NZ')
const detail=el('dialog'),countdown=Object.assign(el('div'),{getBoundingClientRect:()=>({height:32})}),classes=new Set(),props={}
const document={body:{classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)},style:{setProperty:(k,v)=>props[k]=v,removeProperty:k=>delete props[k]}}}
let randomCalls=0,rand=()=>.25
const notes=[]
const api=Function('el','money','button','cpuButton','$','note','current','randomDraw','playingSeat','handoff','offences','offence','councils','board','regionalInvestment','trackIndex','document',
 'let s;function render(){};'+code+";eventIllustration=()=>el('div','','cardart');return {decks,cardStories,cardTerms,cardDetails,cardDuration,cardActions,heldCardsPanel,developmentCardNotice,cardExpiryStatus,renderCardCountdown,drawCard,expireCards,eventDialog,setState:v=>s=v}"
)(el,money,button,cpuButton,id=>id==='heldCardCountdown'?countdown:detail,(...args)=>notes.push(args),(s)=>s.players[0],()=>{randomCalls++;return rand()},p=>!p.finished&&!p.eliminated,()=>{},[['Test offence']],()=>['Test offence'],s=>s.councils,[{region:0}],()=>{},(_,id)=>id,document)
const {decks,cardStories,cardTerms,cardDetails,cardDuration,heldCardsPanel,drawCard,expireCards,eventDialog}=api
const counts={}
function state(kind,id,cash=10000){
 const player={name:'A',cash,laps:4,cards:[],pos:0,politicalLevel:0}
 const s={players:[player],settings:{careerMode:true},phase:'event',event:{kind,id},turn:0,doubles:0,councils:[{fund:0,collected:0}]}
 detail.close();api.setState(s);return s
}
const actionLabels=()=>flatten(detail).filter(x=>x.tag==='button'&&x.gameAction).map(x=>x.textContent)
const press=label=>{const b=flatten(detail).find(x=>x.tag==='button'&&x.textContent===label);assert(b&&!b.disabled,'Missing enabled action: '+label);b.gameAction()}
for(const [kind,deck] of Object.entries(decks)){
 assert.equal(deck.length,20);assert.equal(cardStories[kind].length,20)
 for(const [id,[name,amount,action]] of deck.entries()){
  counts[action||'cash']=(counts[action||'cash']||0)+1
  const s=state(kind,id),p=s.players[0],before=JSON.stringify(s),calls=randomCalls
  const terms=cardTerms(kind,id,p),box=cardDetails(kind,id,p)
  assert(terms.effect&&terms.use&&terms.duration,name)
  assert.deepEqual(box.children[0].children.map(r=>r.children[0].textContent),['What it does','How to use it','How long'])
  assert(!flatten(box).some(e=>['button','input','select'].includes(e.tag)))
  assert.equal(JSON.stringify(s),before);assert.equal(randomCalls,calls)
  eventDialog()
  assert(flatten(detail).some(e=>e.className==='event-card-details'),name)
  assert.equal(JSON.stringify(s),before,'Drawing the dialog must not alter the game')
  if(!action){
   assert(terms.effect.includes(money(Math.abs(amount))),name)
   assert.match(terms.duration,/One-off/)
   assert.deepEqual(actionLabels(),['Continue'])
   press('Continue');assert.equal(p.cash,10000+amount)
   assert.equal(s.councils[0].fund,kind==='government'&&amount<0&&/levy|infrastructure|road maintenance/i.test(name)?-amount:0)
  }else if(action==='voucher'||action==='consent'){
   assert.match(terms.duration,/third Payday/)
   assert.match(terms.effect,action==='voucher'?/10%/:/without owning the whole colour set/)
   assert.match(terms.use,/automatically/)
   assert.deepEqual(actionLabels(),['Keep card'])
   press('Keep card');assert.equal(p.cash,10000)
   assert.deepEqual(p.cards,[{kind,id,expires:7}])
   const owned=el('div');heldCardsPanel(owned,p)
   assert(flatten(owned).some(e=>e.textContent.includes('3 Paydays remaining')))
   p.laps=6;expireCards(p);assert.equal(p.cards.length,1);assert.match(cardDuration(p.cards[0],p),/1 Payday remaining/)
   p.laps=7;expireCards(p);assert.equal(p.cards.length,0)
  }else if(action==='risk'){
   assert.deepEqual(actionLabels(),['Invest $1,000','Decline'])
   assert.match(terms.effect,/50%/);assert.match(terms.effect,/\$1,500/)
   press('Decline');assert.equal(p.cash,10000)
  }else if(action==='summons'){
   assert.match(terms.effect,/minor offence results in a fine/);assert.match(terms.duration,/Court hearing/)
   assert.deepEqual(actionLabels(),['Acknowledge'])
   press('Acknowledge');assert.equal(p.summons,true)
  }else if(action==='election'){
   assert.match(terms.effect,/\$18,000/);assert.match(terms.duration,/three Paydays/)
   assert.deepEqual(actionLabels(),['Start campaign','Decline'])
   assert.equal(flatten(detail).filter(e=>e.tag==='select').length,1)
   press('Decline');assert.equal(p.cash,10000)
  }
  assert.equal(s.event,null);assert.equal(s.phase,'end')
 }
}
assert.deepEqual(counts,{cash:51,summons:1,election:1,voucher:1,consent:3,risk:3})
// Immediate result, with no double credit on Continue.
for(const [value,expected] of [[.1,11500],[.9,9000]]){
 const s=state('opportunity',4);rand=()=>value;eventDialog();press('Invest $1,000');assert.equal(s.players[0].cash,expected);assert(s.event.result)
 eventDialog();assert.deepEqual(actionLabels(),['Continue']);press('Continue');assert.equal(s.players[0].cash,expected)
}
// All three elected roles and cash/loan card application text.
for(const [i,pay] of [18000,40000,100000].entries())assert(cardTerms('government',5,{politicalLevel:i}).effect.includes(money(pay)))
const notice=api.developmentCardNotice({laps:4},{voucher:{expires:7},card:{expires:7},set:false,consent:false})
assert.equal(notice.length,2);assert.match(notice[0].textContent,/already includes your 10% discount/)
assert.equal(api.developmentCardNotice({laps:4},{card:{expires:7},set:true}).length,0)
// Actual draw algorithm: decks independent, shuffled, recycled, and held cards excluded.
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function drawLife(seed){
 const s=state('life',0);rand=seeded(seed);const draws=[]
 for(let i=0;i<20;i++){assert(drawCard('life'));draws.push(s.event.id)}
 assert.equal(new Set(draws).size,20);assert.equal(s.decks.life.length,0);assert(!s.decks.government&&!s.decks.opportunity)
 assert(drawCard('life'));assert.equal(s.decks.life.length,19)
 return draws
}
assert.deepEqual(drawLife(123),drawLife(123));assert.notDeepEqual(drawLife(123),drawLife(456))
const s=state('opportunity',2);s.players.push({laps:4,cards:[{kind:'opportunity',id:2,expires:7}]})
rand=seeded(999)
for(let i=0;i<25;i++){assert(drawCard('opportunity'));assert.notEqual(s.event.id,2)}
assert.match(html,/\.event-card-actions\{position:sticky;bottom:0/)
assert.match(html,/heldCardsPanel\(d,p\)/)
const expiry=api.cardExpiryStatus({}, {pos:48,laps:5}, {expires:6});assert.deepEqual(expiry,{left:1,spaces:12,last:true,imminent:true});assert.equal(api.cardExpiryStatus({}, {pos:47,laps:5}, {expires:6}).imminent,false);assert.equal(api.cardExpiryStatus({}, {pos:0,laps:4}, {expires:7}).spaces,180)
const live=state('opportunity',2),player=live.players[0];player.cards=[{kind:'opportunity',id:2,expires:7}]
api.renderCardCountdown(live,player,false);assert.equal(countdown.hidden,false);assert(classes.has('card-countdown-open'));assert(flatten(countdown).some(e=>e.textContent.includes('3 Paydays')))
player.laps=6;player.pos=47;api.renderCardCountdown(live,player,true);assert(flatten(countdown).some(e=>e.textContent.startsWith('Last lap:')))
player.pos=48;api.renderCardCountdown(live,player,true);assert(flatten(countdown).some(e=>e.textContent.includes('may expire on your next roll')))
player.cards=[];api.renderCardCountdown(live,player,true);assert.equal(countdown.hidden,true);assert(!classes.has('card-countdown-open'))
assert(readFileSync('online.js','utf8').includes('n.classList.contains("held-cards-private")'))
console.log('All 60 actual cards, effects, controls, expiry, deck shuffling, and held-card exclusion verified.')
