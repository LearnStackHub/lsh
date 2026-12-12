import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const dir = path.dirname(fileURLToPath(import.meta.url));
const logoB64 = fs.readFileSync(path.join(dir, 'LSH.png')).toString('base64');
const dataUri = `data:image/png;base64,${logoB64}`;

let svg = fs.readFileSync(path.join(dir, 'learnstackhub-premium-linkedin.svg'), 'utf8');
svg = svg.replace(/xlink:href="LSH.png"/g, `xlink:href="${dataUri}"`);
svg = svg.replace(/href="LSH.png"/g, `href="${dataUri}"`);

const outSvg = path.join(dir, 'learnstackhub-premium-linkedin-embedded.svg');
const outPng = path.join(dir, 'learnstackhub-premium-linkedin.png');

fs.writeFileSync(outSvg, svg);
await sharp(outSvg).png().toFile(outPng);
console.log('Wrote', outPng);