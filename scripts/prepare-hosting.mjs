import { mkdir, rm, copyFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const target = resolve(root, 'hosting-public');
// These PNGs are exports of icon.svg. Copy them unchanged on every platform.
const icons = {'apple-touch-icon.png':180,'icon-192.png':192,'icon-512.png':512};
const files = ['card-scenes.webp','card-life-scenes.webp','card-opportunity-scenes.webp','board-economy.webp', 'board-deco.svg', 'board-wordmark.svg', 'index.html', 'cpu-player.mjs', 'online.js', 'firebase-online.js', 'sw.js', 'icon.svg', 'manifest.webmanifest', ...Object.keys(icons)];

const index = await readFile(resolve(root, 'index.html'), 'utf8');
const adapter = await readFile(resolve(root, 'firebase-online.js'), 'utf8');
const online = await readFile(resolve(root, 'online.js'), 'utf8');
// The menu label is cosmetic. Check the actual save and multiplayer identifiers.
// Fail before deployment if the inline game script cannot parse.
for (const match of index.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
  try { new Function(match[1]); } catch (error) { throw new Error('Game script syntax error: '+error.message); }
}
const protocol = '066f9';
const clientRevision = '066f9-live5';
function verify(file, ok) {
  if (!ok) throw new Error(`Version mismatch in ${file}: expected protocol ${protocol}, client revision ${clientRevision}. Run git pull before deploying.`);
}
function importsMatch(source, moduleName) {
  const imports = [...source.matchAll(/import\(\s*['"]\.\/([^'"]+)['"]\s*\)/g)]
    .map(match => match[1]).filter(path => path.split('?')[0] === moduleName);
  return imports.length > 0 && imports.every(path => path === `${moduleName}?v=${clientRevision}`);
}
verify('index.html (save key)', index.includes(`key='dice-dollars-066e1'`));
verify('index.html (online client)', importsMatch(index, 'online.js'));
verify('online.js', importsMatch(online, 'firebase-online.js') && online.includes(`api.build === "${protocol}"`));
verify('firebase-online.js', adapter.includes(`export const build = "${protocol}"`));
for (const [name,source] of [['index.html',index],['online.js',online],['firebase-online.js',adapter]]) {
  if (/\b(?:alert|confirm|prompt|showPicker)\s*\(/.test(source)) throw new Error('Native browser popup in '+name);
}
for (const [file, size] of Object.entries(icons)) {
  const data = await readFile(resolve(root, file));
  if (data.length < 24 || data.readUInt32BE(0) !== 0x89504e47 ||
      data.readUInt32BE(16) !== size || data.readUInt32BE(20) !== size) {
    throw new Error(`Invalid icon: ${file} must be a ${size} by ${size} PNG`);
  }
}
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
for (const file of files) {
  await copyFile(resolve(root, file), join(target, file));
}
console.log('Hosting bundle prepared from the latest GitHub checkout:', files.join(', '));
