import { AIRSHIPS, airshipById } from '../data/airships';
import { EMBLEMS, LIVERIES, TRAILS, UNLOCKS, UPGRADE_SLOTS } from '../data/upgrades';
import { missionDone, persist, pilotLevel, save, tierCost, tierOf } from './save';

export type BuyResult = { ok: true } | { ok: false; why: 'funds' | 'max' | 'level' | 'mission' | 'owned' | 'unknown' };

export function upgradeCost(slotId: string): number | null {
  const slot = UPGRADE_SLOTS.find((s) => s.id === slotId); if (!slot) return null;
  const t = tierOf(slotId); if (t >= slot.max) return null;
  return tierCost(slot.base, t);
}
export function buyUpgrade(slotId: string): BuyResult {
  const slot = UPGRADE_SLOTS.find((s) => s.id === slotId); if (!slot) return { ok: false, why: 'unknown' };
  const t = tierOf(slotId); if (t >= slot.max) return { ok: false, why: 'max' };
  const c = tierCost(slot.base, t); if (save.stars < c) return { ok: false, why: 'funds' };
  save.stars -= c; save.upgrades[slotId] = t + 1; persist(); return { ok: true };
}
export function buyUnlock(id: string): BuyResult {
  const u = UNLOCKS.find((x) => x.id === id); if (!u) return { ok: false, why: 'unknown' };
  if (save.unlocks.includes(id)) return { ok: false, why: 'owned' };
  if (pilotLevel() < u.level) return { ok: false, why: 'level' };
  if (save.stars < u.cost) return { ok: false, why: 'funds' };
  save.stars -= u.cost; save.unlocks.push(id);
  if (['shield', 'boost', 'smoke'].includes(id) && !['shield', 'boost', 'smoke'].includes(save.equipped.special)) save.equipped.special = id;
  persist(); return { ok: true };
}
export function shipLock(id: string): 'level' | 'mission' | null {
  const a = airshipById(id);
  if (pilotLevel() < a.level) return 'level';
  if (a.requires && !missionDone(a.requires)) return 'mission';
  return null;
}
export function buyShip(id: string): BuyResult {
  const a = AIRSHIPS.find((x) => x.id === id); if (!a) return { ok: false, why: 'unknown' };
  if (save.ownedShips.includes(id)) return { ok: false, why: 'owned' };
  const lock = shipLock(id); if (lock) return { ok: false, why: lock };
  if (save.stars < a.cost) return { ok: false, why: 'funds' };
  save.stars -= a.cost; save.ownedShips.push(id); save.airship = id; persist(); return { ok: true };
}
export function selectShip(id: string) { if (save.ownedShips.includes(id)) { save.airship = id; persist(); } }

type Cosm = 'livery' | 'emblem' | 'trail';
const cosmData = { livery: LIVERIES, emblem: EMBLEMS, trail: TRAILS } as const;
export function buyCosmetic(kind: Cosm, id: string): BuyResult {
  const item = (cosmData[kind] as readonly { id: string; cost: number }[]).find((x) => x.id === id); if (!item) return { ok: false, why: 'unknown' };
  const owned = kind === 'livery' ? save.ownedLiveries : kind === 'emblem' ? save.ownedEmblems : save.ownedTrails;
  if (!owned.includes(id)) {
    if (save.stars < item.cost) return { ok: false, why: 'funds' };
    save.stars -= item.cost; owned.push(id);
  }
  if (kind === 'livery') save.livery = id; else if (kind === 'emblem') save.emblem = id; else save.trail = id;
  persist(); return { ok: true };
}
export function equipSpecial(id: string) { if (save.unlocks.includes(id) || (id === 'shield' && airshipById(save.airship).builtinShield)) { save.equipped.special = id; persist(); } }
