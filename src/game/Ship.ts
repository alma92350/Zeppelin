import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { type ShipStats } from '../systems/stats';
import { ensureShipTextures, shadowKey, shipTexKey } from '../art/ships';
import { EMBLEMS, TRAILS } from '../data/upgrades';
import { audio } from '../systems/audio';
import { save } from '../systems/save';
import type { InputState } from '../systems/input';
import type { MissionScene } from './MissionScene';

export type Payload = 'bomb' | 'supply' | 'water';

export class Ship {
  root: Phaser.GameObjects.Container;
  spr: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  shieldFx: Phaser.GameObjects.Image;
  private turrets: Phaser.GameObjects.Image[] = [];
  private emblem?: Phaser.GameObjects.Text;
  private trail?: Phaser.GameObjects.Particles.ParticleEmitter;

  vx = 0; vy = 0;
  hull: number; fuel: number; gas: number;
  ammo = { guns: 0, flak: 0, missiles: 0, bombs: 0 };
  supplies = 0; water = 0; cargo = 0; maxWater = 0;
  weaponIdx = 0; payloads: Payload[] = ['bomb']; payloadIdx = 0;
  altTarget: 0 | 1 | 2 = 0; alt = 0; // 0 = low, 1 = mid, 2 = high (continuous while changing altitude)
  shieldT = 0; shieldCd = 0; boostT = 0; invuln = 0; flash = 0; dead = false; magnetT = 0;
  private nextFire = 0; private nextBomb = 0; private tick = 0;
  private leaking = false;

  get x() { return this.root.x; } set x(v: number) { this.root.x = v; }
  get y() { return this.root.y; } set y(v: number) { this.root.y = v; }
  get layer(): 'low' | 'mid' | 'high' { return this.alt < 0.5 ? 'low' : this.alt < 1.5 ? 'mid' : 'high'; }
  get weapon() { return this.stats.weapons[this.weaponIdx % this.stats.weapons.length]; }
  get payload(): Payload { return this.payloads[this.payloadIdx % this.payloads.length]; }
  get scale() { return 1 + 0.1 * this.alt; }

  constructor(private scene: MissionScene, public stats: ShipStats, startFuel = 1) {
    const def = stats.def;
    ensureShipTextures(scene, def.id, save.livery);
    this.hull = stats.maxHull; this.fuel = stats.maxFuel * startFuel; this.gas = stats.maxGas;
    this.ammo = { ...stats.ammo };
    this.root = scene.add.container(GAME_W / 2, GAME_H * 0.72).setDepth(7);
    this.spr = scene.add.image(0, 0, shipTexKey(def.id, save.livery));
    this.shadow = scene.add.image(16, 24, shadowKey(def.id)).setDepth(1.4);
    this.shieldFx = scene.add.image(0, 0, 'shieldfx').setVisible(false).setScale(def.tex.h / 230 + 0.2, def.tex.h / 230 + 0.2);
    this.root.add(this.spr);
    for (let i = 0; i < stats.hardpoints; i++) {
      const hp = def.hardpoints[i];
      const t = scene.add.image(hp.x, hp.y, 'turret').setScale(hp.type === 'turret' ? 1.05 : 0.8);
      this.turrets.push(t); this.root.add(t);
    }
    const em = EMBLEMS.find((e) => e.id === save.emblem);
    if (em && em.id !== 'none') {
      this.emblem = scene.add.text(0, -8, em.icon, { fontFamily: 'serif', fontSize: '24px', color: '#ffffff', stroke: '#5a2f12', strokeThickness: 4 }).setOrigin(0.5);
      this.root.add(this.emblem);
    }
    this.root.add(this.shieldFx);
    const tr = TRAILS.find((t) => t.id === save.trail);
    if (tr && tr.id !== 'none') {
      this.trail = scene.add.particles(0, 0, 'spark', {
        lifespan: 700, speed: { min: 10, max: 30 }, scale: { start: 0.8, end: 0 }, alpha: { start: 0.8, end: 0 },
        tint: tr.color === -1 ? [0xff5a5a, 0xffa63a, 0xffe45c, 0x6bd16b, 0x3a8ee8, 0xc95bd1] : tr.color, frequency: 40, angle: { min: 80, max: 100 },
      }).setDepth(6);
    }
  }

  nextWeapon(d = 1) { const n = this.stats.weapons.length; this.weaponIdx = (this.weaponIdx + d + n) % n; audio.sfx('click'); }
  nextPayload() { this.payloadIdx = (this.payloadIdx + 1) % this.payloads.length; audio.sfx('click'); }
  /** world-space hit circles */
  circles() { const s = this.scale; return this.stats.def.body.map((b) => ({ x: this.x + b.x * s, y: this.y + b.y * s, r: b.r * s })); }
  hits(x: number, y: number, r: number) { return this.circles().some((c) => Math.hypot(c.x - x, c.y - y) < c.r + r); }
  get r() { return this.stats.def.body.reduce((m, b) => Math.max(m, b.r), 20); }

