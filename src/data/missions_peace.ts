import type { Mission } from './types';
import { bi, cp, pk, rep, reachObj, say, sp, weather, wind } from './kit';
import { fast, hull, mk, noCiv } from './missions_regions';

/** Peaceful flights: passengers, cargo and sightseeing. No enemies — only birds, wind, fog and the odd storm. */
const calm: Mission['script'] = [];
void calm;
const goods = (at: number) => [pk(at, 'repair', { x: 'rand' }), pk(at + 700, 'star5', { x: 'rand', n: 3, dy: 80 }), pk(at + 1500, 'fuelcan', { x: 'rand' })];
const birds = (from: number, to: number, step: number, kind = 'goose') => rep(from, to, step, (at, i) => sp(at, i % 3 === 2 ? 'gull' : kind, { x: 'rand', n: 3 + (i % 3), form: 'v' }));
const noBirds = { id: 'nr', type: 'noRare' as const, label: bi('Ne touchez aucun oiseau rare', 'Harm no rare bird') };
const peace: Partial<Mission> = { peaceful: true };
const PASS = (a: number, side: number) => [sp(a, 'person', { x: 150 + side }), sp(a + 60, 'person', { x: 330 - side / 2 })];

// ============================ RIVIERA ============================
export const RIVIERA: Mission[] = [
  mk({ id: 'rv_01', region: 'riviera', order: 1, archetype: 'tour', length: 6500, title: bi('Croisière sur la Côte', 'Coastal cruise'), who: 'Hôtesse',
    brief: bi('Un vol touristique tout en douceur : survolez les trois plus beaux panoramas de la Riviera pendant que les passagers prennent des photos.', 'A gentle sightseeing flight: hover over the three finest vistas of the Riviera while passengers take photos.'),
    intro: bi('Pas d\'ennemis aujourd\'hui, profitez de la vue !', 'No enemies today — enjoy the view!'),
    obj: [reachObj(), { id: 'ph', type: 'photo', count: 3, label: bi('Survoler les panoramas', 'Hover over the vistas') }], bonus: [hull(80), noBirds], stars: 100, xp: 60, extra: peace,
    script: [say(80, 'Hôtesse', 'Les passagers adorent le Cap d\'Antibes !', 'Passengers love Cap d\'Antibes!'), sp(700, 'poi', { x: 190 }), sp(2700, 'poi', { x: 370 }), cp(3200), sp(4700, 'poi', { x: 250 }), sp(1500, 'balloon', { x: 120 }), sp(3600, 'balloon', { x: 400 }), ...birds(500, 6000, 800, 'gull'), ...goods(1200)] }),
  mk({ id: 'rv_02', region: 'riviera', order: 2, archetype: 'passenger', length: 7000, title: bi('Navette des Îles', 'Island shuttle'), who: 'Hôtesse',
    brief: bi('Embarquez les vacanciers sur les plages (approchez-vous) et déposez-les à la zone d\'accueil. Deux places à bord : faites la navette.', 'Pick up holidaymakers on the beaches (fly over them) and drop them at the welcome pad. Two seats aboard — shuttle them.'),
    intro: bi('Doucement avec les passagers, s\'il vous plaît.', 'Gently with the passengers, please.'),
    obj: [reachObj(), { id: 'r', type: 'rescue', count: 6, label: bi('Embarquer des passagers', 'Board passengers') }, { id: 'u', type: 'unload', count: 6, label: bi('Les déposer à l\'accueil', 'Drop them at the pad') }], bonus: [hull(80), fast(210)], stars: 110, xp: 65,
    extra: { ...peace, cargoStart: 0 }, script: [...[0, 1, 2].flatMap((k) => [...PASS(500 + k * 2000, k * 40), sp(1300 + k * 2000, 'safe', { x: 270 })]), cp(3400), ...birds(700, 6500, 900), wind(2500, 14), wind(5000, -12), ...goods(1100)] }),
  mk({ id: 'rv_03', region: 'riviera', order: 3, archetype: 'cargo', length: 7500, title: bi('Marché de Provence', 'Provence market'), who: 'Maire',
    brief: bi('Les villages de l\'arrière-pays manquent de fruits et de pain. Larguez vos caisses (B) sur chacun.', 'Hinterland villages are short of fruit and bread. Drop your crates (B) on each one.'),
    intro: bi('Les caisses ne sont pas fragiles… sauf les melons !', 'The crates aren\'t fragile… except the melons!'),
    obj: [reachObj(), { id: 'd', type: 'deliver', count: 8, label: bi('Livrer les caisses', 'Deliver the crates') }], bonus: [hull(80), noBirds], stars: 120, xp: 70, extra: { ...peace, payload: 'supply', supplies: 11 },
    script: [sp(800, 'village', { x: 160, opts: { need: 2 } }), sp(2300, 'village', { x: 380, opts: { need: 2 } }), cp(3400), sp(4300, 'village', { x: 220, opts: { need: 2 } }), sp(5900, 'village', { x: 340, opts: { need: 2 } }), ...birds(600, 7000, 850), wind(1500, 16), wind(4000, -14), ...goods(1300)] }),
  mk({ id: 'rv_04', region: 'riviera', order: 4, archetype: 'tour', length: 7500, title: bi('Feu d\'artifice de Cannes', 'Cannes fireworks'), who: 'Hôtesse',
    brief: bi('Grande finale de la saison : passez dans les anneaux lumineux au-dessus de la baie, de nuit, pour accompagner le feu d\'artifice.', 'Season finale: fly through the glowing rings above the bay at night to accompany the fireworks.'),
    intro: bi('Tout Cannes vous regarde !', 'All of Cannes is watching!'),
    obj: [reachObj(), { id: 'ri', type: 'rings', count: 8, label: bi('Traverser les anneaux', 'Fly through the rings') }], bonus: [hull(80), fast(240)], stars: 160, xp: 90, extra: peace,
    script: [...rep(500, 6700, 800, (at, i) => sp(at, 'ring', { x: 130 + ((i * 97) % 280) })), cp(3500), ...birds(900, 6800, 1100, 'gull'), sp(2200, 'lighthouse', { x: 90 }), ...goods(1400)] }),
];

