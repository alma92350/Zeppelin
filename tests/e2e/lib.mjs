import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';

const root = new URL('../../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
export const shots = new URL('../../test-results/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });

export async function boot() {
  const server = createServer(async (req, res) => {
    try {
      const p = req.url.split('?')[0]; const f = join(root, p === '/' ? 'index.html' : p);
      const body = await readFile(f);
      res.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); res.end(body);
    } catch { res.writeHead(404); res.end(); }
  }).listen(0);
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];
  const check = (cond, msg) => { if (!cond) { console.error('FAIL:', msg); process.exitCode = 1; } else console.log('ok  -', msg); };
  async function page(opts = { viewport: { width: 540, height: 960 } }, q = '') {
    const ctx = await browser.newContext(opts); const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await p.goto(url + q);
    await p.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 20000 });
    p.ctx = ctx; return p;
  }
  const start = async (p, id) => { await p.evaluate((m) => window.__flow.startMission(m), id); await p.waitForFunction(() => window.__game.scene.isActive('Mission')); await p.waitForTimeout(200); };
  const scene = (p, fn, arg) => p.evaluate(`(${fn.toString()})(window.__game.scene.getScene('Mission'), ${JSON.stringify(arg ?? null)})`);
  async function done() { await browser.close(); server.close(); if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exitCode = 1; } if (!process.exitCode) console.log('ALL OK'); }
  return { page, start, scene, check, done, url, errors };
}
