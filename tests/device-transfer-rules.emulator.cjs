// Optional real Firestore rules integration test; run through Firebase emulators:exec.
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {readFileSync}=require('node:fs');
const {doc,getDoc,setDoc,updateDoc,writeBatch,serverTimestamp,Timestamp}=require('firebase/firestore');
const assert=require('node:assert/strict');
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-dice-and-dollars',firestore:{rules:readFileSync('firestore.rules','utf8')}});
 try{
  const db=id=>env.authenticatedContext(id).firestore(),room='ABCDEFGH',key='AAAAAAAAAA';
  const r=(d)=>doc(d,'tables',room),q=(d,k)=>doc(d,'deviceTransfers',k),move=(d,n)=>doc(r(d),'moves',String(n));
  await env.withSecurityRulesDisabled(async ctx=>{
   const d=ctx.firestore();
   await setDoc(r(d),{build:'066ed',status:'playing',host:'laptop',members:['laptop','other'],profiles:{laptop:{name:'Turi'},other:{name:'B'}},actor:'laptop',rev:1,last:{by:'other',next:'laptop',rev:1,command:'[]',finished:false},updated:Timestamp.now()});
   await setDoc(move(d,1),{by:'other',next:'laptop',rev:1,command:'[]',finished:false});
   await setDoc(q(d,'BBBBBBBBBB'),{target:'phone',created:Timestamp.fromMillis(Date.now()-301000)});
  });
  const laptop=db('laptop'),phone=db('phone'),other=db('other'),outsider=db('outsider');
  await assertSucceeds(setDoc(q(phone,key),{target:'phone',created:serverTimestamp()}));
  await assertFails(getDoc(r(phone)));
  await assertFails(getDoc(move(phone,1)));
  await assertFails(setDoc(q(outsider,'CCCCCCCCCC'),{target:'phone',created:serverTimestamp()}));
  const approve=(d,k,seat,target,extra={})=>{
   const b=writeBatch(d);
   b.update(r(d),{controllers:{[seat]:target},lastTransfer:{seat,key:k},updated:serverTimestamp(),...extra});
   b.update(q(d,k),{room,seat,approved:serverTimestamp()});
   return b.commit();
  };
  await assertFails(approve(outsider,key,'laptop','phone'));
  await assertFails(approve(other,key,'laptop','phone'));
  await assertFails(approve(laptop,'BBBBBBBBBB','laptop','phone'));
  await assertFails(approve(laptop,key,'laptop','outsider'));
  await assertFails(approve(laptop,key,'laptop','phone',{rev:2}));
  await assertSucceeds(approve(laptop,key,'laptop','phone'));
  await assertSucceeds(getDoc(r(phone)));await assertSucceeds(getDoc(move(phone,1)));
  await assertFails(getDoc(r(laptop)));await assertFails(getDoc(move(laptop,1)));
  const hint=(d,rev)=>updateDoc(r(d),{hint:'property',hintRev:rev,hintAt:serverTimestamp()});
  await assertSucceeds(hint(phone,1));await assertFails(hint(phone,0));
  await assertFails(hint(laptop,1));await assertFails(hint(other,1));
  const newRoom=(await getDoc(r(phone))).data();
  assert.equal(newRoom.rev,1);assert.equal(newRoom.actor,'laptop');
  assert.deepEqual(newRoom.members,['laptop','other']);
  assert.equal((await getDoc(q(phone,key))).data().room,room);
  await assertFails(approve(phone,key,'laptop','phone'));
  const submit=d=>{
   const b=writeBatch(d),m={by:'laptop',next:'other',rev:2,command:'[]',finished:false};
   b.set(move(d,2),m);b.update(r(d),{rev:2,actor:'other',last:m,status:'playing',updated:serverTimestamp()});return b.commit();
  };
  await assertFails(submit(laptop));await assertSucceeds(submit(phone));
  await assertSucceeds(setDoc(doc(r(phone),'live','nudge'),{rev:2,by:'laptop',to:'other',updated:serverTimestamp()}));
  await assertFails(setDoc(doc(r(laptop),'live','nudge'),{rev:2,by:'laptop',to:'other',updated:serverTimestamp()}));
  await assertSucceeds(setDoc(q(laptop,'DDDDDDDDDD'),{target:'laptop',created:serverTimestamp()}));
  await assertSucceeds(approve(phone,'DDDDDDDDDD','laptop','laptop'));
  await assertSucceeds(getDoc(r(laptop)));await assertFails(getDoc(r(phone)));
  const publicRef=d=>doc(r(d),'chatPublic','one');
  const inbox=(d,seat,id)=>doc(r(d),'chatInbox',seat,'messages',id);
  const publicMessage={by:'laptop',to:null,text:'Hello',created:serverTimestamp()};
  await assertSucceeds(setDoc(publicRef(laptop),publicMessage));
  await assertSucceeds(getDoc(publicRef(other)));await assertFails(getDoc(publicRef(outsider)));
  await assertFails(setDoc(doc(r(other),'chatPublic','spoof'),publicMessage));
  const privateMessage={by:'laptop',to:'other',text:'A deal?',created:serverTimestamp()};
  await assertFails(setDoc(inbox(laptop,'laptop','single'),privateMessage));
  const send=writeBatch(laptop);send.set(inbox(laptop,'laptop','pair'),privateMessage);send.set(inbox(laptop,'other','pair'),privateMessage);
  await assertSucceeds(send.commit());
  await assertSucceeds(getDoc(inbox(laptop,'laptop','pair')));
  await assertSucceeds(getDoc(inbox(other,'other','pair')));
  await assertFails(getDoc(inbox(other,'laptop','pair')));
  await assertFails(getDoc(inbox(outsider,'other','pair')));
  await assertFails(getDoc(inbox(phone,'laptop','pair')));
  await assertFails(setDoc(inbox(other,'other','pair'),{...privateMessage,text:'Changed'}));
  console.log('Firestore emulator: device handoff and chat security passed.');
 }finally{await env.cleanup()}
})().catch(e=>{console.error(e);process.exitCode=1});
