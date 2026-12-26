// Who's down here, what they're shut behind, and how you get there. What's shut comes from the doors themselves, so this
// can't say one thing while they do another.
import { type Body, World } from '../world/collide';
import { areas, fogs, gates, type Kind, lamps, leaves, pictures, ports, scenery, solids, spawns, TILE, TURN, type Zone, zones } from '../world/level';

export interface Chapter { k: Kind; name: string; /** Not needed to finish. */ side?: boolean; /** The gate, or the picture, it's on the other side of. */ gate?: string; picture?: string; /** How you'd tell somebody. */ where: string; /** How Scratch would. */ say?: string }
export const CHAPTERS: Chapter[] = [
  { k: 'proof', name: 'Vanishing Square', where: 'Left out of Margin Court, as you face the gate, and along the ruled street. Up to the Terrace, right, over the ruler, and down inside the tower.' },
  { k: 'rule', name: 'The Bindery', gate: 'bind', where: 'The bound door in Margin Court: on your right, as you face the gate.' },
  { k: 'bleed', name: 'The Wash', gate: 'plug', where: 'Left out of Margin Court, as you face the gate, then left again off the ruled street. Pull the plug.' },
  { k: 'sitter', name: 'The Long Gallery', gate: 'gallery', where: 'The gilt doors straight ahead as you come up the stairs to the Terrace.', say: 'The Long Gallery is open. Gilt doors, straight on from the top of the Terrace stairs. The pictures look at you. One of them gets up.' },
  { k: 'slate', name: 'The Eraser Mill', gate: 'milldoor', where: 'The grille on your left as you come up the stairs to the Terrace.' },
  { k: 'phone', name: 'The Exchange', picture: 'phone', where: 'The telephone at the bottom of the tower, next to Vanishing Square. It is ringing.', say: 'Can you hear a telephone? It is at the bottom of the tower. I do not think it is for me.' },
  { k: 'maestro', name: 'The Score', picture: 'score', where: 'In the Long Gallery: the sheet of music on the wall of the first long room, among the portraits.', say: 'There is music coming from the Gallery, now that she has got down. It is only one person, and he has not got an instrument. I have been tapping my foot. I did not ask it to.' },
  { k: 'postmaster', name: 'Dead Letters', picture: 'post', where: 'The letterbox in the wall of the High Street: on your right, as you go in past the shutter at the far end of the ruled one.', say: 'You had letters, you know. Sacks of them. Nobody wrote back, and they had to go somewhere. There is a box in the wall on the High Street, just past the shutter. I would not put my hand in it.' },
  { k: 'king', name: 'The Pop-Up', picture: 'popup', where: 'The thick book in the Stacks, just inside the Bindery.', say: 'There is a book in the Stacks with its face to the wall. I think it was a present. It has started to rustle.' },
  { k: 'poser', name: 'The Toy Cupboard', picture: 'box', where: 'The cardboard box on the wall of the Back Bedroom, in the House: past the Kitchen, on your right as you go in. It has a window in it.', say: 'There is a box on the wall in the Back Bedroom, over in the House, with a window in it, and there used to be one of you in there. Now that the music has stopped I can hear him. He only knows seven things to say. He says them very nicely.' },
  { k: 'dragon', name: 'The Edge of the Map', picture: 'map', where: 'The map on the wall of the room at the top of the tower, over the telephone. It has been unfolded.', say: 'The map at the top of the tower has come unfolded. It goes on a good deal further than it did. There is something written at the far end, and I could not read it, because it was breathing.' },
  { k: 'editor', name: 'The Cutting Room', picture: 'film', where: 'The square of light on the wall of the Market, off the High Street: on the right-hand side, under a sign that says THE ELECTRIC.', say: 'Somebody has left a projector running in the Market. There is nothing in it. I sat and watched it for a while, and then it was later, and I do not know where the middle went.' },
  { k: 'thaw', name: 'The Snow Globe', picture: 'globe', where: 'The glass ball in the Attic, at the very top of the House, on the end wall. It is snowing in there.', say: 'You did a Christmas one. I found it up in the Attic, with the decorations, and it is still snowing. They built somebody in it, at the start. I do not think that you will like how it ends.' },
  { k: 'first', name: 'The Cathedral', where: 'Up the steps at the far end of Vanishing Square, and through the page.' },
  { k: 'eight', name: 'The Eighth Sheet', side: true, picture: 'mirror', where: 'The mirror on the wall of the room you woke up in.', say: 'I would not look in the mirror where you woke up. Not since he went. The one in it has started being early.' },
  { k: 'tween', name: 'The Flipbook', side: true, picture: 'flip', where: 'The flipbook on the wall of the Terrace, beside the top of the stairs: it is behind you as you come up. There is jumping.', say: 'There is a flipbook on the wall up on the Terrace. It is dry now. If you hold it still there is somebody in between the pages.' },
  { k: 'p2', name: 'The Cabinet', side: true, picture: 'arcade', where: 'The coin machine in the Market, off the High Street: straight across from where you come in, and to the left.', say: 'There is a machine in the Market, and it has started to play by itself. There was a game of you, for a bit. It took two. I do not think that anybody ever picked up the other stick.' },
  { k: 'goldfish', name: 'The Fish Tank', side: true, picture: 'tank', where: 'On the side in the Kitchen, in the House, on your right as you go in. The light over it is on. It opens once the Cabinet has been switched off.', say: 'There is a tank in the Kitchen, on the side. It was in the room where he drew. The fish is called Sunday. Be nice to him; he has had a lot on his mind, and then he has not.' },
  { k: 'punch', name: 'The Funnies', side: true, picture: 'funnies', where: 'The yard round the back of the Market: through the gap on the left-hand side. A newspaper, pasted up. It opens once the last of the letters has been signed for.', say: 'You were in the paper. Six days in black and white, and Sundays in colour. Somebody has pasted one up in the yard behind the Market. I never thought that they were funny, and I do not think that he did.' },
  { k: 'dad', name: 'The Fridge Door', side: true, picture: 'fridge', where: 'On the Landing, right behind where you came in. It hums. It opens once the snow has melted.', say: 'You came in through it, you know. On the Landing. You had your back to it the whole time. Go and look at what is stuck on it. Go and look at the one in the middle.' },
  { k: 'teacher', name: 'The Blackboard', side: true, picture: 'chalk', where: 'On the High Street, on your left as you go along it, just before the Market. It opens once the fish has been fed.', say: 'There is a blackboard up on the High Street. He told me about that, once. He was seven. He had drawn a horse on it, and somebody rubbed it out. I used to ask him for a horse. He always did me a crocodile.' },
  { k: 'weather', name: 'The Television', side: true, picture: 'telly', where: 'In the Front Room, in the House, on legs, against the far wall. It is on. It opens once the joke is over.', say: 'Somebody has left the television on in the Front Room. We never did see the end of you. It was the last one, and they put the weather on over it. I have wondered for thirty years what you looked like.' },
  { k: 'hands', name: 'After Lights Out', side: true, picture: 'lights', where: 'In the Back Bedroom, in the House: a bed sheet, pegged up on your left as you go in, with a light behind it. It opens once you have played with the one on the fridge.', say: 'There is a sheet up in the Back Bedroom. That is how he did it: with a torch, and his hands. He could not sing. He did the dog, and the bird, and the crocodile. Do not be frightened. I never was.' },
  { k: 'cut', name: 'The Paste-Up', side: true, picture: 'paste', where: 'A page, pinned up in the Market: on your right, just as you come in from the High Street. There is a hole in it, where somebody was going to go. It opens once the bell has gone for the end of the lesson.', say: 'There is a page up in the Market with a hole in it. It is your size. He was on nights at a magazine, when you had stopped; he used to cut the old ones up and make new ones. There were two of them that did it. I would not get in between them.' },
  { k: 'monday', name: 'The Mantelpiece', side: true, picture: 'hearth', where: 'In the Front Room, in the House: the fireplace, in the end wall. The fire has been lit. It opens once the weather has cleared up.', say: 'Somebody has lit the fire, in the Front Room. You can get up by the side of it, on to the mantelpiece, if you do not mind the clocks. We had a cat. I expect that she is about. I should tell you that you have got smaller, or she has not.' },
  { k: 'chair', name: 'Head Office', side: true, picture: 'lift', where: 'The lift, on Station Road, on the far side of the Market: on your right. It is going up. It opens once everybody has gone to sleep.', say: 'He had an appointment, once, about you. He bought a tie. It was on the fourteenth floor, and he was in there for six minutes. The lift is on Station Road. It has been waiting. I have got the letter that they sent him. I have never let him know that I have got it.' },
  { k: 'house', name: 'The Compendium', side: true, picture: 'games', where: 'In the Hall, just inside the House: a box of games, up on the wall, on its side, with its lid taped down. It opens once Monday has curled up.', say: 'I have found the compendium. It was in the Hall, under where the stairs go. It was for wet Sundays, and it was always a wet Sunday. We had to use you for the green one, because the green one had gone up the hoover. You always won. I do not think that you knew that you were playing.' },
  { k: 'voice', name: 'The Wireless', side: true, picture: 'radio', where: 'In the Kitchen, in the House, up on the wall on your left: the back of a wireless, with the board off. It is on. It opens once the page has gone to press.', say: 'You were on the wireless first. Did he tell you? Eleven weeks, on a Tuesday. There was no money for drawings. There was a man who said what you were doing, and another man who did your feet. It was in the Kitchen, and I used to sit under the table with my eyes shut, so that I could see you.' },
  { k: 'blimp', name: 'The Parade', side: true, picture: 'parade', where: 'At the very end of Station Road, on the far side of the Market: the one window that is not painted on. There is a band behind it. It opens once the meeting is over.', say: 'There was a parade. There was only the one. They had you made, out of balloon cloth, forty feet high, and he took me to see it, and the ears were wrong. He did not say anything. He held on to one of the ropes, the whole way, in the rain. I think that somebody has let go.' },
  { k: 'lamp', name: 'The Small Hours', side: true, gate: 'night', where: 'The dark door in the back corner of Margin Court: behind you and to the right, as you face the gate.', say: 'The dark door behind you is not stuck any more. It is always late, down there. Somebody has been left on.' },
  { k: 'doubt', name: 'The Other Side', side: true, where: 'The page by the pillar in the Cathedral. It wants its four torn corners back before it will turn. Number Nine, by the lamp in there, has an idea where they went.', say: 'There is a page by the pillar, in there. If you had all four of its corners you could turn it over. I do not know what is on the back. Neither does he.' },
];
export const chapterOf = (k: string): Chapter | undefined => CHAPTERS.find((c) => c.k === k);
/** Everybody who has to be down first. */
export function needs(c: Chapter): Kind[] {
  if (c.k === 'doubt') return ['first']; if (c.gate) return gates.find((g) => g.id === c.gate)!.after ?? []; if (c.picture) { const a = pictures.find((p) => p.id === c.picture)!.after; return a ? [a] : []; }
  const f = fogs.find((q) => q.k === c.k); return f?.needs ? CHAPTERS.map((q) => q.k).filter((k) => !f.needs!({ downed: CHAPTERS.map((q) => q.k).filter((q) => q !== k) })) : [];
}
export type State = 'done' | 'open' | 'shut';
export const stateOf = (c: Chapter, downed: readonly string[]): State => downed.includes(c.k) ? 'done' : needs(c).every((k) => downed.includes(k)) ? 'open' : 'shut';
/** What there is now that there wasn't before that one went down. */
export const opens = (k: Kind, downed: readonly string[]): Chapter[] => CHAPTERS.filter((c) => stateOf(c, downed) === 'open' && stateOf(c, downed.filter((q) => q !== k)) === 'shut');
/** Where to go next, if nobody's said. */
export const nextUp = (downed: readonly string[]): Chapter | undefined => { const o = CHAPTERS.filter((c) => stateOf(c, downed) === 'open'); return o.find((c) => !c.side) ?? o[0]; };
/** The door of it: what you'd be walking up to. */
export function doorOf(c: Chapter): [number, number, number] {
  if (c.gate) { const s = gates.find((g) => g.id === c.gate)!.shut!; return [s.x, s.y, s.z]; } if (c.picture) return pictures.find((p) => p.id === c.picture)!.at; return goalOf(c);
}
/** ...and the end of it: just this side of who's in there. */
export function goalOf(c: Chapter): [number, number, number] { if (c.k === 'doubt') return TURN.at; const f = fogs.find((q) => q.k === c.k); if (f) return f.at; const s = spawns.find((q) => q.k === c.k)!; return [s.x, s.y, s.z]; }

