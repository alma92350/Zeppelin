import type { Mission, ScriptEvent } from './types';
import { corridor, sp, weather, wind } from './kit';

/**
 * Weather & terrain pack, layered onto existing missions: mountain passes (corridors), rain and snow,
 * crosswind gust zones (opts.dir = -1 pushes left, +1 right) and drifting storm cells.
 */
const gust = (at: number, x: number, dir: 1 | -1): ScriptEvent => sp(at, 'gust', { x, opts: { dir } });
const cell = (at: number, x: number, vx?: number): ScriptEvent => sp(at, 'stormcell', { x, opts: vx ? { vx } : {} });

export const WEATHER_PLAN: Record<string, ScriptEvent[]> = {
  // Alps: a narrow col between two ridges; blizzard over the huts with gust zones in the valley
  al_01: [corridor(4200, 5600, 100, 100), gust(3600, 270, 1)],
  al_02: [weather(500, 'snow', 0.9), gust(1700, 270, 1), gust(3900, 220, -1), gust(5500, 320, 1), weather(7600, 'clear')],
  al_03: [cell(1100, 120, 40), cell(4100, 420, -45)],
  // Andes: a mountain pass in the rain
  an_02: [weather(1500, 'rain', 0.8), corridor(2700, 4100, 90, 90), gust(5200, 250, -1), weather(6800, 'clear')],
  // Atlantic: squall lines drifting across the sea
  at_02: [weather(800, 'rain', 0.6), cell(1500, 100, 50), cell(3800, 440, -50), weather(6000, 'clear')],
  // Canyon: gusts blowing along the walls
  cy_02: [gust(1500, 200, 1), gust(3300, 340, -1), gust(5200, 220, 1)],
  // Siberia: a blizzard night
  si_02: [weather(300, 'snow', 1), gust(2500, 270, -1), gust(4800, 270, 1)],
};

export function withWeather(m: Mission): Mission {
  const ex = WEATHER_PLAN[m.id]; if (!ex) return m;
  return { ...m, script: [...m.script, ...ex].sort((a, b) => a.at - b.at) };
}
