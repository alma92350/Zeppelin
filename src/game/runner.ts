import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { KINDS } from '../data/entities';
import { regionById } from '../data/regions';
import { FREE_ICON, FREE_LEG, freeLeg, freePhase, freeTod } from '../data/timeofday';
import type { Mission, Objective, ScriptEvent } from '../data/types';
import { audio } from '../systems/audio';
import { t, tt } from '../i18n';
import type { MissionScene } from './MissionScene';

export interface ObjProgress { cur: number; target: number; done: boolean }

export function evalObjective(o: Objective, s: MissionScene): ObjProgress {
  const ms = s.mstate; const target = o.count ?? 1;
  const mk = (cur: number, tg = target): ObjProgress => ({ cur: Math.min(cur, tg), target: tg, done: cur >= tg });
  switch (o.type) {
    case 'reach': return mk(Math.min(s.distance, s.mission.length), s.mission.length);
    case 'kills': {
      const kinds = o.kind === undefined || o.kind === 'any' ? null : Array.isArray(o.kind) ? o.kind : [o.kind];
      return mk(kinds ? kinds.reduce((a, k) => a + (ms.kills[k] ?? 0), 0) : ms.killsAny);
    }
    case 'deliver': return mk(ms.delivered);
    case 'rescue': return mk(ms.rescued);
    case 'unload': return mk(ms.unloaded);
    case 'photo': return mk(ms.photos);
    case 'extinguish': return mk(ms.fires);
    case 'board': return mk(ms.boarded);
    case 'rings': return mk(ms.ringsHit);
    case 'boss': return mk(ms.bossDead ? 1 : 0, 1);
    case 'protect': return { cur: ms.protectLost ? 0 : 1, target: 1, done: !ms.protectLost && s.distance >= s.mission.length };
    // bonus-only types (evaluated at end, but exposed live)
    case 'noCivilian': return { cur: ms.civilianHits, target: 0, done: ms.civilianHits === 0 };
    case 'noRare': return { cur: ms.rareHits, target: 0, done: ms.rareHits === 0 };
    case 'noFriendly': return { cur: ms.friendlyHits, target: 0, done: ms.friendlyHits === 0 };
    case 'hull': { const p = (s.ship.hull / s.ship.stats.maxHull) * 100; return { cur: Math.round(p), target, done: p >= target }; }
    case 'stars': return mk(ms.stars);
    case 'speed': return { cur: Math.round(ms.time), target, done: ms.time <= target };
    default: return { cur: 0, target: 1, done: false };
  }
}

export interface MissionResult {
  missionId: string; success: boolean; reason: string; detail?: string; collectedStars: number; rewardStars: number; xp: number; medal: 0 | 1 | 2 | 3;
  bonusDone: string[]; bonusAll: string[]; hullPct: number; time: number; kills: number; rescued: number; delivered: number; unloaded: number;
  checkpoint: unknown; deaths: number;
}

function causeText(s: MissionScene): string {
  const h = s.ship.lastHit; const who = h.who ? tt(h.who) : '';
  if (s.ship.hull > 0) return '';
  return t('cause_' + h.type).replace('{who}', who || t('cause_unknownWho'));
}

export function evaluateResult(s: MissionScene, success: boolean, reason: string): MissionResult {
  const m = s.mission; const ms = s.mstate;
  const bonusDone = m.bonus.filter((b) => evalObjective(b, s).done).map((b) => b.id);
  const hullPct = s.ship.hull / s.ship.stats.maxHull;
  let medal: 0 | 1 | 2 | 3 = 0;
  if (success) {
    medal = 1;
    if (bonusDone.length >= 1 || hullPct >= 0.5) medal = 2;
    if (bonusDone.length === m.bonus.length && hullPct >= (m.goldHull ?? 60) / 100) medal = 3;
  }
  const factor = [0, 1, 1.2, 1.5][medal];
  return {
    missionId: m.id, success, reason, detail: success ? undefined : causeText(s), collectedStars: ms.stars, rewardStars: success ? Math.round(m.rewards.stars * factor) : 0,
    xp: success ? Math.round(m.rewards.xp * factor + s.xpGain) : Math.round(s.xpGain * 0.5),
    medal, bonusDone, bonusAll: m.bonus.map((b) => b.id), hullPct, time: ms.time, kills: ms.killsAny, rescued: ms.rescued, delivered: ms.delivered, unloaded: ms.unloaded,
    checkpoint: s.checkpoint ?? null, deaths: s.deaths,
  };
}

export class Runner {
  private events: ScriptEvent[]; private idx = 0; private ffNext = 0; private ffLeg = -1; private ffDone = new Set<string>();
  constructor(private s: MissionScene, private m: Mission) {
    this.events = [...m.script].sort((a, b) => a.at - b.at);
  }