/** The level with nobody in it, to work out ways through. Gates that'd open if you asked count as open. */
export function plan(open: readonly string[], downed: readonly string[]): World {
  const w = new World(); for (const s of solids) w.add({ ...s }); w.add({ x0: TILE.x0, x1: TILE.x0 + TILE.n * TILE.size, z0: TILE.z0, z1: TILE.z0 + TILE.n * TILE.size, y0: 14, y1: TILE.y }); for (const l of leaves) w.add({ x0: l.x0, x1: l.x1, y0: l.y - 0.4, y1: l.y, z0: l.z0, z1: l.z1, hop: true });
  for (const p of scenery) if (!p.din) w.add({ x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1, z0: p.z0, z1: p.z1 }); for (const g of gates) w.add({ ...g.box, off: open.includes(g.id) || (!!g.after && g.after.every((k) => downed.includes(k))) }); for (const f of fogs) w.add({ ...f.box, off: downed.includes(f.k) }); return w;
}
export type P3 = [number, number, number];
const G = 0.5, key = (b: Body): number => ((Math.round(b.x / G) + 1000) * 32768 + Math.round(b.z / G) + 2000) * 64 + Math.round(b.y) + 16;
/** Walks outwards from somewhere until it gets where it's going, a bit at a time. If it can't (there's a jump in the way) it settles for as near as it got. */
export class Way {
  private readonly q: Body[] = []; private readonly from = new Map<number, number>(); private readonly at = new Map<number, Body>(); private i = 0; private best = 0; private bd = Infinity; private readonly z: Zone | undefined; done = false; /** It got there. */ got = false; path: P3[] = [];
  constructor(private readonly w: World, a: P3, private readonly to: P3 | null, private readonly downed: readonly string[]) { this.z = to ? zones.find((q) => q.id !== 'hub' && to[0] > q.x0 && to[0] < q.x1 && to[2] > q.z0 && to[2] < q.z1) : undefined; const b: Body = { x: a[0], y: a[1], z: a[2], vy: 0, r: 0.36, h: 1.7, grounded: true }; this.put(b, -1); }
  private put(b: Body, by: number): void {
    const k = key(b); if (this.at.has(k)) return; this.at.set(k, b); this.from.set(k, by); this.q.push(b); if (!this.to) return; const d = Math.hypot(b.x - this.to[0], b.z - this.to[2]) + Math.abs(b.y - this.to[1]) * 3 + (this.z && (b.x < this.z.x0 || b.x > this.z.x1 || b.z < this.z.z0 || b.z > this.z.z1) ? 5000 : 0); if (d < this.bd) { this.bd = d; this.best = k; } if (d < 1) this.got = true;
  }
  /** Somewhere else to start from as well. */
  also(p: P3): void { this.put({ x: p[0], y: p[1], z: p[2], vy: 0, r: 0.36, h: 1.7, grounded: true }, -1); }
  cells(): Iterable<Body> { return this.at.values(); }
  /** Goes on with it for so many milliseconds. True once there's an answer. */
  work(ms: number): boolean {
    const t = performance.now(); while (!this.done) {
      if (this.got || this.i >= this.q.length) { this.done = true; if (this.to) this.path = this.pull(); break; } const b = this.q[this.i++], k = key(b);
      for (const p of pictures) if ((!p.after || this.downed.includes(p.after)) && Math.hypot(p.at[0] - b.x, p.at[2] - b.z) < 1 && Math.abs(p.at[1] - b.y) < 1) this.put({ ...b, x: p.to[0], y: p.to[1], z: p.to[2] }, k);
      for (const p of ports) if (Math.hypot(p.at[0] - b.x, p.at[2] - b.z) < 0.9 && Math.abs(p.at[1] - b.y) < 1) this.put({ ...b, x: p.to[0], y: p.to[1], z: p.to[2] }, k);
      for (const [dx, dz] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const n = { ...b }; for (let i = 0; i < 2; i++) { this.w.slide(n, dx / 2, dz / 2); this.w.fall(n, 1 / 60); } for (let i = 0; i < 90 && !n.grounded && n.y > -7; i++) this.w.fall(n, 1 / 60); if (n.y >= -7) this.put(n, k); }
      if (this.i % 16 === 0 && performance.now() - t > ms) break;
    } return this.done;
  }
  reached(p: readonly number[], r = 1.3): boolean { for (const b of this.at.values()) if (Math.hypot(b.x - p[0], b.z - p[2]) < r && Math.abs(b.y - p[1]) < 1) return true; return false; }
  /** The way back from there, with the corners cut off it. */
  private pull(): P3[] {
    const l: Body[] = []; for (let k = this.best; k !== -1; k = this.from.get(k)!) l.push(this.at.get(k)!); l.reverse(); const out: P3[] = []; let i = 0; const clear = (a: Body, b: Body): boolean => { const n = { ...a }, d = Math.hypot(b.x - a.x, b.z - a.z), s = Math.max(1, Math.ceil(d / 0.2)); if (d > 14) return false; for (let j = 0; j < s; j++) { this.w.slide(n, (b.x - a.x) / s, (b.z - a.z) / s); this.w.fall(n, 1 / 30); if (Math.hypot(n.x - a.x - ((b.x - a.x) * (j + 1)) / s, n.z - a.z - ((b.z - a.z) * (j + 1)) / s) > 0.2 || !n.grounded) return false; } return Math.abs(n.y - b.y) < 0.6; };
    while (i < l.length - 1) { let j = i + 1; for (const s of [24, 16, 10, 6, 3]) if (i + s < l.length && clear(l[i], l[i + s])) { j = i + s; break; } const a = l[i], b = l[j], d = Math.hypot(b.x - a.x, b.z - a.z), n = d > 14 ? 1 : Math.max(1, Math.round(d / 0.5)); for (let m = 0; m < n; m++) { const f = m / n, x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, y = a.y + (b.y - a.y) * f, g = this.w.floor(x, z, y + 0.3); out.push([x, Number.isFinite(g) && Math.abs(g - y) < 1.2 ? g : y, z]); } i = j; } const e = l[l.length - 1]; if (e) out.push([e.x, e.y, e.z]); return out;
  }
}
/** The front of wherever they were: the far side of the picture, or the first lamp past the gate. */
export function wayIn(k: Kind): { to: P3; yaw: number; name: string } {
  const c = chapterOf(k)!, p = pictures.find((q) => q.id === c.picture); if (p) return { to: p.to, yaw: p.yaw, name: areas.find((a) => p.to[0] > a.x0 && p.to[0] < a.x1 && p.to[2] > a.z0 && p.to[2] < a.z1)?.name ?? c.name };
  const l = lamps.find((q) => q.id === ({ bind: 'stacks', gallery: 'hall', plug: 'outfall', milldoor: 'yard', night: 'hours' } as Record<string, string>)[c.gate ?? ''])  ?? lamps.find((q) => q.id === 'court')!; return { to: [l.x, l.y, l.z - 2.1], yaw: 0, name: areas.find((a) => l.x > a.x0 && l.x < a.x1 && l.z > a.z0 && l.z < a.z1)?.name ?? c.name };
}
/** Where the ink is, once they're gone: just inside, either side of the door, and you can see it from the far end. */
export function wayUp(k: Kind, side: 1 | -1 = 1): P3 { const f = fogs.find((q) => q.k === k)!; const [x, y, z] = f.to, s = Math.sin(f.yaw), c = Math.cos(f.yaw); return [x + s * 1.5 + c * 2.1 * side, y, z + c * 1.5 - s * 2.1 * side]; }
