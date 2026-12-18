import Phaser from 'phaser';
import { GAME_H, GAME_W, SCROLL_BASE } from '../core/constants';
import { bus } from '../core/bus';
import { ensureGround } from '../art/textures';
import { KINDS, PICKUPS, type KindDef, type Layer } from '../data/entities';
import { regionById } from '../data/regions';
import { missionById } from '../data/missions';
import type { Mission, Region } from '../data/types';
import { audio } from '../systems/audio';
import { InputManager, type InputState } from '../systems/input';
import { computeStats } from '../systems/stats';
import { settings } from '../systems/settings';
import { Lighting } from './lighting';
import type { Tod } from '../data/types';
import { freeTod, type FreePhase } from '../data/timeofday';
import { Ship } from './Ship';
import { AI } from './ai';
import { spawnBoss } from './boss';
import { newMState, type MState } from './state';
import { Runner, evalObjective, evaluateResult } from './runner';
import { Hud } from './hud';
import { t, tt } from '../i18n';
import { save } from '../systems/save';

export interface Ent {
  id: number; kind: string; def: KindDef; spr: Phaser.GameObjects.Image; shadow?: Phaser.GameObjects.Image; marker?: Phaser.GameObjects.Image;
  x: number; y: number; vx: number; vy: number; hp: number; maxHp: number; t: number; dead: boolean;
  data: Record<string, any>; fireT: number; flash: number; layer: Layer; frame: number; fa: number; scale: number;
}
interface Bullet { spr: Phaser.GameObjects.Image; x: number; y: number; vx: number; vy: number; dmg: number; life: number; layer: Layer; kind: 'p' | 'e' | 'm'; src?: { fr: string; en: string }; target?: Ent | null; pierce?: boolean }
interface Pickup { spr: Phaser.GameObjects.Image; kind: string; x: number; y: number; t: number; vy: number }
interface Drop { spr: Phaser.GameObjects.Image; x: number; y: number; t: number; dur: number; type: 'bomb' | 'supply' | 'water' }
interface Checkpoint { dist: number; snap: { hull: number; fuel: number; gas: number; ammo: Ship['ammo']; supplies: number; water: number; cargo: number }; ms: MState }

let uid = 1;
const BOSS_REWARD: Record<string, number> = { baron: 150, eagle: 200, leviathan: 250, condor: 300, train: 400, kaiser: 500, colossus: 550, bear: 600, icebreaker: 650, tiger: 800 };

export class MissionScene extends Phaser.Scene {
  mission!: Mission; region!: Region; ship!: Ship; inp!: InputManager; runner!: Runner; hud!: Hud;
  mstate!: MState;
  ents: Ent[] = []; private bullets: Bullet[] = []; private pickups: Pickup[] = []; private drops: Drop[] = [];
  private bg!: Phaser.GameObjects.TileSprite; private clouds: Phaser.GameObjects.Image[] = [];
  private fx!: Phaser.GameObjects.Particles.ParticleEmitter;
  private smokes: { spr: Phaser.GameObjects.Image; x: number; y: number; t: number }[] = [];
  private hose!: Phaser.GameObjects.Image;
  private walls!: Phaser.GameObjects.Graphics;
  private overlay!: Phaser.GameObjects.Rectangle; private flashRect!: Phaser.GameObjects.Rectangle; private tintRect!: Phaser.GameObjects.Rectangle;
  private rain: Phaser.GameObjects.Rectangle[] = [];
  lighting!: Lighting;
  private craters: { spr: Phaser.GameObjects.Image; y: number; age: number }[] = [];

  distance = 0; scroll = SCROLL_BASE; windX = 0; private windTarget = 0;
  ffPhase: FreePhase = 'war';
  /** free flight: make sure the airship can drop supply crates */
  grantSupplies(n: number) { const s = this.ship; if (!s.payloads.includes('supply')) s.payloads.push('supply'); s.supplies = Math.max(s.supplies, n); }
  weather = { type: 'clear', intensity: 0, target: 0 };
  corridor: { from: number; to: number; left: number; right: number }[] = [];
  grace = 0; paused = false; ended = false; won = false; private endTimer = 0; private winTimer = -1;
  checkpoint?: Checkpoint; private startCheckpoint?: Checkpoint;
  assist = 1; difficulty = 1;
  private lastInp!: InputState; private nextCloud = 0; private alarmT = 0; private threat = 0; private refuelT = 0; private lightningT = 8;
  private quality = 1; private fpsAvg = 60; private fpsT = 0;
  private payloadCaps = { water: 0 };
  deaths = 0;
  boardTarget: Ent | null = null; private boardHint!: Phaser.GameObjects.Text; private boardKind: 'grapple' | 'corridor' = 'grapple'; private boarding = false;

  constructor() { super('Mission'); }

  init(data: { missionId: string; checkpoint?: Checkpoint; deaths?: number }) {
    this.mission = missionById(data.missionId);
    this.region = regionById(this.mission.region);
    // ignore a checkpoint that cannot belong to this mission (e.g. recorded past its end)
    const cp = data.checkpoint as Checkpoint | undefined;
    this.startCheckpoint = cp && cp.dist >= 0 && cp.dist < this.mission.length * 0.95 ? cp : undefined;
    this.deaths = data.deaths ?? 0;
  }

