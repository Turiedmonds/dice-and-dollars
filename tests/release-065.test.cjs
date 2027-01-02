'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const read = path => fs.readFileSync(path, 'utf8');
const html = read('index.html');
const inline = html.split('<script type="module">')[1]?.split('</script>')[0];
assert(inline, 'Live inline game module found');
new vm.Script(inline, { filename: 'index-inline.js' });

const get = (name, suffix = ';') => {
  const mark = 'const ' + name + '=';
  const a = inline.indexOf(mark);
  assert(a >= 0, name + ' declared');
  const b = inline.indexOf(suffix, a + mark.length);
  assert(b > a, name + ' terminator');
  return JSON.parse(inline.slice(a + mark.length, b));
};
const bands = get('salaryBands'), training = get('careerTraining');
const paths = get('careerPaths', ',careerRisks=');
const specialisations = get('careerSpecialisations'), bonuses = get('careerBonuses');
const professional = get('careerProfessionalCosts');
const assets = get('institutionalValues');
const specials = get('specialtyImprovements');
const apartments = get('apartmentImprovements');
assert.equal(bands.length, 20, '20 starting salaries');
for (const [label, arr] of [['training',training],['promotions',paths],['specialisations',specialisations],['bonuses',bonuses],['professional costs',professional]]) assert.equal(arr.length,20,label + ' applies to all careers');
for (let i=0;i<20;i++) {
  const [start,annual,cap] = bands[i];
  assert(start>=50 && start<=145 && cap>=start && cap<=260, 'career '+i+' believable salary bounds');
  assert(annual>=0 && annual<=2, 'no automatic salary decline');
  assert.equal(training[i].length, 9, 'three distinct promotion years, prices and durations');
  assert(training[i][0]<training[i][1] && training[i][1]<training[i][2], 'ordered promotion eligibility');
  assert(training[i][3]>0 && training[i][4]>=training[i][3] && training[i][5]>=training[i][4], 'qualification fees');
  assert(paths[i].length===3 && specialisations[i].length===3, 'all careers have three progression and specialisation paths');
  assert(bonuses[i][0]>=0 && bonuses[i][0]<=.35 && bonuses[i][1]>0, 'bounded bonus events');
  assert(professional[i][0]>=0 && professional[i][1]>=professional[i][0], 'professional costs');
}
assert(bands[5][0]<bands[4][0], 'sports player begins as rookie, not ahead of doctor');
assert(bands[19][2]<=95000, 'cleaner employment cap is not inflated');
assert(training[4][3]+training[4][4]+training[4][5]>=90000, 'specialist medical advancement has substantial cost');
assert(training[19][0]===1 && training[19][3]===500, 'cleaner can advance early for low cost');
assert(training[7][0]===1, 'truck driver can advance after one year');
assert(specialisations[5].join(' ').includes('Rugby') && specialisations[5].join(' ').includes('Golf') && specialisations[5].join(' ').includes('Tennis'), 'sports specialisations');
assert(apartments.every(x=>!/garage/i.test(x[0])), 'no detached garage upgrade on single-unit apartments');
assert(specials.sheep.some(x=>/four-stand shearing shed/i.test(x[0])), 'sheep farm has shearing infrastructure');
for(const options of Object.values(specials))for(const x of options)assert(x.length===7 && x[1]>0 && x[2]>=0 && x[6]>=1, 'improvement pricing and construction time');

const board = JSON.parse(inline.match(/const board=(\[[^;]+\]);/)[1]);
for(const [id,whole] of Object.entries(assets)) {
  const a=board[+id];
  assert(a && a.price>0 && whole>a.price && whole>=1000000,'enterprise valuation and affordable entry share '+id);
  assert(100*a.price/whole>0 && 100*a.price/whole<=20, 'entry equity is a minority share '+id);
}

const source = (a,b) => {
  const begin = inline.indexOf(a),end=inline.indexOf(b,begin + a.length);
  assert(begin>=0 && end>begin, 'extracted '+a);
  return inline.slice(begin,end);
};
const equity = Function('board', 'const institutionalValues='+JSON.stringify(assets)+';'+
  source('function institutionalValue(a)','function jointDecisions(')+
  'return {institutionalValue,equityPercentage,ownership,stakeUnits,portion};')(board);
const shareholders=[{name:'A'},{name:'B'}];
const state={players:shareholders,stakes:{44:{0:1,1:2}},owners:{44:0}};
assert.equal(equity.portion(state,shareholders[0],44,55250),55250,'one ticket earns one dividend');
assert.equal(equity.portion(state,shareholders[1],44,55250),110500,'two tickets earn two dividends');
assert.equal(Object.keys(equity.ownership(state,44)).length,2,'each shareholder appears in ownership');

