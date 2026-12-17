// Smoke test: serve dist/, load it, start the game, move with AZERTY keys, mouse and touch; fail on console errors.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const root = new URL('../../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  try {
    const p = req.url.split('?')[0];
    const f = join(root, p === '/' ? 'index.html' : p);
    const body = await readFile(f);
    res.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;

import { mkdirSync } from 'node:fs';
mkdirSync(new URL('../../test-results/', import.meta.url), { recursive: true });
const errors = [];
const fail = (m) => { console.error('FAIL:', m); process.exitCode = 1; };
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

async function run(name, ctxOpts, fn) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  await page.goto(url);
  await page.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 15000 });
  await fn(page);
  await ctx.close();
}
const shipX = (p) => p.evaluate(() => window.__game.scene.getScene('Mission').ship.x);
const shipY = (p) => p.evaluate(() => window.__game.scene.getScene('Mission').ship.y);
const start = async (p, m = 'fr_01') => { await p.evaluate((id) => window.__flow.startMission(id), m); await p.waitForFunction(() => window.__game.scene.isActive('Mission')); await p.waitForTimeout(300); };

await run('ui', { viewport: { width: 540, height: 960 } }, async (p) => {
  await p.screenshot({ path: new URL('../../test-results/shot-home.png', import.meta.url).pathname });
  await p.locator('#ui button[data-a=play]').click();
  await p.screenshot({ path: new URL('../../test-results/shot-campaign.png', import.meta.url).pathname });
  await p.locator('#ui button[data-m=fr_01]').click();
  await p.screenshot({ path: new URL('../../test-results/shot-briefing.png', import.meta.url).pathname });
  await p.locator('#ui button[data-a=back]').click(); await p.locator('#ui button[data-a=back]').click();
  await p.locator('#ui button[data-a=workshop]').click();
  await p.screenshot({ path: new URL('../../test-results/shot-workshop.png', import.meta.url).pathname });
});

await run('keyboard', { viewport: { width: 540, height: 960 } }, async (p) => {
  await start(p);
  const x0 = await shipX(p);
  await p.keyboard.down('KeyA'); // AZERTY "Q"
  await p.waitForFunction((x) => window.__game.scene.getScene('Mission').ship.x < x - 20, x0, { timeout: 8000 }).catch(() => fail('Q/KeyA did not move ship left'));
  await p.keyboard.up('KeyA');
  const y0 = await shipY(p);
  await p.keyboard.down('KeyW'); // AZERTY "Z"
  await p.waitForFunction((y) => window.__game.scene.getScene('Mission').ship.y < y - 20, y0, { timeout: 8000 }).catch(() => fail('Z/KeyW did not move ship up'));
  await p.keyboard.up('KeyW');
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(500); await p.keyboard.up('ArrowRight');
  await p.keyboard.down('Space'); await p.waitForTimeout(400); await p.keyboard.up('Space');
  const bullets = await p.evaluate(() => window.__game.scene.getScene('Mission').bullets.length);
  if (!bullets) fail('Space did not fire');
  await p.screenshot({ path: new URL('../../test-results/shot-desktop.png', import.meta.url).pathname });
});

await run('mouse', { viewport: { width: 1280, height: 800 } }, async (p) => {
  await start(p);
  await p.mouse.move(640, 400);
  const box = await p.evaluate(() => { const r = window.__game.canvas.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const x0 = await shipX(p);
  await p.mouse.move(box.x + box.w * 0.9, box.y + box.h * 0.5);
  await p.waitForFunction((x) => window.__game.scene.getScene('Mission').ship.x > x + 40, x0, { timeout: 8000 }).catch(() => fail('mouse steering did not move ship right'));
  await p.screenshot({ path: new URL('../../test-results/shot-wide.png', import.meta.url).pathname });
});

await run('touch', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (p) => {
  // full UI path with touch: Home -> Play -> mission card -> briefing -> take off
  await p.locator('#ui button[data-a=play]').tap();
  await p.locator('#ui button[data-m=fr_01]').tap();
  await p.locator('#ui button[data-a=go]').tap();
  await p.waitForFunction(() => window.__game.scene.isActive('Mission'));
  await p.waitForTimeout(600);
  await p.screenshot({ path: new URL('../../test-results/shot-phone.png', import.meta.url).pathname });
});

await browser.close();
server.close();
if (errors.length) { fail('console errors:\n' + errors.join('\n')); }
if (!process.exitCode) console.log('smoke OK');
