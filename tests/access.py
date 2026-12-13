from browser import *

def access():
 with browsers() as page:
  ps=start(page,2);a,b=ps
  code=a.evaluate('session().code')
  outsider=page(8)
  outsider.evaluate("import('./firebase-online.js?v=064b2').then(()=>true)")
  def attempt(p,expr,expected='permission-denied'):
   result=p.evaluate("""async code=>{const f=await import('./firebase-firestore.js'),ref=f.doc(db,'tables',code);try{await ("""+expr+""");return 'ok'}catch(e){return e.code||e.message}}""",code)
   assert result==expected,(expr,result)
  attempt(outsider,'f.getDocFromServer(ref)')
  attempt(outsider,"f.getDocs(f.collection(db,'tables'))")
  attempt(b,"f.updateDoc(ref,{actor:'player1',updated:f.serverTimestamp()})")
  attempt(a,"f.updateDoc(ref,{state:'{}',updated:f.serverTimestamp()})")
  attempt(a,"f.deleteDoc(ref)")
  attempt(a,"f.updateDoc(ref,{members:['player0'],updated:f.serverTimestamp()})")
  attempt(a,"f.setDoc(f.doc(ref,'moves','1'),{by:'player0'})")
  attempt(a,"f.updateDoc(ref,{rev:1,last:{by:'player0',next:'player0',rev:1,command:'[]',finished:false},updated:f.serverTimestamp()})")
  print('8 access denials passed')
  a.evaluate("""()=>{const n=session();n.api={...n.api,submit:async()=>{throw Object.assign(Error('test'),{code:'resource-exhausted'})}}}""")
  click(a,'Roll both dice');a.wait_for_function("document.querySelector('.netline').textContent.includes('quota')")
  assert sync(ps,0)['dice']==[]
  resume(a);sync(ps,0)
  a.evaluate("()=>{const d=document.querySelector('.dice');d.click();d.click()}")
  sync(ps,1)
  attempt(a,"f.deleteDoc(f.doc(ref,'moves','1'))")
  attempt(a,"f.updateDoc(f.doc(ref,'moves','1'),{by:'player1'})")
  attempt(outsider,"f.getDoc(f.doc(ref,'moves','1'))")
  attempt(a,"session().api.submit(code,0,'[]','player0',false)",'Game state updated. Review before retrying.')
  print('quota rollback, double submit, immutable history, stale revision passed')
  assert a.evaluate("localStorage.getItem('dice-dollars-alpha-054')")==None
  for p in ps:p.close()
  ps=start(page,2,"s.players[0].assets=[1];s.owners[1]=0")
  a,b=ps
  click(a,'Trade');a.locator('#detail input[type=checkbox]').first.check()
  click(a,'Review offer');sync(ps,1)
  b.context.set_offline(True);b.wait_for_function('inspectGame().offline')
  b.evaluate("()=>{[...document.querySelectorAll('#detail button')].find(b=>b.textContent==='Accept trade').click()}")
  sync(ps,1)
  b.context.set_offline(False);resume(b);sync(ps,1)
  click(b,'Accept trade');s=sync(ps,2)
  assert s['owners']['1']==1 and s['players'][1]['cash']==99600
  print('offline trade and reconnect passed')
  for p in ps:p.close()
  ps=start(page,2,"s.phase='end';s.settings.winMode='rounds';s.settings.winRounds=20;s.players[0].turns=19;s.players[1].turns=20")
  click(ps[0],'End turn');assert sync(ps,1)['gameOver'];print('game completion passed')
  p=page(7);click(p,'Join online game');p.get_by_placeholder('Player name').fill('Test')
  p.get_by_placeholder('8-character room code').fill('ABC');click(p,'Join room')
  assert 'Invalid room code' in p.locator('#onlineRoom').inner_text()
  p.reload()
  p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
  p.context.set_offline(True);p.reload()
  p.evaluate("localStorage.setItem('dice-dollars-alpha-054',JSON.stringify({players:['A','B'].map((name,career)=>({name,career,pos:0,cash:100000,laps:0,assets:[]})),owners:{},log:[],turn:0,dice:[],phase:'roll',doubles:0,pending:null}))")
  click(p,'Resume local game');p.evaluate('testGame.state.settings.animations=false');click(p,'Roll both dice')
  s=p.evaluate('inspectGame().s');assert len(s['dice'])==2
  p.reload();click(p,'Resume local game');assert p.evaluate('inspectGame().s')==s
  print('invalid code, legacy save, offline reload and roll passed')
if __name__=='__main__':access()
