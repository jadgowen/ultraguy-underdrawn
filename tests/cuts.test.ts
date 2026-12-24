import { describe, expect, it } from 'vitest';
import { DEFS, RULES } from '../src/game/moves';
import { PUT } from '../src/game/cuts';
import { inCuts, items, joinAt, joiners, JOIN, lamps, notes, spawns, splices } from '../src/world/level';
import { build, walk } from './ways';

describe('the Cutting Room', () => {
  it('can be walked, a strip at a time', () => {
    const w = build('fog14'); for (const [a, to] of [[{ x: 0, y: 3, z: 2431 }, [[0, 2455, 3], [0, 2468.6, 3]]], [{ x: -14, y: 5, z: 2465.6 }, [[-14, 2480.4, 5]]], [{ x: 12, y: 4, z: 2467.6 }, [[12, 2484.6, 4]]], [{ x: 0, y: 3, z: 2497.6 }, [[0, 2519, 3], [0, 2580, 3], [0, 2587.6, 3]]]] as const) expect(walk(w, { ...a }, to.map((q) => [...q]) as never).stuck, JSON.stringify(a)).toBeNull();
  });
  it('puts you down clear of the tape, on some floor', () => { const w = build(); for (const s of splices) { expect(w.floor(s.to[0], s.to[2], s.to[1] + 0.5), s.id).toBeCloseTo(s.to[1], 1); for (const o of splices) expect(Math.hypot(o.at[0] - s.to[0], o.at[2] - s.to[2]) > 1.4 || Math.abs(o.at[1] - s.to[1]) > 1, `${s.id} on ${o.id}`).toBe(true); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) expect(w.floor(s.to[0] + x * 0.8, s.to[2] + z * 0.8, s.to[1] + 0.5), s.id).toBeGreaterThan(s.to[1] - 0.5); } });
  it('has nobody standing on the join', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inCuts(q)) for (const s of splices) expect(Math.hypot(q.x - s.at[0], q.z - s.at[2]) > 1.5 || Math.abs(q.y - s.at[1]) > 1, `${JSON.stringify(q)} on ${s.id}`).toBe(true); });
  it('shows you the blade before it falls, and leaves time to go under', () => { expect(JOIN.down - JOIN.warn).toBeGreaterThanOrEqual(0.7); expect(JOIN.period - (JOIN.up - JOIN.down)).toBeGreaterThan(2.4); for (const j of joiners) for (let t = 0; t < 8; t += 1 / 60) { const k = joinAt(j, t); if (k.down) expect(joinAt(j, t - JOIN.up + JOIN.warn + 0.05).warn > 0 || joinAt(j, t - 0.3).warn > 0 || joinAt(j, t - 0.3).down).toBe(true); expect(k.gap).toBeLessThanOrEqual(1.13); } });
  it('gives you time to get out of the way once you are back', () => { expect(PUT.then).toBeGreaterThan(RULES.parryLead + 0.3); expect(PUT.back + PUT.then).toBeGreaterThan(2); expect(DEFS.editor.moves.some((m) => m.name === 'lunge')).toBe(true); });
  it('always goes again after getting it wrong', () => { const f = DEFS.outtake.moves.find((m) => m.feint)!; expect(f.dmg).toBe(0); expect(f.nextP).toBe(1); expect(DEFS.outtake.moves.some((m) => m.name === f.next)).toBe(true); });
});
