import { describe, expect, it } from 'vitest';
import { build, lamp, leaps } from './ways';

describe('what there is to find', () => {
  it('cannot be jumped to early with the second jump, either', () => {
    const got = (...o: string[]) => { const c = leaps(build(...o), true); return (['yard', 'hall', 'hours', 'nave'] as const).filter((id) => { const l = lamp(id); return c.some((b) => Math.hypot(b.x - l.x, b.z - l.z) < 1.3 && Math.abs(b.y - l.y) < 1); }); };
    expect(got('bind', 'plug', 'fog2', 'fog3')).toEqual([]);
  }, 180000);
});
