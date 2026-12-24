import { describe, expect, it } from 'vitest';
import { build, flood, lamp } from './ways';

describe('what there is to find', () => {
  it('is shut away until each boss is dealt with, and no sooner', () => {
    const got = (...o: string[]) => { const c = flood(build(...o)); return (['stacks', 'outfall', 'yard', 'hall', 'hours', 'nave'] as const).filter((id) => { const l = lamp(id); return c.some((b) => Math.hypot(b.x - l.x, b.z - l.z) < 1.3 && Math.abs(b.y - l.y) < 1); }); };
    expect(got()).toEqual([]); expect(got('bind')).toEqual(['stacks']); expect(got('bind', 'plug')).toEqual(['stacks', 'outfall']); expect(got('bind', 'plug', 'milldoor')).toEqual(['stacks', 'outfall', 'yard']); expect(got('gallery')).toEqual(['hall']); expect(got('night')).toEqual(['hours']);
  }, 420000);
});
