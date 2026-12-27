// Usage:
//   node render.mjs stills 1.2 7.5 ...        -> out/stills/t_<t>.jpg
//   node render.mjs video [workers]            -> out/part_*.mp4
//   RANGE=51,64 node render.mjs video [workers] -> only those seconds, as out/part_*.mp4
//   EP=ep2 node render.mjs ...                 -> renders ep2/src/index.html into ep2/out
//   Q='episod=23' EP=... node render.mjs ...   -> extra query for the page
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const FPS = 30;
const EP = process.env.EP ? process.env.EP.replace(/[^a-z0-9_-]/gi, '') + '/' : '';
const OUT = path.join(ROOT, EP, 'out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}
async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto(`http://localhost:${port}/${EP}src/index.html?render=1${process.env.Q ? '&' + process.env.Q : ''}`);
  await page.waitForFunction(() => window.ready && window.renderAt, null, { timeout: 120000 });
  await page.evaluate(() => window.ready);
  return page;
}
const launch = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function shot(page, t) {
  await page.evaluate(t => window.renderAt(t), t);
  return page.locator('#stage').screenshot({ type: 'jpeg', quality: 92 });
}

const [mode, ...rest] = process.argv.slice(2);
const srv = await serve();
const port = srv.address().port;
if (mode === 'stills') {
  const browser = await launch();
  const page = await openPage(browser, port);
  fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });
  for (const t of rest.map(Number)) {
    fs.writeFileSync(path.join(OUT, `stills/t_${t.toFixed(2)}.jpg`), await shot(page, t));
  }
  await browser.close();
} else if (mode === 'video') {
  const workers = Number(rest[0] || 4);
  const browser0 = await launch(); const p0 = await openPage(browser0, port);
  const dur = await p0.evaluate(() => window.DURATION); await browser0.close();
  const [r0, r1] = (process.env.RANGE || `0,${dur}`).split(',').map(x => Math.round(Number(x) * FPS));
  const N = r1 - r0;
  const per = Math.ceil(N / workers);
  const t0 = Date.now();
  await Promise.all([...Array(workers)].map(async (_, w) => {
    const a = r0 + w * per, b = Math.min(r1, a + per);
    const out = path.join(OUT, `part_${w}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const browser = await launch(); const page = await openPage(browser, port);
    for (let f = a; f < b; f++) {
      const buf = await shot(page, f / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (w === 0 && (f - a) % 60 === 0) console.log(`worker0 ${f - a}/${b - a}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  }));
  fs.writeFileSync(path.join(OUT, 'parts.txt'), [...Array(workers)].map((_, w) => `file 'part_${w}.mp4'`).join('\n'));
  console.log('frames', N, 'done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
}
srv.close();