  update(dt: number, inp: InputState, time: number) {
    const st = this.stats;
    this.tick += dt;
    // altitude
    if (inp.altUp) this.stepAlt(1);
    if (inp.altDown) this.stepAlt(-1);
    const altSpeed = 1.8;
    this.alt += Math.sign(this.altTarget - this.alt) * Math.min(Math.abs(this.altTarget - this.alt), altSpeed * dt);
    // gas-starved ships sink
    const gasPct = this.gas / st.maxGas;
    if (gasPct < 0.3 && this.altTarget === 2) this.altTarget = 1; // gas-starved ships cannot reach the ceiling

    // thrust
    const noFuel = this.fuel <= 0;
    let speed = st.speed * (gasPct < 0.3 ? 0.85 : 1);
    if (this.boostT > 0) speed *= 1.7;
    if (noFuel) speed *= 0.25;
    if (this.scene.region.thinAir && this.layer === 'high') speed *= 0.85;
    const k = Math.min(1, dt * st.inertia * (this.boostT > 0 ? 1.6 : 1));
    const mag = Math.hypot(inp.move.x, inp.move.y);
    this.vx += (inp.move.x * speed - this.vx) * k + this.scene.windX * dt * 0.9 * (0.75 + 0.25 * this.alt); // winds blow harder higher up
    this.vy += (inp.move.y * speed - this.vy) * k;
    this.x = Phaser.Math.Clamp(this.x + this.vx * dt, 40, GAME_W - 40);
    this.y = Phaser.Math.Clamp(this.y + this.vy * dt, 120, GAME_H - 120);
    this.root.setAngle(this.vx * 0.05);
    const sc = this.scale; this.root.setScale(sc);
    this.root.setDepth(this.layer === 'high' ? 13.5 : this.layer === 'mid' ? 7.8 : 7);

    // shadow
    const off = 18 + 26 * this.alt;
    const sun = this.scene.sun, hm = 1 + 0.9 * this.alt; // shadow follows the sun / moon
    this.shadow.setPosition(this.x + sun.dx * hm, this.y + sun.dy * hm).setAngle(this.root.angle).setScale(1 + 0.02 * this.alt).setAlpha((0.8 - 0.25 * this.alt) * Math.min(1.3, sun.k));

    // fuel burn
    if (!noFuel) {
      let burn = st.burn * (0.45 + 0.55 * Math.min(1, mag + (this.boostT > 0 ? 1 : 0)));
      if (this.boostT > 0) burn *= 3;
      if (this.scene.region.thinAir && this.layer === 'high') burn *= 1.8;
      this.fuel = Math.max(0, this.fuel - burn * dt);
    }
    // gas leak (only when damaged)
    this.leaking = this.hull < st.maxHull * 0.4;
    if (this.leaking) this.gas = Math.max(0, this.gas - 0.6 * (1 - st.leakResist) * dt);
    if (this.gas <= 0) this.hurt(2 * dt, true, false, { type: 'gas' });
    // repairs
    if (st.repair > 0 && this.hull < st.maxHull) this.hull = Math.min(st.maxHull, this.hull + st.repair * dt);

    // timers
    this.shieldT = Math.max(0, this.shieldT - dt); this.shieldCd = Math.max(0, this.shieldCd - dt);
    this.boostT = Math.max(0, this.boostT - dt); this.invuln = Math.max(0, this.invuln - dt);
    this.magnetT = Math.max(0, this.magnetT - dt);
    this.shieldFx.setVisible(this.shieldT > 0).setAlpha(this.shieldT < 1 ? (Math.sin(this.tick * 30) > 0 ? 1 : 0.3) : 1);
    this.flash = Math.max(0, this.flash - dt);
    if (this.flash > 0) this.spr.setTint(0xff7a7a); else this.spr.clearTint();
    if (this.invuln > 0 && this.shieldT <= 0) this.root.setAlpha(Math.sin(this.tick * 40) > 0 ? 1 : 0.55); else this.root.setAlpha(1);
    this.trail?.setPosition(this.x, this.y + 70 * sc);

    // controls
    if (inp.weaponNext) this.nextWeapon(1);
    if (inp.weaponPrev) this.nextWeapon(-1);
    if (inp.payload) this.nextPayload();
    if (inp.specialPressed) this.useSpecial();
    if (inp.fire && time > this.nextFire) this.fire(time);
    if (inp.bomb && time > this.nextBomb) this.dropPayload(time);
  }

  /** Climb (+1) or descend (-1) one layer: low -> mid -> high. */
  stepAlt(d: 1 | -1) {
    const a = Math.max(0, Math.min(2, this.altTarget + d)) as 0 | 1 | 2;
    if (a === this.altTarget) return;
    if (a === 2 && this.gas / this.stats.maxGas < 0.3) return;
    this.altTarget = a; audio.sfx('click');
  }

  useSpecial() {
    const sp = this.stats.special; if (!sp || this.shieldCd > 0) return;
    if (sp === 'shield') { this.shieldT = 4; this.shieldCd = 18; audio.sfx('shield'); }
    else if (sp === 'boost') { if (this.fuel < 5) return; this.boostT = 2; this.shieldCd = 12; audio.sfx('boost'); }
    else if (sp === 'smoke') { this.scene.spawnSmoke(this.x, this.y + 40); this.shieldCd = 14; audio.sfx('drop'); }
  }
  get specialCd() { return this.shieldCd; }

