import { beforeEach, describe, expect, it } from 'vitest';

// minimal localStorage shim for node
const store: Record<string, string> = {};
(globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; }, clear() {}, key: () => null, length: 0 } as Storage;
Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr-FR' }, configurable: true });

const S = await import('../../src/systems/save');
const { resetSave, levelFromXp, xpForLevel, tierCost } = S;
const eco = await import('../../src/systems/economy');
const { computeStats } = await import('../../src/systems/stats');

beforeEach(() => resetSave());

describe('levels', () => {
  it('level thresholds are monotonic and consistent', () => {
    for (let l = 1; l < 20; l++) expect(xpForLevel(l + 1)).toBeGreaterThan(xpForLevel(l));
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(xpForLevel(5))).toBe(5);
    expect(levelFromXp(xpForLevel(5) - 1)).toBe(4);
  });
});

describe('upgrades', () => {
  it('cost scales ~x1.6 per tier', () => { expect(tierCost(60, 0)).toBe(60); expect(tierCost(60, 1)).toBe(95); expect(tierCost(60, 2)).toBe(155); });
  it('refuses without funds, buys with funds, caps at max', () => {
    expect(eco.buyUpgrade('engines')).toEqual({ ok: false, why: 'funds' });
    S.save.stars = 100000;
    for (let i = 0; i < 5; i++) expect(eco.buyUpgrade('engines').ok).toBe(true);
    expect(eco.buyUpgrade('engines')).toEqual({ ok: false, why: 'max' });
    expect(S.save.upgrades.engines).toBe(5);
  });
  it('upgrades improve stats', () => {
    const base = computeStats('zeppelin');
    S.save.stars = 99999; eco.buyUpgrade('envelope'); eco.buyUpgrade('tanks'); eco.buyUpgrade('hardpoints');
    const up = computeStats('zeppelin');
    expect(up.maxHull).toBeGreaterThan(base.maxHull); expect(up.maxFuel).toBeGreaterThan(base.maxFuel); expect(up.hardpoints).toBe(base.hardpoints + 1);
  });
  it('hardpoints are capped by the hull', () => {
    S.save.stars = 99999; for (let i = 0; i < 5; i++) eco.buyUpgrade('hardpoints');
    expect(computeStats('montgolfiere').hardpoints).toBe(3);
  });
});

describe('airships', () => {
  it('are gated by level, mission and stars', () => {
    S.save.stars = 99999;
    expect(eco.buyShip('blimp')).toEqual({ ok: false, why: 'level' });
    S.save.xp = xpForLevel(2);
    expect(eco.buyShip('blimp').ok).toBe(true);
    expect(S.save.airship).toBe('blimp');
    S.save.xp = xpForLevel(5);
    expect(eco.buyShip('zeppelin')).toEqual({ ok: false, why: 'mission' });
    S.save.missions['fr_boss'] = { done: true, medal: 1, best: 0 };
    expect(eco.buyShip('zeppelin').ok).toBe(true);
  });
  it('unlocks require level and stars', () => {
    expect(eco.buyUnlock('missiles')).toEqual({ ok: false, why: 'level' });
    S.save.xp = xpForLevel(4); S.save.stars = 100;
    expect(eco.buyUnlock('missiles')).toEqual({ ok: false, why: 'funds' });
    S.save.stars = 1000; expect(eco.buyUnlock('missiles').ok).toBe(true);
    expect(computeStats().weapons).toContain('missiles');
  });
});
