import { describe, expect, it } from 'vitest';
import { keyVector, relativeTarget, steerToTarget, isDown, DEFAULT_BINDINGS, setBindings } from '../../src/systems/bindings';

const keys = (...c: string[]) => new Set(c);

describe('keyboard (AZERTY ZQSD = physical WASD codes)', () => {
  it('Z (KeyW) goes up, Q (KeyA) goes left', () => {
    expect(keyVector(keys('KeyW'))).toEqual({ x: 0, y: -1 });
    expect(keyVector(keys('KeyA'))).toEqual({ x: -1, y: 0 });
  });
  it('arrows work too', () => {
    expect(keyVector(keys('ArrowRight'))).toEqual({ x: 1, y: 0 });
    expect(keyVector(keys('ArrowDown'))).toEqual({ x: 0, y: 1 });
  });
  it('normalises diagonals', () => {
    const v = keyVector(keys('KeyW', 'KeyD'));
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(1);
  });
  it('opposite keys cancel', () => {
    expect(keyVector(keys('KeyA', 'KeyD'))).toEqual({ x: 0, y: 0 });
  });
  it('maps fire/bomb', () => {
    expect(isDown(keys('Space'), 'fire', DEFAULT_BINDINGS)).toBe(true);
    expect(isDown(keys('KeyB'), 'bomb', DEFAULT_BINDINGS)).toBe(true);
  });
});

describe('pointer steering', () => {
  it('dead zone', () => expect(steerToTarget({ x: 0, y: 0 }, { x: 3, y: 0 })).toEqual({ x: 0, y: 0 }));
  it('full speed when far', () => expect(steerToTarget({ x: 0, y: 0 }, { x: 500, y: 0 })).toEqual({ x: 1, y: 0 }));
  it('ramps down when near', () => {
    const v = steerToTarget({ x: 0, y: 0 }, { x: 66, y: 0 });
    expect(v.x).toBeGreaterThan(0);
    expect(v.x).toBeLessThan(1);
  });
  it('relative touch drag keeps offset', () => {
    expect(relativeTarget({ x: 100, y: 500 }, { x: 10, y: 10 }, { x: 40, y: -20 })).toEqual({ x: 130, y: 470 });
  });
});

describe('remapping', () => {
  it('overrides a binding and can be reset', () => {
    setBindings({ fire: ['KeyJ'] });
    expect(isDown(keys('KeyJ'), 'fire')).toBe(true);
    expect(isDown(keys('Space'), 'fire')).toBe(false);
    setBindings({});
    expect(isDown(keys('Space'), 'fire')).toBe(true);
  });
});
