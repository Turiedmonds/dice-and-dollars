from browser import *
import subprocess
with browsers() as page:
 a,b=page(0),page(1)
 click(a,'Host online game');a.get_by_placeholder('Player name').fill('Host')
 click(a,'Create room');click(a,"I'm ready to play")
 a.get_by_text('Cancel ready status').wait_for()
 code=a.locator('#onlineRoom h2').inner_text()
 click(b,'Join online game');b.get_by_placeholder('Player name').fill('Guest');b.get_by_placeholder('8-character room code').fill(code)
 click(b,'Join room');click(b,"I'm ready to play")
 b.get_by_text('Cancel ready status').wait_for()
 assert 'Everyone is ready' in b.locator('#onlineRoom').inner_text()
 click(b,'Return to main menu');click(b,'Resume online game');click(b,'Reconnect');click(b,'Cancel ready status')
 b.get_by_text("I'm ready to play").wait_for()
 b.on('dialog',lambda d:d.accept());click(b,'Leave game lobby')
 a.get_by_text('1 of 6 players connected.',exact=False).wait_for()
 print('Lobby instructions, retention, readiness and release passed')

files=['index.html','online.js','sw.js','firebase-online.js','manifest.webmanifest','icon.svg']
originals={f:subprocess.check_output(['git','show','a7858ce:'+f]) for f in files}

with tempfile.TemporaryDirectory() as td:
 old=os.getcwd()
 for file,data in originals.items():Path(td,file).write_bytes(data)
 os.chdir(td)
 try:
  with browsers() as page:
   ps=[page(0),page(1)]
   for i,p in enumerate(ps):
    click(p,'Join online game' if i else 'Host online game')
    p.get_by_placeholder('Player name').fill('Legacy'+str(i))
    if i:p.get_by_placeholder('8-character room code').fill(code)
    click(p,'Join room' if i else 'Create room');click(p,'Ready')
    if not i:code=p.locator('#onlineRoom h2').inner_text()
   click(ps[0],'Start game');sync(ps,0);click(ps[0],'Roll both dice');sync(ps,1);print('Legacy room start and write passed')
 finally:os.chdir(old)
with browsers() as page:
 p=page(0)
 click(p,'Resume online game');p.get_by_placeholder('8-character room code').fill(code)
 click(p,'Reconnect');p.get_by_text('This room uses a different version',exact=False).wait_for()
 print('Mixed versions rejected')
