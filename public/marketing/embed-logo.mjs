import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const dir = path.dirname(fileURLToPath(import.meta.url));
const logoB64 = fs.readFileSync(path.join(dir, 'LSH.png')).toString('base64');
const dataUri = `data:image/png;base64,${logoB64}`;

const variants = [
  {
    in: 'learnstackhub-premium-linkedin.svg',
    embedded: 'learnstackhub-premium-linkedin-embedded.svg',
    png: 'learnstackhub-premium-linkedin.png',
  },
  {
    in: 'learnstackhub-premium-linkedin-16x9.svg',
    embedded: 'learnstackhub-premium-linkedin-16x9-embedded.svg',
    png: 'learnstackhub-premium-linkedin-16x9.png',
  },
];

function embedLogo(svgPath) {
  let svg = fs.readFileSync(svgPath, 'utf8');
  svg = svg.replace(/xlink:href="LSH\.png"/g, `xlink:href="${dataUri}"`);
  svg = svg.replace(/\bhref="LSH\.png"/g, `href="${dataUri}"`);
  return svg;
}

for (const { in: input, embedded, png } of variants) {
  const inPath = path.join(dir, input);
  if (!fs.existsSync(inPath)) {
    console.warn('Skip missing', input);
    continue;
  }
  const embeddedPath = path.join(dir, embedded);
  fs.writeFileSync(embeddedPath, embedLogo(inPath));
  const outPng = path.join(dir, png);
  execSync(`npx --yes sharp-cli -i "${embeddedPath}" -o "${outPng}"`, {
    stdio: 'inherit',
    cwd: dir,
  });
  console.log('Wrote', png);
}