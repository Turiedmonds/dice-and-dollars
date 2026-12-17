import { mkdir, rm, copyFile, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const target = resolve(root, 'hosting-public');
const files = ['index.html', 'online.js', 'firebase-online.js', 'sw.js', 'icon.svg', 'manifest.webmanifest'];

const index = await readFile(resolve(root, 'index.html'), 'utf8');
const adapter = await readFile(resolve(root, 'firebase-online.js'), 'utf8');
const online = await readFile(resolve(root, 'online.js'), 'utf8');
if (!index.includes('v0.66.0-econ.1') || !index.includes('online.js?v=066e1') ||
    !adapter.includes('build = "066e1"') || !online.includes('firebase-online.js?v=066e1')) {
  throw new Error('Version mismatch: refusing to deploy mixed or stale game files');
}
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
for (const file of files) {
  await copyFile(resolve(root, file), join(target, file));
}
console.log('Hosting bundle prepared from the latest GitHub checkout:', files.join(', '));

 // Generate dependency-free PNG icons for iOS and Android from the game mark.
import { deflateSync } from 'node:zlib';
function pngIcon(n){
 const raw=Buffer.alloc(n*(n*3+1));
 const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
 const inside=(x,y,w,h,r)=>{const dx=Math.max(r-x,0,x-(w-r)),dy=Math.max(r-y,0,y-(h-r));return x>=0&&y>=0&&x<=w&&y<=h&&dx*dx+dy*dy<=r*r};
 const local=(x,y,tx,ty,c,angle)=>{const a=angle*Math.PI/180,X=x-tx-c,Y=y-ty-c;return [X*Math.cos(a)+Y*Math.sin(a)+c,-X*Math.sin(a)+Y*Math.cos(a)+c]};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let x=(i+.5)*145/n,y=(j+.5)*145/n-18,col='214633';
 let [u,v]=local(x,y,12,12,42,-12);
 if(inside(u-5,v-8,76,76,15))col='778575';
 if(inside(u,v,76,76,15)){col='fff9e5';for(const [cx,cy] of [[18,18],[58,18],[38,38],[18,58],[58,58]])if((u-cx)**2+(v-cy)**2<=36)col='244b38'}
 [u,v]=local(x,y,65,25,32,12);
 if(inside(u-3,v-6,64,64,13))col='133d2b';
 if(inside(u,v,64,64,13)){col='397b55';const X=u-32,Y=v-32;const upper=Math.abs(Math.hypot(X,Y+9)-11)<4&&!(X>5&&Y>-9);const lower=Math.abs(Math.hypot(X,Y-9)-11)<4&&!(X<-5&&Y<9);if(upper||lower||Math.abs(X)<2.5&&Math.abs(Y)<25)col='f7e8b1'}
 const k=j*(n*3+1)+1+i*3;raw.set(rgb(col),k);
 }
 function chunk(type,data){const t=Buffer.from(type),b=Buffer.concat([t,data]);let c=0xffffffff;for(const v of b){c^=v;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}const out=Buffer.alloc(12+data.length);out.writeUInt32BE(data.length);b.copy(out,4);out.writeUInt32BE((c^0xffffffff)>>>0,8+data.length);return out}
 const h=Buffer.alloc(13);h.writeUInt32BE(n);h.writeUInt32BE(n,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
for(const [name,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]])await writeFile(join(target,name),pngIcon(size));
