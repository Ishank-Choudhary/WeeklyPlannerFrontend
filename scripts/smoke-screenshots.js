const http = require('http-server');
const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const server = http.createServer({ root: path.join(__dirname, '..', 'dist') });
  server.listen(0);
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}`;
  console.log('Serving', url);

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
  server.close();
})();
