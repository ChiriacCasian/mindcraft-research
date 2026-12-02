// prismarine-viewer assumes the world starts at y=0. Since 1.18 it starts at y=-64,
// so on superflat (ground ~y=-61) the bot views render only sky. patch-package can't
// diff the minified bundles (git ENOBUFS), so these replacements run on postinstall.
// Idempotent: each fix is skipped if already applied.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'node_modules', 'prismarine-viewer');
const FIXES = [
  // 1. camera only aimed at bot when pos.y > 0
  ['public/index.js', 'if(t.y>0&&s&&(', 'if(s&&('],
  ['lib/index.js', 'if (pos.y > 0 && firstPositionUpdate)', 'if (firstPositionUpdate)'],
  // 2. renderer only requests sections y=0..256
  ['public/index.js', 'for(let i=0;i<256;i+=16)', 'for(let i=-64;i<320;i+=16)'],
  ['viewer/lib/worldrenderer.js', 'for (let y = 0; y < 256; y += 16)', 'for (let y = -64; y < 320; y += 16)'],
  // 3. section lookup ignores the column's minY offset
  ['public/worker.js', 'i&&i.sections[Math.floor(a/16)]', 'i&&i.sections[Math.floor((a-(i.minY||0))/16)]'],
  ['public/worker.js', 'l&&l.sections[Math.floor(n/16)]', 'l&&l.sections[Math.floor((n-(l.minY||0))/16)]'],
  ['viewer/lib/worker.js', 'chunk.sections[Math.floor(y / 16)]', 'chunk.sections[Math.floor((y - (chunk.minY || 0)) / 16)]'],
  // 4. faces with a neighbour below y=0 are dropped
  ['public/worker.js', 'position.y<0)continue', 'position.y<-64)continue'],
  ['viewer/lib/models.js', 'neighbor.position.y < 0)', 'neighbor.position.y < -64)'],
];
if (!fs.existsSync(root)) process.exit(0);
for (const [rel, from, to] of FIXES) {
  const file = path.join(root, rel);
  const src = fs.readFileSync(file, 'utf8');
  if (src.includes(from)) {
    fs.writeFileSync(file, src.split(from).join(to));
    console.log(`patch-viewer-miny: fixed ${rel}`);
  } else if (!src.includes(to)) {
    console.warn(`patch-viewer-miny: pattern not found in ${rel} (viewer version changed?)`);
  }
}
