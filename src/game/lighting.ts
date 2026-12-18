import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { GROUND_LIGHTS } from '../art/textures';
import type { Tod } from '../data/types';
import type { MissionScene } from './MissionScene';

/** Time-of-day look: ambient wash, how "dark" lights read, and the sun/moon shadow direction. */
interface Profile { tint: number; a: number; n: number; dx: number; dy: number; k: number }
export const PROFILES: Record<Tod, Profile> = {
  day: { tint: 0xffffff, a: 0, n: 0, dx: 11, dy: 18, k: 1 },
  dawn: { tint: 0xff9a80, a: 0.2, n: 0.3, dx: -34, dy: 22, k: 1.25 },
  sunset: { tint: 0xff7a2a, a: 0.24, n: 0.35, dx: 36, dy: 20, k: 1.3 },
  dusk: { tint: 0x3a3a8a, a: 0.48, n: 0.7, dx: 18, dy: 14, k: 0.45 },
  night: { tint: 0x070d2a, a: 0.68, n: 1, dx: -8, dy: 12, k: 0.3 },
};
const ch = (c: number, i: number) => (c >> (16 - 8 * i)) & 255;
const mix = (a: number, b: number, t: number) => (Math.round(ch(a, 0) + (ch(b, 0) - ch(a, 0)) * t) << 16) | (Math.round(ch(a, 1) + (ch(b, 1) - ch(a, 1)) * t) << 8) | Math.round(ch(a, 2) + (ch(b, 2) - ch(a, 2)) * t);
const TILE = 540;

export function ensureLightTextures(scene: Phaser.Scene) {
  if (!scene.textures.exists('glow')) {
    const c = scene.textures.createCanvas('glow', 128, 128)!; const x = c.getContext();
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); c.refresh();
  }
  if (!scene.textures.exists('beam')) {
    const c = scene.textures.createCanvas('beam', 128, 256)!; const x = c.getContext();
    const g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(60, 256); x.lineTo(68, 256); x.lineTo(128, 0); x.lineTo(0, 0); x.closePath(); x.fill(); c.refresh();
  }
}

interface Flash { x: number; y: number; r: number; t: number }

export class Lighting {
  private dark: Phaser.GameObjects.Rectangle;
  private pool: Phaser.GameObjects.Image[] = []; private used = 0;
  private cur: Profile = { ...PROFILES.day }; private target: Profile = PROFILES.day; private fast = true;
  private flashes: Flash[] = []; private t = 0;
  tod: Tod = 'day';
  /** current shadow vector for aircraft (dx, dy at ground-level height) and strength multiplier */
  sun = { dx: 11, dy: 18, k: 1 };

