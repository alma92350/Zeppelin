export interface Bi { fr: string; en: string }
export type Tod = 'day' | 'dawn' | 'sunset' | 'dusk' | 'night';

export type ObjType = 'reach' | 'kills' | 'deliver' | 'rescue' | 'unload' | 'photo' | 'extinguish' | 'board' | 'rings' | 'boss' | 'protect'
  | 'noCivilian' | 'noRare' | 'noFriendly' | 'hull' | 'stars' | 'speed' | 'noDamageFuel' | 'accuracy';
export interface Objective {
  id: string; type: ObjType; label: Bi;
  kind?: string | string[]; // for kills: kinds (or 'any'); for rings etc ignored
  count?: number; // target amount (or percent for hull, seconds for speed)
}

export interface ScriptEvent {
  at: number; // scroll distance in px
  do: 'spawn' | 'pickup' | 'weather' | 'wind' | 'dialog' | 'checkpoint' | 'tanker' | 'boss' | 'music' | 'corridor' | 'tod' | 'altitudeHint' | 'clearHazards' | 'flash';
  kind?: string; n?: number; x?: number | 'rand' | 'player' | 'left' | 'right'; y?: number; dx?: number; dy?: number;
  form?: 'line' | 'v' | 'col' | 'rand' | 'ring';
  opts?: Record<string, unknown>;
  // dialog
  who?: string; text?: Bi;
  // weather/wind
  type?: string; intensity?: number; until?: number; value?: number;
  // boss
  boss?: string;
  // corridor
  left?: number; right?: number; to?: number;
  song?: string; layer?: number;
}

export interface Mission {
  id: string; region: string; order: number;
  title: Bi; brief: Bi; archetype: string;
  length: number;
  payload?: 'supply' | 'water';
  supplies?: number; water?: number; cargoStart?: number;
  startFuel?: number; // fraction of tank
  loaner?: string[]; // 'camera' ...
  night?: boolean; // legacy alias of tod: 'night'
  tod?: Tod; // time of day at mission start
  endless?: boolean;
  peaceful?: boolean; // no enemies: passengers, cargo and sightseeing
  objectives: Objective[]; bonus: Objective[];
  script: ScriptEvent[];
  rewards: { stars: number; xp: number };
  requires?: string;
  intro?: { who: string; text: Bi };
  goldHull?: number;
  boss?: string;
}

export interface Region {
  id: string; name: Bi; tag: Bi; colors: [number, number];
  song: string; ambient: 'wind' | 'sea' | 'none';
  thinAir?: boolean; baseWind?: number; tint?: number; tintAlpha?: number;
  freeFlight: { kind: string; w: number; from?: number }[];
  mapPos: { x: number; y: number }; // position on campaign map (0..1)
  bossSong?: string;
  group?: 'world' | 'expedition' | 'peace'; requires?: string; // requires: region id whose boss must be beaten
}
