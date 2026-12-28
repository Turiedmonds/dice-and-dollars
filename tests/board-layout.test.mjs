import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const source=html.split('<script type="module">')[1]
const {board,regions,tileCell,spaceAhead,sideRegion}=Function(
 source.slice(source.indexOf('const board='),source.indexOf('const initial='))+
 'return {board,regions,tileCell,spaceAhead,sideRegion}')()
const sides=['Upper North Island','Lower North Island','Lower South Island','Upper South Island']
assert.deepEqual([0,1,2,3].map(i=>regions[sideRegion(i)]),sides)
const corners=[[16,16],[16,1],[1,1],[1,16]]
for(const [j,id] of [0,15,30,45].entries())assert.deepEqual(tileCell(id),corners[j])
const cells=new Set()
for(const a of board){
 const [row,col]=tileCell(a.id)
 cells.add(row+','+col)
 if(a.id%15){
  const side=row===1?0:col===16?1:row===16?2:col===1?3:-1
  assert.equal(regions[a.region],sides[side],a.name)
 }
}
assert.equal(cells.size,60)
for(const regionalRoute of [false,true,'compass','compass-court']){
 const s={regionalRoute}
 const order=String(regionalRoute).startsWith('compass')?[3,2,0,1]:regionalRoute?[2,3,0,1]:[0,1,2,3]
 for(let i=0;i<60;i++){
  const id=spaceAhead(s,0,i)
  assert.equal(id,i%15?order[Math.floor(i/15)]*15+i%15:regionalRoute==='compass-court'&&i===15?45:regionalRoute==='compass-court'&&i===45?15:i)
  assert.equal(spaceAhead(s,spaceAhead(s,id,1),-1),id)
  {
   const [row,col]=tileCell(id,s),[y,x]=tileCell(spaceAhead(s,id,1),s)
   assert.equal(Math.abs(y-row)+Math.abs(x-col),1)
  }
 }
 for(let i=0;i<60;i++)for(let roll=2;roll<=12;roll++){let id=spaceAhead(s,0,i),walk=id;for(let j=0;j<roll;j++)walk=spaceAhead(s,walk,1);assert.equal(spaceAhead(s,id,roll),walk)}
 assert.equal(spaceAhead(s,0,60),0)
}

assert.deepEqual(tileCell(45,{regionalRoute:'compass-court'}),[16,1])
assert.deepEqual(tileCell(15,{regionalRoute:'compass-court'}),[1,16])
assert.deepEqual([0,1,2,3].map(i=>regions[sideRegion(i,{regionalRoute:'compass-court'})]),sides)

const geo={regionalRoute:'geographic'},expected=[0,57,58,51,49,52,54,59,55,56,53,48,47,50,46,45,44,43,42,40,38,36,35,41,39,37,32,33,34,31,30,29,28,27,26,25,24,23,22,21,20,19,18,17,16,15,14,13,12,3,11,10,9,8,7,6,5,4,2,1]
assert.deepEqual(Array.from({length:60},(_,i)=>spaceAhead(geo,0,i)),expected)
assert.equal(new Set(expected).size,60)
assert.deepEqual([0,1,2,3].map(i=>regions[sideRegion(i,geo)]),['Lower North Island','Upper North Island','Lower South Island','Upper South Island'])
for(let i=0;i<60;i++){
 const id=expected[i],next=expected[(i+1)%60]
 const [y,x]=tileCell(id,geo),[ny,nx]=tileCell(next,geo)
 assert.equal(Math.abs(y-ny)+Math.abs(x-nx),1)
 assert.equal(spaceAhead(geo,next,-1),id)
 for(let d=2;d<=12;d++)assert.equal(spaceAhead(geo,id,d),expected[(i+d)%60])
}
assert.deepEqual(expected.filter(id=>board[id].type==='tax'),[59,41,25,3])
assert.deepEqual(expected.slice(48,51),[12,3,11])
assert.deepEqual([0,45,30,15].map(id=>tileCell(id,geo)),corners)
// 066f8 approved grouped route. Keep every asset ID/economic group and legacy route.
const grouped={regionalRoute:'geographic-grouped',rules55:true}
const approved=[
 0,57,58,48,56,55,54,59,52,51,49,50,53,47,46,
 45,44,43,42,38,40,39,36,37,41,35,34,33,32,31,
 30,29,28,27,25,26,24,23,22,21,20,19,18,17,16,
 15,14,13,12,3,11,10,9,8,7,6,5,4,2,1
]
const {board:modern,configureBoard55,color,propertyColors}=Function(
 source.slice(source.indexOf('const board='),source.indexOf('const initial='))+
 source.slice(source.indexOf('const groups=[...new Set(board.filter'),source.indexOf('const wait=ms'))+
 'return {board,configureBoard55,color,propertyColors}')()
