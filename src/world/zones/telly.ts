// The Television. Somebody left it on. Behind the Glass -> Studio Four -> Between Channels, where the rules are whatever's on
// -> and the weather, which was only supposed to be two minutes.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'telly', x0: -60, x1: 60, z0: 4290, z1: 4524 });
export const inTelly = (b: { z: number }): boolean => b.z > 4286 && b.z < 4532;
export const MAPP = { x: 0, y: 6, z: 4488, w: 20, d: 20 };
export const CHAN = { x0: -13, x1: 13, z0: 4410.4, z1: 4450, y: 3 };
export type Channel = 'film' | 'moon' | 'snow' | 'card';
/** What's on: how long for, and in what order. Nobody's got the remote. */
export const LISTINGS: { k: Channel; name: string; say: string }[] = [{ k: 'film', name: 'THE FILM', say: 'NORMAL SERVICE' }, { k: 'moon', name: 'THE MOON', say: 'YOU WEIGH HARDLY ANYTHING' }, { k: 'snow', name: 'NO SIGNAL', say: 'THEY CANNOT SEE YOU EITHER' }, { k: 'card', name: 'THE TEST CARD', say: 'PLEASE DO NOT ADJUST THEM' }];
export const PROGRAMME = 9;
export const channelAt = (t: number): { i: number; k: Channel; since: number; left: number } => { const u = ((t % (PROGRAMME * 4)) + PROGRAMME * 4) % (PROGRAMME * 4), i = Math.floor(u / PROGRAMME) % 4, since = u - i * PROGRAMME; return { i, k: LISTINGS[i].k, since, left: PROGRAMME - since }; };
export const inChan = (b: { x: number; z: number }): boolean => b.z > CHAN.z0 - 1 && b.z < CHAN.z1 + 1;
/** What's stood about in the studio. */
export const flats: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'flat' | 'sofa' | 'desk' | 'crate' }[] = [
  { x0: -11.6, x1: -6.4, z0: 4337.6, z1: 4338.1, h: 4.4, what: 'flat' }, { x0: -10.6, x1: -7.4, z0: 4335.2, z1: 4336.8, h: 1.1, what: 'sofa' }, { x0: 6.2, x1: 11.8, z0: 4346.6, z1: 4347.1, h: 4.4, what: 'flat' }, { x0: 7.4, x1: 10.6, z0: 4343.6, z1: 4345, h: 1.05, what: 'desk' }, { x0: -13.4, x1: -11, z0: 4352, z1: 4354.4, h: 1.5, what: 'crate' }, { x0: 11.4, x1: 13.8, z0: 4331, z1: 4333.4, h: 1.5, what: 'crate' }];
/** Sets that are on, in between: they're lit by whatever it is. x, z, how big, which way it's looking. */
export const sets: [number, number, number, number][] = [[-9.4, 4417.4, 1.5, 0.5], [9.6, 4422.8, 1.7, -0.6], [-8.8, 4432.6, 1.8, 0.8], [8.6, 4440.6, 1.5, -0.4], [-3.6, 4425.4, 1.1, 0.2], [3.8, 4435, 1.2, -0.2]];

s('studio', -10, 10, DEEP, 3, 4296, 4327); for (const k of [-1, 1]) s('backing', Math.min(k * 10, k * 12), Math.max(k * 10, k * 12), DEEP, 13, 4294, 4327); s('none', -12, 12, DEEP, 13, 4294, 4296); s('none', -12, 12, 13, 30, 4294, 4328.4);
for (const [z, w] of [[4327, 2.4], [4361, 2.2], [4450, 2]] as const) { for (const k of [-1, 1]) s('backing', Math.min(k * w, k * 18), Math.max(k * w, k * 18), DEEP, 13, z, z + 1.4); s('backing', -w, w, 7.6, 13, z, z + 1.4); s('studio', -w, w, DEEP, 3, z, z + 1.4); }
s('studio', -16, 16, DEEP, 3, 4328.4, 4361); for (const k of [-1, 1]) s('backing', Math.min(k * 16, k * 18), Math.max(k * 16, k * 18), DEEP, 13, 4328.4, 4361); s('none', -18, 18, 13, 30, 4328.4, 4410.4); for (const q of flats) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1);
s('tube', CHAN.x0, CHAN.x1, DEEP, 3, 4410.4, 4450); for (const k of [-1, 1]) s('backing', Math.min(k * 13, k * 15), Math.max(k * 13, k * 15), DEEP, 14, 4410.4, 4450); s('none', -15, 15, 14, 30, 4410.4, 4451.4); for (const [x, z, k] of sets) s('none', x - k * 0.9, x + k * 0.9, 3, 3 + k * 1.5, z - k * 0.62, z + k * 0.62);
s('studio', -8, 8, DEEP, 3, 4451.4, 4454); stairsZ(-3.4, 3.4, 4454, 4462, 3, 6, 10, 'studio'); for (const k of [-1, 1]) s('studio', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 4454, 4462); s('studio', -8, 8, DEEP, 6, 4462, 4466.6); for (const k of [-1, 1]) s('backing', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 15, 4451.4, 4466.6);
for (const k of [-1, 1]) s('backing', Math.min(k * 2.3, k * 22), Math.max(k * 2.3, k * 22), DEEP, 15, 4466.6, 4468); s('backing', -2.3, 2.3, 11.4, 15, 4466.6, 4468); s('studio', -2.3, 2.3, DEEP, 6, 4466.6, 4468); s('none', -22, 22, 15, 36, 4466.6, 4468);
s('mapsea', -20, 20, DEEP, 6, 4468, 4508); for (const [x0, x1, z0, z1] of [[-22, -20, 4468, 4510], [20, 22, 4468, 4510], [-22, 22, 4508, 4510]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false });

