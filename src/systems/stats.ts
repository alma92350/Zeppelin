import { airshipById, type AirshipDef } from '../data/airships';
import { save, tierOf, hasUnlock } from './save';

export interface ShipStats {
  def: AirshipDef;
  maxHull: number; speed: number; inertia: number; maxFuel: number; burn: number; maxGas: number;
  leakResist: number; cargo: number; hardpoints: number; gunDmg: number; fireInterval: number;
  ammo: { guns: number; flak: number; missiles: number; bombs: number };
  repair: number; boardPower: number; pickupRadius: number; radar: number;
  searchlight: boolean; shield: boolean; boost: boolean; smoke: boolean; drone: boolean; hydrogen: boolean;
  weapons: string[]; special: string | null;
}

/** Pure function of (airship, upgrade tiers, unlocks). */
export function computeStats(shipId = save.airship, tier: (slot: string, ship?: string) => number = tierOf, has: (id: string) => boolean = hasUnlock): ShipStats {
  const def = airshipById(shipId);
  const t = (s: string) => tier(s, shipId);
  const s = def.stats;
  const hardpoints = Math.min(def.hardpoints.length, def.baseHardpoints + t('hardpoints'));
  const am = 1 + 0.25 * t('ammo');
  const weapons = ['guns'];
  if (has('flak')) weapons.push('flak');
  if (has('missiles')) weapons.push('missiles');
  const specials = ['shield', 'boost', 'smoke'].filter((x) => has(x) || (x === 'shield' && def.builtinShield));
  return {
    def,
    maxHull: Math.round(s.hull * (1 + 0.18 * t('envelope'))),
    speed: s.speed * (1 + 0.07 * t('engines')),
    inertia: s.inertia * (1 + 0.07 * t('engines')),
    maxFuel: Math.round(s.fuel * (1 + 0.2 * t('tanks'))),
    burn: s.burn,
    maxGas: s.gas,
    leakResist: Math.min(0.9, 0.15 * t('gascells')),
    cargo: s.cargo + 3 * t('cargo'),
    hardpoints,
    gunDmg: 1 + 0.12 * (hardpoints - 1),
    fireInterval: Math.max(0.09, 0.17 - 0.004 * t('engines')),
    ammo: { guns: Math.round(400 * am), flak: Math.round(60 * am), missiles: Math.round(10 * am), bombs: Math.round(16 * am) },
    repair: 0.12 * t('crew') + (has('drone') ? 0.8 : 0),
    boardPower: 1 + t('crew'),
    pickupRadius: has('magnet') ? 170 : 40,
    radar: t('radar'),
    searchlight: has('searchlight'),
    shield: specials.includes('shield'), boost: has('boost'), smoke: has('smoke'), drone: has('drone'),
    hydrogen: !has('helium'),
    weapons,
    special: specials.includes(save.equipped.special) ? save.equipped.special : (specials[0] ?? null),
  };
}