configureBoard55(grouped)
assert.deepEqual(Array.from({length:60},(_,i)=>spaceAhead(grouped,0,i)),approved)
assert.equal(new Set(approved).size,60)
assert.deepEqual([0,45,30,15].map(id=>tileCell(id,grouped)),corners)
assert.deepEqual([0,1,2,3].map(i=>regions[sideRegion(i,grouped)]),['Lower North Island','Upper North Island','Lower South Island','Upper South Island'])
for(let i=0;i<60;i++){
 const id=approved[i],next=approved[(i+1)%60]
 const [y,x]=tileCell(id,grouped),[ny,nx]=tileCell(next,grouped)
 assert.equal(Math.abs(y-ny)+Math.abs(x-nx),1)
 assert.equal(spaceAhead(grouped,next,-1),id)
 for(let d=2;d<=12;d++)assert.equal(spaceAhead(grouped,id,d),approved[(i+d)%60])
}
for(let start=0;start<60;start+=15){
 const assets=approved.slice(start+1,start+15).map(id=>modern[id])
 assert.equal(new Set(assets.map(a=>a.region)).size,1)
 const events=assets.map((a,i)=>a.price?-1:i).filter(i=>i>=0)
 assert.deepEqual(events.map(i=>assets[i].type).sort(),['government','life','tax'])
 assert(events.every((i,j)=>j===0||i-events[j-1]>1),'events separated')
 for(const group of new Set(assets.filter(a=>a.price).map(a=>a.group))){
  const positions=assets.map((a,i)=>a.group===group?i:-1).filter(i=>i>=0)
  assert.equal(positions.at(-1)-positions[0]+1,positions.length,group+' contiguous')
 }
}
assert.deepEqual(approved.slice(6,9),[54,59,52])
assert.deepEqual(approved.slice(48,51),[12,3,11])
assert.equal(Object.keys(propertyColors).length,new Set(Object.values(propertyColors)).size)
assert.equal(color(modern[57]),'#ae364d');assert.equal(color(modern[58]),'#ae364d')
assert.equal(color(modern[26]),'#c76b27');assert.equal(color(modern[24]),'#c76b27')
assert.equal(color(modern[42]),color(modern[43]));assert.equal(color(modern[43]),color(modern[44]))
for(const a of modern.filter(a=>a.price))assert.match(color(a),/^#[0-9a-f]{6}$/)
const lowerSouthColors=modern.slice(46).map(a=>color(a))
configureBoard55({rules55:false})
assert.equal(color(modern[44]),'#a27a2c')
assert.deepEqual(modern.slice(46).map(a=>color(a)),lowerSouthColors)
configureBoard55(grouped)
assert.deepEqual(modern.slice(46).map(a=>color(a)),lowerSouthColors)
assert.deepEqual(Array.from({length:60},(_,i)=>spaceAhead(geo,0,i)),expected)
console.log('Approved grouped route, fixed colours, event separation and legacy board verified.')
// Actual board fit code: on a wide mouse/trackpad laptop, use the whole
// measured board column, while touch devices and narrow windows stay square.
const css=html.split('</style>')[0]
const props={}
const game={hidden:false,querySelector:()=>layout}
const layout={clientWidth:1300,clientHeight:900}
let wide=true
const window={matchMedia:q=>({matches:wide})}
const document={body:{style:{setProperty:(k,v)=>props[k]=v}}}
const {boardDimensions,fitBoard,wideBoardQuery}=Function('$','window','document',
 source.slice(source.indexOf('const wideBoardQuery='),source.indexOf("window.addEventListener('resize',fitBoard)"))+
 'return {boardDimensions,fitBoard,wideBoardQuery}')(()=>game,window,document)
assert(css.includes('@media '+wideBoardQuery+'{'))
assert.match(wideBoardQuery,/min-aspect-ratio:3\/2/)
assert.match(wideBoardQuery,/pointer:fine/)
assert.match(css,/width:var\(--board-width,var\(--board-size/)
assert.match(css,/height:var\(--board-height,var\(--board-size/)
fitBoard()
assert.deepEqual(props,{'--board-size':'900px','--board-width':'1300px','--board-height':'900px'})
layout.clientWidth=960;layout.clientHeight=540;fitBoard()
assert.equal(props['--board-width'],'960px')
assert.equal(props['--board-height'],'540px')
wide=false;fitBoard()
assert.equal(props['--board-width'],'540px')
assert.equal(props['--board-height'],'540px')
layout.clientWidth=375;layout.clientHeight=410;fitBoard()
assert.equal(props['--board-width'],'375px')
assert.equal(props['--board-height'],'375px')
assert.deepEqual(boardDimensions(0,0,true),{width:1,height:1,size:1})

// Phone controls copy labels and dispatch only through the real game buttons.
{
 const set=new Set(['playing']),style={setProperty(){},removeProperty(){}};
 const classList=(...names)=>{const values=new Set(names);return {contains:n=>values.has(n),add:(...ns)=>ns.forEach(n=>values.add(n)),remove:n=>values.delete(n)}};
 const element=(tag,textContent='',className='')=>({tag,textContent,classList:classList(...className.split(' ')),children:[],append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},getBoundingClientRect:()=>({height:150})});
 const labels=['View property · $80,000','Buy outright','Buy with loan','Buy jointly','Decline'];
 let clicked='';
 const real=labels.map((label,i)=>Object.assign(element('button',label,i===0?'purchase-wide':''),{gameAction(){},isConnected:true,disabled:i===2,inert:false,click(){clicked=label}}));
 const center={querySelectorAll:()=>real,querySelector:()=>null};
 const dock=element('section'),boardNode={querySelector:()=>center},body={style,classList:{contains:n=>set.has(n),add:n=>set.add(n),remove:n=>set.delete(n)}};
 let compact=true;
 const {syncTurnDock,rotate}=Function('$','document','window','el','plain','current','propertyName','board',
  'let s={phase:"purchase",pending:0},net=null,busy=false;'+source.slice(source.indexOf('const compactTurnQuery='),source.indexOf('window.matchMedia?.(compactTurnQuery)'))+';return {syncTurnDock,rotate(value){net=value}}'
 )(id=>id==='turnDock'?dock:boardNode,{body},{matchMedia:()=>({matches:compact})},element,(label,fn)=>Object.assign(element('button',label),{click:fn}),()=>({cpu:false}),a=>a.name,[{name:'Test property'}]);
 syncTurnDock();assert.equal(dock.hidden,false);assert(set.has('turn-dock-open'));
 assert.match(dock.children[0].children[0].textContent,/Test property/);
 let proxies=dock.children[1].children;assert.deepEqual(proxies.map(p=>p.textContent),labels);assert(proxies.every(p=>!p.gameAction));
 proxies[2].click();assert.equal(clicked,'');assert.equal(proxies[2].disabled,true);
 proxies[4].click();assert.equal(clicked,'Decline');
 compact=false;syncTurnDock();assert(dock.hidden);assert(!set.has('turn-dock-open'));
 compact=true;syncTurnDock();assert.equal(dock.children[1].children.length,5);
 rotate({mine:false});syncTurnDock();assert(dock.hidden);
 rotate({mine:true,allowed:()=>false});syncTurnDock();assert(dock.children[1].children.every(p=>p.disabled));
 assert.match(css,/#turnDock:not\(\[hidden\]\).*position:fixed/);
 assert.match(css,/orientation:landscape\) and \(max-height:520px\)/);
 assert.match(css,/#turnDock \.turn-dock-buttons button\{[^}]*min-height:44px/);
}

// Portrait uses a viewport-bounded board slot with reserved dashboard controls.
const tabletCSS=css.slice(css.indexOf('/* Quick navigation:'))
assert.match(tabletCSS,/body\.playing main\{display:flex;height:100dvh;overflow:hidden/)
assert.match(tabletCSS,/body\.playing #game \.layout,body\.playing\.communication-open #game \.layout\{[^}]*flex:1 1 0;height:auto;min-height:0/)
assert.match(tabletCSS,/#game #activityPanel\{[^}]*flex:0 0 120px/)
assert.match(tabletCSS,/#game #activityPanel #liveActivity\{[^}]*overflow:auto/)
assert.match(tabletCSS,/#game #stats,#game #shortcuts\{order:3;flex:0 0 66px/)
assert.match(tabletCSS,/#game #quickNavigation\{order:4;flex:none/)
assert.match(css,/@media \(orientation:portrait\) and \(max-width:700px\)/)
assert.match(css,/\.netline\{justify-content:flex-start;align-items:center;gap:6px/)
assert.match(source,/new ResizeObserver\(fitBoard\)\.observe\(\$\('game'\)\.querySelector\('\.layout'\)\)/)
console.log('Portrait viewport budget, scrollable activity and compact/desktop layout queries verified.')
