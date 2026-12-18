// Feature tests for the peaceful flights (Riviera -> Tulip Country -> Aegean Islands).
import { boot } from './lib.mjs';
const { page, start, scene, check, done } = await boot();
const KEY = 'zeppelin-skies.save.v1';
const openPeace = async (p) => {
  await p.waitForSelector('#ui button.primary', { timeout: 15000 }); await p.click('#ui button.primary');
  await p.waitForSelector('#ui [data-group=peace]'); await p.click('#ui [data-group=peace]');
  await p.waitForSelector('#ui .map.peace');
};
const pins = (p) => p.evaluate(() => [...document.querySelectorAll('#ui .map .pin')].map((b) => ({ id: b.dataset.region, locked: b.classList.contains('lock') })));

// ---- the Riviera is open from the start, the others unlock by finishing the previous finale
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await openPeace(p);
  const ps = await pins(p);
  check(ps.map((x) => x.id).join() === 'riviera,tulips,aegean,p_alps,p_andes,p_atlantic,p_canyon', 'peaceful map lists the seven regions in order');
  check(!ps[0].locked && ps[1].locked && ps[2].locked, 'the Riviera is open at once; Tulip Country and the Aegean are locked');
  check((await p.evaluate(() => document.querySelector('#ui').innerText)).includes('Coastal cruise'), 'the Riviera lists its missions');
  check((await p.evaluate(() => document.querySelector('#ui').innerText)).includes('🕊️'), 'peaceful missions are marked with a dove');
  await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k) || 'null') || {}; s.missions = { rv_04: { done: true, medal: 1 } }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await p.reload(); await p.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 30000 });
  await openPeace(p);
  const ps2 = await pins(p);
  check(!ps2[1].locked && ps2[2].locked, 'finishing the Riviera finale unlocks Tulip Country only');
  await p.ctx.close();
}
// ---- a peaceful mission has no foes, passengers can be boarded and dropped
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'rv_02');
  await scene(p, (s) => { s.ship.hull = 1e6; s.distance = 400; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.some((e) => e.def.zone === 'person'), null, { timeout: 30000 });
  check(true, 'passengers appear on the beach');
  const foes = await scene(p, (s) => s.ents.filter((e) => e.def.faction === 'foe').length);
  check(foes === 0, 'no enemy is present in a peaceful mission');
  await scene(p, (s) => { const e = s.ents.find((x) => x.def.zone === 'person'); s.ship.x = e.x; s.ship.y = e.y; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ship.cargo > 0, null, { timeout: 30000 });
  check(true, 'flying over a passenger boards them');
  await p.ctx.close();
}
// ---- locked world region names the boss to beat; beating it unlocks the next region
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await p.waitForSelector('#ui button.primary', { timeout: 15000 }); await p.click('#ui button.primary');
  await p.waitForSelector('#ui .map'); await p.click('#ui [data-region=alps]');
  await p.waitForSelector('#ui .muted');
  const txt = await p.evaluate(() => document.querySelector('#ui').innerText);
  check(/To unlock this region, finish/.test(txt), 'a locked region explains which boss mission unlocks it');
  await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k) || 'null') || {}; s.missions = { fr_boss: { done: true, medal: 1 } }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await p.reload(); await p.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 30000 });
  await p.waitForSelector('#ui button.primary'); await p.click('#ui button.primary'); await p.waitForSelector('#ui .map'); await p.click('#ui [data-region=alps]');
  await p.waitForSelector('#ui .card');
  check(await p.evaluate(() => !document.querySelector('#ui .map .pin[data-region=alps]').classList.contains('lock') && !!document.querySelector('#ui [data-m=al_01]:not([disabled])')), 'beating the France boss unlocks the Alps and their first mission');
  await p.ctx.close();
}
// ---- R9: clicking a region pin brings that region's mission list into view (it sits below the map)
{
  const p = await page({ viewport: { width: 1280, height: 720 } }, '?lang=en');
  await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: 1, missions: { fr_boss: { done: true, medal: 1 } } })), KEY);
  await p.reload(); await p.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 30000 });
  await p.waitForSelector('#ui button.primary'); await p.click('#ui button.primary'); await p.waitForSelector('#ui .map'); await p.click('#ui [data-region=alps]');
  await p.waitForFunction(() => { const h = document.querySelector('#ui h3'); return h && h.getBoundingClientRect().top < 260; }, null, { timeout: 10000 }).catch(() => {});
  check(await p.evaluate(() => document.querySelector('#ui h3').getBoundingClientRect().top < 260), 'clicking a region pin scrolls its mission list into view (R9)');
  await p.ctx.close();
}
// ---- R10: a map pin must not move while pressed (the click was lost when it jumped from under the cursor)
{
  const p = await page({ viewport: { width: 722, height: 870 } }, '?lang=en');
  await p.waitForSelector('#ui button.primary', { timeout: 15000 }); await p.click('#ui button.primary'); await p.waitForSelector('#ui .map');
  const pin = p.locator('#ui [data-region=alps]'); const b0 = await pin.boundingBox();
  await p.mouse.move(b0.x + b0.width / 2, b0.y + 15); await p.mouse.down();
  const b1 = await pin.boundingBox();
  check(Math.abs(b1.x - b0.x) < 0.5 && Math.abs(b1.y - b0.y) < 0.5, `a pressed map pin stays under the cursor (${Math.round(b1.x - b0.x)},${Math.round(b1.y - b0.y)} px)`);
  await p.mouse.up(); await p.ctx.close();
}
done();
