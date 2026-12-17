/** Per-attempt mission counters evaluated by objectives. */
export interface MState {
  kills: Record<string, number>; killsAny: number;
  rescued: number; unloaded: number; delivered: number; photos: number; fires: number; boarded: number;
  ringsHit: number; ringsMiss: number; bossDead: boolean;
  civilianHits: number; rareHits: number; friendlyHits: number;
  stars: number; time: number; hullMin: number; distance: number; shots: number; hits: number; protectLost: boolean;
  combo: number; comboT: number; multT: number; bombsUsed: number;
}
export const newMState = (): MState => ({
  kills: {}, killsAny: 0, rescued: 0, unloaded: 0, delivered: 0, photos: 0, fires: 0, boarded: 0,
  ringsHit: 0, ringsMiss: 0, bossDead: false, civilianHits: 0, rareHits: 0, friendlyHits: 0,
  stars: 0, time: 0, hullMin: 1, distance: 0, shots: 0, hits: 0, protectLost: false, combo: 0, comboT: 0, multT: 0, bombsUsed: 0,
});
