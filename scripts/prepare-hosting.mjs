import { mkdir, rm, copyFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const target = resolve(root, 'hosting-public');
const files = ['index.html', 'online.js', 'firebase-online.js', 'sw.js', 'icon.svg', 'manifest.webmanifest'];

const index = await readFile(resolve(root, 'index.html'), 'utf8');
const adapter = await readFile(resolve(root, 'firebase-online.js'), 'utf8');
const online = await readFile(resolve(root, 'online.js'), 'utf8');
if (!index.includes('v0.65.0-rc.2') || !index.includes('online.js?v=064b6') ||
    !adapter.includes('build = "064b6"') || !online.includes('firebase-online.js?v=064b6')) {
  throw new Error('Version mismatch: refusing to deploy mixed or stale game files');
}
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
for (const file of files) {
  await copyFile(resolve(root, file), join(target, file));
}
console.log('Hosting bundle prepared from the latest GitHub checkout:', files.join(', '));
