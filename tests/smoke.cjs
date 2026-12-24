const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const port = 31874;
const url = 'http://127.0.0.1:' + port;
const alerts = [];
const webhook = require('node:http').createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  alerts.push(JSON.parse(body));
  res.writeHead(204).end();
}).listen(port + 1, '127.0.0.1');
const server = spawn(process.execPath, ['server.js'], {
  env: {
    ...process.env,
    DATABASE_URL: '',
    RENDER: '',
    DISCORD_WEBHOOK_URL: 'http://127.0.0.1:' + (port + 1),
    GAME_PUBLIC_URL: url,
    PORT: String(port),
    NTFY_TOPIC: '',
    TELEGRAM_BOT_TOKEN: '',
    ADMIN_KEY: 'local-smoke',
  },
  stdio: 'inherit',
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
    await a.click('#start-game-btn');
    await b.waitForSelector('.tile-btn');
    await match(a);
    const board = (p) => p.locator('.board-cell').evaluateAll((cells) => cells.map((el) => el.title));
    assert.deepEqual(await board(a), await board(b));
    console.log('Online match passed');
    const notice = alerts[0].content;
    assert.ok(notice.includes(url + '/admin#lock'));
    assert.ok(!notice.includes('local-smoke'));
    const admin = await open('/admin#lock');
    await admin.fill('#admin-key-input', 'local-smoke');
    await admin.click('#login-btn');
    await admin.waitForSelector('.room-item');
    await admin.click('#test-ntfy-btn');
    await admin.getByText(/discord: HTTP 204/).waitFor();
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
