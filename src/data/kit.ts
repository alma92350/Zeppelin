import type { Bi, ScriptEvent } from './types';

/** Compact builders for mission scripts. */
export const sp = (at: number, kind: string, o: Partial<ScriptEvent> = {}): ScriptEvent => ({ at, do: 'spawn', kind, ...o });
export const pk = (at: number, kind: string, o: Partial<ScriptEvent> = {}): ScriptEvent => ({ at, do: 'pickup', kind, ...o });
export const say = (at: number, who: string, fr: string, en: string): ScriptEvent => ({ at, do: 'dialog', who, text: { fr, en } });
export const cp = (at: number): ScriptEvent => ({ at, do: 'checkpoint' });
export const weather = (at: number, type: string, intensity = 1): ScriptEvent => ({ at, do: 'weather', type, intensity });
export const wind = (at: number, value: number): ScriptEvent => ({ at, do: 'wind', value });
export const tanker = (at: number, x = 270, life = 40): ScriptEvent => ({ at, do: 'tanker', x, opts: { life } });
export const song = (at: number, s: string): ScriptEvent => ({ at, do: 'music', song: s });
export const corridor = (from: number, to: number, left: number, right: number): ScriptEvent => ({ at: from, do: 'corridor', to, left, right });
export const boss = (at: number, id: string): ScriptEvent => ({ at, do: 'boss', boss: id });

/** Repeat an event generator from..to every `step` px. */
export function rep(from: number, to: number, step: number, fn: (at: number, i: number) => ScriptEvent | ScriptEvent[]): ScriptEvent[] {
  const out: ScriptEvent[] = []; let i = 0;
  for (let at = from; at <= to; at += step, i++) { const r = fn(at, i); if (Array.isArray(r)) out.push(...r); else out.push(r); }
  return out;
}
export const bi = (fr: string, en: string): Bi => ({ fr, en });
export const reachObj = (): import('./types').Objective => ({ id: 'reach', type: 'reach', label: bi('Atteindre l\'arrivée', 'Reach the destination') });
