"""Verify Penny chat layout and settings without live AI calls."""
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
pos = source.rfind("</script>")
source = source[:pos] + """
window.pennyFixture=()=>{s.players[s.turn].cpu=false;openAssistant()};
""" + source[pos:]
module = (root / "penny-ai.mjs").read_text().replace("makeModel=createModel", """makeModel=async()=>({generateContent:async()=>({response:{text:()=>Array.from({length:14},(_,i)=>'Paragraph '+(i+1)+': Compare your current income and property purchase costs before choosing.').join('\\n\\n')}})})""")
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"), args=["--no-sandbox"])
        page = browser.new_page(viewport={"width":820,"height":1180},has_touch=True,is_mobile=True)
        page.route("**/index.html",lambda r:r.fulfill(status=200,content_type="text/html",body=source))
        page.route("**/penny-cloud-config.mjs*",lambda r:r.fulfill(status=200,content_type="text/javascript",body="export default {enabled:true,sparkConfirmed:true,developerTestConfirmed:true,siteKey:'test_public_key_1234567890'}"))
        page.route("**/penny-ai.mjs*",lambda r:r.fulfill(status=200,content_type="text/javascript",body=module))
        page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
        page.locator("#new").click()
        page.locator("#start").click()
        page.locator("#board").wait_for(state="visible")
        page.evaluate("pennyFixture()")
        panel=page.locator("#gameAssistant")
        status=panel.locator(".penny-ai-control")
        status.wait_for(state="visible")
        prompt=page.locator(".game-prompt")
        prompt.get_by_text("Enable AI conversation?").wait_for()
        assert prompt.locator("select").input_value()=="50"
        prompt.locator("select").select_option("100")
        prompt.get_by_role("button",name="Enable AI",exact=True).click()
        assert status.inner_text()=="AI · 100 left"
        panel.locator("textarea").fill("What should I consider?")
        panel.get_by_role("button",name="Send",exact=True).click()
        panel.get_by_text("AI guidance",exact=True).wait_for()
        assert status.inner_text()=="AI · 99 left"
        for w,h in [(820,1180),(1024,1366),(1180,820),(1366,1024),(390,844),(844,390),(320,568),(1440,900)]:
            page.set_viewport_size({"width":w,"height":h})
            sample=panel.evaluate("""d=>{const r=d.getBoundingClientRect(),l=d.querySelector('.penny-list'),c=d.querySelector('.communication-compose'),b=c.getBoundingClientRect();return {height:r.height,top:r.top,bottom:r.bottom,left:r.left,right:r.right,list:l.clientHeight,scroll:l.scrollHeight,send:c.querySelector('button').getBoundingClientRect().height,input:c.querySelector('textarea').getBoundingClientRect().height,composeBottom:b.bottom,preset:!!d.querySelector('.assistant-questions')}}""")
            assert sample["top"]>=-1 and sample["bottom"]<=h+1 and sample["left"]>=-1 and sample["right"]<=w+1,(w,h,sample)
            assert sample["composeBottom"]<=sample["bottom"]+1 and sample["send"]>=44 and sample["input"]>=44 and not sample["preset"],(w,h,sample)
            assert sample["list"]>=sample["height"]*(.60 if h>=700 else .20) and sample["scroll"]>sample["list"],(w,h,sample)
            panel.locator(".penny-list").evaluate("l=>l.scrollTop=l.scrollHeight")
            assert panel.locator(".penny-list").evaluate("l=>l.scrollTop>0")
            print(w,h,sample)
        status.click()
        prompt.locator("select").select_option("20")
        prompt.get_by_role("button",name="Save",exact=True).click()
        assert status.inner_text()=="AI · 19 left"
        status.click()
        prompt.get_by_label("Use AI conversation").uncheck()
        prompt.get_by_role("button",name="Save",exact=True).click()
        assert status.inner_text()=="AI off"
        panel.locator("textarea").fill("What is my cash?")
        panel.get_by_role("button",name="Send",exact=True).click()
        assert page.evaluate("JSON.parse(localStorage.getItem('dd-penny-cloud-usage-v1')).count")==1
        panel.get_by_role("button",name="Minimise").click()
        assert not panel.is_visible()
        browser.close()
finally:
    server.shutdown()
