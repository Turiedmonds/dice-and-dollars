import { mkdir, rm, copyFile, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const target = resolve(root, 'hosting-public');
const files = ['index.html', 'online.js', 'firebase-online.js', 'sw.js', 'icon.svg', 'manifest.webmanifest'];

const index = await readFile(resolve(root, 'index.html'), 'utf8');
const adapter = await readFile(resolve(root, 'firebase-online.js'), 'utf8');
const online = await readFile(resolve(root, 'online.js'), 'utf8');
// The menu label is cosmetic. Check the actual save and multiplayer identifiers.
const protocol = '066e1';
function verify(file, ok) {
  if (!ok) throw new Error(`Version mismatch in ${file}: expected protocol ${protocol}. Run git pull before deploying.`);
}
function importsMatch(source, moduleName) {
  const imports = [...source.matchAll(/import\(\s*['"]\.\/([^'"]+)['"]\s*\)/g)]
    .map(match => match[1]).filter(path => path.split('?')[0] === moduleName);
  return imports.length > 0 && imports.every(path => path === `${moduleName}?v=${protocol}`);
}
verify('index.html (save key)', index.includes(`key='dice-dollars-${protocol}'`));
verify('index.html (online client)', importsMatch(index, 'online.js'));
verify('online.js', importsMatch(online, 'firebase-online.js') && online.includes(`api.build === "${protocol}"`));
verify('firebase-online.js', adapter.includes(`export const build = "${protocol}"`));
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
for (const file of files) {
  await copyFile(resolve(root, file), join(target, file));
}
console.log('Hosting bundle prepared from the latest GitHub checkout:', files.join(', '));

 // Generate matching red/silver icons for Apple and Android from icon.svg.
 // The rendered SVG is the source of truth; sharp is optional, so use a pure-JS
 // PNG rasterizer for this small set of geometric shapes if sharp is unavailable.
 import { deflateSync } from 'node:zlib';
 function pngIcon(n){
  const raw=Buffer.alloc(n*(n*3+1));
  const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const inside=(x,y,x0,y0,w,h,r)=>{let dx=Math.max(x0+r-x,0,x-(x0+w-r)),dy=Math.max(y0+r-y,0,y-(y0+h-r));return x>=x0&&x<=x0+w&&y>=y0&&y<=y0+h&&dx*dx+dy*dy<=r*r};
  function pixel(x,y){
   let col='#a7092b';
   if(y>370+(x-250)*.06)col='#8e0826';
   if(x>160&&x<468&&y>75&&y<357){let roof=y>=176-Math.max(0,151-Math.abs(x-315))*105/151;if(roof)col='#d9dade';if(roof&&x>172&&x<452&&y>189)col='#be1232';}
   if(x>296&&x<353&&y>157&&y<214)col='#f8f1eb';
   if((x>322&&x<328&&y>157&&y<214)||(y>182&&y<188&&x>296&&x<353))col='#ad1530';
   const a=-12*Math.PI/180,X=x-49-116,Y=y-153-116,u=X*Math.cos(a)+Y*Math.sin(a)+116,v=-X*Math.sin(a)+Y*Math.cos(a)+116;
   if(inside(u,v,14,18,215,215,45))col='#8b8790';
   if(inside(u,v,0,0,215,215,45)){
    col=y<250?'#f9f8f7':'#d4d2d6';
    for(const [px,py] of [[49,49],[166,49],[108,107],[49,164],[166,164]])if((u-px)**2+(v-py)**2<324)col='#ac0c2a';
   }
   const d=Math.hypot(x-380,y-355);if(d<95)col=d>83?'#fff4e2':'#7e0926';
   if(d<83){const X=x-380,Y=y-355; if(Math.abs(X)<8&&Math.abs(Y)<55||Math.abs(Math.hypot(X,Y+22)-34)<9&&Y<23||Math.abs(Math.hypot(X,Y-23)-34)<9&&Y>-27)col='#f2f0f0'}
   return col;
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*(n*3+1)+1+x*3;raw.set(rgb(pixel((x+.5)*512/n,(y+.5)*512/n)),k)}
  function chunk(type,data){const t=Buffer.from(type),b=Buffer.concat([t,data]);let c=0xffffffff;for(const v of b){c^=v;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}const out=Buffer.alloc(12+data.length);out.writeUInt32BE(data.length);b.copy(out,4);out.writeUInt32BE((c^0xffffffff)>>>0,8+data.length);return out}
  const h=Buffer.alloc(13);h.writeUInt32BE(n);h.writeUInt32BE(n,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
 }
 for(const [name,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]])await writeFile(join(target,name),pngIcon(size));
