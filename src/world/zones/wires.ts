// The Exchange: where the call came in. It starts out on the wires, with nothing under them, and goes in through the
// Trunk Room (every cord there is, and somebody still working them) to the one telephone that never stopped ringing.
import { areas, DEEP, fogs, ground, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'wires', x0: -46, x1: 46, z0: 896, z1: 1102 });
export const inWires = (b: { z: number }): boolean => b.z > 890 && b.z < 1106;
/** The telephones in the last room: x, z. One of them rings, and somebody had better answer it. */
export const PHONES: [number, number][] = [[-14.6, 1066], [14.6, 1066], [-14.6, 1092.4], [14.6, 1092.4]];
export const EXCHANGE = { x: 0, y: 3, z: 1079, r: 17 };
/** Telegraph poles: x, z, and how high the top of one stands over the wire. */
export const poles: [number, number][] = [[0, 943], [-15, 943], [15, 950], [0, 957], [-15, 960]];
const wire = (x0: number, x1: number, z0: number, z1: number) => s('dark', x0, x1, 2.72, 3.01, z0, z1);

ground(-7, 7, 3, 902, 930); s('stone', -8, 8, DEEP, 12, 900.6, 902); s('stone', -8, -7, DEEP, 4.1, 902, 930); s('stone', 7, 8, DEEP, 4.1, 902, 930);
for (const [x, z] of poles) s('wood', x - 1.5, x + 1.5, 2.6, 3, z - 1.5, z + 1.5);
wire(-0.42, 0.42, 930, 941.5); wire(-0.42, 0.42, 944.5, 955.5); wire(-13.5, -1.5, 942.6, 943.4); wire(1.5, 13.5, 943.1, 943.9); wire(13.6, 14.4, 943.9, 948.5); wire(-15.4, -14.6, 944.5, 958.5); wire(-0.42, 0.42, 958.5, 1016); wire(1.5, 13.6, 956.5, 957.3); wire(14.5, 15.3, 951.5, 957.3); wire(13.6, 14.5, 956.5, 957.3);
// the Trunk Room
ground(-17, 17, 3, 1016, 1050); s('stone', -19, -17, DEEP, 17, 966, 1052, { deco: 'shelfE' }); s('stone', 17, 19, DEEP, 17, 966, 1052, { deco: 'shelfW' }); s('stone', -19, -2.4, DEEP, 17, 966, 1016); s('stone', 2.4, 19, DEEP, 17, 966, 1016); s('stone', -2.4, 2.4, 8.4, 17, 966, 1016); ground(-2.4, 2.4, 3, 966, 1016);
s('stone', -19, -2.2, DEEP, 17, 1050, 1052); s('stone', 2.2, 19, DEEP, 17, 1050, 1052); s('stone', -2.2, 2.2, 8, 17, 1050, 1052); ground(-2.2, 2.2, 3, 1050, 1052);
/** The boards: x0, x1, z. Somebody sat at every one. */
export const boards: [number, number, number][] = [[-13, -3.4, 1024], [4.6, 13.6, 1026.4], [-13.4, -4.6, 1033.6], [3.4, 13, 1036], [-13, -3.4, 1043]];
for (const [x0, x1, z] of boards) s('book', x0, x1, 3, 5.9, z - 0.5, z + 0.5);
ground(-6, 6, 3, 1052, 1061); s('stone', -7, -6, DEEP, 12, 1052, 1061); s('stone', 6, 7, DEEP, 12, 1052, 1061);
// the last call
ground(-17, 17, 3, 1061.6, 1096); s('stone', -19, -2.2, DEEP, 20, 1061, 1061.6); s('stone', 2.2, 19, DEEP, 20, 1061, 1061.6); s('stone', -2.2, 2.2, 8.4, 20, 1061, 1061.6); ground(-2.2, 2.2, 3, 1061, 1061.6);
for (const [x0, x1, z0, z1] of [[-19, -17, 1061, 1098], [17, 19, 1061, 1098], [-19, 19, 1096, 1098]]) s('stone', x0, x1, DEEP, 20, z0, z1);
for (const [x, z] of PHONES) s('none', x - 0.4, x + 0.4, 3, 4.6, z - 0.4, z + 0.4, { cam: false });

