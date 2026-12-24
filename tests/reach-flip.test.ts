import { describe, expect, it } from 'vitest';
import { inFlip, items, lamps, notes, spawns } from '../src/world/level';
import { build, leaps } from './ways';

describe('what there is to find', () => {
  it('has a way through the Flipbook, without a second jump', () => {
    const c = leaps(build()), here = [...spawns, ...items, ...notes, ...lamps].filter((q) => inFlip(q) && !('k' in q && q.k === 'tween')); expect(here.length).toBeGreaterThan(20);
    expect(here.filter((q) => !c.some((b) => Math.hypot(b.x - q.x, b.z - q.z) < 1.3 && Math.abs(b.y - q.y) < 1)).map((q) => JSON.stringify(q))).toEqual([]);
  }, 300000);
});
