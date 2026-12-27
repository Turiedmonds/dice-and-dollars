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
        # Check the local setup shown in the original iPad report, including
        # expanded information, rather than testing only the online modal.
        sizes_to_test = [(1440, 900), (1366, 1024), (1024, 1366),
                         (1180, 820), (820, 1180), (390, 844),
                         (844, 390), (320, 568), (568, 320)]
        page.locator("#new").click()
        profile = page.locator(".career-profile").first
        profile.wait_for(state="visible")
        profile.locator("details").evaluate_all("(nodes) => nodes.forEach(n => n.open = true)")
        for width, height in sizes_to_test:
            page.set_viewport_size({"width": width, "height": height})
            sizes = profile.evaluate("""profile => {
                const visible = [...profile.querySelectorAll('.career-section,.info-details,.info-card')]
                    .filter(n => n.getClientRects().length);
                const sections = [...profile.querySelectorAll('.career-section')];
                return {
                    pageWidth: document.documentElement.clientWidth,
                    pageScroll: document.documentElement.scrollWidth,
                    setupWidth: document.querySelector('#setup').clientWidth,
                    profileWidth: profile.clientWidth,
                    profileScroll: profile.scrollWidth,
                    minSidePadding: Math.min(...sections.flatMap(n => [
                        parseFloat(getComputedStyle(n).paddingLeft),
                        parseFloat(getComputedStyle(n).paddingRight)])),
                    minFont: Math.min(...sections.map(n => parseFloat(getComputedStyle(n.querySelector('p')).fontSize))),
                    clipped: visible.some(n => n.scrollWidth > n.clientWidth + 1)
                };
            }""")
            assert sizes["pageScroll"] <= sizes["pageWidth"] + 1, sizes
            assert sizes["profileScroll"] <= sizes["profileWidth"] + 1, sizes
            assert sizes["minSidePadding"] >= 12, sizes
            assert sizes["minFont"] >= 16, sizes
            assert not sizes["clipped"], sizes
            if width >= 1180:
                assert sizes["setupWidth"] >= 950, sizes
            print("local", width, height, sizes)
        page.locator("#back").click()
        page.set_viewport_size({"width": 1180, "height": 820})
        page.get_by_role("button", name="Host online game").click()
        page.get_by_role("button", name="Help: Career", exact=True).click()
        page.get_by_text("Compare all 20 careers", exact=True).click()
        table = page.locator(".career-comparison table")
        assert table.locator("tbody tr").count() == 20
        # Keep all selected-career sections and the first comparison row open
        # while rotating between wide and narrow CSS viewports.
        page.locator(".career-summary details").evaluate_all("(nodes) => nodes.forEach(n => n.open = true)")
        table.locator("tbody tr").first.locator("details").evaluate_all("(nodes) => nodes.forEach(n => n.open = true)")
        for width, height in sizes_to_test:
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
                    minSidePadding:Math.min(...[...c.querySelectorAll('.career-section')].map(e=>parseFloat(getComputedStyle(e).paddingLeft))),
                    clipped:[...c.querySelectorAll('td,.career-section,.info-details,.info-card')].filter(e=>e.getClientRects().length).some(e=>e.scrollWidth>e.clientWidth+1)};
            }""")
            assert sizes["dialogWidth"] <= width
            assert sizes["dialogHeight"] <= height
            assert sizes["dialogScroll"] <= sizes["dialogWidth"] + 1, sizes
            assert sizes["comparisonScroll"] <= sizes["comparisonWidth"] + 1, sizes
            assert not sizes["clipped"], sizes
            assert sizes["minSidePadding"] >= 12, sizes
            assert sizes["layout"] == ("table" if sizes["comparisonWidth"] >= 720 else "block"), sizes
            assert float(sizes["font"].removesuffix("px")) >= 16
            if width >= 1180:
                assert sizes["dialogWidth"] > 850, sizes
            print(width, height, sizes)
        browser.close()
finally:
    server.shutdown()
