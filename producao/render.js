const { chromium } = require('playwright');
const { spawn } = require('child_process'); const fs = require('fs');
(async () => {
  const [mode, a, b, out] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => console.log('PAGE', m.text())); page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('http://127.0.0.1:8765/index.html');
  const total = await page.evaluate(() => window.ready);
  if (mode === 'test') { for (const t of a.split(',').map(Number)) { const d = await page.evaluate(t => window.frame(t), t);
      fs.writeFileSync(`${b}/test_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } console.log('total', total); }
  else { const f0 = +a, f1 = Math.min(+b, Math.ceil(total * 30));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out]);
    const t0 = Date.now();
    for (let f = f0; f < f1; f++) { const d = await page.evaluate(t => window.frame(t), f / 30);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(f, ((Date.now() - t0) / (f - f0 + 1)).toFixed(0) + 'ms/f'); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await browser.close();
})();