  constructor(private s: MissionScene) {
    ensureLightTextures(s);
    this.dark = s.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0).setOrigin(0).setDepth(15).setVisible(false);
  }

  set(tod: Tod, instant = false) { this.tod = tod; this.target = PROFILES[tod]; if (instant) { this.cur = { ...this.target }; this.apply(); } }
  /** how much lights should show (0 = broad daylight, 1 = full night) */
  get night() { return this.cur.n; }
  flash(x: number, y: number, size: number) { this.flashes.push({ x, y, r: 50 + 40 * size, t: 0.38 }); }

  private apply() { const c = this.cur; this.sun.dx = c.dx; this.sun.dy = c.dy; this.sun.k = c.k; }

  private img(tex = 'glow') {
    let i = this.pool[this.used];
    if (!i) { i = this.s.add.image(0, 0, tex).setDepth(15.5).setBlendMode(Phaser.BlendModes.ADD); this.pool.push(i); }
    this.used++; return i.setTexture(tex).setVisible(true).setOrigin(0.5).setRotation(0);
  }
  /** A coloured additive glow on top of the darkness (cheap: batched sprites, no render-texture passes). */
  private lamp(x: number, y: number, r: number, color: number, k: number, glowK = 1) {
    if (x < -r || x > GAME_W + r || y < -r || y > GAME_H + r) return;
    const i = this.img('glow').setPosition(x, y).setScale((r * 2) / 128);
    i.setTint(color).setAlpha(Math.min(1, k * 0.9 * glowK));
  }
  private cone(x: number, y: number, rot: number, w: number, len: number, color: number, k: number) {
    const i = this.img('beam').setOrigin(0.5, 1).setPosition(x, y).setRotation(rot).setScale(w / 128, len / 256);
    i.setTint(color).setAlpha(Math.min(1, k * 0.45));
  }

  update(dt: number) {
    this.t += dt;
    // ease towards the target profile (scripted dusk -> night etc. takes ~6 s)
    const f = this.fast ? 1 : Math.min(1, dt * 0.5);
    this.fast = false;
    const c = this.cur, g = this.target;
    c.tint = mix(c.tint, g.tint, f); c.a += (g.a - c.a) * f; c.n += (g.n - c.n) * f; c.dx += (g.dx - c.dx) * f; c.dy += (g.dy - c.dy) * f; c.k += (g.k - c.k) * f;
    this.apply();
    const s = this.s; const q = (s as unknown as { quality: number }).quality;
    this.used = 0;
    if (c.a < 0.01 && c.n < 0.02) { this.dark.setVisible(false); for (const i of this.pool) i.setVisible(false); return; }
    const hasSearch = s.ship.stats.searchlight;
    this.dark.setVisible(true).setFillStyle(c.tint, c.a * (hasSearch ? 0.85 : 1));
    const n = c.n;
    if (n > 0.04) this.sources(n, q, hasSearch);
    for (let i = this.used; i < this.pool.length; i++) this.pool[i].setVisible(false);
  }

  private sources(n: number, q: number, hasSearch: boolean) {
    const s = this.s; const t = this.t; const ship = s.ship;
    const hi = q > 0.5;
    // player: headlamp glow + forward beam
    this.lamp(ship.x, ship.y - 6, hasSearch ? 150 : 110, 0xfff1c8, 0.9 * n);
    if (hi) this.cone(ship.x, ship.y - 16, 0, hasSearch ? 230 : 160, hasSearch ? 420 : 300, 0xfff6d8, 0.85 * n);
    // flashes of explosions
    for (let i = this.flashes.length - 1; i >= 0; i--) { const f = this.flashes[i]; f.t -= 1 / 60; if (f.t <= 0) { this.flashes.splice(i, 1); continue; } this.lamp(f.x, f.y, f.r, 0xffa04a, Math.min(1, f.t * 3.2) * Math.max(n, 0.4)); }
    // lit houses baked in the ground art
    const tile = GROUND_LIGHTS[s.region.id];
    if (tile && hi && n > 0.2) {
      const ty = s.groundScroll;
      for (let i = 0; i < tile.length; i++) {
        const l = tile[i]; const sy = (((l.y - ty) % TILE) + TILE) % TILE;
        const fl = 0.8 + 0.2 * Math.sin(t * 3 + i * 1.7);
        for (let y = sy; y < GAME_H + 20; y += TILE) this.lamp(l.x, y, 15, 0xffc766, 0.55 * n * fl);
      }
    }
    // entities
    for (const e of s.ents) {
      if (e.dead || e.y < -80 || e.y > GAME_H + 80) continue;
      const d = e.def, z = d.zone;
      if (z === 'village') {
        this.lamp(e.x, e.y, d.r * 1.5, 0xffc766, 0.6 * n);
        for (let k = 0; k < 5; k++) this.lamp(e.x + Math.sin(e.id * 7 + k * 2.1) * d.r * 0.7, e.y + Math.cos(e.id * 3 + k * 1.3) * d.r * 0.6, 15, 0xffd88a, (0.75 + 0.25 * Math.sin(t * 4 + k + e.id)) * n);
        if (e.kind === 'lighthouse') this.cone(e.x, e.y, t * 1.4, 170, 520, 0xf4f8ff, 0.9 * n);
      } else if (z === 'safe') { for (const [ox, oy] of [[-40, -40], [40, -40], [-40, 40], [40, 40]]) this.lamp(e.x + ox, e.y + oy, 22, 0x7dffb0, (Math.sin(t * 5 + ox) > 0 ? 0.9 : 0.35) * n); }
      else if (z === 'poi' || z === 'ring') this.lamp(e.x, e.y, d.r * 1.2, 0x7fe8ff, 0.5 * n);
      else if (z === 'fire') this.lamp(e.x, e.y, 95 + Math.sin(t * 9 + e.id) * 10, 0xff7a2a, 0.95 * n, 1.2);
      else if (z === 'lake' || z === 'thermal' || z === 'gust' || z === 'fog' || z === 'dust' || z === 'storm') continue;
      else if (e.kind === 'bridge') { for (let k = -4; k <= 4; k++) { this.lamp(e.x + k * (d.r * 0.22), e.y - 18, 20, 0xfff0b0, 0.8 * n); this.lamp(e.x + k * (d.r * 0.22), e.y + 18, 20, 0xfff0b0, 0.8 * n); } this.lamp(e.x, e.y, d.r * 1.1, 0xffe9a0, 0.25 * n); }
      else if (e.kind === 'aa' || e.kind === 'battery' || e.kind === 'radar') { this.lamp(e.x, e.y, 26, 0xff5a4a, (0.5 + 0.5 * Math.sin(t * 6 + e.id)) * n); if (hi) this.cone(e.x, e.y, Math.sin(t * 0.8 + e.id) * 0.75, 110, 430, 0xdfeaff, 0.8 * n); }
      else if (e.kind === 'camp') this.lamp(e.x, e.y, 70, 0xff9a3a, 0.8 * n * (0.85 + 0.15 * Math.sin(t * 8 + e.id)));
      else if (e.kind === 'train') { for (let k = -2; k <= 2; k++) this.lamp(e.x, e.y + k * 24, 22, 0xffd88a, 0.65 * n); }
      else if (e.kind === 'truck') { this.lamp(e.x - 6, e.y + 12, 16, 0xfff6d0, 0.8 * n); this.lamp(e.x + 6, e.y + 12, 16, 0xfff6d0, 0.8 * n); }
      else if (!d.ground && !d.decor) {
        const big = d.big || d.r > 40;
        if (e.kind === 'liner' || e.kind === 'tanker') { for (let k = -2; k <= 2; k++) this.lamp(e.x + k * 14, e.y, 18, 0xffd88a, 0.7 * n); }
        const blink = Math.sin(t * 5 + e.id * 2) > 0.2 ? 1 : 0.25;
        this.lamp(e.x - d.r * 0.8, e.y, big ? 30 : 22, d.faction === 'foe' ? 0xff3030 : 0x30ff70, blink * n);
        this.lamp(e.x + d.r * 0.8, e.y, big ? 30 : 22, d.faction === 'foe' ? 0xff3030 : 0xff5050, blink * n);
        if (big) this.lamp(e.x, e.y, d.r * 1.3, d.faction === 'foe' ? 0xff6a4a : 0xfff0c0, 0.3 * n);
      }
    }
    // bullets and pickups
    const sc = s as unknown as { bullets: { x: number; y: number; kind: string }[]; pickups: { x: number; y: number }[] };
    for (const b of sc.bullets) this.lamp(b.x, b.y, b.kind === 'm' ? 34 : 24, b.kind === 'e' ? 0xff5a4a : b.kind === 'm' ? 0xffa04a : 0xfff2a0, 0.85 * n);
    for (const p of sc.pickups) this.lamp(p.x, p.y, 34, 0xffe45c, 0.7 * n);
  }
}
