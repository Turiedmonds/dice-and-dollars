from browser import *

with browsers() as page:
 ps=start(page,2,"s.players[0].assets=[1];s.players[1].assets=[1];s.owners[1]=0;s.joint={1:{0:40,1:60}}")
 a,b=ps
 def prop(t):
  a.locator('[data-space="1"]').click()
  click(a,t)
 prop('Development');click(a,'Propose insurance');sync(ps,1);click(b,'Accept');assert sync(ps,2)['insurance']
 prop('Development');a.get_by_text('Install upgrade',exact=True).first.click();sync(ps,3);click(b,'Approve upgrade');assert sync(ps,4)['players'][0]['projects']
 print('Joint insurance and improvement passed')
 for p in ps:p.close()
 ps=start(page,2,"s.players[0].assets=[1];s.players[1].assets=[1];s.owners[1]=0;s.joint={1:{0:40,1:60}}")
 a,b=ps
 prop('Management');click(a,'Review offer');sync(ps,1);click(b,'Accept buyout');s=sync(ps,2)
 assert s['players'][1]['cash']==124000 and not s['players'][1]['assets']
 print('Buyout passed')
 for p in ps:p.close()
 ps=start(page,3,"s.phase='event';s.event={kind:'government',id:5}")
 a,b,c=ps
 click(a,'Start campaign');sync(ps,1)
 click(b,'Ready to vote');click(b,'Vote for');sync(ps,2)
 resume(c);sync(ps,2);click(c,'Ready to vote');click(c,'Vote against');sync(ps,3)
 click(a,'Continue');sync(ps,4);print('Election passed')
 for p in ps:p.close()
 ps=start(page,2,"s.players[0].assets=[1];s.players[1].assets=[1];s.owners[1]=0;s.joint={1:{0:40,1:60}};s.players[0].loans=[{asset:1,balance:10000,rate:0,payment:1000,missed:3}]")
 a,b=ps
 click(a,'Sell secured property');sync(ps,1);click(b,'Buy share · $16,000')
 s=sync(ps,2);assert s['owners']['1']==1 and s['players'][1]['cash']==84000
 print('Recovery sale passed')
