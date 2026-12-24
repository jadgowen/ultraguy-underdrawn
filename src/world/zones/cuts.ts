// The Cutting Room. Everything that was taken out of him to make him fit: the pauses, mostly. It's all still on the floor.
// Take One -> through the splices, which come out somewhere else -> the Trims -> under the Joiners -> and the Last Reel.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, ports, s, shut, spawns } from '../kit';
inZone({ id: 'cuts', x0: -50, x1: 50, z0: 2420, z1: 2634 });
export const inCuts = (b: { z: number }): boolean => b.z > 2412 && b.z < 2647;
/** In front of the screen. */
export const SCREEN = { x: 0, y: 3, z: 2607, w: 17, d: 17 };

/** Two ends of film, taped together. Walk over one of them and you're at the other, and there wasn't anything in between. */
export interface Splice { id: string; at: [number, number, number]; to: [number, number, number]; yaw: number; /** Taped to the wrong bit. */ bad?: boolean }
export const splices: Splice[] = [];
type P = [number, number, number];
/** Both ways. Each end puts you down a stride and a half clear of the other. */
const join = (id: string, a: P, ay: number, b: P, by: number) => { const off = ([x, y, z]: P, yaw: number): P => [x + Math.sin(yaw) * 2.4, y, z + Math.cos(yaw) * 2.4]; splices.push({ id: id + 'a', at: a, to: off(b, by), yaw: by }, { id: id + 'b', at: b, to: off(a, ay), yaw: ay }); };
const strip = (x0: number, x1: number, y: number, z0: number, z1: number) => s('film', x0, x1, y - 0.24, y, z0, z1);

/** The joiners: a blade on an arm, and it comes down whether there's any film there or not. */
export const JOIN = { period: 3.4, warn: 1.3, down: 2.1, up: 2.6, half: 0.85 };
export const joiners: { z: number; at: number }[] = [{ z: 2571, at: 0 }, { z: 2574.6, at: 1.13 }, { z: 2578.2, at: 2.26 }];
export const joinAt = (j: { at: number }, t: number): { /** Up at 1, shut at 0. */ gap: number; warn: number; down: boolean } => { const J = JOIN, q = (((t - j.at) % J.period) + J.period) % J.period; return { warn: q > J.warn && q < J.down ? (q - J.warn) / (J.down - J.warn) : 0, down: q >= J.down && q < J.up, gap: q < J.warn ? 1 : q < J.down ? 1 + 0.12 * ((q - J.warn) / (J.down - J.warn)) : q < J.up ? 0 : Math.min(1, (q - J.up) / 0.6) }; };

s('dark', -10, 10, 2.2, 3, 2426, 2456); s('dark', -13, 13, DEEP, 12, 2425, 2426);
strip(-2, 2, 3, 2456, 2470); // which is as far as it goes
strip(-16, -12, 5, 2462, 2482); strip(-16, -4, 5, 2482, 2486); // and here there are two ends to choose from
strip(10, 14, 4, 2464, 2486);
strip(-34, -28, 3.6, 2494, 2504); // nobody was meant to see this bit
join('one', [0, 3, 2469], Math.PI, [-14, 5, 2463.2], 0); join('two', [-14, 5, 2480.6], Math.PI, [12, 4, 2465.2], 0); splices.push({ id: 'out', at: [-5, 5, 2484], to: [0, 3, 2431], yaw: 0, bad: true });
join('three', [12, 4, 2484.8], Math.PI, [0, 3, 2495.2], 0); join('trim', [-14.6, 3, 2518.6], Math.PI * 0.75, [-31, 3.6, 2495.2], 0);
for (const q of splices) ports.push({ at: q.at, to: q.to });
s('dark', -16, 16, 2.2, 3, 2494, 2568);
strip(-2.2, 2.2, 3, 2568, 2581); s('dark', -9, 9, 2.2, 3, 2581, 2589);
s('dark', -24, -2.2, DEEP, 13, 2589, 2590); s('dark', 2.2, 24, DEEP, 13, 2589, 2590); s('dark', -2.2, 2.2, 8.4, 13, 2589, 2590); s('dark', -2.2, 2.2, 2.2, 3, 2589, 2590);
s('dark', -17, 17, 2.2, 3, 2590, 2624); for (const [x0, x1, z0, z1] of [[-19, -17, 2589, 2626], [17, 19, 2589, 2626], [-19, 19, 2624, 2626]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });
for (const [x, z] of [[-9, 2502], [8.6, 2500], [10, 2513], [-6.4, 2512.6]]) s('none', x - 1.2, x + 1.2, 3, 4.5, z - 1.2, z + 1.2);

pictures.push(
  { id: 'film', name: 'THE CUTTING ROOM', at: [112, 3, 49.2], to: [0, 3, 2431], yaw: 0, hang: [112, 5.9, 50.8], face: Math.PI, w: 3.8, h: 2.8, look: 'film', after: 'dragon', label: 'Watch it', text: 'A square of light on the wall, with nothing in it. You cannot find what is throwing it. Every now and again there is a scratch, and a hair.' },
  { id: 'filmback', name: 'THE MARKET', at: [0, 3, 2427.7], to: [112, 3, 47], yaw: Math.PI, hang: [0, 5.8, 2426], face: 0, w: 3.8, h: 2.8, look: 'film', label: 'Leave before the end' });
