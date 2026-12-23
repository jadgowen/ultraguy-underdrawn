import { describe, expect, it } from 'vitest';
import { build, lamp, leaps } from './ways';

describe('what there is to find', () => {
  it('cannot be jumped to early, either', () => {
    const got = (...o: string[]) => { const c = leaps(build(...o)); return (['stacks', 'outfall', 'yard', 'hall', 'hours', 'nave'] as const).filter((id) => { const l = lamp(id); return c.some((b) => Math.hypot(b.x - l.x, b.z - l.z) < 1.3 && Math.abs(b.y - l.y) < 1); }); };
    expect(got()).toEqual([]); expect(got('bind')).toEqual(['stacks']); expect(got('bind', 'plug')).toEqual(['stacks', 'outfall']); expect(got('gallery')).toEqual(['hall']); expect(got('night')).toEqual(['hours']);
  }, 120000);
});
