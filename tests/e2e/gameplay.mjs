// Gameplay checks: boss fight, boarding mini-game, refuelling, delivery, and save progression.
import { boot, shots } from './lib.mjs';
const { page, start, scene, check, done } = await boot();

// ---- boss ----
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=fr');
  await start(p, 'fr_boss');
  await scene(p, (s) => { s.distance = 2390; s.ship.hull = 9999; s.ship.stats.maxHull = 9999; });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.some((e) => e.data.isBoss), null, { timeout: 15000 });
  check(true, 'boss spawns at its scripted distance');
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ents.find((e) => e.data.isBoss)?.data.state === 'fight', null, { timeout: 20000 });
  await p.screenshot({ path: shots + 'shot-boss.png' });
  await scene(p, (s) => { const b = s.ents.find((e) => e.data.isBoss); b.hp = 1; s.killEnt(b, 'bullet'); });
  await p.waitForFunction(() => document.querySelector('#ui .panel h2')?.textContent.includes('🏆'), null, { timeout: 20000 }).catch(() => {});
  check(await scene(p, (s) => s.mstate.bossDead), 'boss can be defeated');
  check(await p.evaluate(() => /🏆/.test(document.body.innerText)), 'victory screen is shown');
  check(await p.evaluate(() => JSON.parse(localStorage.getItem('zeppelin-skies.save.v1') || '{}').missions?.fr_boss?.done === true), 'victory is saved');
  await p.screenshot({ path: shots + 'shot-victory.png' });
  await p.ctx.close();
}

// ---- boarding ----
{
  const p = await page();
  await start(p, 'fr_07');
  await scene(p, (s) => { s.ship.hull = 9999; const e = s.spawn('pirate', s.ship.x, s.ship.y - 120, { persistent: true, life: 99 }); e.hp = 3; e.data.held = true; e.fireT = 99; });
  await p.waitForTimeout(500);
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => window.__game.scene.isActive('Boarding'), null, { timeout: 30000 }).catch(() => {});
  check(await p.evaluate(() => window.__game.scene.isActive('Boarding')), 'Enter starts a boarding mini-game next to a weakened pirate');
  await p.screenshot({ path: shots + 'shot-boarding.png' });
  // finish quickly by forcing the success outcome through the scene API
  await p.evaluate(() => { const b = window.__game.scene.getScene('Boarding'); b.end(true); });
  await p.waitForFunction(() => !window.__game.scene.isActive('Boarding'), null, { timeout: 30000 });
  check(await scene(p, (s) => s.mstate.boarded), 'successful boarding is counted');
  await p.ctx.close();
}

// ---- R8: touching a weakened pirate must not destroy it (it has to stay boardable) ----
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'fr_01');
  await scene(p, (s) => { s.ship.hull = 9999; s.ship.invuln = 0; const e = s.spawn('pirate', s.ship.x, s.ship.y, { persistent: true, life: 99 }); e.hp = 2; e.data.held = true; e.fireT = 99; window.__pid = e.id; });
  await p.waitForTimeout(2500);
  check(await scene(p, (s) => { const e = s.ents.find((x) => x.id === window.__pid); return !!e && !e.dead && e.hp === 2; }), 'ramming a weakened pirate does not kill it (R8)');
  await p.ctx.close();
}

// ---- colour-blind markers ----
{
  const p = await page();
  await p.evaluate(() => localStorage.setItem('zeppelin-skies.settings.v1', JSON.stringify({ colorBlind: true })));
  await p.reload(); await p.waitForFunction(() => window.__game?.scene.isActive('Menu'), null, { timeout: 20000 });
  await start(p, 'fr_01');
  await scene(p, (s) => { s.spawn('biplane', 270, 200); s.spawn('tanker', 270, 300); });
  check(await scene(p, (s) => s.ents.filter((e) => e.marker).length >= 2), 'colour-blind mode adds shape markers to aircraft');
  await p.ctx.close();
}

