// Each of them with a trick nobody else has got, and every trick with a way out of it.
import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { danger, HABITS, NAMES } from '../src/game/quirks';

const bosses = Object.entries(DEFS).filter(([, d]) => d.boss);
describe('what makes one of them different from another', () => {
  it('gives a new trick to one of them each, or two at the most', () => { for (const n of NAMES) { const who = bosses.filter(([, d]) => d.moves.some((m) => m.special === n)).map(([k]) => k); expect(who.length, n).toBeGreaterThan(0); if (n !== 'backstep') expect(who.length, `${n}: ${who}`).toBeLessThanOrEqual(2); } });
  it('has something in everybody that hardly anybody else does', () => { const n = new Map<string, number>(); for (const [, d] of bosses) for (const s of new Set(d.moves.map((m) => m.special).filter(Boolean))) n.set(s!, (n.get(s!) ?? 0) + 1); for (const [k, d] of bosses) if (k !== 'member') expect(d.moves.some((m) => m.special && n.get(m.special)! <= 2) || d.moves.some((m) => m.say), k).toBe(true); });
  it('does not lean on the same old four', () => { const has = (f: (m: (typeof DEFS)['proof']['moves'][number]) => boolean): number => bosses.filter(([, d]) => d.moves.some(f)).length; expect(has((m) => !!m.red && m.arc >= 180 && !m.special)).toBeLessThanOrEqual(17); expect(has((m) => m.special === 'volley')).toBeLessThanOrEqual(2); expect(has((m) => m.special === 'pools')).toBeLessThanOrEqual(0); expect(has((m) => m.special === 'leap')).toBeLessThanOrEqual(7); expect(has((m) => m.special === 'fan')).toBeLessThanOrEqual(5); });
  it('only follows one thing with another that is there', () => { for (const [k, d] of Object.entries(DEFS)) for (const m of d.moves) if (m.next) expect(d.moves.some((q) => q.name === m.next), `${k} ${m.name}`).toBe(true); for (const [k, h] of Object.entries(HABITS)) for (const n of h!.order ?? []) expect(DEFS[k as 'proof'].moves.some((m) => m.name === n && m.w > 0), `${k} ${n}`).toBe(true); });
  it('has an answer ready, if he is one of the ones who waits', () => { for (const [k, d] of bosses) if (d.moves.some((m) => m.special === 'stance')) expect(d.moves.some((m) => m.name === 'answer' && m.w === 0 && m.hit >= 0.5), k).toBe(true); });
  it('always leaves you somewhere to stand, and near enough to get to', () => {
    const near = (bad: (x: number, z: number) => boolean, r: number): boolean => { for (let i = 0; i < 64; i++) for (let d = 0; d <= r; d += 0.25) if (!bad(Math.sin(i / 10.2) * d, Math.cos(i / 10.2) * d)) return true; return false; };
    for (let i = 0; i < 40; i++) { const x = Math.sin(i) * (i % 11), z = Math.cos(i) * (i % 11); expect(near((a, b) => danger(0, [x, z, 2.4, 5], [], a, b), 9)).toBe(true); expect(near((a, b) => danger(0, [x, z, 0, 5.6], [], a, b), 6)).toBe(true); expect(near((a, b) => danger(1, [x, z, Math.sin(i), Math.cos(i)], [2.7, 0, 2], a, b), 1.7)).toBe(true); expect(near((a, b) => danger(2, [x, z, i, Math.PI / 4], [22], a, b), 8)).toBe(true); expect(near((a, b) => danger(3, [2.6, 0, 0, 4], [-4, -4, 1.75], a, b), 1)).toBe(true); }
  });
  it('gets everywhere, one stripe after the other', () => { for (let i = 0; i < 200; i++) { const x = (i * 7.3) % 23 - 11, z = (i * 3.1) % 19 - 9; expect([0, 1].filter((n) => danger(1, [0, 0, 0.6, 0.8], [2.7, n, 2], x, z))).toHaveLength(1); expect([0, 1, 2, 3].filter((n) => danger(1, [0, 0, 0.6, 0.8], [2.6, n, 4], x, z))).toHaveLength(1); } });
});
