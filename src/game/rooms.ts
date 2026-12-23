// Who's still standing in each room. Empty one, and somebody hears about it; empty it for good, and it's yours.
import { INK } from '../render/ink';
import { areas, type Area, type Spawn, spawns, zones } from '../world/level';
import { areaId } from './atlas';
import { DEFS } from './moves';
import type { Enemy } from './enemy';
import type { Game } from './game';

const size = (a: Area): number => (a.x1 - a.x0) * (a.z1 - a.z0);
export const zoneAt = (x: number, z: number): string => zones.find((q) => q.id !== 'hub' && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1)?.id ?? 'hub';
/** The room somebody's in: the smallest that'll have them, and only out of the ones in the same place. */
export const roomAt = (x: number, z: number): number => { let best = -1; const id = zoneAt(x, z); areas.forEach((a, i) => { if (x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1 && (best < 0 || size(a) < size(areas[best])) && zoneAt((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2) === id) best = i; }); return best; };
/** Everybody who counts, room by room. It takes three to make a room of it. */
export const ROOMS: ReadonlyMap<number, Spawn[]> = (() => { const m = new Map<number, Spawn[]>(); for (const s of spawns) { if (DEFS[s.k].boss) continue; const i = roomAt(s.x, s.z); if (i < 0) continue; if (!m.has(i)) m.set(i, []); m.get(i)!.push(s); } for (const [i, l] of m) if (l.length < 3) m.delete(i); return m; })();
export const roomId = (i: number): string => areaId(areas[i]) || `x:${areas[i].name}`;
const placeOf = (i: number): string => zoneAt((areas[i].x0 + areas[i].x1) / 2, (areas[i].z0 + areas[i].z1) / 2);
/** All the rooms there are in there. */
export const roomsIn = (zone: string): number[] => [...ROOMS.keys()].filter((i) => placeOf(i) === zone);
/** Rooms big enough that somebody'd come and see. */
export const LOUD = 5;
/** Things that wouldn't come if you called: they're stuck down, or they're furniture. */
const DEAF = ['folio', 'bloom', 'still', 'crumb', 'ringer', 'dropcap', 'typer', 'dolly'];

export class Rooms {
  private left = new Map<number, Set<string>>(); private called = new Set<number>(); private worth = new Map<number, number>();
  constructor(private readonly g: Game) {}
  /** Everybody's back. */
  again(): void { this.left.clear(); this.called.clear(); this.worth.clear(); for (const [i, l] of ROOMS) this.left.set(i, new Set(l.map((s) => s.id))); }
  done(i: number): boolean { return this.g.save.cleared.includes(roomId(i)); }
  /** How many are left in the one he's stood in, if it's one that counts. */
  get here(): { n: number; of: number; done: boolean } | null { const b = this.g.player.b, i = roomAt(b.x, b.z), l = ROOMS.get(i); return l ? { n: this.left.get(i)?.size ?? 0, of: l.length, done: this.done(i) } : null; }
  fell(e: Enemy, ink: number): void {
    const id = e.s.id; if (!id) return; for (const [i, l] of this.left) if (l.delete(id)) { this.worth.set(i, (this.worth.get(i) ?? 0) + ink); if (l.size) return; if (!this.done(i) && !this.called.has(i) && ROOMS.get(i)!.length >= LOUD && this.call(i, l)) return; this.quiet(i); return; }
  }
  /** Somebody heard. */
  private call(i: number, l: Set<string>): boolean {
    this.called.add(i); const g = this.g, p = g.player.b, all = ROOMS.get(i)!, who = all.filter((s) => !DEAF.includes(s.k)); if (!who.length) return false;
    const at = all.filter((s) => { const d = Math.hypot(s.x - p.x, s.z - p.z); return d > 5 && d < 26 && Math.abs(s.y - p.y) < 2.5; }).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, g.reached < 5 ? 2 : all.length >= 9 ? 4 : 3); if (at.length < 2) return false;
    at.forEach((s, n) => { const id = `again:${i}:${n}`; l.add(id); g.after(1.5 + n * 0.45, () => { if (g.player.dead) return; g.fx.shock(s.x, s.y, s.z, 2.4, INK.red, 0.5); g.arrive({ ...who[(n * 2 + 1) % who.length], x: s.x, y: s.y, z: s.z, id, elite: n === 0 && all.length >= 7 }); }); for (let q = 0; q < 5; q++) { const a = q * 1.26, r = 0.9; g.fx.line(s.x - Math.sin(a) * r, s.z - Math.cos(a) * r, s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, s.y, 0.09, INK.red, 1.5 + n * 0.45); } });
    g.audio.scratch(); g.audio.toll(0.55); g.hud.say('SOMEBODY HEARD THAT'); return true;
  }
  private quiet(i: number): void {
    const g = this.g, s = g.save, p = g.player, a = areas[i], first = !this.done(i), ink = Math.round((this.worth.get(i) ?? 0) * (first ? 0.6 : 0.15)); if (p.flasks < p.maxFlasks) p.flasks++;
    if (!first) { g.after(1, () => { g.hud.say('QUIET AGAIN'); g.gain(ink); }); return; }
    s.cleared.push(roomId(i)); const zone = placeOf(i), all = roomsIn(zone), n = all.filter((q) => this.done(q)).length, whole = n === all.length; if (whole) s.kept++; g.persist();
    g.after(1.1, () => { if (p.dead) return; g.audio.toll(1.3); g.audio.play('checkpoint', 0.6, 0.9); g.fx.shock(p.b.x, p.b.y, p.b.z, 9, INK.orange, 0.9); g.fx.burst(p.chest(), INK.orange, 60, { speed: 5, size: 0.07, up: 3 }); g.hud.banner(a.name.toUpperCase(), 'gold small'); g.hud.item('NOBODY LEFT', `${ink.toLocaleString('en')} ink, a filing, and one more to drink. ${whole ? '' : `${n} of ${all.length} rooms in here are quiet.`}`); g.gain(ink); g.give('filing', 1); g.persist(); });
    if (whole) g.after(6.2, () => { if (p.dead) return; g.audio.toll(0.8); g.audio.play('powerUp', 0.7, 0.8); p.hp = p.ghost = p.maxHp; g.hud.item('A PAGE, KEPT', 'Every room in here is quiet. You will not be rubbed out of this one so easily: there is a little more of you, for good.'); g.give('filing', 2); g.give('gilt', 1); g.persist(); });
  }
}
