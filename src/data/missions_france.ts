import type { Mission } from './types';
import { bi, cp, pk, rep, reachObj, say, sp, tanker } from './kit';

export const FRANCE: Mission[] = [
  {
    id: 'fr_01', region: 'france', order: 1, archetype: 'patrol', length: 6500,
    title: bi('Premier envol', 'First flight'),
    brief: bi('Les biplans de la Baronne rôdent au-dessus de la Loire. Montrez-leur que le ciel est à tout le monde.', 'The Baroness\'s biplanes prowl above the Loire. Show them the sky belongs to everyone.'),
    intro: { who: 'Capitaine', text: bi('Cap au nord ! Les canons sont prêts, la Montgolfière tiendra bon.', 'Heading north! Guns ready, the old balloon will hold.') },
    objectives: [reachObj(), { id: 'k', type: 'kills', kind: 'any', count: 6, label: bi('Abattre des ennemis', 'Shoot down enemies') }],
    bonus: [{ id: 'nb', type: 'noCivilian', label: bi('Ne touchez aucun civil', 'Harm no civilian') }],
    rewards: { stars: 60, xp: 40 },
    script: [
      say(100, 'Capitaine', 'Biplans en approche, tirez avec Espace !', 'Biplanes inbound, fire with Space!'),
      pk(300, 'star1', { x: 270, n: 5, dy: 70 }),
      ...rep(500, 2500, 450, (at, i) => sp(at, 'biplane', { x: 'rand', n: 1 + (i % 2) })),
      sp(900, 'goose', { n: 5, x: 'left' }), sp(1700, 'balloon', { x: 'rand' }), sp(2300, 'balloon', { x: 'rand' }),
      cp(2800),
      pk(2900, 'fuelcan', { x: 150 }),
      sp(3000, 'aa', { x: 120 }), sp(3200, 'aa', { x: 420 }),
      ...rep(3400, 5800, 420, (at, i) => sp(at, i % 3 === 2 ? 'ace' : 'biplane', { x: 'rand', n: 2, form: 'v' })),
      pk(3600, 'star5', { x: 'rand', n: 3, dy: 90 }), pk(4200, 'repair', { x: 'rand' }), pk(4600, 'ammo', { x: 'rand' }),
      sp(4700, 'goose', { n: 6, x: 'right' }),
    ],
  },
];
export { tanker };
