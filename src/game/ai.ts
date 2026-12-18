import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import type { Ent, MissionScene } from './MissionScene';
import { bossAI } from './boss';

const clamp = Phaser.Math.Clamp;
export type AiFn = (e: Ent, dt: number, s: MissionScene) => void;

export const AI: Record<string, AiFn> = {
  swoop(e, dt, s) {
    const d = e.data; const p = s.ship; const sp = e.def.speed;
    if (!d.init) { d.init = 1; d.phase = 0; d.dir = Math.random() < 0.5 ? -1 : 1; d.stop = 90 + Math.random() * 120; }
    if (d.phase === 0) {
      e.vy = sp * 0.9; e.vx = clamp((p.x - e.x) * 1.1, -sp * 0.8, sp * 0.8);
      if (e.y > p.y - 160 - d.stop) d.phase = 1;
    } else { e.vy = sp * 0.75; e.vx += (d.dir * sp * 0.55 - e.vx) * Math.min(1, dt * 2); }
  },
  strafe(e, dt, s) {
    const d = e.data; const sp = e.def.speed;
    if (!d.init) { d.init = 1; d.dir = e.x < GAME_W / 2 ? 1 : -1; d.y0 = e.y; d.ph = Math.random() * 6; d.hy = e.data.hy ?? (110 + Math.random() * 260); }
    e.vx = d.dir * sp;
    const ty = e.y < d.hy ? sp * 0.8 : 0;
    e.vy = ty + Math.sin(e.t * 1.5 + d.ph) * 30;
    void s;
  },
  hover(e, dt, s) {
    const d = e.data; const sp = e.def.speed; void s;
    if (!d.init) { d.init = 1; d.hy = 130 + Math.random() * 170; d.ph = Math.random() * 6; d.life = e.data.life ?? 24; }
    if (e.t > d.life && !d.held) { e.vy = -sp * 2.2; e.vx *= 0.97; return; }
    if (e.y < d.hy) { e.vy = sp * 1.7; e.vx *= 0.95; }
    else { e.vy = Math.sin(e.t * 0.9 + d.ph) * 14; e.vx = Math.sin(e.t * 0.55 + d.ph) * sp * 1.7; }
    if (e.x < 70) e.vx = Math.abs(e.vx); if (e.x > GAME_W - 70) e.vx = -Math.abs(e.vx);
  },
  chase(e, dt, s) {
    const p = s.ship; const sp = e.def.speed; const d = e.data;
    if (!d.init) { d.init = 1; d.off = (Math.random() - 0.5) * 240; }
    const tx = p.x + d.off, ty = Math.max(90, p.y - 250 + Math.sin(e.t) * 40);
    const dx = tx - e.x, dy = ty - e.y; const m = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, dt * 1.8);
    e.vx += ((dx / m) * Math.min(sp, m * 3) - e.vx) * k;
    e.vy += ((dy / m) * Math.min(sp, m * 3) - e.vy) * k;
    if (e.t > 22) { e.vy -= 200 * dt; }
  },
  drift(e, dt, s) { const d = e.data; void s; if (!d.init) { d.init = 1; d.ph = Math.random() * 6; } e.vy = e.def.speed; e.vx = Math.sin(e.t * 0.7 + d.ph) * 18 + (d.vx0 ?? 0); void dt; },
  flock(e, dt, s) {
    const d = e.data; void s;
    if (!d.init) { d.init = 1; d.ph = Math.random() * 6; d.vx0 = e.vx; d.vy0 = e.vy; }
    e.vx = d.vx0 + Math.sin(e.t * 2 + d.ph) * 14; e.vy = d.vy0 + Math.cos(e.t * 1.7 + d.ph) * 10; void dt;
  },
  static() { /* ground objects: scrolled by world */ },
  boss: bossAI,
  convoy(e) { e.vy = -e.def.speed; },
  cell(e) { e.vy = e.def.speed; const v = (e.data.vx ?? 45) as number; if (e.x < 70) e.data.vx = Math.abs(v); else if (e.x > 470) e.data.vx = -Math.abs(v); else if (e.data.vx === undefined) e.data.vx = v * (e.x < 270 ? 1 : -1); e.vx = e.data.vx; },
  stormcloud(e) { e.vy = e.def.speed; e.vx = Math.sin(e.t * 0.2 + e.id) * 14; },
  ally(e, dt, s) {
    const p = s.ship; const d = e.data;
    if (!d.init) { d.init = 1; d.slot = d.slot ?? 0; }
    const side = d.slot % 2 === 0 ? -1 : 1; const row = Math.floor(d.slot / 2);
    const tx = p.x + side * (95 + row * 40), ty = p.y + 50 + row * 70;
    const k = Math.min(1, dt * 3);
    e.vx += ((tx - e.x) * 3 - e.vx) * k; e.vy += ((ty - e.y) * 3 - e.vy) * k;
    // shoot nearest foe
    const f = s.nearestFoe(e.x, e.y, 520, 'both');
    e.data.target = f ?? null;
  },
  tanker(e, dt, s) {
    const d = e.data; void s;
    if (!d.init) { d.init = 1; d.life = d.life ?? 42; d.hy = 250; }
    if (e.t > d.life) { e.vy = -90; e.vx = 0; return; }
    const tx = GAME_W / 2 + Math.sin(e.t * 0.35) * 150;
    e.vx += ((tx - e.x) * 1.2 - e.vx) * Math.min(1, dt * 2);
    e.vy = e.y < d.hy ? 100 : Math.sin(e.t * 0.6) * 8;
  },
  liner(e, dt, s) {
    const d = e.data; void s;
    if (!d.init) { d.init = 1; d.hy = d.hy ?? 330; d.ph = Math.random() * 6; }
    const tx = GAME_W / 2 + Math.sin(e.t * 0.25 + d.ph) * 130;
    e.vx += ((tx - e.x) * 1.0 - e.vx) * Math.min(1, dt * 2);
    e.vy = e.y < d.hy ? 90 : (d.hy - e.y) * 0.8;
  },
};
export const GROUND_SCREEN_H = GAME_H;
