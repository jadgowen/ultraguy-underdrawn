// The Exchange: where the call came in. It starts out on the wires, with nothing under them, and goes in through the
// Trunk Room (every cord there is, and somebody still working them) to the one telephone that never stopped ringing.
import { areas, DEEP, fogs, ground, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'wires', x0: -46, x1: 46, z0: 896, z1: 1042 });
export const inWires = (b: { z: number }): boolean => b.z > 890 && b.z < 1046;
/** The telephones in the last room: x, z. One of them rings, and somebody had better answer it. */
export const PHONES: [number, number][] = [[-14.6, 1006], [14.6, 1006], [-14.6, 1032.4], [14.6, 1032.4]];
export const EXCHANGE = { x: 0, y: 3, z: 1019, r: 17 };
/** Telegraph poles: x, z, and how high the top of one stands over the wire. */
export const poles: [number, number][] = [[0, 931], [-15, 931], [15, 938], [0, 945], [-15, 948]];
const wire = (x0: number, x1: number, z0: number, z1: number) => s('dark', x0, x1, 2.72, 3, z0, z1);

ground(-7, 7, 3, 902, 918); s('stone', -8, 8, DEEP, 12, 900.6, 902); s('stone', -8, -7, DEEP, 4.1, 902, 918); s('stone', 7, 8, DEEP, 4.1, 902, 918);
for (const [x, z] of poles) s('wood', x - 1.5, x + 1.5, 2.6, 3, z - 1.5, z + 1.5);
wire(-0.42, 0.42, 918, 929.5); wire(-0.42, 0.42, 932.5, 943.5); wire(-13.5, -1.5, 930.6, 931.4); wire(1.5, 13.5, 931.1, 931.9); wire(13.6, 14.4, 931.9, 936.5); wire(-15.4, -14.6, 932.5, 946.5); wire(-0.42, 0.42, 946.5, 956); wire(1.5, 13.6, 944.5, 945.3); wire(14.5, 15.3, 939.5, 945.3); wire(13.6, 14.5, 944.5, 945.3);
// the Trunk Room
ground(-17, 17, 3, 956, 990); s('stone', -19, -17, DEEP, 17, 954, 992, { deco: 'shelfE' }); s('stone', 17, 19, DEEP, 17, 954, 992, { deco: 'shelfW' }); s('stone', -19, -2.4, DEEP, 17, 954, 956); s('stone', 2.4, 19, DEEP, 17, 954, 956); s('stone', -2.4, 2.4, 8.4, 17, 954, 956); ground(-2.4, 2.4, 3, 954, 956);
s('stone', -19, -2.2, DEEP, 17, 990, 992); s('stone', 2.2, 19, DEEP, 17, 990, 992); s('stone', -2.2, 2.2, 8, 17, 990, 992); ground(-2.2, 2.2, 3, 990, 992);
/** The boards: x0, x1, z. Somebody sat at every one. */
export const boards: [number, number, number][] = [[-13, -3.4, 964], [4.6, 13.6, 966.4], [-13.4, -4.6, 973.6], [3.4, 13, 976], [-13, -3.4, 983]];
for (const [x0, x1, z] of boards) s('book', x0, x1, 3, 5.9, z - 0.5, z + 0.5);
ground(-6, 6, 3, 992, 1001); s('stone', -7, -6, DEEP, 12, 992, 1001); s('stone', 6, 7, DEEP, 12, 992, 1001);
// the last call
ground(-17, 17, 3, 1001.6, 1036); s('stone', -19, -2.2, DEEP, 20, 1001, 1001.6); s('stone', 2.2, 19, DEEP, 20, 1001, 1001.6); s('stone', -2.2, 2.2, 8.4, 20, 1001, 1001.6); ground(-2.2, 2.2, 3, 1001, 1001.6);
for (const [x0, x1, z0, z1] of [[-19, -17, 1001, 1038], [17, 19, 1001, 1038], [-19, 19, 1036, 1038]]) s('stone', x0, x1, DEEP, 20, z0, z1);
for (const [x, z] of PHONES) s('none', x - 0.4, x + 0.4, 3, 4.6, z - 0.4, z + 0.4, { cam: false });

