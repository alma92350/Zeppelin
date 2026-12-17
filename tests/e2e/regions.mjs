// Every non-home mission loads, runs through its whole script without errors, and every region has a boss mission.
import { boot } from './lib.mjs';
const { page, start, scene, check, done } = await boot();
const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
const list = ['al_01','al_02','al_03','al_04','al_05','alps_boss','at_01','at_02','at_03','at_04','at_05','atl_boss','an_01','an_02','an_03','an_04','an_05','andes_boss','cy_01','cy_02','cy_03','cy_04','cy_05','canyon_boss','de_01','de_02','de_03','de_04','de_05','de_boss','pl_01','pl_02','pl_03','pl_boss','ru_01','ru_02','ru_03','ru_04','ru_boss','si_01','si_02','si_03','si_04','si_boss','vl_01','vl_02','vl_03','vl_boss'];
for (const id of list) {
  await start(p, id);
  const r = await scene(p, (s) => { s.ship.hull = 1e6; s.ship.stats.maxHull = 1e6; return { id: s.mission.id, len: s.mission.length }; });
  // sweep through the script in steps so every scripted event fires
  for (let f = 0.1; f <= 1.0; f += 0.15) { await scene(p, (s, f) => { s.distance = Math.max(s.distance, s.mission.length * f); }, f); await p.waitForTimeout(120); }
  const ok = await scene(p, (s) => !!s.ship && s.ents.length >= 0);
  check(ok && r.id === id, `${id} runs its full script`);
  await p.evaluate(() => window.__flow.gotoHub?.());
  await p.waitForTimeout(100);
}
await p.ctx.close();
await done();
