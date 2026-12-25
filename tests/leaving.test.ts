import { describe, expect, it } from 'vitest';
import { type Way, WAYS, wayOf } from '../src/game/leaving';
import { DEFS, WEAPON_ORDER } from '../src/game/moves';
import type { Kind } from '../src/world/kit';

const kinds = (Object.keys(DEFS) as Kind[]).filter((k) => !DEFS[k].boss), blow = { burning: false, shot: false, crit: false, by: 'edge' as const };
describe('how they go', () => {
  it('has something for everybody, whatever did it', () => { for (const k of kinds) for (const by of WEAPON_ORDER) for (const shot of [true, false]) for (const crit of [true, false]) for (const r of [0, 0.5, 0.999, 1]) { const w = wayOf(k, { burning: false, shot, crit, by }, r); expect(WAYS[w], `${k} ${by}`).toBeTruthy(); if (crit) expect(w).not.toBe('rub'); } });
  it('burns them if they were burning, and lets paint run', () => { expect(wayOf('sketch', { ...blow, burning: true })).toBe('burn'); expect(wayOf('stitch', { ...blow, by: 'brush' })).toBe('run'); });
  it('does not do the same one twice running if there is another', () => { let was: Way | null = null; for (let i = 0; i < 200; i++) { const w = wayOf('stitch', blow); expect(w).not.toBe(was); was = w; } });
  it('is over inside two and a half seconds', () => { for (const w of Object.values(WAYS)) expect(w.wait + w.dur).toBeLessThan(2.5); });
});
