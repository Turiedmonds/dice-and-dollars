import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const source=html.split('<script type="module">')[1]
const {board,tileCell,spaceAhead,sideRegion}=Function(
 source.slice(source.indexOf('const board='),source.indexOf('const initial='))+
 'return {board,tileCell,spaceAhead,sideRegion}')()
for(const regionalRoute of [false,true]){
 const s={regionalRoute}
 const corners=[[16,16],[16,1],[1,1],[1,16]]
 for(const [j,id] of [0,15,30,45].entries())assert.deepEqual(tileCell(s,id),corners[j])
 const visited=new Set()
 for(let i=0;i<60;i++){
  const id=spaceAhead(s,0,i)
  const [row,col]=tileCell(s,id)
  visited.add(row+','+col)
  const [y,x]=tileCell(s,spaceAhead(s,id,1))
  assert.equal(Math.abs(y-row)+Math.abs(x-col),1)
  assert.equal(spaceAhead(s,spaceAhead(s,id,1),-1),id)
  if(id%15){
   const side=row===1?0:col===16?1:row===16?2:3
   assert.equal(sideRegion(s,side),board[id].region)
   if(regionalRoute)assert.equal(side,board[id].region)
  }
 }
 assert.equal(visited.size,60)
 assert.equal(spaceAhead(s,0,60),0)
}
