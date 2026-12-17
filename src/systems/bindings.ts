/**
 * Pure, framework-free input logic (unit-tested).
 * Bindings use KeyboardEvent.code = PHYSICAL key position, so the French
 * AZERTY "ZQSD" cluster (physical W A S D) works by default on any layout.
 */
export type Action = 'left' | 'right' | 'up' | 'down' | 'fire' | 'bomb' | 'special' | 'board' | 'pause';

export const DEFAULT_BINDINGS: Record<Action, string[]> = {
  up: ['KeyW', 'ArrowUp'], //    AZERTY: Z
  left: ['KeyA', 'ArrowLeft'], // AZERTY: Q
  down: ['KeyS', 'ArrowDown'], // AZERTY: S
  right: ['KeyD', 'ArrowRight'], // AZERTY: D
  fire: ['Space'],
  bomb: ['KeyB', 'ShiftLeft', 'ShiftRight'],
  special: ['KeyX'],
  board: ['Enter', 'KeyF'],
  pause: ['Escape', 'KeyP'],
};

/** Label shown on an AZERTY keyboard for a physical key code (fallback when the Layout Map API is missing). */
export const AZERTY_LABELS: Record<string, string> = {
  KeyW: 'Z', KeyA: 'Q', KeyS: 'S', KeyD: 'D', KeyB: 'B', KeyX: 'X', KeyF: 'F', KeyP: 'P',
  Space: 'Espace', Enter: 'Entrée', Escape: 'Échap', ShiftLeft: 'Maj', ShiftRight: 'Maj',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
};

export function isDown(pressed: ReadonlySet<string>, action: Action, b = DEFAULT_BINDINGS): boolean {
  return b[action].some((c) => pressed.has(c));
}

export interface Vec { x: number; y: number }

/** Keyboard direction in [-1,1]², diagonals normalised. */
export function keyVector(pressed: ReadonlySet<string>, b = DEFAULT_BINDINGS): Vec {
  let x = (isDown(pressed, 'right', b) ? 1 : 0) - (isDown(pressed, 'left', b) ? 1 : 0);
  let y = (isDown(pressed, 'down', b) ? 1 : 0) - (isDown(pressed, 'up', b) ? 1 : 0);
  if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
  return { x, y };
}

/** Pointer steering: move toward a target, smoothed, with a dead-zone and a soft ramp. */
export function steerToTarget(pos: Vec, target: Vec, deadZone = 6, ramp = 120): Vec {
  const dx = target.x - pos.x;
  const dy = target.y - pos.y;
  const d = Math.hypot(dx, dy);
  if (d <= deadZone) return { x: 0, y: 0 };
  const k = Math.min(1, (d - deadZone) / ramp);
  return { x: (dx / d) * k, y: (dy / d) * k };
}

/** Relative touch-drag: the ship keeps its offset from where the finger first touched. */
export function relativeTarget(shipAtStart: Vec, touchStart: Vec, touchNow: Vec): Vec {
  return { x: shipAtStart.x + (touchNow.x - touchStart.x), y: shipAtStart.y + (touchNow.y - touchStart.y) };
}
