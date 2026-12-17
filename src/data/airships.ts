export type HardpointType = 'fore' | 'side' | 'turret';
export interface Hardpoint { x: number; y: number; type: HardpointType }
export interface AirshipDef {
  id: string;
  gen: number;
  name: { fr: string; en: string };
  desc: { fr: string; en: string };
  size: 'XS' | 'S' | 'M' | 'L' | 'XL';
  level: number; // pilot level required
  cost: number; // stars
  requires?: string; // mission id that must be completed
  tex: { w: number; h: number };
  body: { x: number; y: number; r: number }[]; // hit circles relative to centre
  stats: { hull: number; speed: number; inertia: number; fuel: number; burn: number; gas: number; cargo: number };
  hardpoints: Hardpoint[]; // all possible, unlocked progressively
  baseHardpoints: number;
  wingmen: number;
  builtinShield?: boolean;
}

export const AIRSHIPS: AirshipDef[] = [
  {
    id: 'montgolfiere', gen: 0, size: 'XS', level: 1, cost: 0, tex: { w: 96, h: 140 },
    name: { fr: 'Montgolfière', en: 'Montgolfière' },
    desc: { fr: 'Ballon à air chaud. Lent, très maniable, une seule mitrailleuse.', en: 'Hot-air balloon. Slow and agile, one light gun.' },
    body: [{ x: 0, y: -22, r: 34 }, { x: 0, y: 38, r: 12 }],
    stats: { hull: 70, speed: 205, inertia: 3.4, fuel: 80, burn: 0.7, gas: 100, cargo: 2 },
    hardpoints: [{ x: 0, y: 40, type: 'fore' }, { x: -14, y: 40, type: 'side' }, { x: 14, y: 40, type: 'side' }], baseHardpoints: 1, wingmen: 0,
  },
  {
    id: 'blimp', gen: 1, size: 'S', level: 2, cost: 300, tex: { w: 72, h: 150 },
    name: { fr: 'Petit dirigeable', en: 'Small blimp' },
    desc: { fr: 'Dirigeable souple : rapide mais fragile.', en: 'Non-rigid blimp: fast but fragile.' },
    body: [{ x: 0, y: -32, r: 22 }, { x: 0, y: 26, r: 22 }],
    stats: { hull: 95, speed: 300, inertia: 3.0, fuel: 95, burn: 0.8, gas: 100, cargo: 4 },
    hardpoints: [{ x: -10, y: -20, type: 'fore' }, { x: 10, y: -20, type: 'fore' }, { x: 0, y: 40, type: 'turret' }, { x: -22, y: 0, type: 'side' }], baseHardpoints: 2, wingmen: 0,
  },
  {
    id: 'zeppelin', gen: 2, size: 'M', level: 4, cost: 900, requires: 'fr_boss', tex: { w: 84, h: 200 },
    name: { fr: 'Zeppelin classique', en: 'Classic Zeppelin' },
    desc: { fr: 'Structure rigide, quatre nacelles moteur. Équilibré.', en: 'Rigid frame, four engine gondolas. Balanced.' },
    body: [{ x: 0, y: -52, r: 26 }, { x: 0, y: 0, r: 30 }, { x: 0, y: 52, r: 26 }],
    stats: { hull: 150, speed: 260, inertia: 2.6, fuel: 120, burn: 0.9, gas: 100, cargo: 8 },
    hardpoints: [{ x: -12, y: -60, type: 'fore' }, { x: 12, y: -60, type: 'fore' }, { x: -30, y: 0, type: 'side' }, { x: 30, y: 0, type: 'side' }, { x: 0, y: 78, type: 'turret' }], baseHardpoints: 3, wingmen: 0,
  },
  {
    id: 'steampunk', gen: 3, size: 'M', level: 7, cost: 2200, requires: 'alps_boss', tex: { w: 120, h: 214 },
    name: { fr: 'Dirigeable steampunk', en: 'Steampunk airship' },
    desc: { fr: 'Laiton, hélices et voiles : plus de points d\'armement et une soute.', en: 'Brass, propellers and sails: more hardpoints and a cargo bay.' },
    body: [{ x: 0, y: -54, r: 28 }, { x: 0, y: 0, r: 34 }, { x: 0, y: 54, r: 28 }],
    stats: { hull: 200, speed: 272, inertia: 2.4, fuel: 130, burn: 1.0, gas: 110, cargo: 12 },
    hardpoints: [{ x: -14, y: -66, type: 'fore' }, { x: 14, y: -66, type: 'fore' }, { x: -44, y: -10, type: 'side' }, { x: 44, y: -10, type: 'side' }, { x: 0, y: 82, type: 'turret' }, { x: 0, y: 20, type: 'turret' }], baseHardpoints: 4, wingmen: 0,
  },
  {
    id: 'catamaran', gen: 4, size: 'L', level: 10, cost: 4500, requires: 'atl_boss', tex: { w: 168, h: 220 },
    name: { fr: 'Catamaran des airs', en: 'Twin-hull catamaran' },
    desc: { fr: 'Deux enveloppes reliées par un pont. Grosse soute, large mais lent.', en: 'Two envelopes joined by a deck. Big cargo, wide but slow.' },
    body: [{ x: -38, y: -30, r: 30 }, { x: -38, y: 30, r: 30 }, { x: 38, y: -30, r: 30 }, { x: 38, y: 30, r: 30 }, { x: 0, y: 0, r: 24 }],
    stats: { hull: 300, speed: 225, inertia: 1.9, fuel: 160, burn: 1.2, gas: 130, cargo: 24 },
    hardpoints: [{ x: -38, y: -70, type: 'fore' }, { x: 38, y: -70, type: 'fore' }, { x: -70, y: 0, type: 'side' }, { x: 70, y: 0, type: 'side' }, { x: 0, y: -10, type: 'turret' }, { x: 0, y: 70, type: 'turret' }, { x: 0, y: 30, type: 'turret' }], baseHardpoints: 5, wingmen: 0,
  },
  {
    id: 'carrier', gen: 5, size: 'XL', level: 13, cost: 9000, requires: 'andes_boss', tex: { w: 190, h: 270 },
    name: { fr: 'Porte-dirigeables', en: 'Airship carrier' },
    desc: { fr: 'Immense bâtiment avec hangar : lance deux ailiers. Lourd.', en: 'Huge ship with a hangar: launches two wingmen. Heavy.' },
    body: [{ x: 0, y: -70, r: 38 }, { x: 0, y: 0, r: 46 }, { x: 0, y: 70, r: 40 }, { x: -50, y: 0, r: 28 }, { x: 50, y: 0, r: 28 }],
    stats: { hull: 460, speed: 195, inertia: 1.5, fuel: 220, burn: 1.6, gas: 160, cargo: 30 },
    hardpoints: [{ x: -20, y: -100, type: 'fore' }, { x: 20, y: -100, type: 'fore' }, { x: -70, y: -20, type: 'side' }, { x: 70, y: -20, type: 'side' }, { x: -40, y: 60, type: 'turret' }, { x: 40, y: 60, type: 'turret' }, { x: 0, y: 110, type: 'turret' }, { x: 0, y: -30, type: 'turret' }], baseHardpoints: 6, wingmen: 2,
  },
  {
    id: 'frigate', gen: 6, size: 'L', level: 16, cost: 14000, requires: 'canyon_boss', tex: { w: 110, h: 250 },
    name: { fr: 'Frégate solaire', en: 'Solar sky-frigate' },
    desc: { fr: 'Composite moderne à panneaux solaires, bouclier intégré, rapide.', en: 'Modern composite with solar panels, built-in shield, fast.' },
    body: [{ x: 0, y: -70, r: 26 }, { x: 0, y: 0, r: 32 }, { x: 0, y: 70, r: 26 }],
    stats: { hull: 360, speed: 330, inertia: 2.8, fuel: 200, burn: 0.7, gas: 150, cargo: 18 },
    hardpoints: [{ x: -14, y: -90, type: 'fore' }, { x: 14, y: -90, type: 'fore' }, { x: -46, y: -10, type: 'side' }, { x: 46, y: -10, type: 'side' }, { x: 0, y: 100, type: 'turret' }, { x: 0, y: 10, type: 'turret' }], baseHardpoints: 5, wingmen: 0, builtinShield: true,
  },
];
export const airshipById = (id: string) => AIRSHIPS.find((a) => a.id === id) ?? AIRSHIPS[0];
