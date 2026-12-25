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
      const p = await browser.newPage({
        viewport: { width, height: 850 },
        deviceScaleFactor: width < 600 ? 2 : 1,
      });
      p.setDefaultTimeout(4500);
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e);
      });
      await p.route('https://**/*', (route) => route.abort());
      await p.goto(url + path);
      return p;
    }
    // Requests for remote art are blocked above, so the fallback canvas is readable.
    async function checkCanvas(page) {
      const valid = await page.evaluate(() => {
        const canvas = document.querySelector('#tile-canvas');
        const box = canvas.getBoundingClientRect();
        const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        const cells = document.querySelectorAll('#board-grid .board-cell:not(.border-cell)');
        return (
          cells.length > 0 &&
          !document.querySelector('#board-grid img, #board-grid svg') &&
          [...cells].every((cell) => {
            const rect = cell.getBoundingClientRect();
            const x = Math.floor(((rect.x + rect.width / 2 - box.x) * canvas.width) / box.width);
            const y = Math.floor(((rect.y + rect.height / 2 - box.y) * canvas.height) / box.height);
            return pixels[(y * canvas.width + x) * 4 + 3] > 0 === !!cell.title;
          })
        );
      });
      assert.ok(valid, 'Canvas must align with occupied and empty hit targets');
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
        await checkCanvas(mobile);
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
        const wrong = await mobile.locator('.tile-btn').evaluateAll((tiles) => {
          const first = tiles[0];
          return [first, tiles.find((tile) => tile.title !== first.title)].map((tile) => {
            const rect = tile.getBoundingClientRect();
            return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
          });
        });
        await touch('touchStart', [wrong[0]]);
        await touch('touchMove', [wrong[1]]);
        await touch('touchEnd', []);
        assert.equal(await mobile.locator('.mismatch-shake').count(), 2);
        assert.equal(await mobile.locator('.p1-selected, .p1-cursor').count(), 0);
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
      assert.ok(!(await mobile.innerText('#result-modal')).includes('P2'));
      await mobile.click('#result-retry-btn');
      assert.equal(await mobile.innerText('#mobile-level'), 'Ải ' + target);
    }
    await mobile.close();
    const a = await open();
    await a.waitForSelector('.level-card');
    assert.equal(await a.locator('.level-card').count(), 20);
    assert.equal(await a.locator('.pokedex-card').count(), 100);
    assert.equal(await a.locator('[data-playtype=solo].active').count(), 1);
    assert.equal(await a.locator('[data-mode]:visible').count(), 0);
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
    assert.equal(await a.locator('.player-card:visible').count(), 1);
    async function checkMismatch(page) {
      await page.evaluate(() => {
        const tiles = [...document.querySelectorAll('.tile-btn')];
        tiles[0].click();
        tiles.find((tile) => tile.title !== tiles[0].title).click();
      });
      await page.waitForSelector('.mismatch-shake');
      assert.equal(await page.locator('.p1-selected, .p1-cursor').count(), 0);
      await page
        .locator('.tile-btn')
        .nth(2)
        .evaluate((tile) => tile.click());
      await page.waitForSelector('.p1-selected');
      await page.click('#board-stage', { position: { x: 4, y: 50 } });
      await page.waitForSelector('.p1-selected', { state: 'detached' });
    }
    assert.equal(await a.locator('.p2-cursor, .cursor-tag:visible').count(), 0);
    await a.keyboard.press('ArrowRight');
    await a.keyboard.press('Enter');
    await a.waitForSelector('.p1-selected[data-c="2"]');
    await a.keyboard.press('Escape');
    assert.equal(await a.locator('.p1-selected, #pause-modal:visible').count(), 0);
    await a.waitForSelector('.p1-cursor[data-c="2"]');
    await a.keyboard.press('a');
    await a.waitForSelector('.p1-cursor[data-c="1"]');
    await checkMismatch(a);
    await a.click('#shuffle-btn');
    await match(a);
    await checkCanvas(a);
    await a.locator('.tile-btn').first().click();
    const empty = await a.locator('.empty-cell').first().boundingBox();
    await a.mouse.click(empty.x + empty.width / 2, empty.y + empty.height / 2);
    assert.equal(await a.locator('.p1-selected').count(), 0);
    await a.evaluate(() => {
      const cells = [...document.querySelectorAll('.board-cell')];
      const rows = Math.max(...cells.map((el) => +el.dataset.r)) - 1;
      const cols = Math.max(...cells.map((el) => +el.dataset.c)) - 1;
      for (let i = 0; i < (rows * cols) / 2; i++) {
        const board = Array.from({ length: rows + 2 }, () => Array(cols + 2).fill(null));
        for (const el of cells) board[el.dataset.r][el.dataset.c] = el.title || null;
        const pair = window.PikachuApp.findValidPair(board, rows, cols);
        if (!pair) break;
        for (const { r, c } of [pair.a, pair.b]) cells[r * (cols + 2) + c].click();
      }
    });
    await a.waitForSelector('#result-next-btn');
    assert.ok((await a.innerText('#result-modal')).includes('Điểm của bạn'));
    assert.ok(!(await a.innerText('#result-modal')).includes('P2'));
    await a.click('#result-next-btn');
    await a.click('#pause-btn');
    await a.click('#quit-pause-btn');
    console.log('Solo keyboard, shuffle, scoring and level progression passed');
    const b = await open('', 390);
    for (const p of [a, b]) await p.click('[data-playtype=online]');
    assert.equal(await a.locator('[data-mode]:visible').count(), 2);
    await a.click('#create-room-btn');
    await a.waitForSelector('#room-code-text');
    await b.fill('#join-code-input', await a.innerText('#room-code-text'));
    await b.click('#join-room-btn');
    await b.waitForSelector('#room-code-text');
    await a.locator('.level-card').nth(2).click();
    await a.click('#start-game-btn');
    await b.waitForSelector('.tile-btn');
    assert.equal(await a.locator('.player-card:visible').count(), 2);
    await b.locator('.tile-btn').last().click();
    await a.waitForSelector('.p2-selected');
    await checkMismatch(a);
    await b.waitForSelector('.p2-selected');
    await b.keyboard.press('Escape');
    await a.waitForSelector('.p2-selected', { state: 'detached' });
    // Hold both clicks until the local board has already responded.
    const initialCount = await b.locator('.tile-btn').count();
    await a.evaluate(() => {
      const ws = window.PikachuApp.online.ws;
      const send = ws.send.bind(ws);
      const queue = [];
      ws.send = data => JSON.parse(data).type === 'select_tile' ? queue.push(data) : send(data);
      window.releaseClicks = () => {
        ws.send = send;
        queue.forEach(send);
        return queue.length;
      };
    });
    await match(a);
    assert.equal(await b.locator('.tile-btn').count(), initialCount);
    assert.equal(await a.evaluate(() => window.releaseClicks()), 2);
    await b.waitForFunction(n => document.querySelectorAll('.tile-btn').length === n, initialCount - 2);
    const board = (p) => p.locator('.board-cell').evaluateAll((cells) => cells.map((el) => el.title));
    assert.deepEqual(await board(a), await board(b));
    await checkCanvas(a);
    await checkCanvas(b);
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
