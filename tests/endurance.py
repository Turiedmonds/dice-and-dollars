from browser import *
with browsers() as page:
 ps=start(page,2,family=True)
 n=0
 while n<250:
  s=sync(ps,n)
  if s.get('gameOver'):
   print('completed',n,s['gameOver'],flush=True);break
  i=ps[0].evaluate('inspectGame().actor')
  p=ps[i]
  if n==47:resume(p);sync(ps,n)
  action=p.evaluate("""()=>{
    const dialog=document.getElementById('detail')
    const root=dialog.open?dialog:document.querySelector('.center')
    const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled)
    for(const t of ['Roll for verdict','Acknowledge outcome','Continue','Keep card','Acknowledge','Decline','Ready to bid','Pass — no bid','Pass','Reveal bid','End turn','Roll both dice']){
      const b=buttons.find(x=>x.textContent===t||x.getAttribute('aria-label')===t)
      if(b){b.click();return t}
    }
    throw Error(root.textContent)
  }""")
  print(n,i,s['phase'],action,flush=True)
  if action!='Ready to bid':n+=1
 assert s.get('gameOver')
 resume(ps[0]);sync(ps,n);print('restored final game')
