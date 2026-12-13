import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {getAuth,signInAnonymously,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {getFirestore,doc,getDoc,runTransaction,onSnapshot,serverTimestamp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyBybgoUN6ozLS0R7aGqFjChUvX5-XN2JwA",authDomain:"dice-and-dollars.firebaseapp.com",projectId:"dice-and-dollars",storageBucket:"dice-and-dollars.firebasestorage.app",messagingSenderId:"699410723607",appId:"1:699410723607:web:7679531702620ce02e3d52"});
const auth=getAuth(app),db=getFirestore(app);
let pending;
export async function identity(){
 if(!pending)pending=new Promise((resolve,reject)=>{const stop=onAuthStateChanged(auth,user=>{stop();if(user)resolve(user.uid);else signInAnonymously(auth).then(r=>resolve(r.user.uid),reject)},reject)}).catch(e=>{pending=null;throw e});
 return pending;
}
const roomRef=code=>{if(!/^[A-Z2-9]{8}$/.test(code))throw Error("Invalid room code");return doc(db,"rooms",code)};
function codeGen(){const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",bytes=crypto.getRandomValues(new Uint8Array(8));return Array.from(bytes,b=>alphabet[b%32]).join("")}
export async function createRoom(name){
 const uid=await identity();name=name.trim().slice(0,40);if(!name)throw Error("Enter a name");
 for(let i=0;i<5;i++){const code=codeGen(),ref=roomRef(code);try{await runTransaction(db,async tx=>{if((await tx.get(ref)).exists())throw Error("Room collision");tx.set(ref,{host:uid,members:[uid],names:{[uid]:name},status:"lobby",revision:0,createdAt:serverTimestamp()})});return code}catch(e){if(e.message!=="Room collision")throw e}}throw Error("Could not allocate room");
}
export async function joinRoom(code,name){
 const uid=await identity();name=name.trim().slice(0,40);if(!name)throw Error("Enter a name");const ref=roomRef(code);
 await runTransaction(db,async tx=>{const snap=await tx.get(ref);if(!snap.exists())throw Error("Room not found");const r=snap.data();if(r.members.includes(uid))return;if(r.status!=="lobby"||r.members.length>=6)throw Error("Room unavailable");tx.update(ref,{members:[...r.members,uid],names:{...r.names,[uid]:name}})});
}
export async function watchRoom(code,callback,error){await identity();return onSnapshot(roomRef(code),s=>callback(s.exists()?s.data():null),error)}

export async function startRoom(code,state){
 const uid=await identity(),ref=roomRef(code);
 await runTransaction(db,async tx=>{const snap=await tx.get(ref),r=snap.data();if(!r||r.host!==uid||r.status!=="lobby"||r.members.length<2)throw Error("Cannot start room");tx.update(ref,{status:"playing",state:JSON.stringify(state),revision:1,turnUid:r.members[0]})});
}
export async function publishTurn(code,revision,state,nextIndex){
 const uid=await identity(),ref=roomRef(code);
 await runTransaction(db,async tx=>{const snap=await tx.get(ref),r=snap.data();if(!r||r.status!=="playing"||r.turnUid!==uid||r.revision!==revision)throw Error("Turn changed; refresh game");if(!Number.isInteger(nextIndex)||!r.members[nextIndex])throw Error("Invalid next player");tx.update(ref,{state:JSON.stringify(state),revision:revision+1,turnUid:r.members[nextIndex]})});
}
