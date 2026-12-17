import type { Action } from './bindings';

export interface Settings {
  lang: 'fr' | 'en';
  master: number; music: number; sfx: number; muted: boolean;
  quality: 'auto' | 'low' | 'medium' | 'high';
  reduceMotion: boolean; flashLimiter: boolean; colorBlind: boolean;
  difficulty: 'casual' | 'standard' | 'ace';
  hudScale: number; leftHanded: boolean; autoFire: boolean | null; // null = by device
  bindings: Partial<Record<Action, string[]>>;
}

const KEY = 'zeppelin-skies.settings.v1';
const defaults = (): Settings => ({
  lang: (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en')) ? 'en' : 'fr',
  master: 0.8, music: 0.6, sfx: 0.8, muted: false,
  quality: 'auto', reduceMotion: false, flashLimiter: false, colorBlind: false,
  difficulty: 'standard', hudScale: 1, leftHanded: false, autoFire: null, bindings: {},
});

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaults(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaults();
}

export const settings: Settings = load();
const listeners = new Set<() => void>();
export function onSettings(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); }
export function saveSettings() {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  listeners.forEach((f) => f());
}
export function updateSettings(p: Partial<Settings>) { Object.assign(settings, p); saveSettings(); }
