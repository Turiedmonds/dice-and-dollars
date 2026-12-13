from browser import *

with browsers() as page:
 a,b,c=[page(i) for i in range(3)]
 for p in [a,b,c]:
  p.evaluate("import('./firebase-online.js?v=064b2').then(m=>{window.api=m})")
 code=a.evaluate("api.create({name:'Host',colour:0,skin:0,gender:'male',career:2},testGame.readPrefs())")
 def op(p,action,expected='ok'):
  got=p.evaluate("""async code=>{const profile={name:'Guest',colour:1,skin:1,gender:'female',career:1};try{await """+action+""";return 'ok'}catch(e){return e.code||e.message}}""",code)
  assert got==expected,(got,expected)
 op(b,"api.lobby(code,'join',profile)")
 op(b,"api.lobby(code,'join',profile)")
 op(c,"api.lobby(code,'join',profile)",'Colour taken. Choose another colour.')
 op(a,"api.lobby(code,'start')",'permission-denied')
 op(b,"api.lobby(code,'start')",'permission-denied')
 op(b,"api.lobby(code,'remove',null,'player0')",'permission-denied')
 op(a,"api.lobby(code,'remove',null,'player1')")
 op(b,"api.lobby(code,'join',profile)")
 for p in [a,b]:op(p,"api.lobby(code,'ready')")
 op(a,"api.lobby(code,'start')")
 op(c,"api.lobby(code,'join',profile)",'permission-denied')
 op(b,"api.submit(code,0,'[]','player1',false)",'Game state updated. Review before retrying.')
 for p in [a,b]:
  p.evaluate("code=>localStorage.setItem('dd-last-room',code)",code)
  click(p,'Resume online game');click(p,'Reconnect')
 sync([a,b],0)
 a.evaluate("""()=>{const n=session(),submit=n.api.submit;n.api={...n.api,submit:async(...args)=>{
 const rs=await Promise.allSettled([submit(...args),submit(...args)])
 window.outcomes=rs.map(x=>x.status).sort()
 }} }""")
 click(a,'Roll both dice');sync([a,b],1)
 assert a.evaluate("outcomes")==['fulfilled','rejected']
 print('Duplicate join, colour, host controls, non-member, simultaneous writes passed')
 click(b,'Exit');click(b,'Play locally');b.locator('#start').click()
 assert not b.locator('#gamebar').evaluate('e=>e.inert')
 print('Spectator exit to local passed')
