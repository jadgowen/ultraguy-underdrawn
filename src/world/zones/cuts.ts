// The Cutting Room. Everything that was taken out of him to make him fit: the pauses, mostly. It's all still on the floor.
// Take One -> through the splices, which come out somewhere else -> the Trims -> under the Joiners -> and the Last Reel.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, ports, s, shut, spawns } from '../kit';
inZone({ id: 'cuts', x0: -50, x1: 50, z0: 2108, z1: 2262 });
export const inCuts = (b: { z: number }): boolean => b.z > 2100 && b.z < 2275;
/** In front of the screen. */
export const SCREEN = { x: 0, y: 3, z: 2235, w: 17, d: 17 };

/** Two ends of film, taped together. Walk over one of them and you're at the other, and there wasn't anything in between. */
export interface Splice { id: string; at: [number, number, number]; to: [number, number, number]; yaw: number; /** Taped to the wrong bit. */ bad?: boolean }
export const splices: Splice[] = [];
type P = [number, number, number];
/** Both ways. Each end puts you down a stride and a half clear of the other. */
const join = (id: string, a: P, ay: number, b: P, by: number) => { const off = ([x, y, z]: P, yaw: number): P => [x + Math.sin(yaw) * 2.4, y, z + Math.cos(yaw) * 2.4]; splices.push({ id: id + 'a', at: a, to: off(b, by), yaw: by }, { id: id + 'b', at: b, to: off(a, ay), yaw: ay }); };
const strip = (x0: number, x1: number, y: number, z0: number, z1: number) => s('film', x0, x1, y - 0.24, y, z0, z1);

/** The joiners: a blade on an arm, and it comes down whether there's any film there or not. */
export const JOIN = { period: 3.4, warn: 1.3, down: 2.1, up: 2.6, half: 0.85 };
export const joiners: { z: number; at: number }[] = [{ z: 2199, at: 0 }, { z: 2202.6, at: 1.13 }, { z: 2206.2, at: 2.26 }];
export const joinAt = (j: { at: number }, t: number): { /** Up at 1, shut at 0. */ gap: number; warn: number; down: boolean } => { const J = JOIN, q = (((t - j.at) % J.period) + J.period) % J.period; return { warn: q > J.warn && q < J.down ? (q - J.warn) / (J.down - J.warn) : 0, down: q >= J.down && q < J.up, gap: q < J.warn ? 1 : q < J.down ? 1 + 0.12 * ((q - J.warn) / (J.down - J.warn)) : q < J.up ? 0 : Math.min(1, (q - J.up) / 0.6) }; };

s('dark', -10, 10, 2.2, 3, 2114, 2132); s('dark', -13, 13, DEEP, 12, 2113, 2114);
strip(-2, 2, 3, 2132, 2146); // which is as far as it goes
strip(-16, -12, 5, 2138, 2158); strip(-16, -4, 5, 2158, 2162); // and here there are two ends to choose from
strip(10, 14, 4, 2140, 2162);
strip(-34, -28, 3.6, 2170, 2180); // nobody was meant to see this bit
join('one', [0, 3, 2145], Math.PI, [-14, 5, 2139.2], 0); join('two', [-14, 5, 2156.6], Math.PI, [12, 4, 2141.2], 0); splices.push({ id: 'out', at: [-5, 5, 2160], to: [0, 3, 2119], yaw: 0, bad: true });
join('three', [12, 4, 2160.8], Math.PI, [0, 3, 2171.2], 0); join('trim', [-14.6, 3, 2194.6], Math.PI * 0.75, [-31, 3.6, 2171.2], 0);
for (const q of splices) ports.push({ at: q.at, to: q.to });
s('dark', -16, 16, 2.2, 3, 2170, 2196);
strip(-2.2, 2.2, 3, 2196, 2209); s('dark', -9, 9, 2.2, 3, 2209, 2217);
s('dark', -24, -2.2, DEEP, 13, 2217, 2218); s('dark', 2.2, 24, DEEP, 13, 2217, 2218); s('dark', -2.2, 2.2, 8.4, 13, 2217, 2218); s('dark', -2.2, 2.2, 2.2, 3, 2217, 2218);
s('dark', -17, 17, 2.2, 3, 2218, 2252); for (const [x0, x1, z0, z1] of [[-19, -17, 2217, 2254], [17, 19, 2217, 2254], [-19, 19, 2252, 2254]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });
for (const [x, z] of [[-9, 2178], [8.6, 2176], [10, 2189], [-6.4, 2188.6]]) s('none', x - 1.2, x + 1.2, 3, 4.5, z - 1.2, z + 1.2);

const R = Math.PI / 2;
pictures.push(
  { id: 'film', name: 'THE CUTTING ROOM', at: [-12, 3, 66], to: [0, 3, 2119], yaw: 0, hang: [-13.4, 5.9, 66], face: R, w: 3.8, h: 2.8, look: 'film', after: 'dragon', label: 'Watch it', text: 'A square of light on the wall, with nothing in it. You cannot find what is throwing it. Every now and again there is a scratch, and a hair.' },
  { id: 'filmback', name: 'VANISHING SQUARE', at: [0, 3, 2115.7], to: [-9.4, 3, 66], yaw: R, hang: [0, 5.8, 2114], face: 0, w: 3.8, h: 2.8, look: 'film', label: 'Leave before the end' });
