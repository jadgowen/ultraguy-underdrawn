// The Flipbook: how he used to find out if somebody could run. Every page is the same room, a twenty-fourth of a second
// later, held up over nothing. It's all jumping: the Cover -> First Position -> the pages that turn -> Second Position ->
// up off the curled corner -> the Upper Pages -> up again -> the Last Page -> the End of the Reel.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'flip', x0: -34, x1: 34, z0: 694, z1: 852 });
const leaf = (x0: number, x1: number, y: number, z0: number, z1: number) => s('page', x0, x1, y - 0.4, y, z0, z1, { hop: true });
/** Pages that are only there for part of the time: `f` says which half of the flick they belong to. */
export interface Leaf { x0: number; x1: number; y: number; z0: number; z1: number; f: 0 | 1 }
export const leaves: Leaf[] = []; const turns = (f: 0 | 1, x0: number, x1: number, y: number, z0: number, z1: number) => void leaves.push({ f, x0, x1, y, z0, z1 });
export const FLICK = { period: 4, on: 0.62 };
/** Is it there; and how long until that changes. */
export const leafAt = (f: number, t: number): { on: boolean; left: number } => { const k = (((t / FLICK.period - f / 2) % 1) + 1) % 1, on = k < FLICK.on; return { on, left: ((on ? FLICK.on : 1) - k) * FLICK.period }; };
/** Corners that have curled up, and want to go flat. */
export interface Curl { x: number; y: number; z: number; r: number; v: number }
export const curls: Curl[] = [{ x: 6, y: 5, z: 778.4, r: 1.1, v: 14.4 }, { x: -12, y: 8.4, z: 790.4, r: 1.1, v: 14.6 }, { x: -20.2, y: 6, z: 786.4, r: 0.95, v: 12.6 }];
export const inFlip = (b: { z: number }): boolean => b.z > 690 && b.z < 880;
/** Where he turns up if he falls out of a page. */
export const REEL = { x: 0, y: 12, z: 831, h: 17 };

leaf(-6, 6, 3, 700, 714); s('page', -4.4, 4.4, 3, 9.4, 699.5, 700);
leaf(-2, 2, 3, 716.4, 720); leaf(1.4, 5, 3.8, 722.6, 726); leaf(-3, 1, 4.6, 728.4, 732);
leaf(-8, 8, 5, 734.4, 749);
turns(0, -1.6, 1.6, 5, 750.4, 753.6); turns(1, -1.6, 1.6, 5, 754.8, 758); turns(0, -1.6, 1.6, 5, 759.2, 762.4);
leaf(-9, 9, 5, 763.8, 780); leaf(-17, -13.2, 5.6, 769, 773);
turns(0, 11, 14, 5.6, 768, 771); turns(1, 15.6, 18.6, 6.1, 768, 771); leaf(20.4, 25, 6.5, 767, 772);
leaf(2.6, 9.6, 8.4, 781.4, 788); turns(0, -1, 1.8, 8.4, 783, 786); turns(1, -4.8, -2.2, 8.4, 783, 786); leaf(-17, -6, 8.4, 780, 792); leaf(-22.4, -18, 6, 784, 789);
leaf(-15, -8, 12, 793.8, 800); turns(0, -6.6, -3.6, 12, 796, 799); turns(1, -2.2, 0.8, 12, 799, 802); leaf(-7, 7, 12, 803.4, 813);
// the End of the Reel: one big page, stood up behind another
s('page', -24, -2.2, 6, 27, 813, 813.6); s('page', 2.2, 24, 6, 27, 813, 813.6); s('page', -2.2, 2.2, 17.4, 27, 813, 813.6);
s('page', -17, 17, 11, 12, 813.6, 848); for (const [x0, x1, z0, z1] of [[-19, -17, 813, 850], [17, 19, 813, 850], [-19, 19, 848, 850]]) s('none', x0, x1, DEEP, 27, z0, z1, { cam: false });
s('book', -7.4, -5.6, 5, 6.2, 735.2, 737); s('book', 6, 7.6, 5, 6.5, 765, 766.8);

pictures.push(
  { id: 'flip', name: 'THE FLIPBOOK', at: [69.8, 9, 60.2], to: [0, 3, 704], yaw: 0, hang: [69.8, 11.9, 58.62], face: 0, w: 3.6, h: 4.4, look: 'flip', after: 'bleed', text: 'A flipbook, hung up by its string. The pages are stuck together. Something has been spilt on it: something blue. She would know how to get it off.' },
  { id: 'flipback', name: 'THE TERRACE', at: [0, 3, 701.4], to: [69.8, 9, 62.4], yaw: 0, hang: [0, 6, 700], face: 0, w: 3.6, h: 4.4, look: 'hall' });
