import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {
  getFirestore,
  initializeFirestore,
  updateDoc,
  doc,
  getDocFromServer,
  getDocsFromServer,
  query,
  collection,
  where,
  orderBy,
  limit,
  runTransaction,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const app = initializeApp({
  apiKey: "AIzaSyBybgoUN6ozLS0R7aGqFjChUvX5-XN2JwA",
  authDomain: "dice-and-dollars.firebaseapp.com",
  projectId: "dice-and-dollars",
  storageBucket: "dice-and-dollars.firebasestorage.app",
  messagingSenderId: "699410723607",
  appId: "1:699410723607:web:7679531702620ce02e3d52",
});
let compatibility=false;
try{compatibility=localStorage.getItem("dd-network-compat")==="1"}catch{}
const auth = getAuth(app),
  db = compatibility?initializeFirestore(app,{experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false}):getFirestore(app);
let pending;
export async function identity() {
  if (!pending)
    pending = new Promise((resolve, reject) => {
      const stop = onAuthStateChanged(
        auth,
        (user) => {
          stop();
          if (user) resolve(user.uid);
          else signInAnonymously(auth).then((r) => resolve(r.user.uid), reject);
        },
        reject,
      );
    }).catch((e) => {
      pending = null;
      throw e;
    });
  return pending;
}
export const build = "066fc";
const metrics={roomUpdates:0,historyQueries:0,historyDocs:0,receiptReads:0,refreshes:0,hints:0,viewWrites:0,viewUpdates:0,moveTransactions:0,moveAttempts:0,moveCommits:0,chatSnapshots:0,chatSubscriptions:0,chatWrites:0,nudgeWrites:0,nudgeSnapshots:0};
export function connectionStats(){return {"room updates":metrics.roomUpdates,"history queries":metrics.historyQueries,"history actions":metrics.historyDocs,"recovery checks":metrics.receiptReads,"connection checks":metrics.refreshes,"activity updates":metrics.hints,"live panels sent":metrics.viewWrites,"live panels received":metrics.viewUpdates,"move transactions":metrics.moveTransactions,"transaction attempts":metrics.moveAttempts,"move commits":metrics.moveCommits,"chat subscriptions":metrics.chatSubscriptions,"chat snapshots":metrics.chatSnapshots,"chat writes":metrics.chatWrites,"nudges sent":metrics.nudgeWrites,"nudge snapshots":metrics.nudgeSnapshots}}
// A member ID is the permanent seat used by move history; device IDs may change.
export function seatFor(r, device) {
  return r.members.find(seat => (r.controllers?.[seat] ?? (['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(r.build)&&/^CPU[0-3]$/.test(seat)?null:seat)) === device);
}
const deviceRequest = key => {
  if(!/^[A-HJ-NP-Z2-9]{10}$/.test(key))throw Error("Check the 10-character device code.");
  return doc(db,"deviceTransfers",key);
};
export async function requestDevice(){
  const target=await identity(),key=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b%32]).join("");
  await setDoc(deviceRequest(key),{target,created:serverTimestamp()});
  return key;
}
export function listenDevice(key,receive,error){
  return onSnapshot(deviceRequest(key),{includeMetadataChanges:true},snap=>{
    if(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites&&snap.exists())receive(snap.data());
  },error);
}
export async function approveDevice(code,key,rev){
  const device=await identity(),ref=room(code),ticket=deviceRequest(key);
  return runTransaction(db,async tx=>{
    const r=check((await tx.get(ref)).data()),q=(await tx.get(ticket)).data(),seat=seatFor(r,device);
    if(!seat||r.status!=="playing"||r.rev!==rev)throw Error("Game changed. Wait for it to sync and try again.");
    if(!q||q.kind||q.room||!q.created||Date.now()-q.created.toMillis()>300000)throw Error("Device code expired or already used. Generate a new one.");
    if(seatFor(r,q.target))throw Error("That device already controls a player in this game.");
    tx.update(ref,{controllers:{...r.controllers,[seat]:q.target},lastTransfer:{seat,key},updated:serverTimestamp()});
    tx.update(ticket,{room:code,seat,approved:serverTimestamp()});
  });
}
const room = (code) => {
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) throw Error("Invalid room code");
  return doc(db, "tables", code);
};
const event = (code, n) => doc(room(code), "moves", String(n));
function check(r) {
  if (!r) throw Error("Room not found");
  if (r.build !== build && r.build !== "066f3" && r.build !== "066f2" && r.build !== "066f1" && r.build !== "066f0" && r.build !== "066ef" && r.build !== "066ee" && r.build !== "066ed" && r.build !== "066ec" && r.build !== "066eb" && r.build !== "066ea" && r.build !== "066e9" && r.build !== "066e8" && r.build !== "066e7" && r.build !== "066e6" && r.build !== "066e5" && r.build !== "066e4" && r.build !== "066e3")
    throw Error(
      "This room uses a different version. Reopen the original game link in the browser you used to join.",
    );
  return r;
}
export async function create(profile, settings) {
  const uid = await identity();
  const cpuCount=settings.cpuCount??0;
  if(!Number.isInteger(cpuCount)||cpuCount<0||cpuCount>4)throw Error("Invalid computer count");
  const {assistantMode="full",...gameSettings}=settings;
  if(!["full","rules","off"].includes(assistantMode))throw Error("Invalid Penny setting");
  settings={...gameSettings,cpuCount};
  const code = Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32],
  ).join("");
  await runTransaction(db, async (tx) => {
    const ref = room(code);
    if ((await tx.get(ref)).exists()) throw Error("Code taken. Retry.");
    tx.set(ref, {
      build,
      host: uid,
      members: [uid],
      profiles: { [uid]: profile },
      ready: [],
      approved: [uid],
      settings,
      assistantMode,
      status: "lobby",
      rev: 0,
      actor: uid,
      updated: serverTimestamp(),
    });
  });
  return code;
}
export async function lobby(code, op, profile, target) {
  const uid = await identity(),
    ref = room(code);
  await runTransaction(db, async (tx) => {
    const r = check((await tx.get(ref)).data());
    if (r.members.includes(uid) && op === "join") return;
    if (r.status !== "lobby") throw Error("Game already started");
    const patch = { updated: serverTimestamp() };
    if (op === "join") {
      if (r.members.length + (r.settings.cpuCount||0) >= 6) throw Error("Room full");
      const used=new Set(Object.values(r.profiles).map(p=>p.colour));
      if(used.has(profile.colour))profile={...profile,colour:Array.from({length:10},(_,i)=>i).find(i=>!used.has(i))};
      patch.members = [...r.members, uid];
      patch.profiles = { ...r.profiles, [uid]: profile };
    } else if(op==="approve"){
      if(!["066ea","066eb","066ec","066ed","066ee","066ef","066f0","066f1","066f2","066f3","066f4","066f5","066f6","066f7","066f8","066f9","066fa","066fb","066fc"].includes(r.build)||uid!==r.host||!r.members.includes(target)||r.approved.includes(target))throw Error("Only the host can approve a waiting player.");
      patch.approved=[...r.approved,target];
    } else if (op === "remove") {
      if(!r.members.includes(target)||target===r.host||(uid!==r.host&&uid!==target))throw Error("Cannot remove this player.");
      if(["066ea","066eb","066ec","066ed","066ee","066ef","066f0","066f1","066f2","066f3","066f4","066f5","066f6","066f7","066f8","066f9","066fa","066fb","066fc"].includes(r.build))patch.approved=r.approved.filter(x=>x!==target);
      patch.members = r.members.filter((x) => x !== target);
      patch.profiles = { ...r.profiles };
      delete patch.profiles[target];
      patch.ready = r.ready.filter((x) => x !== target);
    } else if (op === "ready")
      patch.ready = r.ready.includes(uid)
        ? r.ready.filter((x) => x !== uid)
        : [...r.ready, uid];
    else if (op === "start") {
      if(uid!==r.host||r.members.length<2||!r.members.every(id=>r.ready.includes(id)))throw Error("All players must be ready.");
      if(["066ea","066eb","066ec","066ed","066ee","066ef","066f0","066f1","066f2","066f3","066f4","066f5","066f6","066f7","066f8","066f9","066fa","066fb","066fc"].includes(r.build)&&!r.members.every(id=>r.approved.includes(id)))throw Error("Approve all players before starting.");
      patch.status = "playing";
      if(['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(r.build))patch.members=[...r.members,...Array.from({length:r.settings.cpuCount||0},(_,i)=>"CPU"+i)];
      if(["066e7","066e8","066e9","066ea","066eb","066ec","066ed","066ee","066ef","066f0","066f1","066f2","066f3","066f4","066f5","066f6","066f7","066f8","066f9","066fa","066fb","066fc"].includes(r.build)){
        if(typeof profile!=="string"||profile.length>4000)throw Error("Invalid opening setup");
        patch.setup=profile;
      }
    }
    else throw Error("Invalid lobby action");
    tx.update(ref, patch);
  });
}
export function listen(code, receive, error) {
  let confirmed = false;
  return onSnapshot(
    room(code),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.metadata.fromCache) {
        receive(null);
        return;
      }
      try {
        if (confirmed && !snap.exists()) return;
        confirmed = snap.exists();
        metrics.roomUpdates++;
        receive(check(snap.data()));
      } catch (e) {
        error(e);
      }
    },
    error,
  );
}
export async function history(code, from, until) {
  const q = query(
    collection(room(code), "moves"),
    where("rev", ">", from),
    where("rev", "<", until),
    orderBy("rev"),
    limit(100),
  );
  metrics.historyQueries++;
  const docs=(await getDocsFromServer(q)).docs;metrics.historyDocs+=docs.length;
  return docs.map(d=>d.data());
}
export async function submit(code, rev, command, next, finished) {
  const uid = await identity(),
    ref = room(code);
  if (new TextEncoder().encode(command).length > 16000)
    throw Error("Action too long. Reopen the panel and retry.");
  metrics.moveTransactions++;
  const committed=await runTransaction(db, async (tx) => {
    metrics.moveAttempts++;
    const r = check((await tx.get(ref)).data());
    if (r.status !== "playing" || r.actor !== seatFor(r,uid) || r.rev !== rev)
      throw Error("Game state updated. Review before retrying.");
    const move = { rev: rev + 1, by: r.actor, next, command, finished };
    tx.set(event(code, rev + 1), move);
    tx.update(ref, {
      rev: rev + 1,
      actor: next,
      last: move,
      status: finished ? "finished" : "playing",
      updated: serverTimestamp(),
    });
    return {...r,rev:rev+1,actor:next,last:move,status:finished?'finished':'playing'};
  });
  metrics.moveCommits++;return committed;
}
export async function receipt(code,rev){metrics.receiptReads++;return (await getDocFromServer(event(code,rev))).data()}
export async function refresh(code) {
  metrics.refreshes++;
  return check((await getDocFromServer(room(code))).data());
}

