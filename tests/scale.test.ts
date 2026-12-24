import { describe, expect, it } from 'vitest';
import { DEFS, RULES, WEAPONS } from '../src/game/moves';
import { roomAt, ROOMS, roomsIn, zoneAt } from '../src/game/rooms';
import { adds, BITE, caught, KEEPERS, PER, PLACE, press, purse, STAGE, wells, worth } from '../src/game/scale';
import { spawns, zones } from '../src/world/level';

describe('how hard it is', () => {
  it('knows how far in everywhere is, and everybody big', () => { for (const z of zones) if (!['margin', 'verso'].includes(z.id)) expect(PLACE[z.id], z.id).toBeGreaterThanOrEqual(0); for (const [k, d] of Object.entries(DEFS)) if (d.boss) expect(STAGE[k as 'proof'], k).toBeGreaterThanOrEqual(0); });
  it('gives you less for each one you put in the same place, and never nothing', () => { for (let i = 1; i < 60; i++) { expect(worth(i + 1)).toBeGreaterThan(worth(i)); expect(worth(i + 1) - worth(i)).toBeLessThanOrEqual(worth(i) - worth(i - 1) + 1e-9); } expect(wells(31)).toBeLessThanOrEqual(10); });
  it('does not let a cut do for anybody who matters, however sharp it is', () => { for (const s of spawns) { const d = DEFS[s.k], n = PLACE[zoneAt(s.x, s.z)]; if (d.boss || d.hp < 40 || n === undefined) continue; const pt = Math.min(48, 6 + n * 3), k = (1 + adds('edge', 1 + pt * 0.4)) * (1 + Math.round(n * 1.2) * PER.shard) * (1 + Math.min(6, Math.floor(n / 3)) * PER.temper); expect((d.hp * press(n)) / (WEAPONS.edge.moves.light1.dmg * k), `${s.k} ${s.id}`).toBeGreaterThan(1.25); } });
  it('never quite kills you from full, where you would be', () => { for (const [z, n] of Object.entries(PLACE)) { const hp = RULES.hp + adds('line', 1 + Math.round((6 + n * 2) * 0.27)); for (const s of spawns) { if (DEFS[s.k].boss || zoneAt(s.x, s.z) !== z) continue; for (const m of DEFS[s.k].moves) expect(m.dmg * (1 + (press(n) - 1) * BITE) * (s.elite ? 1.2 : 1), `${s.k} ${m.name} ${z}`).toBeLessThan(hp); } } });
  it('catches up with you, most of the way, and pays for how far in it is', () => { expect(caught(3, 1)).toBe(3); expect(caught(3, 13)).toBeGreaterThan(3); expect(caught(3, 13)).toBeLessThan(13); expect(purse(10)).toBeLessThan(press(10)); });
});
describe('emptying a room', () => {
  it('has somebody to put down in nearly every place, and nobody counted twice', () => { const all = [...ROOMS.values()].flat().map((s) => s.id); expect(new Set(all).size).toBe(all.length); expect(ROOMS.size).toBeGreaterThan(60); for (const z of Object.keys(PLACE)) if (!['eight', 'picture', 'flip', 'hall'].includes(z)) expect(roomsIn(z).length, z).toBeGreaterThan(0); });
  it('gives everybody an id of their own', () => { expect(new Set(spawns.map((s) => s.id)).size).toBe(spawns.length); });
  it('puts one who has been inked in a good many of them', () => { const e = spawns.filter((s) => s.elite); expect(e.length).toBeGreaterThan(35); for (const s of e) expect(ROOMS.get(roomAt(s.x, s.z))!.length, s.id).toBeGreaterThanOrEqual(6); });
});
describe('having another go', () => {
  it('has something new to do each time he gets up', () => { for (const [k, d] of Object.entries(DEFS)) { if (!d.boss || k === 'member') continue; if (k !== 'paste' && k !== 'cut') expect(d.moves.some((m) => m.only2), k).toBe(true); expect(d.two, k).toBeGreaterThan(0); } });
  it('gives the ones with the colours a second life, and the last of them a third', () => { for (const k of KEEPERS) expect(DEFS[k].lives, k).toHaveLength(1); const f = DEFS.first; expect(f.lives).toHaveLength(2); expect(f.moves.filter((m) => m.only3 && m.w > 0).length).toBeGreaterThanOrEqual(4); expect(f.turn3 && f.music3).toBeTruthy(); });
});
