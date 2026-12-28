import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const firebase=readFileSync('firebase-online.js','utf8'),online=readFileSync('online.js','utf8'),rules=readFileSync('firestore.rules','utf8');
const docs=[],listeners=[],writes=[];
const room=code=>({path:'tables/'+code});
const collection=(parent,...parts)=>({path:[parent.path,...parts].join('/')});
const doc=(parent,...parts)=>({id:parts.at(-1)||'randomID',path:[parent.path,...(parts.length?parts:['randomID'])].join('/')});
const query=(path,...options)=>({path,options});
const onSnapshot=(query,options,receive,error)=>{const item={query,options,receive,error,stopped:false};listeners.push(item);return ()=>item.stopped=true};
const setDoc=async(ref,data)=>writes.push({ref,data});
const writeBatch=()=>({set(ref,data){docs.push({ref,data})},commit:async()=>writes.push(...docs)});
const {listenChat,sendChat}=Function('metrics','room','collection','doc','query','orderBy','limit','onSnapshot','serverTimestamp','setDoc','writeBatch','db',firebase.slice(firebase.indexOf('export function listenChat')).replaceAll('export ','')+';return {listenChat,sendChat}')({chatSubscriptions:0,chatSnapshots:0,chatWrites:0},room,collection,doc,query,(...x)=>x,n=>n,onSnapshot,()=>123,setDoc,writeBatch,{});
const received=[];
const stop=listenChat('ABCDE234','A',(kind,rows)=>received.push({kind,rows}),()=>{});
assert.deepEqual(listeners.map(x=>x.query.path.path),['tables/ABCDE234/chatPublic','tables/ABCDE234/chatInbox/A/messages']);
assert(listeners.every(x=>x.query.options[1]===30&&x.options.includeMetadataChanges));
listeners[0].receive({metadata:{fromCache:true},docs:[]});assert.equal(received.length,0);
listeners[0].receive({metadata:{hasPendingWrites:false},docs:[{id:'one',data:()=>({by:'B',text:'Hello',created:{toMillis:()=>123}})}]});
assert.equal(received[0].rows[0].text,'Hello');stop();assert(listeners.every(x=>x.stopped));
await sendChat('ABCDE234','A',null,' Hello ');assert.equal(writes.length,1);assert.equal(writes[0].data.text,'Hello');
await sendChat('ABCDE234','A','B','Private');assert.equal(writes.length,3);
assert.deepEqual(writes.slice(1).map(x=>x.ref.path),['tables/ABCDE234/chatInbox/A/messages/randomID','tables/ABCDE234/chatInbox/B/messages/randomID']);
await assert.rejects(sendChat('ABCDE234','A','A','test'));await assert.rejects(sendChat('ABCDE234','A',null,'x'.repeat(501)));
assert(rules.includes('controlled(chatRoom(),seat)'));assert(rules.includes('getAfter(/databases/$(db)/documents/tables/$(code)/chatInbox/$(other)/messages/$(id)).data==m'));
assert(online.includes('control("Minimise",()=>this.toggleFollow(false))'));assert(online.includes('this.stopView?.();this.stopView=null;this.liveDialog.close()'));
console.log('Chat query scope, listener cleanup, public/private writes, validation and spectator minimise contracts passed.');

// Room-lifetime notifications: old history and own messages are silent.
const {Session}=Function(online.replace('export function openOnline','function openOnline')+';return {Session}')();
globalThis.document={hidden:false,querySelectorAll:()=>[]};
let subscribed=0,stopped=0,receive,fail,alerts=0;
const notices=[];
const session=Object.assign(Object.create(Session.prototype),{
 uid:'A',code:'ROOM',r:{members:['A','B','C'],status:'playing',profiles:{B:{name:'Bee'},C:{name:'Cee'}}},
 g:{state:{players:[{}, {}, {}]},playAlert(kind){assert.equal(kind,'chat');alerts++}},
 api:{listenChat(code,uid,onRows,onError){assert.equal(uid,'A');subscribed++;receive=onRows;fail=onError;return ()=>stopped++}},
 showChatArrival(text){notices.push(text)},showLiveView(){}
});
const msg=(id,by,created,to=null)=>({id,by,created,to,text:'test'});
session.startChatListener();session.startChatListener();assert.equal(subscribed,1);
const old=msg('old','B',100),pub=msg('next','B',101);
receive('public',[old]);receive('private',[]);assert.equal(alerts,0);
receive('public',[pub,old]);assert.equal(alerts,1);assert.equal(session.chatState().unread.get(''),1);
receive('public',[pub,old]);assert.equal(alerts,1);
receive('public',[msg('own','A',102),pub,old]);assert.equal(alerts,1);
receive('private',[msg('private','C',103,'A')]);assert.equal(alerts,2);
assert.equal(session.chatState().unread.get('C'),1);assert.match(notices.at(-1),/private message from Cee/);
session.markChatRead('C');assert.equal(session.chatState().unread.size,1);
session.chatDialog={open:true,close(){this.open=false}};session.chatSelection='';
receive('public',[msg('read','B',104)]);assert.equal(alerts,3);assert.equal(session.chatState().unread.get(''),1);
session.closeChat();assert.equal(stopped,0);
receive('public',[msg('minimised','B',105)]);assert.equal(alerts,4);assert.equal(session.chatState().unread.get(''),2);
fail(new Error('Offline'));assert.equal(stopped,1);assert.match(session.chatState().error,/Chat unavailable/);
session.startChatListener();assert.equal(subscribed,2);
receive('public',[msg('minimised','B',105)]);assert.equal(alerts,4);
session.stopChat();assert.equal(stopped,2);receive('public',[msg('late','B',106)]);assert.equal(alerts,4);
console.log('Room-lifetime chat, unread routes, sender filtering, deduplication and cleanup passed.');