  /** Skip past events (restart at checkpoint) but replay stateful ones. */
  start(dist: number) {
    for (const ev of this.events) if (ev.do === 'corridor') this.s.corridor.push({ from: ev.at, to: ev.to ?? ev.at + 1000, left: ev.left ?? 120, right: ev.right ?? 120 });
    this.ffNext = dist + 400; this.ffLeg = freeLeg(dist) - 1;
    while (this.idx < this.events.length && this.events[this.idx].at <= dist) {
      const ev = this.events[this.idx++];
      if (ev.do === 'weather' || ev.do === 'wind' || ev.do === 'music') this.exec(ev);
    }
  }

  update(_dt: number) {
    const d = this.s.distance;
    while (this.idx < this.events.length && this.events[this.idx].at <= d) { const ev = this.events[this.idx++]; if (ev.do !== 'corridor') this.exec(ev); }
    if (this.m.endless) this.freeFlight(d);
  }

  private freeFlight(d: number) {
    const s = this.s; const leg = freeLeg(d); const phase = freePhase(d); const local = d - leg * FREE_LEG;
    if (leg !== this.ffLeg) { // a new leg: the day turns, the job changes
      this.ffLeg = leg; this.ffDone.clear(); s.ffPhase = phase;
      if (leg > 0) s.setTod(freeTod(d));
      const msg = {
        war: ['Zone hostile : à vous de jouer !', 'Hostile zone — here we go!'], peace: ['Ciel calme : profitez du paysage.', 'Calm skies — enjoy the view.'],
        humanitarian: ['Livraison humanitaire : larguez les caisses (B) sur les villages.', 'Humanitarian run: drop crates (B) on the villages.'],
        cargo: ['Transport : embarquez les passagers et déposez-les sur la zone verte.', 'Transport: pick up passengers and drop them on the green pad.'],
      }[phase];
      s.toast(FREE_ICON[phase], tt({ fr: msg[0], en: msg[1] }));
      if (phase === 'humanitarian') s.grantSupplies(10);
    }
    const once = (key: string, at: number, fn: () => void) => { if (local >= at && !this.ffDone.has(key)) { this.ffDone.add(key); fn(); } };
    if (phase === 'humanitarian') {
      for (const at of [300, 900, 1500, 2000]) once('v' + at, at, () => this.spawn({ at: d, do: 'spawn', kind: Math.random() < 0.5 ? 'village' : 'hut', x: 'rand', opts: { need: 2 } }));
    } else if (phase === 'cargo') {
      for (const [k, at] of [[0, 200], [1, 1000]] as const) {
        once('p' + k, at, () => { this.spawn({ at: d, do: 'spawn', kind: 'person', x: 'rand' }); this.spawn({ at: d, do: 'spawn', kind: 'person', x: 'rand', y: -150 }); });
        once('s' + k, at + 650, () => this.spawn({ at: d, do: 'spawn', kind: 'safe', x: 270 }));
      }
    } else if (phase === 'peace') {
      for (const at of [300, 1000, 1700]) once('r' + at, at, () => { this.spawn({ at: d, do: 'spawn', kind: Math.random() < 0.5 ? 'poi' : 'ring', x: 'rand' }); });
    }
    if (d < this.ffNext) return;
    const r = regionById(this.m.region);
    const ramp = Math.min(1, d / 14000);
    const war = phase === 'war';
    this.ffNext = d + (war ? 620 - 340 * ramp : 900);
    let pool = r.freeFlight.filter((k) => (k.from ?? 0) <= d && (war || KINDS[k.kind].faction !== 'foe'));
    if (!pool.length) pool = [{ kind: 'goose', w: 1 }, { kind: 'balloon', w: 1 }];
    // non-war legs carry a few mild hazards only (weaker birds, hot-air balloons, drifting storms); humanitarian legs keep some pressure
    if (phase === 'humanitarian' && Math.random() < 0.3) pool = r.freeFlight.filter((k) => (k.from ?? 0) <= d);
    const total = pool.reduce((a, k) => a + k.w, 0); let pick = Math.random() * total; let kind = pool[0].kind;
    for (const k of pool) { pick -= k.w; if (pick <= 0) { kind = k.kind; break; } }
    const def = KINDS[kind];
    const n = def.big || def.ground ? 1 : 1 + Math.floor(Math.random() * (1 + ramp * 3));
    this.spawn({ at: d, do: 'spawn', kind, n: war ? n : 1, x: 'rand', form: def.ai === 'flock' ? 'rand' : 'line' });
    if (Math.floor(d / 2600) !== Math.floor((d - 400) / 2600)) { this.s.spawnPickup('fuelcan', 100 + Math.random() * 340, -40); }
    if (Math.random() < (war ? 0.22 : 0.4)) this.pickups({ at: d, do: 'pickup', kind: Math.random() < 0.2 ? 'star25' : 'star5', x: 'rand', n: 1 });
    if (Math.random() < 0.06) this.pickups({ at: d, do: 'pickup', kind: Math.random() < 0.5 ? 'repair' : 'ammo', x: 'rand', n: 1 });
    if (Math.floor(d / 5200) !== Math.floor((d - 620) / 5200)) this.s.spawn('tanker', 270, -140, { life: 40 });
    if (Math.floor(d / 3000) !== Math.floor((d - 620) / 3000)) this.s.setCheckpoint();
  }

