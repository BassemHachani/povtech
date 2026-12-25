// Videos kept outside the repository: an episode with "video_source" (a public MP4 link) and "video" (its path
// on the site, assets/uploads/<name>.mp4) gets its file here, before the site is built (first step of npm run build).
// If the link no longer answers, the copy already online on povtech.org is used. If both fail, the episode is
// left out of this build (GitHub only), so one missing video never stops the publication.
// To make a video permanent, put the MP4 in src/assets/uploads/ under the same name: it is then used as it is.
import fs from 'node:fs';
import path from 'node:path';

const LIVE = (process.env.SITE_URL || 'https://povtech.org').replace(/\/$/, '');
const dir = 'content/episodes';
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) {
  const file = path.join(dir, f), e = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!e.video_source || !e.video || e.status !== 'published') continue;
  const rel = e.video.replace(/^\//, ''), dest = path.join('src', rel);
  if (fs.existsSync(dest)) continue;
  let done = false;
  for (const url of [e.video_source, `${LIVE}/${rel}`]) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90000), headers: { 'user-agent': 'Mozilla/5.0 (POV Tech site build)' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 100000 || buf.toString('latin1', 4, 8) !== 'ftyp') throw new Error('not an MP4 file');
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      console.log(`Video fetched: ${rel} (${(buf.length / 1e6).toFixed(1)} MB)`);
      done = true; break;
    } catch (err) { console.warn(`Video not fetched (${err.message}): ${url.slice(0, 90)}`); }
  }
  if (!done && process.env.CI) { e.status = 'draft'; fs.writeFileSync(file, JSON.stringify(e, null, 2)); console.warn(`Episode left out of this build: ${f}`); }
}
