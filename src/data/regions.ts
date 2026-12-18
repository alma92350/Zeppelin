import type { Region } from './types';

export const REGIONS: Region[] = [
  {
    id: 'france', group: 'world', name: { fr: 'France', en: 'France' }, tag: { fr: 'Châteaux, champs et rivières', en: 'Châteaux, fields and rivers' }, colors: [0x7cc576, 0xe8d36a],
    song: 'france', ambient: 'wind', mapPos: { x: 0.5, y: 0.3 },
    freeFlight: [{ kind: 'biplane', w: 5 }, { kind: 'goose', w: 4 }, { kind: 'balloon', w: 3 }, { kind: 'aa', w: 3 }, { kind: 'ace', w: 2, from: 3000 }, { kind: 'gunship', w: 1, from: 5000 }],
  },
  {
    id: 'alps', group: 'world', requires: 'france', name: { fr: 'Les Alpes', en: 'The Alps' }, tag: { fr: 'Glaciers, pics et vents de vallée', en: 'Glaciers, peaks and valley winds' }, colors: [0xe6f0f7, 0x8d97a8],
    song: 'alps', ambient: 'wind', baseWind: 18, tint: 0xbfe0ff, tintAlpha: 0.08,
    mapPos: { x: 0.62, y: 0.47 },
    freeFlight: [{ kind: 'eagle', w: 3 }, { kind: 'ace', w: 4 }, { kind: 'peak', w: 4 }, { kind: 'aa', w: 3 }, { kind: 'gunship', w: 2 }, { kind: 'wballoon', w: 2 }],
  },
  {
    id: 'atlantic', group: 'world', requires: 'alps', name: { fr: 'L\'Atlantique', en: 'The Atlantic' }, tag: { fr: 'Tempêtes, navires et pirates', en: 'Storms, ships and pirates' }, colors: [0x1f6fb5, 0xcdeaff],
    song: 'atlantic', ambient: 'sea', baseWind: 12, tint: 0xff9a55, tintAlpha: 0.07,
    mapPos: { x: 0.25, y: 0.5 },
    freeFlight: [{ kind: 'gull', w: 5 }, { kind: 'jet', w: 3 }, { kind: 'ship', w: 3 }, { kind: 'sub', w: 2 }, { kind: 'iceberg', w: 2 }, { kind: 'storm', w: 2 }, { kind: 'pirate', w: 1, from: 3500 }],
  },
  {
    id: 'andes', group: 'world', requires: 'atlantic', name: { fr: 'Les Andes', en: 'The Andes' }, tag: { fr: 'Air raréfié, condors et ruines', en: 'Thin air, condors and ruins' }, colors: [0xc98a55, 0x2ab5b0],
    song: 'andes', ambient: 'wind', thinAir: true, baseWind: 10, tint: 0xffc890, tintAlpha: 0.06,
    mapPos: { x: 0.45, y: 0.78 },
    freeFlight: [{ kind: 'condor', w: 3 }, { kind: 'bandit', w: 4 }, { kind: 'peak', w: 3 }, { kind: 'camp', w: 2 }, { kind: 'aa', w: 2 }, { kind: 'gunship', w: 2, from: 3500 }],
  },
  {
    id: 'canyon', group: 'world', requires: 'andes', name: { fr: 'Grand Canyon', en: 'Grand Canyon' }, tag: { fr: 'Roche rouge, thermiques et tempêtes de sable', en: 'Red rock, thermals and dust storms' }, colors: [0xd9783f, 0x2f8f96],
    song: 'canyon', ambient: 'wind', baseWind: 8, tint: 0xff8a4a, tintAlpha: 0.09,
    mapPos: { x: 0.12, y: 0.25 },
    freeFlight: [{ kind: 'desert', w: 4 }, { kind: 'eagle', w: 2 }, { kind: 'mesa', w: 3 }, { kind: 'aa', w: 3 }, { kind: 'bomber', w: 2, from: 3000 }, { kind: 'thermal', w: 2 }],
  },
  {
    id: 'germany', group: 'expedition', requires: 'france', name: { fr: 'Allemagne', en: 'Germany' }, tag: { fr: 'Rhin, forêts noires et cheminées de la Ruhr', en: 'Rhine, black forests and Ruhr chimneys' }, colors: [0x3f7d3a, 0x9acd6a],
    song: 'germany', ambient: 'wind', baseWind: 8, tint: 0xd8e8ff, tintAlpha: 0.05, mapPos: { x: 0.1, y: 0.55 },
    freeFlight: [{ kind: 'biplane', w: 4 }, { kind: 'ace', w: 3 }, { kind: 'goose', w: 3 }, { kind: 'aa', w: 3 }, { kind: 'battery', w: 2 }, { kind: 'bomber', w: 1, from: 3500 }],
  },
  {
    id: 'poland', group: 'expedition', requires: 'germany', name: { fr: 'Pologne', en: 'Poland' }, tag: { fr: 'Plaines dorées, lacs de Mazurie et trains blindés', en: 'Golden plains, Masurian lakes and armoured trains' }, colors: [0xe6c75a, 0x4aa0d8],
    song: 'poland', ambient: 'wind', baseWind: 12, tint: 0xffe6a0, tintAlpha: 0.06, mapPos: { x: 0.3, y: 0.4 },
    freeFlight: [{ kind: 'ace', w: 4 }, { kind: 'jet', w: 2 }, { kind: 'goose', w: 4 }, { kind: 'train', w: 2 }, { kind: 'aa', w: 3 }, { kind: 'gunship', w: 2, from: 3000 }],
  },
  {
    id: 'russia', group: 'expedition', requires: 'poland', name: { fr: 'Russie', en: 'Russia' }, tag: { fr: 'Volga, coupoles dorées et cols de l\'Oural', en: 'Volga, golden domes and Ural passes' }, colors: [0x6f9a4a, 0x3b78b0],
    song: 'russia', ambient: 'wind', baseWind: 14, tint: 0xffd9a8, tintAlpha: 0.07, mapPos: { x: 0.5, y: 0.35 },
    freeFlight: [{ kind: 'jet', w: 3 }, { kind: 'ace', w: 3 }, { kind: 'peak', w: 3 }, { kind: 'battery', w: 3 }, { kind: 'bomber', w: 2 }, { kind: 'gunship', w: 2, from: 3000 }],
  },
  {
    id: 'siberia', group: 'expedition', requires: 'russia', name: { fr: 'Sibérie', en: 'Siberia' }, tag: { fr: 'Taïga, Baïkal gelé et blizzards', en: 'Taiga, frozen Baikal and blizzards' }, colors: [0xdfe8ee, 0x1f4d3a],
    song: 'siberia', ambient: 'wind', baseWind: 20, tint: 0xcfe6ff, tintAlpha: 0.1, mapPos: { x: 0.72, y: 0.3 },
    freeFlight: [{ kind: 'eagle', w: 3 }, { kind: 'desert', w: 2 }, { kind: 'bandit', w: 3 }, { kind: 'storm', w: 2 }, { kind: 'camp', w: 2 }, { kind: 'iceberg', w: 2 }, { kind: 'gunship', w: 2, from: 3500 }],
  },
  {
    id: 'vladivostok', group: 'expedition', requires: 'siberia', name: { fr: 'Vladivostok', en: 'Vladivostok' }, tag: { fr: 'Baie de la Corne d\'Or, ports et brouillards du Pacifique', en: 'Golden Horn Bay, harbours and Pacific fog' }, colors: [0x2a7fc0, 0x5f9a5a],
    song: 'vladivostok', ambient: 'sea', baseWind: 12, tint: 0xffb080, tintAlpha: 0.08, mapPos: { x: 0.9, y: 0.6 },
    freeFlight: [{ kind: 'jet', w: 4 }, { kind: 'gull', w: 4 }, { kind: 'ship', w: 3 }, { kind: 'sub', w: 2 }, { kind: 'battery', w: 2 }, { kind: 'bomber', w: 2, from: 3000 }, { kind: 'pirate', w: 1, from: 4500 }],
  },
  {
    id: 'riviera', group: 'peace', name: { fr: 'Riviera', en: 'Riviera' }, tag: { fr: 'Plages, palmiers et feux d\'artifice', en: 'Beaches, palms and fireworks' }, colors: [0x3fb4d8, 0xf2d9a0],
    song: 'riviera', ambient: 'sea', baseWind: 6, tint: 0xffe0b0, tintAlpha: 0.05, mapPos: { x: 0.2, y: 0.5 },
    freeFlight: [{ kind: 'gull', w: 6 }, { kind: 'balloon', w: 3 }, { kind: 'goose', w: 2 }, { kind: 'thermal', w: 2 }],
  },
  {
    id: 'tulips', group: 'peace', requires: 'riviera', name: { fr: 'Pays des tulipes', en: 'Tulip Country' }, tag: { fr: 'Champs fleuris, moulins et canaux', en: 'Flower fields, windmills and canals' }, colors: [0xe84a7f, 0x7cc576],
    song: 'tulips', ambient: 'wind', baseWind: 12, tint: 0xfff0d0, tintAlpha: 0.04, mapPos: { x: 0.5, y: 0.3 },
    freeFlight: [{ kind: 'goose', w: 6 }, { kind: 'balloon', w: 3 }, { kind: 'gull', w: 2 }, { kind: 'thermal', w: 2 }],
  },
  {
    id: 'aegean', group: 'peace', requires: 'tulips', name: { fr: 'Îles de l\'Égée', en: 'Aegean Islands' }, tag: { fr: 'Villages blancs, criques turquoise et meltem', en: 'White villages, turquoise coves and the meltem' }, colors: [0x1fa0d0, 0xf4f4f0],
    song: 'aegean', ambient: 'sea', baseWind: 14, tint: 0xfff2d8, tintAlpha: 0.05, mapPos: { x: 0.78, y: 0.6 },
    freeFlight: [{ kind: 'gull', w: 6 }, { kind: 'eagle', w: 2 }, { kind: 'storm', w: 1, from: 1500 }, { kind: 'balloon', w: 2 }],
  },
  ...([
    ['p_alps', 'aegean', 'Alpes paisibles', 'Peaceful Alps', 'Glaciers, chalets et télécabines', 'Glaciers, chalets and gondolas', 'alps', 'wind', 0xe6f0f7, 0x8d97a8, 0.15, 0.3, ['eagle', 'peak', 'balloon', 'wballoon']],
    ['p_andes', 'p_alps', 'Andes paisibles', 'Peaceful Andes', 'Lacs turquoise, terrasses incas et lamas', 'Turquoise lakes, Inca terraces and llamas', 'andes', 'wind', 0xc98a55, 0x2ab5b0, 0.45, 0.8, ['condor', 'peak', 'balloon', 'thermal']],
    ['p_atlantic', 'p_andes', 'Atlantique paisible', 'Peaceful Atlantic', 'Baleines, phares et paquebots', 'Whales, lighthouses and liners', 'atlantic', 'sea', 0x1f6fb5, 0xcdeaff, 0.3, 0.55, ['gull', 'iceberg', 'balloon', 'whale']],
    ['p_canyon', 'p_atlantic', 'Canyon paisible', 'Peaceful Canyon', 'Buttes rouges, ranchs et rafting', 'Red buttes, ranches and rafting', 'canyon', 'wind', 0xd9783f, 0x2f8f96, 0.1, 0.3, ['eagle', 'mesa', 'balloon', 'thermal']],
  ] as const).map(([id, requires, fr, en, tfr, ten, song, ambient, c1, c2, mx, my, kinds]): Region => ({
    id, group: 'peace', requires, name: { fr, en }, tag: { fr: tfr, en: ten }, colors: [c1, c2], song, ambient, baseWind: 8, tint: 0xfff0d0, tintAlpha: 0.04,
    mapPos: { x: mx + (id === 'p_atlantic' ? 0.2 : id === 'p_canyon' ? 0.5 : id === 'p_andes' ? 0.15 : 0.35), y: my }, freeFlight: kinds.map((kind, i) => ({ kind, w: 4 - i })),
  })),
];
export const regionById = (id: string) => REGIONS.find((r) => r.id === id) ?? REGIONS[0];
