/**
 * Extension asset copier — runs after `tsc` has compiled the scripts into dist/.
 * Chrome needs a flat directory (manifest, html, css, icons next to the JS).
 */
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = dirname(fileURLToPath(import.meta.url));
const out = join(src, 'dist');

await mkdir(out, { recursive: true });
await cp(join(src, 'manifest.json'), join(out, 'manifest.json'));
await cp(join(src, 'popup.html'), join(out, 'popup.html'));
await cp(join(src, 'popup.css'), join(out, 'popup.css'));
await cp(join(src, 'icons'), join(out, 'icons'), { recursive: true });

// A tiny README so whoever loads this unpacked knows what they're looking at.
await writeFile(
  join(out, 'README-BUILD.txt'),
  'Built from extensions/ai-hub-extension via `npm run build:extension`.\n' +
  'Load unpacked in chrome://extensions by selecting THIS dist folder.\n',
);

console.log('[extension] assets copied to dist/');
