// The Television. Somebody left it on. Behind the Glass -> Studio Four -> Between Channels, where the rules are whatever's on
// -> and the weather, which was only supposed to be two minutes.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'telly', x0: -60, x1: 60, z0: 3498, z1: 3672 });
export const inTelly = (b: { z: number }): boolean => b.z > 3494 && b.z < 3680;
export const MAPP = { x: 0, y: 6, z: 3636, w: 20, d: 20 };
export const CHAN = { x0: -13, x1: 13, z0: 3558.4, z1: 3598, y: 3 };
export type Channel = 'film' | 'moon' | 'snow' | 'card';
/** What's on: how long for, and in what order. Nobody's got the remote. */
export const LISTINGS: { k: Channel; name: string; say: string }[] = [{ k: 'film', name: 'THE FILM', say: 'NORMAL SERVICE' }, { k: 'moon', name: 'THE MOON', say: 'YOU WEIGH HARDLY ANYTHING' }, { k: 'snow', name: 'NO SIGNAL', say: 'THEY CANNOT SEE YOU EITHER' }, { k: 'card', name: 'THE TEST CARD', say: 'PLEASE DO NOT ADJUST THEM' }];
export const PROGRAMME = 9;
export const channelAt = (t: number): { i: number; k: Channel; since: number; left: number } => { const u = ((t % (PROGRAMME * 4)) + PROGRAMME * 4) % (PROGRAMME * 4), i = Math.floor(u / PROGRAMME) % 4, since = u - i * PROGRAMME; return { i, k: LISTINGS[i].k, since, left: PROGRAMME - since }; };
export const inChan = (b: { x: number; z: number }): boolean => b.z > CHAN.z0 - 1 && b.z < CHAN.z1 + 1;
/** What's stood about in the studio. */
export const flats: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'flat' | 'sofa' | 'desk' | 'crate' }[] = [
  { x0: -11.6, x1: -6.4, z0: 3533.6, z1: 3534.1, h: 4.4, what: 'flat' }, { x0: -10.6, x1: -7.4, z0: 3531.2, z1: 3532.8, h: 1.1, what: 'sofa' }, { x0: 6.2, x1: 11.8, z0: 3542.6, z1: 3543.1, h: 4.4, what: 'flat' }, { x0: 7.4, x1: 10.6, z0: 3539.6, z1: 3541, h: 1.05, what: 'desk' }, { x0: -13.4, x1: -11, z0: 3548, z1: 3550.4, h: 1.5, what: 'crate' }, { x0: 11.4, x1: 13.8, z0: 3527, z1: 3529.4, h: 1.5, what: 'crate' }];
/** Sets that are on, in between: they're lit by whatever it is. x, z, how big, which way it's looking. */
export const sets: [number, number, number, number][] = [[-9.4, 3565.4, 1.5, 0.5], [9.6, 3570.8, 1.7, -0.6], [-8.8, 3580.6, 1.8, 0.8], [8.6, 3588.6, 1.5, -0.4], [-3.6, 3573.4, 1.1, 0.2], [3.8, 3583, 1.2, -0.2]];

s('studio', -10, 10, DEEP, 3, 3504, 3523); for (const k of [-1, 1]) s('backing', Math.min(k * 10, k * 12), Math.max(k * 10, k * 12), DEEP, 13, 3502, 3523); s('none', -12, 12, DEEP, 13, 3502, 3504); s('none', -12, 12, 13, 30, 3502, 3524.4);
for (const [z, w] of [[3523, 2.4], [3557, 2.2], [3598, 2]] as const) { for (const k of [-1, 1]) s('backing', Math.min(k * w, k * 18), Math.max(k * w, k * 18), DEEP, 13, z, z + 1.4); s('backing', -w, w, 7.6, 13, z, z + 1.4); s('studio', -w, w, DEEP, 3, z, z + 1.4); }
s('studio', -16, 16, DEEP, 3, 3524.4, 3557); for (const k of [-1, 1]) s('backing', Math.min(k * 16, k * 18), Math.max(k * 16, k * 18), DEEP, 13, 3524.4, 3557); s('none', -18, 18, 13, 30, 3524.4, 3558.4); for (const q of flats) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1);
s('tube', CHAN.x0, CHAN.x1, DEEP, 3, 3558.4, 3598); for (const k of [-1, 1]) s('backing', Math.min(k * 13, k * 15), Math.max(k * 13, k * 15), DEEP, 14, 3558.4, 3598); s('none', -15, 15, 14, 30, 3558.4, 3599.4); for (const [x, z, k] of sets) s('none', x - k * 0.9, x + k * 0.9, 3, 3 + k * 1.5, z - k * 0.62, z + k * 0.62);
s('studio', -8, 8, DEEP, 3, 3599.4, 3602); stairsZ(-3.4, 3.4, 3602, 3610, 3, 6, 10, 'studio'); for (const k of [-1, 1]) s('studio', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 3602, 3610); s('studio', -8, 8, DEEP, 6, 3610, 3614.6); for (const k of [-1, 1]) s('backing', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 15, 3599.4, 3614.6);
for (const k of [-1, 1]) s('backing', Math.min(k * 2.3, k * 22), Math.max(k * 2.3, k * 22), DEEP, 15, 3614.6, 3616); s('backing', -2.3, 2.3, 11.4, 15, 3614.6, 3616); s('studio', -2.3, 2.3, DEEP, 6, 3614.6, 3616); s('none', -22, 22, 15, 36, 3614.6, 3616);
s('mapsea', -20, 20, DEEP, 6, 3616, 3656); for (const [x0, x1, z0, z1] of [[-22, -20, 3616, 3658], [20, 22, 3616, 3658], [-22, 22, 3656, 3658]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false });