// Short-lived public categories plus an optional board id/tab. Never send draft terms, bids or input values.
export async function activity(code, rev, hint, asset, tab) {
  await identity();
  // Rules verify the current actor and revision atomically, so no preflight read.
  const context=asset===undefined?{}:{hintAsset:asset,hintTab:tab??null,hintContextAt:serverTimestamp()};
  await updateDoc(room(code),{hint,hintRev:rev,hintAt:serverTimestamp(),...context});
  metrics.hints++;
}

// Ephemeral spectator view; never part of a confirmed move.
export function publishView(code, rev, view, seat=auth.currentUser.uid) { metrics.viewWrites++;return setDoc(doc(room(code),"live","view"), {rev, by:seat, view, updated:serverTimestamp()}); }
export function listenView(code, receive, error) { return onSnapshot(doc(room(code),"live","view"), s=>{if(!s.metadata.fromCache){metrics.viewUpdates++;receive(s.data()||null)}},error); }

export function setAssistantMode(code,mode){if(!["full","rules","off"].includes(mode))throw Error("Invalid Penny setting");return updateDoc(room(code),{assistantMode:mode,updated:serverTimestamp()});}
export function nudge(code,rev,to,seat=auth.currentUser.uid){metrics.nudgeWrites++;return setDoc(doc(room(code),"live","nudge"),{rev,by:seat,to,updated:serverTimestamp()});}
export function listenNudge(code,receive,error){return onSnapshot(doc(room(code),"live","nudge"),s=>{if(!s.metadata.fromCache){metrics.nudgeSnapshots++;receive(s.data()||null)}},error);}

