const http = require('http-server');
const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const { spawn } = require('child_process');
  const port = 5179;
  const url = `http://127.0.0.1:${port}`;
  console.log('Starting http-server on', url);
  const serverProc = spawn('npx', ['http-server', path.join(__dirname, '..', 'dist'), '-p', String(port), '--silent'], { stdio: 'ignore' });

  const browser = await puppeteer.launch({ args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const page = await browser.newPage();

  const sizes = [
    { w: 1440, h: 900, name: '1440x900' },
    { w: 1366, h: 768, name: '1366x768' },
    { w: 1536, h: 864, name: '1536x864' }
  ];

  for (const s of sizes) {
    await page.setViewport({ width: s.w, height: s.h });
    await page.goto(url + '/');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `./screenshots/dashboard-${s.name}.png`, fullPage: true });
    console.log('Captured', s.name);
  }

  await browser.close();
  serverProc.kill('SIGTERM');
})();