  create() {
    const m = this.mission; const r = this.region;
    this.ents = []; this.bullets = []; this.pickups = []; this.drops = []; this.clouds = []; this.smokes = []; this.rain = []; this.craters = [];
    this.ended = false; this.won = false; this.paused = false; this.winTimer = -1;
    // Phaser reuses this scene object between missions: reset every per-run field here.
    this.distance = 0; this.scroll = SCROLL_BASE; this.checkpoint = undefined; this.endTimer = 0; this.nextCloud = 0; this.alarmT = 0; this.threat = 0; this.refuelT = 0; this.lightningT = 8;
    this.boardTarget = null; this.boarding = false; this.fpsT = 0; this.corridor = [];
    this.mstate = newMState(); this.windX = 0; this.windTarget = (r.baseWind ?? 0) * 0.4;
    this.weather = { type: 'clear', intensity: 0, target: 0 }; this.corridor = []; this.ffPhase = 'war';
    this.assist = this.deaths >= 3 ? 0.8 : 1;
    this.difficulty = { casual: 0.75, standard: 1, ace: 1.3 }[settings.difficulty];
    this.setupQuality();

    const gkey = ensureGround(this, r.id);
    this.bg = this.add.tileSprite(0, 0, GAME_W, GAME_H, gkey).setOrigin(0).setDepth(0);
    this.walls = this.add.graphics().setDepth(1.2);
    this.hose = this.add.image(0, 0, 'hose').setOrigin(0.5, 0).setDepth(6).setVisible(false);
    this.fx = this.add.particles(0, 0, 'spark', { emitting: false, lifespan: { min: 300, max: 700 }, speed: { min: 50, max: 300 }, scale: { start: 1.3, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xffe45c, 0xffa63a, 0xff5a3a, 0xffffff], blendMode: 'ADD' }).setDepth(15);
    this.tintRect = this.add.rectangle(0, 0, GAME_W, GAME_H, r.tint ?? 0xffffff, r.tintAlpha ?? 0).setOrigin(0).setDepth(18);
    this.overlay = this.add.rectangle(0, 0, GAME_W, GAME_H, 0xdfe8ee, 0).setOrigin(0).setDepth(19);
    this.flashRect = this.add.rectangle(0, 0, GAME_W, GAME_H, 0xffffff, 0).setOrigin(0).setDepth(40);
    this.lighting = new Lighting(this); this.lighting.set(this.todAt(this.startCheckpoint?.dist ?? 0), true);
    for (let i = 0; i < 50; i++) this.rain.push(this.add.rectangle(0, 0, 2, 22, 0xcfe6ff, 0.5).setDepth(17).setVisible(false));

    const stats = computeStats();
    this.ship = new Ship(this, stats, m.startFuel ?? 1);
    this.grace = 3; this.ship.invuln = 3; // short safe start: no enemy fire, no damage
    this.ship.payloads = ['bomb'];
    if (m.payload === 'supply') { this.ship.payloads.push('supply'); this.ship.supplies = m.supplies ?? 10; this.ship.payloadIdx = 1; }
    if (m.payload === 'water') { this.ship.payloads.push('water'); this.ship.maxWater = m.water ?? 6; this.ship.water = this.ship.maxWater; this.ship.payloadIdx = 1; }
    this.ship.cargo = m.cargoStart ?? 0;
    for (let i = 0; i < stats.def.wingmen; i++) this.spawn('ally', GAME_W / 2, GAME_H * 0.8, { slot: i, persistent: true });

    this.inp = new InputManager(this);
    if (settings.autoFire !== null) this.inp.autoFire = settings.autoFire;
    this.hud = new Hud(this);
    this.boardHint = this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: '#fff', stroke: '#0b2a4a', strokeThickness: 5, fontStyle: 'bold' }).setOrigin(0.5).setDepth(30);
    this.boarding = false; this.boardTarget = null;
    bus.off('boarding:done'); bus.on('boarding:done', this.onBoardDone, this);
    this.runner = new Runner(this, m);
    this.cameras.main.setBackgroundColor('#0b2a4a');

    this.input.keyboard?.on('keydown-ESC', () => { /* handled via input edge */ });
    this.game.events.on(Phaser.Core.Events.BLUR, this.onBlur, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { bus.off('boarding:done', this.onBoardDone, this); this.game.events.off(Phaser.Core.Events.BLUR, this.onBlur, this); audio.stopAllLoops(); bus.emit('mission:shutdown'); });

    // start / resume from checkpoint
    if (this.startCheckpoint) {
      const c = this.startCheckpoint; this.distance = c.dist; this.mstate = { ...c.ms, hullMin: 1 };
      const sh = this.ship; sh.hull = Math.max(c.snap.hull, sh.stats.maxHull * 0.6); sh.fuel = Math.max(c.snap.fuel, sh.stats.maxFuel * 0.5); sh.gas = Math.max(c.snap.gas, sh.stats.maxGas * 0.7);
      sh.ammo = { ...c.snap.ammo }; sh.supplies = c.snap.supplies; sh.water = c.snap.water; sh.cargo = c.snap.cargo; this.checkpoint = c;
    }
    this.runner.start(this.distance);
    this.spawnCloud(true);
    audio.playSong(r.id === 'x' ? 'menu' : r.song);
    audio.loop('engine', true);
    if (r.ambient !== 'none') audio.loop(r.ambient, true);
    this.cameras.main.fadeIn(350, 11, 42, 74);
    bus.emit('mission:start', m);
  }

  private onBlur() { if (!this.ended) this.setPaused(true); }
  private setupQuality() {
    const q = settings.quality; this.quality = q === 'low' ? 0.4 : q === 'medium' ? 0.7 : 1;
  }

  setPaused(p: boolean) {
    if (this.ended) return;
    this.paused = p; bus.emit('mission:paused', p);
    if (p) { audio.loopLevel('engine', 0); } 
  }

  /** Time of day in force at a given distance: mission start value, then any scripted 'tod' events passed. */
  private todAt(dist: number): Tod {
    if (this.mission.endless) return freeTod(dist);
    let tod: Tod = this.mission.tod ?? (this.mission.night ? 'night' : 'day');
    for (const ev of this.mission.script) if (ev.do === 'tod' && ev.at <= dist && ev.type) tod = ev.type as Tod;
    return tod;
  }
  setTod(t: Tod) { this.lighting.set(t); }
  get sun() { return this.lighting.sun; }
  get groundScroll() { return this.bg.tilePositionY; }

  spawnBoss(id: string) { spawnBoss.call(this, id); }

  // ======================= spawning =======================
  spawn(kind: string, x: number, y?: number, opts: Record<string, any> = {}): Ent {
    const def = KINDS[kind];
    const texs = Array.isArray(def.tex) ? def.tex : [def.tex];
    const texKey = def.tex === 'balloon0' ? 'balloon' + Phaser.Math.Between(0, 3) : texs[0];
    const spr = this.add.image(x, 0, texKey);
    const scale = (def.scale ?? 1) * (opts.scale ?? 1);
    spr.setScale(scale);
    const yy = y ?? (def.ground ? -(spr.displayHeight / 2) - 20 : -(spr.displayHeight / 2) - 30);
    spr.y = yy;
    const high = def.layer === 'high';
    spr.setDepth(def.ground ? 2 : high ? 12 : def.layer === 'mid' ? 6.5 + (def.big ? 0.2 : 0) : 6 + (def.big ? 0.2 : 0));
    if (def.zone === 'fog' || def.zone === 'dust') spr.setDepth(16).setAlpha(0.8);
    let shadow: Phaser.GameObjects.Image | undefined;
    if (!def.ground && !def.noShadow && this.quality > 0.5) {
      shadow = this.add.image(x + 14, yy + 20, texKey).setTint(0x000000).setAlpha(0.22).setScale(scale).setDepth(1.5);
    }
    const hpMul = def.faction === 'foe' ? this.assist * this.difficulty : 1;
    const e: Ent = { id: uid++, kind, def, spr, shadow, x, y: yy, vx: opts.vx ?? 0, vy: opts.vy ?? 0, hp: Math.max(1, Math.round(def.hp * hpMul)), maxHp: 0, t: 0, dead: false,
      data: { ...opts }, fireT: def.fire ? (def.fire.delay ?? 0.6 + Math.random()) : 99, flash: 0, layer: def.layer, frame: 0, fa: 0, scale };
    e.maxHp = e.hp;
    if (settings.colorBlind && !def.decor && !def.zone && def.hp < 900 && def.r > 0) e.marker = this.add.image(x, yy, def.faction === 'foe' ? 'marker_foe' : def.faction === 'friend' ? 'marker_friend' : 'marker_neutral').setDepth(9).setAlpha(0.95);
    if (kind === 'balloon') e.spr.setTexture('balloon' + Phaser.Math.Between(0, 3));
    this.ents.push(e);
    return e;
  }

  addPBullet(x: number, y: number, vx: number, vy: number, dmg: number, o: { tex?: string; life?: number; rot?: number } = {}) {
    const spr = this.add.image(x, y, o.tex ?? 'bullet').setDepth(8);
    spr.setRotation(o.rot ?? Math.atan2(vy, vx) + Math.PI / 2);
    this.bullets.push({ spr, x, y, vx, vy, dmg, life: o.life ?? 1.6, layer: this.ship.layer, kind: 'p' });
  }
  addMissile(x: number, y: number) {
    const spr = this.add.image(x, y, 'missile').setDepth(8);
    const target = this.nearestFoe(x, y - 100, 700, this.ship.layer, true);
    this.bullets.push({ spr, x, y, vx: (Math.random() - 0.5) * 120, vy: -300, dmg: 6, life: 3, layer: this.ship.layer, kind: 'm', target });
  }
  addEBullet(x: number, y: number, vx: number, vy: number, dmg: number, src?: { fr: string; en: string }) {
    const spr = this.add.image(x, y, 'ebullet').setDepth(9);
    this.bullets.push({ spr, x, y, vx, vy, dmg, life: 5, layer: 'both', kind: 'e', src });
  }

  enemyFire(e: Ent) {
    const f = e.def.fire!; const p = this.ship;
    const liner = this.ents.find((q) => q.kind === 'liner' && !q.dead);
    const tg = liner && Math.random() < 0.55 ? liner : p;
    const base = Math.atan2(tg.y - e.y, tg.x - e.x);
    const dmg = f.dmg * this.assist * (this.difficulty >= 1 ? this.difficulty : this.difficulty * 1.2);
    const angles: number[] = [];
    if (f.mode === 'aimed') { const n = f.n ?? 1; for (let i = 0; i < n; i++) angles.push(base + (n > 1 ? (i - (n - 1) / 2) * (f.spread ?? 0.2) : 0)); }
    else if (f.mode === 'straight') angles.push(Math.PI / 2);
    else if (f.mode === 'spread') { const n = f.n ?? 3; for (let i = 0; i < n; i++) angles.push(base + (i - (n - 1) / 2) * (f.spread ?? 0.3)); }
    else for (let i = 0; i < (f.n ?? 8); i++) angles.push((i / (f.n ?? 8)) * Math.PI * 2);
    for (const a of angles) this.addEBullet(e.x, e.y + (e.def.ground ? 0 : 10), Math.cos(a) * f.speed, Math.sin(a) * f.speed, dmg, e.def.name);
    audio.sfx('tick');
  }

  nearestFoe(x: number, y: number, maxD: number, layer: Layer | 'low' | 'high', ground?: boolean): Ent | null {
    let best: Ent | null = null; let bd = maxD;
    for (const e of this.ents) {
      if (e.dead || e.def.faction !== 'foe' || e.def.decor) continue;
      if (!ground && e.def.ground) continue;
      if (e.y < -20 || e.y > GAME_H) continue;
      if (layer !== 'both' && e.layer !== 'both' && e.layer !== layer) continue;
      const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  spawnPickup(kind: string, x: number, y: number) {
    const def = PICKUPS[kind]; if (!def) return;
    const spr = this.add.image(x, y, def.tex).setDepth(6.5);
    this.tweens.add({ targets: spr, scale: { from: 0.9, to: 1.12 }, duration: 500, yoyo: true, repeat: -1 });
    this.pickups.push({ spr, kind, x, y, t: 0, vy: 0 });
  }

  spawnSmoke(x: number, y: number) {
    const spr = this.add.image(x, y, 'smoke').setDepth(9).setScale(2.4).setAlpha(0.8);
    this.smokes.push({ spr, x, y, t: 5 });
  }

  // ======================= effects =======================
  explode(x: number, y: number, size = 1) {
    const n = Math.round(14 * size * this.quality) + 3;
    this.fx.emitParticleAt(x, y, n); this.lighting?.flash(x, y, size);
    const ring = this.add.circle(x, y, 10 * size, 0xffa63a, 0.8).setDepth(14);
    this.tweens.add({ targets: ring, scale: 4 * size, alpha: 0, duration: 380, ease: 'Cubic.out', onComplete: () => ring.destroy() });
    audio.sfx(size > 1.6 ? 'bigExplode' : 'explode');
    if (size > 1.2) this.shake(0.008 * Math.min(2, size), 200);
  }
  /** Ground impact of a bomb: shockwave, dust, flying debris and a lasting crater (water splash at sea). */
  private bombBlast(x: number, y: number) {
    const onLake = this.ents.some((e) => !e.dead && e.def.zone === 'lake' && Math.hypot(e.x - x, e.y - y) < e.def.r);
    const sea = this.region.id.replace(/^p_/, '') === 'atlantic' || onLake;
    const wave = this.add.circle(x, y, 14, 0xffffff, 0).setStrokeStyle(4, sea ? 0xcdeaff : 0xfff2c8, 0.9).setDepth(14);
    this.tweens.add({ targets: wave, scale: 6, alpha: 0, duration: 420, ease: 'Cubic.out', onComplete: () => wave.destroy() });
    const flash = this.add.circle(x, y, 30, 0xffffff, 0.9).setDepth(14);
    this.tweens.add({ targets: flash, scale: 2.2, alpha: 0, duration: 160, onComplete: () => flash.destroy() });
    const puffs = Math.round(8 * Math.max(0.5, this.quality));
    for (let i = 0; i < puffs; i++) {
      const a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 40;
      const p = this.add.circle(x, y, 10 + Math.random() * 10, sea ? 0xe4f4ff : 0x6b5238, 0.7).setDepth(6);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 10, scale: 2.2, alpha: 0, duration: 900 + Math.random() * 500, ease: 'Cubic.out', onComplete: () => p.destroy() });
    }
    if (sea) {
      audio.sfx('splash');
      const ring = this.add.circle(x, y, 10, 0xffffff, 0).setStrokeStyle(3, 0xffffff, 0.8).setDepth(2);
      this.tweens.add({ targets: ring, scale: 7, alpha: 0, duration: 1400, onComplete: () => ring.destroy() });
      return;
    }
    const deb = Math.round(10 * Math.max(0.5, this.quality));
    for (let i = 0; i < deb; i++) {
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      const q = this.add.image(x, y, 'debris').setDepth(14).setScale(0.6 + Math.random()).setAngle(Math.random() * 360);
      this.tweens.add({ targets: q, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 30, angle: q.angle + 400, alpha: 0, duration: 520 + Math.random() * 300, ease: 'Quad.out', onComplete: () => q.destroy() });
    }
    while (this.craters.length >= 14) this.craters.shift()!.spr.destroy();
    const spr = this.add.image(x, y, 'crater').setDepth(0.6).setScale(0.2).setAlpha(0.95).setAngle(Math.random() * 360);
    this.tweens.add({ targets: spr, scale: 0.85 + Math.random() * 0.2, duration: 220, ease: 'Back.out' });
    this.craters.push({ spr, y, age: 0 });
  }
  shake(i: number, ms: number) { if (!settings.reduceMotion) this.cameras.main.shake(ms, i); }
  popup(text: string, x: number, y: number, color = '#ffe45c', size = 20) {
    const tx = this.add.text(x, y, text, { fontFamily: 'system-ui, sans-serif', fontSize: `${size}px`, color, stroke: '#0b2a4a', strokeThickness: 5, fontStyle: 'bold' }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: tx, y: y - 46, alpha: 0, duration: 900, ease: 'Cubic.out', onComplete: () => tx.destroy() });
  }
  lightning() {
    if (settings.flashLimiter || settings.reduceMotion) this.flashRect.setAlpha(0.18); else this.flashRect.setAlpha(0.7);
    this.tweens.add({ targets: this.flashRect, alpha: 0, duration: 260 });
    audio.sfx('thunder');
  }
  toast(who: string, text: string) { bus.emit('toast', { who, text }); this.hud.toast(who, text); }

  multiplier() { return (1 + 0.25 * Math.min(8, Math.floor(this.mstate.combo / 3))) * (this.mstate.multT > 0 ? 2 : 1); }
  addStars(n: number, x?: number, y?: number, quiet = false) {
    const v = Math.max(0, Math.round(n * this.multiplier()));
    this.mstate.stars += v;
    if (x !== undefined && !quiet) this.popup(`+${v}`, x, y!, '#ffe45c', 18);
    if (v >= 5) audio.sfx('star');
  }

  // ======================= damage =======================
  damageEnt(e: Ent, dmg: number, by: 'bullet' | 'bomb' | 'missile' | 'water' | 'ram' | 'ally' | 'enemy' = 'bullet') {
    if (e.dead || e.def.indestructible) return;
    e.hp -= dmg; e.flash = 0.1; this.mstate.hits++;
    if (e.def.faction === 'neutral' && e.def.civilian && by !== 'ally') { /* penalty applied on kill */ }
    if (e.hp <= 0) this.killEnt(e, by);
    else audio.sfx('tick');
  }

  killEnt(e: Ent, by: string) {
    if (e.dead) return; e.dead = true;
    const d = e.def; const ms = this.mstate;
    this.explode(e.x, e.y, d.big ? 2.2 : d.faction === 'neutral' && !d.civilian ? 0.5 : 1);
    if (d.faction === 'foe') {
      if (e.kind !== 'fire') { ms.kills[e.kind] = (ms.kills[e.kind] ?? 0) + 1; ms.killsAny++; }
      ms.combo++; ms.comboT = 3.5;
      this.addStars(d.stars, e.x, e.y);
      this.xpGain += d.xp;
      for (const [k, chance] of d.drops ?? []) if (Math.random() < chance) { this.spawnPickup(k, e.x + Phaser.Math.Between(-14, 14), e.y + Phaser.Math.Between(-10, 10)); }
      if (e.kind === 'fire') { ms.fires++; audio.sfx('splash'); this.popup('💧', e.x, e.y, '#fff', 26); }
    } else if (d.faction === 'friend') {
      if (e.kind === 'liner') ms.protectLost = true;
      if (by === 'bullet' || by === 'bomb' || by === 'missile') { ms.friendlyHits++; this.popup(t('friendlyFire'), e.x, e.y, '#ff6a6a', 18); this.addStars(-5, e.x, e.y); }
    } else {
      if (d.civilian) { ms.civilianHits++; this.popup(t('civilian'), e.x, e.y - 14, '#ff8a6a', 16); this.addStars(-3, e.x, e.y + 8, true); }
      else if (d.rare) { ms.rareHits++; this.popup(t('rare'), e.x, e.y - 14, '#ff8a6a', 16); }
      else for (const [k, c] of d.drops ?? []) if (Math.random() < c) this.spawnPickup(k, e.x, e.y);
      if (d.stars) this.addStars(d.stars, e.x, e.y);
    }
    if (e.data.isBoss) {
      ms.bossDead = true; this.hud.setBoss('', 0, false);
      for (let i = 0; i < 7; i++) this.time.delayedCall(i * 160, () => this.explode(e.x + Phaser.Math.Between(-70, 70), e.y + Phaser.Math.Between(-50, 50), 2.4));
      for (let i = 0; i < 12; i++) this.spawnPickup(i % 4 === 0 ? 'star25' : 'star5', e.x + Phaser.Math.Between(-120, 120), e.y + Phaser.Math.Between(-40, 60));
      this.addStars(BOSS_REWARD[e.data.boss] ?? 200, e.x, e.y); this.cameras.main.flash(300, 255, 255, 255);
      audio.setIntensity(0.2);
    }
    bus.emit('kill', e);
    this.removeEnt(e);
  }
  xpGain = 0;

  private removeEnt(e: Ent) { e.dead = true; e.spr.destroy(); e.shadow?.destroy(); e.marker?.destroy(); }

  // ======================= drops (bomb / supply / water) =======================
  dropThing(type: 'bomb' | 'supply' | 'water', x: number, y: number) {
    const tex = type === 'bomb' ? 'bombSprite' : type === 'supply' ? 'crate' : 'water';
    const spr = this.add.image(x, y, tex).setDepth(7).setScale(1.4);
    audio.sfx(type === 'bomb' ? 'bombDrop' : 'tick');
    this.drops.push({ spr, x, y, t: 0, dur: type === 'bomb' ? 0.75 : 0.65, type });
  }
  private landDrop(d: Drop) {
    const { x, y } = d;
    if (d.type === 'bomb') {
      this.explode(x, y, 1.5); this.bombBlast(x, y);
      for (const e of this.ents) if (!e.dead && e.def.ground && !e.def.decor && !e.def.zone && !e.def.indestructible && Math.hypot(e.x - x, e.y - y) < 72 + e.def.r * 0.6) this.damageEnt(e, 10, 'bomb');
      // fires get put out only by water; bombs on lakes splash
    } else if (d.type === 'supply') {
      audio.sfx('drop');
      let hit = false;
      for (const e of this.ents) if (!e.dead && e.def.zone === 'village') {
        const dd = Math.hypot(e.x - x, e.y - y);
        if (dd < e.def.r + 36) {
          hit = true;
          const need = e.data.need ?? 2; e.data.got = (e.data.got ?? 0) + 1;
          this.mstate.delivered++; this.addStars(dd < e.def.r * 0.5 ? 5 : 3, x, y);
          this.popup(`${e.data.got}/${need}`, e.x, e.y - 40, '#7dffb0', 18);
          if (e.data.got >= need) { e.spr.setTint(0xb8ffcf); }
          break;
        }
      }
      if (!hit) { this.popup(t('missed'), x, y, '#ffb3b3', 16); }
      const c = this.add.image(x, y, 'crate').setDepth(2).setScale(0.8); this.tweens.add({ targets: c, alpha: 0, duration: 1600, onComplete: () => c.destroy() });
    } else {
      audio.sfx('splash');
      const sp = this.add.circle(x, y, 8, 0x5cb8f2, 0.6).setDepth(3);
      this.tweens.add({ targets: sp, scale: 8, alpha: 0, duration: 500, onComplete: () => sp.destroy() });
      for (const e of this.ents) if (!e.dead && e.def.zone === 'fire' && Math.hypot(e.x - x, e.y - y) < 64 + e.def.r * 0.5) this.damageEnt(e, 1, 'water');
    }
  }

  // ======================= main loop =======================
  update(time: number, delta: number) {
    const dt0 = Math.min(delta, 50) / 1000;
    this.ship.shadow.setVisible(true);
    this.inp.shipPos = { x: this.ship.x, y: this.ship.y };
    const inp = this.lastInp = this.inp.read();
    if (inp.pausePressed && !this.ended) { this.setPaused(!this.paused); }
    this.hud.update(dt0, inp);
    if (this.paused || this.ended) { if (this.ended) this.endTimer += dt0; return; }
    this.grace = Math.max(0, this.grace - dt0);
    const dt = dt0;
    // perf auto quality
    this.fpsT += dt; if (this.fpsT > 1) { this.fpsT = 0; this.fpsAvg = this.game.loop.actualFps; if (settings.quality === 'auto') { if (this.fpsAvg < 40 && this.quality > 0.4) this.quality -= 0.3; } }

    const ship = this.ship; const ms = this.mstate;
    ms.time += dt; ms.comboT -= dt; if (ms.comboT <= 0) ms.combo = 0; ms.multT = Math.max(0, ms.multT - dt);

    // wind eased
    this.windX += (this.windTarget - this.windX) * Math.min(1, dt * 0.8);
    this.weather.intensity += (this.weather.target - this.weather.intensity) * Math.min(1, dt * 0.6);

    ship.update(dt, inp, time);

    // scroll speed
    let boost = 1;
    for (const e of this.ents) if (e.def.zone === 'thermal' && !e.dead && Math.hypot(e.x - ship.x, e.y - ship.y) < e.def.r + 50) boost = 1.55;
    const noFuel = ship.fuel <= 0;
    this.scroll = SCROLL_BASE * boost * (1 - ship.vy / (ship.stats.speed * 2.4)) * (ship.boostT > 0 ? 1.4 : 1) * (noFuel ? 0.4 : 1);
    this.distance += this.scroll * dt; ms.distance = this.distance;
    this.bg.tilePositionY -= this.scroll * dt;
    for (let i = this.craters.length - 1; i >= 0; i--) { const c = this.craters[i]; c.y += this.scroll * dt; c.age += dt; c.spr.y = c.y; if (c.age > 25) c.spr.setAlpha(Math.max(0, 0.95 - (c.age - 25) / 10)); if (c.y > GAME_H + 80 || c.age > 35) { c.spr.destroy(); this.craters.splice(i, 1); } }

    this.runner.update(dt);
    this.updateEnts(dt);
    this.updateBullets(dt);
    this.updateDrops(dt);
    this.updatePickups(dt);
    this.updateZones(dt);
    this.updateCorridor(dt);
    this.updateWeather(dt);
    this.updateClouds(dt, time);
    this.lighting.update(dt);
    this.updateSmokes(dt);
    this.shipCollisions(dt);
    this.updateBoarding(inp);
    this.updateAudio(dt);
    this.checkEnd(dt);
  }

  // ---------- entities ----------
  private updateEnts(dt: number) {
    const ship = this.ship; let threat = 0;
    for (let i = this.ents.length - 1; i >= 0; i--) {
      const e = this.ents[i]; if (e.dead) { this.ents.splice(i, 1); continue; }
      e.t += dt;
      AI[e.def.ai]?.(e, dt, this);
      e.x += e.vx * dt; e.y += e.vy * dt + (e.def.ground ? this.scroll * dt : (e.def.ai === 'drift' || e.def.ai === 'flock' ? this.scroll * 0.35 * dt : 0));
      if (e.def.ground && (e.def.ai === 'static')) { /* world-fixed */ }
      e.spr.setPosition(e.x, e.y); e.marker?.setPosition(e.x, e.y - e.def.r * e.scale - 12);
      if (!e.def.ground && (e.vx || e.vy) && ['swoop', 'strafe', 'chase', 'flock', 'ally'].includes(e.def.ai)) {
        const target = Math.atan2(e.vy, e.vx) + Math.PI / 2; e.fa = Phaser.Math.Angle.RotateTo(e.fa, target, 4 * dt); e.spr.setRotation(e.fa);
      } else if (e.def.ai === 'convoy') e.spr.setRotation(0);
      if (e.shadow) { const lh = e.layer === 'high' ? 2.2 : e.layer === 'mid' ? 1.5 : 1; e.shadow.setPosition(e.x + this.sun.dx * 1.2 * lh, e.y + this.sun.dy * 1.1 * lh).setRotation(e.spr.rotation).setAlpha(0.22 * this.sun.k); e.shadow.setTexture(e.spr.texture.key); }
      // animation frames
      if (Array.isArray(e.def.tex) && e.def.tex.length > 1 && e.def.fps) { const f = Math.floor(e.t * e.def.fps) % e.def.tex.length; if (f !== e.frame) { e.frame = f; e.spr.setTexture(e.def.tex[f]); } }
      if (e.flash > 0) { e.flash -= dt; e.spr.setTint(0xffffff); } else e.spr.clearTint();
      if (e.data.fed) e.spr.setTint(0xb8ffcf);
      // alpha for far/high layers
      // things flying in another altitude band than the player look slightly faded (depth cue)
      if (!e.def.zone && !e.def.ground && e.layer !== 'both') { const li = e.layer === 'low' ? 0 : e.layer === 'mid' ? 1 : 2; e.spr.setAlpha(1 - 0.22 * Math.min(1, Math.abs(li - ship.alt))); }
      else if (e.layer === 'high' && ship.layer !== 'high') e.spr.setAlpha(e.def.zone === 'storm' ? 0.95 : 1);
      // firing
      if (e.def.fire && e.def.faction === 'foe' && e.fireT !== 99) {
        const onScreen = e.y > 10 && e.y < GAME_H - 80 && e.x > -20 && e.x < GAME_W + 20;
        const inRange = !e.def.fire.range || Math.hypot(ship.x - e.x, ship.y - e.y) < e.def.fire.range;
        e.fireT -= dt;
        if (e.fireT <= 0 && onScreen && inRange && !e.data.disabled && this.grace <= 0) { this.enemyFire(e); e.fireT = e.def.fire.rate * (0.8 + Math.random() * 0.5) / this.difficulty; }
      }
      // allies shoot
      if (e.def.ai === 'ally' && e.def.fire) {
        e.fireT -= dt; const tg = e.data.target as Ent | null;
        if (e.fireT <= 0 && tg && !tg.dead) { const a = Math.atan2(tg.y - e.y, tg.x - e.x); this.bullets.push({ spr: this.add.image(e.x, e.y, 'bullet').setDepth(8).setRotation(a + Math.PI / 2).setTint(0x7fd0ff), x: e.x, y: e.y, vx: Math.cos(a) * e.def.fire.speed, vy: Math.sin(a) * e.def.fire.speed, dmg: e.def.fire.dmg, life: 1.2, layer: 'both', kind: 'p' }); e.fireT = e.def.fire.rate; }
      }
      if (e.def.faction === 'foe' && !e.def.ground && !e.def.decor && e.y > -60 && e.y < GAME_H) threat++;
      // cull
      const persistent = e.data.persistent;
      if (!persistent && (e.y > GAME_H + 320 || e.y < -760 || e.x < -340 || e.x > GAME_W + 340)) { if (e.kind === 'liner') this.mstate.protectLost = this.mstate.protectLost; this.removeEnt(e); this.ents.splice(i, 1); }
    }
    this.threat += (Math.min(1, threat / 3) - this.threat) * Math.min(1, dt);
  }

  private shipCollisions(dt: number) {
    const ship = this.ship; void dt;
    for (const e of this.ents) {
      if (e.dead || e.def.decor || e.def.zone === 'storm' || e.def.zone === 'fog' || e.def.zone === 'dust') continue;
      if (e.def.faction === 'friend' || e.def.zone) continue;
      if (e.def.ground && !e.def.indestructible) continue;
      if (e.layer !== 'both' && e.layer !== ship.layer) continue;
      if (e.def.ground && ship.layer !== 'low') continue;
      if (!ship.hits(e.x, e.y, e.def.r * 0.8)) continue;
      const ram = e.def.ram ?? (e.def.faction === 'foe' ? 14 : 8);
      if (e.def.indestructible || e.def.boardable) { // boardable ships are bumped, never rammed to death: you must be able to capture them
        if (ship.hurt(ram, false, false, { type: 'ram', who: e.def.name })) { const a = Math.atan2(ship.y - e.y, ship.x - e.x); ship.vx += Math.cos(a) * 260; ship.vy += Math.sin(a) * 260; }
      } else if (ship.hurt(ram, false, false, { type: 'ram', who: e.def.name })) { this.damageEnt(e, e.def.faction === 'foe' ? 3 : 99, 'ram'); }
    }
  }

  // ---------- bullets ----------
  private updateBullets(dt: number) {
    const ship = this.ship;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i]; let kill = false;
      b.life -= dt;
      if (b.kind === 'm') { // homing
        if (b.target && (b.target.dead)) b.target = this.nearestFoe(b.x, b.y, 600, b.layer, true);
        if (b.target) { const a = Math.atan2(b.target.y - b.y, b.target.x - b.x); const cur = Math.atan2(b.vy, b.vx); const na = Phaser.Math.Angle.RotateTo(cur, a, 4.2 * dt); const sp = Math.min(560, Math.hypot(b.vx, b.vy) + 500 * dt); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
        else { b.vy = Math.max(-560, b.vy - 600 * dt); }
        b.spr.setRotation(Math.atan2(b.vy, b.vx) + Math.PI / 2);
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.spr.setPosition(b.x, b.y);
      if (b.life <= 0 || b.y < -40 || b.y > GAME_H + 40 || b.x < -40 || b.x > GAME_W + 40) kill = true;
      if (!kill && b.kind === 'e') {
        for (const s of this.smokes) if (Math.hypot(s.x - b.x, s.y - b.y) < 120) { kill = true; break; }
        if (!kill && ship.hits(b.x, b.y, 6)) { ship.hurt(b.dmg, false, false, { type: 'bullet', who: b.src }); kill = true; }
        if (!kill) for (const e of this.ents) {
          if (e.dead || e.def.faction !== 'friend' || e.def.zone || e.def.indestructible || e.def.ground) continue;
          if (Math.hypot(e.x - b.x, e.y - b.y) < e.def.r) { this.damageEnt(e, b.dmg * 0.6, 'enemy'); kill = true; break; }
        }
      } else if (!kill) {
        for (const e of this.ents) {
          if (e.dead || e.def.decor || e.def.zone && e.def.zone !== 'fire') continue;
          if (e.def.ground && b.kind !== 'm') continue;
          if (e.def.indestructible) continue;
          if (e.def.zone === 'fire') continue;
          if (e.layer !== 'both' && b.layer !== 'both' && e.layer !== b.layer) continue;
          if (e.def.ai === 'ally') continue;
          if (Math.hypot(e.x - b.x, e.y - b.y) < e.def.r + 6) {
            this.damageEnt(e, b.dmg, b.kind === 'm' ? 'missile' : 'bullet');
            if (b.kind === 'm') this.explode(b.x, b.y, 1);
            kill = true; break;
          }
        }
      }
      if (kill) { b.spr.destroy(); this.bullets.splice(i, 1); }
    }
  }

  private updateDrops(dt: number) {
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i]; d.t += dt; d.y += this.scroll * dt;
      const k = d.t / d.dur; d.spr.setPosition(d.x, d.y).setScale(1.5 - 0.7 * k).setAngle(d.t * 90);
      if (d.t >= d.dur) { this.landDrop(d); d.spr.destroy(); this.drops.splice(i, 1); }
    }
  }

  private updatePickups(dt: number) {
    const ship = this.ship; const pr = ship.stats.pickupRadius + (ship.magnetT > 0 ? 160 : 0);
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i]; p.t += dt; p.y += this.scroll * 0.7 * dt;
      const d = Math.hypot(ship.x - p.x, ship.y - p.y);
      if (d < pr + 30 && pr > 45) { const a = Math.atan2(ship.y - p.y, ship.x - p.x); p.x += Math.cos(a) * 340 * dt; p.y += Math.sin(a) * 340 * dt; }
      p.spr.setPosition(p.x, p.y);
      if (d < ship.r + 24) { this.collect(p); p.spr.destroy(); this.pickups.splice(i, 1); continue; }
      if (p.y > GAME_H + 60) { p.spr.destroy(); this.pickups.splice(i, 1); }
    }
  }
  private collect(p: Pickup) {
    const s = this.ship; const def = PICKUPS[p.kind]; this.mstate.combo += 0;
    switch (p.kind) {
      case 'star1': case 'star5': case 'star25': case 'golden': this.addStars(def.value ?? 1, p.x, p.y); audio.sfx('pickup', Math.min(12, this.mstate.combo)); break;
      case 'repair': s.heal(def.value ?? 35); this.popup('+🔧', p.x, p.y, '#ff9a8a'); audio.sfx('powerup'); break;
      case 'fuelcan': s.addFuel(def.value ?? 40); this.popup('+⛽', p.x, p.y, '#8affc0'); audio.sfx('powerup'); break;
      case 'ammo': s.addAmmo(); this.popup('+🧨', p.x, p.y, '#ffc86a'); audio.sfx('powerup'); break;
      case 'shieldp': s.shieldT = 5; this.popup('🔵', p.x, p.y, '#9ad7ff'); audio.sfx('shield'); break;
      case 'magnetp': s.magnetT = 12; this.popup('🧲', p.x, p.y, '#e6a8ff'); audio.sfx('powerup'); break;
      case 'multi': this.mstate.multT = 15; this.popup('x2', p.x, p.y, '#ffe45c', 26); audio.sfx('powerup'); break;
      case 'mystery': { const r = ['star25', 'repair', 'fuelcan', 'ammo', 'shieldp', 'multi'][Phaser.Math.Between(0, 5)]; this.collect({ ...p, kind: r }); break; }
    }
  }

  // ---------- zones ----------
  private updateZones(dt: number) {
    const ship = this.ship; const ms = this.mstate; let unloadFlag = false; let inFuel = false; let inStormFlag = false;
    for (const e of this.ents) {
      if (e.dead || !e.def.zone) continue;
      const z = e.def.zone; const dist = Math.hypot(e.x - ship.x, e.y - ship.y);
      switch (z) {
        case 'person': if (dist < 46 && ship.alt < 1.5) {
          if (ship.cargo < ship.stats.cargo) { ship.cargo++; ms.rescued++; this.addStars(2, e.x, e.y); audio.sfx('rescue'); this.popup('+1 🧍', e.x, e.y - 10, '#7dffb0'); e.dead = true; this.removeEnt(e); }
          else if (!e.data.fullMsg) { e.data.fullMsg = 1; this.popup(t('full'), e.x, e.y - 20, '#ffb3b3'); }
        } break;
        case 'safe': if (dist < e.def.r && ship.cargo > 0) {
          e.data.ut = (e.data.ut ?? 0) - dt; unloadFlag = true;
          if (e.data.ut <= 0) { ship.cargo--; ms.unloaded++; e.data.ut = 0.35; this.addStars(5, e.x, e.y - 20); audio.sfx('rescue'); }
        } break;
        case 'poi': if (!e.data.done) {
          const near = dist < e.def.r + 10;
          e.data.p = Phaser.Math.Clamp((e.data.p ?? 0) + (near ? dt / 1.6 : -dt * 0.5), 0, 1);
          e.spr.setAlpha(0.6 + 0.4 * Math.sin(e.t * 5));
          if (e.data.p >= 1) { e.data.done = true; ms.photos++; audio.sfx('camera'); e.spr.setTint(0x7dffb0).setAlpha(1); this.addStars(8, e.x, e.y); this.cameraFlash(); }
        } break;
        case 'ring': if (!e.data.done) {
          const prevY = e.data.py ?? e.y - 1; const crossed = prevY < ship.y && e.y >= ship.y;
          e.data.py = e.y;
          if (crossed) { e.data.done = true; if (Math.abs(e.x - ship.x) < 78) { ms.ringsHit++; e.spr.setTint(0x7dffb0); this.addStars(5, e.x, e.y); audio.sfx('pickup', ms.ringsHit); } else { ms.ringsMiss++; e.spr.setTint(0xff6a6a); } }
        } break;
        case 'gust': if (dist < e.def.r + 20) { ship.x = Phaser.Math.Clamp(ship.x + (e.data.dir ?? 1) * 170 * dt, 30, GAME_W - 30); if (!e.data.sfx || e.t - e.data.sfx > 2) { e.data.sfx = e.t; audio.sfx('splash'); } } e.spr.setFlipX((e.data.dir ?? 1) < 0); break;
        case 'lake': if (ship.maxWater > 0 && dist < e.def.r + 20 && ship.water < ship.maxWater) { e.data.wt = (e.data.wt ?? 0) + dt; if (e.data.wt > 0.4) { e.data.wt = 0; ship.water++; audio.sfx('splash'); this.popup('💧', ship.x, ship.y - 40, '#9ad7ff'); } } break;
        case 'storm': if (dist < e.def.r * 0.85 && ship.layer !== 'low') { // thunderclouds reach the mid and high lanes; only the low lane is safe beneath them
          inStormFlag = true; e.data.lt = (e.data.lt ?? 0.8) - dt;
          if (e.data.lt <= 0) { e.data.lt = 1.1 + Math.random() * 0.8; this.lightning(); if (ship.hurt(ship.layer === 'high' ? 12 : 9, false, false, { type: 'lightning' })) this.popup('⚡', ship.x, ship.y - 50, '#ffe97a', 30); }
        } break;
      }
    }
    // tanker refuelling cone
    for (const e of this.ents) if (e.kind === 'tanker' && !e.dead) {
      const cx = e.x, top = e.y + e.def.r + 40;
      if (Math.abs(ship.x - cx) < 46 && ship.y > top - 30 && ship.y < top + 180) inFuel = true;
    }
    this.hose.setVisible(false);
    for (const e of this.ents) if (e.kind === 'tanker' && !e.dead) { this.hose.setVisible(true).setPosition(e.x, e.y + e.def.r + 30).setAlpha(inFuel ? 0.95 : 0.55); }
    if (inFuel) {
      ship.addFuel(30 * dt); ship.hull = Math.min(ship.stats.maxHull, ship.hull + 3 * dt); ship.gas = Math.min(ship.stats.maxGas, ship.gas + 4 * dt);
      this.refuelT += dt; if (this.refuelT > 0.7) { this.refuelT = 0; ship.addAmmo(); this.popup('⛽', ship.x, ship.y - 60, '#8affc0', 22); }
      audio.loop('refuel', true);
    } else audio.loop('refuel', false);
    void unloadFlag; void inStormFlag;
  }
  cameraFlash() { if (!settings.flashLimiter) { this.flashRect.setAlpha(0.35); this.tweens.add({ targets: this.flashRect, alpha: 0, duration: 200 }); } }

  // ---------- corridor (canyon walls) ----------
  wallAt(dist: number): { l: number; r: number } {
    let l = 0, r = 0;
    for (const c of this.corridor) {
      if (dist < c.from - 160 || dist > c.to + 160) continue;
      const f = Phaser.Math.Clamp((dist - c.from) / 220, 0, 1) * Phaser.Math.Clamp((c.to - dist) / 220, 0, 1);
      const wob = Math.sin(dist * 0.012 + c.from) * 26 + Math.sin(dist * 0.031) * 10;
      l = Math.max(l, (c.left + wob) * f); r = Math.max(r, (c.right - wob) * f);
    }
    return { l, r };
  }
  private updateCorridor(dt: number) {
    const g = this.walls; g.clear();
    if (!this.corridor.length) return;
    const pts: { l: number; r: number; y: number }[] = [];
    let any = false;
    for (let y = -20; y <= GAME_H + 20; y += 20) { const w = this.wallAt(this.distance + (GAME_H - y)); pts.push({ ...w, y }); if (w.l > 1 || w.r > 1) any = true; }
    if (!any) return;
    const draw = (side: 'l' | 'r') => {
      const edge = (p: { l: number; r: number }) => (side === 'l' ? p.l : GAME_W - p.r);
      const outer = side === 'l' ? 0 : GAME_W;
      const poly: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(outer, -20)];
      pts.forEach((p) => poly.push(new Phaser.Math.Vector2(edge(p), p.y)));
      poly.push(new Phaser.Math.Vector2(outer, GAME_H + 20));
      g.fillStyle(0x9c4a26, 1).fillPoints(poly, true);
      const poly2 = poly.map((v, i) => (i === 0 || i === poly.length - 1 ? v : new Phaser.Math.Vector2(v.x + (side === 'l' ? -18 : 18), v.y)));
      g.fillStyle(0xb5603a, 1).fillPoints(poly2, true);
      g.lineStyle(5, 0xe8914f, 1).beginPath(); pts.forEach((p, i) => (i ? g.lineTo(edge(p), p.y) : g.moveTo(edge(p), p.y))); g.strokePath();
      g.lineStyle(3, 0x6e2f16, 0.8).beginPath(); pts.forEach((p, i) => { const x = edge(p) + (side === 'l' ? -34 : 34); i ? g.lineTo(x, p.y) : g.moveTo(x, p.y); }); g.strokePath();
    };
    draw('l'); draw('r');
    // collision
    const sh = this.ship;
    for (const c of sh.circles()) {
      const w = this.wallAt(this.distance + (GAME_H - c.y));
      if (c.x - c.r < w.l) { sh.x += (w.l - (c.x - c.r)) + 2; sh.vx = Math.abs(sh.vx) * 0.6 + 80; sh.hurt(10, false, false, { type: 'wall' }); }
      if (c.x + c.r > GAME_W - w.r) { sh.x -= (c.x + c.r - (GAME_W - w.r)) + 2; sh.vx = -Math.abs(sh.vx) * 0.6 - 80; sh.hurt(10, false, false, { type: 'wall' }); }
    }
    void dt;
  }

  // ---------- weather / clouds ----------
  setWeather(type: string, intensity: number) {
    this.weather.type = type; this.weather.target = type === 'clear' ? 0 : intensity;
    if (type === 'dust') this.windTarget = 55 * intensity * (Math.random() < 0.5 ? -1 : 1);
  }
  setWind(v: number) { this.windTarget = v; }
  private updateWeather(dt: number) {
    const w = this.weather; const sh = this.ship;
    const fog = w.type === 'fog' || w.type === 'dust';
    let fogA = fog ? 0.5 * w.intensity : 0;
    // local fog puffs
    for (const e of this.ents) if (e.def.zone === 'fog' || e.def.zone === 'dust') if (!e.dead && Math.hypot(e.x - sh.x, e.y - sh.y) < 120) fogA = Math.max(fogA, 0.4);
    if (sh.stats.searchlight) fogA *= 0.45;
    this.overlay.setFillStyle(w.type === 'dust' ? 0xd9a05a : 0xdfe8ee, 1).setAlpha(fogA);
    // storm rain + lightning
    const storm = w.type === 'storm' && w.intensity > 0.05;
    const rainy = w.type === 'rain' && w.intensity > 0.05, snowy = w.type === 'snow' && w.intensity > 0.05;
    this.rain.forEach((r, i) => {
      const on = (storm || rainy || snowy) && this.quality > 0.5 && (!snowy || i % 2 === 0);
      r.setVisible(on);
      if (!on) return;
      if (snowy) { // big slow flakes, drifting with the wind
        r.setSize(4, 4).setFillStyle(0xffffff, 0.85); r.y += 120 * dt; r.x += Math.sin(r.y * 0.03 + i) * 30 * dt + this.windX * 0.4 * dt;
      } else { r.setSize(2, rainy ? 26 : 22).setFillStyle(rainy ? 0xa8d0ff : 0xcfe6ff, rainy ? 0.6 : 0.5); r.y += (rainy ? 1000 : 900) * dt; r.x -= (rainy ? 40 : 120) * dt; }
      if (r.y > GAME_H) { r.y = -Math.random() * 100; r.x = Math.random() * (GAME_W + 100); }
    });
    if (rainy) { this.tintRect.setFillStyle(0x2a3a58, 1).setAlpha(0.18 * w.intensity); }
    else if (snowy) { this.tintRect.setFillStyle(0xeaf3ff, 1).setAlpha(0.14 * w.intensity); }
    else
    if (storm) { this.tintRect.setFillStyle(0x1a2238, 1).setAlpha(0.3 * w.intensity); this.lightningT -= dt; if (this.lightningT <= 0) { this.lightningT = 5 + Math.random() * 6; this.lightning(); if (sh.layer !== 'low' && Math.random() < 0.25) sh.hurt(8, false, false, { type: 'lightning' }); } }
    else this.tintRect.setFillStyle(this.region.tint ?? 0xffffff, 1).setAlpha(this.region.tintAlpha ?? 0);
  }
  private spawnCloud(initial = false) {
    const n = initial ? Math.round(5 * this.quality) + 1 : 1;
    for (let i = 0; i < n; i++) {
      const hi = Math.random() < 0.5; // two cloud decks: low clouds sit under the aircraft, high clouds above the player
      const c = this.add.image(Phaser.Math.Between(-60, GAME_W + 60), initial ? Phaser.Math.Between(0, GAME_H) : -120, Phaser.Math.Between(0, 1) ? 'cloud' : 'cloudS')
        .setDepth(hi ? 14 : 5.5).setAlpha(hi ? 0.55 : 0.75).setScale(hi ? Phaser.Math.FloatBetween(1.2, 2) : Phaser.Math.FloatBetween(0.8, 1.4));
      c.setData('speed', hi ? Phaser.Math.Between(210, 290) : Phaser.Math.Between(100, 160)); c.setData('hi', hi); this.clouds.push(c);
    }
  }
  private updateClouds(dt: number, time: number) {
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i]; c.y += (c.getData('speed') as number) * (this.scroll / SCROLL_BASE) * dt; c.x += this.windX * 0.3 * dt;
      const near = Math.hypot(c.x - this.ship.x, c.y - this.ship.y) < 140; const hi = c.getData('hi') as boolean;
      let ta: number;
      if (hi) { const above = this.ship.alt < 1.4; c.setDepth(above ? 14 : 5.8); ta = above ? (near ? 0.16 : 0.55) : 0.85; } // above the clouds you look down on them
      else ta = near && this.ship.alt < 0.6 ? 0.35 : 0.75;
      c.setAlpha(c.alpha + (ta - c.alpha) * Math.min(1, dt * 4));
      if (c.y > GAME_H + 140) { c.destroy(); this.clouds.splice(i, 1); }
    }
    if (time > this.nextCloud && this.clouds.length < 8 * this.quality + 2) { this.spawnCloud(); this.nextCloud = time + Phaser.Math.Between(1200, 2800); }
  }
  private updateSmokes(dt: number) {
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const s = this.smokes[i]; s.t -= dt; s.y += this.scroll * dt; s.spr.setPosition(s.x, s.y).setAlpha(Math.min(0.8, s.t / 2));
      if (s.t <= 0) { s.spr.destroy(); this.smokes.splice(i, 1); }
    }
  }

  // ---------- boarding ----------
  private updateBoarding(inp: InputState) {
    const sh = this.ship; let best: Ent | null = null; let bd = 170;
    for (const e of this.ents) {
      if (e.dead || (!e.def.boardable && e.kind !== 'stranded')) continue;
      if ((e.data.boardCd ?? 0) > 0) { e.data.boardCd -= 1 / 60; continue; }
      const d = Math.hypot(e.x - sh.x, e.y - sh.y); if (d < bd) { bd = d; best = e; }
    }
    this.boardTarget = best;
    if (!best) { this.boardHint.setText(''); return; }
    const weak = best.def.boardable && best.hp > best.maxHp * 0.75;
    this.boardHint.setPosition(best.x, best.y - best.def.r - 20).setText(weak ? t('weaken') : t('boardHint')).setColor(weak ? '#ffb3b3' : '#9dffb8');
    if (inp.boardPressed && !weak && !this.boarding) this.startBoarding(best);
  }
  private startBoarding(e: Ent) {
    this.boarding = true;
    const kind = e.kind === 'stranded' ? 'dock' : (this.boardKind = this.boardKind === 'grapple' ? 'corridor' : 'grapple');
    audio.sfx('grapple');
    this.scene.pause();
    this.scene.launch('Boarding', { kind, power: this.ship.stats.boardPower, entId: e.id });
  }
  private onBoardDone(r: { success: boolean; kind: string; entId: number }) {
    this.boarding = false; this.scene.resume();
    const e = this.ents.find((q) => q.id === r.entId); if (!e || e.dead) return;
    if (r.success) {
      if (e.kind === 'stranded') { this.mstate.rescued++; this.addStars(12, e.x, e.y); audio.sfx('rescue'); this.popup('+2 🧍', e.x, e.y, '#7dffb0', 24); e.dead = true; this.removeEnt(e); }
      else { this.mstate.boarded++; this.addStars(40, e.x, e.y); this.spawnPickup('star25', e.x - 20, e.y); this.spawnPickup('repair', e.x + 20, e.y); this.spawnPickup('fuelcan', e.x, e.y + 20); e.data.disabled = true; this.killEnt(e, 'board'); }
    } else { this.ship.hurt(14, true, false, { type: 'board' }); e.data.boardCd = 6; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.2); this.popup(t('bFail'), this.ship.x, this.ship.y - 60, '#ff9a8a', 22); }
  }

  // ---------- audio ----------
  private updateAudio(dt: number) {
    const sh = this.ship; const sp = Math.min(1, Math.hypot(sh.vx, sh.vy) / sh.stats.speed + (sh.boostT > 0 ? 0.5 : 0));
    audio.loopLevel('engine', sp);
    audio.loopLevel(this.region.ambient, 0.4 + Math.abs(this.windX) / 60 + this.weather.intensity * 0.5);
    audio.setIntensity(this.ents.some((e) => e.data.isBoss && !e.dead) ? 1 : this.threat);
    // alarms
    this.alarmT -= dt;
    if (this.alarmT <= 0 && (sh.fuel / sh.stats.maxFuel < 0.18 || sh.hull / sh.stats.maxHull < 0.25)) { audio.sfx('alarm'); this.alarmT = 1.6; }
  }

  // ---------- end of mission ----------
  private checkEnd(dt: number) {
    const m = this.mission; const ms = this.mstate; void dt;
    if (this.ship.dead) return this.finish(false, 'destroyed');
    if (m.endless) return;
    if (ms.protectLost) return this.finish(false, 'protect');
    const req = m.objectives.filter((o) => o.type !== 'protect');
    const allDone = req.every((o) => evalObjective(o, this).done) && (!m.objectives.some((o) => o.type === 'protect') || this.distance >= m.length);
    if (allDone && this.winTimer < 0) { this.winTimer = 1.4; this.toast('', t('objectivesDone')); }
    if (this.winTimer >= 0) { this.winTimer -= dt; if (this.winTimer <= 0) return this.finish(true); }
    if (!m.endless && this.distance >= m.length + 260) this.finish(false, 'incomplete');
  }

  setCheckpoint() {
    const s = this.ship;
    this.checkpoint = { dist: this.distance, snap: { hull: s.hull, fuel: s.fuel, gas: s.gas, ammo: { ...s.ammo }, supplies: s.supplies, water: s.water, cargo: s.cargo }, ms: JSON.parse(JSON.stringify(this.mstate)) };
    this.popup('⚑ ' + t('checkpoint'), GAME_W / 2, 200, '#9ad7ff', 24); audio.sfx('powerup');
  }

  finish(success: boolean, reason = '') {
    if (this.ended) return; this.ended = true; this.won = success;
    audio.loop('refuel', false); audio.stopAllLoops();
    audio.sfx(success ? 'win' : 'lose');
    if (!success) { this.explode(this.ship.x, this.ship.y, 3); this.ship.root.setVisible(false); this.ship.shadow.setVisible(false); }
    const res = evaluateResult(this, success, reason);
    this.time.delayedCall(success ? 900 : 1200, () => bus.emit('mission:end', res));
  }

  get isEnded() { return this.ended; }
  get lastInput() { return this.lastInp; }
  /** stars gained this attempt */
  get tagline() { return tt(this.mission.title); }
  get savedHint() { return save.stars; }
}
