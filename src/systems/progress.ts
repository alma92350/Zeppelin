import { save, persist, levelFromXp, pilotLevel, type MissionRecord } from './save';
import type { MissionResult } from '../game/runner';
import { AIRSHIPS } from '../data/airships';

export interface Applied { levelUp: boolean; level: number; unlockedShips: string[]; stars: number; xp: number; firstClear: boolean }

/** Bank the results of a mission attempt into the save file. */
/** `bankFraction` multiplies the 50% banked on failure (2 = bank everything, used by free flight). */
export function applyResult(res: MissionResult, bankFraction = 1): Applied {
  const lvBefore = pilotLevel();
  const banked = res.success ? res.collectedStars + res.rewardStars : Math.round(res.collectedStars * 0.5 * bankFraction);
  const rec: MissionRecord = save.missions[res.missionId] ?? { done: false, medal: 0, best: 0 };
  const first = !rec.done && res.success;
  if (res.success) { rec.done = true; rec.medal = Math.max(rec.medal, res.medal) as 0 | 1 | 2 | 3; }
  rec.best = Math.max(rec.best, res.collectedStars);
  save.missions[res.missionId] = rec;
  save.stars += banked; save.xp += res.xp;
  save.stats.starsEarned += banked; save.stats.kills += res.kills; save.stats.rescued += res.rescued; save.stats.delivered += res.delivered; save.stats.flights++;
  persist();
  const lv = levelFromXp(save.xp);
  const unlockedShips = AIRSHIPS.filter((a) => a.level > lvBefore && a.level <= lv).map((a) => a.id);
  return { levelUp: lv > lvBefore, level: lv, unlockedShips, stars: banked, xp: res.xp, firstClear: first };
}