fogs.push({ k: 'editor', box: shut('fog14', -2.2, 2.2, 3, 8.4, 2217.1, 2217.7), at: [0, 3, 2215.8], to: [0, 3, 2221.4], yaw: 0 });
lamps.push({ id: 'take1', name: 'TAKE ONE', x: 5, y: 3, z: 2120 }, { id: 'take2', name: 'THE TRIMS', x: 5, y: 3, z: 2173.6 }, { id: 'lastreel', name: 'THE LAST REEL', x: -5.6, y: 3, z: 2212.6 });
spawns.push(
  { k: 'outtake', x: 0, y: 3, z: 2128, yaw: 180, id: 'cu1' }, { k: 'clapper', x: 0, y: 3, z: 2138, yaw: 180, id: 'cu2' }, { k: 'outtake', x: -14, y: 5, z: 2150, yaw: 180, id: 'cu3' }, { k: 'clapper', x: -9, y: 5, z: 2160, yaw: -90, id: 'cu4' }, { k: 'outtake', x: 12, y: 4, z: 2151, yaw: 180, id: 'cu5' }, { k: 'clapper', x: 12, y: 4, z: 2156, yaw: 180, id: 'cu6' },
  { k: 'outtake', x: -4, y: 3, z: 2181, yaw: 180, id: 'cu7' }, { k: 'outtake', x: 4, y: 3, z: 2183, yaw: 180, id: 'cu8' }, { k: 'clapper', x: 12, y: 3, z: 2183, yaw: 200, id: 'cu9' }, { k: 'clapper', x: -11, y: 3, z: 2186, yaw: 160, id: 'cu10' }, { k: 'runner', x: 1, y: 3, z: 2191, yaw: 180, id: 'cu11' }, { k: 'outtake', x: -31, y: 3.6, z: 2177.4, yaw: 180, id: 'cu12' },
  { k: 'outtake', x: 4.4, y: 3, z: 2213, yaw: 180, id: 'cu13' }, { k: 'clapper', x: 0, y: 3, z: 2212, yaw: 180, id: 'cu14' },
  { k: 'editor', x: 0, y: 3, z: 2241, yaw: 180, id: 'editor' });
items.push(
  { id: 't30', kind: 'trinket', tr: 'leader', x: -32.6, y: 3.6, z: 2178.8 }, { id: 'cu_1', kind: 'shard', x: -29.4, y: 3.6, z: 2178.8 }, { id: 'cu_2', kind: 'ink', x: -8.6, y: 3, z: 2116, n: 3000 }, { id: 'cu_3', kind: 'cells', x: 14.8, y: 3, z: 2194.6 }, { id: 'cu_4', kind: 'bag', b: 'blue', n: 4, x: 8.6, y: 3, z: 2116 }, { id: 'cu_5', kind: 'bag', b: 'varnish', n: 3, x: 14.6, y: 3, z: 2172 }, { id: 'cu_6', kind: 'bag', b: 'filing', n: 6, x: 8, y: 3, z: 2216 }, { id: 'cu_7', kind: 'ink', x: -14.8, y: 3, z: 2172, n: 2200 });
notes.push(
  { x: -4, y: 3, z: 2119.6, text: 'It has to be twenty-two minutes. It was thirty-one. Nobody told me which nine to take out. They said that I would know.' },
  { x: 1.4, y: 3, z: 2142.6, text: 'Where there is tape, it goes on somewhere else. You will not feel anything. That is how you know it has been done properly.' },
  { x: -12.6, y: 5, z: 2155, text: 'Two ends. This one is good. The one round the corner is marked NO GOOD, in red, and I have put it in three times by mistake. It goes back to the beginning.' },
  { x: -3.4, y: 3, z: 2174, text: 'He sits on the wall for eleven seconds and does not say anything, and then she sits down next to him. That was all it was. It was the best thing in it. It is in the bin on the left.' },
  { x: 2.8, y: 3, z: 2195, text: 'Three of them, one after another. When it lifts its chin it is going to. Count, and go when it has come down, and do not stop to be pleased about it.' },
  { x: 5.6, y: 3, z: 2215.6, text: 'I did not cut it. I would like that written down somewhere. I left the room, and when I came back it was twenty-two minutes.' },
  { x: -31, y: 3.6, z: 2173.8, text: 'EPISODE 14, SCENE 9. CUT. He asks whether anybody has seen his friend, and nobody says anything, and you can hear a clock. I was told that it slowed things down.' });
areas.push({ name: 'Take One', x0: -10, x1: 10, z0: 2114, z1: 2146 }, { name: 'The Splices', x0: -16, x1: 14, z0: 2137, z1: 2163 }, { name: 'Scene Nine', x0: -34, x1: -28, z0: 2170, z1: 2180 }, { name: 'The Trims', x0: -16, x1: 16, z0: 2170, z1: 2196 }, { name: 'The Joiners', x0: -9, x1: 9, z0: 2196.2, z1: 2217 }, { name: 'The Last Reel', x0: -17, x1: 17, z0: 2218.2, z1: 2252 });