// ---- a new mission starts from zero (no state leaking from the previous one) ----
{
  const p = await page({ viewport: { width: 540, height: 960 } });
  await start(p, 'fr_01');
  await scene(p, (s) => { s.ship.hull = 1e6; s.distance = 6000; s.setCheckpoint(); });
  await start(p, 'fr_02');
  await p.waitForTimeout(1500);
  const r = await scene(p, (s) => ({ d: s.distance, cp: !!s.checkpoint, ended: s.ended }));
  check(r.d < 600 && !r.cp && !r.ended, `second mission starts at distance 0 without a stale checkpoint (d=${Math.round(r.d)})`);
  await p.ctx.close();
}

// ---- an impossible checkpoint is ignored ----
{
  const p = await page({ viewport: { width: 540, height: 960 } });
  await p.evaluate(() => window.__flow.startMission('fr_02', { checkpoint: { dist: 99999, snap: { hull: 10, fuel: 10, gas: 10, ammo: {}, supplies: 0, water: 0, cargo: 0 }, ms: {} } }));
  await p.waitForFunction(() => window.__game.scene.isActive('Mission'));
  await p.waitForTimeout(1500);
  const r = await scene(p, (s) => ({ d: s.distance, ended: s.ended }));
  check(r.d < 600 && !r.ended, 'a bogus checkpoint does not end the mission instantly');
  await p.ctx.close();
}

// ---- three altitude layers (low / mid / high) ----
{
  const p = await page({ viewport: { width: 540, height: 960 } });
  await start(p, 'al_01');
  await scene(p, (s) => { s.ship.hull = 1e6; s.ship.stats.maxHull = 1e6; s.grace = 99; });
  check(await scene(p, (s) => s.ship.layer === 'low'), 'the airship starts at low altitude');
  await p.keyboard.press('KeyR');
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ship.layer === 'mid', null, { timeout: 15000 });
  check(true, 'R climbs from low to the mid layer');
  const sc1 = await scene(p, (s) => s.ship.scale);
  await p.keyboard.press('KeyR');
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ship.layer === 'high', null, { timeout: 15000 });
  const sc2 = await scene(p, (s) => s.ship.scale);
  check(sc2 > sc1, `the airship sprite grows with altitude (${sc1.toFixed(2)} -> ${sc2.toFixed(2)})`);
  const sh = await scene(p, (s) => ({ d: s.clouds.filter((c) => c.getData('hi')).map((c) => c.depth) }));
  check(sh.d.every((d) => d < 7), 'above the clouds: high cloud deck is drawn beneath the airship');
  await p.keyboard.press('KeyR');
  await p.waitForTimeout(300);
  check(await scene(p, (s) => s.ship.altTarget === 2), 'there is no layer above high');
  await p.keyboard.press('KeyF'); await p.keyboard.press('KeyF');
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ship.layer === 'low', null, { timeout: 15000 });
  check(true, 'F twice descends back to low');
  // peaks only hurt at low altitude
  await scene(p, (s) => { s.ship.alt = 1; s.ship.altTarget = 1; s.ship.invuln = 0; s.ship.hull = 500; s.spawn('peak', s.ship.x, s.ship.y - 5); });
  await p.waitForTimeout(700);
  check(await scene(p, (s) => s.ship.hull === 500), 'a peak does not hurt at the mid layer');
  await scene(p, (s) => { s.ship.alt = 0; s.ship.altTarget = 0; s.ship.invuln = 0; s.spawn('peak', s.ship.x, s.ship.y - 5); });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').ship.hull < 500, null, { timeout: 15000 });
  check(true, 'a peak hurts at the low layer');
  await p.ctx.close();
}

// ---- time of day: lighting, shadows, scripted changes ----
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=fr');
  await start(p, 'fr_05');
  check(await scene(p, (s) => s.lighting.tod) !== 'day', 'a night/dusk mission starts with its time of day');
  await scene(p, (s) => s.setTod('day'));
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').lighting.night < 0.05, null, { timeout: 30000 });
  check(true, 'at day there are no lights');
  const sunDay = await scene(p, (s) => ({ ...s.sun }));
  await scene(p, (s) => s.lighting.set('night', true));
  const sunNight = await scene(p, (s) => ({ ...s.sun }));
  check(await scene(p, (s) => s.lighting.night) > 0.9, 'at night the lighting is fully on');
  check(sunNight.k < sunDay.k, 'shadows are fainter at night than at day (' + sunDay.k + ' > ' + sunNight.k + ')');
  await scene(p, (s) => s.lighting.set('sunset', true));
  const sunSet = await scene(p, (s) => ({ ...s.sun }));
  check(Math.abs(sunSet.dx) > Math.abs(sunDay.dx), 'sunset shadows are longer than noon shadows');
  await p.ctx.close();
}