pictures.push(
  { id: 'telly', name: 'THE TELEVISION', at: [10.7, 3, 52.3], to: [0, 3, 3508.4], yaw: 0, hang: [12, 5.1, 52.3], face: -Math.PI / 2, w: 3.1, h: 2.3, look: 'telly', after: 'punch', label: 'Sit too close to the television', text: 'A television, on legs. Somebody has left it on. It is not tuned to anything, and now and then, for a moment, it is. There is a dent in the carpet in front of it, about the size of a child.' },
  { id: 'tellyback', name: 'VANISHING SQUARE', at: [0, 3, 3506], to: [9.4, 3, 52.3], yaw: -Math.PI / 2, hang: [0, 5.6, 3504.5], face: 0, w: 4.2, h: 3.1, look: 'telly', label: 'Switch it off and go outside' });
fogs.push({ k: 'weather', box: shut('fog22', -2.3, 2.3, 6, 11.4, 3614.9, 3615.7), at: [0, 6, 3613], to: [0, 6, 3619.6], yaw: 0 });
lamps.push({ id: 'glass', name: 'BEHIND THE GLASS', x: 5, y: 3, z: 3509 }, { id: 'studio', name: 'STUDIO FOUR', x: 4.6, y: 3, z: 3554.4 }, { id: 'outlook', name: 'AND NOW THE WEATHER', x: -5, y: 6, z: 3611.6 });
spawns.push(
  { k: 'fuzz', x: -2, y: 3, z: 3518, yaw: 180, id: 'tv1' }, { k: 'fuzz', x: -4, y: 3, z: 3529, yaw: 180, id: 'tv2' }, { k: 'dolly', x: 5, y: 3, z: 3535, yaw: 200, id: 'tv3' }, { k: 'dolly', x: -8, y: 3, z: 3541, yaw: 150, id: 'tv4' }, { k: 'fuzz', x: 1, y: 3, z: 3545, yaw: 180, id: 'tv5' }, { k: 'fuzz', x: 10, y: 3, z: 3549, yaw: 200, id: 'tv6' },
  { k: 'fuzz', x: -4, y: 3, z: 3567, yaw: 180, id: 'tv7' }, { k: 'dolly', x: 5.6, y: 3, z: 3576, yaw: 190, id: 'tv8' }, { k: 'fuzz', x: -1, y: 3, z: 3580, yaw: 180, id: 'tv9' }, { k: 'dolly', x: -4, y: 3, z: 3591, yaw: 170, id: 'tv10' }, { k: 'fuzz', x: 3, y: 3, z: 3593.4, yaw: 180, id: 'tv11' },
  { k: 'weather', x: 0, y: 6, z: 3643, yaw: 180, id: 'weather' });
items.push(
  { id: 't38', kind: 'trinket', tr: 'aerial', x: 11.4, y: 3, z: 3595.6 }, { id: 'tv_1', kind: 'shard', x: -9, y: 3, z: 3535.6 }, { id: 'tv_2', kind: 'ink', x: 8.6, y: 3, z: 3520.8, n: 4400 }, { id: 'tv_3', kind: 'bag', b: 'cell', n: 3, x: 9, y: 3, z: 3545 }, { id: 'tv_4', kind: 'bag', b: 'match', n: 4, x: -14.4, y: 3, z: 3555 }, { id: 'tv_5', kind: 'cells', x: -11.4, y: 3, z: 3560.6 }, { id: 'tv_6', kind: 'ink', x: 6.4, y: 6, z: 3612.4, n: 4100 }, { id: 'tv_7', kind: 'bag', b: 'gilt', n: 3, x: -11.4, y: 3, z: 3594.6 });
notes.push(
  { x: -2.8, y: 3, z: 3511.4, text: 'Twenty-five to five, after the news for children. She sat this far from it. I told her that it was bad for her eyes. She said, that is you, Dad, you are on; and I said, no, that is him.' },
  { x: 2.8, y: 3, z: 3526.2, text: 'They only ever built the front of anything. There was a street, and a kitchen, and the bridge of a ship. If you leaned on a door you were in the car park. I felt entirely at home.' },
  { x: 6, y: 3, z: 3548, text: 'The last one was called THE LAST ONE, because I had run out of them. He gets to the top of the tower. He takes off his helmet. I had never drawn what was under it. I drew it for that.' },
  { x: 2.6, y: 3, z: 3560.8, text: 'Whatever is on, is on for nine seconds, and that is how things are. Then it is something else. You can wait for the one that you like. I spent about eleven years doing that.' },
  { x: -5.6, y: 3, z: 3586, text: 'It ran eight minutes over, that night. There had been a storm coming. They had to tell people. I do understand that they had to tell people.' },
  { x: -2.8, y: 6, z: 3611.8, text: 'So it goes, he puts up his hands to take the helmet off: and then there is a man in a brown suit, in front of a map, for eight minutes. And then it was the football. They never put it out again. She still asks me what he looked like.' },
  { x: 3, y: 6, z: 3613, text: 'He knew. You could see it. Somebody was talking in his ear the whole time, saying keep going, keep going. He said that it would be mainly fine. He was the only one out there, and he was crying.' });
areas.push({ name: 'Behind The Glass', x0: -10, x1: 10, z0: 3504, z1: 3523 }, { name: 'Studio Four', x0: -16, x1: 16, z0: 3524.4, z1: 3557 }, { name: 'Between Channels', x0: -13, x1: 13, z0: 3558.4, z1: 3598 }, { name: 'And Now The Weather', x0: -8, x1: 8, z0: 3599.4, z1: 3614.6 }, { name: 'The Map', x0: -20, x1: 20, z0: 3616, z1: 3656 });
