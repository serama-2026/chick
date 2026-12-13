// End-to-end checks for the static site, run by the GitHub Actions workflow.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.getByLabel('낮으로 바꾸기', { exact: true }).click();
    assert.equal(await page.locator('#nav-collection-count').textContent(), '1/8');
    await page.screenshot({ path: 'test-results/desktop.png', fullPage: true });
    for (const width of [360, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 852 });
      for (const tab of ['room', 'album', 'guide', 'collection']) {
        await page.locator(`#tab-${tab}`).click();
        const widths = await page.evaluate(() => [window.innerWidth, document.documentElement.scrollWidth]);
        assert.ok(widths[1] <= widths[0] + 1, `${tab} overflows at ${width}: ${widths}`);
      }
      if (width === 393) {
        await page.locator('#tab-room').click();
        await page.screenshot({ path: 'test-results/mobile.png', fullPage: true });
      }
    }
    await page.locator('#tab-room').click();
    for (const [action, count] of Object.entries({ pet: 3, feed: 3, loaf: 3, sleep: 1, stretch: 1, fart: 5 })) {
      for (let i = 0; i < count; i++) {
        await page.waitForTimeout(250);
        await page.locator(`[data-action="${action}"]`).click();
      }
    }
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowLeft']) { await page.waitForTimeout(250); await page.locator('#room-canvas').press(key); }
    assert.equal(await page.locator('#nav-collection-count').textContent(), '8/8');
    assert.equal(await page.locator('#interaction-count').textContent(), '19');
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#nav-collection-count').textContent(), '8/8');
    assert.equal(await page.locator('#interaction-count').textContent(), '19');
    await page.getByLabel('밤으로 바꾸기', { exact: true }).click();
    assert.equal(await page.locator('#night-mode').getAttribute('aria-pressed'), 'true');
    await page.screenshot({ path: 'test-results/night.png', fullPage: true });
    await page.getByLabel('소리 켜기', { exact: true }).click();
    assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'), 'true');
    await page.getByLabel('소리 끄기', { exact: true }).click();
    const headline = await page.locator('#news-title').textContent();
    await page.locator('#news-next').click();
    assert.notEqual(await page.locator('#news-title').textContent(), headline);
    await page.locator('#tab-album').click();
    await page.locator('.album-item').first().click();
    assert.equal(await page.locator('#photo-dialog').isVisible(), true);
    await page.locator('#photo-next').click();
    assert.equal(await page.locator('#photo-index').textContent(), '2 / 4');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#photo-dialog').isVisible(), false);
    await page.locator('#tab-guide').click();
    await page.locator('#talk-input').fill('세라야 간식 먹자');
    await page.locator('#talk-form button').click();
    assert.match(await page.locator('#talk-reply').textContent(), /부리/);
    await page.locator('#talk-input').fill('<img src=x onerror="window.seraXss=true">');
    await page.locator('#talk-form button').click();
    assert.equal(await page.evaluate(() => window.seraXss), undefined);
    await page.locator('#tab-guide').press('ArrowRight');
    assert.equal(await page.locator('#tab-collection').getAttribute('aria-selected'), 'true');
    await page.locator('#panel-collection [data-open-tab="room"]').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-room');
    await page.evaluate(() => localStorage.setItem('sera.little-room.v1', '{broken json'));
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#nav-collection-count').textContent(), '1/8');
    assert.deepEqual(errors, []);
    console.log('PASS: 4 screen widths × 4 panels, all actions, 8 collections, saved progress, lighting, sound, gallery, keyboard, input safety, corrupt-storage recovery.');
    fs.writeFileSync('test-results/result.txt', 'All checks passed.\n');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
