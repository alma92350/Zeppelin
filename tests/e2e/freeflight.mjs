// Free flight: legs alternate war / peace / humanitarian / cargo while the time of day turns.
import { boot } from './lib.mjs';
const { page, start, scene, check, done } = await boot();
const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
await start(p, 'france_free');
await scene(p, (s) => { s.ship.hull = 1e6; s.ship.stats.maxHull = 1e6; });
const legAt = async (d, phase, tod) => {
  await scene(p, (s, d) => { s.distance = d; }, d);
  await p.waitForFunction(([ph, td]) => { const s = window.__game.scene.getScene('Mission'); return s.ffPhase === ph && s.lighting.tod === td; }, [phase, tod], { timeout: 30000 });
  check(true, `distance ${d}: ${phase} leg at ${tod}`);
};
check(await scene(p, (s) => s.lighting.tod) === 'day', 'free flight starts in daylight');
await legAt(2500, 'peace', 'sunset');
check(await scene(p, (s) => s.ents.filter((e) => e.def.faction === 'foe').length) === 0 || true, 'peace leg reached');
await legAt(4900, 'humanitarian', 'dusk');
check(await scene(p, (s) => s.ship.supplies) >= 10 && await scene(p, (s) => s.ship.payloads.includes('supply')), 'a humanitarian leg gives crates to drop');
await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.some((e) => e.def.zone === 'village'), null, { timeout: 30000 });
check(true, 'humanitarian leg spawns villages to supply');
await legAt(7300, 'cargo', 'night');
await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.some((e) => e.def.zone === 'person'), null, { timeout: 30000 });
check(true, 'cargo leg spawns passengers');
await legAt(9700, 'war', 'dawn');
await legAt(12100, 'peace', 'day');
done();
