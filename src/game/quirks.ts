// What each of them does that nobody else does, and how each of them goes about it. The answer's different every time,
// and it's always on the floor, or on the end of what they're holding, in good time.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { BEAT, type Kind } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';
import type { Move } from './moves';

const V = new THREE.Vector3(), wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** How they carry on in between. */
export interface Habit { /** Holds it, this often, for this much longer. You have to watch the glint. */ late?: [number, number]; /** In, hits you, and off again. */ run?: boolean; /** Won't go first, for as long as he can stand it. */ wait?: number; /** Does more of whatever's been working. */ learn?: boolean; /** Everything in order, and then again from the top. */ order?: string[]; /** Can't help himself, if he's caught you. */ show?: string; /** Hardly stops. */ press?: number }
export const HABITS: Partial<Record<Kind, Habit>> = {
  rule: { late: [0.35, 0.34], wait: 2.2 }, slate: { press: 0.55, late: [0.2, 0.3] }, sitter: { late: [0.4, 0.3], wait: 1.6 }, eight: { run: true }, phone: { press: 0.6 }, king: { show: 'KNEEL' }, poser: { show: 'AND THAT IS HOW IT IS DONE' }, p2: { learn: true }, thaw: { press: 0.6 }, punch: { run: true }, dad: { show: 'GOT YOU' },
  teacher: { order: ['tap', 'duster', 'point', 'turn', 'lines', 'sums', 'dunces'] }, hands: { learn: true }, chair: { wait: 2 }, voice: { late: [0.35, 0.36] }, doubt: { learn: true, late: [0.25, 0.3] }, first: { learn: true }, lamp: { late: [0.25, 0.25] }, postmaster: { press: 0.85 } };

// --- the floor
/** 0: a ring you want to be in. 1: stripes. 2: a slice. 3: lies. */
export type Shape = 0 | 1 | 2 | 3;
/** Is it going to get you there? The shader on the floor's the same sum. */
export function danger(k: Shape, p: readonly number[], q: readonly number[], x: number, z: number): boolean {
  const dx = x - p[0], dz = z - p[1], r = Math.hypot(dx, dz); if (k === 0) return r < p[2] || r > p[3]; if (k === 1) { const i = Math.floor((dx * p[3] - dz * p[2]) / q[0] + 0.5); return (((i - q[1]) % q[2]) + q[2]) % q[2] === 0; } if (k === 2) return r < q[0] && Math.abs(wrap(Math.atan2(dx, dz) - p[2])) < p[3];
  return Math.hypot(x - p[0], z - p[1]) > q[2] && Math.hypot(x - p[2], z - p[3]) > q[2] && Math.hypot(x - q[0], z - q[1]) > q[2];
}
const FRAG = `uniform vec4 p, q; uniform float k, s, tm, hot, lie; varying vec2 w;
float bad(vec2 v){ vec2 d=v-p.xy; float r=length(d);
 if(k<.5) return min(1., step(r,p.z)+step(p.w,r));
 if(k<1.5){ float i=floor((d.x*p.w-d.y*p.z)/q.x+.5); return 1.-step(.5,mod(i-q.y+.01,q.z)); }
 if(k<2.5){ float a=atan(d.x,d.y)-p.z; a=atan(sin(a),cos(a)); return step(r,q.x)*step(abs(a),p.w); }
 return step(q.z,length(v-p.xy))*step(q.z,length(v-p.zw))*step(q.z,length(v-q.xy)); }
void main(){ float b=bad(w), e=0.; vec2 o=vec2(.09,0.); if(abs(bad(w+o)-b)+abs(bad(w-o)-b)+abs(bad(w+o.yx)-b)+abs(bad(w-o.yx)-b)>.1) e=1.;
 float h=step(.5,fract((w.x+w.y)*1.15+tm*.35)); float fill=(.2+.34*s*s)*(.5+.5*h)+hot*.45; vec3 red=vec3(1.,.07,.04), mint=vec3(.3,1.,.82);
 if(lie>.5){ fill*=.0; b=1.-b; fill=b*(.16+.16*h); gl_FragColor=vec4(mix(vec3(.05,.03,.08),red,e), max(fill*1.6,e*.95)); if(hot>.01) gl_FragColor=vec4(red,(1.-b)*hot*.6); return; }
 gl_FragColor=vec4(mix(red,mint,e*(1.-b)), max(b*fill, e*.95)); }`;