// Chat is separate from move history. Two bounded listeners follow the active room, even when chat is minimised.
export function listenChat(code,seat,receive,error){
 const paths=[['public',collection(room(code),'chatPublic')],['private',collection(room(code),'chatInbox',seat,'messages')]];
 metrics.chatSubscriptions+=paths.length;
 const stops=paths.map(([kind,path])=>onSnapshot(query(path,orderBy('created','desc'),limit(30)),{includeMetadataChanges:true},snap=>{
  if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
  metrics.chatSnapshots++;
  receive(kind,snap.docs.map(d=>({...d.data(),id:d.id,created:d.data().created?.toMillis()||0})));
 },error));
 return ()=>{for(const stop of stops)stop()};
}
export async function sendChat(code,by,to,text){
 text=String(text).trim();
 if(!text||text.length>500||to===by)throw Error('Enter a message of 1 - 500 characters.');
 const message={by,to,text,created:serverTimestamp()};
 metrics.chatWrites+=to===null?1:2;
 if(to===null)return setDoc(doc(collection(room(code),'chatPublic')),message);
 const ref=doc(collection(room(code),'chatInbox',by,'messages')),batch=writeBatch(db);
 batch.set(ref,message);
 batch.set(doc(room(code),'chatInbox',to,'messages',ref.id),message);
 return batch.commit();
}