// ============================ TULIP COUNTRY ============================
export const TULIPS: Mission[] = [
  mk({ id: 'tu_01', region: 'tulips', order: 1, archetype: 'tour', length: 6500, title: bi('Champs de tulipes', 'Tulip fields'), who: 'Hôtesse',
    brief: bi('Survolez les plus beaux champs de tulipes de Hollande. Trois points de vue à ne pas manquer.', 'Float over the finest tulip fields in Holland. Three viewpoints not to be missed.'),
    intro: bi('Les moulins tournent : le vent est favorable.', 'The windmills are turning — a fair wind.'),
    obj: [reachObj(), { id: 'ph', type: 'photo', count: 3, label: bi('Survoler les champs', 'Hover over the fields') }], bonus: [hull(80), noBirds], stars: 120, xp: 70, extra: peace,
    script: [sp(800, 'poi', { x: 170 }), sp(2800, 'poi', { x: 380 }), cp(3400), sp(4700, 'poi', { x: 240 }), ...birds(600, 6000, 800), wind(1000, 12), ...goods(1300)] }),
  mk({ id: 'tu_02', region: 'tulips', order: 2, archetype: 'cargo', length: 7500, title: bi('Bulbes pour le monde', 'Bulbs for the world'), who: 'Fermier',
    brief: bi('Livrez des caisses de bulbes aux villages avant la plantation. Le vent d\'ouest vous poussera : anticipez !', 'Deliver bulb crates to the villages before planting season. The west wind will push you — anticipate!'),
    intro: bi('Pas de panique, les bulbes sont solides.', 'Don\'t panic, bulbs are sturdy.'),
    obj: [reachObj(), { id: 'd', type: 'deliver', count: 8, label: bi('Livrer les caisses de bulbes', 'Deliver bulb crates') }], bonus: [hull(80), fast(230)], stars: 130, xp: 75, extra: { ...peace, payload: 'supply', supplies: 11 },
    script: [wind(0, 22), wind(3500, -22), wind(6000, 15), sp(800, 'village', { x: 150, opts: { need: 2 } }), sp(2300, 'village', { x: 390, opts: { need: 2 } }), cp(3400), sp(4400, 'village', { x: 200, opts: { need: 2 } }), sp(6000, 'village', { x: 350, opts: { need: 2 } }), ...birds(700, 7000, 800), ...goods(1400)] }),
  mk({ id: 'tu_03', region: 'tulips', order: 3, archetype: 'passenger', length: 8000, title: bi('Bateau-mouche aérien', 'Airborne canal cruise'), who: 'Hôtesse',
    brief: bi('Les canaux d\'Amsterdam sont pleins de visiteurs. Embarquez-les sur les quais et déposez-les au pont de départ du tour. La brume de matin les rend nerveux.', 'Amsterdam\'s canals are full of visitors. Collect them on the quays and drop them at the tour start. Morning mist makes them nervous.'),
    intro: bi('Évitez le brouillard : on perd les passagers de vue.', 'Avoid the fog — we lose sight of passengers.'),
    obj: [reachObj(), { id: 'r', type: 'rescue', count: 8, label: bi('Embarquer des passagers', 'Board passengers') }, { id: 'u', type: 'unload', count: 8, label: bi('Les déposer au départ du tour', 'Drop them at the tour start') }], bonus: [hull(80), noBirds], stars: 140, xp: 80,
    extra: { ...peace, cargoStart: 0 }, script: [weather(300, 'fog', 0.5), weather(3000, 'clear'), ...[0, 1, 2, 3].flatMap((k) => [...PASS(500 + k * 1900, k * 30), sp(1300 + k * 1900, 'safe', { x: 270 })]), cp(4000), ...birds(800, 7500, 900), ...goods(1500)] }),
  mk({ id: 'tu_04', region: 'tulips', order: 4, archetype: 'tour', length: 8000, title: bi('Corso fleuri', 'Flower parade'), who: 'Maire',
    brief: bi('Le défilé de fleurs arrive : passez dans les anneaux, larguez des pétales (caisses B) sur trois villages en liesse, puis atterrissez dans la gloire.', 'The flower parade is here: fly through the rings and drop petals (B crates) on three cheering villages.'),
    intro: bi('Tout le pays vous regarde !', 'The whole country is watching!'),
    obj: [reachObj(), { id: 'ri', type: 'rings', count: 6, label: bi('Traverser les anneaux', 'Fly through the rings') }, { id: 'd', type: 'deliver', count: 6, label: bi('Larguer des pétales', 'Drop petals') }], bonus: [hull(80), fast(260)], stars: 180, xp: 100, extra: { ...peace, payload: 'supply', supplies: 9 },
    script: [...rep(600, 7000, 1100, (at, i) => sp(at, 'ring', { x: 140 + ((i * 83) % 260) })), sp(1500, 'village', { x: 160, opts: { need: 2 } }), sp(3800, 'village', { x: 380, opts: { need: 2 } }), cp(4300), sp(5800, 'village', { x: 250, opts: { need: 2 } }), ...birds(900, 7500, 1000), wind(2500, 14), ...goods(1500)] }),
];

