const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const port = 31874;
const url = 'http://127.0.0.1:' + port;
const alerts = [];
const webhook = require('node:http')
  .createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    alerts.push(JSON.parse(body));
    res.writeHead(204).end();
  })
  .listen(port + 1, '127.0.0.1');
const server = spawn(process.execPath, ['tests/room-clock.cjs'], {
  env: {
    ...process.env,
    DATABASE_URL: '',
    RENDER: '',
    DISCORD_WEBHOOK_URL: 'http://127.0.0.1:' + (port + 1),
    GAME_PUBLIC_URL: url,
    PORT: String(port),
    ADMIN_KEY: 'local-smoke',
  },
  stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
});
async function run() {
  const browser = await chromium.launch(
    process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'msedge' },
  );
  try {
    const errors = [];
    async function open(path = '', width = 1280) {
      const p = await browser.newPage({ viewport: { width, height: 850 } });
      p.setDefaultTimeout(4500);
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e);
      });
      await p.route('https://**/*', (route) => route.abort());
      await p.goto(url + path);
      return p;
    }
    const mobile = await open('', 390);
    await mobile.waitForSelector('#lock-overlay', { state: 'hidden' });
    await mobile.evaluate(() => {
      const interval = window.setInterval;
      window.setInterval = (fn, ms, ...args) => {
        if (ms === 1000)
          window.expire = () => {
            for (let i = 0; i < 1000; i++) fn();
          };
        return interval(fn, ms, ...args);
      };
    });
    await mobile.click('#unlock-all-btn');
    for (const level of [1, 20, 3]) {
      await mobile
        .locator('.level-card')
        .nth(level - 1)
        .click();
      await mobile.click('#start-game-btn');
      for (const [width, height] of [
        [390, 844],
        [844, 390],
        [320, 568],
        [568, 320],
      ]) {
        await mobile.setViewportSize({ width, height });
        await mobile.waitForTimeout(150);
        const dims = await mobile.evaluate(() => {
          const box = (selector) => document.querySelector(selector).getBoundingClientRect();
          const stage = box('#board-stage'),
            grid = box('#board-grid');
          return {
            size: box('.tile-btn').width,
            fits:
              grid.left >= stage.left &&
              grid.right <= stage.right &&
              grid.top >= stage.top &&
              grid.bottom <= stage.bottom &&
              stage.bottom <= innerHeight &&
              box('#pause-btn').right <= innerWidth,
          };
        });
        console.log(level, width, dims);
        assert.ok(dims.fits);
      }
      if (level === 1) {
        await mobile.click('#hint-btn');
        const n = await mobile.locator('.tile-btn').count();
        const points = await mobile.locator('.hint-glow').evaluateAll((nodes) =>
          nodes.map((el) => {
            const rect = el.getBoundingClientRect();
            return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
          }),
        );
        const cdp = await mobile.context().newCDPSession(mobile);
        const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
        await touch('touchStart', [points[0]]);
        await touch('touchMove', [points[1]]);
        await touch('touchEnd', []);
        await mobile.waitForFunction(
          (count) => document.querySelectorAll('.tile-btn').length === count - 2,
          n,
        );
      }
      await mobile.click('#focus-btn');
      await mobile.waitForSelector('#game-screen.focus');
      await mobile.click('#focus-btn');
      if (level === 1) {
        await mobile.click('#full-btn');
        await mobile.waitForFunction(() => !!document.fullscreenElement);
        await mobile.click('#full-btn');
        await mobile.waitForFunction(() => !document.fullscreenElement);
      }
      if (level !== 3) {
        await mobile.click('#pause-btn');
        await mobile.click('#quit-pause-btn');
      }
    }
    for (const target of [3, 1]) {
      await mobile.evaluate(() => window.expire());
      await mobile.click('#result-retry-btn');
      assert.equal(await mobile.innerText('#mobile-level'), 'Ải ' + target);
    }
    await mobile.close();
    const a = await open();
    await a.waitForSelector('.level-card');
    assert.equal(await a.locator('.level-card').count(), 20);
    assert.equal(await a.locator('.pokedex-card').count(), 100);
    await a.locator('.diff-card').first().click();
    await a.click('#start-game-btn');
    await a.waitForSelector('.tile-btn');
    async function match(p) {
      const count = await p.locator('.tile-btn').count();
      await p.click('#hint-btn');
      await p.waitForSelector('.hint-glow');
      const cells = await p.locator('.hint-glow').all();
      assert.equal(cells.length, 2);
      const coords = await Promise.all(
        cells.map((el) => el.evaluate((e) => [e.dataset.r, e.dataset.c])),
      );
      for (const [r, c] of coords) await p.click('[data-r="' + r + '"][data-c="' + c + '"]');
      await p.waitForFunction((n) => document.querySelectorAll('.tile-btn').length === n, count - 2);
    }
    await match(a);
    await a.click('#pause-btn');
    await a.click('#quit-pause-btn');
    console.log('Local match passed');
    const b = await open('', 390);
    for (const p of [a, b]) await p.click('[data-playtype=online]');
    await a.click('#create-room-btn');
    await a.waitForSelector('#room-code-text');
    await b.fill('#join-code-input', await a.innerText('#room-code-text'));
    await b.click('#join-room-btn');
    await b.waitForSelector('#room-code-text');
    await a.locator('.level-card').nth(2).click();
    await a.click('#start-game-btn');
    await b.waitForSelector('.tile-btn');
    await match(a);
    const board = (p) => p.locator('.board-cell').evaluateAll((cells) => cells.map((el) => el.title));
    assert.deepEqual(await board(a), await board(b));
    const before = await board(a);
    await a.click('#pause-btn');
    await b.waitForSelector('#pause-modal');
    await a.reload();
    await a.waitForSelector('#pause-modal');
    assert.deepEqual(await board(a), before);
    await a.click('#resume-btn');
    await b.waitForSelector('#pause-modal', { state: 'hidden' });
    await b.evaluate(() => window.PikachuApp.online.ws.close());
    await a.waitForSelector('#peer-wait');
    const clock = await a.innerText('#timer-text');
    await a.waitForTimeout(1300);
    assert.equal(await a.innerText('#timer-text'), clock);
    await b.waitForSelector('.tile-btn', { timeout: 9000 });
    assert.deepEqual(await board(b), before);
    console.log('Online match and reconnect passed');
    const notice = alerts[0].content;
    assert.ok(notice.includes(url + '/admin#lock'));
    assert.ok(!notice.includes('local-smoke'));
    const admin = await open('/admin#lock');
    await admin.fill('#admin-key-input', 'local-smoke');
    await admin.click('#login-btn');
    await admin.waitForSelector('.room-item');
    await admin.click('#test-discord-btn');
    await admin.getByText(/Discord: HTTP 204/).waitFor();
    assert.ok(alerts.at(-1).content.includes('Test Admin'));
    await admin.fill('#lock-msg-input', 'Bảo trì');
    await admin.click('#toggle-lock-btn');
    await a.waitForSelector('#lock-overlay');
    await b.waitForSelector('#lock-overlay');
    assert.equal(await a.innerText('#lock-overlay-msg'), 'Bảo trì');
    await b.reload();
    await b.getByText('Bảo trì', { exact: true }).waitFor();
    await admin.waitForSelector('.status-locked');
    assert.equal(await admin.locator('#toggle-lock-btn').count(), 0);
    await admin.click('a[href="/admin"]');
    await admin.waitForSelector('.status-locked');
    await admin.click('#toggle-lock-btn');
    await a.waitForSelector('#lock-overlay', { state: 'hidden' });
    await b.waitForSelector('#lock-overlay', { state: 'hidden' });
    await match(a);
    for (const target of [3, 1]) {
      server.send('expire');
      for (const page of [a, b]) await page.waitForSelector('#result-modal');
      if (target === 3) {
        await b.reload();
        await b.waitForSelector('#result-modal');
      }
      await b.click('#result-retry-btn');
      for (const page of [a, b]) {
        await page.waitForSelector('#result-modal', { state: 'hidden' });
        assert.equal(await page.textContent('#mobile-level'), 'Ải ' + target);
        assert.equal(await page.textContent('#attempt'), target === 3 ? 'Lượt cuối' : 'Lượt 1/2');
      }
    }
    console.log('Online retries passed');
    await a.click('#back-lobby-btn');
    await a.waitForSelector('#lobby-screen');
    await b.waitForSelector('#lobby-screen');
    assert.equal(await a.locator('.level-card:enabled').count(), 1);
    await b.click('#leave-room-btn');
    await b.waitForSelector('#online-join-controls');
    await b.reload();
    await b.waitForSelector('#lock-overlay', { state: 'hidden' });
    assert.equal(await b.evaluate(() => window.PikachuApp.online.seat), null);
    await admin.click('#logout-btn');
    await admin.waitForSelector('#login-panel');
    assert.deepEqual(errors, []);
    console.log('Admin passed');
  } finally {
    await browser.close();
  }
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    server.kill();
    webhook.close();
  });
