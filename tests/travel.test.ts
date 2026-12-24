// Going from lamp to lamp by pointing at them: every one can be got to, by page, by door and with the arrows.
import { describe, expect, it } from 'vitest';
import { sheetAt, sheets, steer, stops } from '../src/game/atlas';
import { lamps } from '../src/world/level';

const lit = lamps.map((l) => l.id);
describe('pointing at a lamp', () => {
  it('has every lit lamp on some page, and no others', () => {
    const all = sheets.flatMap((s) => stops(lit, s.id).filter((q) => q.k === 'lamp').map((q) => q.id)); expect(all.sort()).toEqual(lamps.filter((l) => sheetAt(l.x, l.z)).map((l) => l.id).sort()); expect(all.length).toBeGreaterThan(70);
    expect(stops(['court'], 'main').map((q) => q.id)).toEqual(['court']); expect(stops([], 'main')).toEqual([]);
  });
  it('can go right round a page on the arrows', () => {
    for (const s of sheets) { const l = stops(lit, s.id); if (!l.length) continue; const seen = new Set([l[0].id + l[0].k]), q = [l[0]]; while (q.length) { const at = q.pop()!; for (const [r, u] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = steer(l, at.x, at.z, r, u); if (n && !seen.has(n.id + n.k)) { seen.add(n.id + n.k); q.push(n); } } } expect(l.filter((v) => !seen.has(v.id + v.k)).map((v) => v.id), s.id).toEqual([]); }
  });
  it('has a door on the first page to every page behind a picture', () => {
    const seen = new Set(['main']), q = ['main']; while (q.length) for (const d of stops(lit, q.pop()!)) if (d.k === 'door' && !seen.has(d.to)) { seen.add(d.to); q.push(d.to); } expect(sheets.filter((s) => stops(lit, s.id).some((q) => q.k === 'lamp') && !seen.has(s.id)).map((s) => s.id).filter((s) => s !== 'verso')).toEqual([]);
  });
  it('goes the way it is pushed', () => { const l = [{ k: 'lamp', id: 'n', name: '', to: '', n: 0, x: 0, z: 10 }, { k: 'lamp', id: 'w', name: '', to: '', n: 0, x: 10, z: 0 }, { k: 'lamp', id: 'e', name: '', to: '', n: 0, x: -10, z: 1 }] as const; expect(steer(l, 0, 0, 0, 1)?.id).toBe('n'); expect(steer(l, 0, 0, 1, 0)?.id).toBe('e'); expect(steer(l, 0, 0, -1, 0)?.id).toBe('w'); expect(steer(l, 0, 0, 0, -1)).toBe(null); });
});
