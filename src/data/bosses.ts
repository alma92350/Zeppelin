import type { Bi } from './types';

export interface Pattern { act: 'aimed' | 'fan' | 'ring' | 'rain' | 'sweep' | 'summon' | 'charge'; every: number; phase?: number; n?: number; spread?: number; speed?: number; dmg?: number; kind?: string; dur?: number }
export interface BossDef { id: string; tex: string; name: Bi; hp: number; r: number; speed: number; patterns: Pattern[]; song: string; reward: number }

export const BOSSES: Record<string, BossDef> = {
  baron: {
    id: 'baron', tex: 'boss_baron', name: { fr: 'Le Baron de Fer', en: 'The Iron Baron' }, hp: 150, r: 86, speed: 90, song: 'boss', reward: 300,
    patterns: [
      { act: 'aimed', every: 1.5, n: 3, spread: 0.14, speed: 270, dmg: 8 },
      { act: 'fan', every: 3.4, n: 7, spread: 1.5, speed: 210, dmg: 7 },
      { act: 'summon', every: 8, phase: 2, kind: 'biplane', n: 2 },
      { act: 'ring', every: 4.2, phase: 3, n: 14, speed: 190, dmg: 7 },
      { act: 'charge', every: 9, phase: 3 },
    ],
  },
  eagle: {
    id: 'eagle', tex: 'boss_eagle', name: { fr: 'L\'Aigle d\'Acier', en: 'The Steel Eagle' }, hp: 190, r: 90, speed: 120, song: 'boss', reward: 400,
    patterns: [
      { act: 'fan', every: 2.2, n: 7, spread: 1.4, speed: 230, dmg: 8 },
      { act: 'charge', every: 6.5 },
      { act: 'rain', every: 1.1, phase: 2, n: 4, speed: 240, dmg: 7 },
      { act: 'aimed', every: 1.2, phase: 3, n: 4, spread: 0.2, speed: 300, dmg: 8 },
    ],
  },
  leviathan: {
    id: 'leviathan', tex: 'boss_leviathan', name: { fr: 'Le Léviathan des Brumes', en: 'The Mist Leviathan' }, hp: 230, r: 92, speed: 70, song: 'boss', reward: 500,
    patterns: [
      { act: 'aimed', every: 1.3, n: 2, spread: 0.3, speed: 260, dmg: 9 },
      { act: 'ring', every: 3.6, n: 16, speed: 180, dmg: 8 },
      { act: 'summon', every: 9, phase: 2, kind: 'jet', n: 2 },
      { act: 'sweep', every: 7, phase: 3, dur: 3.2, speed: 240, dmg: 8 },
    ],
  },
  condor: {
    id: 'condor', tex: 'boss_condor', name: { fr: 'Le Roi Condor', en: 'The Condor King' }, hp: 260, r: 96, speed: 140, song: 'boss', reward: 600,
    patterns: [
      { act: 'aimed', every: 1.1, n: 3, spread: 0.18, speed: 300, dmg: 9 },
      { act: 'summon', every: 8, phase: 2, kind: 'bandit', n: 3 },
      { act: 'charge', every: 6, phase: 2 },
      { act: 'fan', every: 2.6, phase: 3, n: 9, spread: 1.8, speed: 240, dmg: 8 },
    ],
  },
  train: {
    id: 'train', tex: 'boss_train', name: { fr: 'Le Pacific Foudroyant', en: 'The Thunderbolt Express' }, hp: 320, r: 100, speed: 110, song: 'boss', reward: 800,
    patterns: [
      { act: 'sweep', every: 5.5, dur: 3, speed: 250, dmg: 8 },
      { act: 'aimed', every: 1.2, n: 4, spread: 0.16, speed: 310, dmg: 9 },
      { act: 'summon', every: 8, phase: 2, kind: 'desert', n: 3 },
      { act: 'rain', every: 1, phase: 2, n: 5, speed: 250, dmg: 8 },
      { act: 'ring', every: 3.5, phase: 3, n: 18, speed: 200, dmg: 8 },
    ],
  },
  kaiser: {
    id: 'kaiser', tex: 'boss_kaiser', name: { fr: 'Le Kaiser d\'Acier', en: 'The Iron Kaiser' }, hp: 340, r: 98, speed: 100, song: 'boss', reward: 900,
    patterns: [
      { act: 'aimed', every: 1.2, n: 4, spread: 0.16, speed: 290, dmg: 9 },
      { act: 'fan', every: 3, n: 9, spread: 1.6, speed: 220, dmg: 8 },
      { act: 'summon', every: 8, phase: 2, kind: 'ace', n: 3 },
      { act: 'ring', every: 3.6, phase: 3, n: 18, speed: 200, dmg: 8 },
      { act: 'charge', every: 8, phase: 3 },
    ],
  },
  colossus: {
    id: 'colossus', tex: 'boss_colossus', name: { fr: 'Le Colosse de Varsovie', en: 'The Warsaw Colossus' }, hp: 380, r: 104, speed: 80, song: 'boss', reward: 1000,
    patterns: [
      { act: 'rain', every: 0.9, n: 5, speed: 250, dmg: 8 },
      { act: 'aimed', every: 1.3, n: 3, spread: 0.2, speed: 300, dmg: 9 },
      { act: 'summon', every: 9, phase: 2, kind: 'bomber', n: 2 },
      { act: 'sweep', every: 6, phase: 2, dur: 3.2, speed: 250, dmg: 8 },
      { act: 'ring', every: 3.2, phase: 3, n: 20, speed: 210, dmg: 8 },
    ],
  },
  bear: {
    id: 'bear', tex: 'boss_bear', name: { fr: 'L\'Ours d\'Acier', en: 'The Steel Bear' }, hp: 420, r: 100, speed: 130, song: 'boss', reward: 1100,
    patterns: [
      { act: 'fan', every: 2.2, n: 9, spread: 1.7, speed: 240, dmg: 9 },
      { act: 'charge', every: 5.5 },
      { act: 'aimed', every: 1.1, phase: 2, n: 4, spread: 0.18, speed: 320, dmg: 9 },
      { act: 'summon', every: 8, phase: 2, kind: 'jet', n: 3 },
      { act: 'ring', every: 3.2, phase: 3, n: 22, speed: 210, dmg: 9 },
    ],
  },
  icebreaker: {
    id: 'icebreaker', tex: 'boss_icebreaker', name: { fr: 'Le Brise-Glace Volant', en: 'The Flying Icebreaker' }, hp: 460, r: 106, speed: 90, song: 'boss', reward: 1200,
    patterns: [
      { act: 'sweep', every: 5, dur: 3.4, speed: 260, dmg: 9 },
      { act: 'aimed', every: 1.1, n: 5, spread: 0.2, speed: 310, dmg: 9 },
      { act: 'rain', every: 1, phase: 2, n: 6, speed: 260, dmg: 9 },
      { act: 'summon', every: 8, phase: 2, kind: 'gunship', n: 2 },
      { act: 'ring', every: 3, phase: 3, n: 24, speed: 220, dmg: 9 },
    ],
  },
  tiger: {
    id: 'tiger', tex: 'boss_tiger', name: { fr: 'Le Tigre de l\'Amour', en: 'The Amur Tiger' }, hp: 560, r: 104, speed: 150, song: 'boss', reward: 1500,
    patterns: [
      { act: 'aimed', every: 0.9, n: 4, spread: 0.18, speed: 330, dmg: 10 },
      { act: 'charge', every: 5 },
      { act: 'fan', every: 2.4, phase: 2, n: 11, spread: 2, speed: 250, dmg: 9 },
      { act: 'summon', every: 7, phase: 2, kind: 'jet', n: 3 },
      { act: 'rain', every: 0.9, phase: 3, n: 6, speed: 270, dmg: 9 },
      { act: 'ring', every: 3, phase: 3, n: 26, speed: 220, dmg: 10 },
    ],
  },
};
