import { settings, saveSettings } from './settings';

export interface MissionRecord { done: boolean; medal: 0 | 1 | 2 | 3; best: number }
export interface SaveData {
  v: 1;
  stars: number; xp: number;
  airship: string; ownedShips: string[];
  livery: string; ownedLiveries: string[];
  emblem: string; ownedEmblems: string[];
  trail: string; ownedTrails: string[];
  upgrades: Record<string, number>; // per airship id → slot map stored as `${ship}:${slot}`
  unlocks: string[];
  equipped: { weapon: string; special: string };
  missions: Record<string, MissionRecord>;
  stats: { kills: number; rescued: number; delivered: number; flights: number; starsEarned: number };
  insurance: number; // purchased "checkpoint insurance" charges
  tutorialDone: boolean;
}

const KEY = 'zeppelin-skies.save.v1';
const fresh = (): SaveData => ({
  v: 1, stars: 0, xp: 0, airship: 'montgolfiere', ownedShips: ['montgolfiere'],
  livery: 'cream', ownedLiveries: ['cream'], emblem: 'none', ownedEmblems: ['none'], trail: 'none', ownedTrails: ['none'],
  upgrades: {}, unlocks: [], equipped: { weapon: 'guns', special: 'shield' }, missions: {},
  stats: { kills: 0, rescued: 0, delivered: 0, flights: 0, starsEarned: 0 }, insurance: 0, tutorialDone: false,
});

export let save: SaveData = load();
function load(): SaveData {
  try { const raw = localStorage.getItem(KEY); if (raw) return migrate({ ...fresh(), ...JSON.parse(raw) }); } catch { /* */ }
  return fresh();
}
/** Forward-compat hook: bump `v` and transform here. */
function migrate(d: SaveData): SaveData { d.v = 1; return d; }

const listeners = new Set<() => void>();
export const onSave = (fn: () => void) => { listeners.add(fn); return () => listeners.delete(fn); };
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* */ } listeners.forEach((f) => f()); }
export function resetSave() { save = fresh(); persist(); }

/** Export / import as a base64 string (no server). */
export function exportSave(): string { return btoa(unescape(encodeURIComponent(JSON.stringify({ save, settings })))); }
export function importSave(code: string): boolean {
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (!o?.save || o.save.v !== 1) return false;
    save = migrate({ ...fresh(), ...o.save });
    if (o.settings) { Object.assign(settings, o.settings); saveSettings(); }
    persist(); return true;
  } catch { return false; }
}

// ---------- levels ----------
export const xpForLevel = (l: number) => Math.round(45 * Math.pow(l - 1, 1.9)); // total xp to reach level l
export function levelFromXp(xp: number) { let l = 1; while (xp >= xpForLevel(l + 1) && l < 30) l++; return l; }
export const pilotLevel = () => levelFromXp(save.xp);

export const slotKey = (ship: string, slot: string) => `${ship}:${slot}`;
export const tierOf = (slot: string, ship = save.airship) => save.upgrades[slotKey(ship, slot)] ?? 0;
export const tierCost = (base: number, tier: number) => Math.round((base * Math.pow(1.6, tier)) / 5) * 5; // cost to buy tier+1
export const missionDone = (id: string) => !!save.missions[id]?.done;
export const hasUnlock = (id: string) => save.unlocks.includes(id);
