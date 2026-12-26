import { Group } from 'three';
import { describe, expect, it } from 'vitest';
import { DEFS, type Move } from '../src/game/moves';
import { NAMES, Quirks } from '../src/game/quirks';
import type { Enemy } from '../src/game/enemy';
import type { Game } from '../src/game/game';
import type { Kind } from '../src/world/kit';

/** Everything that isn't the point: takes anything, does nothing. */
const hush = (): unknown => new Proxy(() => 0, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hush()), apply: () => 0 });
function room(kind: Kind) {
  const later: { t: number; f: () => void }[] = [], b = { x: 0, y: 0, z: 0, vy: 0, r: 0.4, h: 1.8, grounded: true };
  const g = { scene: new Group(), world: { floor: () => 0, room: () => true, ray: () => 1, slide: () => false }, blocked: () => false, player: { b, dead: false, state: 'free', take: () => 'hit', push: () => 0 }, after: (t: number, f: () => void) => later.push({ t, f }), fx: hush(), audio: hush(), hud: hush(), input: hush(), hint: () => 0, stop: () => 0, pool2: () => 0, redLine: () => 0, enemies: [], playing: true, hardDmg: 1, moveYaw: 0, moveLen: 0, time: 0, wears: () => false } as unknown as Game;
  const e = { s: { k: kind, x: 0, y: 0, z: 0 }, d: DEFS[kind], b: { x: 0, y: 0, z: 6, r: 1, h: 3 }, yaw: Math.PI, t: 0, phase: 2, alive: true, state: 'attack', move: null, maxPost: 100, maxHp: 1000, dist: () => 6, head: (v?: unknown) => v ?? b, edge: () => b, addPosture: () => 0, now: () => 0, slipped: () => 0, hurt: () => 0 } as unknown as Enemy & { state: string; t: number; move: Move | null };
  const q = new Quirks(g), run = (s: number, each?: () => void): void => { for (let i = 0; i < s * 60; i++) { for (let j = later.length - 1; j >= 0; j--) if ((later[j].t -= 1 / 60) <= 0) later.splice(j, 1)[0].f(); q.update(1 / 60); each?.(); } }; return { g, e, q, run };
}
const lots = (Object.keys(DEFS) as Kind[]).flatMap((k) => DEFS[k].moves.filter((m) => (NAMES as readonly string[]).includes(m.special ?? '')).map((m) => [`${k}: ${m.name}`, k, m] as const));
describe('getting on with it', () => {
  it.each(lots)('%s is over when it\'s over', (_n, k, m) => {
    const { e, q, run } = room(k); e.move = m; e.t = m.hit; q.strike(e, m); /* sees it through, and then goes back to walking about */ run(m.end - m.hit, () => { e.t += 1 / 60; }); e.state = 'chase'; run(9.5); expect(q.busy(e)).toBe(false);
  });
  it('puts the tail away as soon as he has finished with it, or been stopped', () => { const m = DEFS.dragon.moves.find((q) => q.special === 'tail')!; for (const cut of [m.end, m.hit + 0.5]) { const { e, q, run } = room('dragon'); e.move = m; e.t = m.hit; q.strike(e, m); expect(q.busy(e)).toBe(true); run(cut - m.hit, () => { e.t += 1 / 60; }); e.state = 'chase'; run(0.1); expect(q.busy(e)).toBe(false); } });
  it('can be told to forget about it', () => { const m = DEFS.dragon.moves.find((q) => q.special === 'tail')!, { e, q, run } = room('dragon'); e.move = m; e.t = m.hit; q.strike(e, m); q.rest(e, 99); q.forget(e); run(0.1); expect(q.busy(e)).toBe(false); });
});
