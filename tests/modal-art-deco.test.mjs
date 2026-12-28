import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const code=html.slice(html.indexOf('const modalCloseSvg='),html.indexOf('// Includes dynamically created online room'))
class Node {
 constructor(tag,text='',cls=''){this.tagName=tag.toUpperCase();this.textContent=text;this.children=[];this.attrs={};this.classes=new Set(cls.split(' ').filter(Boolean));this.open=true;this.disabled=false;this.classList={contains:v=>this.classes.has(v),add:v=>this.classes.add(v),remove:v=>this.classes.delete(v)};this.dataset={}}
 set className(v){this.classes=new Set(v.split(' '))}
 get className(){return [...this.classes].join(' ')}
 get lastElementChild(){return this.children.at(-1)}
 getAttribute(k){return this.attrs[k]??null}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}
 append(...children){for(const c of children){c.remove();this.children.push(c);c.parentElement=this}}
 prepend(c){c.remove();this.children.unshift(c);c.parentElement=this}
 insertBefore(c,n){c.remove();this.children.splice(this.children.indexOf(n),0,c);c.parentElement=this}
 matches(s){return s.split(',').some(k=>k==='[hidden]'?this.hidden:k.startsWith('.')?this.classList.contains(k.slice(1)):this.tagName===k.toUpperCase())}
 closest(s){for(let n=this;n;n=n.parentElement)if(n.matches(s))return n;return null}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 click(){if(!this.disabled)this.onclick?.()}
}
const el=(tag,t='',c='')=>new Node(tag,t,c)
const plain=(t,f)=>Object.assign(el('button',t),{onclick:f})
let required=false
const {refreshModalHeading,modalExitAction}=Function('el','plain','requiredDecision','document','s','net',code+';return {refreshModalHeading,modalExitAction}')(el,plain,()=>required,{},null,null)
const d=el('dialog');d.id='detail'
const h=el('h2','Kaitaia section'),invest=plain('Confirm investment',()=>assert.fail('X must never confirm'))
let closed=0
const close=plain('Close',()=>{closed++;d.open=false})
close.gameAction=close.onclick;invest.gameAction=invest.onclick
const tools=el('div','','private-tools');tools.append(plain('Penny',()=>{}),plain('Chat',()=>{}))
d.append(h,invest,close,tools)
const original=d.querySelectorAll('button').filter(b=>b.gameAction)
refreshModalHeading(d)
const row=d.children[0],x=row.querySelector('.modal-close')
assert.equal(row.className,'modal-heading');assert.equal(row.children[0].textContent,'Kaitaia section')
assert.equal(x.getAttribute('aria-label'),'Close');assert.equal(x.title,undefined);assert.equal(x.dataset.iconTooltip,undefined);assert.match(x.innerHTML,/<svg.*<path/)
assert.equal(row.lastElementChild,x);assert.equal(tools.parentElement,row)
assert.equal(close.getAttribute('tabindex'),'-1');assert(close.classList.contains('modal-original-close'))
assert.deepEqual(d.querySelectorAll('button').filter(b=>b.gameAction),original)
refreshModalHeading(d);assert.equal(d.children[0],row)
x.click();assert.equal(closed,1)
d.open=true;required=true;refreshModalHeading(d)
assert(!d.querySelector('.modal-heading'));assert.equal(close.getAttribute('tabindex'),null)
assert(!close.classList.contains('modal-original-close'));assert(!h.classList.contains('modal-original-title'))
x.click();assert.equal(closed,1)
required=false
const mandatory=el('dialog');mandatory.id='detail';mandatory.append(el('h2','Auction'),plain('Bid',()=>{}),plain('Pass',()=>{}))
assert.equal(modalExitAction(mandatory),null);refreshModalHeading(mandatory);assert(!mandatory.querySelector('.modal-close'))
const prompt=el('dialog');prompt.className='game-prompt';let cancelled=0
const actions=el('div','','prompt-actions');const cancel=plain('Cancel',()=>cancelled++);actions.append(cancel,plain('Confirm',()=>assert.fail()))
prompt.append(el('h2','Confirm?'),actions);refreshModalHeading(prompt)
assert(!cancel.classList.contains('modal-original-close'));prompt.querySelector('.modal-close').click();assert.equal(cancelled,1)
const assistant=el('dialog');assistant.id='gameAssistant';assistant.append(plain('Close',()=>{}));assert.equal(modalExitAction(assistant),null)
for(const [index,colour] of [[0,'#087951'],[1,'#9f6715'],[2,'#8b4bae'],[3,'#2364b0']])assert.match(html,new RegExp('region-marker\\.scenery-'+index+'\\{background:[^}]*'+colour))
const art='board-economy.webp',asset=readFileSync(art)
assert(existsSync(art));assert.equal(asset.toString('ascii',0,4),'RIFF');assert.equal(asset.toString('ascii',8,12),'WEBP')
assert(asset.length<500000,'board artwork should be quick to load')
assert(readFileSync('sw.js','utf8').includes('./'+art+'?v=51'));assert(readFileSync('scripts/prepare-hosting.mjs','utf8').includes(art))
assert.match(html,/board-economy\.webp\?v=51/);assert(html.includes('board-dd'))
assert.match(html,/\.board-interior \.center::before\{background:none;opacity:0\}/)
assert.match(html,/dialog \.modal-heading\{position:sticky;top:0/)
assert.match(readFileSync('online.js','utf8'),/n.classList.contains\("modal-heading"\)/)
console.log('Illustrated economy artwork, region colours, accessible sticky modal X, cancellation, required decisions and unchanged replay indices passed.')
