import { expect, it } from 'vitest';
import { drawn } from '../src/world/shapes';
import { lift } from '../src/world/formed';
import '../src/world/level';

it('never draws two different floors at exactly the same height: they flicker', () => {
  for (const z of new Set(drawn.map((d) => d.zone))) { const l = [...new Set(drawn.filter((d) => d.zone === z).map((d) => d.m as string))].map((m) => lift(z, m)).sort((a, b) => a - b); l.forEach((v, i) => { expect(v - (i ? l[i - 1] : 0), z).toBeGreaterThan(0.0024); expect(v, z)./* or it's over the marks on the floor */ toBeLessThan(0.02); }); }
});
