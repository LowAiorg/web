import { copyFile, cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist');

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run `astro build` first.');
  process.exit(1);
}

const entries = await readdir(dist);
let copied = 0;

for (const entry of entries) {
  // The supporters files are owned by the GitHub Action and live at the repo root.
  if (entry === 'supporters.json' || entry === 'stats.json') continue;

  const from = join(dist, entry);
  const to = join(root, entry);
  const info = await stat(from);

  if (info.isDirectory()) {
    if (entry === '_astro') await rm(to, { recursive: true, force: true });
    await cp(from, to, { recursive: true });
  } else {
    await copyFile(from, to);
  }
  copied += 1;
}

// Keep the GitHub Pages config files at the root even if Astro skipped them.
for (const file of ['CNAME', 'favicon.svg']) {
  const from = join(dist, file);
  if (existsSync(from)) await copyFile(from, join(root, file));
}

console.log(`Published ${copied} build artifacts from dist/ to the repository root.`);
