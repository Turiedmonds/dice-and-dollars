"""Run from repository root with Firestore emulator on 8091, Playwright and Chromium."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil, threading, http.server, tempfile, urllib.request, os, json
from functools import partial
from contextlib import contextmanager

class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass

@contextmanager
def browsers():
 with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
  root=Path(td)
  for file in ['index.html','online.js','sw.js','icon.svg','manifest.webmanifest']:shutil.copy(file,root)
  sdk='https://www.gstatic.com/firebasejs/13.5.0/'
  for name in ('app','auth','firestore'):
   file='firebase-'+name+'.js'
   src=(Path(os.environ['SDK_DIR'])/name).read_text() if 'SDK_DIR' in os.environ else urllib.request.urlopen(sdk+file).read().decode()
   (root/file).write_text(src.replace(sdk,'./'))
  src=Path('firebase-online.js').read_text().replace(sdk,'./').replace('let pending;',"""
import {connectFirestoreEmulator} from './firebase-firestore.js'
const uid=localStorage.uid
connectFirestoreEmulator(db,'127.0.0.1',8091,{mockUserToken:{sub:uid}})
let pending=Promise.resolve(uid);
window.db=db;
""")
  (root/'firebase-online.js').write_text(src)
  file=root/'index.html'
  file.write_text(file.read_text().replace('</script>',"window.inspectGame=()=>({s,rev:net?.rev,actor:net?.actor,failed:net?.failed,mine:net?.mine,offline:net?.disconnected});window.testGame=onlineAPI;window.session=()=>net;</script>"))
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Server,directory=td))
  threading.Thread(target=server.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('CHROME') or shutil.which('chromium'),args=['--no-sandbox','--disable-gpu'])
  def page(i):
   w,h=[(1024,768),(390,844),(1440,900)][i%3]
   p=b.new_page(viewport={'width':w,'height':h})
   p.set_default_timeout(15000)
   p.on('pageerror',lambda e:print('JS ERROR',i,e,e.stack[:400]))
   p.on('console',lambda m:print(i,m.text[:400]) if m.type=='error' else None)
   p.add_init_script("localStorage.uid='player%d'"%i)
   p.goto('http://127.0.0.1:%d/'%server.server_port)
   return p
  try:yield page
  finally:b.close();server.shutdown()

def click(p,t):
 try:(p.get_by_text(t,exact=True) if t=='Trade' else p.get_by_role('button',name=t,exact=True)).last.click()
 except:
  print(t,p.locator('dialog[open]').all_inner_texts(),p.evaluate('inspectGame().rev'));raise

def sync(ps,n):
 for p in ps:
  try:p.wait_for_function('n=>inspectGame().rev===n&&!session()?.updating&&!session()?.writing',arg=n)
  except:print(p.locator('dialog[open],.netline').all_inner_texts(),p.evaluate('inspectGame()'));raise
 states=[p.evaluate('inspectGame().s') for p in ps]
 assert all(s==states[0] for s in states)
 return states[0]

def start(page,count,fixture='',family=False):
 ps=[page(i) for i in range(count)]
 for i,p in enumerate(ps):
  if fixture:
   script='()=>{const old=testGame.start;testGame.start=r=>{old(r);const s=testGame.state;'+fixture+'}}'
   p.evaluate(script);p.add_init_script("addEventListener('load',"+script+")")
  click(p,'Join online game' if i else 'Host online game')
  p.get_by_placeholder('Player name').fill('Player '+str(i))
  if i:
   p.get_by_placeholder('8-character room code').fill(code)
   p.evaluate("i=>{let s=document.querySelector('#onlineRoom select');s.value=i;s.dispatchEvent(new Event('change'))}",i)
  if family and not i:
   click(p,'Game settings');p.locator('input[name=win-choice][value=rounds]').check();p.locator('#careerMode').uncheck();p.locator('#animations').uncheck();p.evaluate("()=>{const length=document.getElementById('winRounds');length.value='20';length.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('allDoublesOff').click()}");click(p,'Done')
  click(p,'Join room' if i else 'Create room')
  click(p,"I'm ready to play")
  if not i:code=p.locator('#onlineRoom h2').inner_text()
 print(count,code)
 click(ps[0],'Start game')
 sync(ps,0)
 return ps

def run():
 with browsers() as page:
  ps=start(page,2);a,b=ps
  click(a,'Trade');click(a,'Private loans and donations');click(a,'Offer private loan')
  sync(ps,1)
  b.reload();click(b,'Resume online game');click(b,'Reconnect');sync(ps,1)
  click(b,'Accept');assert sync(ps,2)['players'][1]['cash']==105000
  click(a,'Roll both dice');s=sync(ps,3);print(s['phase'],s['dice'])
  if s['phase']=='purchase':click(a,'Decline');sync(ps,4)
  print('PASS')

def resume(p):
 p.reload();click(p,'Resume online game');click(p,'Reconnect')

def scenarios():
 with browsers() as page:
  ps=start(page,3,"s.phase='purchase';s.pending=1")
  a,b,c=ps
  click(a,'Buy jointly');a.locator('#detail input[type=checkbox]').first.check()
  a.locator('#detail input[type=checkbox]').last.check()
  click(a,'Review joint purchase');sync(ps,1);resume(b);sync(ps,1)
  click(b,'Decline');sync(ps,2)
  click(a,'Buy jointly');a.locator('#detail input[type=checkbox]').first.check()
  a.locator('#detail input[type=checkbox]').last.check()
  click(a,'Review joint purchase');sync(ps,3);click(b,'Accept')
  s=sync(ps,4);assert s['joint']['1']=={'0':50,'1':50} and s['players'][0]['loans'][0]['guarantor']==1
  assert a.locator('.end-reminder').is_visible()
  click(a,'End turn');sync(ps,5);assert 'Your turn' in b.locator('#signal').inner_text() and 'Player 1' in a.locator('#signal').inner_text()
  print('joint approval, rejection, guarantee and turn passed')
  for p in ps:p.close()
  for mode,n in [('blind',6),('open',2)]:
   ps=start(page,n,"s.phase='auction';s.pending=1;s.auction={mode:'"+mode+"',id:1,reserve:20000,decliner:0,bidder:0,active:s.players.map((_,i)=>i),bids:{},high:0,winner:null}")
   for i,p in enumerate(ps):
    if mode=='blind':click(p,'Pass' if i else 'Lock bid')
    else:click(p,'Ready to bid');click(p,'Pass — no bid' if i else 'Confirm binding bid')
    s=sync(ps,i+1)
    if not i:resume(ps[0]);sync(ps,1)
   if mode=='blind':
    assert s['auction']['bids']=={}
    assert all(len(h)==64 for h in s['auction']['seals'].values())
    for i,p in enumerate(ps):
     click(p,'Reveal bid');s=sync(ps,n+i+1)
   assert s['owners']['1']==0 and s['players'][0]['cash']==80000
   print(mode,'auction passed')
   for p in ps:p.close()
  ps=start(page,2,"s.phase='end';s.settings.winMode='rounds';s.settings.winRounds=20;s.players[0].turns=19;s.players[1].turns=20")
  click(ps[0],'End turn');assert sync(ps,1)['gameOver'];print('game completion passed')

if __name__=='__main__':run();scenarios()
