import type { Mission } from './types';
import { FRANCE } from './missions_france';
import { ALPS, ATLANTIC, ANDES, CANYON } from './missions_regions';
import { RIVIERA, TULIPS, AEGEAN, P_ALPS, P_ANDES, P_ATLANTIC, P_CANYON } from './missions_peace';
import { GERMANY, POLAND, RUSSIA, SIBERIA, VLADIVOSTOK } from './missions_eurasia';

import { withTimeOfDay } from './timeofday';
import { withWeather } from './weatherpack';
export const MISSIONS: Mission[] = [...FRANCE, ...ALPS, ...ATLANTIC, ...ANDES, ...CANYON, ...GERMANY, ...POLAND, ...RUSSIA, ...SIBERIA, ...VLADIVOSTOK, ...RIVIERA, ...TULIPS, ...AEGEAN, ...P_ALPS, ...P_ANDES, ...P_ATLANTIC, ...P_CANYON].map(withTimeOfDay).map(withWeather);
export const missionById = (id: string): Mission => MISSIONS.find((m) => m.id === id) ?? (id.endsWith('_free') ? freeFlight(id.replace('_free', '')) : MISSIONS[0]);
export const missionsOfRegion = (r: string) => MISSIONS.filter((m) => m.region === r).sort((a, b) => a.order - b.order);

import { REGIONS } from './regions';
export const BOSS_OF: Record<string, string> = { france: 'fr_boss', alps: 'alps_boss', atlantic: 'atl_boss', andes: 'andes_boss', canyon: 'canyon_boss', germany: 'de_boss', poland: 'pl_boss', russia: 'ru_boss', siberia: 'si_boss', vladivostok: 'vl_boss', riviera: 'rv_04', tulips: 'tu_04', aegean: 'ae_04', p_alps: 'pa_04', p_andes: 'pn_04', p_atlantic: 'pt_04', p_canyon: 'pc_04' };
export function freeFlight(region: string): Mission {
  const r = REGIONS.find((x) => x.id === region)!;
  return {
    id: `${region}_free`, region, order: 99, archetype: 'free', length: 1e9, endless: true,
    title: { fr: `Vol libre — ${r.name.fr}`, en: `Free flight — ${r.name.en}` },
    brief: { fr: 'Volez aussi loin que possible. Les dangers augmentent avec la distance. Un ravitailleur passe de temps en temps.', en: 'Fly as far as you can. Danger grows with distance. A tanker drops by now and then.' },
    objectives: [], bonus: [], script: [], rewards: { stars: 0, xp: 0 },
  };
}
export const allMissions = (): Mission[] => [...MISSIONS, ...REGIONS.map((r) => freeFlight(r.id))];
