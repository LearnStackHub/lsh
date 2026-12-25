import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const destDir = path.join(root, 'public', 'app');
const dest = path.join(destDir, 'tools.jar');
const url =
  'https://raw.githubusercontent.com/leaningtech/javafiddle/master/static/tools.jar';

const MIN_BYTES = 16_000_000;

if (fs.existsSync(dest)) {
  const size = fs.statSync(dest).size;
  if (size >= MIN_BYTES) {
    console.log(`CheerpJ tools.jar present (${(size / 1_048_576).toFixed(1)} MB)`);
    process.exit(0);
  }
  fs.unlinkSync(dest);
}

fs.mkdirSync(destDir, { recursive: true });
console.log('Downloading CheerpJ tools.jar for in-browser javac…');

const response = await fetch(url);
if (!response.ok) {
  console.error(`Failed to download tools.jar: HTTP ${response.status}`);
  process.exit(1);
}

const buffer = Buffer.from(await response.arrayBuffer());
if (buffer.length < MIN_BYTES) {
  console.error(`tools.jar too small (${buffer.length} bytes) — aborting`);
  process.exit(1);
}

fs.writeFileSync(dest, buffer);
console.log(`Saved ${dest} (${(buffer.length / 1_048_576).toFixed(1)} MB)`);