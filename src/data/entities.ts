export type Faction = 'foe' | 'friend' | 'neutral';
/** Altitude band an entity occupies. low = ground-hugging, mid = cruising lane, high = above the clouds. */
export type Layer = 'low' | 'mid' | 'high' | 'both';
export interface FireDef { rate: number; mode: 'aimed' | 'straight' | 'spread' | 'ring'; dmg: number; speed: number; n?: number; spread?: number; range?: number; delay?: number }
export interface KindDef {
  tex: string | string[]; fps?: number;
  hp: number; r: number; faction: Faction; layer: Layer;
  ground?: boolean; zone?: string;
  ai: string; speed: number;
  fire?: FireDef;
  stars: number; xp: number; ram?: number;
  civilian?: boolean; rare?: boolean; boardable?: boolean; indestructible?: boolean;
  scale?: number; noShadow?: boolean; big?: boolean; decor?: boolean;
  drops?: [string, number][];
  name?: { fr: string; en: string };
}

const D = (arr: [string, number][]) => arr;
export const KINDS: Record<string, KindDef> = {
  // ---- foes (air) ----
  biplane: { tex: 'biplane', hp: 2, r: 24, faction: 'foe', layer: 'both', ai: 'swoop', speed: 190, fire: { rate: 1.7, mode: 'aimed', dmg: 7, speed: 250 }, stars: 3, xp: 6, drops: D([['star1', 0.5], ['ammo', 0.06]]), name: { fr: 'Biplan', en: 'Biplane' } },
  ace: { tex: 'ace', hp: 3, r: 24, faction: 'foe', layer: 'both', ai: 'swoop', speed: 240, fire: { rate: 1.4, mode: 'spread', n: 2, spread: 0.25, dmg: 8, speed: 270 }, stars: 6, xp: 10, drops: D([['star1', 0.7], ['repair', 0.08]]), name: { fr: 'As', en: 'Ace' } },
  bandit: { tex: 'bandit', hp: 3, r: 24, faction: 'foe', layer: 'both', ai: 'strafe', speed: 210, fire: { rate: 1.3, mode: 'aimed', dmg: 8, speed: 280 }, stars: 6, xp: 10, drops: D([['star1', 0.7]]), name: { fr: 'Bandit', en: 'Bandit' } },
  desert: { tex: 'desert', hp: 4, r: 24, faction: 'foe', layer: 'both', ai: 'strafe', speed: 230, fire: { rate: 1.2, mode: 'spread', n: 2, spread: 0.3, dmg: 8, speed: 290 }, stars: 8, xp: 12, drops: D([['star1', 0.7], ['ammo', 0.1]]), name: { fr: 'Chasseur du désert', en: 'Desert fighter' } },
  jet: { tex: 'jet', hp: 4, r: 26, faction: 'foe', layer: 'both', ai: 'chase', speed: 300, fire: { rate: 1.1, mode: 'aimed', dmg: 9, speed: 340 }, stars: 8, xp: 14, drops: D([['star5', 0.3], ['repair', 0.08]]), name: { fr: 'Chasseur à réaction', en: 'Jet fighter' } },
  bomber: { tex: 'bomber', hp: 14, r: 48, faction: 'foe', layer: 'both', ai: 'strafe', speed: 85, fire: { rate: 1.7, mode: 'spread', n: 3, spread: 0.35, dmg: 8, speed: 230 }, stars: 15, xp: 25, big: true, drops: D([['star5', 0.8], ['fuelcan', 0.25]]), name: { fr: 'Bombardier', en: 'Bomber' } },
  gunship: { tex: 'gunship', hp: 12, r: 38, faction: 'foe', layer: 'both', ai: 'hover', speed: 70, fire: { rate: 1.1, mode: 'aimed', dmg: 8, speed: 260, n: 2, spread: 0.18 }, stars: 12, xp: 20, big: true, drops: D([['star5', 0.8], ['ammo', 0.3]]), name: { fr: 'Dirigeable de combat', en: 'Gunship' } },
  pirate: { tex: 'pirate', hp: 26, r: 50, faction: 'foe', layer: 'both', ai: 'hover', speed: 70, fire: { rate: 1.3, mode: 'spread', n: 3, spread: 0.3, dmg: 9, speed: 250 }, stars: 30, xp: 40, boardable: true, big: true, drops: D([['star25', 0.6], ['repair', 0.5]]), name: { fr: 'Dirigeable pirate', en: 'Pirate airship' } },
  // ---- foes (ground / sea) ----
  aa: { tex: 'aa', hp: 4, r: 20, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, fire: { rate: 1.9, mode: 'aimed', dmg: 7, speed: 230, range: 560 }, stars: 5, xp: 8, drops: D([['star1', 0.6]]), name: { fr: 'Canon antiaérien', en: 'AA gun' } },
  battery: { tex: 'battery', hp: 12, r: 34, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, fire: { rate: 1.6, mode: 'spread', n: 3, spread: 0.3, dmg: 7, speed: 230, range: 620 }, stars: 12, xp: 16, big: true, drops: D([['star5', 0.7], ['ammo', 0.3]]), name: { fr: 'Batterie', en: 'Battery' } },
  ship: { tex: 'ship', hp: 14, r: 40, faction: 'foe', layer: 'both', ground: true, ai: 'convoy', speed: 30, fire: { rate: 1.7, mode: 'aimed', dmg: 8, speed: 230, range: 560 }, stars: 15, xp: 18, big: true, drops: D([['star5', 0.8]]), name: { fr: 'Navire de guerre', en: 'Warship' } },
  sub: { tex: 'sub', hp: 10, r: 30, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, fire: { rate: 2.2, mode: 'aimed', dmg: 9, speed: 210, range: 520 }, stars: 18, xp: 20, big: true, drops: D([['star5', 0.8]]), name: { fr: 'Sous-marin', en: 'Submarine' } },
  bridge: { tex: 'bridge', hp: 18, r: 80, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 20, xp: 20, big: true, drops: D([['star25', 0.5]]), name: { fr: 'Pont', en: 'Bridge' } },
  camp: { tex: 'camp', hp: 8, r: 36, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 10, xp: 12, drops: D([['star5', 0.6], ['fuelcan', 0.4]]), name: { fr: 'Campement', en: 'Camp' } },
  radar: { tex: 'radar', hp: 6, r: 24, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 8, xp: 10, drops: D([['star5', 0.5]]), name: { fr: 'Radar', en: 'Radar' } },
  train: { tex: 'train', hp: 20, r: 40, faction: 'foe', layer: 'both', ground: true, ai: 'convoy', speed: 60, fire: { rate: 1.5, mode: 'aimed', dmg: 8, speed: 230, range: 560 }, stars: 25, xp: 25, big: true, drops: D([['star25', 0.6]]), name: { fr: 'Train blindé', en: 'Armoured train' } },
  // ---- neutral ----
  balloon: { tex: ['balloon0'], hp: 1, r: 26, faction: 'neutral', layer: 'mid', ai: 'drift', speed: 28, stars: 0, xp: 0, civilian: true, drops: D([['star1', 0.3]]), name: { fr: 'Montgolfière', en: 'Hot-air balloon' } },
  wballoon: { tex: 'wballoon', hp: 1, r: 16, faction: 'neutral', layer: 'high', ai: 'drift', speed: 22, stars: 1, xp: 1, drops: D([['star1', 1]]), name: { fr: 'Ballon-sonde', en: 'Weather balloon' } },
  stranded: { tex: 'stranded', hp: 3, r: 30, faction: 'neutral', layer: 'both', ai: 'drift', speed: 20, stars: 0, xp: 0, civilian: true, name: { fr: 'Aéronautes en détresse', en: 'Stranded aeronauts' } },
  goose: { tex: ['goose0', 'goose1'], fps: 6, hp: 1, r: 18, faction: 'neutral', layer: 'mid', ai: 'flock', speed: 90, stars: 0, xp: 0, ram: 6, drops: D([['star1', 0.25]]), name: { fr: 'Oie', en: 'Goose' } },
  gull: { tex: ['gull0', 'gull1'], fps: 7, hp: 1, r: 18, faction: 'neutral', layer: 'low', ai: 'flock', speed: 100, stars: 0, xp: 0, ram: 6, drops: D([['star1', 0.25]]), name: { fr: 'Mouette', en: 'Gull' } },
  eagle: { tex: ['eagle0', 'eagle1'], fps: 5, hp: 2, r: 26, faction: 'neutral', layer: 'mid', ai: 'flock', speed: 130, stars: 0, xp: 0, rare: true, ram: 10, name: { fr: 'Aigle royal', en: 'Golden eagle' } },
  condor: { tex: ['condor0', 'condor1'], fps: 3, hp: 3, r: 32, faction: 'neutral', layer: 'high', ai: 'flock', speed: 110, stars: 0, xp: 0, rare: true, ram: 12, name: { fr: 'Condor des Andes', en: 'Andean condor' } },
  whale: { tex: 'whale', hp: 99, r: 40, faction: 'neutral', layer: 'low', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, decor: true, name: { fr: 'Baleine d\'or', en: 'Golden whale' } },
  // ---- friends ----
  ally: { tex: 'ally', hp: 20, r: 24, faction: 'friend', layer: 'both', ai: 'ally', speed: 260, fire: { rate: 0.5, mode: 'aimed', dmg: 3, speed: 420, range: 520 }, stars: 0, xp: 0, name: { fr: 'Ailier', en: 'Wingman' } },
  allyjet: { tex: 'allyjet', hp: 30, r: 26, faction: 'friend', layer: 'both', ai: 'ally', speed: 300, fire: { rate: 0.4, mode: 'aimed', dmg: 4, speed: 440, range: 560 }, stars: 0, xp: 0, name: { fr: 'Chasseur allié', en: 'Allied jet' } },
  tanker: { tex: 'tanker', hp: 60, r: 44, faction: 'friend', layer: 'both', ai: 'tanker', speed: 40, stars: 0, xp: 0, big: true, name: { fr: 'Dirigeable-citerne', en: 'Tanker blimp' } },
  liner: { tex: 'liner', hp: 160, r: 55, faction: 'friend', layer: 'both', ai: 'liner', speed: 0, stars: 0, xp: 0, big: true, name: { fr: 'Paquebot des airs', en: 'Passenger liner' } },
  truck: { tex: 'truck', hp: 14, r: 16, faction: 'friend', layer: 'both', ground: true, ai: 'convoy', speed: 55, stars: 0, xp: 0, name: { fr: 'Camion de ravitaillement', en: 'Supply truck' } },
  // ---- hazards ----
  peak: { tex: 'peak', hp: 999, r: 60, faction: 'neutral', layer: 'low', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, ram: 40, indestructible: true, noShadow: true, name: { fr: 'Sommet', en: 'Peak' } },
  mesa: { tex: 'mesa', hp: 999, r: 58, faction: 'neutral', layer: 'low', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, ram: 40, indestructible: true, noShadow: true, name: { fr: 'Butte', en: 'Mesa' } },
  iceberg: { tex: 'iceberg', hp: 999, r: 52, faction: 'neutral', layer: 'low', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, ram: 30, indestructible: true, noShadow: true, name: { fr: 'Iceberg', en: 'Iceberg' } },
  island: { tex: 'island', hp: 999, r: 0, faction: 'neutral', layer: 'low', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, decor: true },
  storm: { tex: 'storm', hp: 999, r: 95, faction: 'neutral', layer: 'high', ai: 'stormcloud', speed: 20, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'storm', name: { fr: 'Orage', en: 'Storm' } },
  fogpuff: { tex: 'fogpuff', hp: 999, r: 0, faction: 'neutral', layer: 'both', ai: 'drift', speed: 15, stars: 0, xp: 0, indestructible: true, noShadow: true, decor: true, zone: 'fog' },
  dust: { tex: 'dust', hp: 999, r: 0, faction: 'neutral', layer: 'both', ai: 'drift', speed: 40, stars: 0, xp: 0, indestructible: true, noShadow: true, decor: true, zone: 'dust' },
  gust: { tex: 'gust', hp: 999, r: 80, faction: 'neutral', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, decor: true, zone: 'gust', name: { fr: 'Rafale', en: 'Gust' } },
  stormcell: { tex: 'storm', hp: 999, r: 85, faction: 'neutral', layer: 'high', ai: 'cell', speed: 26, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'storm', name: { fr: 'Cellule orageuse', en: 'Storm cell' } },
  thermal: { tex: 'thermal', hp: 999, r: 60, faction: 'neutral', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, decor: true, zone: 'thermal' },
  // ---- mission zones & objects ----
  village: { tex: 'village', hp: 999, r: 60, faction: 'friend', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'village', decor: true, name: { fr: 'Village', en: 'Village' } },
  hut: { tex: 'hut', hp: 999, r: 40, faction: 'friend', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'village', decor: true, name: { fr: 'Refuge', en: 'Mountain hut' } },
  lighthouse: { tex: 'lighthouse', hp: 999, r: 40, faction: 'friend', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'village', decor: true, name: { fr: 'Phare', en: 'Lighthouse' } },
  safe: { tex: 'safe', hp: 999, r: 70, faction: 'friend', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'safe', decor: true, name: { fr: 'Zone sûre', en: 'Safe zone' } },
  person: { tex: 'person', hp: 999, r: 34, faction: 'friend', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'person', decor: true, name: { fr: 'Personne à secourir', en: 'Person to rescue' } },
  lake: { tex: 'lake', hp: 999, r: 70, faction: 'neutral', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'lake', decor: true, name: { fr: 'Lac', en: 'Lake' } },
  fire: { tex: ['fire0', 'fire1'], fps: 6, hp: 3, r: 30, faction: 'foe', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 4, xp: 6, noShadow: true, zone: 'fire', name: { fr: 'Incendie', en: 'Fire' } },
  poi: { tex: 'poi', hp: 999, r: 50, faction: 'neutral', layer: 'both', ground: true, ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'poi', decor: true, name: { fr: 'Point d\'intérêt', en: 'Point of interest' } },
  ring: { tex: 'ring', hp: 999, r: 70, faction: 'neutral', layer: 'both', ai: 'static', speed: 0, stars: 0, xp: 0, indestructible: true, noShadow: true, zone: 'ring', decor: true, name: { fr: 'Anneau', en: 'Ring' } },
};

export const PICKUPS: Record<string, { tex: string; value?: number; label?: { fr: string; en: string } }> = {
  star1: { tex: 'star1', value: 1 }, star5: { tex: 'star5', value: 5 }, star25: { tex: 'star25', value: 25 },
  repair: { tex: 'repair', value: 35 }, fuelcan: { tex: 'fuelcan', value: 40 }, ammo: { tex: 'ammo' },
  shieldp: { tex: 'shieldp' }, magnetp: { tex: 'magnetp' }, multi: { tex: 'multi' }, mystery: { tex: 'mystery' }, golden: { tex: 'golden', value: 100 },
};
