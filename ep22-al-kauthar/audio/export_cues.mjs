// Writes the animation cue times of src/main.js to audio/cues.json, so sound and picture share one clock.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), T = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await b.newPage(); await pg.goto(`http://localhost:${srv.address().port}/ep22-al-kauthar/src/index.html?render=1`); await pg.waitForFunction(() => window.CUE);
fs.writeFileSync(path.join(root, 'ep22-al-kauthar/audio/cues.json'), JSON.stringify(await pg.evaluate(() => window.CUE))); await b.close(); srv.close();
