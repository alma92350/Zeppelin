export type VoiceId = 'accordion' | 'brass' | 'strings' | 'pan' | 'pluck' | 'harmonica' | 'bass' | 'pad' | 'bell' | 'kick' | 'snare' | 'hat';
type Pat = (number | null)[];
export interface Song {
  bpm: number;
  beatsPerBar: number;
  stepsPerBar: number;
  root: number; // MIDI
  scale: number[];
  chords: number[]; // scale-degree root per bar
  lead: Pat[]; // patterns (cycled per bar); values are scale degrees relative to chord
  bass: Pat; // per-step pattern
  arp: Pat; // combat layer
  drums: (string | null)[]; // combat layer: k s h
  voices: { lead: VoiceId; bass: VoiceId; pad: VoiceId; arp: VoiceId };
  leadLen?: number;
}
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PMIN = [0, 3, 5, 7, 10], PMAJ = [0, 2, 4, 7, 9], BLUES = [0, 3, 5, 6, 7, 10];
const n = null;

export const SONGS: Record<string, Song> = {
  // Waltz musette (accordion), D major
  france: {
    bpm: 168, beatsPerBar: 3, stepsPerBar: 12, root: 50, scale: MAJ, chords: [0, 3, 4, 0, 5, 3, 4, 0],
    lead: [
      [4, n, n, n, 5, n, 4, n, 2, n, n, n],
      [4, n, n, n, 2, n, 0, n, 2, n, n, n],
      [2, n, n, n, 4, n, 5, n, 7, n, n, n],
      [5, n, 4, n, 2, n, 0, n, n, n, n, n],
    ],
    bass: [0, n, n, n, 4, n, n, n, 4, n, n, n],
    arp: [0, 2, 4, 2, 0, 2, 4, 2, 0, 2, 4, 2],
    drums: ['k', n, n, 'h', n, n, 'h', n, n, 'h', n, n],
    voices: { lead: 'accordion', bass: 'bass', pad: 'strings', arp: 'pluck' },
  },
  // Heroic, slow
  menu: {
    bpm: 84, beatsPerBar: 4, stepsPerBar: 16, root: 48, scale: MAJ, chords: [0, 5, 3, 4],
    lead: [
      [4, n, n, n, 7, n, n, n, 6, n, 4, n, 2, n, n, n],
      [2, n, n, n, 4, n, n, n, 5, n, n, n, 4, n, n, n],
    ],
    bass: [0, n, n, n, n, n, n, n, 4, n, n, n, n, n, n, n],
    arp: [0, n, 2, n, 4, n, 2, n],
    drums: ['k', n, n, n, 's', n, n, n, 'k', n, n, n, 's', n, n, 'h'],
    voices: { lead: 'strings', bass: 'bass', pad: 'pad', arp: 'bell' },
    leadLen: 3,
  },
  // Brass march, major pentatonic
  alps: {
    bpm: 112, beatsPerBar: 4, stepsPerBar: 16, root: 52, scale: PMAJ, chords: [0, 2, 3, 0],
    lead: [
      [4, n, n, 3, 4, n, 6, n, 4, n, n, n, 3, n, 2, n],
      [2, n, n, n, 3, n, 4, n, 5, n, n, n, 4, n, n, n],
    ],
    bass: [0, n, n, n, 2, n, n, n, 0, n, n, n, 2, n, n, n],
    arp: [0, 2, 3, 2],
    drums: ['k', n, 'h', n, 's', n, 'h', n, 'k', n, 'h', 'k', 's', n, 'h', n],
    voices: { lead: 'brass', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // 6/8 sea shanty feel, minor, strings
  atlantic: {
    bpm: 78, beatsPerBar: 2, stepsPerBar: 12, root: 45, scale: MIN, chords: [0, 0, 5, 4, 0, 5, 4, 0],
    lead: [
      [4, n, n, 5, n, n, 7, n, n, 5, n, n],
      [4, n, n, 2, n, n, 0, n, n, 2, n, n],
      [4, n, n, 5, n, n, 7, n, n, 9, n, n],
      [7, n, n, 5, n, n, 4, n, n, n, n, n],
    ],
    bass: [0, n, n, n, n, n, 4, n, n, n, n, n],
    arp: [0, 2, 4, 2, 0, 2],
    drums: ['k', n, n, 'h', n, n, 's', n, n, 'h', n, 'h'],
    voices: { lead: 'strings', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // Pan flute + charango, minor pentatonic
  andes: {
    bpm: 100, beatsPerBar: 4, stepsPerBar: 16, root: 50, scale: PMIN, chords: [0, 0, 3, 2],
    lead: [
      [5, n, n, 4, 3, n, 2, n, 3, n, n, n, 2, n, 0, n],
      [0, n, 2, n, 3, n, n, n, 5, n, 4, 3, 2, n, n, n],
    ],
    bass: [0, n, n, n, n, n, 2, n, 0, n, n, n, n, n, 2, n],
    arp: [0, 2, 3, 2, 0, 2, 3, 4],
    drums: ['k', n, n, 'h', n, 'h', n, n, 'k', n, n, 'h', 's', 'h', n, n],
    voices: { lead: 'pan', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // Harmonica + slide guitar, blues
  canyon: {
    bpm: 92, beatsPerBar: 4, stepsPerBar: 16, root: 40, scale: BLUES, chords: [0, 0, 0, 0, 2, 2, 0, 0],
    lead: [
      [4, n, n, 5, n, 3, n, n, 2, n, 3, n, n, n, n, n],
      [3, n, n, 2, n, 1, n, n, 0, n, n, n, 1, n, 2, n],
    ],
    bass: [0, n, n, 0, 1, n, 2, n, 3, n, n, 3, 2, n, 1, n],
    arp: [0, 3, 4, 3],
    drums: ['k', n, n, 'h', n, n, 's', 'h', n, 'k', n, 'h', 's', n, n, 'h'],
    voices: { lead: 'harmonica', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // Oom-pah accordion waltz-march
  germany: {
    bpm: 116, beatsPerBar: 4, stepsPerBar: 16, root: 48, scale: MAJ, chords: [0, 0, 3, 4],
    lead: [
      [4, n, n, 2, 4, n, 5, n, 4, n, 2, n, 0, n, n, n],
      [2, n, n, 4, 5, n, 7, n, 5, n, 4, n, 2, n, n, n],
    ],
    bass: [0, n, n, n, 4, n, n, n, 0, n, n, n, 4, n, n, n],
    arp: [0, 2, 4, 2, 0, 2],
    drums: ['k', n, 'h', n, 's', n, 'h', n, 'k', n, 'h', n, 's', 'h', 's', n],
    voices: { lead: 'accordion', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // Polka-ish strings in minor
  poland: {
    bpm: 124, beatsPerBar: 4, stepsPerBar: 16, root: 45, scale: MIN, chords: [0, 5, 3, 4],
    lead: [
      [0, n, 2, n, 4, n, 2, n, 0, n, 2, n, 4, 5, 4, n],
      [5, n, 4, n, 2, n, 4, n, 5, n, 7, n, 4, n, n, n],
    ],
    bass: [0, n, 4, n, 0, n, 4, n, 0, n, 4, n, 0, n, 4, n],
    arp: [0, 2, 4, 7, 4, 2],
    drums: ['k', n, 'h', 's', 'k', n, 'h', 's', 'k', n, 'h', 's', 'k', 'h', 's', 'h'],
    voices: { lead: 'strings', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // Balalaika-style plucks, brooding
  russia: {
    bpm: 104, beatsPerBar: 4, stepsPerBar: 16, root: 43, scale: PMIN, chords: [0, 0, 3, 2],
    lead: [
      [4, 3, 4, 3, 2, n, 0, n, 2, 3, 2, 3, 4, n, 2, n],
      [3, n, 2, n, 0, n, n, n, 2, 3, 4, 3, 2, n, n, n],
    ],
    bass: [0, n, n, n, 0, n, 2, n, 0, n, n, n, 3, n, 2, n],
    arp: [0, 2, 3, 2, 0, 2, 4, 2],
    drums: ['k', n, n, 'h', n, 'h', 's', n, 'k', n, 'k', 'h', n, 'h', 's', 'h'],
    voices: { lead: 'pluck', bass: 'bass', pad: 'strings', arp: 'pluck' },
  },
  // Slow, wide, icy
  siberia: {
    bpm: 80, beatsPerBar: 4, stepsPerBar: 16, root: 41, scale: PMIN, chords: [0, 3, 2, 0],
    lead: [
      [7, n, n, n, 5, n, n, n, 4, n, n, n, 2, n, n, n],
      [4, n, n, n, 2, n, 0, n, 2, n, n, n, n, n, n, n],
    ],
    bass: [0, n, n, n, n, n, n, n, 0, n, n, n, 2, n, n, n],
    arp: [0, 4, 7, 4],
    drums: ['k', n, n, n, 's', n, n, 'h', 'k', n, n, n, 's', n, 'h', n],
    voices: { lead: 'bell', bass: 'bass', pad: 'strings', arp: 'bell' },
  },
  // Triumphant brass for the last stretch
  vladivostok: {
    bpm: 112, beatsPerBar: 4, stepsPerBar: 16, root: 47, scale: MAJ, chords: [0, 5, 3, 4],
    lead: [
      [0, n, 2, n, 4, n, 7, n, 5, n, 4, n, 2, n, n, n],
      [4, n, 5, n, 7, n, 9, n, 7, n, 5, n, 4, n, 2, n],
    ],
    bass: [0, n, n, 0, n, n, 4, n, 0, n, n, 0, n, 4, n, n],
    arp: [0, 2, 4, 7, 4, 2],
    drums: ['k', n, 'h', n, 's', 'h', n, 'h', 'k', 'k', 'h', n, 's', 'h', 'k', 'h'],
    voices: { lead: 'brass', bass: 'bass', pad: 'strings', arp: 'pluck' },
  },
  // Sunny, easy bossa
  riviera: {
    bpm: 104, beatsPerBar: 4, stepsPerBar: 16, root: 48, scale: MAJ, chords: [0, 5, 1, 4],
    lead: [
      [4, n, 2, n, 0, n, 2, 4, 5, n, 4, n, 2, n, n, n],
      [2, n, 4, n, 5, n, 4, n, 2, n, 0, n, n, n, n, n],
    ],
    bass: [0, n, n, 4, n, n, 0, n, n, 4, n, n, 0, n, 4, n],
    arp: [0, 2, 4, 2],
    drums: ['k', n, n, 'h', n, 'h', 's', n, 'k', n, 'h', n, n, 'h', 's', 'h'],
    voices: { lead: 'pluck', bass: 'bass', pad: 'pad', arp: 'bell' },
  },
  // Light waltz-ish folk
  tulips: {
    bpm: 132, beatsPerBar: 3, stepsPerBar: 12, root: 52, scale: MAJ, chords: [0, 3, 4, 0],
    lead: [
      [4, n, n, 2, n, n, 0, n, 2, 4, n, n],
      [5, n, n, 4, n, n, 2, n, 0, n, n, n],
    ],
    bass: [0, n, n, 4, n, n, 0, n, n, 4, n, n],
    arp: [0, 4, 2, 4],
    drums: ['k', n, 'h', 's', n, 'h', 'k', n, 'h', 's', 'h', n],
    voices: { lead: 'accordion', bass: 'bass', pad: 'strings', arp: 'bell' },
  },
  // Dreamy island modal
  aegean: {
    bpm: 96, beatsPerBar: 4, stepsPerBar: 16, root: 45, scale: PMAJ, chords: [0, 2, 1, 3],
    lead: [
      [4, n, 3, n, 2, n, 0, n, 1, n, 2, n, 3, n, n, n],
      [0, n, 1, n, 2, n, 3, n, 4, n, 3, n, 2, n, n, n],
    ],
    bass: [0, n, n, n, 0, n, n, 2, 0, n, n, n, 2, n, 0, n],
    arp: [0, 2, 4, 2, 3, 1],
    drums: ['k', n, n, n, 's', n, 'h', n, 'k', n, 'h', n, 's', n, 'h', 'h'],
    voices: { lead: 'pan', bass: 'bass', pad: 'pad', arp: 'pluck' },
  },
  // Tense minor
  boss: {
    bpm: 138, beatsPerBar: 4, stepsPerBar: 16, root: 43, scale: MIN, chords: [0, 0, 5, 4],
    lead: [
      [7, n, 7, n, 5, n, 4, n, 7, n, 8, n, 7, n, 5, n],
      [4, n, 4, n, 3, n, 2, n, 4, n, 5, n, 4, n, n, n],
    ],
    bass: [0, 0, n, 0, 0, n, 0, n, 0, 0, n, 0, 0, n, 4, n],
    arp: [0, 2, 4, 7, 4, 2],
    drums: ['k', 'h', n, 'h', 's', 'h', n, 'h', 'k', 'h', 'k', 'h', 's', 'h', n, 'k'],
    voices: { lead: 'brass', bass: 'bass', pad: 'strings', arp: 'pluck' },
    leadLen: 1.2,
  },
};
