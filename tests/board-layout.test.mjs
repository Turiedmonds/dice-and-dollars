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
for(const regionalRoute of [false,true,'compass']){
 const s={regionalRoute}
 const order=regionalRoute==='compass'?[3,2,0,1]:regionalRoute?[2,3,0,1]:[0,1,2,3]
 for(let i=0;i<60;i++){
  const id=spaceAhead(s,0,i)
  assert.equal(id,i%15?order[Math.floor(i/15)]*15+i%15:i)
  assert.equal(spaceAhead(s,spaceAhead(s,id,1),-1),id)
  {
   const [row,col]=tileCell(id,s),[y,x]=tileCell(spaceAhead(s,id,1),s)
   assert.equal(Math.abs(y-row)+Math.abs(x-col),1)
  }
 }
 for(let i=0;i<60;i++)for(let roll=2;roll<=12;roll++){let id=spaceAhead(s,0,i),walk=id;for(let j=0;j<roll;j++)walk=spaceAhead(s,walk,1);assert.equal(spaceAhead(s,id,roll),walk)}
 assert.equal(spaceAhead(s,0,60),0)
}
