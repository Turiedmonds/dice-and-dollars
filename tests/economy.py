from pathlib import Path
import json,os,shutil,csv
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or shutil.which('chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 src=Path('index.html').read_text().split('<script type="module">')
 p.set_content(src[0])
 engine=src[1].split('for(const dlg of document.querySelectorAll')[0]
 p.add_script_tag(content=engine+'\n'+Path('tests/economy.js').read_text(),type='module')
 p.wait_for_function('!!window.study')
 result=p.evaluate('study()')
 print(result['games'])
 with open('tests/improvements.csv','w') as f:
  w=csv.writer(f,lineterminator="\n");w.writerows(result.pop('audit'))
 Path('tests/results.json').write_text(json.dumps(result,indent=2)+'\n')
 b.close()
