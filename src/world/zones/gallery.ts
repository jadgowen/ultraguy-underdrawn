// The Long Gallery, north of the Terrace: the ones that went right, hung up, and what looking at them all day does to people.
// Hall -> the Cast Room, where the statues are -> into a picture, across it, and out of another -> the Far End (whose gate
// opens back onto the Hall) -> the Studio.
import { areas, DEEP, fogs, gates, ground, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ, wicks } from '../kit';
void wicks;
inZone({ id: 'gallery', x0: 32, x1: 81, z0: 80.6, z1: 155 });
const T = 21, F = 9; const hall = (x0: number, x1: number, z0: number, z1: number) => s('wood', x0, x1, DEEP, F, z0, z1), wall = (x0: number, x1: number, z0: number, z1: number, y0 = DEEP) => s('damask', x0, x1, y0, T, z0, z1);
ground(60.5, 64.5, F, 80, 82); s('stone', 52, 60.5, DEEP, T, 80.6, 82); s('stone', 64.5, 74, DEEP, T, 80.6, 82); s('stone', 60.5, 64.5, 14, T, 80.6, 82);
hall(56, 70, 82, 106); wall(70, 72, 82, 121); wall(54, 56, 82, 94); wall(54, 56, 98, 121); wall(54, 56, 94, 98, 14); hall(54, 56, 94, 98);
wall(56, 61, 106, 107); wall(65, 70, 106, 107); wall(61, 65, 106, 107, 14); hall(61, 65, 106, 107); hall(56, 70, 107, 121);
// the Cast Room, and the stores behind it
ground(34, 54, F, 88, 106); wall(32, 34, 86, 108); wall(34, 54, 86, 88); wall(34, 43, 106, 108); wall(46, 54, 106, 108); wall(43, 46, 106, 108, 13); hall(43, 46, 106, 108); hall(38, 50, 108, 118); wall(36, 38, 108, 120); wall(50, 52, 108, 120); wall(38, 50, 118, 120);
// the Studio
wall(46, 61, 121, 122); wall(65, 80, 121, 122); wall(61, 65, 121, 122, 15); hall(61, 65, 121, 122); hall(48, 78, 122, 152); wall(46, 48, 122, 154); wall(78, 80, 122, 154); wall(48, 78, 152, 154);
/** Things on plinths. Some of them are only things on plinths. */
export const plinths: [number, number][] = [[58, 90], [68, 95], [58, 101], [38, 92], [44, 91], [50, 91.4], [37, 102.6], [51.6, 102.6], [44.2, 98], [58, 117.6]];
for (const [x, z] of plinths) s('pale', x - 0.6, x + 0.6, F, F + 0.9, z - 0.6, z + 0.6);
for (const [x0, x1, z0, z1] of [[62, 64, 88, 91.4], [62, 64, 97, 100.4], [62, 64, 111, 114]]) s('dark', x0, x1, F, F + 0.5, z0, z1);
for (const [x0, x1, h, z0, z1] of [[38.4, 40.6, 1.7, 115.4, 117.6], [47.4, 49.6, 1.2, 109, 111]]) s('wood', x0, x1, F, F + h, z0, z1);

// inside the picture: a day out that he had once, or meant to
inZone({ id: 'picture', x0: -10, x1: 80, z0: -450, z1: -350 });
s('sand', 14, 46, DEEP, 0, -384, -360); s('page', 8, 52, DEEP, 13, -360, -358); s('wood', 28.4, 31.6, -0.4, 0, -396, -384); s('wood', 24, 36, -0.4, 0, -406, -396); s('wood', 14, 24, -0.4, 0, -402, -399.6); s('sand', 3, 14, DEEP, 0, -408, -394); s('wood', 32, 34.6, -0.4, 0, -412, -406); s('stone', 22, 44, DEEP, 0, -418, -412);
stairsZ(28, 33, -418, -428, 0, 6, 16, 'pale'); s('stone', 18, 42, DEEP, 6, -442, -428); s('page', 14, 46, DEEP, 17, -444, -442); for (const [x0, x1] of [[17.4, 18], [42, 42.6]]) s('pale', x0, x1, DEEP, 7.1, -442, -428); s('pale', 18, 28, 6, 7.1, -428.4, -428); s('pale', 33, 42, 6, 7.1, -428.4, -428);
for (const [x, z, c] of [[17, -363, 'wash1'], [20.4, -363, 'wash2'], [39.6, -363, 'wash3'], [43, -363, 'wash1']] as const) s(c, x - 1.1, x + 1.1, 0, 2.5, z - 1.1, z + 1.1);
s('stone', 36, 41, 6, 13, -440.6, -435.6);

const R = Math.PI / 2;
pictures.push(
  { id: 'sea', name: 'A DAY OUT', at: [35.3, F, 97], to: [30, 0, -364], yaw: Math.PI, hang: [34.12, F + 2.7, 97], face: R, w: 5, h: 4, look: 'sea' }, { id: 'seaback', name: 'THE CAST ROOM', at: [30, 0, -361.5], to: [36.6, F, 97], yaw: R, hang: [30, 2.7, -360.12], face: Math.PI, w: 5, h: 4, look: 'hall' },
  { id: 'cliff', name: 'THE FAR END', at: [30, 6, -440.5], to: [67.2, F, 116.5], yaw: -R, hang: [30, 8.7, -441.88], face: 0, w: 5, h: 4, look: 'hall' }, { id: 'cliffback', name: 'THE HEADLAND', at: [68.7, F, 116.5], to: [30, 6, -438.6], yaw: 0, hang: [69.88, F + 2.7, 116.5], face: -R, w: 5, h: 4, look: 'sea' });
