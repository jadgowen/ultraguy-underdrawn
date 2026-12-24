// Three runs, and none of them any business of the others.
import { beforeEach, describe, expect, it, vi } from 'vitest';
const KEY = 'ultraguy-underdrawn.save'; let kept: Map<string, string>;
const load = async () => { vi.resetModules(); return import('../src/game/save'); };
beforeEach(() => { kept = new Map(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) }); });
describe('sketchbooks', () => {
  it('finds the save from before there were three, in the first', async () => { kept.set(KEY, JSON.stringify({ lv: 23, lamp: 'court', rev: 14 })); const was = kept.get(KEY), S = await load(); expect(S.lastSlot()).toBe(0); expect(S.readSave(0)!.lv).toBe(23); expect(S.readSave(1)).toBeNull(); expect(S.readSave(2)).toBeNull(); expect(kept.get(KEY)).toBe(was); });
  it('keeps them apart', async () => { const S = await load(); for (const n of [0, 1, 2]) { S.openSlot(n); S.writeSave({ ...S.freshSave(), lv: 10 + n }); } expect([0, 1, 2].map((n) => S.readSave(n)!.lv)).toEqual([10, 11, 12]); S.rubOut(1); expect([0, 1, 2].map((n) => S.readSave(n)?.lv)).toEqual([10, undefined, 12]); });
  it('remembers which was open', async () => { let S = await load(); S.openSlot(2); S.writeSave({ ...S.freshSave(), lv: 5 }); S = await load(); expect(S.slot()).toBe(2); expect(S.readSave()!.lv).toBe(5); });
  it('goes to another if that one has been rubbed out, and to none if they all have', async () => { const S = await load(); S.writeSave(S.freshSave(), 1); S.openSlot(2); expect(S.lastSlot()).toBe(1); S.rubOut(1); expect(S.lastSlot()).toBeNull(); });
  it('is not put off by nonsense', async () => { kept.set(`${KEY}.book`, 'seven'); const S = await load(); expect(S.slot()).toBe(0); });
});
