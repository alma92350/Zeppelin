import { describe, expect, it } from 'vitest';
import { MISSIONS, BOSS_OF } from '../../src/data/missions';
import { REGIONS } from '../../src/data/regions';
import { SONGS } from '../../src/data/songs';
import { KINDS } from '../../src/data/entities';
import { BOSSES } from '../../src/data/bosses';

describe('campaign data', () => {
  it('has unique mission ids and a boss mission per region', () => {
    const ids = MISSIONS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of REGIONS.filter((x) => x.group !== 'peace')) {
      const b = MISSIONS.find((m) => m.id === BOSS_OF[r.id]);
      expect(b, `boss mission of ${r.id}`).toBeTruthy();
      expect(b!.region).toBe(r.id);
      expect(BOSSES[b!.boss!], `boss def for ${b!.id}`).toBeTruthy();
    }
  });
  it('every region has a song and a valid unlock chain', () => {
    for (const r of REGIONS) {
      expect(SONGS[r.song], r.id).toBeTruthy();
      if (r.requires) expect(REGIONS.some((x) => x.id === r.requires)).toBe(true);
    }
  });
  it('the expedition ends in Vladivostok', () => {
    const chain: string[] = []; let cur = REGIONS.find((r) => r.group === 'expedition' && r.requires === 'france')!;
    while (cur) { chain.push(cur.id); cur = REGIONS.find((r) => r.requires === cur.id)!; }
    expect(chain).toEqual(['germany', 'poland', 'russia', 'siberia', 'vladivostok']);
  });
  it('peaceful regions: a finale mission, no enemies, three of them', () => {
    const peace = REGIONS.filter((r) => r.group === 'peace');
    expect(peace.map((r) => r.id)).toEqual(['riviera', 'tulips', 'aegean', 'p_alps', 'p_andes', 'p_atlantic', 'p_canyon']);
    for (const r of peace) {
      const fin = MISSIONS.find((m) => m.id === BOSS_OF[r.id])!;
      expect(fin.region).toBe(r.id);
      for (const m of MISSIONS.filter((x) => x.region === r.id)) {
        expect(m.peaceful, m.id).toBe(true);
        for (const e of m.script) if (e.do === 'spawn') expect(KINDS[e.kind!].faction === 'foe' || e.do === 'boss', `${m.id}:${e.kind}`).toBe(false);
        expect(m.script.some((e) => e.do === 'boss')).toBe(false);
      }
      for (const f of r.freeFlight) expect(KINDS[f.kind].faction === 'foe', `${r.id} free flight ${f.kind}`).toBe(false);
    }
  });
  it('mission scripts only use known entity kinds', async () => {
    const { KINDS } = await import('../../src/data/entities');
    for (const m of MISSIONS) for (const e of m.script) if (e.do === 'spawn') expect(KINDS[e.kind!], `${m.id}:${e.kind}`).toBeTruthy();
  });
});
