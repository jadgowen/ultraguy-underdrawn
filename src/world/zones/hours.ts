// The Small Hours, down behind the court: the part of the city he only ever went to at three in the morning. No light in it
// but what you bring. Night Stair -> the Street -> the Moth Yard -> the Blotter -> up onto the Sill (whose stair goes back
// down to where you started) -> the Desk.
import { areas, DEEP, fogs, gates, ground, inZone, items, lamps, notes, s, shut, spawns, stairsX, stairsZ, wicks } from '../kit';
inZone({ id: 'hours', x0: -76, x1: -9, z0: -90, z1: 23 });
const T = 14; const w = (x0: number, x1: number, z0: number, z1: number, y0 = DEEP, o = {}) => s('dark', x0, x1, y0, T, z0, z1, o);
ground(-13, -10, 3, 10, 24); stairsZ(-13, -10, 10, 2, 3, 0, 9); for (const [a, b] of [[-15, -13], [-10, -9]]) s('dark', a, b, DEEP, 20, 4, 23); w(-15, -13, 2, 4); w(-10, -9, -14, 4);
ground(-26, -10, 0, -12, 2); w(-28, -13, 2, 4); w(-28, -26, -12, -10); w(-28, -26, -2, 4); w(-28, -26, -10, -2, 6); w(-28, -22, -14, -12); w(-18, -9, -14, -12); w(-22, -18, -14, -12, 6); ground(-22, -18, 0, -14, -12);
// the street, and a doorway in it
ground(-50, -26, 0, -10, -2); w(-50, -42, -2, 0, DEEP, { deco: 'facadeS', floor: 0 }); w(-38, -28, -2, 0, DEEP, { deco: 'facadeS', floor: 0 }); w(-50, -28, -12, -10, DEEP, { deco: 'facadeN', floor: 0 }); w(-42, -38, -2, 0, 5); ground(-42, -38, 0, -2, 5); w(-44, -42, 0, 7); w(-38, -36, 0, 7); w(-42, -38, 5, 7);
// the Moth Yard
ground(-72, -50, 0, -20, 4); w(-74, -48, 4, 6); w(-74, -72, -22, 4); w(-50, -48, -2, 4); w(-50, -48, -22, -10); w(-74, -64, -22, -20); w(-58, -48, -22, -20); w(-64, -58, -22, -20, 6);
ground(-64, -58, 0, -38, -20); w(-66, -64, -38, -22); w(-58, -56, -38, -22);
// the Blotter
ground(-72, -44, 0, -58, -38); w(-74, -64, -38, -36); w(-58, -42, -38, -36); w(-74, -72, -60, -38); w(-74, -42, -60, -58); w(-44, -42, -60, -53); w(-44, -42, -47, -36); w(-44, -42, -53, -47, 7);
stairsX(-53, -47, -44, -34, 0, 5, 14); w(-44, -34, -47, -45); w(-44, -34, -55, -53);
// the Sill
ground(-34, -14, 5, -54, -42); w(-36, -22, -42, -40); w(-18, -12, -42, -40); w(-14, -12, -56, -42); w(-36, -34, -47, -42); w(-36, -27, -56, -54); w(-23, -12, -56, -54); w(-27, -23, -56, -54, 11);
ground(-22, -18, 5, -42, -40); stairsZ(-22, -18, -40, -24, 5, 0, 14); ground(-22, -18, 0, -24, -14); w(-24, -22, -40, -14); w(-18, -16, -40, -14);
// the Desk
ground(-27, -23, 5, -56, -54); s('wood', -39, -11, DEEP, 5, -84, -56); for (const [x0, x1, z0, z1] of [[-41, -39, -86, -56], [-11, -9, -86, -56], [-39, -11, -86, -84], [-41, -36, -56, -54], [-12, -9, -56, -54]]) s('dark', x0, x1, DEEP, 6.4, z0, z1);
for (const [x0, x1, y, h, z0, z1] of [[-25.6, -24, 0, 1.4, -1, 1], [-41.8, -40.4, 0, 1.1, 3.2, 4.8], [-71.6, -69, 0, 1.6, -19.6, -17.4], [-53, -50.4, 0, 1.3, 1.6, 3.8], [-71.4, -69.2, 0, 1.5, -57.4, -55], [-48, -45.6, 0, 1.2, -40.6, -38.2], [-33.6, -31.4, 5, 1.3, -44, -42.2]]) s('book', x0, x1, y, y + h, z0, z1);

wicks.push({ id: 'wick1', x: -46, y: 0, z: -4 }, { id: 'wick2', x: -61, y: 0, z: -8 }, { id: 'wick3', x: -58, y: 0, z: -48 }, { id: 'wick4', x: -26, y: 5, z: -46 }, { id: 'wick5', x: -40, y: 0, z: 2.4 });
gates.push(
  { id: 'night', look: 'book', box: shut('night', -13, -10, 3, 7.5, 23.3, 23.7), after: ['slate'], label: 'Go down', said: 'IT IS LATER THAN YOU THINK', shut: { x: -11.5, y: 3, z: 25, text: 'It is dark behind this one. A strip has been left at the edge, as if by a rubber: NOT UNTIL THE SLATE IS CLEAN.' } },
  { id: 'night2', look: 'bars', box: shut('night2', -22, -18, 0, 5, -13.2, -12.8), lever: { x: -18.8, y: 0, z: -15.2 }, label: 'Raise the gate', said: 'THE WAY BACK IS OPEN', shut: { x: -20, y: 0, z: -11.2, text: 'Does not open from this side.' } });
