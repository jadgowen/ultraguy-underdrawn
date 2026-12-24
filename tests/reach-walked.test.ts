import { describe, expect, it } from 'vitest';
import { inFlip, fogs, gates, items, lamps, notes, pictures, wicks, spawns, TURN } from '../src/world/level';
import { nineAt } from '../src/game/words';
import { build, flood } from './ways';

describe('what there is to find', () => {
  it('can all be walked to, with everything open', () => {
    const cells = flood(build(...gates.map((g) => g.box.id!), ...fogs.map((f) => f.box.id!))); const nine = [0, 1, 2, 3, 4].map((i) => nineAt({ colours: i > 3 ? 3 : 0, trail: Math.min(3, i), first: false, doubt: false, corners: 0, met9: 0 })).concat([nineAt({ colours: 3, trail: 3, first: true, doubt: false, corners: 4, met9: 0 })]).map(([x, y, z]) => ({ id: 'nine', x, y, z }));
    const lost = [...wicks, ...pictures.map((p) => ({ id: p.id, x: p.at[0], y: p.at[1], z: p.at[2] })), { id: 'stand', x: 58, y: 9, z: 86.2 }, ...items, ...lamps, ...notes, ...nine, ...gates.flatMap((g) => (g.lever ? [{ id: g.id, ...g.lever }] : [])), ...spawns.filter((q) => q.k !== 'quill' && q.k !== 'doubt' && q.k !== 'monday' && q.k !== 'blimp'), { id: 'dog', x: -10.4, y: 3, z: 34.6 }, { id: 'page', x: TURN.at[0], y: TURN.at[1], z: TURN.at[2] }].filter((q) => !inFlip(q) && !cells.some((c) => Math.hypot(c.x - q.x, c.z - q.z) < 1.3 && Math.abs(c.y - q.y) < 1));
    expect(lost.map((q) => JSON.stringify(q))).toEqual([]);
  }, 240000);
});