fogs.push({ k: 'editor', box: shut('fog14', -2.2, 2.2, 3, 8.4, 2589.1, 2589.7), at: [0, 3, 2587.8], to: [0, 3, 2593.4], yaw: 0 });
lamps.push({ id: 'take1', name: 'TAKE ONE', x: 5, y: 3, z: 2432 }, { id: 'take2', name: 'THE TRIMS', x: 5, y: 3, z: 2497.6 }, { id: 'lastreel', name: 'THE LAST REEL', x: -5.6, y: 3, z: 2584.6 });
spawns.push(
  { k: 'outtake', x: 0, y: 3, z: 2452, yaw: 180, id: 'cu1' }, { k: 'clapper', x: 0, y: 3, z: 2462, yaw: 180, id: 'cu2' }, { k: 'outtake', x: -14, y: 5, z: 2474, yaw: 180, id: 'cu3' }, { k: 'clapper', x: -9, y: 5, z: 2484, yaw: -90, id: 'cu4' }, { k: 'outtake', x: 12, y: 4, z: 2475, yaw: 180, id: 'cu5' }, { k: 'clapper', x: 12, y: 4, z: 2480, yaw: 180, id: 'cu6' },
  { k: 'outtake', x: -4, y: 3, z: 2505, yaw: 180, id: 'cu7' }, { k: 'outtake', x: 4, y: 3, z: 2507, yaw: 180, id: 'cu8' }, { k: 'clapper', x: 12, y: 3, z: 2507, yaw: 200, id: 'cu9' }, { k: 'clapper', x: -11, y: 3, z: 2510, yaw: 160, id: 'cu10' }, { k: 'runner', x: 1, y: 3, z: 2515, yaw: 180, id: 'cu11' }, { k: 'outtake', x: -31, y: 3.6, z: 2501.4, yaw: 180, id: 'cu12' },
  { k: 'outtake', x: 4.4, y: 3, z: 2585, yaw: 180, id: 'cu13' }, { k: 'clapper', x: 0, y: 3, z: 2584, yaw: 180, id: 'cu14' },
  { k: 'editor', x: 0, y: 3, z: 2613, yaw: 180, id: 'editor' });
items.push(
  { id: 't30', kind: 'trinket', tr: 'leader', x: -32.6, y: 3.6, z: 2502.8 }, { id: 'cu_1', kind: 'shard', x: -29.4, y: 3.6, z: 2502.8 }, { id: 'cu_2', kind: 'ink', x: -8.6, y: 3, z: 2428, n: 3000 }, { id: 'cu_3', kind: 'cells', x: 14.8, y: 3, z: 2518.6 }, { id: 'cu_4', kind: 'bag', b: 'blue', n: 4, x: 8.6, y: 3, z: 2428 }, { id: 'cu_5', kind: 'bag', b: 'varnish', n: 3, x: 14.6, y: 3, z: 2496 }, { id: 'cu_6', kind: 'bag', b: 'filing', n: 6, x: 8, y: 3, z: 2588 }, { id: 'cu_7', kind: 'ink', x: -14.8, y: 3, z: 2496, n: 2200 });
notes.push(
  { x: -4, y: 3, z: 2431.6, text: 'It has to be twenty-two minutes. It was thirty-one. Nobody told me which nine to take out. They said that I would know.' },
  { x: 1.4, y: 3, z: 2466.6, text: 'Where there is tape, it goes on somewhere else. You will not feel anything. That is how you know it has been done properly.' },
  { x: -12.6, y: 5, z: 2479, text: 'Two ends. This one is good. The one round the corner is marked NO GOOD, in red, and I have put it in three times by mistake. It goes back to the beginning.' },
  { x: -3.4, y: 3, z: 2498, text: 'He sits on the wall for eleven seconds and does not say anything, and then she sits down next to him. That was all it was. It was the best thing in it. It is in the bin on the left.' },
  { x: 2.8, y: 3, z: 2519, text: 'Three of them, one after another. When it lifts its chin it is going to. Count, and go when it has come down, and do not stop to be pleased about it.' },
  { x: 5.6, y: 3, z: 2587.6, text: 'I did not cut it. I would like that written down somewhere. I left the room, and when I came back it was twenty-two minutes.' },
  { x: -31, y: 3.6, z: 2497.8, text: 'EPISODE 14, SCENE 9. CUT. He asks whether anybody has seen his friend, and nobody says anything, and you can hear a clock. I was told that it slowed things down.' });
areas.push({ name: 'Take One', x0: -10, x1: 10, z0: 2426, z1: 2470 }, { name: 'The Splices', x0: -16, x1: 14, z0: 2461, z1: 2487 }, { name: 'Scene Nine', x0: -34, x1: -28, z0: 2494, z1: 2504 }, { name: 'The Trims', x0: -16, x1: 16, z0: 2494, z1: 2520 }, { name: 'The Joiners', x0: -9, x1: 9, z0: 2568.2, z1: 2589 }, { name: 'The Last Reel', x0: -17, x1: 17, z0: 2590.2, z1: 2624 });
