"""Rendered board and toolbar regression, no live Firebase game required.
Run from the repo with Playwright and Chromium (set CHROMIUM_PATH if needed)."""
import http.server
import threading
import os
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
source = (root / "index.html").read_text()
# Use the real local game markup and board calculations, then simulate the
# existing online dashboard visibility classes and variable activity text.
hook = """
window.layoutFixture=(watch,longLog=false)=>{
 document.body.classList.add('remote');
 document.body.classList.toggle('watching',watch);
 s.log=Array.from({length:longLog?9:2},(_,i)=>longLog?'A much longer activity log entry that wraps across the width of the dashboard. '+i:'Recent confirmed move '+i);
 renderLiveActivity();
 const signal=document.querySelector('#signal');signal.hidden=false;
 const row=el('div','','netline');
 const text=el('div','','toolbar-text'),icons=el('div','','toolbar-icons');
 for(const title of ['Follow player','Chat','Reconnect'])text.append(el('button',title));
 if(watch){const b=el('button','','nudge-control');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 16V8a6 6 0 0 1 12 0v8Z" stroke="currentColor" fill="none"/></svg>';icons.append(b)}
 row.append(text,icons);
 signal.replaceChildren(row);
 const shortcuts=document.querySelector('#shortcuts');
 shortcuts.replaceChildren(...(watch?['Penny','My opportunities (3)','My cards (2)','Career','Players','My properties (14)','My finances','History','Trade','Stats','Menu']:['Penny','My opportunities (3)','My cards (2)','Career','Players','Stats']).map(t=>plain(t,()=>{})));
 if(watch){const mine=el('div','','mine'),p=current(s);mine.append(figure(p),el('strong','Fixture player · You'),el('span','Cash $28,650','mine-cash'),el('span','Net worth $2,914,308','mine-worth'),...summaryCounts(s,p).map(([label,value])=>el('span',label+' '+value,'mine-count')),fatigueBadge(p),el('span','Connected','connection-status'));const progress=summaryProgress(s,p);if(progress)mine.append(progress);shortcuts.prepend(mine)}
 syncQuickNavigation();syncTurnDock();fitBoard();
};
window.modalFixture=()=>{
 const d=$('reader'),close=plain('Close',()=>{d.close();window.modalClosed=(window.modalClosed||0)+1});
 d.replaceChildren(el('h2','Game statistics'),...Array.from({length:35},(_,i)=>el('p','Recorded game statistic '+(i+1))),close);
 d.showModal();refreshModalHeading(d);
};
window.modalRead=()=>{
 const d=$('reader'),head=d.querySelector('.modal-heading'),x=d.querySelector('.modal-close'),a=d.getBoundingClientRect(),b=x.getBoundingClientRect(),h=head.getBoundingClientRect();
 return {height:b.height,right:a.right-b.right,top:b.top-a.top,headerTop:h.top-a.top,scroll:d.scrollTop,accessible:x.getAttribute('aria-label')};
};
window.layoutRead=()=>{
 fitBoard();
 const b=document.querySelector('#board').getBoundingClientRect(),slot=document.querySelector('#game .layout').getBoundingClientRect();
 const main=document.querySelector('body.playing main'),row=document.querySelector('.netline');
 const nav=document.querySelector('#quickNavigation'),visible=Array.from(nav.querySelectorAll('button')).filter(t=>t.getClientRects().length),navRect=nav.getBoundingClientRect();
 const dash=document.querySelector('#dash');
 return {dashScroll:dash.scrollHeight,dashClient:dash.clientHeight,dashBottom:dash.getBoundingClientRect().bottom,logEntries:document.querySelectorAll('#liveActivity>small:not(.finish-status)').length,portfolioHidden:!document.querySelector('#portfolio').getClientRects().length,cpuHidden:!document.querySelector('#cpuOptions').getClientRects().length,nav:visible.map(t=>t.dataset.nav),navBottom:navRect.bottom,navTargets:visible.every(t=>t.getBoundingClientRect().height>=43.5),w:b.width,h:b.height,slotW:slot.width,slotH:slot.height,scroll:main.scrollHeight,client:main.clientHeight,toolbarJustify:getComputedStyle(row).justifyContent,targetsFit:Array.from(row.querySelectorAll('button')).every(t=>{const r=t.getBoundingClientRect(),parent=row.getBoundingClientRect();return r.height>=43.5&&r.left>=parent.left-1&&r.right<=parent.right+1}),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,tablet:matchMedia('(orientation:portrait) and (min-width:701px)').matches,compact:matchMedia(compactTurnQuery).matches,dockHidden:document.querySelector("#turnDock").hidden,wide:matchMedia(wideBoardQuery).matches};
};
"""
pos = source.rfind("</script>")
source = source[:pos] + hook + source[pos:]
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"), args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 820, "height": 1180}, has_touch=True, is_mobile=True)
        page.route("**/index.html", lambda route: route.fulfill(status=200, content_type="text/html", body=source))
        page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
        page.locator("#new").click()
        page.locator("#start").click()
        page.locator("#board").wait_for(state="visible")
        for w,h in [(820,1180),(1024,1366),(768,1024),(1180,820),(1366,1024),(390,844),(844,390),(320,568),(1440,900)]:
            page.set_viewport_size({"width":w,"height":h})
            tile_style=page.evaluate("""() => {
              const tiles=[...document.querySelectorAll('#board .tile[data-set-theme]')]
              const corners=[...document.querySelectorAll('#board .tile[data-corner-theme=black]')]
              const icons=tiles.filter(t=>['utility','transport'].includes(t.dataset.serviceTheme))
              return {tiles:tiles.length,corners:corners.length,icons:icons.length,
               bands:tiles.filter(t=>!icons.includes(t)).every(t=>getComputedStyle(t.querySelector('.tilelabel')).backgroundColor!=='rgba(0, 0, 0, 0)'),
               symbols:icons.every(t=>t.querySelector('.propertyart svg')&&getComputedStyle(t.querySelector('.tilelabel')).backgroundColor==='rgba(0, 0, 0, 0)'),
               letters:tiles.some(t=>t.querySelector('.tile-set-mark')),
               black:corners.every(t=>getComputedStyle(t.querySelector('.tilelabel')).color==='rgb(255, 250, 241)'&&getComputedStyle(t).backgroundImage.includes('rgb(13, 13, 15)'))}
            }""")
            assert tile_style=={"tiles":44,"corners":4,"icons":8,"bands":True,"symbols":True,"letters":False,"black":True},(w,h,tile_style)
            page.evaluate("layoutFixture(true,false)")
            a=page.evaluate("layoutRead()")
            page.evaluate("layoutFixture(false,true)")
            b=page.evaluate("layoutRead()")
            assert a["toolbarJustify"]==b["toolbarJustify"] and a["toolbarJustify"] in ("flex-start","flow-start","start"),(w,h,a,b)
            assert not a["overflow"] and not b["overflow"],(w,h,a,b)
            assert a["targetsFit"] and b["targetsFit"],(w,h,a,b)
            assert a["logEntries"]<=2 and b["logEntries"]<=2 and a["portfolioHidden"] and b["portfolioHidden"] and a["cpuHidden"] and b["cpuHidden"],(w,h,a,b)
            if w>h and h>520:
                for sample in [a,b]:
                    assert sample["dashScroll"]<=sample["dashClient"]+2,(w,h,sample)
                    assert sample["navBottom"]<=sample["dashBottom"]+1,(w,h,sample)
                    assert sample["navTargets"] and sample["nav"]==['opportunities','penny','cards','career','properties','finances','trade','players','stats','history','menu'],(w,h,sample)
                assert abs(a["w"]-b["w"])<=1 and abs(a["h"]-b["h"])<=1,(w,h,a,b)
            if w>700 and h>w:
                assert a["tablet"] and b["tablet"]
                assert a["scroll"]<=a["client"]+1 and b["scroll"]<=b["client"]+1,(w,h,a,b)
                assert a["navTargets"] and b["navTargets"]
                assert len(a["nav"])==len(b["nav"])==8
                assert a["navBottom"]<=h+1 and b["navBottom"]<=h+1
                assert abs(a["w"]-b["w"])<=1 and abs(a["h"]-b["h"])<=1,(w,h,a,b)
                assert abs(a["w"]-a["h"])<=1
            if w<=700 and h>w:
                assert a["compact"] and not a["tablet"]
                assert len(a['nav'])==len(b['nav'])==6 and a['navTargets'] and b['navTargets']
            if a["compact"]:
                assert a["dockHidden"] and not b["dockHidden"],(w,h,a,b)
            print(w,h,a,b)
            page.evaluate("modalFixture()")
            page.locator("#reader .modal-close").wait_for(state="visible")
            first=page.evaluate("modalRead()")
            assert first["height"]>=43.5 and 0<=first["right"]<=30 and first["accessible"]=="Close",(w,h,first)
            page.evaluate("document.querySelector('#reader').scrollTop=10000")
            scrolled=page.evaluate("modalRead()")
            assert scrolled["scroll"]>0 and scrolled["top"]>=0 and scrolled["top"]<=first["top"]+10,(w,h,scrolled)
            page.locator("#reader .modal-close").click()
            assert not page.locator("#reader").is_visible()
        laptop=browser.new_page(viewport={"width":1440,"height":900})
        laptop.route("**/index.html", lambda route: route.fulfill(status=200, content_type="text/html", body=source))
        laptop.goto(f"http://127.0.0.1:{server.server_port}/index.html")
        laptop.locator("#new").click()
        laptop.locator("#start").click()
        laptop.locator("#board").wait_for(state="visible")
        laptop.evaluate("layoutFixture(true,false)")
        a=laptop.evaluate("layoutRead()")
        laptop.evaluate("layoutFixture(false,true)")
        b=laptop.evaluate("layoutRead()")
        assert a["wide"] and b["wide"] and not a["tablet"] and not b["compact"],(a,b)
        assert abs(a["w"]-b["w"])<=1 and abs(a["h"]-b["h"])<=1,(a,b)
        assert a['dashScroll']<=a['dashClient']+2 and b['dashScroll']<=b['dashClient']+2,(a,b)
        browser.close()
finally:
    server.shutdown()
