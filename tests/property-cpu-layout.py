"""Responsive property art and CPU trade confirmation in a real browser."""
import http.server
import threading
import os
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
source=(root/"index.html").read_text()
pos=source.rfind("</script>")
source=source[:pos]+"""
window.propertyFixture=()=>{s.phase='roll';s.turn=0;detail(board[1])};
window.tradeFixture=()=>{const p=s.players[0],q=s.players[1];s.rules69=true;s.phase='roll';s.turn=0;q.cpu=true;p.cash=q.cash=1000000;p.assets=[1];q.assets=[2];s.owners[1]=0;s.owners[2]=1;const d=$('detail');d.close();d.replaceChildren(el('h2','Trade'));tradePanel(d);d.showModal()};
window.tradeState=()=>({owners:[s.owners[1],s.owners[2]],cash:s.players.map(p=>p.cash)});
"""+source[pos:]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox"])
        for w,h in [(390,844),(844,390),(820,1180),(1180,820),(1440,900)]:
            page=browser.new_page(viewport={"width":w,"height":h},has_touch=w<1300,is_mobile=w<1300)
            page.route("**/index.html",lambda r:r.fulfill(status=200,content_type="text/html",body=source))
            page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
            page.locator("#new").click()
            page.locator("#start").click()
            page.locator("#board").wait_for(state="visible")
            page.evaluate("propertyFixture()")
            art=page.locator("#detail .property-modal-art")
            art.wait_for(state="visible")
            box=art.bounding_box()
            assert 160 < box["width"] <= 321,(w,h,box)
            assert box["height"] < h*.58,(w,h,box)
            assert page.locator("#detail").evaluate("(d)=>d.scrollWidth<=d.clientWidth+2"),(w,h)
            print(w,h,round(box["width"]),round(box["height"]))
            if w==1180:
                page.evaluate("tradeFixture()")
                dialog=page.locator("#detail")
                dialog.locator("input[type=checkbox]").first.check()
                # Ask much more than the property is worth to trigger a counter.
                dialog.locator(".trade-fields input:not([type=checkbox])").last.fill("900000")
                original=page.evaluate("tradeState()")
                dialog.get_by_role("button",name="Review offer").click()
                dialog.get_by_text("makes a counteroffer",exact=False).wait_for()
                assert page.evaluate("tradeState()")==original
                dialog.get_by_role("button",name="Accept trade").click()
                result=page.evaluate("tradeState()")
                assert result["owners"]==[1,1],result
                assert result["cash"]!=original["cash"],result
            page.close()
        browser.close()
finally: server.shutdown()
