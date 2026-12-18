// uso: node render.js <cena> <dur> <out.mp4> [dados.json] [audio]
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const [scene, dur, out, data, audio] = process.argv.slice(2);
const FPS = 30, root = __dirname;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  pg.on('console', m => console.log('[page]', m.text()));
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto(`http://localhost:${port}/page.html?s=${scene}`);
  await pg.waitForFunction('window.ready', null, { timeout: 60000 });
  if (data) await pg.evaluate(d => setData(d), JSON.parse(fs.readFileSync(data, 'utf8')));
  if (dur.startsWith('@')) {
    for (const t of dur.slice(1).split(',')) {
      await pg.evaluate(t => renderAt(t), parseFloat(t));
      await pg.screenshot({ path: `${out}_${t}.png` });
    }
    await b.close(); srv.close(); return console.log('stills ok');
  }
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-'];
  if (audio) args.push('-i', audio, '-af', 'loudnorm=I=-14:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-shortest');
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(parseFloat(dur) * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await pg.evaluate(t => renderAt(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log(`frame ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await b.close(); srv.close(); console.log('ok', out);
});
