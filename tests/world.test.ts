import { describe, expect, it } from 'vitest';
import { type Body, CLIMB, World } from '../src/world/collide';
import { PHONES, curls, FLICK, inFlip, leafAt, leaves, belts, DRUM, drumAt, drums, fogs, gates, ISLE, items, lamps, notes, pressAt, presses, PRESS, pictures, solids, wicks, spawns, START, TIDE, tideAt, TILE, TURN, VERSO } from '../src/world/level';
import { CORNERS, TRINKETS } from '../src/game/trinkets';
import { nineAt } from '../src/game/words';
import { ITEMS } from '../src/game/items';
import { WEAPON_ORDER } from '../src/game/moves';
import { PRIZES } from '../src/game/prizes';

const build = (...open: string[]): World => { const w = new World(); for (const s of solids) w.add({ ...s }); w.add({ x0: TILE.x0, x1: TILE.x0 + TILE.n * TILE.size, z0: TILE.z0, z1: TILE.z0 + TILE.n * TILE.size, y0: 14, y1: TILE.y }); for (const l of leaves) w.add({ x0: l.x0, x1: l.x1, y0: l.y - 0.4, y1: l.y, z0: l.z0, z1: l.z1, hop: true }); for (const b of [...gates.map((g) => g.box), ...fogs.map((f) => f.box)]) w.add({ ...b, off: open.includes(b.id!) }); return w; };
type P = [number, number] | [number, number, number];
/** Walks in straight lines from point to point (a third number checks how high up it's got); says where it got stuck. */
function walk(w: World, from: { x: number; y: number; z: number }, path: P[]): { b: Body; stuck: string | null } {
  const b: Body = { x: from.x, y: from.y, z: from.z, vy: 0, r: 0.36, h: 1.7, grounded: true };
  for (const [x, z, y] of path) { let t = 0; while (Math.hypot(x - b.x, z - b.z) > 0.4) { const l = Math.hypot(x - b.x, z - b.z); w.slide(b, ((x - b.x) / l) * 5 / 60, ((z - b.z) / l) * 5 / 60); w.fall(b, 1 / 60); if (++t > 60 * 30 || b.y < -7) return { b, stuck: `on the way to ${x},${z}: at ${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}` }; } if (y !== undefined && Math.abs(b.y - y) > 0.5) return { b, stuck: `at ${x},${z} but ${b.y.toFixed(1)} up, not ${y}` }; }
  return { b, stuck: null };
}
const lamp = (id: string) => lamps.find((l) => l.id === id)!;
const at = (id: string) => gates.find((g) => g.id === id)!;
const LOOP: P[] = [[0, 8], [0, 28], [8, 39], [33, 39], [61, 40], [61, 60], [60, 68.5], [29, 68.5], [25, 77], [20, 77], [20, 61], [16, 61], [16, 66], [8, 66], [1.6, 50]];
const near = (b: Body, p: { x: number; z: number }) => Math.hypot(b.x - p.x, b.z - p.z);

