// The Wash, under the Spill: a quarter painted while it was wet, and never let dry. The tide comes in every half minute.
// Outfall -> the Shallows (get to an island before the bell) -> the Drying Racks -> the landing (whose sluice opens back
// onto the Shallows) -> the Basin.
import { areas, DEEP, fogs, gates, ground, inZone, items, lamps, notes, s, shut, spawns, stairsX, stairsZ } from '../kit';

inZone({ id: 'wash', x0: 12, x1: 92, z0: -88, z1: 10 });
const T = 11;
ground(31, 35, 3, 4, 10); s('wash1', 22, 31, DEEP, T, 4, 10); s('wash1', 35, 44, DEEP, T, 4, 10);
ground(24, 42, 3, -8, 4); s('wash1', 22, 24, DEEP, T, -12, 4); s('wash2', 42, 44, DEEP, T, -12, 4); s('wash1', 12, 30, DEEP, T, -14, -8); s('wash1', 36, 62, DEEP, T, -14, -8); stairsZ(30, 36, -14, -8, 0, 3, 9, 'pale');
// the Shallows
s('sand', 14, 60, DEEP, 0, -44, -14); s('wash2', 12, 14, DEEP, T, -46, -14); s('wash3', 60, 62, DEEP, T, -44, -37); s('wash3', 60, 62, DEEP, T, -33, -14); s('wash3', 60, 62, 7, T, -37, -33);
s('wash2', 12, 53, DEEP, T, -54, -44); s('wash2', 57, 64.6, DEEP, T, -52, -44); s('wash2', 53, 57, 5, T, -52, -44); s('sand', 53, 57, DEEP, 0, -52, -44);
export const ISLE = 2.6;
s('pale', 18, 25, DEEP, ISLE, -27, -21); stairsX(-25.5, -22.5, 28, 25, 0, ISLE, 8, 'pale'); s('pale', 38, 46, DEEP, ISLE, -30, -24); stairsX(-28.5, -25.5, 35, 38, 0, ISLE, 8, 'pale'); s('pale', 22, 31, DEEP, ISLE, -42, -36); stairsZ(25, 28, -33, -36, 0, ISLE, 8, 'pale'); s('pale', 50, 60, DEEP, ISLE, -40, -30); stairsX(-37, -33, 47, 50, 0, ISLE, 8, 'pale');
// the Drying Racks
s('wood', 60, 64, 2.1, ISLE, -37, -33); s('wood', 64, 70, 2.1, ISLE, -38, -32); s('wood', 70, 76, 2.1, ISLE, -36, -34.4); s('wood', 76, 83, 2.1, ISLE, -39, -31); s('wood', 78.4, 80, 2.1, ISLE, -46, -39); s('wood', 75, 83, 2.1, ISLE, -53, -46); s('wood', 71, 75, 2.1, ISLE, -52, -50.4); s('wood', 66, 71, DEEP, ISLE, -58, -50); stairsX(-57, -53, 60, 66, 0, ISLE, 8, 'pale');
// the landing, and the Basin
s('sand', 52, 66, DEEP, 0, -66, -52); s('wash1', 52, 66, DEEP, T, -68, -66); s('wash1', 66, 67, DEEP, ISLE + 1, -68, -58); s('wash1', 50, 52, DEEP, T, -54, -52); s('wash1', 50, 52, DEEP, T, -56, -54); s('wash1', 50, 52, DEEP, T, -88, -62); s('wash1', 50, 52, 6, T, -62, -58); s('wash1', 50, 52, DEEP, T, -58, -56); s('sand', 50, 52, DEEP, 0, -62, -58);
s('sand', 18, 50, DEEP, 0, -86, -54); s('wash2', 16, 18, DEEP, T, -88, -54); s('wash3', 16, 52, DEEP, T, -88, -86);
for (const [x0, x1, y, h, z0, z1] of [[15, 17.4, 0, 1.4, -43, -40], [39, 41, ISLE, 0.9, -29.6, -28.2], [80, 82.4, ISLE, 1.1, -52, -50], [62.6, 65, 0, 1.2, -65, -62.6]]) s('book', x0, x1, y, y + h, z0, z1);

/** The tide. Low, then a bell, then up over your head, then away. */
export const TIDE = { x0: 14, x1: 60, z0: -46, z1: -8, low: 0.12, high: 2.15, period: 38, bell: 15, rise: 18, full: 21.5, ebb: 31, out: 35 };
export function tideAt(time: number): number { const t = time % TIDE.period, k = t < TIDE.rise ? 0 : t < TIDE.full ? (t - TIDE.rise) / (TIDE.full - TIDE.rise) : t < TIDE.ebb ? 1 : t < TIDE.out ? 1 - (t - TIDE.ebb) / (TIDE.out - TIDE.ebb) : 0; return TIDE.low + (TIDE.high - TIDE.low) * k * k * (3 - 2 * k); }