pictures.push(
  { id: 'phone', name: 'THE TELEPHONE', at: [16, 3, 76.4], to: [0, 3, 905.4], yaw: 0, hang: [16, 5, 77.96], face: Math.PI, w: 1.5, h: 2.3, look: 'phone', after: 'bleed', label: 'Answer it', text: 'A telephone. There is no wire coming out of it, and somebody has painted over the bells. It does not ring until you turn round.' },
  { id: 'phoneback', name: 'COMPASS TOWER', at: [0, 3, 903.4], to: [16, 3, 73], yaw: Math.PI, hang: [0, 5, 902.04], face: 0, w: 1.5, h: 2.3, look: 'phone', label: 'Hang up' });
fogs.push({ k: 'phone', box: shut('fog8', -2.2, 2.2, 3, 8.4, 1001, 1001.6), at: [0, 3, 999.8], to: [0, 3, 1004.6], yaw: 0 });
lamps.push({ id: 'wires', name: 'THE WIRES', x: 4.4, y: 3, z: 910 }, { id: 'trunk', name: 'THE SWITCHBOARD', x: -4, y: 3, z: 996.6 });
spawns.push(
  { k: 'ringer', x: 0, y: 3, z: 930.6, yaw: 180, id: 'xw1' }, { k: 'moth', x: 1, y: 3, z: 945.4, yaw: 180, id: 'xw2' }, { k: 'ringer', x: 14.6, y: 3, z: 938, yaw: -120, id: 'xw3' }, { k: 'moth', x: -14.4, y: 3, z: 931, yaw: 90, id: 'xw4' },
  { k: 'oper', x: -8, y: 3, z: 961.6, yaw: 180, id: 'xw5' }, { k: 'oper', x: 9, y: 3, z: 963.6, yaw: 190, id: 'xw6' }, { k: 'ringer', x: -8, y: 3, z: 967.4, yaw: 0, id: 'xw7' }, { k: 'ringer', x: -10, y: 3, z: 968.6, yaw: 0, id: 'xw8' }, { k: 'still', x: 14.6, y: 3, z: 971, yaw: -120, id: 'xw9' },
  { k: 'oper', x: -9, y: 3, z: 971, yaw: 160, id: 'xw10' }, { k: 'oper', x: 8, y: 3, z: 979, yaw: 200, id: 'xw11' }, { k: 'ringer', x: 3, y: 3, z: 981, yaw: 180, id: 'xw12' }, { k: 'oper', x: -8, y: 3, z: 986.6, yaw: 120, id: 'xw13' }, { k: 'folio', x: 14.6, y: 3, z: 987.6, yaw: -140, id: 'xw14' },
  { k: 'phone', x: 0, y: 3, z: 1025, yaw: 180, id: 'phone' });
items.push(
  { id: 't24', kind: 'trinket', tr: 'cord', x: -15, y: 3, z: 948.4 }, { id: 'xv1', kind: 'shard', x: -15, y: 3, z: 988 }, { id: 'xv2', kind: 'bag', b: 'filing', n: 5, x: 15.6, y: 3, z: 958.4 }, { id: 'xv3', kind: 'ink', x: 15, y: 3, z: 938.8, n: 1800 }, { id: 'xv4', kind: 'bag', b: 'jar', n: 2, x: -15.6, y: 3, z: 978.6 }, { id: 'xv5', kind: 'flask', x: 8, y: 3, z: 986.6 }, { id: 'xv6', kind: 'bag', b: 'cell', n: 3, x: -5.4, y: 3, z: 914.6 });
notes.push(
  { x: -3.6, y: 3, z: 907.6, text: 'EXCHANGE. Mind the gap. There is a great deal of it.' },
  { x: 12.6, y: 3, z: 974, text: 'Tuesday. Forty calls, all for him. I said he was drawing. I said it forty times. After a while I started to say it before they asked.' },
  { x: -14.6, y: 3, z: 965.4, text: 'When a line rings you ANSWER it. It does not matter who it is for. It is the not answering that does the harm.' },
  { x: 4, y: 3, z: 997.6, text: 'He had got as far as the hands. Then it rang, and he went to see who it was, and it was nobody. When he sat down again he had forgotten what the hands were going to be doing.' });
areas.push({ name: 'The Wires', x0: -18, x1: 18, z0: 902, z1: 953 }, { name: 'The Trunk Room', x0: -17, x1: 17, z0: 956, z1: 990 }, { name: 'The Last Call', x0: -17, x1: 17, z0: 1002, z1: 1036 });