pictures.push(
  { id: 'telly', name: 'THE TELEVISION', at: [-6.3, 0, -21], to: [0, 3, 4300.4], yaw: 0, hang: [-7.6, 2.1, -21], face: Math.PI / 2, w: 3.1, h: 2.3, look: 'telly', after: 'punch', label: 'Sit too close to the television', text: 'A television, on legs. Somebody has left it on. It is not tuned to anything, and now and then, for a moment, it is. There is a dent in the carpet in front of it, about the size of a child.' },
  { id: 'tellyback', name: 'THE FRONT ROOM', at: [0, 3, 4298], to: [-4, 0, -21], yaw: Math.PI / 2, hang: [0, 5.6, 4296.5], face: 0, w: 4.2, h: 3.1, look: 'telly', label: 'Switch it off and go outside' });
fogs.push({ k: 'weather', box: shut('fog22', -2.3, 2.3, 6, 11.4, 4466.9, 4467.7), at: [0, 6, 4465], to: [0, 6, 4471.6], yaw: 0 });
lamps.push({ id: 'glass', name: 'BEHIND THE GLASS', x: 5, y: 3, z: 4301 }, { id: 'studio', name: 'STUDIO FOUR', x: 4.6, y: 3, z: 4358.4 }, { id: 'outlook', name: 'AND NOW THE WEATHER', x: -5, y: 6, z: 4463.6 });
spawns.push(
  { k: 'fuzz', x: -2, y: 3, z: 4322, yaw: 180, id: 'tv1' }, { k: 'fuzz', x: -4, y: 3, z: 4333, yaw: 180, id: 'tv2' }, { k: 'dolly', x: 5, y: 3, z: 4339, yaw: 200, id: 'tv3' }, { k: 'dolly', x: -8, y: 3, z: 4345, yaw: 150, id: 'tv4' }, { k: 'fuzz', x: 1, y: 3, z: 4349, yaw: 180, id: 'tv5' }, { k: 'fuzz', x: 10, y: 3, z: 4353, yaw: 200, id: 'tv6' },
  { k: 'fuzz', x: -4, y: 3, z: 4419, yaw: 180, id: 'tv7' }, { k: 'dolly', x: 5.6, y: 3, z: 4428, yaw: 190, id: 'tv8' }, { k: 'fuzz', x: -1, y: 3, z: 4432, yaw: 180, id: 'tv9' }, { k: 'dolly', x: -4, y: 3, z: 4443, yaw: 170, id: 'tv10' }, { k: 'fuzz', x: 3, y: 3, z: 4445.4, yaw: 180, id: 'tv11' },
  { k: 'weather', x: 0, y: 6, z: 4495, yaw: 180, id: 'weather' });
items.push(
  { id: 't38', kind: 'trinket', tr: 'aerial', x: 11.4, y: 3, z: 4447.6 }, { id: 'tv_1', kind: 'shard', x: -9, y: 3, z: 4339.6 }, { id: 'tv_2', kind: 'ink', x: 8.6, y: 3, z: 4324.8, n: 4400 }, { id: 'tv_3', kind: 'bag', b: 'cell', n: 3, x: 9, y: 3, z: 4349 }, { id: 'tv_4', kind: 'bag', b: 'match', n: 4, x: -14.4, y: 3, z: 4359 }, { id: 'tv_5', kind: 'cells', x: -11.4, y: 3, z: 4412.6 }, { id: 'tv_6', kind: 'ink', x: 6.4, y: 6, z: 4464.4, n: 4100 }, { id: 'tv_7', kind: 'bag', b: 'gilt', n: 3, x: -11.4, y: 3, z: 4446.6 });
notes.push(
  { x: -2.8, y: 3, z: 4315.4, text: 'Twenty-five to five, after the news for children. She sat this far from it. I told her that it was bad for her eyes. She said, that is you, Dad, you are on; and I said, no, that is him.' },
  { x: 2.8, y: 3, z: 4330.2, text: 'They only ever built the front of anything. There was a street, and a kitchen, and the bridge of a ship. If you leaned on a door you were in the car park. I felt entirely at home.' },
  { x: 6, y: 3, z: 4352, text: 'The last one was called THE LAST ONE, because I had run out of them. He gets to the top of the tower. He takes off his helmet. I had never drawn what was under it. I drew it for that.' },
  { x: 2.6, y: 3, z: 4412.8, text: 'Whatever is on, is on for nine seconds, and that is how things are. Then it is something else. You can wait for the one that you like. I spent about eleven years doing that.' },
  { x: -5.6, y: 3, z: 4438, text: 'It ran eight minutes over, that night. There had been a storm coming. They had to tell people. I do understand that they had to tell people.' },
  { x: -2.8, y: 6, z: 4463.8, text: 'So it goes, he puts up his hands to take the helmet off: and then there is a man in a brown suit, in front of a map, for eight minutes. And then it was the football. They never put it out again. She still asks me what he looked like.' },
  { x: 3, y: 6, z: 4465, text: 'He knew. You could see it. Somebody was talking in his ear the whole time, saying keep going, keep going. He said that it would be mainly fine. He was the only one out there, and he was crying.' });
areas.push({ name: 'Behind The Glass', x0: -10, x1: 10, z0: 4296, z1: 4327 }, { name: 'Studio Four', x0: -16, x1: 16, z0: 4328.4, z1: 4361 }, { name: 'Between Channels', x0: -13, x1: 13, z0: 4410.4, z1: 4450 }, { name: 'And Now The Weather', x0: -8, x1: 8, z0: 4451.4, z1: 4466.6 }, { name: 'The Map', x0: -20, x1: 20, z0: 4468, z1: 4508 });
