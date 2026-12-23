import { describe, expect, it } from 'vitest';
import { fogs, gates } from '../src/world/level';
import { build, leaps } from './ways';

describe('what there is to find', () => {
  it('has no way over a boss with the second jump, either', () => {
    const c = leaps(build(...gates.map((g) => g.box.id!)), true); for (const f of fogs) if (f.k !== 'proof') expect(c.some((b) => Math.hypot(b.x - f.to[0], b.z - f.to[2]) < 2 && Math.abs(b.y - f.to[1]) < 1.5), f.k).toBe(false);
  }, 180000);
});
