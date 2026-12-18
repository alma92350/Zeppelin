import type { Mission, Tod } from './types';

/**
 * Time of day per mission: the starting look, and optional scripted changes along the way
 * [distance, new time of day]. Missions not listed stay in daylight.
 */
export const TOD_PLAN: Record<string, { start: Tod; then?: [number, Tod][] }> = {
  // France
  fr_01: { start: 'dawn' }, fr_03: { start: 'sunset', then: [[4200, 'dusk']] }, fr_04: { start: 'night' },
  fr_05: { start: 'sunset', then: [[3200, 'dusk'], [5600, 'night']] }, fr_07: { start: 'dusk' }, fr_08: { start: 'dawn' }, fr_boss: { start: 'sunset', then: [[2300, 'dusk']] },
  // Alps
  al_01: { start: 'dawn' }, al_02: { start: 'night' }, al_03: { start: 'sunset', then: [[4400, 'dusk']] }, al_04: { start: 'night' }, al_05: { start: 'dusk' }, alps_boss: { start: 'dawn' },
  // Atlantic
  at_01: { start: 'dawn' }, at_02: { start: 'sunset' }, at_03: { start: 'night' }, at_05: { start: 'dusk' }, atl_boss: { start: 'night' },
  // Andes
  an_01: { start: 'dawn' }, an_03: { start: 'dusk' }, an_04: { start: 'sunset' }, an_05: { start: 'night' }, andes_boss: { start: 'sunset' },
  // Grand Canyon
  cy_01: { start: 'sunset' }, cy_02: { start: 'dusk' }, cy_04: { start: 'dawn' }, cy_05: { start: 'night' }, canyon_boss: { start: 'sunset', then: [[2300, 'dusk']] },
  // Germany
  de_02: { start: 'dawn' }, de_03: { start: 'dusk' }, de_04: { start: 'night' }, de_05: { start: 'sunset' }, de_boss: { start: 'night' },
  // Poland
  pl_02: { start: 'sunset' }, pl_03: { start: 'night' }, pl_boss: { start: 'dusk' },
  // Russia
  ru_01: { start: 'dawn' }, ru_02: { start: 'night' }, ru_03: { start: 'dusk' }, ru_04: { start: 'sunset' }, ru_boss: { start: 'night' },
  // Siberia
  si_01: { start: 'sunset' }, si_02: { start: 'night' }, si_03: { start: 'dawn' }, si_04: { start: 'dusk' }, si_boss: { start: 'dawn' },
  // Peaceful flights
  rv_01: { start: 'dawn' }, rv_03: { start: 'sunset' }, rv_04: { start: 'night' }, tu_01: { start: 'dawn' }, tu_03: { start: 'dawn' }, tu_04: { start: 'sunset' },
  ae_01: { start: 'dawn' }, ae_03: { start: 'dusk' }, ae_04: { start: 'sunset', then: [[5500, 'dusk']] },
  pa_01: { start: 'dawn' }, pa_03: { start: 'sunset' }, pa_04: { start: 'dusk' }, pn_01: { start: 'dawn' }, pn_03: { start: 'sunset' }, pn_04: { start: 'night' },
  pt_01: { start: 'dawn' }, pt_03: { start: 'dusk' }, pt_04: { start: 'sunset', then: [[5000, 'dusk']] }, pc_01: { start: 'sunset' }, pc_02: { start: 'dawn' }, pc_04: { start: 'dusk' },
  // Vladivostok
  vl_01: { start: 'dawn' }, vl_02: { start: 'sunset', then: [[4500, 'dusk']] }, vl_03: { start: 'night' }, vl_boss: { start: 'sunset', then: [[2300, 'dusk'], [4000, 'night']] },
};

export const TOD_ICON: Record<Tod, string> = { day: '☀️', dawn: '🌅', sunset: '🌇', dusk: '🌆', night: '🌙' };

export function withTimeOfDay(m: Mission): Mission {
  const p = TOD_PLAN[m.id]; if (!p) return m;
  return { ...m, tod: p.start, script: [...m.script, ...(p.then ?? []).map(([at, type]) => ({ at, do: 'tod' as const, type }))].sort((a, b) => a.at - b.at) };
}

/** Free flight: the sky and the job change every leg — war, peace, humanitarian, cargo — while the day turns. */
export type FreePhase = 'war' | 'peace' | 'humanitarian' | 'cargo';
export const FREE_LEG = 2400;
export const FREE_PHASES: FreePhase[] = ['war', 'peace', 'humanitarian', 'cargo'];
export const FREE_TODS: Tod[] = ['day', 'sunset', 'dusk', 'night', 'dawn'];
export const FREE_ICON: Record<FreePhase, string> = { war: '⚔️', peace: '🕊️', humanitarian: '📦', cargo: '🧳' };
export const freeLeg = (d: number) => Math.max(0, Math.floor(d / FREE_LEG));
export const freePhase = (d: number): FreePhase => FREE_PHASES[freeLeg(d) % FREE_PHASES.length];
export const freeTod = (d: number): Tod => FREE_TODS[freeLeg(d) % FREE_TODS.length];
