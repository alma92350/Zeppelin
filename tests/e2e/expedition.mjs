// Feature tests for the Eurasia Expedition (Germany -> Poland -> Russia -> Siberia -> Vladivostok).
import { boot } from './lib.mjs';
const { page, start, scene, check, done } = await boot();
const KEY = 'zeppelin-skies.save.v1';

async function withDone(p, ids) {
  await p.evaluate(([k, ids]) => {
    const s = JSON.parse(localStorage.getItem(k) || 'null') || {};
    s.missions = s.missions || {}; for (const id of ids) s.missions[id] = { done: true, medal: 1 };
    localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, ids]);
  await p.reload(); await p.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 30000 });
}
const openExpedition = async (p) => {
  await p.waitForSelector('#ui button.primary', { timeout: 15000 }); await p.click('#ui button.primary'); // Home > campaign
  await p.waitForSelector('#ui [data-group=expedition]'); await p.click('#ui [data-group=expedition]');
  await p.waitForSelector('#ui .map.expedition');
};
const pins = (p) => p.evaluate(() => [...document.querySelectorAll('#ui .map .pin')].map((b) => ({ id: b.dataset.region, locked: b.classList.contains('lock') })));

// ---- locked until France's boss is beaten
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await openExpedition(p);
  let ps = await pins(p);
  check(ps.map((x) => x.id).join() === 'germany,poland,russia,siberia,vladivostok', 'expedition map lists the five countries in order');
  check(ps.every((x) => x.locked), 'every expedition country is locked before the France boss is beaten');
  await p.ctx.close();
}
// ---- France boss unlocks Germany only; each boss unlocks the next country
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await withDone(p, ['fr_boss']);
  await openExpedition(p);
  let ps = await pins(p);
  check(!ps[0].locked && ps.slice(1).every((x) => x.locked), 'beating the France boss unlocks Germany only');
  check((await p.evaluate(() => document.querySelector('#ui').innerText)).includes('Rhine valley'), 'Germany lists its missions (Rhine valley)');
  await p.ctx.close();
}
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await withDone(p, ['fr_boss', 'de_boss', 'pl_boss', 'ru_boss', 'si_boss']);
  await openExpedition(p);
  const ps = await pins(p);
  check(ps.every((x) => !x.locked), 'with every boss beaten the whole expedition is open up to Vladivostok');
  await p.ctx.close();
}
// ---- the finale message on arrival
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'vl_boss');
  await scene(p, (s) => { s.finish(true); });
  await p.waitForFunction(() => /Vladivostok/.test(document.body.innerText) && /complete/i.test(document.body.innerText), null, { timeout: 30000 });
  check(true, 'defeating the Amur Tiger shows the Vladivostok arrival message');
  await p.ctx.close();
}
// ---- each new boss really spawns and can be defeated
for (const [mid, boss] of [['de_boss', 'kaiser'], ['pl_boss', 'colossus'], ['ru_boss', 'bear'], ['si_boss', 'icebreaker'], ['vl_boss', 'tiger']]) {
  const p = await page({ viewport: { width: 540, height: 960 } });
  await start(p, mid);
  await scene(p, (s) => { s.ship.hull = 1e6; s.ship.stats.maxHull = 1e6; s.distance = 2390; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.find((e) => e.data.isBoss)?.data.state === 'fight', null, { timeout: 40000 });
  await scene(p, (s) => { const b = s.ents.find((e) => e.data.isBoss); b.hp = 1; s.killEnt(b, 'bullet'); });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').mstate.bossDead, null, { timeout: 10000 });
  check(true, `${boss} boss (${mid}) spawns, fights and can be defeated`);
  await p.ctx.close();
}
await done();
