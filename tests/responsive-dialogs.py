"""Visual layout regression without a Firebase connection. Run with Playwright + Chromium."""
import http.server
import os
import threading
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright

class QuietServer(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

root = Path(__file__).resolve().parent.parent
server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(QuietServer, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
            args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1180, "height": 820})
        page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
        page.get_by_role("button", name="Host online game").click()
        page.get_by_role("button", name="Help: Career", exact=True).click()
        page.get_by_text("Compare all 20 careers", exact=True).click()
        table = page.locator(".career-comparison table")
        assert table.locator("tbody tr").count() == 20
        for width, height in [(1180, 820), (820, 1180), (390, 844),
                              (844, 390), (1440, 900), (320, 568)]:
            page.set_viewport_size({"width": width, "height": height})
            sizes = page.evaluate("""() => {
                const d=document.querySelector('#onlineRoom');
                const c=d.querySelector('.career-comparison');
                const t=c.querySelector('table');
                return {dialogWidth:d.clientWidth, dialogScroll:d.scrollWidth,
                    dialogHeight:d.getBoundingClientRect().height,
                    comparisonWidth:c.clientWidth,comparisonScroll:c.scrollWidth,
                    layout:getComputedStyle(t).display,
                    font:getComputedStyle(t).fontSize,
                    clipped:[...t.querySelectorAll('td')].some(e=>e.scrollWidth>e.clientWidth+1)};
            }""")
            assert sizes["dialogWidth"] <= width
            assert sizes["dialogHeight"] <= height
            assert sizes["dialogScroll"] <= sizes["dialogWidth"] + 1, sizes
            assert sizes["comparisonScroll"] <= sizes["comparisonWidth"] + 1, sizes
            assert not sizes["clipped"], sizes
            assert sizes["layout"] == ("table" if sizes["comparisonWidth"] >= 720 else "block"), sizes
            assert float(sizes["font"].removesuffix("px")) >= 16
            if width >= 1180:
                assert sizes["dialogWidth"] > 850, sizes
            print(width, height, sizes)
        browser.close()
finally:
    server.shutdown()