const tender = Function('board','const institutionalValue=a=>('+JSON.stringify(assets)+')[a.id]||0;const stage=()=>0;'+source('function tenderCapacity(s,a)','function tenderAvailable(p,a)')+
  'return {tenderBudget,tenderBid,tenderCompetitor,tenderCapacity,tenderDuration};')(board);
for (const a of board.filter(a=>[5,22,26,39,44,52,58].includes(a.id))) {
  const p={laps:3,assets:[]};
  const cap=tender.tenderCapacity({},a),q=tender.tenderBid({},p,a,8,Math.min(3,cap),100);
  assert(cap>=3 && q.income>0 && q.cost>0 && Number.isFinite(q.score), 'bounded tender model '+a.id);
  assert.deepEqual(tender.tenderCompetitor({},a,p),tender.tenderCompetitor({},a,p),'competitor is stable within the year');
  assert(tender.tenderDuration(a)>=5,'tender term is multi-year');
}
const vote = Function('netWorth','note',source('function voteToFinish(s,p)','function end(s)')+
  'return voteToFinish;')(p=>p.cash,(s,msg)=>s.log.unshift(msg));
const voting={players:[{cash:90000},{cash:120000}],phase:'roll',doubles:0,log:[]};
assert(vote(voting,voting.players[0]),'first player votes');
assert(!voting.gameOver,'one vote does not finish game');
assert(vote(voting,voting.players[1]),'second player votes');
assert(voting.gameOver.voluntary && voting.gameOver.ranking[0]===1,'unanimous finish ranks players');

assert(html.includes('online.js?v=066fc'),'HTML loads new protocol');
assert(read('online.js').includes('firebase-online.js?v=066fc'),'online client loads matching adapter');
assert(read('firebase-online.js').includes('build = "066fc"'),'adapter build matches');
assert(read('firestore.rules').includes("'066fb'"),'rules support the new build');
const manifest = JSON.parse(read('manifest.webmanifest'));
assert(html.includes('name="theme-color" content="'+manifest.theme_color+'"'), 'Browser and installed game colours match');
assert(html.includes('--ruby:'+manifest.theme_color), 'Gameplay shares the app palette');
assert(html.includes('board-economy.webp?v=51') && html.includes('board-dd') && html.includes('id="ddred"'), 'Board uses illustrated economy and original red logo');
assert(read('sw.js').includes('066fc-r5'),'offline cache has changed');
// Exercise the Firebase predeploy hook in isolation so local hosting output stays untouched.
const path = require('node:path');
const logo = manifest.icons.find(i=>i.type==='image/svg+xml').src;
assert(html.includes('class="brand"><img src="'+logo+'"') && html.includes('href="'+logo+'"'));
const touch = html.match(/rel="apple-touch-icon"[^>]*href="([^"]+)"/)[1];
for (const file of [touch,...manifest.icons.map(icon=>icon.src)]) {
  assert(read('sw.js').includes('./'+file),file+' missing from offline cache');
  assert(fs.existsSync(file.split('?')[0]));
}
const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'dd-hosting-'));
const prepare = (extra={}) => require('node:child_process').spawnSync(process.execPath,
  [path.resolve('scripts/prepare-hosting.mjs')], {cwd:temp, encoding:'utf8',env:{...process.env,DD_PENNY_SITE_KEY:'',DD_PENNY_SPARK_CONFIRMED:'',DD_PENNY_DEVELOPER_TEST_CONFIRMED:'',...extra}});
try {
  for (const file of ['property-scenes-north.webp','property-scenes-central.webp','property-scenes-south.webp','card-scenes.webp','card-life-scenes.webp','card-opportunity-scenes.webp','board-economy.webp','board-deco.svg','board-wordmark.svg','index.html','cpu-player.mjs','penny-ai.mjs','penny-cloud-config.mjs','online.js','firebase-online.js','sw.js','manifest.webmanifest','icon.svg','apple-touch-icon.png','icon-192.png','icon-512.png'])
    fs.copyFileSync(file, path.join(temp,file));
  const result = prepare();
  assert.equal(result.status, 0, result.stderr);
  const bundle = path.join(temp,'hosting-public');
  assert.equal(read(path.join(bundle,'index.html')),html);
  assert.match(read(path.join(bundle,'penny-cloud-config.mjs')),/enabled:false/);
  const key='test_public_site_key_123456789';
  assert.notEqual(prepare({DD_PENNY_SITE_KEY:key,DD_PENNY_SPARK_CONFIRMED:'yes'}).status,0);
  assert.equal(prepare({DD_PENNY_SITE_KEY:key,DD_PENNY_SPARK_CONFIRMED:'yes',DD_PENNY_DEVELOPER_TEST_CONFIRMED:'yes'}).status,0);
  assert.match(read(path.join(bundle,'penny-cloud-config.mjs')),/"enabled":true/);
  assert.equal(prepare().status,0);
  assert.match(read(path.join(bundle,'penny-cloud-config.mjs')),/enabled:false/);
  for (const icon of ['property-scenes-north.webp','property-scenes-central.webp','property-scenes-south.webp','card-scenes.webp','card-life-scenes.webp','card-opportunity-scenes.webp','board-economy.webp','board-deco.svg','board-wordmark.svg','apple-touch-icon.png','icon-192.png','icon-512.png'])
    assert.deepEqual(fs.readFileSync(path.join(bundle,icon)),fs.readFileSync(icon));
  fs.writeFileSync(path.join(temp,'index.html'), html.replace('online.js?v=066fc','online.js?v=stale'));
  const mixed = prepare();
  assert.notEqual(mixed.status, 0);
  assert.match(mixed.stderr,/Version mismatch in index/);
  assert.equal(read(path.join(bundle,'index.html')),html);
} finally {
  fs.rmSync(temp,{recursive:true,force:true});
}
console.log('Release v0.66.0-econ.1 structural tests passed: career paths 20/20, enterprise shares '+Object.keys(assets).length+', tender competitiveness, unanimous finish, version alignment.');

