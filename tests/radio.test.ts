import { describe, expect, it } from 'vitest';
import { AIR } from '../src/game/onair';
import { DEFS } from '../src/game/moves';
import { DIAL, HEAT, inRadio, items, lamps, notes, spawns, stationAt, stations, STUDIO, valveAt, valves } from '../src/world/level';
import { build, walk } from './ways';

describe('the Wireless', () => {
  it('can be walked, from round the back to Studio B', () => { expect(walk(build('fog28'), { x: 0, y: 3, z: 4703 }, [[0, 4716, 3], [0, 4752, 3], [0, 4757, 3], [4, 4766, 3], [4, 4779, 3], [0, 4783.4, 3], [0, 4786, 3], [0, 4799.4, 6], [0, 4802, 6], [0, STUDIO.z - 6, 6]]).stuck).toBeNull(); });
  it('hums before a station comes in, and has a gap between them', () => { stations.forEach((q, i) => { let w = 0, best = 0, clear = 0; for (let t = 0; t < 60; t += 1 / 60) { const s = stationAt(i, t); if (s.live) { if (t > 20 && w > 0) expect(w).toBeGreaterThan(0.5); clear = 0; } else { w = s.warn ? w + 1 / 60 : 0; clear += 1 / 60; best = Math.max(best, clear); } } expect(best).toBeGreaterThan(3); if (i) expect(q.z - stations[i - 1].z).toBeGreaterThan(DIAL.half * 2 + 2); }); });
  it('glows before it burns you', () => { valves.forEach((_, i) => { let w = 0, cold = 0; for (let t = 0; t < HEAT.every * 3; t += 1 / 60) { const s = valveAt(i, t); if (s.live) { if (t > HEAT.every) expect(w).toBeGreaterThan(0.8); } else w = s.warn > 0 ? w + 1 / 60 : 0; if (!s.live && !s.warn) cold += 1 / 60; } expect(cold / 3).toBeGreaterThan(2); }); });
  it('has somebody who has to say it first', () => { const m = DEFS.voice.moves; for (const q of m) if (q.w > 0) expect(q.say, q.name).toBeTruthy(); for (const q of m) if (q.w > 0) expect(q.hit - q.wind * AIR.from2, q.name).toBeGreaterThan(0.5); });
  it('leaves whoever is waiting for you alone', () => { for (const q of spawns) if (inRadio(q)) { for (const v of valves) expect(Math.hypot(q.x - v.x, q.z - v.z), JSON.stringify(q)).toBeGreaterThan(HEAT.r + 0.3); for (const s of stations) expect(Math.abs(q.z - s.z), JSON.stringify(q)).toBeGreaterThan(DIAL.half + 0.2); } });
  it('leaves nothing under the hot ones', () => { for (const q of [...items, ...notes, ...lamps, ...spawns]) if (inRadio(q)) for (const v of valves) expect(Math.abs(q.x - v.x) < 1.5 && Math.abs(q.z - v.z) < 1.5, JSON.stringify(q)).toBe(false); });
});