pictures.push(
  { id: 'phone', name: 'THE TELEPHONE', at: [16, 3, 76.4], to: [0, 3, 905.4], yaw: 0, hang: [16, 5, 77.96], face: Math.PI, w: 1.5, h: 2.3, look: 'phone', after: 'bleed', label: 'Answer it', text: 'A telephone. There is no wire coming out of it, and somebody has painted over the bells. It does not ring until you turn round.' },
  { id: 'phoneback', name: 'COMPASS TOWER', at: [0, 3, 903.4], to: [16, 3, 73], yaw: Math.PI, hang: [0, 5, 902.04], face: 0, w: 1.5, h: 2.3, look: 'phone', label: 'Hang up' });
fogs.push({ k: 'phone', box: shut('fog8', -2.2, 2.2, 3, 8.4, 1061, 1061.6), at: [0, 3, 1059.8], to: [0, 3, 1064.6], yaw: 0 });
lamps.push({ id: 'wires', name: 'THE WIRES', x: 4.4, y: 3, z: 910 }, { id: 'trunk', name: 'THE SWITCHBOARD', x: -4, y: 3, z: 1056.6 });
spawns.push(
  { k: 'ringer', x: 0, y: 3, z: 942.6, yaw: 180, id: 'xw1' }, { k: 'moth', x: 1, y: 3, z: 957.4, yaw: 180, id: 'xw2' }, { k: 'ringer', x: 14.6, y: 3, z: 950, yaw: -120, id: 'xw3' }, { k: 'moth', x: -14.4, y: 3, z: 943, yaw: 90, id: 'xw4' },
  { k: 'oper', x: -8, y: 3, z: 1021.6, yaw: 180, id: 'xw5' }, { k: 'oper', x: 9, y: 3, z: 1023.6, yaw: 190, id: 'xw6' }, { k: 'ringer', x: -8, y: 3, z: 1027.4, yaw: 0, id: 'xw7' }, { k: 'ringer', x: -10, y: 3, z: 1028.6, yaw: 0, id: 'xw8' }, { k: 'still', x: 14.6, y: 3, z: 1031, yaw: -120, id: 'xw9' },
  { k: 'oper', x: -9, y: 3, z: 1031, yaw: 160, id: 'xw10' }, { k: 'oper', x: 8, y: 3, z: 1039, yaw: 200, id: 'xw11' }, { k: 'ringer', x: 3, y: 3, z: 1041, yaw: 180, id: 'xw12' }, { k: 'oper', x: -8, y: 3, z: 1046.6, yaw: 120, id: 'xw13' }, { k: 'folio', x: 14.6, y: 3, z: 1047.6, yaw: -140, id: 'xw14' },
  { k: 'phone', x: 0, y: 3, z: 1085, yaw: 180, id: 'phone' });
items.push(
  { id: 't24', kind: 'trinket', tr: 'cord', x: -15, y: 3, z: 960.4 }, { id: 'xv1', kind: 'shard', x: -15, y: 3, z: 1048 }, { id: 'xv2', kind: 'bag', b: 'filing', n: 5, x: 15.6, y: 3, z: 1018.4 }, { id: 'xv3', kind: 'ink', x: 15, y: 3, z: 950.8, n: 1800 }, { id: 'xv4', kind: 'bag', b: 'jar', n: 2, x: -15.6, y: 3, z: 1038.6 }, { id: 'xv5', kind: 'flask', x: 8, y: 3, z: 1046.6 }, { id: 'xv6', kind: 'bag', b: 'cell', n: 3, x: -5.4, y: 3, z: 926.6 });
notes.push(
  { x: -3.6, y: 3, z: 907.6, text: 'EXCHANGE. Mind the gap. There is a great deal of it.' },
  { x: 12.6, y: 3, z: 1034, text: 'Tuesday. Forty calls, all for him. I said he was drawing. I said it forty times. After a while I started to say it before they asked.' },
  { x: -14.6, y: 3, z: 1025.4, text: 'When a line rings you ANSWER it. It does not matter who it is for. It is the not answering that does the harm.' },
  { x: 4, y: 3, z: 1057.6, text: 'He had got as far as the hands. Then it rang, and he went to see who it was, and it was nobody. When he sat down again he had forgotten what the hands were going to be doing.' });
areas.push({ name: 'The Wires', x0: -18, x1: 18, z0: 902, z1: 965 }, { name: 'The Trunk Room', x0: -17, x1: 17, z0: 1016, z1: 1050 }, { name: 'The Last Call', x0: -17, x1: 17, z0: 1062, z1: 1096 });
