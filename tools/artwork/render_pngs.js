'use strict';

/**
 * Rasterise the artwork SVGs in tools/artwork into the PNG sizes Homey needs.
 *
 * Needs `sharp` (not a dependency of the app, so keep it local):
 *   npm i --no-save sharp
 * Run:
 *   node tools/artwork/render_pngs.js
 */

const fs = require('fs');
const path = require('path');

let sharp;
try {
  sharp = require('sharp');
} catch (err) {
  console.error('sharp mangler: kør "npm i --no-save sharp" først');
  process.exit(1);
}

const art = __dirname;
const root = path.join(__dirname, '..', '..');

const JOBS = [
  {
    svg: 'app-image.svg',
    out: [
      ['assets/images/xlarge.png', 1000, 700],
      ['assets/images/large.png', 500, 350],
      ['assets/images/small.png', 250, 175],
    ],
  },
  {
    svg: 'driver-image.svg',
    out: [
      ['drivers/fjernvarme/assets/images/xlarge.png', 1000, 1000],
      ['drivers/fjernvarme/assets/images/large.png', 500, 500],
      ['drivers/fjernvarme/assets/images/small.png', 75, 75],
    ],
  },
];

for (const id of ['history', 'temperature', 'now']) {
  for (const mode of ['light', 'dark']) {
    JOBS.push({
      svg: `widget-${id}-${mode}.svg`,
      out: [[`widgets/${id}/preview-${mode}.png`, 1024, 1024]],
    });
  }
}

async function main() {
  for (const job of JOBS) {
    const source = path.join(art, job.svg);
    const buffer = fs.readFileSync(source);
    for (const [rel, width, height] of job.out) {
      const target = path.join(root, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      const info = await sharp(buffer, { density: 384 })
        .resize(width, height, { fit: 'fill' })
        .png({ compressionLevel: 9 })
        .toFile(target);
      console.log(rel, `${info.width}x${info.height}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