fogs.push({ k: 'tween', box: shut('fog7', -2.2, 2.2, 12, 17.4, 813.1, 813.6), at: [0, 12, 811.6], to: [0, 12, 816.6], yaw: 0 });
lamps.push({ id: 'flip', name: 'THE FLIPBOOK', x: 3.4, y: 3, z: 709 }, { id: 'reel', name: 'THE LAST PAGE', x: -4.4, y: 12, z: 809 });
spawns.push(
  { k: 'key', x: -3, y: 5, z: 744, yaw: 180, id: 'k1' }, { k: 'key', x: 4.4, y: 5, z: 746.4, yaw: 200, id: 'k2' }, { k: 'dart', x: 0, y: 5, z: 740, yaw: 180, id: 'k3' },
  { k: 'key', x: -6, y: 5, z: 772, yaw: 160, id: 'k4' }, { k: 'dart', x: 3, y: 5, z: 774, yaw: 180, id: 'k5' }, { k: 'dart', x: -3, y: 5, z: 777, yaw: 180, id: 'k6' }, { k: 'still', x: 7.6, y: 5, z: 770, yaw: -120, id: 'k7' }, { k: 'dart', x: 22.6, y: 6.5, z: 769.4, yaw: -90, id: 'k8' },
  { k: 'dart', x: 6, y: 8.4, z: 786, yaw: 180, id: 'k9' }, { k: 'key', x: -9, y: 8.4, z: 787, yaw: 90, id: 'k10' }, { k: 'key', x: -14, y: 8.4, z: 783, yaw: 90, id: 'k11' }, { k: 'dart', x: -11, y: 8.4, z: 784.6, yaw: 90, id: 'k12' }, { k: 'key', x: 4, y: 12, z: 806.4, yaw: 200, id: 'k13' },
  { k: 'tween', x: 0, y: 12, z: 838, yaw: 180, id: 'tween' });
items.push(
  { id: 'w5', kind: 'weapon', w: 'shears', x: -15.2, y: 5.6, z: 771 }, { id: 't22', kind: 'trinket', tr: 'curl', x: 23.6, y: 6.5, z: 769.6 }, { id: 'y1', kind: 'shard', x: -20.6, y: 6, z: 785 }, { id: 'y2', kind: 'bag', b: 'filing', n: 4, x: -7, y: 5, z: 747.6 }, { id: 'y3', kind: 'ink', x: -16, y: 8.4, z: 790.8, n: 1400 }, { id: 'y4', kind: 'bag', b: 'jar', n: 1, x: 8, y: 8.4, z: 782.6 }, { id: 'y5', kind: 'cells', x: 4, y: 3.8, z: 723.6 }, { id: 'y6', kind: 'bag', b: 'plane', n: 3, x: -14, y: 12, z: 799 }, { id: 't23', kind: 'trinket', tr: 'string', x: 5.8, y: 12, z: 811.6 });
notes.push(
  { x: -3.6, y: 3, z: 707, text: 'Twenty-four drawings for a second. It takes me a day. So he is alive for one second, and I am a day older. That seems about right.' },
  { x: -6.6, y: 5, z: 741, text: 'If you hold still, the pages turn without you. Go when it goes.' },
  { x: 1.6, y: 5, z: 766, text: 'The keys are the ones that matter: here he crouches, here he lands. Everything between is just getting there. Nobody will ever look at those.' },
  { x: 4.2, y: 8.4, z: 787, text: 'If the corner has curled up you can stand on it. Once.' },
  { x: -9, y: 12, z: 795.4, text: 'I drew the one between the crouch and the landing eleven hundred times. I do not think I ever gave him a name. He is only on the page while the rest of them are looking somewhere else.' });
areas.push({ name: 'The Flipbook', x0: -6, x1: 6, z0: 700, z1: 733 }, { name: 'First Position', x0: -8, x1: 8, z0: 734, z1: 749 }, { name: 'Second Position', x0: -9, x1: 9, z0: 763, z1: 780 }, { name: 'The Upper Pages', x0: -17, x1: 10, z0: 780.4, z1: 792 }, { name: 'The Last Page', x0: -7, x1: 7, z0: 803, z1: 812.9 }, { name: 'The End of the Reel', x0: -17, x1: 17, z0: 814.4, z1: 848 });