describe('the hub', () => {
  it('goes from where he lands all the way to the lever, with the gate shut', () => { const r = walk(build(), START, LOOP); expect(r.stuck).toBeNull(); expect(near(r.b, at('gate').lever!)).toBeLessThan(2); });
  it('the gate blocks the short way until it is raised, and then does not', () => { expect(walk(build(), lamp('court'), [[0, 45], [0, 52]]).stuck).not.toBeNull(); expect(walk(build('gate', 'fog'), lamp('court'), [[0, 45], [0, 52], [0, 96], [0, 119]]).stuck).toBeNull(); });
});
describe('the Bindery', () => {
  const up: P[] = [[-48.5, 34, 3], [-48.5, 54, 3], [-59, 54, 3], [-59, 30, 10], [-53.7, 30, 10], [-53.7, 53, 17], [-53.5, 90, 17], [-53.5, 100, 17], [-53.5, 115, 17]];
  it('is shut until the door is opened', () => expect(walk(build(), lamp('court'), [[-10, 39.5], [-25, 39.5]]).stuck).not.toBeNull());
  it('goes from the court under the presses, over the gutter and up to the boss', () => expect(walk(build('bind', 'fog2'), lamp('court'), [[-10, 39.5], [-25, 39.5, 3], [-25.5, 75, 3], [-36, 75, 3], [-38, 65.2, 3], [-53, 65.2, 3], [-58, 62], [-58, 56, 3], ...up.slice(2)]).stuck).toBeNull());
  it('has a short way back from the foot of the Spine', () => { const from = lamp('stacks'); expect(walk(build('bind', 'fog2'), from, [[-40, 32], [-48.5, 32]]).stuck).not.toBeNull(); expect(walk(build('bind', 'fog2', 'gate2'), from, [[-40, 32], ...up]).stuck).toBeNull(); });
  it('gives time to get under a press', () => { for (const p of presses) { let open = 0; for (let t = 0; t < PRESS.period; t += 0.01) if (pressAt(p, t).gap > 2) open += 0.01; expect(open).toBeGreaterThan(2); expect(Math.min(p.z1 - p.z0, p.x1 - p.x0) / 5.3).toBeLessThan(1); } });
});
describe('the Wash', () => {
  const o = ['plug', 'fog3'], on: P[] = [[55, -58, 0], [47, -60, 0], [30, -70, 0]];
  it('goes from the Spill, over the Shallows and the racks, to the boss', () => expect(walk(build(...o), { x: 33, y: 3, z: 20 }, [[33, 2, 3], [33, -18, 0], [33, -35], [46, -35], [53, -35, 2.6], [67, -35.2, 2.6], [79, -35.2, 2.6], [79.2, -49, 2.6], [77, -51.2, 2.6], [69, -51.2, 2.6], [68.5, -55, 2.6], [58, -55, 0], ...on]).stuck).toBeNull());
  it('has a sluice back', () => { const p: P[] = [[33, -6], [33, -18], [33, -34], [45, -42.4, 0], [55, -42.4, 0], [55, -51, 0]]; expect(walk(build(...o), lamp('outfall'), p).stuck).not.toBeNull(); expect(walk(build(...o, 'sluice'), lamp('outfall'), [...p, ...on]).stuck).toBeNull(); });
  it('leaves time to get from the stairs to an island, and the islands stay dry', () => { expect(TIDE.rise + (TIDE.period - TIDE.out)).toBeGreaterThan(14); expect(Math.hypot(38 - 33, -27 + 14) / 5.3).toBeLessThan(TIDE.rise - TIDE.bell + 3); for (let t = 0; t < TIDE.period; t += 0.1) expect(tideAt(t)).toBeLessThan(ISLE); });
});
describe('the Mill', () => {
  const o = ['milldoor', 'fog4'], end: P[] = [[123, 101, 15], [123, 105, 15]];
  it('goes from the Terrace over either belt, up the drum stair, to the boss', () => { for (const z of [64, 72]) expect(walk(build(...o), { x: 70, y: 9, z: 68 }, [[90, 68, 9], [103, 68, 9], [103, z], [123, z, 9], [123, 79], [123, 97, 15], ...end]).stuck).toBeNull(); });
  it('comes back down to the Yard', () => { const p: P[] = [[92, 74], [92, 98, 15], [112, 97.8, 15], ...end]; expect(walk(build(...o), lamp('yard'), p).stuck).not.toBeNull(); expect(walk(build(...o, 'millgate'), lamp('yard'), p).stuck).toBeNull(); });
  it('lets you walk against the belts', () => { for (const b of belts) expect(Math.hypot(b.vx, b.vz)).toBeLessThan(4); });
  it('leaves half the stair clear of drums, always', () => { for (let t = 0; t < 12; t += 0.05) for (let z = 78; z < 94; z++) { const hit = drums.filter((d) => { const q = drumAt(d, t); return q && Math.abs(q.z - z) < DRUM.r; }); expect(hit.length).toBeLessThan(2); } });
});
describe('the Gallery', () => {
  const o = ['gallery', 'fog5'];
  it('goes from the Terrace to the Cast Room, into the picture, over it, and out at the Far End', () => { expect(walk(build(...o), { x: 62.5, y: 9, z: 78 }, [[62.5, 85, 9], [60, 96], [50, 96, 9], [36, 97, 9]]).stuck).toBeNull(); expect(walk(build(...o), { x: 30, y: 0, z: -364 }, [[30, -390, 0], [30, -398], [33.2, -403], [33.2, -414, 0], [30.5, -416], [30.5, -429, 6], [30, -440, 6]]).stuck).toBeNull(); expect(walk(build(...o), { x: 67.2, y: 9, z: 116.5 }, [[63, 119], [63, 126, 9]]).stuck).toBeNull(); });
  it('has a gate back', () => { const p: P[] = [[63, 103], [63, 109, 9]]; expect(walk(build(...o), { x: 66, y: 9, z: 86 }, p).stuck).not.toBeNull(); expect(walk(build(...o, 'velvet'), { x: 66, y: 9, z: 86 }, p).stuck).toBeNull(); });
  it('puts you down clear of the next picture', () => { for (const p of pictures) for (const q of pictures) expect(Math.hypot(p.to[0] - q.at[0], p.to[1] - q.at[1], p.to[2] - q.at[2]), `${p.id} to ${q.id}`).toBeGreaterThan(1.2); });
});
describe('the Small Hours', () => {
  const o = ['night', 'fog6'], end: P[] = [[-25, -50], [-25, -60, 5]];
  it('goes down from the court, round, and up to the Desk', () => expect(walk(build(...o), { x: -11.5, y: 3, z: 28 }, [[-11.5, 0, 0], [-14, -6], [-48, -6, 0], [-61, -13, 0], [-61, -42, 0], [-47, -50, 0], [-32, -50, 5], ...end]).stuck).toBeNull());
  it('has a stair back', () => { const p: P[] = [[-20, -9], [-20, -41, 5], ...end]; expect(walk(build(...o), lamp('hours'), p).stuck).not.toBeNull(); expect(walk(build(...o, 'night2'), lamp('hours'), p).stuck).toBeNull(); });
  it('has light to be had near every smudge', () => { for (const q of spawns.filter((e) => e.k === 'smudge')) expect(Math.min(...wicks.map((w) => Math.hypot(w.x - q.x, w.z - q.z)))).toBeLessThan(10); });
});
describe('the Exchange', () => {
  const o = ['fog8'];
  it('goes along the wires, through the Trunk Room, to the last telephone', () => expect(walk(build(...o), { x: 0, y: 3, z: 905 }, [[0, 920], [0, 931], [0, 945], [0, 958], [0, 969.6], [1, 979], [0, 987], [0, 995], [0, 1006, 3]]).stuck).toBeNull());
  it('leaves time to get to whichever one is ringing', () => { for (const [x, z] of PHONES) for (const [u, v] of PHONES) expect((Math.hypot(x - u, z - v) - 2) / 5.8).toBeLessThan(6.5); });
});
describe('the Eighth Sheet', () => { it('goes up to where he is waiting', () => expect(walk(build('fog9'), { x: 0, y: 0, z: 1090 }, [[0, 1100], [0, 1112], [0, 1122, 3], [0, 1140, 3]]).stuck).toBeNull()); });
describe('everything', () => {
  it('has floor under it', () => { const w = build(); for (const q of [...spawns, ...items, ...notes, ...lamps]) expect(Math.abs(w.floor(q.x, q.z, q.y) - q.y), JSON.stringify(q)).toBeLessThan(0.06); });
  it('starts outside of walls', () => { const w = build(); for (const s of [...spawns, ...lamps.map((l) => ({ ...l, z: l.z - 2.1 }))]) { const b: Body = { x: s.x, y: s.y, z: s.z, vy: 0, r: 0.4, h: 1.7, grounded: true }; w.slide(b, 0.0001, 0); expect(Math.hypot(b.x - s.x, b.z - s.z), s.id).toBeLessThan(0.1); } });
  it('has a name of its own', () => { for (const l of [spawns, items, lamps, gates]) { const ids = l.map((q) => q.id); expect(new Set(ids).size).toBe(ids.length); } });
});
const flood = (w: World): Body[] => {
  const G = 0.5; const seen = new Map<string, Body>(); const key = (b: Body) => `${Math.round(b.x / G)},${Math.round(b.y)},${Math.round(b.z / G)}`;
  const q: Body[] = [{ x: START.x, y: START.y, z: START.z, vy: 0, r: 0.36, h: 1.7, grounded: true }]; seen.set(key(q[0]), q[0]);
  while (q.length) { const b = q.pop()!; for (const p of pictures) if (Math.hypot(p.at[0] - b.x, p.at[2] - b.z) < 1 && Math.abs(p.at[1] - b.y) < 1) { const n = { ...b, x: p.to[0], y: p.to[1], z: p.to[2] }, k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } } for (const [dx, dz] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const n = { ...b }; for (let i = 0; i < 6; i++) { w.slide(n, dx / 6, dz / 6); w.fall(n, 1 / 60); } for (let i = 0; i < 90 && !n.grounded && n.y > -7; i++) w.fall(n, 1 / 60); if (n.y < -7) continue; const k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } } }
  return [...seen.values()];
};
/** The same, but he can run, jump, and dash once in the air. Only tries it where walking won't do. */
const leaps = (w: World, twice = false): Body[] => {
  const G = 0.5, seen = new Map<string, Body>(), key = (b: Body) => `${Math.round(b.x / G)},${Math.round(b.y)},${Math.round(b.z / G)}`, tried = new Set<string>(); const q: Body[] = [{ x: START.x, y: START.y, z: START.z, vy: 0, r: 0.36, h: 1.7, grounded: true }]; seen.set(key(q[0]), q[0]);
  const add = (n: Body) => { if (n.y < -7 || !n.grounded) return; n.lim = undefined; const k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } };
  while (q.length) {
    const b = q.pop()!; for (const p of pictures) if (Math.hypot(p.at[0] - b.x, p.at[2] - b.z) < 1 && Math.abs(p.at[1] - b.y) < 1) add({ ...b, x: p.to[0], y: p.to[1], z: p.to[2] });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { ...b }; for (let i = 0; i < 6; i++) { w.slide(n, (dx * G) / 6, (dz * G) / 6); w.fall(n, 1 / 60); } const plain = n.grounded && Math.hypot(n.x - b.x, n.z - b.z) > 0.4; for (let i = 0; i < 90 && !n.grounded && n.y > -7; i++) w.fall(n, 1 / 60); add(n);
      if (plain && !curls.some((c) => Math.hypot(c.x - b.x, c.z - b.z) < c.r && Math.abs(c.y - b.y) < 0.4)) continue; const tk = `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.z)},${dx},${dz}`; if (tried.has(tk)) continue; tried.add(tk);
      const up = curls.find((c) => Math.hypot(c.x - b.x, c.z - b.z) < c.r && Math.abs(c.y - b.y) < 0.4)?.v;
      for (const dashAt of [99, 12, 26]) for (const a of [0, 0.5, -0.5]) { const j = { ...b, vy: up ?? 7.6, grounded: false, lim: b.y + CLIMB }, c = Math.cos(a), s = Math.sin(a), ux = dx * c - dz * s, uz = dx * s + dz * c; for (let i = 0; i < 190 && !j.grounded && j.y > -7; i++) { if (twice && i === 32) j.vy = 7.6; const d = i >= dashAt && i < dashAt + 16; if (d) j.vy = Math.max(0, i < dashAt + 12 ? 0.2 : j.vy); const v = (d ? 14.2 : 8.4) / 60; w.slide(j, ux * v, uz * v); w.fall(j, 1 / 60); } add(j); }
    }
  }
  return [...seen.values()];
};
describe('what there is to find', () => {
  it('is shut away until each boss is dealt with, and no sooner', () => {
    const got = (...o: string[]) => { const c = flood(build(...o)); return (['stacks', 'outfall', 'yard', 'hall', 'hours', 'nave'] as const).filter((id) => { const l = lamp(id); return c.some((b) => Math.hypot(b.x - l.x, b.z - l.z) < 1.3 && Math.abs(b.y - l.y) < 1); }); };
    expect(got()).toEqual([]); expect(got('bind')).toEqual(['stacks']); expect(got('bind', 'plug')).toEqual(['stacks', 'outfall']); expect(got('bind', 'plug', 'milldoor')).toEqual(['stacks', 'outfall', 'yard']); expect(got('gallery')).toEqual(['hall']); expect(got('night')).toEqual(['hours']);
  }, 60000);
  it('cannot be jumped to early, either', () => {
    const got = (...o: string[]) => { const c = leaps(build(...o)); return (['stacks', 'outfall', 'yard', 'hall', 'hours', 'nave'] as const).filter((id) => { const l = lamp(id); return c.some((b) => Math.hypot(b.x - l.x, b.z - l.z) < 1.3 && Math.abs(b.y - l.y) < 1); }); };
    expect(got()).toEqual([]); expect(got('bind')).toEqual(['stacks']); expect(got('bind', 'plug')).toEqual(['stacks', 'outfall']); expect(got('gallery')).toEqual(['hall']); expect(got('night')).toEqual(['hours']);
  }, 120000);
  it('cannot be jumped to early with the second jump, either', () => {
    const got = (...o: string[]) => { const c = leaps(build(...o), true); return (['yard', 'hall', 'hours', 'nave'] as const).filter((id) => { const l = lamp(id); return c.some((b) => Math.hypot(b.x - l.x, b.z - l.z) < 1.3 && Math.abs(b.y - l.y) < 1); }); };
    expect(got('bind', 'plug', 'fog2', 'fog3')).toEqual([]);
    const c = leaps(build(...gates.map((g) => g.box.id!)), true); for (const f of fogs) if (f.k !== 'proof') expect(c.some((b) => Math.hypot(b.x - f.to[0], b.z - f.to[2]) < 2 && Math.abs(b.y - f.to[1]) < 1.5), f.k).toBe(false);
  }, 180000);
  it('has a way through the Flipbook, without a second jump', () => {
    const c = leaps(build()), here = [...spawns, ...items, ...notes, ...lamps].filter((q) => inFlip(q) && !('k' in q && q.k === 'tween')); expect(here.length).toBeGreaterThan(20);
    expect(here.filter((q) => !c.some((b) => Math.hypot(b.x - q.x, b.z - q.z) < 1.3 && Math.abs(b.y - q.y) < 1)).map((q) => JSON.stringify(q))).toEqual([]);
  }, 120000);
  it('has time to get from page to page', () => { for (let t = 0; t < FLICK.period; t += 0.01) expect(leafAt(0, t).on || leafAt(1, t).on).toBe(true); let both = 0; for (let t = 0; t < FLICK.period; t += 0.01) if (leafAt(0, t).on && leafAt(1, t).on) both += 0.01; expect(both).toBeGreaterThan(0.7); });
  it('has no way round a boss, over the top', () => { const c = leaps(build(...gates.map((g) => g.box.id!))); for (const f of fogs) if (f.k !== 'proof') expect(c.some((b) => Math.hypot(b.x - f.to[0], b.z - f.to[2]) < 2 && Math.abs(b.y - f.to[1]) < 1.5), f.k).toBe(false); }, 60000);
  it('can all be walked to, with everything open', () => {
    const cells = flood(build(...gates.map((g) => g.box.id!), ...fogs.map((f) => f.box.id!))); const nine = [0, 1, 2, 3].map((colours) => nineAt({ colours, first: false, doubt: false, corners: 0, met9: 0 })).concat([nineAt({ colours: 3, first: true, doubt: false, corners: 4, met9: 0 })]).map(([x, y, z]) => ({ id: 'nine', x, y, z }));
    const lost = [...wicks, ...pictures.map((p) => ({ id: p.id, x: p.at[0], y: p.at[1], z: p.at[2] })), { id: 'stand', x: 58, y: 9, z: 86.2 }, ...items, ...lamps, ...notes, ...nine, ...gates.flatMap((g) => (g.lever ? [{ id: g.id, ...g.lever }] : [])), ...spawns.filter((q) => q.k !== 'quill' && q.k !== 'doubt'), { id: 'dog', x: -10.4, y: 3, z: 34.6 }, { id: 'page', x: TURN.at[0], y: TURN.at[1], z: TURN.at[2] }].filter((q) => !inFlip(q) && !cells.some((c) => Math.hypot(c.x - q.x, c.z - q.z) < 1.3 && Math.abs(c.y - q.y) < 1));
    expect(lost.map((q) => JSON.stringify(q))).toEqual([]);
  }, 60000);
  it('is all there: every trinket is somewhere, and there are enough corners', () => { const found = items.filter((i) => i.kind === 'trinket').map((i) => i.tr!); expect(new Set(found).size).toBe(found.length); for (const [id, t] of Object.entries(TRINKETS)) expect(found.includes(id) !== !!t.price, id).toBe(true); expect(items.filter((i) => i.kind === 'corner').length + 1).toBe(CORNERS); });
  it('has every weapon somewhere, and nothing in the bag that is not a thing', () => { for (const w of WEAPON_ORDER) expect(w === 'edge' || items.some((i) => i.w === w) || Object.values(PRIZES).some((p) => p.weapon === w), w).toBe(true); for (const i of items) if (i.kind === 'bag') expect(ITEMS[i.b!], i.id).toBeTruthy(); });
  it('has edges, on the other side', () => { const w = build(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; const b: Body = { x: TURN.to[0], y: 9, z: TURN.to[2], vy: 0, r: 0.36, h: 1.7, grounded: true }; for (let t = 0; t < 900; t++) { w.slide(b, Math.cos(a) * 0.08, Math.sin(a) * 0.08); w.fall(b, 1 / 60); } expect(Math.hypot(b.x - VERSO.x, b.z - VERSO.z)).toBeLessThan(VERSO.r + 4); expect(b.y).toBeCloseTo(9, 1); } });
});