gates.push(
  { id: 'plug', look: 'plug', box: shut('plug', 31, 35, 3, 7.6, 10.8, 11.2), after: ['proof'], label: 'Pull the plug', said: 'IT ALL RUNS OUT', shut: { x: 33, y: 3, z: 12.6, text: 'A plug, painted shut. Around the edge, in red: LEAVE THIS IN.' } },
  { id: 'sluice', look: 'plug', box: shut('sluice', 53, 57, 0, 5, -48.2, -47.8), lever: { x: 56, y: 0, z: -50.6 }, label: 'Open the sluice', said: 'THE TIDE GOES OUT, AND STAYS OUT', shut: { x: 55, y: 0, z: -46.4, text: 'Does not open from this side.' } });
fogs.push({ k: 'bleed', box: shut('fog3', 50.7, 51.3, 0, 6, -62, -58), at: [53, 0, -60], to: [47.5, 0, -60], yaw: -Math.PI / 2 });
lamps.push({ id: 'outfall', name: 'THE OUTFALL', x: 38.5, y: 3, z: -1 });
spawns.push(
  { k: 'runner', x: 30, y: 0, z: -22, yaw: 0, id: 'd1' }, { k: 'runner', x: 44, y: 0, z: -19, yaw: -40, id: 'd2' }, { k: 'bloom', x: 44, y: 2.6, z: -28, yaw: 0, id: 'd3' }, { k: 'blot', x: 20, y: 0, z: -32, yaw: 40, id: 'd4' }, { k: 'blot', x: 17, y: 0, z: -35, yaw: 40, id: 'd5' }, { k: 'runner', x: 27, y: 2.6, z: -39, yaw: 0, id: 'd6' }, { k: 'stitch', x: 54, y: 2.6, z: -35, yaw: -90, id: 'd7' }, { k: 'blot', x: 36, y: 0, z: -40, yaw: 0, id: 'd8' },
  { k: 'quill', x: 81.5, y: 2.6, z: -33, yaw: -90, id: 'd9' }, { k: 'runner', x: 78, y: 2.6, z: -36, yaw: -90, id: 'd10' }, { k: 'bloom', x: 81.5, y: 2.6, z: -48, yaw: 0, id: 'd11' }, { k: 'hatcher', x: 77, y: 2.6, z: -50, yaw: 30, id: 'd12' }, { k: 'folio', x: 69.5, y: 2.6, z: -56.8, yaw: 0, id: 'f4' },
  { k: 'bleed', x: 30, y: 0, z: -70, yaw: 90, id: 'bleed' });
items.push(
  { id: 'jb1', kind: 'bag', b: 'fluid', n: 2, x: 41, y: 3, z: -7 }, { id: 'jb2', kind: 'bag', b: 'filing', n: 2, x: 59, y: 0, z: -15 }, { id: 'jb3', kind: 'bag', b: 'jar', n: 1, x: 65, y: 2.6, z: -37.2 }, { id: 'jb4', kind: 'bag', b: 'varnish', n: 2, x: 75.6, y: 2.6, z: -52.4 }, { id: 'jb5', kind: 'bag', b: 'filing', n: 2, x: 65.2, y: 0, z: -61 },
  { id: 't5', kind: 'trinket', tr: 'carbon', x: 58.8, y: 2.6, z: -31 }, { id: 't6', kind: 'trinket', tr: 'board', x: 65, y: 0, z: -53.2 }, { id: 'n3', kind: 'corner', x: 15.2, y: 0, z: -38.8 },
  { id: 'k1', kind: 'shard', x: 19.4, y: 2.6, z: -22 }, { id: 'k2', kind: 'flask', x: 23.4, y: 2.6, z: -41 }, { id: 'k3', kind: 'ink', x: 45, y: 2.6, z: -24.8, n: 800 }, { id: 'k4', kind: 'cells', x: 82, y: 2.6, z: -38 }, { id: 'k5', kind: 'shard', x: 76, y: 2.6, z: -46.9 }, { id: 'k6', kind: 'ink', x: 16, y: 0, z: -16, n: 600 });
notes.push(
  { x: 33, y: 3, z: 6, text: 'I put too much water on it. That is all that happened here. It was only ever too much water.' },
  { x: 32, y: 3, z: -6.4, text: 'When the bell goes, be standing on something.' },
  { x: 42, y: 2.6, z: -25.2, text: 'The flowers were an accident, and they were the best thing in the picture, and I could not do them again. They spit.' },
  { x: 66.4, y: 2.6, z: -36.6, text: 'Hung up to dry. I came back in the morning and they had walked off.' },
  { x: 54, y: 0, z: -63.8, text: 'I drew the lines first and she went straight over them. Every time. She was laughing. I put her where the lines did not go.' });
areas.push({ name: 'The Outfall', x0: 24, x1: 42, z0: -8, z1: 9 }, { name: 'The Shallows', x0: 14, x1: 60, z0: -44, z1: -15 }, { name: 'The Drying Racks', x0: 63, x1: 84, z0: -58, z1: -30 }, { name: 'The Basin', x0: 18, x1: 50, z0: -86, z1: -54 });
