import { describe, expect, it } from 'vitest';
import { areaAt, areaId, Atlas, bearing, find, PLACES, remember, sheetAt, sheets } from '../src/game/atlas';
import { CHAPTERS, doorOf, goalOf } from '../src/game/chapters';
import { freshSave, mend, nextCycle } from '../src/game/save';
import { areas, lamps, pictures } from '../src/world/level';

describe('the map', () => {
  it('has a floor for everywhere with a name, and a different name for each', () => {
    const a = new Atlas(); expect(a.work(1e9)).toBe(true); const on = sheets.flatMap((q) => q.areas); expect(on).toHaveLength(PLACES); expect(areas.length - PLACES).toBe(1); expect(new Set(on.map((i) => areaId(areas[i]))).size).toBe(PLACES);
    for (const i of on) expect(a.cells[i].length, areas[i].name).toBeGreaterThan(40);
  }, 60000);
  it('starts with nothing on it, and gets each place the once', () => {
    const s = freshSave(); expect(s.found).toEqual([]); remember(s); expect(s.found).toEqual([]); const c = lamps.find((l) => l.id === 'court')!, i = areaAt(c.x, c.z); expect(find(s, i)).toBe(true); expect(find(s, i)).toBe(false); expect(s.found).toEqual(['main:Margin Court']); expect(find(s, -1)).toBe(false); expect(nextCycle(s).found).toEqual(s.found);
  });
  it('works out where somebody has been, if they were here before there was a map', () => {
    const s = mend({ lit: ['court', 'stacks'], downed: ['proof', 'rule'], open: ['bind'] }); remember(s); for (const n of ['The Landing', 'Margin Court', 'The Stacks', 'Vanishing Square', 'The Cutting Mat']) expect(s.found, n).toContain(`main:${n}`); expect(s.found).not.toContain('main:The Basin'); expect(s.drawn).toEqual(s.found);
  });
});
describe('the compass', () => {
  it('points at the door until he is through it, then at who is there', () => {
    for (const c of CHAPTERS) { const g = goalOf(c); expect(bearing(c, 0, 33, ['gate']), c.k).toEqual(c.gate || c.picture ? doorOf(c) : g); expect(bearing(c, g[0], g[2] - 1, ['gate']), c.k).toEqual(g); }
  });
  it('goes the long way round to the first of them, until the gate is up', () => {
    const c = CHAPTERS[0], at = (x: number, z: number, o: string[] = []) => bearing(c, x, z, o)!; expect(at(0, 33)).toEqual([17, 3, 39]); expect(at(30, 39)).toEqual([61, 3, 45]); expect(at(61, 50)).toEqual([61, 9, 59]); expect(at(61, 65)).toEqual([30, 9, 68.5]); expect(at(24, 68)).toEqual([13, 3, 66]); expect(at(0, 55)).toEqual(goalOf(c)); expect(at(0, 33, ['gate'])).toEqual(goalOf(c));
  });
  it('gives nothing away behind a door that is shut', () => {
    const a = new Atlas(); a.work(1e9); const court = areas.findIndex((q) => q.name === 'Margin Court'); expect(a.cells[court].filter(([i, j]) => i / 2 > -13.6 && i / 2 < -9.5 && j / 2 < 22)).toEqual([]); expect(a.cells[court].filter(([i]) => i / 2 < -15)).toEqual([]);
  }, 60000);
  it('points at the way out of a picture, if he is off to somewhere else', () => {
    const c = CHAPTERS.find((q) => q.k === 'slate')!; for (const p of pictures.filter((q) => q.to[2] > 690 || q.to[2] < -300)) { const b = bearing(c, p.to[0], p.to[2]); expect(b, p.id).toBeTruthy(); expect(sheetAt(b![0], b![2])).toBe(sheetAt(p.to[0], p.to[2])); }
  });
});