interface Patch { k: Shape; p: number[]; q: number[]; t: number; wait: number; dmg: number; by: Enemy; y: number; m: THREE.Mesh; u: Record<string, THREE.IUniform>; fired: boolean; /** Moves about, or goes off more than the once. */ tick?: (o: Patch, dt: number) => void }
interface Ball { m: THREE.Mesh; x: number; z: number; y: number; v: number; back: boolean; n: number; t: number; dmg: number; by: Enemy }
export const RALLY = { v: 6.4, up: 1.7, r: 0.95, post: 0.42 }, CORD = { near: 3.4, far: 13 }, PARCEL = { t: 4.4, r: 3.3, post: 0.4, hp: 0.05 };
export const NAMES = ['marks', 'gauge', 'spill', 'bull', 'stance', 'spot', 'tether', 'quarters', 'bars', 'grab', 'parcel', 'rally', 'lap', 'backstep', 'under', 'lie', 'eye', 'burst'] as const;
export type Quirk = (typeof NAMES)[number];

export class Quirks {
  private readonly patches: Patch[] = []; private ball: Ball | null = null; private parcel: { t: number; dmg: number; by: Enemy; beep: number } | null = null; private mask: { key: string; g: THREE.BufferGeometry } | null = null; private readonly turn = new Map<Enemy, number>(); private readonly score = new Map<string, number>(); private readonly gaze = new Map<Enemy, number>(); private crashed = false; private lit = 0;
  constructor(private readonly g: Game) {}
  clear(): void { for (const o of this.patches) this.off(o); this.patches.length = 0; if (this.ball) this.g.scene.remove(this.ball.m); this.ball = null; this.parcel = null; this.turn.clear(); this.score.clear(); this.gaze.clear(); }
  private off(o: Patch): void { this.g.scene.remove(o.m); (o.m.material as THREE.Material).dispose(); }
  /** The floor of wherever they are, and none of the walls. */
  private ground(by: Enemy): THREE.BufferGeometry {
    const { x, y, z } = by.s, key = `${by.s.k},${x},${z}`; if (this.mask?.key === key) return this.mask.g; this.mask?.g.dispose(); const S = 0.75, N = 28, pos: number[] = [], w = this.g.world; for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) { const x0 = x + i * S, z0 = z + j * S, f = w.floor(x0 + S / 2, z0 + S / 2, y + 0.4); if (Math.abs(f - y) > 0.3) continue; pos.push(x0, 0, z0, x0, 0, z0 + S, x0 + S, 0, z0, x0 + S, 0, z0, x0, 0, z0 + S, x0 + S, 0, z0 + S); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.mask = { key, g }; return g;
  }
  private lay(by: Enemy, k: Shape, p: number[], q: number[], wait: number, dmg: number, tick?: Patch['tick']): Patch {
    const u = { p: { value: new THREE.Vector4(...(p as [number, number, number, number])) }, q: { value: new THREE.Vector4(...([...q, 0, 0, 0, 0].slice(0, 4) as [number, number, number, number])) }, k: { value: k }, s: { value: 0 }, tm: { value: 0 }, hot: { value: 0 }, lie: { value: k === 3 ? 1 : 0 } };
    const m = new THREE.Mesh(this.ground(by), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, vertexShader: 'varying vec2 w; void main(){ vec4 a=modelMatrix*vec4(position,1.); w=a.xz; gl_Position=projectionMatrix*viewMatrix*a; }', fragmentShader: FRAG })); m.position.y = by.s.y + 0.09 + this.patches.length * 0.004; m.renderOrder = 4; m.frustumCulled = false; this.g.scene.add(m);
    const o: Patch = { k, p, q, t: 0, wait, dmg, by, y: by.s.y, m, u, fired: false, tick }; this.patches.push(o); this.g.audio.scratch(); return o;
  }
  private hit(o: { dmg: number; by: Enemy }, x: number, z: number, big = false): string { return this.g.player.take(o.dmg * this.g.hardDmg, 20, { x, z: z + 0.01 }, { red: true, by: o.by, big }); }
  private fire(o: Patch): void {
    const g = this.g, b = g.player.b; o.u.hot.value = 1; g.audio.thud(0.9); g.audio.play('titanCrush', 0.4, 1.1); g.fx.shake = Math.max(g.fx.shake, 0.35); for (let i = 0; i < 34; i++) { const x = o.by.s.x + (Math.random() - 0.5) * 20, z = o.by.s.z + (Math.random() - 0.5) * 20; if (danger(o.k, o.p, o.q, x, z)) g.fx.burst(V.set(x, o.y + 0.1, z), INK.red, 2, { speed: 1, up: 6, size: 0.09, life: 0.5 }); }
    if (Math.abs(b.y - o.y) < 2 && !g.player.dead && danger(o.k, o.p, o.q, b.x, b.z)) this.hit(o, b.x, b.z);
  }

  /** It's just landed: off it goes. */
  strike(e: Enemy, m: Move): boolean {
    const g = this.g, b = e.b, p = g.player.b, two = e.phase >= 2, dmg = m.dmg; switch (m.special as Quirk) {
      case 'marks': { const n = two ? 7 : 5; g.hint('marks', 'HE IS MARKING WHERE YOU HAVE BEEN'); for (let i = 0; i < n; i++) g.after(i * 0.36, () => { if (!e.alive || e.state === 'broken') return; g.pool2(p.x, b.y, p.z, 1.55, 1.15, dmg, e); g.audio.scratch(); }); return true; }
      case 'gauge': { g.hint('gauge', 'STAND WHERE IT IS MEASURED'); const l = [2.4, 5.2, 8], go = (not: number): number => { let i = Math.floor(Math.random() * 3); if (i === not) i = (i + 1) % 3; this.lay(e, 0, [b.x, b.z, l[i], l[i] + 2.6], [], 1.75, dmg); return i; }, was = go(-1); if (two) g.after(1.85, () => e.alive && e.state !== 'broken' && go(was)); return true; }
      case 'spill': { g.hint('spill', 'THEN WHERE IT WAS'); const a = e.yaw, n = two ? 4 : 2; for (let i = 0; i < n; i++) g.after(i * 1.05, () => { if (!e.alive || e.state === 'broken') return; const r = a + (i > 1 ? Math.PI / 2 : 0); this.lay(e, 1, [b.x, b.z, Math.sin(r), Math.cos(r)], [2.7, i % 2, 2], 1.3, dmg); }); return true; }
      case 'quarters': { g.hint('quarters', 'FOLLOW IT ROUND'); const n = two ? 5 : 4, d = Math.random() < 0.5 ? -1 : 1, a = Math.atan2(p.x - b.x, p.z - b.z), x = b.x, z = b.z; for (let i = 0; i < n; i++) g.after(i * 0.62, () => { if (e.alive && e.state !== 'broken') this.lay(e, 2, [x, z, a + (d * i * Math.PI) / 2, Math.PI / 4], [22], 1.12, dmg); }); return true; }
      case 'bars': { g.hint('bars', 'ONE. TWO. THREE. FOUR.'); const q = BEAT / (two ? 1.2 : 1), n = two ? 8 : 4, a = e.yaw, d = Math.random() < 0.5 ? 1 : 3; for (let i = 0; i < n; i++) g.after(i * q * 2, () => { if (!e.alive || e.state === 'broken') return; this.lay(e, 1, [e.s.x, e.s.z, Math.sin(a), Math.cos(a)], [2.6, (i * d) % 4, 4], q * 2.4, dmg); g.audio.pluck(0.6, [0, 4, 7, 12][i % 4]); }); return true; }
      case 'under': { g.hint('under', 'GET UNDER IT'); this.lay(e, 0, [b.x, b.z, 0, 5.6], [], 2, dmg); if (two) g.after(1.9, () => { if (e.alive && e.state !== 'broken') this.lay(e, 0, [b.x, b.z, 5, 99], [], 1.25, dmg); }); return true; }
      case 'burst': this.lay(e, 0, [b.x, b.z, 4.4, 99], [], 0.95, dmg); return true;
      case 'lie': { g.hint('lie', 'IT IS LYING TO YOU'); const go = (): void => { const a = Math.random() * 6.28, c: number[] = []; for (let i = 0; i < 3; i++) { let r = 2.6 + i * 1.5, x = 0, z = 0; for (; r > 0.4; r -= 0.6) { x = p.x + Math.sin(a + i * 2.1) * r; z = p.z + Math.cos(a + i * 2.1) * r; if (Math.abs(g.world.floor(x, z, b.y + 0.4) - b.y) < 0.4) break; } c.push(x, z); } this.lay(e, 3, c.slice(0, 4), [c[4], c[5], 1.75], 2.2, dmg); }; go(); if (two) g.after(2.35, () => e.alive && e.state !== 'broken' && go()); return true; }
      case 'eye': { g.hint('eye', 'STAY IN THE EYE OF IT'); const r = two ? 2.7 : 3.2, d = Math.random() * 6.28, v = two ? 3.1 : 2.5; let vx = Math.sin(d) * v, vz = Math.cos(d) * v, next = 1.7; g.audio.gust(5, 0.5); this.lay(e, 0, [p.x, p.z, 0, r], [], two ? 6.6 : 5.4, dmg * 0.42, (o, dt) => { if (o.t > 0.9) { const nx = o.p[0] + vx * dt, nz = o.p[1] + vz * dt; if (Math.abs(g.world.floor(nx + vx * 0.7, nz, o.y + 0.4) - o.y) > 0.4 || Math.abs(nx - e.s.x) > 10) vx = -vx; else o.p[0] = nx; if (Math.abs(g.world.floor(nx, nz + vz * 0.7, o.y + 0.4) - o.y) > 0.4 || Math.abs(nz - e.s.z) > 10) vz = -vz; else o.p[1] = nz; } o.u.s.value = Math.max(0, 1 - (next - o.t)); if (o.t >= next && o.t < o.wait - 0.3) { next += 0.95; this.fire(o); } }); return true; }
      case 'spot': { g.hint('spot', 'KEEP OUT OF THE LIGHT'); this.lit = 0; const v = two ? 4.1 : 3.5, x = b.x + Math.sin(e.yaw) * 2, z = b.z + Math.cos(e.yaw) * 2; this.lay(e, 0, [x, z, 1.75, 99], [], two ? 5 : 4, 0, (o, dt) => { const q = g.player.b, dx = q.x - o.p[0], dz = q.z - o.p[1], d = Math.hypot(dx, dz), f = Math.min(1, o.t / 0.7); if (d > 0.1) { o.p[0] += (dx / d) * Math.min(d, v * f * dt); o.p[1] += (dz / d) * Math.min(d, v * f * dt); } const on = d < 1.75; this.lit = on ? this.lit + dt : Math.max(0, this.lit - dt * 2); o.u.s.value = Math.min(1, this.lit / 0.7); if (Math.random() < dt * 30) g.fx.mote(V.set(o.p[0] + (Math.random() - 0.5) * 2.4, o.y + 0.1, o.p[1] + (Math.random() - 0.5) * 2.4).clone(), INK.orange, 2.4, 0.05, 0.6); if (this.lit > 0.7 && o.t > 1) { this.lit = -9; o.wait = Math.min(o.wait, o.t + 0.35); g.fx.burst(V.set(q.x, o.y + 0.5, q.z), INK.orange, 40, { speed: 4, up: 4, size: 0.09 }); g.audio.play('zap', 0.7, 0.8); this.hit({ dmg, by: e }, q.x, q.z); } }); return true; }
      case 'rally': this.pitch(e, m); return true;
      case 'parcel': if (e.dist() < 15 && !g.player.dead) { this.parcel = { t: PARCEL.t, dmg, by: e, beep: 0 }; g.hud.quip('URGENT'); g.hint('parcel', 'TAKE IT BACK TO HIM'); g.audio.play('pickup', 0.6, 0.6); g.audio.thud(0.7); } return true;
      case 'tether': { const d = e.dist(); if (d > CORD.near && d < CORD.far + 2) { const r = g.player.take(dmg * g.hardDmg, m.post, b, { red: true, by: e }); if (r !== 'safe') { g.player.push(Math.atan2(b.x - p.x, b.z - p.z), Math.min(20, d * 2.4)); g.hint('cord', 'GET IN CLOSE, BEFORE IT PULLS TIGHT'); } g.audio.clang(0.8, 0.7); g.audio.ring(0.6); } else if (d <= CORD.near) { g.hud.say('IT WENT SLACK'); g.audio.pluck(0.6, -7); e.addPosture(e.maxPost * 0.32); } return true; }
      case 'stance': g.audio.play('whoosh', 0.3, 0.7); e.addPosture(e.maxPost * 0.1); g.hint('stood', 'NOW'); return true;
      case 'bull': case 'grab': case 'lap': this.crashed = false; return true;
      case 'backstep': g.fx.shock(b.x, b.y, b.z, 3.8, INK.red, 0.35); g.audio.play('whoosh', 0.7, 1.2); return true;
    } return false;
  }
  /** While he's at it. */
  during(e: Enemy, m: Move, t: number, dt: number): void {
    const g = this.g, b = e.b, p = g.player.b, to = Math.atan2(p.x - b.x, p.z - b.z), d = e.dist(), step = (a: number, v: number): number => { const x = b.x, z = b.z, sx = Math.sin(a), sz = Math.cos(a); if (g.world.floor(b.x + sx * (v + b.r + 0.3), b.z + sz * (v + b.r + 0.3), b.y) < b.y - 1) return 0; g.world.slide(b, sx * v, sz * v); return (b.x - x) * sx + (b.z - z) * sz; };
    if (m.special === 'bull') {
      if (t < m.wind) { if (Math.random() < dt * 20) g.fx.burst(V.set(b.x - Math.sin(e.yaw), b.y + 0.1, b.z - Math.cos(e.yaw)), INK.paper, 2, { speed: 2, up: 2, size: 0.09, life: 0.5 }); return; } if (this.crashed || t < m.hit || t > m.hit + 1.7) return; const v = 12.5 * dt, went = step(e.yaw, v); if (Math.random() < 0.5) g.fx.burst(V.set(b.x, b.y + 0.1, b.z), INK.paper, 2, { speed: 2, up: 2, size: 0.1, life: 0.5 }); if (d < b.r + g.player.b.r + 0.75 && Math.abs(p.y - b.y) < 1.8 && !e.landedOn) { e.landedOn = true; this.hit({ dmg: m.dmg, by: e }, b.x, b.z, true); }
      if (went < v * 0.4 && t > m.hit + 0.12) { this.crashed = true; e.t = Math.max(e.t, m.end - 1.5); g.audio.play('titanCrush', 1, 0.7); g.audio.thud(1.2); g.fx.shake = Math.max(g.fx.shake, 0.9); g.fx.shock(b.x, b.y, b.z, 5, INK.paper, 0.4); g.fx.burst(e.head(V), INK.paper, 50, { speed: 6, size: 0.1, floor: b.y }); g.hud.say('STRAIGHT INTO THE WALL'); e.addPosture(e.maxPost * 0.5); } else if (t > m.hit + 1.66) e.t = Math.max(e.t, m.end - 0.5);
    } else if (m.special === 'tether') { if (t > 0.35 && t < m.hit) { const at = e.head(new THREE.Vector3()), k = Math.random(), sag = Math.max(0, 1 - d / CORD.far) * 1.2; for (let i = 0; i < 5; i++) { const f = (i + k) / 5; g.fx.mote(V.set(at.x + (p.x - at.x) * f, at.y + (p.y + 1.1 - at.y) * f - Math.sin(f * Math.PI) * sag, at.z + (p.z - at.z) * f).clone(), d <= CORD.near ? INK.mint : INK.red, 0, 0.07, 0.12); } if (t - dt <= 0.35 || Math.floor(t * 3) !== Math.floor((t - dt) * 3)) { g.fx.disc(b.x, b.y, b.z, CORD.near, INK.mint, 0.4); g.audio.pluck(0.25, Math.round(t * 5)); } } }
    else if (m.special === 'stance') { if (t > 0.2 && t < m.hit && Math.floor(t * 2.6) !== Math.floor((t - dt) * 2.6)) { g.fx.glint(e.edge(), '#9fe8ff', 1.5); g.fx.disc(b.x, b.y, b.z, b.r + 1.1, INK.blue, 0.3); g.audio.tone(1320, 1300, 0.12, 0.03, 'sine'); } if (t - dt <= 0.2 && t > 0.2) g.hint('stance', 'WAIT FOR IT TO COME DOWN'); }
    else if (m.special === 'lap') { if (t < m.wind * 0.86) { const a = Math.atan2(b.x - p.x, b.z - p.z), want = 5.4, go = a + (Math.PI / 2) * (e.hand || 1), out = Math.max(-1, Math.min(1, (want - d) * 0.8)); const dir = Math.atan2(Math.sin(go) + Math.sin(a) * out, Math.cos(go) + Math.cos(a) * out); if (step(dir, 9.4 * dt) < 9.4 * dt * 0.3) e.hand = -(e.hand || 1); e.yaw = dir; if (Math.random() < dt * 24) g.fx.mote(V.set(b.x, b.y + 0.6 + Math.random() * 2, b.z).clone(), INK.blue, 1, 0.08, 0.5); } else if (t < m.hit - 0.2) e.yaw += wrap(to - e.yaw) * Math.min(1, dt * 16); }
    else if (m.special === 'backstep' && t > m.hit && t < m.hit + 0.42) step(to + Math.PI, (17 - (t - m.hit) * 26) * dt);
  }
  /** You've hit him, and he was waiting for it. True if that's all that came of it. */
  struck(e: Enemy, m: Move, shot: boolean): boolean {
    if (m.special !== 'stance' || shot || e.t < 0.25 || e.t > m.hit) return false; const g = this.g, at = e.edge(); g.audio.clang(1, 1.3); g.audio.pluck(0.5, 12); g.fx.glint(at, '#9fe8ff', 3); g.fx.burst(at, INK.paper, 26, { speed: 6, size: 0.05 }); g.stop(0.08); g.player.push(Math.atan2(g.player.b.x - e.b.x, g.player.b.z - e.b.z), 3); g.hint('stance2', 'HE WAS WAITING FOR THAT'); e.now('answer'); return true;
  }
  /** Got hold of him. */
  grabbed(e: Enemy): void { const g = this.g, p = g.player; if (p.dead) return; const a = Math.atan2(p.b.x - e.b.x, p.b.z - e.b.z) + Math.PI; p.b.y += 0.1; p.b.vy = 8.5; p.b.grounded = false; p.push(a, 13); g.audio.squawk(0.5); g.hint('grab', 'YOU CANNOT BLOCK A HUG'); g.fx.shake = Math.max(g.fx.shake, 0.6); }

  // --- the big snowball
  private pitch(e: Enemy, m: Move): void { const g = this.g; if (this.ball) g.scene.remove(this.ball.m); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#f4f8ff', roughness: 1, emissive: '#5a7fb0', emissiveIntensity: 0.35, flatShading: true })); s.castShadow = true; g.scene.add(s); this.ball = { m: s, x: e.b.x + Math.sin(e.yaw) * 2.2, z: e.b.z + Math.cos(e.yaw) * 2.2, y: e.b.y, v: RALLY.v, back: false, n: 0, t: 0, dmg: m.dmg, by: e }; g.hint('rally', 'HIT IT BACK'); g.audio.play('whoosh', 0.8, 0.5); }
  /** Somebody's swung at it. */
  bat(x: number, z: number, yaw: number, reach: number): boolean { const q = this.ball; if (!q || q.back || Math.hypot(q.x - x, q.z - z) > reach + 1.1 || Math.abs(wrap(Math.atan2(q.x - x, q.z - z) - yaw)) > 1.5) return false; q.back = true; q.t = 0; q.v += RALLY.up; const g = this.g; g.audio.thud(1); g.audio.clang(0.6, 0.8); g.stop(0.06); g.fx.burst(V.set(q.x, q.y + 1, q.z), INK.paper, 30, { speed: 5, size: 0.1 }); return true; }
  private roll(dt: number): void {
    const q = this.ball; if (!q) return; const g = this.g, to = q.back ? q.by.b : g.player.b, gone = (): void => { g.fx.burst(V.set(q.x, q.y + 0.9, q.z), INK.paper, 60, { speed: 6, size: 0.13, floor: q.y }); g.scene.remove(q.m); this.ball = null; }; q.t += dt; if (!q.by.alive || q.t > 6 || g.player.dead) { gone(); return; } const dx = to.x - q.x, dz = to.z - q.z, d = Math.hypot(dx, dz) || 1, R = RALLY.r + q.n * 0.1; q.x += (dx / d) * q.v * dt; q.z += (dz / d) * q.v * dt; q.m.position.set(q.x, q.y + R, q.z); q.m.scale.setScalar(R); q.m.rotateOnWorldAxis(V.set(dz / d, 0, -dx / d), (q.v * dt) / R);
    if (!q.back && d < R + 0.35) { g.player.take(q.dmg * g.hardDmg, 34, { x: q.x, z: q.z }, { by: q.by, big: true, shot: true }); gone(); return; } if (q.back && d < R + q.by.b.r + 0.3) { const need = q.by.phase >= 2 ? 2 : 1; if (++q.n >= need || q.by.state === 'broken') { g.audio.play('titanCrush', 0.8, 1); g.fx.shake = Math.max(g.fx.shake, 0.6); q.by.hurt(q.by.maxHp * 0.045, q.by.maxPost * RALLY.post, { x: q.x, z: q.z }, { shot: true }); g.hud.say('THAT WAS HIS'); gone(); } else { q.back = false; q.t = 0; q.v += RALLY.up; g.audio.thud(1); g.audio.clang(0.4, 0.6); } }
  }
  update(dt: number): void {
    const g = this.g, b = g.player.b, dead = g.player.dead; this.roll(dt);
    if (this.parcel) { const q = this.parcel; q.t -= dt; if (dead || !q.by.alive) this.parcel = null; else { if ((q.beep -= dt) < 0) { q.beep = 0.08 + q.t * 0.13; g.audio.tone(q.t < 1.2 ? 1500 : 1050, 1000, 0.05, 0.05, 'square'); g.fx.disc(b.x, b.y, b.z, PARCEL.r, INK.red, Math.min(0.2, q.beep)); } if (Math.random() < 0.6) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * 0.3, b.y + 2.1, b.z).clone(), INK.orange, 1.4, 0.07, 0.4); if (q.t <= 0) { this.parcel = null; const d = q.by.dist(); g.fx.shock(b.x, b.y, b.z, PARCEL.r, INK.red, 0.35); g.fx.burst(V.set(b.x, b.y + 0.8, b.z), INK.paper, 60, { speed: 8, size: 0.12, floor: b.y }); g.audio.play('explode', 0.8, 1); g.fx.shake = Math.max(g.fx.shake, 0.7); if (d < PARCEL.r + q.by.b.r) { q.by.hurt(q.by.maxHp * PARCEL.hp, q.by.maxPost * PARCEL.post, b, { shot: true }); g.hud.say('SIGNED FOR'); } this.hit(q, b.x, b.z); } } }
    for (let i = this.patches.length - 1; i >= 0; i--) { const o = this.patches[i]; o.t += dt; o.tick?.(o, dt); o.u.tm.value = g.time; (o.u.p.value as THREE.Vector4).set(o.p[0], o.p[1], o.p[2] ?? 0, o.p[3] ?? 0); if (!o.tick) o.u.s.value = Math.min(1, o.t / o.wait); o.u.hot.value = Math.max(0, (o.u.hot.value as number) - dt * 4); const stop = !o.by.alive || dead; if (!o.fired && !o.tick && !stop && o.t >= o.wait) { o.fired = true; this.fire(o); } if (stop || o.t > o.wait + (o.tick ? 0 : 0.28)) { this.off(o); this.patches.splice(i, 1); } }
  }

  // --- how they are about it
  /** What he'd rather, out of those. */
  prefer(e: Enemy, ok: Move[]): Move | null { const h = HABITS[e.s.k]; if (!h?.order) return null; const i0 = this.turn.get(e) ?? 0, n = h.order.length; for (let i = 0; i < n; i++) { const m = ok.find((q) => q.name === h.order![(i0 + i) % n]); if (m) { this.turn.set(e, i0 + i + 1); return m; } } return null; }
  /** One thing at a time: he lets it finish before he swings at you. */
  busy(e: Enemy): boolean { return this.patches.some((o) => o.by === e && !o.fired); }
  weigh(e: Enemy, m: Move): number { return HABITS[e.s.k]?.learn ? this.score.get(e.s.k + m.name) ?? 1 : 1; }
  /** How that went. */
  went(e: Enemy, m: Move, hit: boolean): void { const h = HABITS[e.s.k]; if (!h || !m.dmg) return; if (h.learn) { const k = e.s.k + m.name; this.score.set(k, Math.max(0.5, Math.min(2.4, (this.score.get(k) ?? 1) * (hit ? 1.5 : 0.8)))); } }
  /** Not yet. Not until you do. */
  holds(e: Enemy, dt: number): boolean { const h = HABITS[e.s.k]; if (!h?.wait) return false; const p = this.g.player; if (p.state === 'attack' || p.state === 'heal' || p.state === 'art') { this.gaze.set(e, 0); return false; } const t = (this.gaze.get(e) ?? 0) + dt; this.gaze.set(e, t); if (t < h.wait) return true; this.gaze.set(e, 0); return false; }
  /** For the bot: the nearest bit of floor that nothing's about to happen to. */
  get refuge(): { x: number; z: number; left: number } | null {
    const b = this.g.player.b; if (this.parcel) { const q = this.parcel.by.b, d = Math.hypot(q.x - b.x, q.z - b.z); return this.parcel.t < 2 && d > PARCEL.r ? { x: q.x + ((b.x - q.x) / d) * 2.6, z: q.z + ((b.z - q.z) / d) * 2.6, left: 1 } : null; }
    const l = this.patches.filter((o) => !o.fired && Math.abs(o.y - b.y) < 2), left = Math.min(...l.map((o) => (o.tick ? 0.8 : o.wait - o.t))), now = l.filter((o) => (o.tick ? 0.8 : o.wait - o.t) < left + 0.35), bad = (x: number, z: number): boolean => now.some((o) => danger(o.k, o.p, o.q, x, z)), edge = (x: number, z: number): boolean => bad(x, z) || bad(x + 0.4, z) || bad(x - 0.4, z) || bad(x, z + 0.4) || bad(x, z - 0.4); if (!now.length || !edge(b.x, b.z)) return null;
    for (let r = 0.5; r < 14; r += 0.5) for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r; if (!edge(x, z) && Math.abs(this.g.world.floor(x, z, b.y + 0.4) - b.y) < 0.4) return { x, z, left }; } return null;
  }
  get incoming(): number { const q = this.ball; return q && !q.back ? Math.hypot(q.x - this.g.player.b.x, q.z - this.g.player.b.z) : 99; }
}
