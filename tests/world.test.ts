import { describe, expect, it } from 'vitest';
import { type Body } from '../src/world/collide';
import { PHONES, FLICK, leafAt, belts, DRUM, drumAt, drums, gates, ISLE, items, lamps, notes, pressAt, presses, PRESS, pictures, wicks, spawns, START, TIDE, tideAt, TURN, VERSO } from '../src/world/level';
import { CORNERS, TRINKETS } from '../src/game/trinkets';
import { ITEMS } from '../src/game/items';
import { FAR } from '../src/game/far';
import { WEAPON_ORDER } from '../src/game/moves';
import { PRIZES } from '../src/game/prizes';
import { at, build, lamp, LOOP, near, type P, walk } from './ways';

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
  it('goes along the wires, through the Trunk Room, to the last telephone', () => expect(walk(build(...o), { x: 0, y: 3, z: 905 }, [[0, 932], [0, 943], [0, 957], [0, 1018], [0, 1029.6], [1, 1039], [0, 1047], [0, 1055], [0, 1066, 3]]).stuck).toBeNull());
  it('leaves time to get to whichever one is ringing', () => { for (const [x, z] of PHONES) for (const [u, v] of PHONES) expect((Math.hypot(x - u, z - v) - 2) / 5.8).toBeLessThan(6.5); });
});
describe('the Eighth Sheet', () => { it('goes up to where he is waiting', () => expect(walk(build('fog9'), { x: 0, y: 0, z: 1150 }, [[0, 1172], [0, 1184], [0, 1194, 3], [0, 1212, 3]]).stuck).toBeNull()); });
describe('everything', () => {
  it('has floor under it', () => { const w = build(); for (const q of [...spawns.filter((s) => s.k !== 'monday' && s.k !== 'blimp'), ...items, ...notes, ...lamps]) expect(Math.abs(w.floor(q.x, q.z, q.y) - q.y), JSON.stringify(q)).toBeLessThan(0.06); });
  it('starts outside of walls', () => { const w = build(); for (const s of [...spawns.filter((q) => q.k !== 'monday' && q.k !== 'blimp'), ...lamps.map((l) => ({ ...l, z: l.z - 2.1 }))]) { const b: Body = { x: s.x, y: s.y, z: s.z, vy: 0, r: 0.4, h: 1.7, grounded: true }; w.slide(b, 0.0001, 0); expect(Math.hypot(b.x - s.x, b.z - s.z), s.id).toBeLessThan(0.1); } });
  it('has a name of its own', () => { for (const l of [spawns, items, lamps, gates]) { const ids = l.map((q) => q.id); expect(new Set(ids).size).toBe(ids.length); } });
});
describe('what there is to find', () => {
  it('has time to get from page to page', () => { for (let t = 0; t < FLICK.period; t += 0.01) expect(leafAt(0, t).on || leafAt(1, t).on).toBe(true); let both = 0; for (let t = 0; t < FLICK.period; t += 0.01) if (leafAt(0, t).on && leafAt(1, t).on) both += 0.01; expect(both).toBeGreaterThan(0.7); });
  it('is all there: every trinket is somewhere, and there are enough corners', () => { const found = items.filter((i) => i.kind === 'trinket').map((i) => i.tr!); expect(new Set(found).size).toBe(found.length); for (const [id, t] of Object.entries(TRINKETS)) expect([found.includes(id), !!t.price, FAR.some((f) => f.id === id && f.page === t.far)].filter(Boolean).length, id).toBe(1); expect(items.filter((i) => i.kind === 'corner').length + 1).toBe(CORNERS); });
  it('has every weapon somewhere, and nothing in the bag that is not a thing', () => { for (const w of WEAPON_ORDER) expect(w === 'edge' || items.some((i) => i.w === w) || Object.values(PRIZES).some((p) => p.weapon === w) || FAR.some((f) => f.id === w), w).toBe(true); for (const i of items) if (i.kind === 'bag') expect(ITEMS[i.b!], i.id).toBeTruthy(); });
  it('has edges, on the other side', () => { const w = build(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; const b: Body = { x: TURN.to[0], y: 9, z: TURN.to[2], vy: 0, r: 0.36, h: 1.7, grounded: true }; for (let t = 0; t < 900; t++) { w.slide(b, Math.cos(a) * 0.08, Math.sin(a) * 0.08); w.fall(b, 1 / 60); } expect(Math.hypot(b.x - VERSO.x, b.z - VERSO.z)).toBeLessThan(VERSO.r + 4); expect(b.y).toBeCloseTo(9, 1); } });
});
