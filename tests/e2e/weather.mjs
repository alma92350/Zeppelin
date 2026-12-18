// Weather & terrain pack: rain, snow, gust zones, drifting storm cells, mountain-pass corridors.
import { boot } from './lib.mjs';
const { page, start, scene, check, done } = await boot();

// ---- snow + gusts (al_02)
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'al_02');
  await scene(p, (s) => { s.ship.hull = 1e6; s.distance = 700; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').weather.type === 'snow', null, { timeout: 30000 });
  check(true, 'snow falls in the Alps huts mission');
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').rain.some((r) => r.visible), null, { timeout: 30000 });
  check(true, 'snowflakes are drawn');
  // a gust pushes the airship sideways
  await scene(p, (s) => { for (const e of s.ents.filter((x) => x.def.zone === 'gust')) { e.dead = true; s.removeEnt(e); } const g = s.spawn('gust', s.ship.x, s.ship.y, { dir: 1 }); s.ship.vx = 0; s.ship.invuln = 5; window.__gx = s.ship.x; return !!g; });
  const pushed = await p.waitForFunction(() => window.__game.scene.getScene('Mission').ship.x - window.__gx > 15, null, { timeout: 30000 }).then(() => true, () => false);
  check(pushed, 'a gust zone pushes the airship to its side');
  await scene(p, (s) => { for (const e of s.ents.filter((x) => x.def.zone === 'gust')) { e.dead = true; s.removeEnt(e); } const g = s.spawn('gust', s.ship.x, s.ship.y, { dir: -1 }); s.ship.vx = 0; window.__gx = s.ship.x; return !!g; });
  const pushed2 = await p.waitForFunction(() => window.__gx - window.__game.scene.getScene('Mission').ship.x > 15, null, { timeout: 30000 }).then(() => true, () => false);
  check(pushed2, 'a gust with dir -1 pushes it the other way');
  await p.ctx.close();
}
// ---- rain + drifting storm cell + pass (an_02 / at_02 / al_01)
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'at_02');
  await scene(p, (s) => { s.ship.hull = 1e6; s.distance = 1000; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').weather.type === 'rain', null, { timeout: 30000 });
  check(true, 'rain falls over the Atlantic');
  await scene(p, (s) => { s.distance = 1550; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.some((e) => e.kind === 'stormcell'), null, { timeout: 30000 });
  const x0 = await scene(p, (s) => s.ents.find((e) => e.kind === 'stormcell').x);
  check(x0 < 200, `a scripted spawn honours its x (R7: spawned at ${Math.round(x0)}, scripted 100)`);
  await p.waitForFunction((x) => Math.abs(window.__game.scene.getScene('Mission').ents.find((e) => e.kind === 'stormcell').x - x) > 8, x0, { timeout: 30000 }).catch(() => {});
  const x1 = await scene(p, (s) => s.ents.find((e) => e.kind === 'stormcell').x);
  check(Math.abs(x1 - x0) > 8, `a storm cell drifts sideways (${Math.round(x0)} -> ${Math.round(x1)})`);
  await p.ctx.close();
}
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'al_01');
  await scene(p, (s) => { s.ship.hull = 1e6; s.distance = 4150; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').corridor.length > 0, null, { timeout: 30000 });
  check(true, 'the Alps recon crosses a mountain pass (corridor walls)');
  const w = await scene(p, (s) => s.wallAt(4900));
  check(w.l > 60 && w.r > 60, `the pass is narrow (walls ${Math.round(w.l)} / ${Math.round(w.r)} px)`);
  await p.ctx.close();
}
done();
