from browser import *

def local(page):
 p=page(0)
 p.evaluate("""()=>{testGame.start({members:['a','b'],profiles:{a:{name:'Test',career:12},b:{name:'Other',career:2}},settings:{animations:false}});window.base=structuredClone(testGame.state)}""")
 for pos,dice,kind in [(40,[2,3],'fine'),(41,[2,3],'fine'),(41,[2,2],'Acquitted'),(43,[1,2],'Custodial')]:
  state=p.evaluate("""([pos,dice])=>{const g=testGame;g.state=structuredClone(base);Object.assign(g.state.players[0],{pos,summons:true});let i=0;Math.random=()=>((dice[i++]||2)-.5)/6;g.roll();return g.state}""",[pos,dice])
  assert kind in state['hearing'] and not state['players'][0].get('summons')
  p.keyboard.press('Escape');p.mouse.click(1,1);assert p.locator('#detail').is_visible()
  if pos==40:
   p.reload();click(p,'Resume local game');assert p.evaluate("testGame.state.players[0].cash")==99000
   p.evaluate("window.base=structuredClone(testGame.state);delete base.hearing;base.players[0].cash=100000;base.phase='roll'")
  click(p,'Acknowledge outcome');assert not p.evaluate('testGame.state.hearing')
  p.evaluate("document.querySelector('#detail').close()")
 s=p.evaluate("""()=>{testGame.state=structuredClone(base);Object.assign(testGame.state.players[0],{pos:59,summons:true});Math.random=()=>0;testGame.roll();return testGame.state}""")
 assert s['payday'] and s['players'][0]['summons'] and not s.get('hearing')
 click(p,'Continue')
 print('Court landing, passing, custody, doubles, wrap, recovery passed')
 for debt in [24000,0]:
  p.evaluate("""balance=>{const g=testGame;g.state=structuredClone(base);const s=g.state;Object.assign(s.players[0],{careerLevel:1,cash:64000,serviceYears:4,assets:[5],loans:[{asset:5,balance,rate:.05,payment:1500}],office:{level:0,until:3}});s.owners[5]=0;s.doubles=0;g.render()}""",debt)
  p.locator('.center button').filter(has_text='opportunities').first.click()
  item=p.locator('#detail button').filter(has_text='Establish a retail enterprise')
  assert bool(item.count())== (not debt)
  assert ('✗ At least' if debt else '✓ At least') in p.locator('#detail').inner_text()
  if debt:p.keyboard.press('Escape')
  else:
   item.click();p.locator('section.focused').wait_for()
   click(p,'Establish business');assert p.evaluate('testGame.state.players[0].cash')==24000
 for w,h in [(1024,768),(768,1024),(1366,768),(1920,1080),(390,844),(844,390)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(200)
  x,y,size,height=p.locator('#board').evaluate('e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}')
  print(w,h,round(x),round(y),size,height)
  assert abs(size-height)<2 and y>=0 and x>=0 and x+size<=w+1 and y+height<=h+1
  if w>h:assert size>=h*.94
 p.close()
def online(page):
 ps=start(page,2,"const net=session();net.resetSeed();s.players[0].pos=43-Math.floor(net.random()*6)-Math.floor(net.random()*6);s.players[0].summons=true;s.players[1].cash=75321;s.settings.animations=false")
 a,b=ps
 click(b,'My finances');assert '75,321' in b.locator('#reader').inner_text()
 b.keyboard.press('Escape');b.locator('[data-space="5"]').click();assert 'Income' in b.locator('#reader').inner_text()
 a.get_by_text('Finances',exact=True).first.click()
 b.wait_for_function("document.querySelector('#signal').textContent.includes('financing')")
 assert not a.locator('#detail .netline').count()
 a.mouse.click(1,1);assert not a.locator('#detail').is_visible()
 assert sync(ps,0)['players'][0]['summons']
 a.evaluate("""()=>{const n=session(),real=n.api.submit;n.api={...n.api,submit:async(...args)=>{await new Promise(r=>window.release=r);return real(...args)}}}""")
 click(a,'Roll both dice');a.wait_for_function("!!window.release")
 assert not a.locator('dialog[open]').count() and not a.locator('#saved').is_visible()
 click(a,'My finances');a.evaluate('window.release()')
 s=sync(ps,1);assert s['hearing']
 for p in ps:assert p.locator('#reader').is_visible()
 assert a.locator('#saved').is_visible()
 a.keyboard.press('Escape');a.locator('#detail:modal').wait_for()
 a.keyboard.press('Escape');assert a.locator('#detail').is_visible()
 b.keyboard.press('Escape');assert 'hearing' in b.locator('#signal').inner_text()
 a.wait_for_function("document.querySelector('#saved').hidden")
 resume(a);sync(ps,1)
 click(a,'Acknowledge outcome');s=sync(ps,2);assert not s.get('hearing')
 print('Independent reading, activity, delayed confirmation, toast and online court passed')
if __name__=='__main__':
 with browsers() as page:local(page);online(page)
