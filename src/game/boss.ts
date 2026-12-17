import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { BOSSES, type Pattern } from '../data/bosses';
import { KINDS } from '../data/entities';
import { audio } from '../systems/audio';
import { tt } from '../i18n';
import type { MissionScene, Ent } from './MissionScene';

// register boss kinds
for (const b of Object.values(BOSSES)) {
  KINDS['boss_' + b.id] = { tex: b.tex, hp: b.hp, r: b.r, faction: 'foe', layer: 'both', ai: 'boss', speed: b.speed, stars: 0, xp: 150, big: true, ram: 18, noShadow: false, indestructible: false, name: b.name };
}

export function spawnBoss(this: MissionScene, id: string) {
  const def = BOSSES[id]; if (!def) return;
  const e = this.spawn('boss_' + id, GAME_W / 2, -220, { isBoss: true, persistent: true, boss: id });
  const st = this.ship.stats;
  e.hp = e.maxHp = Math.round(def.hp * (0.7 + 0.1 * st.hardpoints) * this.difficulty * this.assist);
  e.fireT = 99; e.data.cd = def.patterns.map((p) => p.every * 0.6);
  e.data.phase = 1; e.data.state = 'enter';
  this.toast('', '⚠ ' + tt(def.name) + ' ⚠'); audio.sfx('alarm'); audio.playSong(def.song);
  this.hud.setBoss(tt(def.name), 1, true);
}

function bullet(s: MissionScene, x: number, y: number, a: number, sp: number, dmg: number) {
  s.addEBullet(x, y, Math.cos(a) * sp, Math.sin(a) * sp, dmg * s.assist * (s.difficulty >= 1 ? s.difficulty : s.difficulty * 1.2), s.ents.find((q) => q.data.isBoss)?.def.name);
}

export function bossAI(e: Ent, dt: number, s: MissionScene) {
  const def = BOSSES[e.data.boss]; const d = e.data; const p = s.ship;
  const frac = e.hp / e.maxHp;
  d.phase = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
  s.hud.setBoss(tt(def.name), Math.max(0, frac), true);
  const spd = def.speed * (1 + 0.25 * (d.phase - 1));
  if (d.state === 'enter') { e.vy = 140; e.vx = 0; if (e.y >= 170) d.state = 'fight'; return; }
  if (d.state === 'charge') {
    d.ct += dt;
    if (d.ct < 0.8) { e.vx = 0; e.vy = -30; } // telegraph
    else if (d.ct < 1.9) { const dx = d.tx - e.x; e.vx = Phaser.Math.Clamp(dx * 2, -300, 300); e.vy = 380; }
    else { e.vy = -240; e.vx = 0; if (e.y <= 170) { e.y = 170; d.state = 'fight'; } }
    return;
  }
  // fight movement
  const tx = GAME_W / 2 + Math.sin(e.t * 0.5 * (1 + 0.2 * d.phase)) * (GAME_W / 2 - def.r - 10);
  e.vx = Phaser.Math.Clamp((tx - e.x) * 1.4, -spd * 1.6, spd * 1.6);
  e.vy = (170 + Math.sin(e.t * 0.9) * 22 - e.y) * 1.5;
  // patterns
  def.patterns.forEach((pt: Pattern, i: number) => {
    if ((pt.phase ?? 1) > d.phase) return;
    if (pt.act === 'sweep' && d.sweepT > 0) return;
    d.cd[i] -= dt; if (d.cd[i] > 0) return; d.cd[i] = pt.every * (0.9 + Math.random() * 0.2);
    const x = e.x, y = e.y + def.r * 0.6;
    switch (pt.act) {
      case 'aimed': { const base = Math.atan2(p.y - y, p.x - x); const n = pt.n ?? 3; for (let k = 0; k < n; k++) bullet(s, x, y, base + (k - (n - 1) / 2) * (pt.spread ?? 0.14), pt.speed ?? 260, pt.dmg ?? 8); audio.sfx('tick'); break; }
      case 'fan': { const n = pt.n ?? 7; for (let k = 0; k < n; k++) bullet(s, x, y, Math.PI / 2 + (k - (n - 1) / 2) * ((pt.spread ?? 1.4) / (n - 1)), pt.speed ?? 220, pt.dmg ?? 7); audio.sfx('flak'); break; }
      case 'ring': { const n = pt.n ?? 12; const off = Math.random() * 6; for (let k = 0; k < n; k++) bullet(s, x, e.y, off + (k / n) * Math.PI * 2, pt.speed ?? 190, pt.dmg ?? 7); audio.sfx('flak'); break; }
      case 'rain': { for (let k = 0; k < (pt.n ?? 4); k++) bullet(s, Phaser.Math.Between(20, GAME_W - 20), -10, Math.PI / 2, pt.speed ?? 240, pt.dmg ?? 7); break; }
      case 'sweep': d.sweepT = pt.dur ?? 3; d.sweepSp = pt.speed ?? 240; d.sweepDmg = pt.dmg ?? 8; d.sweepN = 0; break;
      case 'summon': { for (let k = 0; k < (pt.n ?? 2); k++) s.spawn(pt.kind!, Phaser.Math.Clamp(x + (k - ((pt.n ?? 2) - 1) / 2) * 90, 40, GAME_W - 40), y); audio.sfx('horn'); break; }
      case 'charge': d.state = 'charge'; d.ct = 0; d.tx = p.x; s.popup('!', e.x, e.y + 100, '#ff5a3a', 40); audio.sfx('alarm'); break;
    }
  });
  if (d.sweepT > 0) {
    d.sweepT -= dt; d.sweepN = (d.sweepN ?? 0) + dt;
    if (d.sweepN > 0.11) { d.sweepN = 0; bullet(s, e.x, e.y + def.r * 0.6, Math.PI / 2 + Math.sin(e.t * 1.7) * 0.95, d.sweepSp, d.sweepDmg); }
  }
}
void GAME_H;
