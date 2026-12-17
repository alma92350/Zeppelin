import type { Mission } from './types';
import { FRANCE } from './missions_france';

export const MISSIONS: Mission[] = [...FRANCE];
export const missionById = (id: string): Mission => MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
export const missionsOfRegion = (r: string) => MISSIONS.filter((m) => m.region === r).sort((a, b) => a.order - b.order);