fogs.push({ k: 'lamp', box: shut('fog6', -27, -23, 5, 11, -55.3, -54.8), at: [-25, 5, -53.4], to: [-25, 5, -59.6], yaw: Math.PI });
lamps.push({ id: 'hours', name: 'THE SMALL HOURS', x: -12.6, y: 0, z: -4 });
spawns.push(
  { k: 'moth', x: -32, y: 0, z: -5, yaw: 90, id: 'u1' }, { k: 'wick', x: -40, y: 0, z: -7.6, yaw: 90, id: 'u2' }, { k: 'moth', x: -44, y: 0, z: -7, yaw: 90, id: 'u3' }, { k: 'hatcher', x: -47.6, y: 0, z: -8.4, yaw: 90, id: 'u4' },
  { k: 'moth', x: -57, y: 0, z: -4, yaw: 90, id: 'u5' }, { k: 'moth', x: -64, y: 0, z: -12, yaw: 60, id: 'u6' }, { k: 'moth', x: -59, y: 0, z: -13, yaw: 30, id: 'u7' }, { k: 'smudge', x: -67.4, y: 0, z: -6, yaw: 90, id: 'u8' }, { k: 'wick', x: -53, y: 0, z: -16.6, yaw: 0, id: 'u9' },
  { k: 'shaver', x: -61, y: 0, z: -31, yaw: 0, id: 'u10' }, { k: 'smudge', x: -52, y: 0, z: -52.6, yaw: -60, id: 'u11' }, { k: 'wick', x: -68.6, y: 0, z: -44, yaw: 60, id: 'u12' }, { k: 'wick', x: -47, y: 0, z: -44, yaw: -60, id: 'u13' }, { k: 'moth', x: -62, y: 0, z: -50, yaw: 0, id: 'u14' }, { k: 'folio', x: -70, y: 0, z: -52, yaw: 60, id: 'f7' },
  { k: 'still', x: -30, y: 5, z: -51.6, yaw: 0, id: 'u15' }, { k: 'still', x: -16, y: 5, z: -44, yaw: -90, id: 'u16' }, { k: 'wick', x: -16.4, y: 5, z: -51.6, yaw: -60, id: 'u17' },
  { k: 'lamp', x: -25, y: 5, z: -76, yaw: 0, id: 'lamp' });
items.push(
  { id: 'w4', kind: 'weapon', w: 'pencil', x: -70.6, y: 0, z: 2.4 }, { id: 't16', kind: 'trinket', tr: 'stub', x: -40, y: 0, z: 4.2 }, { id: 'x1', kind: 'shard', x: -70.6, y: 0, z: -39.4 }, { id: 'x2', kind: 'flask', x: -51.4, y: 0, z: -18.8 }, { id: 'x3', kind: 'bag', b: 'match', n: 5, x: -24.6, y: 0, z: -10.6 }, { id: 'x4', kind: 'bag', b: 'filing', n: 4, x: -48.8, y: 0, z: -3.2 }, { id: 'x5', kind: 'ink', x: -45.4, y: 0, z: -56.6, n: 1800 }, { id: 'x6', kind: 'bag', b: 'filing', n: 4, x: -15.4, y: 5, z: -53 }, { id: 'x7', kind: 'cells', x: -32.4, y: 5, z: -52.8 }, { id: 'x8', kind: 'bag', b: 'blue', n: 2, x: -63, y: 0, z: -36.8 }, { id: 'x9', kind: 'shard', x: -21, y: 0, z: -22.6 }, { id: 'x10', kind: 'bag', b: 'jar', n: 2, x: -71, y: 0, z: -14.6 });
notes.push(
  { x: -11.4, y: 3, z: 14, text: 'I know I said I would go to bed.' },
  { x: -23.6, y: 0, z: -6, text: 'Things look worse at three in the morning. That is not a feeling. I have measured it. Bring matches.' },
  { x: -56, y: 0, z: 2.4, text: 'You cannot hurt a smudge in the dark. You only spread it about.' },
  { x: -66, y: 0, z: -40, text: 'All the good ideas come down here. They bang on the glass for a bit and then they drop.' },
  { x: -20, y: 5, z: -46, text: 'If I turn the lamp off then I am a person who has given up for the night. If I leave it on then I am only taking a minute.' },
  { x: -29.4, y: 5, z: -48, text: 'It does not blame me. It just keeps looking at the page.' });
areas.push({ name: 'The Small Hours', x0: -26, x1: -10, z0: -12, z1: 9 }, { name: 'The Street, Three O\'Clock', x0: -49, x1: -27, z0: -10, z1: -2 }, { name: 'The Moth Yard', x0: -72, x1: -50, z0: -20, z1: 4 }, { name: 'The Blotter', x0: -72, x1: -44, z0: -58, z1: -38 }, { name: 'The Sill', x0: -34, x1: -14, z0: -54, z1: -42 }, { name: 'The Desk', x0: -39, x1: -11, z0: -84, z1: -56.5 });
