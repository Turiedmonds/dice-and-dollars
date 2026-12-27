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

// Tablet portrait has a fixed, viewport-derived board slot independent of
// turn/portfolio/activity height. Phone portrait and wide desktop stay separate.
const tabletCSS=css.slice(css.indexOf('@media (orientation:portrait) and (min-width:701px)'))
assert(tabletCSS.startsWith('@media (orientation:portrait) and (min-width:701px)'))
assert.match(tabletCSS,/body\.playing #game \.layout\{[^}]*flex:0 0 auto;height:min\(calc\(100vw - 20px\),max\(300px,calc\(100dvh - 280px\)\)\)/)
assert.match(tabletCSS,/#game #activityPanel\{[^}]*flex:0 0 164px/)
assert.match(tabletCSS,/#game #activityPanel #liveActivity\{[^}]*overflow:auto/)
assert.match(tabletCSS,/#game #stats\{order:3/)
assert.match(tabletCSS,/#game #gamebar\{order:4/)
assert.match(tabletCSS,/body\.playing main\{[^}]*overflow-y:auto/)
assert.match(css,/@media \(orientation:portrait\) and \(max-width:700px\)/)
assert.match(css,/\.netline\{justify-content:flex-start;align-items:center;gap:6px/)
assert.match(source,/new ResizeObserver\(fitBoard\)\.observe\(\$\('game'\)\.querySelector\('\.layout'\)\)/)
console.log('Tablet portrait stable board slot, scrollable activity and unchanged phone/desktop layout queries verified.')
