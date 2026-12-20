// Downloads the Freepik photos used by the covers (entries "f:<slug>" in scripts/covers.mjs) that are not
// stored yet in content/cover-photos/, resized to 1800 px wide. Run by the "Photos des couvertures" workflow,
// which commits the new files; can also be run by hand: npm run cover-photos.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIR = 'content/cover-photos';
fs.mkdirSync(DIR, { recursive: true });
const slugs = [...new Set([...fs.readFileSync('scripts/covers.mjs', 'utf8').matchAll(/'f:([\w-]+)'/g)].map(m => m[1]))];
let added = 0, failed = 0;
for (const slug of slugs) {
  const file = path.join(DIR, slug + '.jpg');
  if (fs.existsSync(file)) continue;
  try {
    const res = await fetch(`https://img.magnific.com/free-photo/${slug}.jpg?w=1800`, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (POV Tech site build)' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const img = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 1800, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    fs.writeFileSync(file, img); added++;
  } catch (e) { failed++; console.warn(`Not downloaded (${e.message}): ${slug}`); }
}
console.log(`Cover photos: ${slugs.length} used, ${added} added, ${failed} failed, ${fs.readdirSync(DIR).length} stored.`);
