import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const online=readFileSync('online.js','utf8').replace('export function openOnline','function openOnline')
const noticeSource=html.slice(html.indexOf('function temporaryNotice('),html.indexOf('let rentalToast'))
const enterSource=html.slice(html.indexOf('function bindMessageEnter('),html.indexOf('function shortcutEventKey('))
let doc,timers=new Map(),nextTimer=0,mode='normal'
function el(tag,text='',className=''){
 return {tagName:tag.toUpperCase(),textContent:text,className,children:[],attrs:{},listeners:{},disabled:false,
  setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
  append(...children){for(const child of children){child.parent=this;this.children.push(child)}},
  remove(){this.removed=true;if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)},
  addEventListener(type,fn){this.listeners[type]=fn},
  click(){this.onclick?.({stopPropagation(){}})},
  ...(mode==='popover'&&tag==='div'?{showPopover(){this.shown=true}}:mode==='broken-popover'&&tag==='div'?{showPopover(){throw Error('Unsupported')}}:{})
 }
}
doc={body:el('body'),activeElement:null,modals:[],querySelectorAll(sel){return sel==='dialog:modal'?this.modals:[]},querySelector(){return null}}
const {temporaryNotice,bindMessageEnter}=Function('el','document','setTimeout','clearTimeout',noticeSource+enterSource+';return {temporaryNotice,bindMessageEnter}')(el,doc,(fn,delay)=>{timers.set(++nextTimer,{fn,delay});return nextTimer},id=>timers.delete(id))
function fireTimer(){const [id,t]=timers.entries().next().value;timers.delete(id);t.fn()}
{
 let calls=0
 const n=temporaryNotice('Your turn','room-notice reminder',8000,'alert',()=>calls++)
 const [copy,close]=n.children
 assert.equal(copy.textContent,'Your turn');assert.equal(copy.attrs.role,'alert');assert.equal(close.attrs['aria-label'],'Dismiss notification');assert.equal(close.type,'button');assert(!close.gameAction)
 assert.equal(n.parent,doc.body);assert.equal(timers.size,1);assert.equal([...timers.values()][0].delay,8000)
 close.listeners.focus();assert.equal(timers.size,0);close.listeners.blur();assert.equal(timers.size,1)
 close.click();assert(n.removed);assert.equal(calls,1);assert.equal(timers.size,0)
 n.dismissNotice();assert.equal(calls,1)
}
{
 const modal=el('dialog');doc.modals=[modal];doc.activeElement={closest:()=>modal}
 mode='popover'
 const n=temporaryNotice('New chat message','chat-arrival',5000)
 assert.equal(n.parent,modal);assert(n.shown);assert.equal(n.attrs.popover,'manual');assert.equal(n.children[0].attrs['aria-live'],'polite')
 fireTimer();assert(n.removed)
 mode='broken-popover'
 const m=temporaryNotice('Confirmed','room-notice',6000)
 assert.equal(m.attrs.popover,undefined);assert.equal(m.parent,modal);m.children[1].click();assert(m.removed)
 mode='normal';doc.modals=[];doc.activeElement=null
}
{
 const {Session}=Function('document',online+';return {Session}')(doc)
 const s=Object.assign(Object.create(Session.prototype),{g:{temporaryNotice},r:{},chatData:{unread:new Map([['',2]])}})
 s.showNotice('One');const first=s.notice
 s.showNotice('Two',true);assert(first.removed);assert.equal(timers.size,1);assert(s.notice.className.includes('reminder'))
 s.notice.children[1].click();assert.equal(s.notice,null)
 s.showChatArrival('Incoming');const chat=s.chatNotice;chat.children[1].click();assert.equal(s.chatNotice,null);assert.equal(s.chatData.unread.get(''),2)
 s.showChatArrival('New incoming');assert(s.chatNotice);fireTimer();assert.equal(s.chatNotice,null)
}
{
 const input=el('textarea'),send=el('button');let sent=0
 send.onclick=()=>sent++
 bindMessageEnter(input,send);assert.equal(input.attrs.enterkeyhint,'send')
 const key=(key,extra={})=>{
  const e={key,...extra,preventDefault(){this.prevented=true}}
  input.listeners.keydown(e);return e
 }
 assert(key('Enter').prevented);assert.equal(sent,1)
 assert(key('Enter',{repeat:true}).prevented);assert.equal(sent,1)
 for(const extra of [{shiftKey:true},{ctrlKey:true},{altKey:true},{metaKey:true},{isComposing:true},{keyCode:229},{defaultPrevented:true}])assert(!key('Enter',extra).prevented)
 assert(!key(' ').prevented);assert.equal(sent,1)
 send.disabled=true;assert(key('Enter').prevented);assert.equal(sent,1)
 send.disabled=false;assert(key('Enter').prevented);assert.equal(sent,2)
}
{
 const text=t=>({nodeType:3,textContent:t})
 const node=(tag,className='',...childNodes)=>({nodeType:1,tagName:tag.toUpperCase(),className,childNodes,classList:{contains:k=>className.split(' ').includes(k)},getAttribute:()=>null})
 const heading=node('h2','',text('Public decision'))
 const detail={open:true,childNodes:[heading,node('div','chat-arrival dismissible-notice',text('Private sender notification')),node('div','room-notice reminder',text('Local nudge')),node('section','oprow op-dismissed',text('Dismissed private opportunity')),node('div','op-dismiss-toolbar',text('Dismiss all')),node('details','dismissed-opportunities',text('Restore all')),node('button','op-dismiss-control',text('Private dismiss'))],querySelector:()=>({textContent:'Public decision'})}
 doc.getElementById=()=>detail;doc.hidden=false
 const {Session}=Function('document',online+';return {Session}')(doc)
 let published
 const session=Object.assign(Object.create(Session.prototype),{g:{state:{}},uid:'A',actor:0,rev:2,code:'ROOM',r:{members:['A','B']},api:{publishView:async(code,rev,view)=>{published=view}}})
 await session.publishView()
 assert.match(published,/Public decision/);assert(!published.includes('Private sender'));assert(!published.includes('Local nudge'));for(const label of ['Dismissed private opportunity','Dismiss all','Restore all','Private dismiss'])assert(!published.includes(label))
}
assert.match(html,/bindMessageEnter\(input,send\)/)
assert.match(online,/g\.bindMessageEnter\(input,send\)/)
assert.match(html,/temporaryNotice\(message,'room-notice rental-confirmation'/)
assert.match(online,/if\(changed\)this\.notice\?\.dismissNotice\(\)/)
assert.match(html,/\.dismissible-notice button\.notice-dismiss\{[^}]*pointer-events:auto/)
console.log('Manual and automatic notification dismissal, modal placement, popover fallback, replacement, unread preservation and keyboard send passed.')