const court=Function('netWorth',source('const offences=','function roll(s,dice)')+'return {offence,releaseFee,payCourtFee};')(p=>p.worth);
for(let i=0;i<6;i++)for(const worth of [0,50000,1000000,10000000])for(const cash of [0,100,10000,100000]){
 const p={offence:i,worth,cash};const fee=court.releaseFee(p),o=court.offence(p),paid=court.payCourtFee(p,fee);
 assert(fee>=o[1]&&fee<=o[2]);assert(paid<=cash*.25);assert.equal(p.cash,cash-paid);assert.equal(p.courtBalance+paid,fee);
}
const auction=Function('s',source('function playingSeat(p)','function scoreWorth(p)')+source('function auctionLot(s,a)','function startAuction(mode)')+'return auctionChance;');
const a={id:1,price:100000};const p=cash=>({cash});
assert.equal(auction({purchaseVisits:{},players:[p(100000),p(100000)]})(a),0);
assert.equal(auction({purchaseVisits:{1:1},players:[p(100000),p(49000)]})(a),0);
assert.equal(auction({purchaseVisits:{1:1},players:[p(100000),p(62000)]})(a),50);
assert.equal(auction({purchaseVisits:{1:1},players:[p(100000),p(75000)]})(a),100);
assert.equal(auction({purchaseVisits:{1:1},players:[p(100000),{cash:100000,prison:0}]})(a),0);
assert.equal(auction({purchaseVisits:{1:1},players:[p(100000),{cash:100000,finished:{netWorth:100000}}]})(a),0);
const lifestyle=Function('s','portion','assetIncome','assetCost','board',source('function lifestyleCost(','function sidePay(')+'return lifestyleCost;')({},(s,p,id,v)=>v,()=>100000,()=>20000,[{}]);
for(const income of [0,50000,200000,500000,1000000]){const p={assets:[0]};assert(lifestyle(p,'modest',income)<lifestyle(p,'standard',income));assert(lifestyle(p,'standard',income)<lifestyle(p,'comfortable',income));}
assert(!/[\u2013\u2014]/.test(html+read('online.js')+read('firebase-online.js')),'No long dashes in live game source');
console.log('Court penalty cases: 96; auction eligibility cases: 6; lifestyle income cases: 5.');

assert(html.includes("dd-e1-refresh-room") && html.includes("dd-e1-refresh-local"), "Refresh recovery paths");
assert(read('online.js').includes('connectButton.click()') && read('online.js').includes('this.reconnect ='), "Automatic room reconnect controls");

assert(html.includes('function openReference(') && html.includes('function propertyType(') && html.includes('const guideChapters='), 'Guidebook and property classifications present');

// All supported routes must match the visible perimeter, including legacy rooms.
const route = Function('board',source('const routeRegions=','const initial=')+'return {trackIndex,spaceAt,spaceAhead,tileCell,sideRegion};')(board);
for(const regionalRoute of [undefined,true,'compass']){
 const state={regionalRoute};
 const cells=new Set();
 for(let id=0;id<60;id++){
  const step=route.trackIndex(state,id);
  assert.equal(route.spaceAt(state,step),id);
  cells.add(route.tileCell(id,state).join(','));
  for(let n=1;n<=12;n++){
   const target=route.spaceAhead(state,id,n);
   assert.equal(route.trackIndex(state,target),(step+n)%60);
   const [x,y]=route.tileCell(target,state),[a,b]=route.tileCell(route.spaceAhead(state,id,n-1),state);
   assert.equal(Math.abs(x-a)+Math.abs(y-b),1,'adjacent visible movement');
  }
 }
 assert.equal(cells.size,60);
}
assert(html.includes('Version 0.66.73'));
assert(html.includes('id="cpuOptions"'));
