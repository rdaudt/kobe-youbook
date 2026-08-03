import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('public/icons');
mkdirSync(outDir, { recursive: true });

const BG = '#0f172a';
const FG = '#818cf8';

// Regular icon: rounded-square background, glyph fills most of the frame.
function regularSvg() {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="${BG}"/>
  <path d="M140,232 Q256,96 372,232" stroke="${FG}" stroke-width="26" fill="none" stroke-linecap="round"/>
  <circle cx="140" cy="248" r="38" fill="${FG}"/>
  <circle cx="372" cy="248" r="38" fill="${FG}"/>
  <rect x="122" y="308" width="268" height="132" rx="14" fill="${FG}"/>
  <rect x="249" y="308" width="14" height="132" fill="${BG}"/>
  <rect x="146" y="336" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
  <rect x="146" y="360" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
  <rect x="280" y="336" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
  <rect x="280" y="360" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
</svg>`;
}

// Maskable icon: full-bleed background, glyph scaled down + centered so it
// survives OS circle/squircle masks (safe zone ~= inner 80%).
function maskableSvg() {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${BG}"/>
  <g transform="translate(256,256) scale(0.72) translate(-256,-256)">
    <path d="M140,232 Q256,96 372,232" stroke="${FG}" stroke-width="26" fill="none" stroke-linecap="round"/>
    <circle cx="140" cy="248" r="38" fill="${FG}"/>
    <circle cx="372" cy="248" r="38" fill="${FG}"/>
    <rect x="122" y="308" width="268" height="132" rx="14" fill="${FG}"/>
    <rect x="249" y="308" width="14" height="132" fill="${BG}"/>
    <rect x="146" y="336" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
    <rect x="146" y="360" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
    <rect x="280" y="336" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
    <rect x="280" y="360" width="86" height="10" rx="5" fill="${BG}" opacity="0.6"/>
  </g>
</svg>`;
}

const jobs = [
  { svg: regularSvg(), size: 192, file: 'icon-192.png' },
  { svg: regularSvg(), size: 512, file: 'icon-512.png' },
  { svg: regularSvg(), size: 180, file: 'apple-touch-icon.png' },
  { svg: maskableSvg(), size: 512, file: 'icon-maskable-512.png' },
];

for (const job of jobs) {
  const svgBuffer = Buffer.from(job.svg);
  await sharp(svgBuffer).resize(job.size, job.size).png().toFile(path.join(outDir, job.file));
  console.log('wrote', job.file);
}

writeFileSync(path.join(outDir, 'source-regular.svg'), regularSvg().trim());
writeFileSync(path.join(outDir, 'source-maskable.svg'), maskableSvg().trim());
