import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const source=html.split('<script type="module">')[1]
const css=html.split('<style>')[1].split('</style>')[0]
const nodes={}
let watch=false,compact=false,calls=[]
function el(tag,textContent='',className=''){
 return {tagName:tag.toUpperCase(),textContent,className,children:[],dataset:{},isConnected:true,disabled:false,inert:false,style:{setProperty(){}},attrs:{},setAttribute(k,v){this.attrs[k]=v},append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},querySelectorAll(){return this.children.flatMap(x=>x.tagName==='BUTTON'?[x]:x.querySelectorAll())},showModal(){this.open=true},close(){this.open=false},classList:{add(){}}}
}
function plain(t,fn){const b=el('button',t);b.click=fn;return b}
function original(t){const b=plain(t,()=>calls.push(t));b.gameAction=()=>{};return b}
for(const id of ['gamebar','shortcuts','quickNavigation','dash','navigationMore'])nodes[id]=el('div')
nodes.gamebar.append(...['Properties (14)','Finances','Trade','Activity','Menu'].map(original))
nodes.shortcuts.append(...['Penny · cash buffer','My cards (2)','Stats','New opportunities (3)','Career','Players'].map(original))
const g=Function('$','document','window','el','plain','MutationObserver',
 'let net=null,busy=false;const compactTurnQuery="compact";'+source.slice(source.indexOf('const navigationGroups='),source.indexOf('window.addEventListener(\'resize\',()=>{if($(\'navigationMore\')'))+';return {navigationKind,navigationSources,navigationButton,syncQuickNavigation,overflowNavigation,activateNavigation,navigationOrder,navigationGroups,setBusy(x){busy=x},setNet(x){net=x}}'
)(id=>nodes[id],{body:{classList:{contains:k=>k==='watching'&&watch}}},{matchMedia:()=>({matches:compact})},el,plain,class {})
const originals=[...nodes.gamebar.children]
g.syncQuickNavigation()
assert.deepEqual(nodes.gamebar.children,originals)
const buttons=nodes.quickNavigation.querySelectorAll()
assert.deepEqual(buttons.map(b=>b.dataset.nav),['opportunities','penny','cards','career','properties','finances','trade','players','stats','history','menu','more'])
assert(buttons.every(b=>!b.gameAction&&b.attrs['aria-label']&&!b.attrs['aria-label'].startsWith('My ')))
assert.equal(buttons.find(b=>b.dataset.nav==='cards').attrs['aria-label'],'Cards (2)')
assert.equal(buttons.find(b=>b.dataset.nav==='opportunities').attrs['aria-label'],'Opportunities (3)')
assert.match(buttons[0].innerHTML,/<svg/)
buttons.find(b=>b.dataset.nav==='properties').click()
assert.equal(calls.pop(),'Properties (14)')
// Replaced canonical callback is resolved at click time.
nodes.gamebar.children[0]=original('Properties (15)')
buttons.find(b=>b.dataset.nav==='properties').click()
assert.equal(calls.pop(),'Properties (15)')
nodes.gamebar.children[0].disabled=true
g.activateNavigation('properties');assert.equal(calls.length,0)
g.setBusy(true);g.activateNavigation('trade');assert.equal(calls.length,0);g.setBusy(false)
g.setNet({replaying:true});g.activateNavigation('trade');assert.equal(calls.length,0);g.setNet(null)
watch=true
nodes.shortcuts.replaceChildren(...['My opportunities','Penny','My cards (1)','Career','My properties (8)','My finances','Trade','Stats','Players','History','Menu'].map(original))
g.syncQuickNavigation();g.activateNavigation('properties');assert.equal(calls.pop(),'My properties (8)')
g.overflowNavigation()
assert.deepEqual(nodes.navigationMore.children[1].children.map(b=>b.dataset.nav),['stats','players','history','menu'])
compact=true;g.overflowNavigation()
assert.deepEqual(nodes.navigationMore.children[1].children.map(b=>b.dataset.nav),['career','trade','stats','players','history','menu'])
nodes.navigationMore.children[1].children[0].click();assert(!nodes.navigationMore.open);assert.equal(calls.pop(),'Career')
assert.deepEqual(g.navigationOrder,['opportunities','properties','finances','penny','cards','career','trade','more'])
assert.match(css,/#dash\.navigation-ready #gamebar[^}]*visibility:hidden!important/)
assert.match(css,/#dash\.navigation-ready #quickNavigation\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/)
assert.match(css,/#dash\.navigation-ready #quickNavigation\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/)
assert.match(source,/session\.children\[1\]\.classList\.add\('session-exit'\)/)
assert.match(source,/session\.children\[2\]\.classList\.add\('session-exit'\)/)
assert.match(source,/group\('Settings'\)/);assert.match(source,/group\('Help & rules'\)/)
console.log('Quick navigation grouping, labels/counts, accessibility, live action delegation, replay safety, overflow and session menu verified.')