// ============================ AEGEAN ISLANDS ============================
export const AEGEAN: Mission[] = [
  mk({ id: 'ae_01', region: 'aegean', order: 1, archetype: 'tour', length: 6500, title: bi('Île aux murs blancs', 'Whitewashed island'), who: 'Hôtesse',
    brief: bi('Trois panoramas sur les villages blancs et les criques turquoise des Cyclades.', 'Three vistas over the white villages and turquoise coves of the Cyclades.'),
    intro: bi('Le meltem souffle, tenez bon !', 'The meltem is blowing — hold on!'),
    obj: [reachObj(), { id: 'ph', type: 'photo', count: 3, label: bi('Survoler les panoramas', 'Hover over the vistas') }], bonus: [hull(80), noBirds], stars: 140, xp: 80, extra: peace,
    script: [wind(0, 16), sp(800, 'poi', { x: 180 }), sp(2800, 'poi', { x: 370 }), cp(3400), sp(4800, 'poi', { x: 250 }), ...birds(600, 6000, 800, 'gull'), sp(2000, 'lighthouse', { x: 100 }), ...goods(1300)] }),
  mk({ id: 'ae_02', region: 'aegean', order: 2, archetype: 'cargo', length: 8000, title: bi('Ravitaillement des îles', 'Island supply run'), who: 'Pêcheur',
    brief: bi('Les petites îles attendent leurs vivres. Largez les caisses sur les villages, malgré le meltem qui pousse de côté.', 'The small islands are waiting for supplies. Drop crates on the villages despite the sideways meltem.'),
    intro: bi('Le vent change vite : anticipez les dérives.', 'The wind changes fast — anticipate drift.'),
    obj: [reachObj(), { id: 'd', type: 'deliver', count: 9, label: bi('Livrer des caisses', 'Deliver crates') }], bonus: [hull(80), fast(250)], stars: 150, xp: 85, extra: { ...peace, payload: 'supply', supplies: 12 },
    script: [wind(0, 20), wind(2500, -25), wind(5000, 18), sp(800, 'village', { x: 150, opts: { need: 2 } }), sp(2300, 'village', { x: 390, opts: { need: 2 } }), cp(3500), sp(4500, 'village', { x: 200, opts: { need: 2 } }), sp(6200, 'village', { x: 350, opts: { need: 3 } }), ...birds(700, 7500, 850, 'gull'), ...goods(1400)] }),
  mk({ id: 'ae_03', region: 'aegean', order: 3, archetype: 'passenger', length: 8500, title: bi('Pèlerins de la mer', 'Sea pilgrims'), who: 'Pêcheur',
    brief: bi('Un orage d\'été a bloqué des voyageurs sur les rochers. Recueillez-les et déposez-les en sécurité — sans traverser les nuages d\'orage !', 'A summer storm stranded travellers on the rocks. Pick them up and drop them safely — avoid the thunderclouds!'),
    intro: bi('Les orages sont en altitude : volez bas.', 'Storms are high up — fly low.'),
    obj: [reachObj(), { id: 'r', type: 'rescue', count: 8, label: bi('Embarquer des voyageurs', 'Board travellers') }, { id: 'u', type: 'unload', count: 8, label: bi('Les déposer en sécurité', 'Drop them safely') }], bonus: [hull(70), noBirds], stars: 160, xp: 90, extra: { ...peace, cargoStart: 0 },
    script: [weather(0, 'storm', 0.4), ...[0, 1, 2, 3].flatMap((k) => [...PASS(600 + k * 2000, k * 30), sp(1500 + k * 2000, 'safe', { x: 270 })]), cp(4300), sp(1800, 'storm', { x: 120 }), sp(4600, 'storm', { x: 420 }), sp(7000, 'storm', { x: 200 }), ...birds(900, 8000, 1000, 'gull'), ...goods(1500)] }),
  mk({ id: 'ae_04', region: 'aegean', order: 4, archetype: 'tour', length: 9000, title: bi('Grande croisière de l\'Égée', 'Great Aegean cruise'), who: 'Capitaine',
    brief: bi('Le grand voyage de fin de saison : embarquez les derniers passagers, survolez les panoramas et rejoignez le coucher de soleil sur les anneaux d\'honneur.', 'The end-of-season voyage: board the last passengers, hover over the vistas and reach the sunset through the rings of honour.'),
    intro: bi('Quel voyage ! Le monde est en paix.', 'What a journey — the world is at peace.'),
    obj: [reachObj(), { id: 'r', type: 'rescue', count: 4, label: bi('Embarquer des passagers', 'Board passengers') }, { id: 'u', type: 'unload', count: 4, label: bi('Les déposer', 'Drop them') }, { id: 'ri', type: 'rings', count: 6, label: bi('Traverser les anneaux', 'Fly through the rings') }], bonus: [hull(80), noCiv], stars: 240, xp: 130, extra: { ...peace, cargoStart: 0 },
    script: [...[0, 1].flatMap((k) => [...PASS(600 + k * 2400, k * 40), sp(1500 + k * 2400, 'safe', { x: 270 })]), ...rep(900, 8000, 1200, (at, i) => sp(at, 'ring', { x: 140 + ((i * 91) % 260) })), sp(3000, 'poi', { x: 250 }), cp(4800), wind(1500, 14), wind(5500, -16), ...birds(800, 8500, 1000, 'gull'), ...goods(1500)] }),
];