// A takeover request is separate from device switching. Requestor must accept the offer.
export async function requestTakeover(profile){
 const target=await identity(),key=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b%32]).join("");
 await setDoc(deviceRequest(key),{target,created:serverTimestamp(),kind:"takeover",profile});
 return key;
}
function activeTakeover(q){return q?.kind==="takeover"&&!q.room&&q.created&&Date.now()-q.created.toMillis()<300000}
function hostAt(r,device,rev){return ['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(r.build)&&r.status==="playing"&&r.rev===rev&&r.actor===r.host&&seatFor(r,device)===r.host}
function freeCPU(r,seat){return /^CPU[0-3]$/.test(seat)&&r.members.includes(seat)&&!r.controllers?.[seat]}
export async function offerTakeover(code,key,rev,seat,summary){
 const device=await identity(),ref=room(code),ticket=deviceRequest(key);
 return runTransaction(db,async tx=>{
  const r=check((await tx.get(ref)).data()),q=(await tx.get(ticket)).data();
  if(!hostAt(r,device,rev)||!freeCPU(r,seat)||!activeTakeover(q)||q.offer||seatFor(r,q.target))throw Error("Request or game changed. Generate a new request code.");
  tx.update(ticket,{offer:{room:code,seat,rev,summary}});
  return q.profile;
 });
}
export async function acceptTakeover(key){
 const device=await identity(),ticket=deviceRequest(key);
 return runTransaction(db,async tx=>{
  const q=(await tx.get(ticket)).data();
  if(!activeTakeover(q)||q.target!==device||!q.offer||q.accepted)throw Error("Offer expired or already accepted.");
  tx.update(ticket,{accepted:serverTimestamp()});
 });
}
export async function confirmTakeover(code,key,rev,command,next,finished){
 const device=await identity(),ref=room(code),ticket=deviceRequest(key),cmd=JSON.parse(command);
 return runTransaction(db,async tx=>{
  const r=check((await tx.get(ref)).data()),q=(await tx.get(ticket)).data();
  const seat=r.members[cmd.seatChange?.index];
  if(!hostAt(r,device,rev)||!activeTakeover(q)||!q.accepted||q.offer?.room!==code||q.offer.rev!==rev||q.offer.seat!==seat||!freeCPU(r,seat)||seatFor(r,q.target)||next!==r.host||finished||cmd.seatChange.cpu!==false||["name","gender","skin"].some(k=>cmd.seatChange.profile?.[k]!==q.profile[k]))throw Error("Takeover no longer available. Generate a new request.");
  const move={rev:rev+1,by:r.actor,next,command,finished:false,claim:{seat,key,profile:q.profile}},controllers={...r.controllers,[seat]:q.target};
  tx.set(event(code,rev+1),move);
  tx.update(ref,{rev:rev+1,actor:next,last:move,controllers,lastTransfer:{seat,key},updated:serverTimestamp()});
  tx.update(ticket,{room:code,seat,approved:serverTimestamp()});
  return {...r,rev:rev+1,actor:next,last:move,controllers,lastTransfer:{seat,key}};
 });
}