  private exec(ev: ScriptEvent) {
    const s = this.s;
    switch (ev.do) {
      case 'spawn': this.spawn(ev); break;
      case 'pickup': this.pickups(ev); break;
      case 'weather': s.setWeather(ev.type ?? 'clear', ev.intensity ?? 1); break;
      case 'wind': s.setWind(ev.value ?? 0); break;
      case 'dialog': s.toast(ev.who ?? '', tt(ev.text)); break;
      case 'checkpoint': s.setCheckpoint(); break;
      case 'tanker': s.spawn('tanker', typeof ev.x === 'number' ? ev.x : GAME_W / 2, -140, { ...(ev.opts ?? {}) }); break;
      case 'boss': s.spawnBoss(ev.boss ?? ''); break;
      case 'tod': s.setTod((ev.type ?? 'day') as import('../data/types').Tod); break;
      case 'music': if (ev.song) audio.playSong(ev.song); break;
      case 'clearHazards': break;
      default: break;
    }
  }

  private baseX(x: ScriptEvent['x']): number {
    const s = this.s;
    if (typeof x === 'number') return x;
    if (x === 'player') return s.ship.x;
    if (x === 'left') return 40; if (x === 'right') return GAME_W - 40;
    return Phaser.Math.Between(80, GAME_W - 80);
  }

  private pickups(ev: ScriptEvent) {
    const n = ev.n ?? 1; const bx = this.baseX(ev.x); const dy = ev.dy ?? 60; const dx = ev.dx ?? 0;
    for (let i = 0; i < n; i++) this.s.spawnPickup(ev.kind ?? 'star1', Phaser.Math.Clamp(bx + dx * i + (ev.form === 'rand' ? Phaser.Math.Between(-120, 120) : 0), 40, GAME_W - 40), -30 - i * dy);
  }

  private spawn(ev: ScriptEvent) {
    const s = this.s; const kind = ev.kind!; const def = KINDS[kind]; if (!def) { console.warn('unknown kind', kind); return; }
    const n = ev.n ?? 1; const form = ev.form ?? (n > 1 || typeof ev.x === 'number' ? 'line' : 'rand'); const dx = ev.dx ?? (def.big ? 140 : 70); const dy = ev.dy ?? 80;
    const bx = this.baseX(ev.x ?? 'rand');
    for (let i = 0; i < n; i++) {
      const o = { ...(ev.opts ?? {}) } as Record<string, any>;
      let x = bx; let y: number | undefined = ev.y;
      const c = i - (n - 1) / 2;
      if (form === 'line') x = bx + c * dx;
      else if (form === 'v') { x = bx + c * dx; y = (ev.y ?? -60) - Math.abs(c) * dy; }
      else if (form === 'col') { y = (ev.y ?? -60) - i * dy; }
      else if (form === 'rand') x = this.baseX('rand');
      else if (form === 'ring') { const a = (i / n) * Math.PI * 2; x = bx + Math.cos(a) * 120; y = (ev.y ?? -200) + Math.sin(a) * 120; }
      if (def.ai === 'flock') {
        const dir = ev.x === 'left' ? 1 : ev.x === 'right' ? -1 : Math.random() < 0.5 ? 1 : -1;
        x = dir > 0 ? -40 - i * 26 : GAME_W + 40 + i * 26; y = (ev.y ?? Phaser.Math.Between(120, 520)) + Phaser.Math.Between(-30, 30);
        o.vx = dir * def.speed * (0.9 + Math.random() * 0.2); o.vy = 20 + Math.random() * 30;
      } else if (def.ai === 'strafe') {
        const left = ev.x === 'left' ? true : ev.x === 'right' ? false : Math.random() < 0.5;
        x = left ? -50 - i * 90 : GAME_W + 50 + i * 90; y = ev.y ?? Phaser.Math.Between(110, 320); o.hy = y;
      }
      x = Phaser.Math.Clamp(x, def.ai === 'flock' || def.ai === 'strafe' ? -400 : 30, def.ai === 'flock' || def.ai === 'strafe' ? GAME_W + 400 : GAME_W - 30);
      s.spawn(kind, x, y, o);
    }
  }
}
export const _unused = GAME_H;
