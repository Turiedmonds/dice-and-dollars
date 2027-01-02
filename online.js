const $ = (id) => document.getElementById(id);
const requireValid = (
  ok,
  msg = "Action rejected. The game versions or actions do not match.",
) => {
  if (!ok) throw Error(msg);
};
function errorText(e) {
  if (e.code === "permission-denied")
    return "Access denied. Check the room, original browser identity and Firebase rules. New players cannot join a started game.";
  if (e.code === "resource-exhausted")
    return "Firebase request limit reached. Pause play and resume this room later on the same browser.";
  return e.message || "Connection lost. Resume the room.";
}
function vpnCompatibility(){try{return localStorage.getItem("dd-network-compat")==="1"}catch{return false}}
function vpnControl(g,reload,canChange=()=>true){
  const wrap=g.el("div","","vpn-settings");
  if(g.setupHelp)wrap.append(g.setupHelp("VPN compatibility"));
  wrap.append(control("VPN compatibility: "+(vpnCompatibility()?"On":"Off"),async()=>{
    if(!canChange())return;
    const next=!vpnCompatibility();
    if(!await g.gameConfirm("VPN compatibility",next?"Turn on compatibility mode? Try this if the game disconnects while using a VPN. The app will reload.":"Turn off compatibility mode and use the normal connection? The app will reload.",next?"Turn on and reload":"Turn off and reload"))return;
    if(!canChange())return;
    try{localStorage.setItem("dd-network-compat",next?"1":"0")}catch{g.gameMessage("Setting not saved","This browser cannot save the setting.");return}
    reload();
  }));
  return wrap;
}
function control(title, fn, disabled = false) {
  const b = document.createElement("button");
  b.textContent = title;
  if(/^(Cancel|Close|Back|Pass|Decline|Minimise)(?:$|[ ·-])/.test(title))b.dataset.actionStyle='secondary';
  if(title==='Minimise'){b.textContent='';b.className='minimise-control';b.type='button';b.title=title;b.dataset.iconTooltip=title;b.setAttribute('aria-label',title)}
  b.onclick = fn;
  b.disabled = disabled;
  return b;
}
const roomHelp={
  "Browse board":"Pause the other player’s pop-ups and explore the board yourself. Their turn continues.",
  "Follow player":"Show the current player’s public cards and decisions as they play. You can watch but cannot act for them.",
  "Nudge player":"Remind the player to roll, finish a decision or end their turn. You can send another once the previous reminder is sent."
};
function helpControl(name,action){
  const b=control(name,action);
  b.title=roomHelp[name];
  b.setAttribute("aria-description",roomHelp[name]);
  return b;
}
const nudgeBell='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 9a6 6 0 0 0-12 0c0 5-2.2 6.4-3 7.1h18c-.8-.7-3-2.1-3-7.1Z"/><path d="M10 19a2 2 0 0 0 4 0M3.2 7.5 2 10M20.8 7.5 22 10M12 2V3"/></svg>';
function nudgeControl(action){
  const b=helpControl("Nudge player",action);
  b.className="nudge-control";
  b.dataset.nudge="1";b.dataset.iconTooltip="Nudge player";b.title="Nudge player · "+roomHelp["Nudge player"];
  b.innerHTML=nudgeBell;
  b.setAttribute("aria-label","Nudge player");
  return b;
}
function reconnectControl(action){const b=control("Reconnect",action);b.type="button";b.title="Reconnect to the game";return b}
function nudgeMessage(s,actor,pending,required){
  const p=s.players[actor];
  if(pending)return "Please respond to the pending decision. Other players are waiting.";
  if(s.auction)return s.auction.reveal?"Please reveal your auction bid.":"Please bid or pass in the auction.";
  if(p.courtTrial)return "Please roll for your court verdict.";
  if(s.payday)return "Please review Payday and press Continue.";
  if(required)return "Please finish the current decision to keep the game moving.";
  if(s.phase==="purchase")return "Please decide what to do with the property.";
  if(s.phase==="roll")return s.doubles?"You rolled doubles. Please roll again.":"It’s your turn. Please roll the dice.";
  if(s.phase==="end")return "Your turn is complete. Please press End turn.";
  return "It’s your turn. Other players are waiting.";
}
// Invitations contain only the existing room code, never player identity.
function roomCode(value) {
  let code=String(value||"").trim();
  try { code=new URL(code).searchParams.get("join")||""; } catch {}
  code=code.toUpperCase();
  return /^[A-HJ-NP-Z2-9]{8}$/.test(code)?code:"";
}
function inviteLink(code, href=location.href) {
  const url=new URL("./",href);
  url.searchParams.set("join",code);
  return url.href;
}
function readStored(key,fallback) {
  try { return JSON.parse(localStorage.getItem(key)||"null")??fallback; } catch { return fallback; }
}
function writeStored(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value)); } catch {}
}
function recentRooms() {
  const list=readStored("dd-e1-recent-rooms",[]);
  const last=readStored("dd-e1-last-game",null);
  let code="";
  try { code=localStorage.getItem("dd-e1-last-room"); } catch {}
  const seen=new Set();
  return [...(Array.isArray(list)?list:[]),last,{code}].filter(r=>{
    if(!r||!roomCode(r.code)||seen.has(r.code))return false;
    seen.add(r.code);return true;
  }).slice(0,6);
}
function rememberRoom(summary) {
  writeStored("dd-e1-recent-rooms",[summary,...recentRooms().filter(r=>r.code!==summary.code)].slice(0,6));
}
function rememberProfile(profile) { if(profile)writeStored("dd-e1-profile",profile); }
function restoreProfile(name,fields) {
  const p=readStored("dd-e1-profile",{});
  if(typeof p.name==="string")name.value=p.name.slice(0,32);
  for(const k of ["colour","skin","career","gender"]){
    const value=k==="gender"?(p.gender==="female"?1:p.gender==="male"?0:-1):p[k];
    if(Number.isInteger(value)&&value>=0&&value<fields[k].options.length)fields[k].value=String(value);
  }
}
async function copyInvite(value,field,msg) {
  try { await navigator.clipboard.writeText(value);msg.textContent="Invite link copied."; }
  catch { field.focus();field.select();msg.textContent="Copy the selected invite link."; }
}
// Keep the room code visible in the shared message as a manual fallback.
function invitation(code,link) {
  return {title:"Dice & Dollars",text:"Join my Dice & Dollars game! Room code: "+code+". Open the link in your browser, no download needed.",url:link};
}
async function shareInvitation(code,link,field,msg) {
  const share=invitation(code,link);
  if(typeof navigator.share==="function"){
    try { await navigator.share(share);return; }
    catch(e){if(e.name==="AbortError")return;}
  }
  try {
    await navigator.clipboard.writeText(share.text+"\n"+share.url);
    msg.textContent="Invitation copied. Paste it into a message to your friends.";
  } catch {
    field.focus();field.select();
    msg.textContent="Copy the selected invite link and send it to your friends.";
  }
}
export function openOnline(g, mode, autoCode = '') {
  const { el, pc, careers, skinTones } = g;
  const dialog = el("dialog"),
    msg = el("p"),
    body = el("div"),
    leave = control("Return to main menu", exit);
  dialog.id = "onlineRoom";
  msg.role = "status";
  dialog.append(body, msg, vpnControl(g,()=>location.reload(),()=>!pending&&!closed), leave);
  document.body.append(dialog);
  let uid,
    api,
    code,
    device,
    stopRequest,
    requestExpiry,
    listenerRetry,
    listenerDelay=1000,
    stop,
    closed = false,
    pending = false,
    game,
    queue = Promise.resolve();
  function exit() {
    closed = true;
    stop?.();stopRequest?.();clearTimeout(requestExpiry);clearTimeout(listenerRetry);
    game?.destroy();
    dialog.close();
    dialog.remove();
  }
  dialog.oncancel = (e) => {
    e.preventDefault();
    exit();
  };
  const outside = e => {
    const r = dialog.getBoundingClientRect();
    return e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  let backdrop = false;
  dialog.onpointerdown = e => { backdrop = outside(e); };
  dialog.onclick = e => { if (backdrop && outside(e)) exit(); backdrop = false; };
  const name = el("input"),
    room = el("input");
  const invited=mode==="join"&&!!roomCode(autoCode);
  name.placeholder = invited ? "Your name" : "Player name";
  name.autocomplete = "nickname";
  name.setAttribute("aria-label","Your name");
  name.maxLength = 32;
  room.placeholder = "Room code or invite link";
  room.maxLength = 2048;
  room.autocapitalize = "characters";
  room.value = roomCode(autoCode) || (mode === "resume" ? recentRooms()[0]?.code || "" : "");
  room.readOnly=invited;
  room.setAttribute("aria-label","Room code or invite link");
  body.append(
    el(
      "h2",
      mode === "host"
        ? "Host online game"
        : mode === "join"
          ? (invited ? "Join Dice & Dollars" : "Join online game")
          : "Resume online game",
    ),
  );
  if(invited)body.append(el("p","You’ve been invited to play. Enter your name and choose your character."),el("small","Room code"));
  if (mode !== "host") body.append(...(g.setupHelp?[g.setupHelp("Room code")]:[]),room);
  if (mode === "resume") {
    const recent=recentRooms();
    if(recent.length){
      const rejoin=r=>{room.value=r.code;connectButton.click()};
      body.append(control("Rejoin last game",()=>rejoin(recent[0])),el("small","Recent online games"));
      for(const r of recent){
        const title=(r.players?.join(" & ")||r.code)+(r.finished?" · Finished":r.year?" · Year "+r.year:" · "+(r.status==="lobby"?"Lobby":r.code));
        body.append(control(title,()=>rejoin(r)));
      }
    }
  }
  const fields = {};
  function field(k, title, options, index = 0) {
    const sel = (fields[k] = el("select"));
    sel.setAttribute("aria-label", title);
    options.forEach((v, i) => {
      const o = el("option", v);
      o.value = i;
      sel.append(o);
    });
    sel.value = index;
    body.append(g.setupHelp?g.setupHelp(title,sel,mode==="join"):el("small", title), sel);
  }
  if (mode !== "resume") {
    const portrait = el('div', '', 'online-character-preview');
    if(invited)body.append(...(g.setupHelp?[g.setupHelp("Player name")]:[]),name,portrait);else body.append(portrait,...(g.setupHelp?[g.setupHelp("Player name")]:[]),name);
    field(
      "colour",
      "Player colour",
      [
        "Red",
        "Blue",
        "Green",
        "Purple",
        "Orange",
        "Teal",
        "Black",
        "White",
        "Yellow",
        "Grey",
      ],
      mode === "host" ? 0 : 1,
    );
    field("gender", "Character", ["Male", "Female"]);
    field(
      "skin",
      "Skin tone",
      skinTones.map((x) => x[0]),
      2,
    );
    field("career", "Career", careers);
    const showPortrait=()=>{const p={career:+fields.career.value,colour:+fields.colour.value,gender:+fields.gender.value?"female":"male",skin:+fields.skin.value};const fig=g.figure(p);fig.style.width="100px";fig.style.height="124px";const label=el("div");label.append(el("strong",careers[p.career]),el("p",p.gender==="female"?"Female character":"Male character"));portrait.replaceChildren(fig,label)};
    restoreProfile(name,fields);
    Object.values(fields).forEach(select=>select.addEventListener("change",showPortrait));showPortrait();
    if (mode === "host") {
      field("cpuCount","Computer players",["None","1","2","3","4"])
      if(!g.setupHelp)body.append(el("small","Six seats total. Leave at least two seats for people. Computers play automatically after everyone joins."))
    }
    if (mode === "host")
      body.append(
        ...(g.setupHelp?[g.setupHelp("Game settings")]:[]),control("Game settings", () => $("prefs").showModal()),

      );
  } else
    body.append(
      el("p", "Use the same device and browser profile you joined with."),
    );
  async function run(fn) {
    if (pending || closed) return;
    pending = true;
    body.inert = true;
    msg.textContent = "Connecting…";
    try {
      await fn();
    } catch (e) {
      msg.textContent = errorText(e);
    } finally {
      pending = false;
      body.inert = false;
    }
  }
  function received(r) {
    if (closed) return;
    if (!r) {
      msg.textContent = "Reconnecting…";
      game?.offline();
      return;
    }
    clearTimeout(listenerRetry);listenerRetry=null;listenerDelay=1000;
    const seat=api.seatFor(r,device);
    if (!seat) {
      stop?.();
      if(game){if(game.transferring)return;exit();g.gameMessage("Player moved to another device","Continue on your new device, or transfer back.");return;}
      msg.textContent="No player found for this device. Use Switch from another device to transfer your place.";
      return;
    }
    uid=seat;
    try { localStorage.setItem("dd-e1-last-room", code); } catch {}
    rememberProfile(r.profiles[uid]);
    if(typeof location!=="undefined" && typeof history!=="undefined"){
      const url=new URL(location.href);
      if(roomCode(url.searchParams.get("join"))===code){url.searchParams.delete("join");history.replaceState(history.state,"",url);}
    }
    if (game && r.status === "lobby") return;
    if (r.status !== "lobby") {
      dialog.close();
      if (!game) game = new Session(g, uid, code, api, exit, received, subscribe, device,()=>{stop?.();stop=null;clearTimeout(listenerRetry);listenerRetry=null});
      game.latestSeen = Math.max(game.latestSeen || 0, r.rev);
      queue = queue
        .then(() => !closed && game.receive(r))
        .catch((e) => {
          console.error(e);
          game.fail(e);
        });
      return;
    }
    const host = r.host === uid,
      ready = r.ready.includes(uid);
    rememberRoom({code,players:r.members.map(id=>r.profiles[id].name),status:"lobby",date:new Date().toISOString()});
    const approved=id=>!["066ea","066eb","066ec","066ed","066ee","066ef","066f0","066f1","066f2","066f3","066f4","066f5","066f6","066f7","066f8","066f9","066fa","066fb","066fc"].includes(r.build)||r.approved?.includes(id);
    const allApproved=r.members.every(approved);
    const all = r.members.length >= 2 && r.members.length === r.ready.length && allApproved;
    msg.textContent =
      r.members.length + " of " + (6-(r.settings.cpuCount||0)) +
      " human seats filled. " +
      (ready ? "You are ready. " : "") +
      (!approved(uid) ? "Waiting for host approval. " : "") +
      (r.members.length < 2
        ? "Waiting for other players to join."
        : all
          ? host
            ? "You can now start the game."
            : "Everyone is ready  -  waiting for the host to start."
          : !allApproved ? "Waiting for the host to approve new players." : "Waiting for players to confirm readiness.");

    const link=inviteLink(code), linkField=el("input");
    linkField.value=link;linkField.readOnly=true;linkField.setAttribute("aria-label","Invite link");
    const copy=()=>copyInvite(link,linkField,msg);
    body.replaceChildren(
      el("small","ROOM CODE"),
      el("h2",code),
      control("Invite friends",()=>shareInvitation(code,link,linkField,msg)),
      control("Copy invite link",copy),
      linkField,
      el("small","Friends can open the link in their browser. No download needed."),
      control("Copy code",async()=>{
        try { await navigator.clipboard.writeText(code);msg.textContent="Code copied."; }
        catch { msg.textContent="Select and copy the room code above."; }
      })
    );
    const x = r.settings;
    body.append(el("p","Penny: "+({full:"Full guidance",rules:"Rules only",off:"Disabled"}[r.assistantMode||"full"])));
    body.append(
      el(
        "p",
        (x.winMode === "rounds"
          ? x.winRounds + " turns per player · highest net worth wins"
          : x.winMode === "laps" ? x.winRounds + " laps per player · highest net worth wins"
          : x.winMode === "classic"
            ? "Last solvent player"
            : "Financial freedom") +
          " · " +
          (x.careerMode ? "Career pay" : "Equal pay"),
      ),
      el(
        "small",
        "On doubles · " +
          (Object.keys(x)
            .filter((k) => k.endsWith("OnDoubles") && x[k])
            .map(
              (k) =>
                ({
                  buy: "Buy property",
                  rent: "Pay rent and visitor charges",
                  life: "Life Events",
                  gov: "Government Events",
                  opp: "Opportunities",
                  tax: "Regional tax",
                  council: "Council Office benefits",
                })[k.replace("OnDoubles", "")],
            )
            .join(", ") || "No extra actions"),
      ),
    );
    const people=r.members.map(id=>r.profiles[id]);
    const setup=['066e7','066e8','066e9','066ea','066eb','066ec','066ed','066ee','066ef','066f0','066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(r.build)?g.createGameSetup(people,x.cpuCount||0,code):null;
    const bots=setup?setup.bots:g.cpuProfiles(people,x.cpuCount||0);
    for(const p of bots){
      const row=el("div","","member");
      row.append(g.figure(p),el("span",p.name+" · "+careers[p.career]+" · Automatic"));
      body.append(row);
    }
    const act = (op, target) => run(() => api.lobby(code, op, op==="start"&&setup?JSON.stringify(setup):null, target));
    for (const id of r.members) {
      const p = r.profiles[id],
        row = el("div", "", "member");
      row.append(
        g.figure(p),
        el(
          "span",
          p.name +
            (id === uid ? " (you)" : "") +
            (id === r.host ? " · Host" : "") +
            " · " +
            careers[p.career] +
            (r.ready.includes(id) ? " ✓ Ready" : " · Waiting") + (!approved(id) ? " · Awaiting approval" : ""),
        ),
      );
      if (host && id !== uid) {
        if(!approved(id))row.append(control("Approve",()=>act("approve",id)));
        row.append(control("Remove", () => act("remove", id)));
      }
      body.append(row);
    }
    body.append(
      el(
        "p",
        "The count includes players who have returned to the menu. Return to main menu keeps your place. Use Resume online game on this browser with your code." +
          (!host ? " Leave game lobby gives up your place." : ""),
      ),
    );
    body.append(
      control(ready ? "Cancel ready status" : "I'm ready to play", () =>
        act("ready"),
      ),
    );
    if (host)
      body.append(
        control(
          "Start game",
          () => act("start"),
          !all,
        ),
      );
    else
      body.append(
        control("Leave game lobby", () =>
          run(async () => {
            if (!await g.gameConfirm("Leave lobby?","This gives up your place in the game lobby.","Leave lobby")) {
              received(r);
              return;
            }
            await api.lobby(code, "remove", null, uid);
            exit();
          }),
        ),
      );
  }
  function subscribe(){
    if(closed)return;
    stop?.();
    clearTimeout(listenerRetry);listenerRetry=null;
    stop=api.listen(code,received,e=>{
      if(closed)return;
      if(e.code==="permission-denied"||e.code==="resource-exhausted"){
        if(game){if(!game.transferring)game.fail(e);}
        else msg.textContent=errorText(e);
        return;
      }
      if(game)game.offline();else msg.textContent="Connection lost · reconnecting…";
      listenerRetry=setTimeout(subscribe,listenerDelay);
      listenerDelay=Math.min(listenerDelay*2,60000);
    });
  }
  async function startDeviceRequest(){
    stopRequest?.();clearTimeout(requestExpiry);
    api=await import("./firebase-online.js?v=066fc-live5");
    device=await api.identity();
    const key=await api.requestDevice();
    if(closed)return;
    body.replaceChildren(el("h2","Continue on this device"),el("p","On your old device, open Switch device and enter this code:"),el("h2",key),el("p","The code expires in five minutes. Keep this screen open."));
    stopRequest=api.listenDevice(key,q=>{
      if(closed||!q.room)return;
      clearTimeout(requestExpiry);stopRequest?.();
      room.value=q.room;code=q.room;try{localStorage.setItem("dd-e1-last-room",code)}catch{}
      msg.textContent="Device approved · restoring your game…";
      subscribe();
    },e=>{msg.textContent=errorText(e)});
    requestExpiry=setTimeout(()=>{
      stopRequest?.();
      msg.textContent="Code expired. Generate a new one.";
      body.append(control("New code",()=>run(startDeviceRequest)));
    },300000);
    msg.textContent="Waiting for approval on your old device…";
  }
  async function startTakeoverRequest(){
    stopRequest?.();clearTimeout(requestExpiry);
    const profile={name:name.value.trim(),gender:+fields.gender?.value?"female":"male",skin:fields.skin?+fields.skin.value:2};
    if(!profile.name){msg.textContent="Enter your name first.";return}
    api=await import("./firebase-online.js?v=066fc-live5");device=await api.identity();uid=device;
    const key=await api.requestTakeover(profile);
    if(closed)return;
    body.replaceChildren(el("h2","Take over a computer"),el("p","Send this request code to the host. You will receive the computer’s financial position to review before accepting."),el("h2",key),el("p","Expires in five minutes. Keep this screen open."));
    let offered=false;
    stopRequest=api.listenDevice(key,q=>{
      if(closed)return;
      if(q.room){clearTimeout(requestExpiry);stopRequest?.();code=q.room;room.value=code;try{localStorage.setItem("dd-e1-last-room",code)}catch{};msg.textContent="Takeover confirmed · restoring your game…";subscribe();return}
      if(q.offer&&!offered){
        offered=true;
        body.append(el("h3","Computer offered to you"),el("p",q.offer.summary),control("Accept takeover",async()=>{
          try{await api.acceptTakeover(key);msg.textContent="Accepted. Waiting for the host to confirm."}
          catch(e){msg.textContent=errorText(e)}
        }),control("Decline",exit));
      }
    },e=>{msg.textContent=errorText(e)});
    requestExpiry=setTimeout(()=>{stopRequest?.();msg.textContent="Request expired. Return to the menu to start a new request."},300000);
    msg.textContent="Waiting for the host to offer a computer…";
  }
  if(mode==="join")body.append(control("Take over a computer in a running game",()=>run(startTakeoverRequest)));
  if(mode==="resume")body.append(control("Switch from another device",()=>run(startDeviceRequest)));
  const connectButton = control(
      mode === "host"
        ? "Create room"
        : mode === "join"
          ? (invited ? "Join game" : "Join room")
          : "Reconnect",
      () =>
        run(async () => {
          const profile = {
            name: name.value.trim(),
            ...Object.fromEntries(
              Object.entries(fields).map(([k, v]) => [k, +v.value]),
            ),
          };
          const cpuCount=profile.cpuCount||0;
          delete profile.cpuCount;
          profile.gender = profile.gender ? "female" : "male";
          if (mode !== "resume") requireValid(profile.name, "Enter your name.");
          code = roomCode(room.value);
          if (mode !== "host")
            requireValid(
              /^[A-HJ-NP-Z2-9]{8}$/.test(code),
              "Invalid room code.",
            );
          api = await import("./firebase-online.js?v=066fc-live5");
          requireValid(api.build === "066fc", "Update the app.");
          device = await api.identity();
          uid=device;
          if (closed) return;
          if (mode === "host") code = await api.create(profile, {...g.readPrefs(),cpuCount});
          if (mode === "join") await api.lobby(code, "join", profile);
          if (closed) return;
          subscribe();
        }),
    );
  body.append(connectButton);
  if(invited)body.append(el("small","No installation needed. You can add the game to your home screen later if you want."));
  dialog.showModal();
  if(mode === "resume" && autoCode) connectButton.click();
}

// Only replay controls from the active game surface. No remote HTML, function
// names or account balances are accepted. A handoff always ends a command.
const detail = () => $("detail");
const root = () => (detail().open ? detail() : $("game"));
const buttons = () =>
  [...root().querySelectorAll("button,.playerbadge")].filter(
    (b) => b.gameAction && !b.closest(".custom-select,.netline,[hidden]"),
  );
const fields = () => [...root().querySelectorAll("select,input")];
const value = (f) => (f.type === "checkbox" ? f.checked : f.value);
function applyFields(values) {
  requireValid(Array.isArray(values) && values.length <= 300);
  for (let i = 0; i < values.length; i++) {
    const f = fields()[i],
      v = values[i];
    requireValid(f);
    if (value(f) === v) continue;
    requireValid(!f.disabled);
    if (f.type === "checkbox") {
      requireValid(typeof v === "boolean");
      f.checked = v;
    } else {
      requireValid(typeof v === "string" && v.length <= 48);
      if (f.tagName === "SELECT")
        requireValid([...f.options].some((o) => o.value === v && !o.disabled));
      else requireValid(/^[0-9$,.% \syear]*$/.test(v));
      f.value = v;
    }
    f.dispatchEvent(new Event("input"));
    f.dispatchEvent(new Event("change"));
  }
  requireValid(fields().length === values.length);
}
const hex = (b) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
const digest = async (x) =>
  hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)));
