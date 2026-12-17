import type { Region } from './types';

export const REGIONS: Region[] = [
  {
    id: 'france', name: { fr: 'France', en: 'France' }, tag: { fr: 'Châteaux, champs et rivières', en: 'Châteaux, fields and rivers' }, colors: [0x7cc576, 0xe8d36a],
    song: 'france', ambient: 'wind', mapPos: { x: 0.5, y: 0.3 },
    freeFlight: [{ kind: 'biplane', w: 5 }, { kind: 'goose', w: 4 }, { kind: 'balloon', w: 3 }, { kind: 'aa', w: 3 }, { kind: 'ace', w: 2, from: 3000 }, { kind: 'gunship', w: 1, from: 5000 }],
  },
  {
    id: 'alps', name: { fr: 'Les Alpes', en: 'The Alps' }, tag: { fr: 'Glaciers, pics et vents de vallée', en: 'Glaciers, peaks and valley winds' }, colors: [0xe6f0f7, 0x8d97a8],
    song: 'alps', ambient: 'wind', baseWind: 18, tint: 0xbfe0ff, tintAlpha: 0.08,
    mapPos: { x: 0.62, y: 0.47 },
    freeFlight: [{ kind: 'eagle', w: 3 }, { kind: 'ace', w: 4 }, { kind: 'peak', w: 4 }, { kind: 'aa', w: 3 }, { kind: 'gunship', w: 2 }, { kind: 'wballoon', w: 2 }],
  },
  {
    id: 'atlantic', name: { fr: 'L\'Atlantique', en: 'The Atlantic' }, tag: { fr: 'Tempêtes, navires et pirates', en: 'Storms, ships and pirates' }, colors: [0x1f6fb5, 0xcdeaff],
    song: 'atlantic', ambient: 'sea', baseWind: 12, tint: 0xff9a55, tintAlpha: 0.07,
    mapPos: { x: 0.25, y: 0.5 },
    freeFlight: [{ kind: 'gull', w: 5 }, { kind: 'jet', w: 3 }, { kind: 'ship', w: 3 }, { kind: 'sub', w: 2 }, { kind: 'iceberg', w: 2 }, { kind: 'storm', w: 2 }, { kind: 'pirate', w: 1, from: 3500 }],
  },
  {
    id: 'andes', name: { fr: 'Les Andes', en: 'The Andes' }, tag: { fr: 'Air raréfié, condors et ruines', en: 'Thin air, condors and ruins' }, colors: [0xc98a55, 0x2ab5b0],
    song: 'andes', ambient: 'wind', thinAir: true, baseWind: 10, tint: 0xffc890, tintAlpha: 0.06,
    mapPos: { x: 0.45, y: 0.78 },
    freeFlight: [{ kind: 'condor', w: 3 }, { kind: 'bandit', w: 4 }, { kind: 'peak', w: 3 }, { kind: 'camp', w: 2 }, { kind: 'aa', w: 2 }, { kind: 'gunship', w: 2, from: 3500 }],
  },
  {
    id: 'canyon', name: { fr: 'Grand Canyon', en: 'Grand Canyon' }, tag: { fr: 'Roche rouge, thermiques et tempêtes de sable', en: 'Red rock, thermals and dust storms' }, colors: [0xd9783f, 0x2f8f96],
    song: 'canyon', ambient: 'wind', baseWind: 8, tint: 0xff8a4a, tintAlpha: 0.09,
    mapPos: { x: 0.12, y: 0.25 },
    freeFlight: [{ kind: 'desert', w: 4 }, { kind: 'eagle', w: 2 }, { kind: 'mesa', w: 3 }, { kind: 'aa', w: 3 }, { kind: 'bomber', w: 2, from: 3000 }, { kind: 'thermal', w: 2 }],
  },
];
export const regionById = (id: string) => REGIONS.find((r) => r.id === id) ?? REGIONS[0];