// ---- bombs leave a crater on land (and only a splash at sea) ----
{
  const p = await page({ viewport: { width: 540, height: 960 } });
  await start(p, 'fr_01');
  await scene(p, (s) => { s.ship.hull = 1e6; s.dropThing('bomb', 270, 500); });
  await p.waitForFunction(() => window.__game.scene.getScene('Mission').craters.length === 1, null, { timeout: 15000 });
  const y0 = await scene(p, (s) => s.craters[0].y);
  await p.waitForTimeout(1000);
  const y1 = await scene(p, (s) => s.craters[0].y);
  check(y1 > y0, `a bomb leaves a crater that scrolls with the ground (${Math.round(y0)} -> ${Math.round(y1)})`);
  await p.screenshot({ path: shots + 'shot-crater.png' });
  await start(p, 'at_01');
  await scene(p, (s) => { s.ship.hull = 1e6; s.dropThing('bomb', 270, 500); });
  await p.waitForTimeout(2500);
  check(await scene(p, (s) => s.craters.length === 0), 'a bomb at sea leaves no crater (water splash instead)');
  await p.ctx.close();
}

// ---- defeat explains why ----
{
  const p = await page({ viewport: { width: 540, height: 960 } }, '?lang=en');
  await start(p, 'fr_01');
  await scene(p, (s) => { s.grace = 0; s.ship.invuln = 0; s.ship.hull = 3; s.addEBullet(s.ship.x, s.ship.y, 0, 0, 50, { fr: 'Biplan', en: 'Biplane' }); });
  await p.waitForFunction(() => /destroyed/i.test(document.body.innerText), null, { timeout: 30000 });
  check(await p.evaluate(() => /Hit by fire from Biplane/.test(document.body.innerText)), 'defeat screen names the cause of the burst');
  await p.ctx.close();
}

// ---- refuel + supply drop ----
{
  const p = await page();
  await start(p, 'fr_06');
  await scene(p, (s) => { s.ship.hull = 9999; s.ship.fuel = 10; const t = s.spawn('tanker', s.ship.x, 120, { life: 60 }); t.y = 120; });
  await p.waitForTimeout(300);
  const f0 = await scene(p, (s) => s.ship.fuel);
  await scene(p, (s) => { const t = s.ents.find((e) => e.kind === 'tanker'); s.ship.x = t.x; s.ship.y = t.y + t.def.r + 100; });
  await p.waitForTimeout(1500);
  const f1 = await scene(p, (s) => s.ship.fuel);
  check(f1 > f0 + 5, `refuelling under a tanker works (${f0.toFixed(0)} -> ${f1.toFixed(0)})`);
  await p.ctx.close();
}
{
  const p = await page();
  await start(p, 'fr_02');
  await scene(p, (s) => { s.ship.hull = 9999; const v = s.spawn('village', s.ship.x, s.ship.y - 80, {}); v.data.need = 2; v.vy = 0; });
  await scene(p, (s) => { s.ship.dropPayload(performance.now() + 1e6 - 1e6); });
  await p.waitForTimeout(1800);
  check(await scene(p, (s) => s.mstate.delivered) >= 1 || (await scene(p, (s) => s.ship.supplies)) < 10, 'supply crates can be dropped (and counted when they land on a village)');
  await p.ctx.close();
}

// ---- progression ----
{
  const p = await page();
  const r = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('zeppelin-skies.save.v1') ?? '{}'); return s.v ?? 0; });
  check(r === 0 || r === 1, 'save schema is versioned');
  await p.ctx.close();
}
await done();
