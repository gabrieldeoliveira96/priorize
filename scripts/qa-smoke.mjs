import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const required = [
  'dist/index.html',
  'dist/manifest.webmanifest',
  'dist/sw.js',
  'dist/icon.svg',
  'api/health.js',
  'api/prioritize.js'
];

for (const file of required) {
  const path = resolve(root, file);
  const stat = statSync(path);
  if (!stat.isFile() || stat.size === 0) throw new Error(`Arquivo ausente ou vazio: ${file}`);
}

const html = readFileSync(resolve(root, 'dist/index.html'), 'utf8');
if (!html.includes('type="module"')) throw new Error('Bundle Vite nao foi referenciado no HTML.');

const manifest = JSON.parse(readFileSync(resolve(root, 'dist/manifest.webmanifest'), 'utf8'));
for (const field of ['name', 'short_name', 'start_url', 'display', 'icons']) {
  if (!manifest[field]) throw new Error(`Manifest sem campo ${field}`);
}
if (manifest.display !== 'standalone') throw new Error('PWA precisa abrir como standalone.');

console.log('QA smoke ok: build, PWA manifest, service worker e API files conferidos.');