  fire(time: number) {
    const st = this.stats; const w = this.weapon; const s = this.scene;
    if (w === 'guns') {
      if (this.ammo.guns <= 0) return;
      this.nextFire = time + st.fireInterval * 1000;
      this.ammo.guns -= 0.35;
      for (let i = 0; i < st.hardpoints; i++) {
        const hp = st.def.hardpoints[i]; const sc = this.scale;
        const px = this.x + hp.x * sc, py = this.y + hp.y * sc;
        if (hp.type === 'fore') s.addPBullet(px, py - 10, 0, -760, st.gunDmg);
        else if (hp.type === 'side') { const sgn = Math.sign(hp.x) || 1; s.addPBullet(px, py - 6, sgn * 190, -720, st.gunDmg * 0.8); }
        else { // auto-aimed turret
          const t = s.nearestFoe(px, py, 520, this.layer);
          if (t) { const a = Math.atan2(t.y - py, t.x - px); s.addPBullet(px, py, Math.cos(a) * 700, Math.sin(a) * 700, st.gunDmg * 0.7, { rot: a + Math.PI / 2 }); }
        }
      }
      audio.sfx('shoot'); s.mstate.shots++;
    } else if (w === 'flak') {
      if (this.ammo.flak <= 0) return;
      this.nextFire = time + 650; this.ammo.flak--;
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.1; s.addPBullet(this.x, this.y - 70 * this.scale, Math.cos(a) * 620, Math.sin(a) * 620, 0.8 * st.gunDmg, { tex: 'pellet', life: 0.5 }); }
      audio.sfx('flak'); s.mstate.shots++;
    } else if (w === 'missiles') {
      if (this.ammo.missiles <= 0) return;
      this.nextFire = time + 700; this.ammo.missiles--;
      for (const sx of [-1, 1]) s.addMissile(this.x + sx * 18, this.y - 40);
      audio.sfx('missile'); s.mstate.shots++;
    }
  }

  dropPayload(time: number) {
    const p = this.payload; const s = this.scene;
    if (p === 'bomb') {
      if (this.ammo.bombs <= 0) return;
      this.nextBomb = time + 700; this.ammo.bombs--; s.mstate.bombsUsed++;
      s.dropThing('bomb', this.x, this.y);
    } else if (p === 'supply') {
      if (this.supplies <= 0) return;
      this.nextBomb = time + 450; this.supplies--;
      s.dropThing('supply', this.x, this.y);
    } else if (p === 'water') {
      if (this.water <= 0) return;
      this.nextBomb = time + 350; this.water--;
      s.dropThing('water', this.x, this.y);
    }
  }

  /** Returns true if damage applied. `ignore` = environmental DOT that skips invulnerability frames. */
  lastHit: { type: string; who?: { fr: string; en: string } } = { type: 'unknown' };
  hurt(dmg: number, ignoreInvuln = false, fire = false, src?: { type: string; who?: { fr: string; en: string } }): boolean {
    if (this.dead) return false;
    if (this.shieldT > 0 || (this.stats.def.builtinShield && false)) return false;
    if (!ignoreInvuln && this.invuln > 0) return false;
    if (fire && this.stats.hydrogen) dmg *= 1.5;
    this.hull -= dmg; if (src) this.lastHit = src;
    this.scene.mstate.hullMin = Math.min(this.scene.mstate.hullMin, Math.max(0, this.hull / this.stats.maxHull));
    if (!ignoreInvuln) {
      this.invuln = 0.55; this.flash = 0.18; audio.sfx('hit'); this.scene.shake(0.006, 120);
      if (Math.random() < 0.3 * (1 - this.stats.leakResist)) this.gas = Math.max(0, this.gas - Phaser.Math.Between(3, 9));
    }
    if (this.hull <= 0) { this.hull = 0; this.dead = true; }
    return true;
  }

  heal(n: number) { this.hull = Math.min(this.stats.maxHull, this.hull + n); this.gas = Math.min(this.stats.maxGas, this.gas + n * 0.5); }
  addFuel(n: number) { this.fuel = Math.min(this.stats.maxFuel, this.fuel + n); }
  addAmmo() {
    const s = this.stats;
    this.ammo.guns = Math.min(s.ammo.guns, this.ammo.guns + s.ammo.guns * 0.4);
    this.ammo.flak = Math.min(s.ammo.flak, this.ammo.flak + s.ammo.flak * 0.35);
    this.ammo.missiles = Math.min(s.ammo.missiles, this.ammo.missiles + Math.ceil(s.ammo.missiles * 0.3));
    this.ammo.bombs = Math.min(s.ammo.bombs, this.ammo.bombs + Math.ceil(s.ammo.bombs * 0.35));
  }

  destroy() { this.root.destroy(); this.shadow.destroy(); this.trail?.destroy(); }
}