// Reuse only immutable, confirmed moves from this page's last room.
let recentMoves;
function moveCache(uid,code){
  if(recentMoves?.uid!==uid||recentMoves?.code!==code)
    recentMoves={uid,code,moves:new Map()};
  return recentMoves.moves;
}
function rememberMove(cache,m){
  if(cache.size>=2000)cache.delete(cache.keys().next().value);
  cache.set(m.rev,structuredClone(m));
}
async function historyPage(api,uid,code,from,until){
  const cache=moveCache(uid,code),page=[];
  for(let i=from+1;i<until&&page.length<100&&cache.has(i);i++)
    page.push(structuredClone(cache.get(i)));
  return page.length?page:api.history(code,from,until);
}
// Device-local acceleration only. The room and immutable receipt remain authoritative.
const checkpointKey="dd-online-checkpoints-v1", checkpointVersion="066ed-live3";
function canonicalJSON(value){
  return JSON.stringify(value,(_,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
function checkpointSignature(r){return canonicalJSON([r.build,r.members,r.profiles,r.settings,r.setup]);}
function checkpointChecksum(s){let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0;}
function checkpointEntries(){
  try{const a=JSON.parse(localStorage.getItem(checkpointKey)||"[]");return Array.isArray(a)?a:[]}catch{return []}
}
function checkpointScope(session,c){return c&&c.device===session.device&&c.uid===session.uid&&c.code===session.code;}
function discardCheckpoint(session){
  try{localStorage.setItem(checkpointKey,JSON.stringify(checkpointEntries().filter(c=>!checkpointScope(session,c))))}catch{}
}
function persistCheckpoint(session){
  if(!session.device||!session.r||!session.rev||session.chain.length||session.r.rev!==session.rev||session.confirmedRev!==session.rev)return false;
  try{
    const payload=JSON.stringify({version:checkpointVersion,signature:checkpointSignature(session.r),rev:session.rev,actor:session.actor,anchor:session.r.last,state:session.base});
    if(payload.length>450000)return false;
    const entry={device:session.device,uid:session.uid,code:session.code,payload,checksum:checkpointChecksum(payload)};
    localStorage.setItem(checkpointKey,JSON.stringify([entry,...checkpointEntries().filter(c=>!checkpointScope(session,c))].slice(0,3)));
    return true;
  }catch{return false}
}
async function readCheckpoint(session,r){
  if(!session.device)return null;
  const entry=checkpointEntries().find(c=>checkpointScope(session,c));
  if(!entry)return null;
  let cp;
  try{
    if(typeof entry.payload!=="string"||entry.payload.length>450000||entry.checksum!==checkpointChecksum(entry.payload))throw Error("Invalid checkpoint");
    cp=JSON.parse(entry.payload);
    if(cp.version!==checkpointVersion||cp.signature!==checkpointSignature(r)||!Number.isSafeInteger(cp.rev)||cp.rev<1||cp.rev>r.rev||
      !Number.isInteger(cp.actor)||r.members[cp.actor]!==cp.anchor?.next||cp.anchor.rev!==cp.rev||
      !Array.isArray(cp.state?.players)||cp.state.players.length<r.members.length||!cp.state.settings||
      !!cp.state.gameOver!==cp.anchor.finished)throw Error("Invalid checkpoint");
  }catch{discardCheckpoint(session);return null}
  // A failed network read is not a reason to download the entire history.
  const anchor=cp.rev===r.rev?r.last:await session.api.receipt(session.code,cp.rev);
  if(canonicalJSON(anchor)!==canonicalJSON(cp.anchor)){discardCheckpoint(session);return null}
  return cp;
}
class Session {
  constructor(g, uid, code, api, exit, receiveRoom, subscribe, device, pauseRoom) {
    Object.assign(this, {
      g,
      uid,
      code,
      api,
      exit,
      receiveRoom,
      subscribe,
      device,
      pauseRoom,
      rev: 0,
      chain: [],
      path: [],
      actor: 0,
    });
    this.bar = g.el("div", "", "netline");
    $("signal").replaceChildren(this.bar);
    this.bar.role = "status";
    document.body.classList.add("remote");
    // Engine dialogs are rebuilt during replay. Keep them outside the top layer
    // until the confirmed actor is known and any reader has been dismissed.
    detail().showModal = () => {
      if (this.updating || this.writing || this.preview || this.recoveryPanel || $("reader").open)
        detail().setAttribute("open", "");
      else HTMLDialogElement.prototype.showModal.call(detail());
    };
    $("reader").onclose = () => {
      if (!this.dead && !this.mine) this.showLiveView();
      if (
        !this.dead &&
        !this.updating &&
        !this.recoveryPanel &&
        !this.writing &&
        (this.mine || this.s.gameOver)
      )
        this.showDecision();
    };
    this.refreshApp = async () => { if((this.writing||this.awaiting) && !await this.g.gameConfirm("Move awaiting confirmation","Reload and recover the last server-confirmed state?","Reload and recover"))return;if(this.dead)return; sessionStorage.setItem("dd-e1-refresh-room",this.code); location.reload(); };
    this.reconnect = () => {
      if(this.writing||this.updating||this.transferring)return;
      if(this.failed){const code=this.code;this.exit();openOnline(g,"resume",code);return;}
      this.offline();this.beginRecovery("Reconnecting…");this.subscribe?.();this.retryRecovery();
    };
    this.lost = () => this.offline();
    window.addEventListener("offline", this.lost);
    this.retryRecovery = () => {
      if(this.dead||this.failed||this.recoveryTimer||document.hidden||!navigator.onLine)return;
      const delay=this.retryDelay||3000;
      this.retryDelay=Math.min(delay*2,60000);
      this.recoveryTimer=setTimeout(()=>{
        this.recoveryTimer=null;
        if(!document.hidden&&navigator.onLine&&(this.disconnected||this.awaiting))this.back();
      },delay);
    };
    this.back = async (force=false) => {
      if (this.recovering || this.dead || this.failed || this.updating || this.writing) return;
      if(force!==true&&!this.disconnected&&!this.awaiting&&Date.now()-(this.lastCheck||0)<30000)return;
      this.lastCheck=Date.now();
      this.recovering = true;
      try {
        const fresh = await this.api.refresh(this.code);
        if (!this.dead && !this.failed) {
          if (fresh.rev > this.rev || this.disconnected || this.awaiting) receiveRoom(fresh);
          else if (fresh.rev === this.rev && !this.awaiting) this.status(this.describe());
        }
      } catch (e) {
        if(this.dead)return;
        if(e.code==="resource-exhausted"||e.code==="permission-denied")return this.fail(e);
        this.offline();
      } finally { this.recovering = false; if(this.disconnected||this.awaiting)this.retryRecovery(); }
    };
    window.addEventListener("online", this.back);
    g.connect(this);
    this.follow = true;

    this.liveDialog = document.createElement("dialog");
    this.liveDialog.id="liveSpectator";
    document.body.append(this.liveDialog);
    this.liveDialog.addEventListener("cancel",e=>{e.preventDefault();this.toggleFollow(false)});
    this.startViewListener();
    this.stopNudge=api.listenNudge(code,v=>{
      this.pendingNudge=v;
      this.receiveNudge();
    },()=>{});
    this.viewObserver=new MutationObserver(()=>this.scheduleView());
    this.viewObserver.observe(detail(),{subtree:true,childList:true,characterData:true,attributes:true});
    this.wake=()=>this.handleVisibility();
    document.addEventListener("visibilitychange",this.wake);
    window.addEventListener("pageshow",this.wake);window.addEventListener("focus",this.wake);
    this.flushCheckpoint=()=>this.saveCheckpoint(true);window.addEventListener("pagehide",this.flushCheckpoint);
  }
  destroy() {
    this.saveCheckpoint(true);window.removeEventListener("pagehide",this.flushCheckpoint);
    this.dead = true;
    this.endRecovery();
    clearTimeout(this.cpuTailTimer);
    clearTimeout(this.nudgeTimer);
    this.notice?.dismissNotice();
    clearTimeout(this.recoveryTimer);
    this.stopChat?.();this.stopChat=null;this.chatNotice?.dismissNotice();this.closeChat();this.chatDialog?.remove();this.g.clearPenny?.();this.stopSeatRequest?.();$("seatManagement")?.close();$("gameAssistant")?.close();this.stopNudge?.();this.stopView?.();this.viewObserver?.disconnect();this.liveDialog?.remove();clearTimeout(this.viewTimer);clearTimeout(this.hiddenViewTimer);clearTimeout(this.confirmTimer);document.removeEventListener("visibilitychange",this.wake);window.removeEventListener("pageshow",this.wake);window.removeEventListener("focus",this.wake);
    window.removeEventListener("offline", this.lost);
    window.removeEventListener("online", this.back);
    delete detail().showModal;
    $("reader").onclose = null;
    $("reader").close();
    clearTimeout(this.timer);
    clearTimeout(this.expiry);
    clearTimeout(this.pillTimer);
    $("saved").hidden = true;
    document.body.classList.remove("watching");
    $("shortcuts").replaceChildren();
    detail().close();
    detail().replaceChildren();

    this.bar.remove();
    for (const child of $("game").children) child.inert = false;
    document.body.classList.remove("moving-player");
    document.body.classList.remove("remote", "saving");
    this.g.disconnect();
  }
  showNotice(message,centered=false) {
    if(this.dead)return;
    this.notice?.dismissNotice();
    this.notice=this.g.temporaryNotice(message,"room-notice"+(centered?" reminder":""),centered?8000:6000,"alert",n=>{if(this.notice===n)this.notice=null});
  }
  alertOnHandoff(live){
    const key=this.g.promptKey(this.confirmed,this.actor,this.chain.length);
    const changed=this.prompt!==key;
    this.prompt=key;
    if(changed&&this.mine&&!this.cpuTail()&&this.r.status==="playing"&&
       (live||this.rev===0)&&!(this.latestSeen>this.rev))this.g.playAlert();
  }
  receiveNudge(){
    const v=this.pendingNudge;
    if(!v||this.dead||!this.confirmed||this.updating||this.writing||this.awaiting)return;
    if(v.rev>this.rev)return; // The room listener can arrive after the nudge.
    this.pendingNudge=null;
    const time=v.updated?.toMillis();
    if(!time||Date.now()-time>=30000||time===this.lastNudge||v.rev!==this.rev||
       v.to!==this.uid||!this.mine||this.cpuTail()||this.r.status!=="playing")return;
    this.lastNudge=time;
    const key=JSON.stringify([this.code,this.uid,time]);
    try{
      if(sessionStorage.getItem("dd-last-nudge")===key)return;
      sessionStorage.setItem("dd-last-nudge",key);
    }catch{}
    this.g.playAlert?.();
    const sender=this.r.members.includes(v.by)&&(this.s?.players?.[this.r.members.indexOf(v.by)]?.name||this.r.profiles?.[v.by]?.name);
    const prefix=sender?sender+" nudged you. ":"A player nudged you. ";
    this.showNotice(prefix+nudgeMessage(this.confirmed,this.actor,this.chain.length,this.g.requiredDecision()),true);
  }
  async sendNudge(){
    if(this.dead||this.transferring||this.mine||this.cpuTail()||this.r?.status!=="playing"||this.updating||this.writing||
       this.awaiting||this.disconnected||this.sendingNudge)return;
    this.sendingNudge=true;this.updateNudgeButtons();
    const target=this.r.actor,rev=this.rev;
    try{
      await this.api.nudge(this.code,rev,target,this.uid);
      if(this.dead)return;
      this.showNotice("Reminder sent to "+(this.s.players[this.r.members.indexOf(target)]?.name||"player")+".");
    }catch(e){
      this.showNotice(e.code==="permission-denied"?
        "Reminder not sent. Check whose turn it is.":errorText(e));
    }finally{
      this.sendingNudge=false;
      this.updateNudgeButtons();this.g.syncTurnDock?.();
    }
  }
  updateNudgeButtons(){
    if(this.dead)return;
    for(const root of [this.bar,this.liveDialog]){
      for(const b of root.querySelectorAll("[data-nudge]")){
        b.disabled=this.sendingNudge||this.disconnected;
        b.setAttribute("aria-label",this.sendingNudge?"Sending reminder":"Nudge player");b.setAttribute("aria-busy",String(!!this.sendingNudge));
      }
    }
  }
  viewControls(withHelp=true){
    const row=this.g.el("div","","view-controls");
    const mode=this.follow?"Browse board":"Follow player";
    const names=[mode];
    row.append(helpControl(mode,()=>this.toggleFollow(!this.follow)));
    if(!this.mine&&!this.cpuTail()&&this.r?.status==="playing"){
      const b=nudgeControl(()=>this.sendNudge());
      row.append(b);
      names.push("Nudge player");
    }
    const help=this.g.el("div","","room-help");
    help.hidden=!this.helpOpen;
    for(const name of names){
      const line=this.g.el("p");
      line.append(this.g.el("b",name+" · "),roomHelp[name]);
      help.append(line);
    }
    const toggle=control("?",()=>{
      this.helpOpen=help.hidden;
      help.hidden=!this.helpOpen;
      toggle.setAttribute("aria-expanded",String(this.helpOpen));
    });
    toggle.title="Explain these controls";
    toggle.setAttribute("aria-label",toggle.title);
    toggle.setAttribute("aria-expanded",String(!help.hidden));
    if(withHelp)row.append(toggle,help);
    return row;
  }
  spectatorHeader(name){
    const header=this.g.el("div","","spectator-header");
    header.append(this.g.el("small",name+" · Live view"),control("Minimise",()=>this.toggleFollow(false)),...(this.g.assistantMode?.()!== "off"?[control("Penny",()=>{this.liveDialog.close();this.g.openAssistant()})]:[]),this.chatButton(()=>{this.liveDialog.close();this.openChat()}),this.viewControls());
    return header;
  }
  chatState(){
    return this.chatData??={rows:{public:[],private:[]},loaded:new Set(),high:{public:0,private:0},seen:{public:new Set(),private:new Set()},unread:new Map(),error:""};
  }
  chatName(seat){return this.s?.players?.[this.r?.members.indexOf(seat)]?.name||this.r?.profiles?.[seat]?.name||"Player"}
  chatButton(action=()=>this.openChat()){
    const b=control("Chat",action);b.dataset.chatButton="1";this.paintChatButton(b);return b;
  }
  paintChatButton(b){
    const n=[...this.chatState().unread.values()].reduce((a,b)=>a+b,0);
    b.textContent=n?"Chat ("+n+")":"Chat";b.classList.toggle("chat-unread",n>0);
    b.title=n?n+" unread chat message"+(n===1?"":"s"):"Open chat";
  }
  updateChatBadges(){
    for(const b of document.querySelectorAll("[data-chat-button]"))this.paintChatButton(b);
    this.chatPaint?.();
  }
  markChatRead(route){
    this.chatState().unread.delete(route||"");this.updateChatBadges();
  }
  showChatArrival(message){
    if(this.dead||this.failed)return;
    this.chatNotice?.dismissNotice();
    this.chatNotice=this.g.temporaryNotice(message,"chat-arrival",5000,"status",n=>{if(this.chatNotice===n)this.chatNotice=null});
  }
  receiveChat(kind,messages){
    if(this.dead||this.failed||this.transferring)return;
    const data=this.chatState(),initial=!data.loaded.has(kind),previous=data.seen[kind],high=data.high[kind];
    const fresh=initial?[]:messages.filter(m=>!previous.has(m.id)&&m.created>=high&&m.by!==this.uid&&(kind==="public"||m.to===this.uid));
    data.rows[kind]=messages;data.loaded.add(kind);data.seen[kind]=new Set(messages.map(m=>m.id));
    data.high[kind]=Math.max(high,...messages.map(m=>m.created||0));
    let unseen=0,lastUnread;
    for(const m of fresh){
      const route=kind==="public"?"":m.by;
      if(this.chatDialog?.open&&!document.hidden&&this.chatSelection===route)continue;
      data.unread.set(route,(data.unread.get(route)||0)+1);unseen++;lastUnread=m;
    }
    if(fresh.length)this.g.playAlert?.("chat");
    if(unseen)this.showChatArrival(unseen===1?(kind==="private"?"New private message from ":"New chat message from ")+this.chatName(lastUnread.by):unseen+" new chat messages");
    this.updateChatBadges();
  }
  startChatListener(){
    if(this.stopChat||this.dead||this.failed||this.transferring||!this.api?.listenChat||!this.r?.members.includes(this.uid)||!["playing","finished"].includes(this.r.status))return;
    const data=this.chatState(),token={};this.chatToken=token;data.error="";
    let stop;
    this.stopChat=()=>{this.chatToken=null;stop?.()};
    try{
      stop=this.api.listenChat(this.code,this.uid,(kind,messages)=>{if(this.chatToken===token)this.receiveChat(kind,messages)},e=>{
        if(this.chatToken!==token)return;
        this.stopChat?.();this.stopChat=null;data.error="Chat unavailable. "+errorText(e);this.updateChatBadges();
      });
      if(this.chatToken!==token)stop?.();
    }catch(e){if(this.chatToken===token){this.stopChat?.();this.stopChat=null;data.error="Chat unavailable. "+errorText(e);this.updateChatBadges()}}
  }
  closeChat(){
    this.chatPaint=null;
    if(this.chatDialog?.open)this.chatDialog.close();this.g.communicationLayout?.();this.showLiveView?.();
  }
  openChat(){
    if(this.dead||this.failed||!this.api.listenChat||!this.r?.members.includes(this.uid))return;
    if(this.chatDialog?.open)return;this.g.closePenny?.();
    const d=this.chatDialog??document.createElement("dialog");this.chatDialog=d;d.id="tableChat";
    if(!d.isConnected){document.body.append(d);d.addEventListener("close",()=>{if(!d.open){this.chatPaint=null;this.g.communicationLayout?.();this.showLiveView?.()}})}
    const g=this.g,data=this.chatState(),tabs=g.el("div","","chat-tabs"),list=g.el("div","","chat-list"),input=g.el("textarea"),status=g.el("p","Loading messages…","chat-status");
    input.maxLength=500;input.placeholder="Write a message";input.setAttribute("aria-label","Message");
    list.setAttribute("aria-live","polite");status.setAttribute("role","status");
    let selected=null,busy=false;
    const name=seat=>this.chatName(seat);
    const render=()=>{
      const route=selected||"",messages=selected===null?data.rows.public:data.rows.private.filter(m=>m.by===selected||m.to===selected);
      for(const b of tabs.children){const to=b.dataset.to,n=data.unread.get(to)||0;b.textContent=(to?name(to):"Everyone")+(n?" ("+n+")":"");b.classList.toggle("chat-unread",n>0);b.setAttribute("aria-pressed",String(to===route))}
      list.replaceChildren();
      for(const m of [...messages].sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id))){
        const line=g.el("div","","chat-message");line.append(g.el("strong",m.by===this.uid?"You":name(m.by)),g.el("div",m.text));list.append(line);
      }
      if(!messages.length)list.append(g.el("p",data.loaded.has(selected===null?"public":"private")?"No messages yet.":"Loading messages…"));
      list.scrollTop=list.scrollHeight;
      if(!busy)status.textContent=data.error||(data.loaded.size===2?"":"Loading messages…");
    };
    const choose=to=>{selected=to;this.chatSelection=to||"";this.markChatRead(this.chatSelection)};
    for(const to of [null,...this.r.members.filter(id=>id!==this.uid&&(!/^CPU[0-3]$/.test(id)||this.r.controllers?.[id]))]){
      const b=control(to===null?"Everyone":name(to),()=>choose(to));b.dataset.to=to||"";tabs.append(b);
    }
    const send=control("Send",async()=>{
      const text=input.value.trim();if(!text||busy||!d.open)return;
      if(text.length>500){status.textContent="Maximum 500 characters.";return}
      if(this.disconnected||!navigator.onLine){status.textContent="Reconnect before sending.";return}
      busy=true;send.disabled=true;status.textContent="Sending…";
      try{await this.api.sendChat(this.code,this.uid,selected,text);if(d.open){if(input.value.trim()===text)input.value="";status.textContent="Sent."}}
      catch(e){if(d.open)status.textContent="Could not send. "+errorText(e)}
      finally{busy=false;send.disabled=false}
    });
    g.bindMessageEnter(input,send);
    const header=g.el("div","","communication-header"),compose=g.el("div","","communication-compose");header.append(g.el("strong","Chat"),...(g.assistantMode?.()!=="off"?[control("Penny",()=>g.openAssistant())]:[]),control("Minimise",()=>this.closeChat()));compose.append(input,send);d.replaceChildren(header,tabs,list,compose,status);
    this.chatPaint=render;
    if(document.querySelector("dialog:modal"))d.showModal();else d.show();g.communicationLayout?.();
    const unread=[...data.unread.keys()].find(route=>Array.from(tabs.children).some(b=>b.dataset.to===route));
    choose(unread||null);this.startChatListener();
  }
  status(text) {
    if (this.dead) return;
    const warning=/reconnect|lost|limit|reject|error|failed|reset|retry|saving|sync|loading/i.test(text)||this.failed||this.disconnected ? text : "";
    const offline=typeof navigator!=="undefined"&&navigator.onLine===false;
    const label=this.failed||offline?"Disconnected":this.disconnected||/reconnect/i.test(text)?"Reconnecting":"Connected";
    this.connectionLabel=label;this.g.updateConnectionBadge?.(label);
    this.boardActivity=!this.mine&&!warning&&this.s?.phase==="roll"&&!this.g.requiredDecision?.()?text:null;
    if(this.boardActivity)this.g.updateObservedActivity?.(this.boardActivity);
    // Keep focused controls mounted across repeated status updates.
    const key=JSON.stringify([warning,label,this.follow,this.mine,this.r?.status,this.actor,this.helpOpen,this.cpuTail(),this.r?.assistantMode]);
    if(this.statusKey!==key){
      this.statusKey=key;
      const views=this.viewControls(false),textControls=this.g.el("div","","toolbar-text"),icons=this.g.el("div","","toolbar-icons");
      for(const b of [...views.children]){if(b.dataset.nudge)icons.append(b);else textControls.append(b)}
      textControls.append(this.chatButton(),reconnectControl(()=>this.requestReconnect()));
      this.bar.replaceChildren(...(warning?[this.g.el("strong",warning)]:[]),textControls,icons);
      this.bar.classList.toggle("yours",this.mine&&!this.disconnected&&!this.cpuTail());
    }
    this.updateNudgeButtons();
    if (this.lastActor !== this.actor) {
      this.lastActor = this.actor;
      this.bar.classList.remove("turnStart");
      void this.bar.offsetWidth;
      this.bar.classList.add("turnStart");
    }
  }
  handleVisibility(){
    if(this.dead||this.failed)return;
    if(document.hidden){
      if(this.hiddenAt==null){
        this.hiddenAt=Date.now();
        this.saveCheckpoint(true);
        this.hiddenViewTimer=setTimeout(()=>{
          this.hiddenViewTimer=null;
          if(!this.dead&&document.hidden){
            this.stopView?.();this.stopView=null;this.liveView=null;
          }
        },30000);
      }
      return;
    }
    const hiddenAt=this.hiddenAt;
    this.hiddenAt=null;
    clearTimeout(this.hiddenViewTimer);this.hiddenViewTimer=null;
    this.startViewListener();this.startChatListener();
    if(this.chatDialog?.open)this.markChatRead(this.chatSelection);
    // A healthy live room listener already delivers committed moves. Check
    // explicitly after a long absence only if no fresh confirmation arrived.
    if(this.disconnected||this.awaiting)this.back();
    else if(hiddenAt!=null&&Date.now()-hiddenAt>=30000&&(this.lastCheck||0)<hiddenAt)this.back();
    this.scheduleView();
  }
  startViewListener(){
    if(!this.follow||this.stopView||this.dead||this.failed||document.hidden||this.r?.status==="finished")return;
    this.stopView=this.api.listenView?.(this.code,v=>{this.liveView=v;this.showLiveView()},e=>{this.viewError=e.message;this.stopView=null});
  }
  toggleFollow(on) {
    this.follow=on;
    if(!on){this.stopView?.();this.stopView=null;this.liveDialog.close();this.g.clearCpuSpectator?.();}
    else { this.startViewListener();$("reader").close();this.showLiveView(); }
    if(this.r)this.status(this.describe());
  }
  scheduleView() {
    if(this.dead||this.failed||document.hidden||!this.r||this.r.status==="finished"||!this.mine||this.writing||this.updating||this.awaiting||this.disconnected||this.transferring)return;
    clearTimeout(this.viewTimer);
    this.viewTimer=setTimeout(()=>this.publishView(),350);
  }
  async publishView() {
    if(this.dead||this.failed||document.hidden||!this.r||this.r.status==="finished"||!this.mine||this.writing||this.updating||this.awaiting||this.disconnected||this.transferring)return;
    if(this.viewBusy){this.viewDirty=true;return;}
    const d=detail();
    // Never publish sealed bids or private draft input.
    const privateView=this.s.auction?.mode==="blind"||/blind auction|sealed bid|private loan|private finance|donation/i.test(d.querySelector("h2")?.textContent||"");
    // Share only public decision content, never editable input values or executable markup.
    const tags = new Set(["DIV","SECTION","ARTICLE","HEADER","FOOTER","H1","H2","H3","H4","P","SMALL","STRONG","B","EM","SPAN","UL","OL","LI","DL","DT","DD","TABLE","TBODY","THEAD","TR","TD","TH","BUTTON","LABEL","SUMMARY","DETAILS","IMG"]);
    let count=0;
    const walk=n=>{
      if(++count>600)return null;
      if(n.nodeType===3)return ["text",n.textContent.slice(0,2000)];
      if(n.nodeType!==1||n.hidden||(n.classList.contains("modal-heading")||n.classList.contains("private-tools")||n.classList.contains("held-cards-private")||n.classList.contains("dismissible-notice")||n.classList.contains("room-notice")||n.classList.contains("chat-arrival")||n.classList.contains("op-dismiss-control")||n.classList.contains("op-dismiss-toolbar")||n.classList.contains("op-dismissed")||n.classList.contains("dismissed-opportunities")||n.classList.contains("icon-tooltip"))||n.getAttribute("aria-hidden")==="true"||!tags.has(n.tagName))return null;
      if(n.tagName==="IMG")return null;
      const children=[...n.childNodes].map(walk).filter(Boolean);
      return ["node",n.tagName.toLowerCase(),String(n.className||"").slice(0,200),children];
    };
    const rows=d.open&&!privateView?[...d.childNodes].map(walk).filter(Boolean):[];
    const view=JSON.stringify(rows);
    // A new revision invalidates the previous panel automatically.
    if(!rows.length&&!this.lastView?.startsWith(this.rev+":")&&
       !(this.liveView?.rev===this.rev&&this.liveView.by===this.uid&&this.liveView.view!=="[]"))return;
    if(view.length>38000||this.lastView===this.rev+":"+view||(this.liveView?.rev===this.rev&&this.liveView.by===this.uid&&this.liveView.view===view))return;
    // First panels, required decisions and dismissal remain prompt. Coalesce
    // successive optional tab changes on the same confirmed revision.
    const rev=this.rev,now=Date.now(),required=this.g.requiredDecision()||this.chain.length>0;
    if(rows.length&&!required&&this.viewSentRev===rev&&this.lastView!==rev+":[]"&&now-this.viewSentAt<1500){
      clearTimeout(this.viewTimer);
      this.viewTimer=setTimeout(()=>this.publishView(),1500-(now-this.viewSentAt));
      return;
    }
    this.viewBusy=true;
    this.viewSentRev=rev;this.viewSentAt=now;
    try{await this.api.publishView(this.code,rev,view,this.uid);this.lastView=rev+":"+view}catch(e){this.viewError=e.message}finally{this.viewBusy=false;if(this.viewDirty){this.viewDirty=false;this.scheduleView()}}
  }
  showLiveView() {
    const d=this.liveDialog,v=this.liveView;
    if(!d||this.dead||!this.follow||!this.r||this.mine||this.updating||this.recoveryPanel||this.writing||this.s.auction){if(d?.open)d.close();return}
    if($("reader").open||detail().open||$("gameAssistant")?.open||this.chatDialog?.open){if(d.open)d.close();return}
    const valid=v&&v.rev===this.rev&&v.by===this.r.actor;
    if(!valid){
      const key="local:"+this.rev;
      if(d.open&&this.shownView===key)return;
      const local=this.g.requiredDecision()&&this.localCard?.rev===this.rev?this.localCard.card:null;
      if(local){
        const copy=local.cloneNode(true);
        for(const e of copy.querySelectorAll("[id]"))e.removeAttribute("id");
        for(const e of copy.querySelectorAll("button,input,select,textarea,a,summary,[tabindex]")){e.setAttribute("tabindex","-1");if("disabled" in e)e.disabled=true;}
        for(const e of copy.querySelectorAll(".modal-heading,.private-tools,.held-cards-private,.dismissible-notice,.room-notice,.chat-arrival,.op-dismiss-control,.op-dismiss-toolbar,.op-dismissed,.dismissed-opportunities,.icon-tooltip"))e.remove();
        copy.removeAttribute("id");copy.removeAttribute("open");
        const body=document.createElement("div");body.className="spectator-card";body.inert=true;body.append(...copy.childNodes);
        d.replaceChildren(this.spectatorHeader(this.s.players[this.actor]?.name||"Current player"),body);this.updateNudgeButtons();
        d.style.borderTop=local.style.borderTop;this.shownView=key;if(!d.open)d.showModal();return;
      }
      if(!valid){if(d.open)d.close();return}
    }
    d.style.borderTop="";
    let rows;try{rows=JSON.parse(v.view)}catch{return}
    if(!Array.isArray(rows)||!rows.length){if(d.open)d.close();return}
    if(this.shownView===v.rev+":"+v.view&&d.open)return;
    this.shownView=v.rev+":"+v.view;
    const tags=new Set(["div","section","article","header","footer","h1","h2","h3","h4","p","small","strong","b","em","span","ul","ol","li","dl","dt","dd","table","tbody","thead","tr","td","th","button","label","summary","details"]);
    let count=0;
    const build=(row,depth=0)=>{
      if(!Array.isArray(row)||++count>600||depth>30)return null;
      if(row[0]==="text"&&typeof row[1]==="string")return document.createTextNode(this.g.displayPropertyText(row[1].slice(0,2000)));
      if(row[0]!=="node"||!tags.has(row[1])||!Array.isArray(row[3])||typeof row[2]==="string"&&/(?:^|\s)(?:dismissible-notice|room-notice|chat-arrival|op-dismiss-control|op-dismiss-toolbar|op-dismissed|dismissed-opportunities|icon-tooltip)(?:\s|$)/.test(row[2]))return null;
      const e=document.createElement(row[1]);
      if(typeof row[2]==="string")e.className=row[2].replace(/[^a-zA-Z0-9_ -]/g,"").slice(0,200);
      if(e.tagName==="BUTTON")e.disabled=true;
      for(const child of row[3]){const n=build(child,depth+1);if(n)e.append(n)}
      return e;
    };
    const nodes=rows.map(row=>build(row)).filter(Boolean);
    if(!nodes.length){if(d.open)d.close();return}
    d.replaceChildren(this.spectatorHeader(this.s?.players?.[this.r.members.indexOf(v.by)]?.name||this.r.profiles?.[v.by]?.name||"Current player"),...nodes);this.updateNudgeButtons();
    if(!d.open){if(document.querySelector("dialog[open]"))return;d.showModal()}

  }
  requestReconnect(){
    if(this.dead)return;
    if(this.writing||this.updating||this.transferring||this.animating){
      this.showNotice("Please wait for the current action to finish, then reconnect.");
      return;
    }
    this.reconnect();
  }
  diagnostics() {
    const d = $("reader");
    d.replaceChildren(
      this.g.el("h2", "Room " + this.code),
      this.g.el("p", this.failed||typeof navigator!=="undefined"&&navigator.onLine===false?"Disconnected":this.disconnected?"Reconnecting":"Connected"),
      this.g.el("p", "Saved actions · " + this.rev),
      this.g.el("p", "Local recovery point: "+(this.checkpointRev||"not saved yet")+(this.restoredCheckpoint?" · restored at "+this.restoredCheckpoint:"")),
      this.g.el("p", "Connection activity on this device: "+Object.entries(this.api.connectionStats?.()||{}).map(([k,v])=>k+" "+v).join(" · ")+". Not a billing total; see Firebase Usage."),
      ...(this.writing||this.updating||this.awaiting||this.transferring?[]:[vpnControl(this.g,()=>{this.saveCheckpoint(true);this.refreshApp()},()=>!this.dead&&!this.writing&&!this.updating&&!this.awaiting&&!this.transferring)]),
      this.g.el("p",this.viewError?"Live view: "+this.viewError:"Live view available"),
      this.g.el(
        "p",
        "Exit keeps your place. Resume on this browser using this code.",
      ),
      control("Turn, decision and nudge alerts: "+(this.g.alertsEnabled?"On":"Off"),()=>{
        this.g.setAlerts(!this.g.alertsEnabled);
        this.diagnostics();
      }),
      this.g.bellControls(),
      control("Reconnect",()=>{d.close();this.requestReconnect()}),
      control("Save & exit",()=>{d.close();this.exit()}),
      control("Close", () => d.close()),
    );
    if (!d.open) d.showModal();
  }
  // No game buttons or input fields: this layer is outside the replay surface.
  beginRecovery(message){
    if(!this.recoveryPanel){
      this.recoveryPanel=this.g.el("div","","game-recovery");
      this.recoveryPanel.setAttribute("role","status");
      this.recoveryPanel.setAttribute("aria-live","polite");
      document.body.append(this.recoveryPanel);
    }
    this.liveDialog?.close();$("reader").close();detail().close();this.g.clearCpuSpectator?.();
    document.body.classList.add("recovering-game");
    this.recoveryPanel.replaceChildren(this.g.el("h2","Loading game"),this.g.el("p",message),this.g.el("progress"),control("Retry connection",()=>this.requestReconnect()),control("Return to menu",this.exit));
  }
  endRecovery(){
    this.recoveryPanel?.remove();this.recoveryPanel=null;
    document.body.classList.remove("recovering-game");
  }
  canManageSeats(){
    return ['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(this.r?.build)&&this.uid===this.r.host&&this.allowed()&&!this.chain.length&&!this.path.length&&!this.g.requiredDecision()&&this.g.seatChangeSafe(this.confirmed||this.s);
  }
  manageSeats(){
    if(!this.canManageSeats()){this.showNotice("Manage players on the host’s turn before rolling, with no pending actions.",true);return}
    const d=$("seatManagement"),g=this.g,rev=this.rev;
    let pendingOffer=false;
    const still=()=>!this.dead&&this.rev===rev&&this.canManageSeats();
    const close=()=>{this.stopSeatRequest?.();this.stopSeatRequest=null;d.close()};
    const submit=async(index,cpu,profile=null,key=null)=>{if(!still())return this.showNotice("The game changed. Open Manage players again.",true);close();await this.write({seatChange:{index,cpu,profile}},key)};
    d.replaceChildren(g.el("h2","Manage players"),control("Close",close),g.el("p","Change player control before rolling. Finances, career, position and game progress stay with the seat."));
    d.onclose=()=>{this.stopSeatRequest?.();this.stopSeatRequest=null};
    for(const [index,seat] of this.r.members.entries()){
      const p=this.s.players[index];if(seat===this.r.host||!p||p.finished||p.retirement||p.eliminated)continue;
      const card=g.el("section","","career-section");card.append(g.el("h3",p.name+(p.cpu?" · Computer":" · Human")),g.el("p",g.seatSummary(this.confirmed||this.s,index)));
      const free=/^CPU[0-3]$/.test(seat)&&!this.r.controllers?.[seat];
      if(free&&p.cpu){
        const input=g.el("input"),msg=g.el("p"),offer=control("Offer this computer",async()=>{
          const key=input.value.replace(/\s/g,"").toUpperCase();
          if(!still())return void(msg.textContent="The game changed. Reopen Manage players.");
          if(pendingOffer)return void(msg.textContent="An offer is already waiting. Close and reopen to start another.");
          pendingOffer=true;offer.disabled=true;
          try{
            await this.api.offerTakeover(this.code,key,rev,seat,p.name+" · "+g.seatSummary(this.confirmed||this.s,index));
            msg.textContent="Offer sent. Waiting for the player to accept.";
            this.stopSeatRequest?.();
            this.stopSeatRequest=this.api.listenDevice(key,q=>{
              if(!d.open||!still())return;
              if(q.accepted&&!q.room){msg.textContent=q.profile.name+" accepted. Confirm to give them this seat.";if(!card.querySelector(".takeover-confirm")){const b=control("Confirm takeover",()=>submit(index,false,q.profile,key));b.className="takeover-confirm";card.append(b)}}
            },e=>{msg.textContent=errorText(e)});
          }catch(e){msg.textContent=errorText(e);offer.disabled=false;pendingOffer=false}
        });
        input.placeholder="New player’s 10-character code";input.maxLength=12;input.setAttribute("aria-label","Takeover request code");
        card.append(input,offer,msg);
      }else card.append(control(p.cpu?"Return control to player":"Let computer play",async()=>{
        if(await g.gameConfirm(p.cpu?"Restore human control":"Computer takeover",p.cpu?"Return this seat to its existing player?":"Let a computer continue as "+p.name+" until the host restores control?","Confirm"))await submit(index,!p.cpu);
      }));
      d.append(card);
    }
    if(!d.open)d.showModal();
  }
  canTransfer(){
    return this.r?.status==="playing"&&!this.dead&&!this.failed&&!this.disconnected&&!this.updating&&!this.writing&&!this.awaiting&&!this.animating&&!this.transferring&&!this.recoveryPanel&&!this.chain.length&&!this.s.auction&&!this.cpuTail();
  }
  switchDevice(){
    if(!this.canTransfer()){this.showNotice("Finish any auction or pending decision and wait for the game to sync before switching.",true);return;}
    const d=$("reader"),input=this.g.el("input"),msg=this.g.el("p");
    input.placeholder="10-character device code";input.maxLength=12;input.autocapitalize="characters";input.setAttribute("aria-label","Device code");
    const approve=control("Transfer my player",async()=>{
      if(!this.canTransfer())return void(msg.textContent="Game changed. Wait for it to sync and try again.");
      const key=input.value.replace(/\s/g,"").toUpperCase();
      if(!/^[A-HJ-NP-Z2-9]{10}$/.test(key))return void(msg.textContent="Enter the code shown on your new device.");
      this.transferring=true;approve.disabled=true;
      msg.textContent="Transferring…";
      try{
        await this.api.approveDevice(this.code,key,this.rev);
        this.exit();
        this.g.gameMessage("Player transferred","Continue on your new device.");
      }catch(e){
        if(!this.dead){this.transferring=false;approve.disabled=false;msg.textContent=errorText(e);this.back(true);}
      }
    });
    d.replaceChildren(this.g.el("h2","Switch device"),this.g.el("p","On your new device, open Dice & Dollars → Resume online game → Switch from another device. Enter the code shown there. This device will stop controlling your player."),input,msg,approve,control("Cancel",()=>{if(!this.transferring)d.close()}));
    if(!d.open)d.showModal();
  }
  offline() {
    if(this.dead||this.failed)return;
    this.disconnected = true;
    this.retryRecovery();
    this.status("Connection lost · reconnecting");
  }
  lock(text) {
    this.updating = true;
    if (!this.writing) this.status(text);
  }
  unlock() {
    this.updating = false;
  }
  fail(e) {
    if (this.dead) return;
    this.failed = true;this.stopChat?.();this.stopChat=null;this.chatNotice?.dismissNotice();this.closeChat();
    if(e.code==="resource-exhausted"){
      this.saveCheckpoint(true);this.pauseRoom?.();this.stopView?.();this.stopView=null;this.stopNudge?.();this.stopNudge=null;
      clearTimeout(this.recoveryTimer);clearTimeout(this.confirmTimer);clearTimeout(this.viewTimer);clearTimeout(this.hiddenViewTimer);clearTimeout(this.timer);
    }
    this.unlock();
    this.endRecovery();
    detail().close();
    this.status(errorText(e));
    this.bar.append(control("Return to menu to reconnect", this.exit));
  }
  get mine() {
    return this.r?.members[this.actor] === this.uid;
  }
  get s() {
    return this.g.state;
  }
  hint(kind,asset=null,tab=null) {
    if(!this.mine||this.writing||this.chain.length||this.g.requiredDecision()||this.s.auction)return;
    clearTimeout(this.timer);
    const rev=this.rev;
    // Opening and closing a panel before its debounce ends need not send
    // either an activity announcement or a redundant idle write.
    if(kind==="idle"&&this.announcedRev!==rev&&this.hintInFlightRev!==rev&&!(this.r.hintRev===rev&&this.r.hint&&this.r.hint!=="idle"))return;
    const key=JSON.stringify([rev,kind,asset,tab]);
    const send=()=>{
      if(this.dead||!this.allowed()||rev!==this.rev)return;
      if(this.hintInFlightRev===rev){this.timer=setTimeout(send,200);return;}
      const now=Date.now(),age=now-(this.r.hintAt?.toMillis?.()||0);
      if(this.lastHint===key&&now-(this.lastHintTime||0)<60000)return;
      if(this.r.hintRev===rev&&this.r.hint===kind&&(this.r.hintAsset??null)===asset&&(this.r.hintTab??null)===tab&&age<60000&&!(this.lastHintRev===rev&&this.lastHint!==key&&this.lastHintTime>=(this.r.hintAt?.toMillis?.()||0)))return;
      if(kind!=="idle"&&this.announcedRev===rev&&this.hintSentRev===rev&&now-this.hintSentAt<2000){
        this.timer=setTimeout(send,2000-(now-this.hintSentAt));return;
      }
      this.hintInFlightRev=rev;this.hintSentRev=rev;this.hintSentAt=now;
      if(kind!=="idle")this.announcedRev=rev;
      const done=()=>{if(rev===this.rev){this.lastHint=key;this.lastHintRev=rev;this.lastHintTime=Date.now();this.announcedRev=kind==="idle"?null:rev;}};
      this.api.activity(this.code,rev,kind,asset,tab).then(done).catch(e=>{
        // Only legacy rules rejecting property context may need a fallback.
        // Network, quota and other failures must not double the traffic.
        if(e.code==="permission-denied"&&asset!=null&&!this.dead&&rev===this.rev&&this.allowed())
          return this.api.activity(this.code,rev,kind).then(done).catch(()=>{});
      }).finally(()=>{if(this.hintInFlightRev===rev)this.hintInFlightRev=null;});
    };
    this.timer=setTimeout(send,kind==="idle"?100:700);
  }
  describe() {
    if (this.disconnected) return "Reconnecting…";
    const s = this.s,
      p = s.players[this.actor],
      name = p.name;
    if (s.gameOver) return "Game finished";
    if(this.cpuTail())return s.players[s.auction?.bidder??s.turn].name+" is playing · automatic";
    if (this.animating) return name + " is rolling the dice";
    if (this.chain.length)
      return this.mine
        ? "Waiting for your decision · " + this.subject
        : "Waiting for " + name + " · " + this.subject;
    const task = s.phase === "opening" ? "reviewing the opening dice and playing order" : p.courtTrial ? "rolling for a court verdict"
      : s.releaseNotice ? "reviewing prison release"
      : s.hearing
      ? "attending a court hearing"
      : s.payday
        ? "reviewing Payday"
        : s.visitorNotice
          ? "reviewing a visitor charge"
          : s.prizeNotice
            ? "collecting a prize"
            : s.auction
              ? s.auction.reveal
                ? "revealing a sealed bid"
                : "considering an auction bid"
              : s.event
                ? "resolving a " +
                  ({
                    government: "Government Event",
                    life: "Life Event",
                    opportunity: "business opportunity",
                  }[s.event.kind] || "card")
                : s.phase === "tax"
                  ? "reviewing regional tax"
                  : this.g.requiredDecision()
                    ? "resolving overdue debt"
                    : null;
    if (task)
      return this.mine ? "Your decision · " + task : name + " is " + task;
    const r = this.r;
    clearTimeout(this.expiry);
    if (!this.mine && r.hintRev === this.rev && r.hint && r.hint !== "idle") {
      const left = Math.min(120000, (r.hintAt?.toMillis?.()||0) + 120000 - Date.now());
      if (left > 0) {
        this.expiry = setTimeout(() => {
          if (!this.dead && !this.updating && !this.failed)
            this.status(this.describe());
        }, left + 50);
        const contextFresh=r.hintContextAt?.toMillis?.()===r.hintAt?.toMillis?.()&&!!r.hintContextAt;
        const property=r.hint==="property"&&contextFresh&&Number.isInteger(r.hintAsset)?this.g.board[r.hintAsset]:null;
        if(property?.price){
          const what={Overview:"reviewing",Development:"reviewing development options for",Management:"reviewing management options for",Finances:"reviewing finances for"}[r.hintTab]||"reviewing";
          return name+" is "+what+" "+this.g.propertyName(property);
        }
        return name+" is "+({property:"reviewing a property",financing:"considering financing options",career:"reviewing career choices",trade:"considering a trade",opportunity:"reviewing business opportunities",portfolio:"reviewing properties",tender:"considering a tender"}[r.hint]||"reviewing options");
      }
    }
    if (s.phase === "end")
      return this.mine
        ? "Your turn · End turn"
        : "Waiting for " + name + " to end their turn";
    if (s.phase === "purchase")
      return this.mine
        ? "Your turn · Review " + this.g.propertyName(this.g.board[s.pending])
        : name + " is reviewing a property purchase";
    return this.mine
      ? "Your turn · " + (s.doubles ? "Roll again" : "Roll the dice")
      : name + " to roll the dice";
  }
  showDecision() {
    const d = detail();
    if (!d.open || d.matches(":modal") || $("reader").open) return;
    d.removeAttribute("open");
    d.showModal();
  }
  display() {
    if (this.dead) return;
    const d = detail(),
      watch = !this.mine || this.writing || this.updating || this.awaiting || this.cpuTail();
    if (d.open) this.subject = d.querySelector("h2")?.textContent || "Approval";
    if (watch && !this.s.gameOver) {
      if (!this.mine && !this.writing && !this.updating && !this.awaiting && !this.s.auction && this.g.requiredDecision() && d.open) this.localCard = {rev:this.rev, card:d.cloneNode(true)};
      d.close();
    }
    else this.showDecision();
    if(this.mine&&!watch&&this.liveDialog.open)this.liveDialog.close();
    this.status(this.describe());
    this.scheduleView();this.showLiveView();
    const viewer = this.r.members.indexOf(this.uid);
    this.g.updateAssistantAccess?.();
    this.g.personal(viewer, watch || viewer !== this.s.turn);
    for (const b of document.querySelectorAll(
      ".center .actions button,.center .dice",
    ))
      b.inert = watch;
    document.querySelector(".center .instruction").textContent = this.describe();this.g.syncTurnDock?.();
    if (watch) {
      const o = this.s.hearing;
      if (o) $("shortcuts").append(this.g.el("small", o));
    }
  }
  saved() {
    const pill = $("saved");
    clearTimeout(this.pillTimer);
    pill.hidden = false;
    this.pillTimer = setTimeout(() => (pill.hidden = true), 3000);
  }
  random() {
    let x = this.seed | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.seed = x;
    return (x >>> 0) / 4294967296;
  }
  resetSeed() {
    this.seed =
      Array.from(this.code + ":" + this.rev).reduce(
        (a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619),
        2166136261,
      ) || 1;
  }
  rendered() {
    this.didRender = true;
  }
  handoff(i) {
    requireValid(this.r.members[i]);
    this.to = i;
  }
  saveCheckpoint(force=false){
    if(!force&&this.rev-(this.checkpointRev||0)<5&&Date.now()-(this.checkpointAt||0)<8000)return;
    if(persistCheckpoint(this)){this.checkpointRev=this.rev;this.checkpointAt=Date.now();}
  }
  resetInitial(r){
    this.rev=0;this.actor=0;this.chain=[];this.path=[];this.replaying=false;
    this.g.start(r);this.resetSeed();this.g.render();this.base=structuredClone(this.s);
  }
  async receive(r) {
    if (this.dead || this.failed || this.transferring) return;
    if (this.writing) {
      if (!this.queued || this.queued.rev <= r.rev) this.queued = r;
      return;
    }
    if (r.rev < this.rev) return;
    this.lastCheck=Date.now();
    clearTimeout(this.recoveryTimer);
    this.recoveryTimer=null;
    if(!this.awaiting||r.rev>this.rev)this.retryDelay=0;
    else this.retryRecovery();
    const live = !!this.r, recovering=!!this.recoveryPanel||this.disconnected||!live||r.rev>this.rev+1||this.latestSeen>r.rev,
      changed = r.rev > this.rev;
    if (live && r.rev === this.rev) {
      const prevMode=this.r.assistantMode||"full";this.r = r;
      if(prevMode!==(r.assistantMode||"full")){this.g.updateAssistantAccess?.();this.g.personal(this.r.members.indexOf(this.uid),!this.mine||this.r.members.indexOf(this.uid)!==this.s.turn);this.showNotice("Host changed Penny to "+(r.assistantMode||"full")+".");}
      const wasOffline = this.disconnected;
      this.disconnected = false;
      if(this.latestSeen>this.rev)return;
      this.endRecovery();
      if (!this.awaiting) { if(wasOffline)this.display(); else this.status(this.describe()); }
      this.startChatListener();this.showLiveView();
      return;
    }
    this.disconnected = false;
    if(recovering)this.beginRecovery("Restoring your saved game…");
    let restored=false;
    if (!this.r) {
      this.r = r;
      this.updating = true;
      this.resetInitial(r);
      const cp=await readCheckpoint(this,r);
      if(this.dead)return;
      if(cp){
        this.rev=cp.rev;this.actor=cp.actor;this.base=cp.state;
        this.g.state=structuredClone(cp.state);this.resetSeed();this.g.render();
        this.checkpointRev=cp.rev;this.restoredCheckpoint=cp.rev;restored=true;
      }
    }
    const catchup=async()=>{
    if (r.rev < this.rev) return;
    if (r.rev > this.rev) {
      this.lock("Updating game…");
      const single = this.rev + 1 === r.rev;
      while (this.rev + 1 < r.rev) {
        if(this.recoveryPanel)this.recoveryPanel.querySelector("p").textContent="Restoring saved moves · "+this.rev+" / "+r.rev;
        const chunk = await historyPage(this.api,this.uid,this.code,this.rev,r.rev);
        requireValid(chunk.length);
        this.replaying = true;
        for (const m of chunk) {
          if (this.dead) return;
          await this.apply(m);
          rememberMove(moveCache(this.uid,this.code),m);
        }
        this.replaying = false;
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      if (this.dead) return;
      await this.apply(r.last, live && single && !recovering);
      rememberMove(moveCache(this.uid,this.code),r.last);
      if (this.dead) return;
    }
    requireValid(
      r.actor === r.members[this.actor] &&
        !!this.s.gameOver === (r.status === "finished"),
    );
    };
    try{await catchup()}catch(e){
      if(!restored||e.code||this.dead)throw e;
      discardCheckpoint(this);this.restoredCheckpoint=0;this.resetInitial(r);
      await catchup();
    }
    if(this.dead)return;
    this.r = r;
    if(r.status==="finished"){this.stopView?.();this.stopView=null;this.liveView=null;}
    this.awaiting = false;
    clearTimeout(this.confirmTimer);
    this.confirmedRev=this.rev;
    this.saveCheckpoint();
    if(changed)this.notice?.dismissNotice();
    const priorConfirmed=this.confirmed;
    this.confirmed = structuredClone(this.s);
    try {
      const lead = this.s.players[this.cpuTail()?this.s.turn:this.actor];
      const saved = {
        code: this.code,
        revision: this.rev,
        actor: lead?.name || "",
        year: Math.max(1, (lead?.laps || 0) + 1),
        players: this.s.players.map((p) => p.name),
        date: new Date().toISOString(),
        finished: !!this.s.gameOver,
      };
      localStorage.setItem("dd-e1-last-game", JSON.stringify(saved));
      rememberRoom(saved);
    } catch (e) { console.warn("Game summary could not be saved locally", e); }
    if (changed && live && r.last.by === this.uid) this.saved();
    this.unlock();
    if(this.latestSeen>this.rev)return;
    this.endRecovery();
    this.display();
    if(changed&&live&&r.last.by===this.uid){const message=this.g.rentalConfirmation?.(priorConfirmed,this.confirmed,this.r.members.indexOf(this.uid));if(message)this.showNotice(message)}
    if(changed&&live){const messages=this.g.cardUseMessages?.(priorConfirmed,this.confirmed)||[];if(messages.length)this.g.temporaryNotice(messages.join(" · "),"room-notice card-use-confirmation",7500,"status")}
    this.startChatListener();
    this.alertOnHandoff(live);
    this.receiveNudge();
    this.scheduleView();this.showLiveView();
    if(this.cpuTail()&&this.mine&&!this.dead&&!this.transferring&&!this.failed&&!this.disconnected&&!this.writing&&!this.awaiting&&!this.updating&&navigator.onLine){
      clearTimeout(this.cpuTailTimer);
      this.cpuTailTimer=setTimeout(()=>{if(this.cpuTail()&&this.mine&&!this.dead&&!this.transferring&&!this.failed&&!this.disconnected&&!this.writing&&!this.awaiting&&!this.updating&&navigator.onLine)this.write({cpuContinue:true})},40);
    }
  }
  async restore() {
    detail().close();
    detail().replaceChildren();
    this.g.state = structuredClone(this.base);
    this.g.render();
    this.path = [];
    const confirmed = this.rev;
    for (const item of this.chain) {
      this.rev = item.rev;
      await this.execute(item.cmd);
    }
    this.rev = confirmed;
  }
  async apply(m, live = false) {
    requireValid(
      m &&
        m.rev === this.rev + 1 &&
        m.by === this.r.members[this.actor] &&
        !this.base.gameOver,
    );
    const cmd = JSON.parse(m.command);
    if(cmd?.seatChange?.profile){
      requireValid(m.claim&&m.claim.seat===this.r.members[cmd.seatChange.index]&&canonicalJSON(m.claim.profile)===canonicalJSON(cmd.seatChange.profile),"Invalid takeover receipt.");
    }else requireValid(!m.claim);
    await this.restore();
    if (
      live &&
      this.s.settings.animations &&
      Array.isArray(cmd) &&
      cmd.length === 1 &&
      buttons()[cmd[0]?.[0]]?.gameAction === this.g.animateRoll &&
      this.s.phase === "roll"
    ) {
      this.animating = true;
      this.resetSeed();
      const dice = [
        1 + Math.floor(this.random() * 6),
        1 + Math.floor(this.random() * 6),
      ];
      this.unlock();
      this.status(this.describe());
      this.updating = true;
      try {
        await this.g.showRoll(
          dice,
          this.s.players[this.s.turn].pos,
          () => !this.dead,
        );
      } finally {
        this.animating = false;
        document.body.classList.remove("moving-player");
      }
      if (this.dead) return;
      this.lock("Updating game…");
    }
    const result = await this.execute(cmd,live);
    if(this.dead)return;
    requireValid(
      result &&
        this.r.members[result.actor] === m.next &&
        !!this.s.gameOver === m.finished,
    );
    this.actor = result.actor;
    if (result.pending) this.chain.push({ rev: this.rev, cmd });
    else {
      this.chain = [];
      detail().close();
      detail().replaceChildren();
      this.g.render();
      this.base = structuredClone(this.s);
    }
    this.rev = m.rev;
    this.path = [];
  }
  cpuTail() {
    return !!this.s?.rules23 && ['rounds','laps'].includes(this.s.settings?.winMode) && !this.s.gameOver && !!this.s.players[this.s.auction?.bidder??this.s.turn]?.cpu && !this.chain.length;
  }
  async execute(cmd,live=false) {
    this.resetSeed();
    if(cmd?.seatChange){
      const c=cmd.seatChange,seat=this.r.members[c.index],p=this.s.players[c.index];
      requireValid(['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(this.r.build)&&this.r.members[this.actor]===this.r.host&&seat!==this.r.host&&Object.keys(cmd).length===1&&Object.keys(c).length===3&&typeof c.cpu==="boolean"&&this.g.seatChangeSafe(this.s)&&!this.chain.length&&p);
      if(c.profile!==null){
        requireValid(!c.cpu&&p.cpu&&/^CPU[0-3]$/.test(seat)&&!p.claimedHuman&&Object.keys(c.profile).length===3);
      }else requireValid(!/^CPU[0-3]$/.test(seat)||p.claimedHuman);
      requireValid(this.g.changeSeat(this.s,c.index,c.cpu,c.profile),"Player cannot change control now.");
      if(c.profile)this.s.players[c.index].claimedHuman=true;
      this.g.render();return {actor:this.actor};
    }
    if(cmd?.cpuContinue===true){
      requireValid(Object.keys(cmd).length===1&&this.cpuTail());
      return this.afterComputers({actor:this.s.auction?.bidder??this.s.turn},live);
    }
    requireValid(!this.cpuTail(),"Computer turns continue automatically.");
    if (this.s.auction?.mode === "blind") return this.afterComputers(await this.sealed(cmd),live);
    requireValid(Array.isArray(cmd) && cmd.length > 0 && cmd.length <= 64);
    let result;
    for (const step of cmd) {
      requireValid(!result && Array.isArray(step) && step.length === 2);
      applyFields(step[1]);
      const b = buttons()[step[0]];
      requireValid(Number.isInteger(step[0]) && b && !b.disabled);
      result = this.invoke(b);
    }
    return this.afterComputers(result,live);
  }
  // Replay the entire automatic sequence within the originating revision.
  // No extra client writes, clocks or random seeds. Stop at every human bid.
  async afterComputers(result,live) {
    if (!result || result.pending || !(['066f1','066f2','066f3','066f4','066f5','066f6','066f7','066f8','066f9','066fa','066fb','066fc'].includes(this.r.build)?this.s.players.some(p=>p.cpu):this.r.settings.cpuCount)) return result;
    const {chooseCpuAction}=await import("./cpu-player.mjs?v=2");
    let steps=0;
    while (!this.s.gameOver && this.s.players[result.actor]?.cpu) {
      if(this.s.rules23&&['rounds','laps'].includes(this.s.settings?.winMode)&&steps>=64)return {actor:this.actor};
      requireValid(++steps<=256,"Computer turn exceeded its action limit.");
      const q=this.s.auction;
      if(q?.mode==="blind"){
        // Use only the posted reserve and the CPU's own finances in both phases.
        const amount=this.g.cpuBid(chooseCpuAction)??0;
        const reveal=JSON.stringify([amount,"cpu",q.id,q.bidder]);
        result=await this.sealed(q.reveal?{reveal}:{seal:await digest(reveal)});
      }else{
        // Animate only confirmed live rolls. Simulations, reconnects and
        // history restoration must never wait on a viewer's preference.
        const current=()=>!this.dead && !(this.latestSeen>this.rev+1);
        let dice;
        const preview=live && current()?await this.g.watchCpuDecision(current,chooseCpuAction):null;
        if(this.dead)return;
        if(live && current() && this.g.canWatchCpu()){
          this.showingCpu=true;
          this.liveDialog?.close();
          try{dice=await this.g.playCpuRoll(current)}
          finally{this.showingCpu=false}
          if(this.dead)return;
        }
        const p=this.s.players[result.actor],before=p.cash,prior=this.s.log[0];
        this.g.cpuStep(chooseCpuAction,dice);
        if(live && current())await this.g.showCpuOutcome(p,before,prior,preview);
        else if(preview)this.g.clearCpuSpectator(preview.token);
        if(this.dead)return;
      }
      result={actor:this.s.auction?.bidder??this.s.turn};
    }
    // Finished games still need a real room member as the receipt owner.
    return {actor:this.s.gameOver?this.actor:this.s.auction?.bidder??this.s.turn};
  }
  invoke(b) {
    this.didRender = false;
    this.to = null;
    const modal = detail().open;
    if (b.gameAction === this.g.animateRoll) this.g.roll();
    else b.gameAction();
    if (this.to !== null) return { actor: this.to, pending: true };
    if (this.didRender || (this.chain.length && modal && !detail().open))
      return { actor: this.s.auction?.bidder ?? this.s.turn };
  }
  async browseProperty(id,tab="Overview") {
    // Do not interrupt a pending approval, auction, or compulsory decision.
    const canBrowse=()=>this.allowed()&&!this.chain.length&&!this.g.requiredDecision()&&
      (this.s.phase==="roll"||(this.s.phase==="end"&&!this.s.settings.autoEnd))&&
      this.s.players[this.s.turn].assets.includes(id);
    if(!canBrowse())return this.g.inspect("Property",id);
    const revision=this.rev;
    try {
      // Discard unsent presentation choices and use the canonical, existing
      // board-tile/tab sequence. Older clients can replay the same command.
      await this.restore();
      if(this.rev!==revision||!canBrowse())return this.g.inspect("Property",id);
      const tile=buttons().find(b=>String(b.dataset.space)===String(id));
      requireValid(tile,"Property is no longer available.");
      await this.tap(tile);
      if(tab!=="Overview"&&this.rev===revision&&this.allowed()&&detail().open){
        const t=buttons().find(b=>b.textContent===tab);
        if(t)await this.tap(t);
      }
    } catch(e) { this.fail(e); }
  }
  async tap(b) {
    if (!this.allowed()) {
      if (!this.r || !this.s || this.dead || this.failed) return;
      if (b.dataset.space !== undefined)
        return this.g.inspect("Property", +b.dataset.space);
      const type = b.classList.contains("playerbadge")
        ? "Players"
        : b.textContent.split(" ")[0];
      if (["Players", "Finances", "Properties", "Activity", "Menu"].includes(type))
        this.g.inspect(type);
      return;
    }
    try {
      const i = buttons().indexOf(b);
      if (i < 0 || b.disabled) return;
      if (!this.path.length) this.resetSeed();
      if (this.path.length >= 64) {
        await this.restore();
        this.display();
        this.status("Panel reset after 64 steps. Please retry.");
        return;
      }
      this.path.push([i, fields().map(value)]);
      this.preview = true;
      let result;
      try {
        result = this.invoke(b);
      } finally {
        this.preview = false;
      }
      if (result) await this.write(this.path);
      else {
        const label = b.textContent;
        const title = detail().querySelector("h2")?.textContent || "";
        if (!detail().open && !this.chain.length) this.path = [];
        const property=detail().open?this.g.board.find(a=>a.price&&(this.g.propertyName(a)===title||a.name===title)):null;
        const tab=detail().querySelector(".finance-tabs .selected")?.textContent;
        if(property)this.hint("property",property.id,["Overview","Finances","Development","Management"].includes(tab)?tab:"Overview");
        else this.hint(
          !detail().open
            ? "idle"
            : /Commercial tenders/.test(detail().textContent) &&
                /Management|tender/i.test(label)
              ? "tender"
              : /Career|employment/.test(label)
                ? "career"
                : /loan|financ/i.test(title + label)
                  ? "financing"
                  : /opportunit/i.test(title)
                    ? "opportunity"
                    : /Trade|Partnership/.test(title)
                      ? "trade"
                      : title === "Properties"
                        ? "portfolio"
                        : this.g.board.some((a) => this.g.propertyName(a) === title || a.name === title)
                          ? "property"
                          : "idle",
        );
        this.display();
      }
    } catch (e) {
      this.fail(e);
    }
  }
  allowed() {
    return (
      !this.dead &&
      !this.failed &&
      !this.writing &&
      !this.updating &&
      !this.awaiting &&
      !this.animating &&
      !this.transferring &&
      !this.recoveryPanel &&
      this.mine &&
      !this.s.gameOver &&
      !this.cpuTail() &&
      !this.disconnected &&
      navigator.onLine
    );
  }
  async write(cmd,takeoverKey=null) {
    this.writing = true;
    clearTimeout(this.timer);
    this.announcedRev = null;
    try {
      await this.restore();
      const result = await this.execute(cmd);
      requireValid(result);
      const finished = !!this.s.gameOver;
      await this.restore();
      this.awaiting = true;
      this.display();
      const committed = await (takeoverKey?this.api.confirmTakeover(this.code,takeoverKey,this.rev,JSON.stringify(cmd),this.r.members[result.actor],finished):this.api.submit(
        this.code,
        this.rev,
        JSON.stringify(cmd),
        this.r.members[result.actor],
        finished,
      ));
      if (this.dead) return;
      if (committed && (!this.queued || committed.rev > this.queued.rev)) this.queued = committed;
      // Only server-confirmed data can expose a successful move.
      clearTimeout(this.confirmTimer);
      this.confirmTimer=setTimeout(()=>{if(!this.dead&&this.awaiting)this.back()},2500);
    } catch (e) {
      if (this.dead) return;
      this.awaiting = false;
      await this.restore();
      this.unlock();
      this.writing = false;
      this.display();
      if(e.code==="resource-exhausted")return this.fail(e);
      this.status(
        "Action rejected · " +
          errorText(e) +
          " Review and retry, or exit and resume.",
      );
    } finally {
      this.writing = false;
      if (this.queued && !this.dead) {
        const r = this.queued;
        this.queued = null;
        this.receiveRoom(r);
      }
    }
  }
  blind() {
    const q = this.s.auction,
      { el, board, money, formattedNumber, readNumber } = this.g,
      d = detail();
    const p = this.s.players[q.bidder],
      min = this.g.auctionMinimum(q, q.bidder);
    d.replaceChildren(
      el("h2", "Blind auction · " + this.g.propertyName(board[q.id])),
      el("p", this.g.propertyLabel(board[q.id])),
      el("p",this.g.auctionLabel(this.s,q)),
      el("p", p.name + " · Minimum " + money(min) + " · Cash " + money(p.cash)),
    );
    if(this.g.propertyArt)d.append(this.g.propertyArt(board[q.id]));if(this.g.propertyGuide)d.append(this.g.propertyGuide(board[q.id],this.s,p));
    const error = el("p");
    const send = async (amount) => {
      if (!this.allowed() || this.sealing) return;
      this.sealing = true;
      try {
        const key = "dd-e1-seal:" + this.code + ":" + q.bidder + ":";
        let cmd;
        if (q.reveal) {
          const hash = q.seals[q.bidder],
            secret = localStorage.getItem(key + hash);
          requireValid(secret, "Return to the browser that placed this bid.");
          cmd = { reveal: secret };
        } else {
          requireValid(
            Number.isSafeInteger(amount) &&
              (amount === 0 || (amount >= min && amount <= p.cash)),
            "Check bid amount.",
          );
          const secret = JSON.stringify([
            amount,
            hex(crypto.getRandomValues(new Uint8Array(32))),
          ]);
          const seal = await digest(secret);
          localStorage.setItem(key + seal, secret);
          cmd = { seal };
        }
        if (!this.dead) await this.write(cmd);
      } catch (e) {
        error.textContent = errorText(e);
      } finally {
        this.sealing = false;
      }
    };
    if (q.reveal)
      d.append(
        el(
          "p",
          "All bids locked. Reveal your saved bid to settle the auction.",
        ),
        control("Reveal bid", () => send()),
      );
    else {
      const input = el("input");
      formattedNumber(input, min);
      d.append(
        el(
          "p",
          "Keep this browser available to reveal your bid after everyone locks in.",
        ),
        input,
      );
      const actions=el("div","","decision-actions");actions.append(control("Place bid", () => send(readNumber(input))),Object.assign(control("Pass", () => send(0)),{className:"alt"}));d.append(actions,el("small","Bids cannot be withdrawn once placed."));
    }
    d.append(error);
    if (!d.open) d.showModal();
  }
  async sealed(cmd) {
    const q = this.s.auction,
      i = q.bidder;
    requireValid(cmd && Object.keys(cmd).length === 1);
    if (!q.reveal) {
      requireValid(
        typeof cmd.seal === "string" && /^[0-9a-f]{64}$/.test(cmd.seal),
      );
      (q.seals ??= {})[i] = cmd.seal;
      if (q.active.every((j) => q.seals[j])) q.reveal = true;
    } else {
      requireValid(
        typeof cmd.reveal === "string" &&
          (await digest(cmd.reveal)) === q.seals[i],
      );
      const [amount] = JSON.parse(cmd.reveal);
      requireValid(
        Number.isSafeInteger(amount) &&
          (amount === 0 ||
            (amount >= this.g.auctionMinimum(q, i) &&
              amount <= this.s.players[i].cash)),
      );
      q.bids[i] = amount;
      if (q.active.every((j) => j in q.bids)) {
        detail().close();
        this.g.finishAuction();
        return { actor: this.s.turn };
      }
    }
    q.bidder = q.active.find((j) => (q.reveal ? !(j in q.bids) : !q.seals[j]));
    return { actor: q.bidder };
  }
}
