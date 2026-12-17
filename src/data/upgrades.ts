export interface UpgradeSlot {
  id: string;
  name: { fr: string; en: string };
  desc: { fr: string; en: string };
  base: number; // cost of tier 1
  max: number; // tiers
  icon: string;
}
export const UPGRADE_SLOTS: UpgradeSlot[] = [
  { id: 'engines', icon: '⚙️', base: 60, max: 5, name: { fr: 'Moteurs', en: 'Engines' }, desc: { fr: '+7 % vitesse et accélération par niveau', en: '+7% speed and acceleration per tier' } },
  { id: 'envelope', icon: '🛡️', base: 70, max: 5, name: { fr: 'Enveloppe blindée', en: 'Armoured envelope' }, desc: { fr: '+18 % de coque par niveau', en: '+18% hull per tier' } },
  { id: 'tanks', icon: '⛽', base: 50, max: 5, name: { fr: 'Réservoirs', en: 'Fuel tanks' }, desc: { fr: '+20 % de carburant par niveau', en: '+20% fuel per tier' } },
  { id: 'gascells', icon: '🎈', base: 60, max: 5, name: { fr: 'Cellules de gaz', en: 'Gas cells' }, desc: { fr: 'Fuites de gaz réduites', en: 'Reduced gas leaks' } },
  { id: 'cargo', icon: '📦', base: 50, max: 5, name: { fr: 'Soute', en: 'Cargo bay' }, desc: { fr: '+3 places de fret/passagers par niveau', en: '+3 cargo/passenger slots per tier' } },
  { id: 'hardpoints', icon: '🔫', base: 90, max: 5, name: { fr: 'Points d\'armement', en: 'Hardpoints' }, desc: { fr: '+1 canon (selon la coque)', en: '+1 gun mount (depends on hull)' } },
  { id: 'ammo', icon: '🧨', base: 50, max: 5, name: { fr: 'Soutes à munitions', en: 'Ammo racks' }, desc: { fr: '+25 % de munitions par niveau', en: '+25% ammo per tier' } },
  { id: 'crew', icon: '🧑‍🔧', base: 80, max: 5, name: { fr: 'Équipage', en: 'Crew' }, desc: { fr: 'Réparations en vol et abordage plus fort', en: 'In-flight repairs and stronger boarding' } },
  { id: 'radar', icon: '📡', base: 70, max: 5, name: { fr: 'Radar', en: 'Radar' }, desc: { fr: 'Alertes de danger plus lointaines', en: 'Longer-range threat warnings' } },
];

export interface UnlockDef { id: string; icon: string; cost: number; level: number; name: { fr: string; en: string }; desc: { fr: string; en: string } }
export const UNLOCKS: UnlockDef[] = [
  { id: 'flak', icon: '💥', cost: 250, level: 2, name: { fr: 'Canon à mitraille', en: 'Flak cannon' }, desc: { fr: 'Gerbe de plombs : parfait contre les nuées d\'oiseaux.', en: 'Shotgun blast: great against bird swarms.' } },
  { id: 'missiles', icon: '🚀', cost: 600, level: 3, name: { fr: 'Missiles guidés', en: 'Homing missiles' }, desc: { fr: 'Munitions limitées, touchent l\'air et le sol.', en: 'Limited ammo, hit air and ground.' } },
  { id: 'shield', icon: '🔵', cost: 300, level: 2, name: { fr: 'Bouclier', en: 'Shield bubble' }, desc: { fr: 'Touche X : invulnérable 4 s (recharge 18 s).', en: 'Key X: invulnerable 4 s (18 s cooldown).' } },
  { id: 'boost', icon: '💨', cost: 300, level: 3, name: { fr: 'Surcharge moteur', en: 'Engine boost' }, desc: { fr: 'Accélération brève (consomme du carburant).', en: 'Short speed burst (burns fuel).' } },
  { id: 'smoke', icon: '🌫️', cost: 400, level: 4, name: { fr: 'Écran de fumée', en: 'Smoke screen' }, desc: { fr: 'Absorbe les tirs ennemis quelques secondes.', en: 'Absorbs enemy fire for a few seconds.' } },
  { id: 'searchlight', icon: '🔦', cost: 200, level: 2, name: { fr: 'Projecteur', en: 'Searchlight' }, desc: { fr: 'Perce le brouillard et la nuit.', en: 'Cuts through fog and night.' } },
  { id: 'drone', icon: '🤖', cost: 500, level: 5, name: { fr: 'Drone de réparation', en: 'Repair drone' }, desc: { fr: 'Répare la coque en continu.', en: 'Continuously repairs the hull.' } },
  { id: 'magnet', icon: '🧲', cost: 350, level: 3, name: { fr: 'Aimant à bonus', en: 'Bonus magnet' }, desc: { fr: 'Attire les bonus proches.', en: 'Pulls nearby bonuses.' } },
  { id: 'helium', icon: '☁️', cost: 450, level: 4, name: { fr: 'Conversion à l\'hélium', en: 'Helium conversion' }, desc: { fr: 'Plus de dégâts d\'incendie : finie l\'hydrogène inflammable.', en: 'No more flammable hydrogen: removes fire damage bonus.' } },
];

export const LIVERIES = [
  { id: 'cream', fr: 'Crème', en: 'Cream', env: 0xe9d8a6, hi: 0xf7ecc8, accent: 0xc0562f, cost: 0 },
  { id: 'tricolore', fr: 'Tricolore', en: 'Tricolore', env: 0xf4f4f4, hi: 0xffffff, accent: 0x2b4fb8, cost: 150, stripe: 0xd23a3a },
  { id: 'brass', fr: 'Laiton', en: 'Brass', env: 0xc99a4b, hi: 0xe8c77c, accent: 0x6b4a2b, cost: 200 },
  { id: 'azure', fr: 'Azur', en: 'Azure', env: 0x7fc4ea, hi: 0xbfe6fa, accent: 0x1f5f8b, cost: 200 },
  { id: 'rose', fr: 'Rose poudré', en: 'Powder pink', env: 0xf0a3b9, hi: 0xfad1dc, accent: 0x9b3b5c, cost: 250 },
  { id: 'pirate', fr: 'Pirate', en: 'Pirate', env: 0x3a3a46, hi: 0x59596a, accent: 0xd8c14a, cost: 400 },
  { id: 'emerald', fr: 'Émeraude', en: 'Emerald', env: 0x5cc98c, hi: 0xa3ecc1, accent: 0x1f6b49, cost: 300 },
];
export const EMBLEMS = [
  { id: 'none', icon: '—', cost: 0 }, { id: 'star', icon: '★', cost: 100 }, { id: 'anchor', icon: '⚓', cost: 150 },
  { id: 'fleur', icon: '⚜', cost: 200 }, { id: 'skull', icon: '☠', cost: 250 }, { id: 'sun', icon: '☀', cost: 250 },
];
export const TRAILS = [
  { id: 'none', color: 0, cost: 0 }, { id: 'white', color: 0xffffff, cost: 120 }, { id: 'gold', color: 0xffd23f, cost: 200 },
  { id: 'rainbow', color: -1, cost: 350 }, { id: 'pink', color: 0xff7ac2, cost: 200 },
];