gates.push(
  { id: 'gallery', look: 'book', box: shut('gallery', 60.5, 64.5, F, 13.6, 81, 81.4), after: ['rule'], label: 'Open the doors', said: 'THE GALLERY IS OPEN', shut: { x: 62.5, y: F, z: 79.4, text: 'Gilt doors, dead level, and locked. A card says: CLOSED FOR HANGING. The gentleman with the ruler has the key.' } },
  { id: 'velvet', look: 'bars', box: shut('velvet', 61, 65, F, 14, 106.3, 106.7), lever: { x: 66.4, y: F, z: 108 }, label: 'Raise the grille', said: 'THE WAY BACK IS OPEN', shut: { x: 63, y: F, z: 105.2, text: 'Does not open from this side. Through the bars: another picture, of the same sea.' } });
fogs.push({ k: 'sitter', box: shut('fog5', 61, 65, F, 15, 121.3, 121.8), at: [63, F, 120.2], to: [63, F, 125.4], yaw: 0 });
lamps.push({ id: 'hall', name: 'THE LONG GALLERY', x: 67.6, y: F, z: 86.4 });
spawns.push(
  { k: 'bearer', x: 63, y: F, z: 94.4, yaw: 180, id: 'p1' }, { k: 'still', x: 57.4, y: F, z: 104.4, yaw: 150, id: 'p2' }, { k: 'still', x: 41, y: F, z: 94, yaw: 100, id: 'p3' }, { k: 'still', x: 47.4, y: F, z: 103.6, yaw: 60, id: 'p4' }, { k: 'still', x: 38.6, y: F, z: 99.6, yaw: 90, id: 'p5' }, { k: 'bearer', x: 44, y: F, z: 113, yaw: 180, id: 'p6' }, { k: 'folio', x: 40.6, y: F, z: 109.6, yaw: 60, id: 'f6' },
  { k: 'runner', x: 24, y: 0, z: -372, yaw: 40, id: 'p7' }, { k: 'runner', x: 38, y: 0, z: -376, yaw: -30, id: 'p8' }, { k: 'bloom', x: 33.6, y: 0, z: -382, yaw: 0, id: 'p9' }, { k: 'bearer', x: 30, y: 0, z: -401, yaw: 0, id: 'p10' }, { k: 'stitch', x: 9, y: 0, z: -401, yaw: 90, id: 'p11' }, { k: 'quill', x: 24, y: 6, z: -430, yaw: 0, id: 'p12' }, { k: 'runner', x: 27, y: 0, z: -415, yaw: 40, id: 'p13' }, { k: 'still', x: 34, y: 6, z: -434, yaw: 0, id: 'p14' },
  { k: 'still', x: 67.6, y: F, z: 111.4, yaw: 200, id: 'p15' }, { k: 'sitter', x: 63, y: F, z: 140, yaw: 180, id: 'sitter' });
items.push(
  { id: 'w3', kind: 'weapon', w: 'brush', x: 5, y: 0, z: -404.6 }, { id: 't15', kind: 'trinket', tr: 'mirror', x: 39.6, y: F, z: 113.4 }, { id: 'v1', kind: 'shard', x: 48.8, y: F, z: 116.8 }, { id: 'v2', kind: 'flask', x: 40, y: 6, z: -431 }, { id: 'v3', kind: 'ink', x: 52.6, y: F, z: 89.4, n: 900 }, { id: 'v4', kind: 'bag', b: 'filing', n: 3, x: 57, y: F, z: 83.4 }, { id: 'v5', kind: 'bag', b: 'gilt', n: 2, x: 35.4, y: F, z: 105 }, { id: 'v6', kind: 'bag', b: 'filing', n: 3, x: 15.4, y: 0, z: -382.6 }, { id: 'v7', kind: 'bag', b: 'jar', n: 1, x: 44.6, y: 0, z: -382.6 }, { id: 'v8', kind: 'bag', b: 'fluid', n: 2, x: 43, y: 0, z: -413.2 }, { id: 'v9', kind: 'cells', x: 57.2, y: F, z: 108.4 }, { id: 'v10', kind: 'shard', x: 12.6, y: 0, z: -395.4 }, { id: 'v11', kind: 'bag', b: 'putty', n: 1, x: 57.4, y: F, z: 119.6 });
notes.push(
  { x: 60.6, y: F, z: 85, text: 'These are the ones that came out. People stand in front of them for eleven seconds each. I counted.' },
  { x: 52.6, y: F, z: 96, text: 'I do not like the way they are standing. I am sure they were standing some other way.' },
  { x: 36.4, y: F, z: 94.4, text: 'I put so much into this one that you could walk about in it.' },
  { x: 34, y: 0, z: -366, text: 'It was raining, really. I left the rain out.' },
  { x: 31, y: 6, z: -431, text: 'From up here you can see where I stopped. The sea just goes to pencil.' },
  { x: 60, y: F, z: 118.8, text: 'She asked me if she could move yet. I said, nearly. That was in March.' });
areas.push({ name: 'The Long Gallery', x0: 56, x1: 70, z0: 82, z1: 106 }, { name: 'The Cast Room', x0: 34, x1: 54, z0: 88, z1: 106 }, { name: 'The Stores', x0: 38, x1: 50, z0: 108.5, z1: 118 }, { name: 'A Day Out', x0: 0, x1: 50, z0: -418, z1: -360 }, { name: 'The Headland', x0: 18, x1: 42, z0: -442, z1: -428 }, { name: 'The Far End', x0: 56, x1: 70, z0: 107.5, z1: 121 }, { name: 'The Studio', x0: 48, x1: 78, z0: 122.5, z1: 152 });
