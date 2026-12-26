// Who's down here. The drafts are an artist's wooden mannequins, never given faces; the rest are what was used on them.
import { Cord } from './cord';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import { bandsman, mace, obelus, twirler } from './march';
import { house, knave } from './parlour';
import { foley, voice } from './wireless';
import { Humanoid } from './humanoid';
import type { Bone } from './pose';
import type { WeaponId } from '../world/kit';
import { doll, fan, king } from './paper';
import { baton, fiddle, maestro } from './song';
import { fist, poser, tin } from './toy';
import { editor, outtake } from './reel';
import { p2 } from './coin';
import { mallet, postie, postmaster } from './mail';
import { carol } from './yule';
import { diver } from './fish';
import { bang, extra, punch as punchline } from './comic';
import { dad, stick as stickMan } from './wax';
import { dunce, teacher } from './class';
import { gluepot, ransom, snips } from './pasted';
import { bopeep } from './shelf';
import { clerk, member } from './suits';
import { fuzz, heroBrolly, weather } from './screen';
import { coat as gown } from './night';

type G = THREE.BufferGeometry;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const ell = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0): G => ni(new THREE.SphereGeometry(1, 14, 10).scale(rx, ry, rz).translate(x, y, z));
const cyl = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 8): G => ni(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z));
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => ni(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
const cone = (r: number, h: number, n: number, x = 0, y = 0, z = 0): G => ni(new THREE.ConeGeometry(r, h, n).translate(x, y, z));

/** A weapon in a hand: it points down its own -Y, on from the arm. `base`..`tip` is the part that cuts. */
export interface Weapon { /** It's on a lead. */ cord?: Cord; /** The part that swings after the rest of it. */ sway?: { g: THREE.Group; q: THREE.Quaternion; len: number }; /** The other one, in the other hand. */ twin?: { group: THREE.Group; base: THREE.Vector3; tip: THREE.Vector3 }; group: THREE.Group; base: THREE.Vector3; tip: THREE.Vector3; edge: InkMat }

function put(h: Humanoid, b: Bone, mat: InkMat, ...gs: G[]): void {
  const loose = gs.some((g) => g.attributes.cloth); if (loose) { for (const g of gs) if (!g.attributes.cloth) g.setAttribute('cloth', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); if (!h.cloths.some((c) => c.mat === mat)) h.cloths.push({ mat, bone: b, p: new THREE.Vector4(), v: new THREE.Vector4() }); }
  const m = new THREE.Mesh(mergeGeometries(gs), mat); m.castShadow = true; m.receiveShadow = true; if (loose) m.frustumCulled = false; h.bones[b].add(m); if (!h.mats.includes(mat)) h.mats.push(mat);
}
function weapon(h: Humanoid, side: 'L' | 'R', parts: [InkMat, G[]][], base: number, tip: number, edge: InkMat): Weapon {
  const g = new THREE.Group(); for (const [m, gs] of parts) { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); if (!h.mats.includes(m)) h.mats.push(m); }
  h.bones[`hand${side}`].add(g); return { group: g, base: new THREE.Vector3(0, -base, 0), tip: new THREE.Vector3(0, -tip, 0), edge };
}

const SQ = new THREE.Quaternion(), SQ2 = new THREE.Quaternion();
/** What's on the end of a cord gets there after the hand does, and goes on past it. */
export function sway(w: Weapon, dt: number, on: { pull: number; ground: number; who: { x: number; y: number; z: number; r: number; h: number } | null; aim?: THREE.Vector3; lag?: number } = { pull: 0, ground: -1e4, who: null }): void { w.cord?.update(dt, on.pull, on.ground, on.who, on.aim, on.lag); const s = w.sway; if (!s) return; w.group.getWorldQuaternion(SQ); if (dt > 0.5) s.q.copy(SQ); const lag = s.q.angleTo(SQ); s.q.slerp(SQ, Math.min(1, dt * 15)); if (lag > 1.5) s.q.slerp(SQ, 1 - 1.5 / lag); s.g.quaternion.copy(SQ2.copy(SQ).invert().multiply(s.q)); s.len += (1 + Math.min(0.32, lag * 0.35) - s.len) * Math.min(1, dt * 12); s.g.scale.set(1, s.len, 1); }
/** Where the cutting part of it is now. */
/** The outsides of it, from the palm it's in: enough of them to know what it'd touch. */
export function outsides(g: THREE.Group): THREE.Vector3[] {
  const all: THREE.Vector3[] = [], m = new THREE.Matrix4(); const go = (o: THREE.Object3D, up: THREE.Matrix4): void => { o.updateMatrix(); const w = m.clone().multiplyMatrices(up, o.matrix), a = (o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.attributes.position; if (a) for (let i = 0; i < a.count; i++) all.push(new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(w)); for (const c of o.children) go(c, w); }; go(g, new THREE.Matrix4());
  const lo = all.reduce((k, v) => Math.min(k, v.y), 1e9), hi = all.reduce((k, v) => Math.max(k, v.y), -1e9), N = 9, far = new Map<string, [number, THREE.Vector3]>(); for (const v of all) { const b = Math.min(N - 1, Math.floor(((v.y - lo) / (hi - lo + 1e-6)) * N)); for (const [k, d] of [['x', v.x], ['-x', -v.x], ['z', v.z], ['-z', -v.z], ['y', v.y], ['-y', -v.y]] as const) { const q = far.get(b + k); if (!q || d > q[0]) far.set(b + k, [d, v]); } } return [...new Set([...far.values()].map((q) => q[1]))];
}
export const edgeAt = (w: Weapon, v: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 => w.cord ? w.cord.at(v === w.tip ? 1 : 0.62, out) : (w.sway?.g ?? w.group).localToWorld(out.copy(v));
/** A telephone's handset, on its cord. */
function handset(h: Humanoid, side: 'L' | 'R', len: number, full: number, k: number, blk: InkMat, brass: InkMat, e: InkMat): Weapon {
  const w = weapon(h, side, [[brass, [cyl(0.03, 0.036, 0.26, 0, 0, 0)]]], len * 0.6, len + 0.3 * k, e), g = new THREE.Group(); w.group.add(g); w.cord = new Cord(w.group, g, len * 0.86, len * full, 0.013 * k, 0.2 * k); const lead = new THREE.Mesh(w.cord.geo, blk); lead.frustumCulled = false; lead.castShadow = true; w.group.add(lead);
  const add = (m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; x.position.y = len; g.add(x); if (!h.mats.includes(m)) h.mats.push(m); };
  const bow = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.27 * k, -len + 0.03, 0), new THREE.Vector3(0, -len - 0.02 + 0.2 * k, 0), new THREE.Vector3(0.27 * k, -len + 0.03, 0)); add(blk, ni(new THREE.TubeGeometry(bow, 12, 0.048 * k, 8)), ...[-1, 1].map((s) => ni(new THREE.CylinderGeometry(0.085 * k, 0.12 * k, 0.12 * k, 14).rotateZ(s * 0.22).translate(s * 0.29 * k, -len - 0.04 * k, 0)))); add(brass, ...[-1, 1].map((s) => ni(new THREE.TorusGeometry(0.1 * k, 0.014 * k, 5, 16).rotateX(Math.PI / 2).rotateZ(s * 0.22).translate(s * 0.3 * k, -len - 0.09 * k, 0)))); add(e, ...[-1, 1].map((s) => ni(new THREE.CylinderGeometry(0.075 * k, 0.075 * k, 0.02, 12).rotateZ(s * 0.22).translate(s * 0.305 * k, -len - 0.105 * k, 0))));
  return w;
}

/** A pencil: six sides, sharpened. Pointing down. */
const pencil = (r: number, len: number, from = 0): { wood: G; body: G; lead: G } => ({ body: cyl(r, r, len, 0, -from - len / 2, 0, 6), wood: ni(new THREE.ConeGeometry(r, r * 4.2, 6).rotateX(Math.PI).translate(0, -from - len - r * 2.1, 0)), lead: ni(new THREE.ConeGeometry(r * 0.36, r * 1.6, 6).rotateX(Math.PI).translate(0, -from - len - r * 3.5, 0)) });

function mannequin(h: Humanoid, wood: InkMat, joint: InkMat, f = 1): void {
  put(h, 'hips', wood, ell(0.15 * f, 0.11, 0.115 * f)); put(h, 'spine', wood, ell(0.115 * f, 0.12, 0.09 * f, 0, 0.05), ell(0.2 * f, 0.19, 0.13 * f, 0, 0.27)); put(h, 'spine', joint, ell(0.05, 0.08, 0.05, 0, 0.45));
  put(h, 'head', wood, ell(0.1, 0.145, 0.115, 0, 0.14, 0.01));
  for (const s of ['L', 'R'] as const) {
    put(h, `upperArm${s}`, joint, ell(0.066 * f, 0.066 * f, 0.066 * f)); put(h, `upperArm${s}`, wood, ell(0.056 * f, 0.13, 0.056 * f, 0, -0.15));
    put(h, `foreArm${s}`, joint, ell(0.046, 0.046, 0.046)); put(h, `foreArm${s}`, wood, ell(0.047 * f, 0.12, 0.047 * f, 0, -0.15), ell(0.036, 0.06, 0.048, 0, -0.31));
    put(h, `thigh${s}`, joint, ell(0.07, 0.07, 0.07)); put(h, `thigh${s}`, wood, ell(0.083 * f, 0.19, 0.083 * f, 0, -0.21));
    put(h, `shin${s}`, joint, ell(0.056, 0.056, 0.056)); put(h, `shin${s}`, wood, ell(0.062 * f, 0.18, 0.062 * f, 0, -0.21), ell(0.055, 0.045, 0.13, 0, -0.455, 0.06));
  }
}
/** Where a face would be, the red pen's been. */
function crossed(h: Humanoid, s = 1): void {
  const red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.5 }); const a = box(0.022 * s, 0.17 * s, 0.012), b = a.clone();
  put(h, 'head', red, a.rotateZ(0.7).translate(0, 0.14, 0.122), b.rotateZ(-0.7).translate(0, 0.14, 0.122));
}
/** A cloak or a robe: a ragged skirt of page round a bone. */
function skirt(r0: number, r1: number, len: number, y: number, seed: number, open = 0): G {
  const g = new THREE.CylinderGeometry(r0, r1, len, 22, 5, true, open / 2, Math.PI * 2 - open); const p = g.attributes.position;
  const hang = new Float32Array(p.count); g.setAttribute('cloth', new THREE.BufferAttribute(hang, 1));
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 0.5 - p.getY(i) / len; hang[i] = Math.max(0, k) ** 1.4 * len; const w = 1 + k * 0.16 * Math.sin(a * 7 + seed); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); if (k > 0.99) p.setY(i, p.getY(i) + 0.13 * Math.abs(Math.sin(a * 5.5 + seed * 3)) * len); }
  g.translate(0, y - len / 2, 0); g.computeVertexNormals(); return ni(g);
}

export interface Body { h: Humanoid; weapon: Weapon; side: 'L' | 'R'; /** Comes out later. */ second?: Weapon; /** Swings, for as long as he does. */ tick?: THREE.Object3D }
export type Look = 'sketch' | 'hatcher' | 'quill' | 'eraser' | 'proof' | 'first' | 'stitch' | 'rule' | 'runner' | 'shaver' | 'bleed' | 'slate' | 'doubt' | 'still' | 'bearer' | 'wick' | 'smudge' | 'sitter' | 'lamp' | 'key' | 'tween' | 'eight' | 'phone' | 'oper' | 'doll' | 'king' | 'maestro' | 'fiddle' | 'poser' | 'tin' | 'outtake' | 'editor' | 'p2' | 'postie' | 'postmaster' | 'carol' | 'diver' | 'extra' | 'punch' | 'stick' | 'dad' | 'dunce' | 'teacher' | 'fuzz' | 'weather' | 'coat' | 'ransom' | 'cut' | 'paste' | 'bopeep' | 'clerk' | 'member' | 'chair' | 'house' | 'knave' | 'foley' | 'voice' | 'bands' | 'twirl';
const PAPER = '#b9ab8e', GREY = '#77717a', DARK = '#26222e';

/** A steel rule, pointing down from the hand, cut to an angle; and the marks along it. */
const ruler = (len: number, w: number): G => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -len); s.lineTo(-w / 2, -len + w * 1.6); s.closePath(); return ni(new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false }).translate(0, -0.2, -0.008)); };
const ticks = (len: number, w = 0.085): G[] => Array.from({ length: Math.floor(len / 0.08) }, (_, i) => box(i % 5 ? 0.02 : 0.04, 0.007, 0.022, -w / 2 + (i % 5 ? 0.012 : 0.02), -0.3 - i * 0.08, 0));

export function makeHero(): { h: Humanoid; w: Weapon; arms: Record<WeaponId, Weapon>; flask: THREE.Mesh } {
  const h = new Humanoid(true); h.mirror(); // everything below's put in his left hand, and comes out in his right
  const steel = inkMat({ color: '#cfd6dc' }), grip = inkMat({ color: '#2b2540' }), edge = inkMat({ color: '#5ef0c8', emissive: INK.mint, glow: 0.75 });
  // the Edge Blade, down here where there's no current: a real edge, with a line of its light left in it
  const blade = ni(new THREE.CylinderGeometry(0.062, 0.05, 0.98, 4).scale(1, 1, 0.26).translate(0, -0.71, 0)), tip = ni(new THREE.ConeGeometry(0.05, 0.2, 4).rotateX(Math.PI).scale(1, 1, 0.26).translate(0, -1.3, 0));
  const w = weapon(h, 'L', [[steel, [blade, tip]], [grip, [cyl(0.02, 0.022, 0.26, 0, -0.03, 0), box(0.3, 0.045, 0.06, 0, -0.18, 0)]], [edge, [box(0.014, 0.9, 0.045, 0, -0.72, 0), ell(0.032, 0.032, 0.032, 0, 0.12, 0)]]], 0.2, 1.4, edge);
  const mint = () => inkMat({ color: '#5ef0c8', emissive: INK.mint, glow: 0.75 });
  const e2 = mint(), sb = new THREE.Shape(); sb.moveTo(-0.035, 0); sb.lineTo(0.035, 0); sb.quadraticCurveTo(0.06, -0.3, -0.03, -0.52); sb.closePath();
  const knife = (sd: 'L' | 'R'): Weapon => weapon(h, sd, [[steel, [box(0.032, 0.42, 0.02, 0, -0.1, 0), ni(new THREE.ExtrudeGeometry(sb, { depth: 0.012, bevelEnabled: false }).translate(0, -0.3, -0.006))]], [e2, [box(0.01, 0.3, 0.026, 0.02, -0.46, 0)]]], 0.25, 0.86, e2), scalpel = knife('L'); scalpel.twin = knife('R');
  // a pair of compasses, shut: two steel legs, a hinge for a pommel, one point and one pencil
  const e3 = mint(), lg = (x: number, a: number, r: number) => ni(new THREE.CylinderGeometry(r, r * 0.55, 1.5, 6).translate(0, -0.75, 0).rotateZ(a).translate(x, -0.12, 0)), pc = pencil(0.045, 0.34, 0);
  const compass = weapon(h, 'L', [[steel, [lg(-0.07, -0.02, 0.06), lg(0.07, 0.03, 0.06), ni(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 14).rotateX(Math.PI / 2).translate(0, -0.12, 0)), ni(new THREE.ConeGeometry(0.034, 0.34, 6).rotateX(Math.PI).translate(-0.105, -1.78, 0))]], [grip, [cyl(0.03, 0.034, 0.34, 0, 0.06, 0), box(0.36, 0.05, 0.06, 0, -0.62, 0)]], [inkMat({ color: '#a8873e' }), [pc.body.translate(0.115, -1.45, 0), pc.wood.translate(0.115, -1.45, 0)]], [e3, [ni(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12).rotateX(Math.PI / 2).translate(0, -0.12, 0)), box(0.02, 1.1, 0.03, 0, -0.95, 0)]]], 0.5, 1.95, e3);
  const e4 = mint(), rule = weapon(h, 'L', [[steel, [ruler(1.55, 0.085)]], [grip, [cyl(0.022, 0.024, 0.34, 0, 0.02, 0), box(0.14, 0.03, 0.05, 0, -0.17, 0), ...ticks(1.5)]], [e4, [box(0.012, 1.5, 0.03, 0.043, -0.95, 0)]]], 0.25, 1.75, e4);
  const e5 = mint(), brush = weapon(h, 'L', [[inkMat({ color: '#7a3a2a' }), [cyl(0.022, 0.036, 1.25, 0, -0.35, 0)]], [steel, [cyl(0.075, 0.055, 0.22, 0, -1.06, 0)]], [inkMat({ color: '#2f4f8c' }), [ni(new THREE.SphereGeometry(1, 10, 10).scale(0.12, 0.34, 0.07).translate(0, -1.4, 0))]], [e5, [cone(0.06, 0.34, 7).rotateX(Math.PI).translate(0, -1.78, 0)]]], 1, 1.95, e5);
  const e6 = mint(), lp = pencil(0.045, 1.75, -0.45), long = weapon(h, 'L', [[inkMat({ color: '#b98a2c' }), [lp.body]], [inkMat({ color: '#d2b98a' }), [lp.wood]], [grip, [lp.lead, cyl(0.05, 0.05, 0.14, 0, 0.42, 0, 6)]], [e6, [cyl(0.048, 0.048, 0.05, 0, -1.24, 0, 6), cyl(0.05, 0.05, 0.03, 0, 0.33, 0, 6)]]], 1.1, 1.5, e6);
  // a pair of scissors, come apart at the rivet
  const e7 = mint(), half = (sd: 'L' | 'R', k: number): Weapon => { const q = new THREE.Shape(); q.moveTo(-0.05 * k, 0); q.lineTo(0.035 * k, 0); q.quadraticCurveTo(0.06 * k, -0.45, 0.012 * k, -0.86); q.lineTo(-0.02 * k, -0.84); q.closePath(); return weapon(h, sd, [[steel, [ni(new THREE.ExtrudeGeometry(q, { depth: 0.02, bevelEnabled: false }).translate(0, -0.16, -0.01)), ni(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12).rotateX(Math.PI / 2).translate(0, -0.2, 0))]], [inkMat({ color: '#a83a2c' }), [ni(new THREE.TorusGeometry(0.075, 0.022, 7, 18).scale(0.8, 1.3, 1).translate(k * 0.03, 0.02, 0))]], [e7, [box(0.012, 0.74, 0.03, -0.028 * k, -0.6, 0), ni(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 10).rotateX(Math.PI / 2).translate(0, -0.2, 0))]]], 0.25, 1, e7); }; const shears = half('L', 1), sh2 = half('R', -1); shears.twin = sh2;
  const e8 = mint(), phone = handset(h, 'L', 1.35, 2.15, 1, inkMat({ color: '#1f1b28' }), inkMat({ color: '#b08d3c' }), e8);
  const e9 = mint(), leaf = [inkMat({ color: '#e9dfc4', pattern: 'page', side: THREE.DoubleSide }), inkMat({ color: '#6a3560' }), e9, inkMat({ color: '#c4604e', side: THREE.DoubleSide })] as const, folded = fan(h, 'L', weapon, 0.98, 1.75, ...leaf); e9.side = THREE.DoubleSide; folded.twin = fan(h, 'R', weapon, 0.9, 1.75, ...leaf);
  const eb = mint(), stick = baton(h, 'L', weapon, 1.2, inkMat({ color: '#efe8d4' }), inkMat({ color: '#a8743c' }), eb);
  const ec = mint(), punch = fist(h, 'L', weapon, 1.15, inkMat({ color: '#b5302a' }), inkMat({ color: '#e0b030' }), ec);
  const ed = mint(), office = mallet(h, 'L', weapon, 1.06, ed);
  const ee = mint(), mark = bang(h, 'L', weapon, 1, ee);
  const ef = mint(), umb = heroBrolly(h, weapon, ef);
  // hers. She's got others
  const eg = mint(), major = mace(h, 'L', weapon, eg); major.group.visible = false; const eh = mint(), foot = obelus(h, 'L', weapon, eh); foot.group.visible = false;
  /** A bit of a ring that comes to a point. */ const sharp = (R: number, r: number, arc: number, first: boolean): THREE.BufferGeometry => { const q = new THREE.TorusGeometry(R, r, 7, 18, arc), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = (i % 19) / 18, a = u * arc, w = Math.min(1, (first ? u : 1 - u) * 1.7 + 0.03) ** 0.8, x = Math.cos(a) * R, y = Math.sin(a) * R; p.setXYZ(i, x + (p.getX(i) - x) * w, y + (p.getY(i) - y) * w, p.getZ(i) * w); } return q; };
  const claw = (sd: 'L' | 'R'): Weapon => { const e = mint(), k = /* the points of them come in, to the middle */ sd === 'L' ? -1 : 1; return weapon(h, sd, [[inkMat({ color: '#d07a34' }), [ell(0.13, 0.12, 0.14, 0, -0.04, 0), cyl(0.1, 0.13, 0.16, 0, 0.08, 0)]], [inkMat({ color: '#f0d8b4' }), [ell(0.125, 0.07, 0.13, 0, -0.12, 0.01)]], [inkMat({ color: '#c8302c' }), [ni(new THREE.TorusGeometry(0.125, 0.025, 7, 18).rotateX(Math.PI / 2).translate(0, 0.15, 0))]], [steel, [-1, 0, 1].map((i) => ni(sharp(0.42, 0.034, 1.35, k > 0).rotateZ(k > 0 ? -0.62 : Math.PI - 0.73).scale(1, 1.15, 1).translate(k * -0.36, -0.42, i * 0.085)))], [e, [-1, 0, 1].map((i) => ni(sharp(0.446, 0.017, 1.25, k > 0).rotateZ(k > 0 ? -0.62 : Math.PI - 0.63).scale(1, 1.15, 1).translate(k * -0.36, -0.42, i * 0.085)))]], 0.1, 0.92, e); }; const paws = claw('L'), pw2 = claw('R'); paws.twin = pw2;
  for (const x of [scalpel.twin, folded.twin, sh2, pw2]) x!.group.visible = false; for (const x of [scalpel, compass, rule, brush, long, shears, phone, folded, stick, punch, office, mark, umb, paws]) x.group.visible = false;
  const flask = new THREE.Mesh(mergeGeometries([cyl(0.05, 0.07, 0.11, 0, 0, 0, 8), cyl(0.026, 0.03, 0.05, 0, 0.08, 0)]), inkMat({ color: '#e07820', emissive: '#ff8a20', glow: 1.2 })); flask.position.set(0, -0.06, 0.06); flask.visible = false; h.bones.handL.add(flask);
  const arms = { edge: w, scalpel, compass, rule, brush, pencil: long, shears, phone, fan: folded, baton: stick, fist: punch, mallet: office, bang: mark, brolly: umb, claws: paws, mace: major, obelus: foot };
  for (const x of Object.values(arms) as Weapon[]) { x.group.scale.x *= -1; if (x.twin) x.twin.group.scale.x *= -1; } // so that you can still read what's written on them
  return { h, w, arms, flask };
}

export function makeBody(look: Look): Body {
  const wood = (c: string, p: 'none' | 'page' = 'none') => inkMat({ color: c, pattern: p }), edge = (c = '#17131f') => inkMat({ color: c });
  if (look === 'first') {
    const h = new Humanoid(true); const paper = new THREE.Color('#cbbd9f');
    for (const m of h.mats) { const l = m.color.getHSL({ h: 0, s: 0, l: 0 }).l; m.userData.own = m.color.clone(); m.userData.glow = m.emissive.clone(); m.color.copy(paper).multiplyScalar(0.3 + Math.min(0.75, l * 1.1)); m.emissive.set(m.name === 'visor' || m.name === 'glow' ? '#5a0803' : '#000000'); }
    // a fountain pen's nib, as long as he is
    const steel = inkMat({ color: '#8d8a92' }), blk = inkMat({ color: '#1d1826' }), e = inkMat({ color: '#3a0a08', emissive: INK.red, glow: 0.25 });
    const sh = new THREE.Shape(); sh.moveTo(-0.05, 0); sh.bezierCurveTo(-0.22, -0.3, -0.2, -0.7, 0, -1.35); sh.bezierCurveTo(0.2, -0.7, 0.22, -0.3, 0.05, 0);
    const nib = ni(new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, -0.3, -0.017));
    const w = weapon(h, 'L', [[steel, [nib]], [blk, [cyl(0.03, 0.055, 0.6, 0, 0, 0), cyl(0.075, 0.075, 0.08, 0, -0.3, 0)]], [e, [box(0.012, 0.75, 0.07, 0, -1.2, 0), cyl(0.045, 0.045, 0.075, 0, -0.78, 0).rotateX(0)]]], 0.35, 1.65, e);
    // what was never finished: guide lines through him, a cage of construction
    const wire = new THREE.LineBasicMaterial({ color: '#8f8778', transparent: true, opacity: 0.5 }); const ring = (r: number, b: Bone, y: number, rx = 0) => { const l = new THREE.LineLoop(new THREE.CircleGeometry(r, 40), wire); l.rotation.x = rx; l.position.y = y; h.bones[b].add(l); };
    ring(0.3, 'head', 0.14); ring(0.3, 'head', 0.14, Math.PI / 2); ring(0.48, 'spine', 0.25, Math.PI / 2); ring(0.4, 'hips', 0, Math.PI / 2);
    return { h, weapon: w, side: 'L' };
  }
  if (look === 'doubt') { // his own outline, scribbled over until there's nothing in it
    const h = new Humanoid(true); for (const m of h.mats) { const lit = m.name === 'visor' || m.name === 'glow'; m.color.set(lit ? '#e8e2d4' : '#0b0912'); m.emissive.set(lit ? '#fff6e0' : '#000000'); m.emissiveIntensity = lit ? 1.2 : 0; m.roughness = 0.35; }
    const wire = new THREE.LineBasicMaterial({ color: '#0b0912', transparent: true, opacity: 0.9 }); const scrawl = (b: Bone, r: number, y: number, n: number, q: number) => { const pts: THREE.Vector3[] = []; for (let i = 0; i < n; i++) { const a = i * 0.9 + q, e = Math.sin(i * 0.37 + q) * 1.3; const k = r * (0.85 + 0.35 * Math.sin(i * 2.3 + q)); pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(e) * k, y + Math.sin(e) * k * 1.2, Math.sin(a) * Math.cos(e) * k)); } h.bones[b].add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire)); };
    scrawl('spine', 0.55, 0.28, 220, 1); scrawl('head', 0.32, 0.16, 120, 2); scrawl('hips', 0.42, 0, 110, 3); for (const s of ['L', 'R'] as const) { scrawl(`foreArm${s}`, 0.2, -0.15, 60, 4); scrawl(`shin${s}`, 0.22, -0.25, 60, 5); }
    const blk = inkMat({ color: '#0b0912' }), e = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.1 }); const blade = ni(new THREE.CylinderGeometry(0.075, 0.05, 1.35, 4).scale(1, 1, 0.26).translate(0, -0.9, 0)), tip = ni(new THREE.ConeGeometry(0.05, 0.3, 4).rotateX(Math.PI).scale(1, 1, 0.26).translate(0, -1.72, 0));
    return { h, side: 'L', weapon: weapon(h, 'L', [[blk, [blade, tip, cyl(0.022, 0.026, 0.3, 0, -0.03, 0), box(0.34, 0.05, 0.07, 0, -0.2, 0)]], [e, [box(0.016, 1.3, 0.05, 0, -0.92, 0)]]], 0.25, 1.85, e) };
  }
  if (look === 'eight') { // Number Eight: him, very nearly; and then crossed out
    const h = new Humanoid(true); const hsl = { h: 0, s: 0, l: 0 }; for (const m of h.mats) { m.color.getHSL(hsl); if (m.name === 'visor' || m.name === 'glow') { m.color.set('#5a0a06'); m.emissive.copy(INK.red); m.emissiveIntensity = 1.5; } else { m.color.setHSL(0.012, Math.min(0.42, hsl.s * 0.5), 0.05 + hsl.l * 0.62); m.emissive.set('#000000'); } }
    const red = inkMat({ color: '#7a120a', emissive: INK.red, glow: 0.8 }), rag = inkMat({ color: '#b7a888', pattern: 'page', side: THREE.DoubleSide }), st = inkMat({ color: '#b9bcc4' }), dk = inkMat({ color: '#1d1826' });
    // struck through, twice, the way you do when you mean it
    for (const a of [0.72, -0.72]) put(h, 'spine', red, box(0.05, 0.86, 0.03).rotateZ(a).translate(0, 0.26, 0.3)); put(h, 'spine', rag, ni(new THREE.TorusGeometry(0.2, 0.075, 7, 18).rotateX(Math.PI / 2 + 0.15).translate(0, 0.52, 0.02)), ni(new THREE.PlaneGeometry(0.24, 0.95, 2, 6).translate(0, -0.47, 0).rotateX(0.35).rotateZ(0.2).translate(-0.12, 0.5, -0.26)), ni(new THREE.PlaneGeometry(0.17, 0.7, 2, 6).translate(0, -0.35, 0).rotateX(0.5).rotateZ(-0.16).translate(0.1, 0.5, -0.26)));
    for (const [y, q] of [[0.34, 0.075], [0.185, 0.09]]) put(h, 'spine', red, ni(new THREE.TorusGeometry(q, 0.018, 6, 20).translate(0, y, -0.33)));
    const e = inkMat({ color: '#ff9a88', emissive: INK.red, glow: 0.9 }), blade = ni(new THREE.CylinderGeometry(0.066, 0.05, 1.08, 4).scale(1, 1, 0.26).translate(0, -0.76, 0)), chip = ni(new THREE.ConeGeometry(0.05, 0.13, 4).rotateX(Math.PI).scale(1, 1, 0.26).rotateZ(0.4).translate(0.01, -1.33, 0));
    return { h, side: 'L', weapon: weapon(h, 'L', [[st, [blade, chip]], [dk, [cyl(0.02, 0.022, 0.26, 0, -0.03, 0), box(0.3, 0.045, 0.06, 0, -0.18, 0)]], [e, [box(0.014, 0.98, 0.045, 0, -0.74, 0), ell(0.034, 0.034, 0.034, 0, 0.12, 0)]]], 0.2, 1.42, e) };
  }
  const h = new Humanoid(false);
  if (look === 'maestro') return { h, side: 'R', ...maestro(h, put, weapon) };
  if (look === 'tin') return { h, side: 'R', ...tin(h, put, weapon) };
  if (look === 'p2') return { h, side: 'R', ...p2(h, put, weapon) };
  if (look === 'postie') return { h, side: 'R', ...postie(h, put, weapon) };
  if (look === 'postmaster') return { h, side: 'R', ...postmaster(h, put, weapon) };
  if (look === 'carol') return { h, side: 'R', ...carol(h, put, weapon) };
  if (look === 'diver') return { h, side: 'R', ...diver(h, put, weapon) };
  if (look === 'extra') return { h, side: 'R', ...extra(h, put, weapon) };
  if (look === 'punch') return { h, side: 'R', ...punchline(h, put, weapon) };
  if (look === 'stick') return { h, side: 'R', ...stickMan(h, put, weapon) };
  if (look === 'dad') return { h, side: 'R', ...dad(h, put, weapon) };
  if (look === 'dunce') return { h, side: 'R', ...dunce(h, put, weapon) };
  if (look === 'teacher') return { h, side: 'R', ...teacher(h, put, weapon) };
  if (look === 'fuzz') return { h, side: 'R', ...fuzz(h, put, weapon) };
  if (look === 'weather') return { h, side: 'R', ...weather(h, put, weapon) };
  if (look === 'coat') return { h, side: 'R', ...gown(h, put, weapon) };
  if (look === 'ransom') return { h, side: 'R', ...ransom(h, put, weapon) };
  if (look === 'cut') return { h, side: 'R', ...snips(h, put, weapon) };
  if (look === 'paste') return { h, side: 'R', ...gluepot(h, put, weapon) };
  if (look === 'bopeep') return { h, side: 'R', ...bopeep(h, put, weapon) };
  if (look === 'clerk') return { h, side: 'R', ...clerk(h, put, weapon) };
  if (look === 'member' || look === 'chair') return { h, side: 'R', ...member(h, put, weapon, look === 'chair') };
  if (look === 'house') return { h, side: 'R', ...house(h, put, weapon) };
  if (look === 'knave') return { h, side: 'R', ...knave(h, put, weapon) };
  if (look === 'foley') return { h, side: 'R', ...foley(h, put, weapon) };
  if (look === 'voice') return { h, side: 'R', ...voice(h, put, weapon) };
  if (look === 'bands') return { h, side: 'R', ...bandsman(h, put, weapon) };
  if (look === 'twirl') return { h, side: 'R', ...twirler(h, put, weapon) };
  if (look === 'editor') return { h, side: 'R', ...editor(h, put, weapon) };
  if (look === 'poser') { const q = new Humanoid(true); return { h: q, side: 'L', ...poser(q, put, weapon) }; }
  if (look === 'outtake') { const q = new Humanoid(true); return { h: q, side: 'L', ...outtake(q, put, weapon) }; }
  if (look === 'fiddle') return { h, side: 'R', ...fiddle(h, put, weapon) };
  if (look === 'king') return { h, side: 'R', ...king(h, put, weapon) };
  if (look === 'doll') return { h, side: 'R', weapon: doll(h, put, weapon) };
  if (look === 'phone') { // the Telephone: a black one, with a dial, on somebody's shoulders
    const blk = inkMat({ color: '#1f1b28' }), brass = inkMat({ color: '#b08d3c' }), pg = inkMat({ color: '#c9b36a', pattern: 'page', side: THREE.DoubleSide }), coat = inkMat({ color: '#2c3a44', side: THREE.DoubleSide }), num = inkMat({ color: '#ffd890', emissive: '#ffb14a', glow: 1.6 }), ivory = inkMat({ color: '#d9d0ba' }); blk.roughness = 0.22; mannequin(h, blk, brass, 1.05);
    // yellow pages under a long coat; a cord round the neck that goes down inside it
    put(h, 'hips', pg, skirt(0.17, 0.42, 0.8, 0.1, 1.7, 0.6)); put(h, 'hips', coat, skirt(0.2, 0.56, 0.95, 0.12, 0.6, 1.7)); put(h, 'spine', coat, ni(new THREE.CylinderGeometry(0.29, 0.21, 0.52, 16, 1, true, 0.35, Math.PI * 2 - 0.7).translate(0, 0.22, 0)), ...[-1, 1].map((s) => ell(0.13, 0.09, 0.14, s * 0.23, 0.42, 0))); put(h, 'spine', brass, ...[0, 1, 2].map((i) => ell(0.022, 0.022, 0.014, 0.05, 0.1 + i * 0.12, 0.2)));
    for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, coat, ni(new THREE.CylinderGeometry(0.075, 0.085, 0.27, 12, 1, true).translate(0, -0.15, 0))); put(h, `foreArm${s}`, coat, ni(new THREE.CylinderGeometry(0.066, 0.1, 0.2, 12, 1, true).translate(0, -0.12, 0))); }
    // the head: base, dial, cradle; and two bells for ears
    const S = new THREE.Shape(); S.moveTo(-0.25, 0); S.lineTo(0.25, 0); S.quadraticCurveTo(0.2, 0.16, 0.13, 0.27); S.lineTo(-0.13, 0.27); S.quadraticCurveTo(-0.2, 0.16, -0.25, 0); put(h, 'head', blk, ni(new THREE.ExtrudeGeometry(S, { depth: 0.3, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(0, 0.02, -0.17)), box(0.3, 0.045, 0.12, 0, 0.31, -0.02), ...[-1, 1].flatMap((s) => [box(0.035, 0.11, 0.05, s * 0.14, 0.36, 0.03), box(0.035, 0.11, 0.05, s * 0.14, 0.36, -0.07)]));
    const DZ = 0.165; put(h, 'head', ivory, ni(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 26).rotateX(Math.PI / 2).translate(0, 0.145, DZ))); put(h, 'head', brass, ni(new THREE.TorusGeometry(0.12, 0.013, 6, 28).translate(0, 0.145, DZ + 0.012)), ni(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 16).rotateX(Math.PI / 2).translate(0, 0.145, DZ + 0.02)), ...[-1, 1].map((s) => ni(new THREE.SphereGeometry(0.085, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-s * Math.PI / 2).translate(s * 0.25, 0.14, -0.02)))); put(h, 'head', num, ...Array.from({ length: 10 }, (_, i) => { const a = 0.6 + i * 0.53; return ni(new THREE.CylinderGeometry(0.0155, 0.0155, 0.016, 9).rotateX(Math.PI / 2).translate(Math.sin(a) * 0.079, 0.145 + Math.cos(a) * 0.079, DZ + 0.018)); }));
    const e = inkMat({ color: '#ffd890', emissive: '#ffb14a', glow: 0.9 }); return { h, side: 'R', weapon: handset(h, 'R', 1.75, 1.5, 1.35, blk, brass, e) };
  }
  if (look === 'oper') { // an operator: a headset, a cardigan, and a plug on a long cord
    const w = wood('#b39a86'), dk = wood(DARK), wool = inkMat({ color: '#4d6b6a', side: THREE.DoubleSide }), br = inkMat({ color: '#b08d3c' }); mannequin(h, w, dk, 0.9); crossed(h, 0.8); put(h, 'hips', wool, skirt(0.15, 0.27, 0.62, 0.08, 2.4, 0.3)); put(h, 'spine', wool, ni(new THREE.CylinderGeometry(0.23, 0.15, 0.44, 14, 1, true, 0.4, Math.PI * 2 - 0.8).translate(0, 0.22, 0))); for (const s of ['L', 'R'] as const) put(h, `upperArm${s}`, wool, ni(new THREE.CylinderGeometry(0.066, 0.072, 0.26, 10, 1, true).translate(0, -0.15, 0)));
    put(h, 'head', dk, ell(0.112, 0.1, 0.12, 0, 0.21, -0.03), ell(0.07, 0.07, 0.07, 0, 0.3, -0.09), ni(new THREE.TorusGeometry(0.125, 0.014, 6, 20, Math.PI).translate(0, 0.17, 0)), ...[-1, 1].map((s) => ni(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12).rotateZ(Math.PI / 2).translate(s * 0.115, 0.14, 0))), ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.12, 0.12, 0.02), new THREE.Vector3(0.13, 0.03, 0.14), new THREE.Vector3(0.03, 0.05, 0.16)), 8, 0.009, 5))); put(h, 'head', br, ell(0.022, 0.022, 0.022, 0.03, 0.05, 0.16));
    const e = inkMat({ color: '#d8b45a', emissive: '#ffb14a', glow: 0.5 }), q = weapon(h, 'R', [[dk, [cyl(0.026, 0.026, 0.2, 0, 0, 0)]]], 0.9, 1.75, e), g = new THREE.Group(); q.group.add(g); const add = (m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); if (!h.mats.includes(m)) h.mats.push(m); }; add(inkMat({ color: '#8c3a2c' }), ni(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4, 5, 6].map((i) => new THREE.Vector3(Math.sin(i * 1.9) * 0.05, -0.1 - i * 0.22, Math.cos(i * 1.9) * 0.05))), 36, 0.02, 6))); add(dk, cyl(0.045, 0.036, 0.2, 0, -1.5, 0, 10)); add(e, cyl(0.022, 0.022, 0.13, 0, -1.65, 0, 8), ell(0.03, 0.045, 0.03, 0, -1.74, 0)); q.sway = { g, q: new THREE.Quaternion(), len: 1 }; return { h, side: 'R', weapon: q };
  }
  if (look === 'key') { // five lines and a circle. It's all you need, if you know where the weight is
    const ln = inkMat({ color: '#17131f' }), pale = inkMat({ color: '#d8ccac' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.5 }); const bar = (l: number, r = 0.034): G => cyl(r, r, l, 0, -l / 2, 0, 7); put(h, 'hips', ln, ell(0.055, 0.055, 0.055)); put(h, 'spine', ln, cyl(0.036, 0.036, 0.5, 0, 0.17, 0, 7), ni(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 7).rotateZ(Math.PI / 2).translate(0, 0.37, 0)));
    put(h, 'head', ln, ni(new THREE.TorusGeometry(0.15, 0.03, 7, 26).translate(0, 0.15, 0)), ni(new THREE.TorusGeometry(0.15, 0.012, 5, 26).rotateY(Math.PI / 2).translate(0, 0.15, 0))); put(h, 'head', pale, ell(0.135, 0.135, 0.06, 0, 0.15, 0)); put(h, 'head', red, box(0.02, 0.15, 0.015).rotateZ(0.78).translate(0, 0.15, 0.065), box(0.02, 0.15, 0.015).rotateZ(-0.78).translate(0, 0.15, 0.065));
    for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, ln, bar(0.29)); put(h, `foreArm${s}`, ln, bar(0.31), ell(0.042, 0.042, 0.042)); put(h, `thigh${s}`, ln, bar(0.42)); put(h, `shin${s}`, ln, bar(0.45), ell(0.045, 0.045, 0.045), box(0.05, 0.04, 0.2, 0, -0.46, 0.06)); }
    const e = inkMat({ color: '#17131f' }); return { h, side: 'R', weapon: weapon(h, 'R', [[e, [cyl(0.03, 0.012, 1.15, 0, -0.5, 0, 6), box(0.24, 0.035, 0.035, 0, -0.08, 0)]]], 0.2, 1.08, e) };
  }
  if (look === 'tween') { // the Inbetween: blue pencil, because the camera can't see blue; and drawn twice, because he's already moving
    const pale = inkMat({ color: '#d9d0ba' }), blue = inkMat({ color: '#6f9be0', emissive: '#2a62d8', glow: 0.55 }), dk = inkMat({ color: '#2b3a63' }), ruff = inkMat({ color: '#e6dfcc', side: THREE.DoubleSide }), tail = inkMat({ color: '#5f86cc', pattern: 'wash', side: THREE.DoubleSide }); mannequin(h, pale, dk, 0.82); crossed(h, 0.8);
    // the other drawing: the same bones, a hand's breadth further on
    const ghost = (b: Bone, l: number, r: number): void => { for (const [x, z] of [[0.045, 0.05], [-0.045, -0.06]]) put(h, b, blue, ni(new THREE.CylinderGeometry(r, r * 0.7, l, 5).translate(x, -l / 2, z))); }; for (const s of ['L', 'R'] as const) { ghost(`upperArm${s}`, 0.29, 0.012); ghost(`foreArm${s}`, 0.33, 0.011); ghost(`thigh${s}`, 0.42, 0.014); ghost(`shin${s}`, 0.45, 0.012); put(h, `shin${s}`, blue, ni(new THREE.ConeGeometry(0.05, 0.26, 7).rotateX(Math.PI / 2 - 0.4).translate(0, -0.43, 0.2))); put(h, `foreArm${s}`, ruff, ni(new THREE.CylinderGeometry(0.05, 0.12, 0.09, 12, 1, true).translate(0, -0.27, 0))); }
    for (const [b, r, y] of [['spine', 0.23, 0.28], ['spine', 0.16, 0.08], ['head', 0.17, 0.14]] as const) put(h, b, blue, ni(new THREE.TorusGeometry(r, 0.009, 5, 30).rotateX(Math.PI / 2 + 0.2).translate(0, y, 0)), ni(new THREE.TorusGeometry(r, 0.007, 5, 30).translate(0.02, y, 0)));
    put(h, 'spine', ruff, ...[0, 1, 2].map((i) => ni(new THREE.CylinderGeometry(0.1, 0.27 - i * 0.03, 0.07, 16, 1, true).rotateY(i).translate(0, 0.47 + i * 0.04, 0)))); put(h, 'hips', tail, skirt(0.14, 0.3, 0.3, 0.09, 2.2, 0.5)); put(h, 'head', tail, ell(0.115, 0.08, 0.13, 0, 0.24, -0.01), ...[-1, 1].map((s) => ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.06, 0.27, -0.03), new THREE.Vector3(s * 0.3, 0.55, -0.16), new THREE.Vector3(s * 0.42, 0.22, -0.42)), 9, 0.042, 6)))); put(h, 'head', blue, ...[-1, 1].map((s) => ell(0.05, 0.05, 0.05, s * 0.42, 0.2, -0.43)));
    for (const s of [-1, 1]) put(h, 'spine', tail, ni(new THREE.PlaneGeometry(0.13, 1.25, 1, 8).translate(0, -0.62, 0).rotateX(0.42).rotateY(s * 0.4).translate(s * 0.13, 0.42, -0.1)));
    const e = inkMat({ color: '#6f9be0', emissive: '#2f6fff', glow: 1 }); return { h, side: 'R', weapon: weapon(h, 'R', [[pale, [cyl(0.022, 0.022, 2.2, 0, 0, 0)]], [dk, [cyl(0.032, 0.032, 0.3, 0, 0, 0), ...[-1, 1].map((k) => cyl(0.034, 0.034, 0.07, 0, k * 1.06, 0))]], [e, [...[-1, 1].map((k) => { const q = new THREE.Shape(); q.moveTo(-0.05, 0); q.quadraticCurveTo(-0.13, 0.3, 0.03, 0.62); q.quadraticCurveTo(0.09, 0.25, 0.05, 0); q.closePath(); const g = new THREE.ExtrudeGeometry(q, { depth: 0.016, bevelEnabled: false }).translate(0, 1.08, -0.008); return ni(k < 0 ? g.rotateZ(Math.PI) : g); })]]], 0.9, 1.72, e) };
  }
  if (look === 'runner') { // painted before the last coat was dry: it's coming off
    const a = inkMat({ color: '#5a7fc0', pattern: 'wash' }), b = inkMat({ color: '#93507e', pattern: 'wash' }); a.roughness = b.roughness = 0.25; mannequin(h, a, b, 0.95); crossed(h, 0.8); const drip = (n: number, r: number, y: number, l: number): G[] => Array.from({ length: n }, (_, i) => { const q = (i / n) * 6.283 + i; const L = l * (0.6 + 0.4 * Math.sin(i * 5)); return cone(0.035, L, 6).rotateX(Math.PI).translate(Math.cos(q) * r, y - L / 2, Math.sin(q) * r); });
    put(h, 'hips', b, skirt(0.15, 0.27, 0.42, 0.06, 5.2), ...drip(7, 0.23, -0.28, 0.3)); put(h, 'spine', a, ...drip(6, 0.17, 0.12, 0.24)); put(h, 'head', b, ell(0.115, 0.08, 0.12, 0, 0.23, -0.02), ...drip(5, 0.1, 0.22, 0.26)); put(h, 'foreArmL', a, ...drip(3, 0.035, -0.26, 0.4));
    const e = inkMat({ color: '#5a7fc0', emissive: '#2b5fd0', glow: 0.3 }); return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#7a3a2a'), [cyl(0.018, 0.026, 0.7, 0, 0, 0)]], [wood('#8d8a92'), [cyl(0.04, 0.034, 0.16, 0, -0.42, 0)]], [e, [ni(new THREE.SphereGeometry(1, 8, 8).scale(0.055, 0.2, 0.03).translate(0, -0.62, 0)), cone(0.035, 0.26, 6).rotateX(Math.PI).translate(0, -0.86, 0)]]], 0.4, 0.98, e) };
  }
  if (look === 'shaver') { // a pencil sharpener for a head, and what it's for on a pole
    const st = inkMat({ color: '#9a9ca6' }), dk = wood(DARK), sh = inkMat({ color: '#b3894e', side: THREE.DoubleSide }); mannequin(h, wood('#6d5a4a'), dk, 1.18); const curl = (r: number, y: number, len: number, q: number): G => ni(new THREE.ConeGeometry(r, len, 16, 2, true, q, 4.9).translate(0, y, 0)); put(h, 'spine', sh, curl(0.34, 0.42, 0.3, 0.4), curl(0.3, 0.2, 0.3, 2)); put(h, 'hips', sh, curl(0.36, -0.08, 0.36, 1), curl(0.42, -0.28, 0.36, 3));
    put(h, 'head', st, box(0.3, 0.26, 0.34, 0, 0.17, 0)); put(h, 'head', dk, ni(new THREE.CylinderGeometry(0.085, 0.05, 0.08, 14).rotateX(Math.PI / 2).translate(0, 0.17, 0.16))); const red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.8 }); put(h, 'head', red, ell(0.035, 0.035, 0.02, 0, 0.17, 0.185));
    const e = edge('#c8ccd4'); const teeth: G[] = []; for (let i = 0; i < 12; i++) teeth.push(ni(new THREE.ConeGeometry(0.05, 0.14, 3).translate(0, 0.32, 0).rotateZ((i * Math.PI) / 6).translate(0, -1.3, 0))); return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#5b4a34'), [cyl(0.026, 0.03, 1.5, 0, -0.35, 0)]], [e, [ni(new THREE.CylinderGeometry(0.29, 0.29, 0.05, 20).rotateX(Math.PI / 2).translate(0, -1.3, 0)), ...teeth]]], 0.8, 1.7, e) };
  }
  if (look === 'bleed') { // the Running Colour: a dancer in a dress of every colour that wouldn't stay put
    const m = (c: string) => { const q = inkMat({ color: c, pattern: 'wash', side: THREE.DoubleSide }); q.roughness = 0.3; return q; }; const blue = m('#3f6fd0'), rose = m('#b8406e'), gold = m('#c9963a'), pale = m('#c9c2cf'); mannequin(h, pale, blue, 0.88);
    put(h, 'hips', blue, skirt(0.15, 0.72, 0.86, 0.1, 1.4, 0.5)); put(h, 'hips', rose, skirt(0.14, 0.56, 0.62, 0.1, 3.3, 0.9)); put(h, 'hips', gold, skirt(0.13, 0.38, 0.36, 0.1, 0.4, 0.4)); put(h, 'spine', blue, ni(new THREE.CylinderGeometry(0.2, 0.13, 0.4, 14, 1, true).translate(0, 0.2, 0)));
    // hair, streaming up instead of down, the way wet paint goes when the page is turned over
    const lock = (x: number, z: number, l: number, q: number): G => ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x * 0.4, 0.2, z * 0.4 - 0.03), new THREE.Vector3(x * 1.6, 0.3 + l * 0.4, z - 0.25), new THREE.Vector3(x * 2.2 + q, 0.2 + l, z - 0.35)), 8, 0.035, 5)); put(h, 'head', blue, lock(-0.1, -0.05, 0.6, 0), lock(0.1, -0.05, 0.75, 0.1), lock(0, -0.1, 0.9, 0)); put(h, 'head', rose, lock(-0.16, 0, 0.45, -0.1), lock(0.17, 0, 0.5, 0.1), ell(0.112, 0.12, 0.12, 0, 0.19, -0.02)); crossed(h, 0.75);
    for (const s of ['L', 'R'] as const) put(h, `foreArm${s}`, s === 'L' ? rose : gold, ni(new THREE.ConeGeometry(0.17, 0.5, 12, 2, true).translate(0, -0.18, 0)));
    const e = inkMat({ color: '#3f6fd0', emissive: '#2f7dff', glow: 0.9 }); const hair = ni(new THREE.SphereGeometry(1, 10, 10).scale(0.1, 0.34, 0.06).translate(0, -1.25, 0)); return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#2a2036'), [cyl(0.02, 0.03, 1.5, 0, -0.15, 0)]], [wood('#c0b38c'), [cyl(0.06, 0.045, 0.2, 0, -0.96, 0)]], [e, [hair, cone(0.055, 0.4, 7).rotateX(Math.PI).translate(0, -1.66, 0)]]], 0.9, 1.85, e) };
  }
  if (look === 'slate') { // the Clean Slate: a board rubber that learnt to stand up. No face; it wiped that first
    const felt = inkMat({ color: '#8d8b98' }), wd = inkMat({ color: '#b9b2a6' }), dk = wood('#1b1822'), wh = inkMat({ color: '#d8d4cc' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.6 });
    put(h, 'hips', dk, ell(0.24, 0.16, 0.2)); put(h, 'spine', wd, box(0.86, 0.6, 0.34, 0, 0.28, -0.02)); put(h, 'spine', felt, box(0.8, 0.54, 0.14, 0, 0.28, 0.2)); put(h, 'spine', dk, box(0.9, 0.05, 0.36, 0, 0.6, -0.02), box(0.9, 0.05, 0.36, 0, -0.03, -0.02)); h.bones.head.position.y = 0.66; put(h, 'head', wh, box(0.26, 0.2, 0.2, 0, 0.1, 0.02)); put(h, 'head', red, box(0.2, 0.014, 0.02, 0, 0.1, 0.13));
    for (const s of ['L', 'R'] as const) { h.bones[`upperArm${s}`].position.x = s === 'L' ? 0.52 : -0.52; put(h, `upperArm${s}`, wd, box(0.28, 0.24, 0.3, 0, 0.02, 0)); put(h, `upperArm${s}`, dk, ell(0.1, 0.18, 0.1, 0, -0.16)); put(h, `foreArm${s}`, wd, box(0.22, 0.34, 0.22, 0, -0.16, 0)); put(h, `foreArm${s}`, felt, box(0.24, 0.1, 0.24, 0, -0.34, 0)); put(h, `thigh${s}`, dk, ell(0.13, 0.22, 0.13, 0, -0.2)); put(h, `shin${s}`, wd, box(0.24, 0.38, 0.25, 0, -0.22, 0)); put(h, `shin${s}`, felt, box(0.27, 0.12, 0.38, 0, -0.44, 0.05)); }
    const e = inkMat({ color: '#8d8b98', emissive: INK.red, glow: 0 }); return { h, side: 'R', weapon: weapon(h, 'R', [[dk, [cyl(0.034, 0.04, 1.3, 0, -0.4, 0)]], [wd, [box(0.3, 0.2, 0.92, 0, -1.08, 0)]], [e, [box(0.32, 0.17, 0.96, 0, -1.26, 0)]]], 0.8, 1.35, e) };
  }
  if (look === 'still') { // a plaster cast of somebody. The arms have been put back on
    const m = inkMat({ color: '#d6d1c8' }), c = inkMat({ color: '#c2bcb0', side: THREE.DoubleSide }), dk = inkMat({ color: '#8d877d' }); m.roughness = 0.6; mannequin(h, m, dk, 1.02); put(h, 'hips', c, skirt(0.17, 0.33, 0.92, 0.1, 6.1)); put(h, 'spine', c, ni(new THREE.TorusGeometry(0.24, 0.06, 6, 20, 4.2).rotateX(Math.PI / 2.4).rotateZ(0.5).translate(0, 0.28, 0))); put(h, 'head', m, ell(0.12, 0.09, 0.125, 0, 0.22, -0.02), ell(0.06, 0.07, 0.07, 0, 0.22, -0.14), box(0.022, 0.06, 0.05, 0, 0.13, 0.115)); put(h, 'head', dk, box(0.05, 0.014, 0.02, -0.042, 0.165, 0.105), box(0.05, 0.014, 0.02, 0.042, 0.165, 0.105));
    const e = inkMat({ color: '#cfc9bd' }); return { h, side: 'R', weapon: weapon(h, 'R', [[dk, [cyl(0.02, 0.024, 0.3, 0, 0, 0)]], [e, [ni(new THREE.CylinderGeometry(0.05, 0.022, 0.95, 4).scale(1, 1, 0.35).rotateX(Math.PI).translate(0, -0.62, 0)), cone(0.05, 0.2, 4).rotateX(Math.PI).scale(1, 1, 0.35).translate(0, -1.18, 0), box(0.22, 0.04, 0.06, 0, -0.15, 0)]]], 0.2, 1.25, e) };
  }
  if (look === 'bearer') { // he was asked to hold it up for a minute
    const g = inkMat({ color: '#b08d3c' }), dk = wood('#2a2433'), cloth = inkMat({ color: '#4a4f3e', side: THREE.DoubleSide }), page = inkMat({ color: '#7f93a8', pattern: 'wash' }); mannequin(h, wood('#8a7a60'), dk, 1.22); crossed(h, 0.8); put(h, 'hips', cloth, skirt(0.2, 0.3, 0.55, 0.1, 2)); put(h, 'spine', cloth, ell(0.27, 0.24, 0.19, 0, 0.24, 0)); put(h, 'head', dk, ell(0.125, 0.07, 0.14, 0, 0.27, 0), box(0.2, 0.015, 0.12, 0, 0.23, 0.14));
    const fr = new THREE.Group(), fm = (m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; fr.add(x); if (!h.mats.includes(m)) h.mats.push(m); }; fm(g, box(1.02, 0.12, 0.09, 0, 0.7, 0), box(1.02, 0.12, 0.09, 0, -0.7, 0), box(0.12, 1.4, 0.09, 0.45, 0, 0), box(0.12, 1.4, 0.09, -0.45, 0, 0), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => ell(0.1, 0.1, 0.07, a * 0.45, b * 0.7, 0.02)))); fm(page, box(0.8, 1.3, 0.03)); fm(wood('#3c5f9c'), box(0.8, 0.5, 0.012, 0, -0.4, 0.02)); fm(inkMat({ color: '#d8c890' }), ell(0.13, 0.13, 0.012, 0.18, 0.32, 0.02)); fr.position.set(-0.12, 0.12, 0.42); h.bones.spine.add(fr);
    const e = edge('#b08d3c'); return { h, side: 'R', weapon: weapon(h, 'R', [[dk, [cyl(0.028, 0.032, 0.95, 0, -0.3, 0)]], [e, [box(0.13, 0.34, 0.13, 0, -0.86, 0), box(0.42, 0.13, 0.13, 0, -0.98, 0)]]], 0.5, 1.1, e) };
  }
  if (look === 'wick') { // a candle that went looking for whoever lit it
    const wx = inkMat({ color: '#d9cfae' }), dk = wood('#2a2433'), fl = inkMat({ color: '#ffb040', emissive: '#ff8a20', glow: 2.6 }); mannequin(h, wood('#7a6e5c'), dk, 0.92); const dr = (r: number, y: number, n: number): G[] => Array.from({ length: n }, (_, i) => { const a = i * 2.4, l = 0.08 + 0.12 * Math.abs(Math.sin(i * 3.1)); return ell(0.024, l, 0.024, Math.cos(a) * r, y - l * 0.7, Math.sin(a) * r); }); put(h, 'head', wx, cyl(0.105, 0.12, 0.34, 0, 0.18, 0, 12), ...dr(0.11, 0.32, 9)); put(h, 'spine', wx, cyl(0.2, 0.15, 0.12, 0, 0.44, 0, 12), ...dr(0.17, 0.44, 10)); put(h, 'head', dk, cyl(0.01, 0.01, 0.08, 0, 0.39, 0)); put(h, 'head', fl, ell(0.05, 0.11, 0.05, 0, 0.5, 0), cone(0.03, 0.16, 7, 0, 0.62, 0)); crossed(h, 0.6);
    const e = inkMat({ color: '#ffb040', emissive: '#ff8a20', glow: 1.8 }); return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#8a6f34'), [cyl(0.022, 0.026, 0.8, 0, -0.24, 0), cyl(0.12, 0.05, 0.06, 0, -0.66, 0, 12)]], [wx, [cyl(0.05, 0.05, 0.24, 0, -0.8, 0, 10)]], [e, [ell(0.045, 0.1, 0.045, 0, -1, 0)]]], 0.5, 1.08, e) };
  }
  if (look === 'smudge') { // the side of somebody's hand, dragged across everybody
    const a = inkMat({ color: '#141019' }), b = inkMat({ color: '#241d2d' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.6 }); a.roughness = 1; const puff = (n: number, r: number, y: number, k: number, q: number): G[] => Array.from({ length: n }, (_, i) => { const t = i * 2.4 + q, e = Math.sin(i * 1.7 + q); return ell(k * (0.7 + 0.4 * Math.abs(Math.sin(i * 5 + q))), k * 0.9, k, Math.cos(t) * r * (1 - e * e * 0.5), y + e * r * 0.8, Math.sin(t) * r * (1 - e * e * 0.5)); });
    put(h, 'hips', a, ...puff(9, 0.24, -0.05, 0.2, 0)); put(h, 'spine', a, ...puff(16, 0.32, 0.28, 0.22, 1)); put(h, 'spine', b, ...puff(8, 0.4, 0.34, 0.13, 3)); put(h, 'head', a, ...puff(8, 0.12, 0.12, 0.13, 2)); put(h, 'head', red, ell(0.03, 0.045, 0.03, -0.08, 0.14, 0.27), ell(0.03, 0.045, 0.03, 0.09, 0.16, 0.27)); for (const s of ['L', 'R'] as const) { h.bones[`upperArm${s}`].position.x = s === 'L' ? 0.36 : -0.36; put(h, `upperArm${s}`, a, ell(0.14, 0.22, 0.14, 0, -0.12)); put(h, `foreArm${s}`, a, ell(0.13, 0.24, 0.13, 0, -0.18), ...puff(5, 0.1, -0.34, 0.1, 1)); put(h, `thigh${s}`, a, ell(0.15, 0.26, 0.15, 0, -0.2)); put(h, `shin${s}`, a, ell(0.14, 0.26, 0.15, 0, -0.22), ell(0.17, 0.08, 0.2, 0, -0.44, 0.04)); }
    const e = inkMat({ color: '#141019' }); return { h, side: 'R', weapon: weapon(h, 'R', [[e, [ell(0.22, 0.3, 0.22, 0, -0.2, 0), ell(0.16, 0.2, 0.18, 0.1, -0.42, 0.06)]]], 0.1, 0.7, e) };
  }
  if (look === 'sitter') { // eleven years in one chair. A hat for every one of them, and the pin that held them on
    const silk = inkMat({ color: '#2f6a5c', side: THREE.DoubleSide }), lace = inkMat({ color: '#d9cfc0', side: THREE.DoubleSide }), skin = inkMat({ color: '#cbb9a4' }), blk = inkMat({ color: '#1b1622', side: THREE.DoubleSide }), rose = inkMat({ color: '#b0486c' }), gilt = inkMat({ color: '#c99a2e', emissive: '#8a5a10', glow: 0.3 }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.4 }); mannequin(h, skin, blk, 0.9);
    put(h, 'hips', silk, skirt(0.15, 0.62, 0.98, 0.12, 0.9)); put(h, 'hips', blk, ell(0.24, 0.16, 0.26, 0, 0, -0.18)); put(h, 'hips', lace, ni(new THREE.CylinderGeometry(0.6, 0.64, 0.08, 26, 1, true).translate(0, -0.8, 0))); put(h, 'spine', silk, ell(0.13, 0.18, 0.11, 0, 0.05), ell(0.2, 0.18, 0.15, 0, 0.26)); put(h, 'spine', lace, cyl(0.075, 0.13, 0.17, 0, 0.45, 0, 14), ell(0.09, 0.14, 0.05, 0, 0.27, 0.13)); for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, silk, ell(0.13, 0.15, 0.13, 0, -0.06)); put(h, `foreArm${s}`, lace, ni(new THREE.ConeGeometry(0.1, 0.16, 12, 1, true).translate(0, -0.22, 0))); }
    put(h, 'head', blk, ni(new THREE.CylinderGeometry(0.42, 0.46, 0.035, 26).rotateX(-0.16).translate(0, 0.27, 0)), ni(new THREE.CylinderGeometry(0.15, 0.19, 0.17, 18).rotateX(-0.16).translate(0, 0.35, -0.02)), ell(0.12, 0.1, 0.12, 0, 0.18, -0.08)); put(h, 'head', rose, ell(0.09, 0.07, 0.09, 0.2, 0.33, 0.12), ell(0.07, 0.06, 0.07, 0.08, 0.34, 0.2), ell(0.075, 0.06, 0.07, 0.28, 0.32, -0.02)); const plume = (x: number, l: number, q: number): G => ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0.36, 0), new THREE.Vector3(x - 0.1, 0.4 + l, -0.1), new THREE.Vector3(x - 0.3, 0.3 + l * 0.8, -0.35 - q)), 10, 0.045, 5).scale(1, 1, 1)); put(h, 'head', lace, plume(-0.08, 0.42, 0), plume(-0.14, 0.32, 0.12), plume(-0.02, 0.5, 0.1)); crossed(h, 0.7); put(h, 'head', red, ell(0.018, 0.018, 0.012, 0, 0.14, 0.13));
    // the frame she's never quite got out of
    put(h, 'spine', gilt, ...[-1, 1].map((x) => box(0.07, 1.5, 0.07, x * 0.52, 0.42, -0.34)), box(1.16, 0.09, 0.08, 0, 1.18, -0.34), box(1.16, 0.09, 0.08, 0, -0.34, -0.34), ...[-1, 1].flatMap((x) => [1.18, -0.34].map((y) => ell(0.09, 0.09, 0.07, x * 0.54, y, -0.33))));
    const e = inkMat({ color: '#d5d0c0' }); return { h, side: 'R', weapon: weapon(h, 'R', [[gilt, [ell(0.055, 0.055, 0.055, 0, 0.16, 0), cyl(0.018, 0.018, 0.28, 0, 0, 0)]], [blk, [ni(new THREE.TorusGeometry(0.075, 0.014, 6, 16).rotateX(Math.PI / 2).translate(0, -0.14, 0))]], [e, [cyl(0.018, 0.008, 1.5, 0, -0.9, 0), cone(0.009, 0.16, 6).rotateX(Math.PI).translate(0, -1.72, 0)]]], 0.3, 1.8, e) };
  }
  if (look === 'lamp') { // the one he left on
    const en = inkMat({ color: '#7d3a2c' }), ins = inkMat({ color: '#d8c79a', side: THREE.DoubleSide }), st = inkMat({ color: '#8f929c' }), dk = wood('#1d1925'), bulb = inkMat({ color: '#fff0c0', emissive: '#ffd070', glow: 3 }); bulb.name = 'visor'; const shell = inkMat({ color: '#7d3a2c', side: THREE.DoubleSide }); const spring = (y0: number, y1: number, x: number): G => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) pts.push(new THREE.Vector3(x + Math.cos(i * 0.9) * 0.03, y0 + ((y1 - y0) * i) / 60, Math.sin(i * 0.9) * 0.03)); return ni(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.008, 4)); };
    put(h, 'hips', en, cyl(0.24, 0.3, 0.13, 0, 0, 0, 20), ell(0.17, 0.12, 0.17, 0, 0.08)); put(h, 'spine', st, box(0.05, 0.6, 0.05, -0.09, 0.24, 0), box(0.05, 0.6, 0.05, 0.09, 0.24, 0), ni(new THREE.CylinderGeometry(0.075, 0.075, 0.34, 14).rotateZ(Math.PI / 2).translate(0, 0.5, 0)), spring(0, 0.46, 0)); put(h, 'spine', dk, ni(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 12).rotateZ(Math.PI / 2).translate(0, 0.42, 0)));
    put(h, 'head', shell, ni(new THREE.CylinderGeometry(0.1, 0.4, 0.42, 22, 1, true).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.2, 0.18))); put(h, 'head', ins, ni(new THREE.CylinderGeometry(0.09, 0.385, 0.41, 22, 1, true).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.2, 0.185))); put(h, 'head', en, ell(0.125, 0.125, 0.14, 0, 0.25, -0.03), cyl(0.05, 0.05, 0.12, 0, 0.34, -0.12)); put(h, 'head', bulb, ell(0.12, 0.12, 0.13, 0, 0.17, 0.26));
    for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, st, box(0.035, 0.3, 0.035, -0.035, -0.15, 0), box(0.035, 0.3, 0.035, 0.035, -0.15, 0), spring(-0.02, -0.28, 0)); put(h, `upperArm${s}`, en, ell(0.075, 0.075, 0.075)); put(h, `foreArm${s}`, en, ell(0.06, 0.06, 0.06)); put(h, `foreArm${s}`, st, box(0.04, 0.3, 0.04, 0, -0.16, 0)); put(h, `foreArm${s}`, dk, ell(0.05, 0.06, 0.05, 0, -0.33)); put(h, `thigh${s}`, st, box(0.045, 0.4, 0.045, -0.045, -0.21, 0), box(0.045, 0.4, 0.045, 0.045, -0.21, 0), spring(-0.03, -0.38, 0)); put(h, `thigh${s}`, en, ell(0.09, 0.09, 0.09)); put(h, `shin${s}`, st, box(0.06, 0.4, 0.06, 0, -0.21, 0)); put(h, `shin${s}`, en, ell(0.07, 0.07, 0.07), cyl(0.1, 0.17, 0.09, 0, -0.45, 0.03, 16)); }
    // its own plug, on a yard of flex
    const e = inkMat({ color: '#d5b25a' }); return { h, side: 'R', weapon: weapon(h, 'R', [[dk, [ni(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.15, 0), new THREE.Vector3(0.03, -0.3, 0.02), new THREE.Vector3(-0.04, -0.7, 0), new THREE.Vector3(0.02, -1.15, 0)]), 24, 0.028, 6)), ni(new THREE.CylinderGeometry(0.17, 0.12, 0.3, 14).translate(0, -1.3, 0)), cyl(0.06, 0.09, 0.14, 0, -1.1, 0)]], [e, [box(0.035, 0.24, 0.07, -0.08, -1.56, 0), box(0.035, 0.24, 0.07, 0.08, -1.56, 0), box(0.06, 0.28, 0.035, 0, -1.58, 0.07)]]], 0.9, 1.75, e) };
  }
  if (look === 'sketch') {
    mannequin(h, wood(PAPER), wood(DARK)); crossed(h); const p = pencil(0.028, 0.62, -0.08); const e = edge();
    return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#9c7a3c'), [p.body]], [wood('#c9b48a'), [p.wood]], [e, [p.lead]]], 0.1, 0.72, e) };
  }
  if (look === 'quill') {
    mannequin(h, wood('#8f8796'), wood(DARK), 0.9); crossed(h, 0.8); const page = inkMat({ color: '#a89c82', pattern: 'page', side: THREE.DoubleSide }); put(h, 'spine', page, skirt(0.12, 0.34, 0.75, 0.46, 1.4, 1.1)); put(h, 'head', page, ni(new THREE.ConeGeometry(0.19, 0.36, 7, 1, true).translate(0, 0.26, -0.03)));
    const e = inkMat({ color: '#7a1008', emissive: INK.red, glow: 0.8 }); const nib = ni(new THREE.ConeGeometry(0.03, 0.17, 4).rotateX(Math.PI).translate(0, -0.42, 0)); const feather = ni(new THREE.SphereGeometry(1, 8, 6).scale(0.055, 0.3, 0.01).translate(0.02, 0.18, 0));
    return { h, side: 'R', weapon: weapon(h, 'R', [[wood(DARK), [cyl(0.012, 0.014, 0.5, 0, -0.1, 0)]], [wood('#cfc6b4'), [feather]], [e, [nib]]], 0.1, 0.5, e) };
  }
  if (look === 'hatcher') {
    mannequin(h, wood(GREY), wood(DARK), 1.05); const page = inkMat({ color: '#6d6474', side: THREE.DoubleSide }); put(h, 'hips', page, skirt(0.17, 0.42, 0.78, 0.08, 2.2)); put(h, 'spine', page, skirt(0.1, 0.36, 0.5, 0.5, 0.7)); put(h, 'head', page, ni(new THREE.SphereGeometry(0.175, 12, 8, 0.9 + Math.PI / 2 - 0.3, Math.PI * 2 - 1.2).scale(1, 1.25, 1.1).translate(0, 0.15, -0.01)));
    crossed(h, 0.7); const e = edge('#c8c2b4'); // a steel rule, ground to a scythe
    const blade = box(0.05, 0.85, 0.02).rotateZ(0.32).translate(-0.17, -1.3, 0), t = box(0.03, 0.035, 0.03);
    return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#5b4a34'), [cyl(0.02, 0.024, 1.7, 0, -0.35, 0)]], [e, [blade, ...[0, 1, 2, 3, 4].map((i) => t.clone().translate(-0.06 - i * 0.05, -1.02 - i * 0.14, 0))]]], 0.7, 1.6, e) };
  }
  if (look === 'eraser') {
    const rub = inkMat({ color: '#a8787a' }), sleeve = inkMat({ color: '#37405e' }), dk = wood(DARK), band = inkMat({ color: '#c9bfa8' });
    put(h, 'hips', dk, ell(0.24, 0.15, 0.2)); put(h, 'spine', sleeve, box(0.72, 0.42, 0.46, 0, 0.16, 0)); put(h, 'spine', band, box(0.735, 0.05, 0.475, 0, 0.06, 0), box(0.735, 0.05, 0.475, 0, 0.28, 0)); const top = ni(new THREE.BoxGeometry(0.66, 0.36, 0.4, 4, 3, 4)); const p = top.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.1) p.setY(i, p.getY(i) - 0.05 * Math.abs(Math.sin(p.getX(i) * 9 + p.getZ(i) * 5))); top.translate(0, 0.53, 0); top.computeVertexNormals(); put(h, 'spine', rub, top);
    h.bones.head.position.y = 0.62; put(h, 'head', dk, ell(0.09, 0.07, 0.09, 0, 0.1, 0.16)); const red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.8 }); put(h, 'head', red, box(0.13, 0.02, 0.02, 0, 0.1, 0.24));
    for (const s of ['L', 'R'] as const) { h.bones[`upperArm${s}`].position.x = s === 'L' ? 0.44 : -0.44; put(h, `upperArm${s}`, dk, ell(0.13, 0.13, 0.13), ell(0.095, 0.18, 0.095, 0, -0.15)); put(h, `foreArm${s}`, rub, box(0.21, 0.32, 0.21, 0, -0.16, 0)); put(h, `foreArm${s}`, dk, ell(0.1, 0.1, 0.1, 0, -0.33)); put(h, `thigh${s}`, dk, ell(0.13, 0.22, 0.13, 0, -0.2)); put(h, `shin${s}`, sleeve, box(0.21, 0.36, 0.22, 0, -0.24, 0)); put(h, `shin${s}`, rub, box(0.23, 0.13, 0.32, 0, -0.435, 0.04)); }
    const e = inkMat({ color: '#a8787a' });
    return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#5b4a34'), [cyl(0.03, 0.035, 1.1, 0, -0.4, 0)]], [e, [box(0.36, 0.34, 0.62, 0, -0.98, 0)]], [sleeve, [box(0.38, 0.36, 0.3, 0, -0.98, 0)]]], 0.7, 1.15, e) };
  }
  if (look === 'stitch') { // a bookbinder's mannequin: apron, sewn all over, with a needle as long as her arm
    mannequin(h, wood('#a08f74'), wood(DARK), 0.92); crossed(h, 0.8); const ap = inkMat({ color: '#7d3a35', side: THREE.DoubleSide }), th = inkMat({ color: '#d8cbb0' }); put(h, 'hips', ap, skirt(0.16, 0.34, 0.66, 0.1, 3.1, 1.6)); put(h, 'spine', ap, ni(new THREE.CylinderGeometry(0.225, 0.15, 0.42, 14, 1, true, -1, 2).translate(0, 0.22, 0)));
    for (const [b, y, q] of [['spine', 0.12, 0.13], ['spine', 0.3, 0.215], ['head', 0.05, 0.1], ['upperArmR', -0.16, 0.062], ['upperArmL', -0.16, 0.062], ['foreArmL', -0.1, 0.054], ['foreArmL', -0.17, 0.052], ['thighL', -0.2, 0.09], ['thighR', -0.26, 0.09]] as const) put(h, b, th, ni(new THREE.TorusGeometry(q, 0.009, 5, 16).rotateX(Math.PI / 2 + 0.3).translate(0, y, 0)));
    put(h, 'handL', th, ni(new THREE.TorusGeometry(0.07, 0.03, 6, 14).translate(0, -0.05, 0))); const e = edge('#c9ccd2');
    return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#5b4a34'), [cyl(0.03, 0.03, 0.12, 0, 0.02, 0)]], [e, [cyl(0.018, 0.013, 1.15, 0, -0.6, 0), ni(new THREE.ConeGeometry(0.013, 0.24, 6).rotateX(Math.PI).translate(0, -1.29, 0)), ni(new THREE.TorusGeometry(0.035, 0.01, 5, 12).scale(0.7, 1.6, 1).translate(0, 0.08, 0))]]], 0.3, 1.4, e) };
  }
  if (look === 'rule') { // EDGE, before he was EDGE: everything about him's a ruler, and there's not a curve on him
    const st = inkMat({ color: '#b9bcc4' }), yl = inkMat({ color: '#a8873e' }), dk = inkMat({ color: '#1d1a26' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.8 }), page = inkMat({ color: '#3a3346', side: THREE.DoubleSide });
    put(h, 'hips', dk, box(0.26, 0.16, 0.16)); put(h, 'hips', page, skirt(0.17, 0.4, 0.74, 0.04, 0.4, 0.5)); put(h, 'spine', yl, box(0.2, 0.3, 0.12, 0, 0.04, 0), box(0.4, 0.26, 0.17, 0, 0.3, 0)); put(h, 'spine', dk, ...[0, 1, 2, 3, 4, 5, 6].map((i) => box(i % 3 ? 0.06 : 0.12, 0.012, 0.18, -0.14 + (i % 3 ? 0 : 0.03), 0.2 + i * 0.033, 0)), box(0.07, 0.1, 0.07, 0, 0.46, 0));
    put(h, 'head', yl, ni(new THREE.CylinderGeometry(0.02, 0.15, 0.46, 3).rotateY(Math.PI).scale(1, 1, 0.8).translate(0, 0.24, 0))); put(h, 'head', red, box(0.15, 0.022, 0.03, 0, 0.12, 0.09)); put(h, 'head', st, box(0.012, 0.5, 0.2, 0, 0.32, -0.06));
    for (const s of ['L', 'R'] as const) { const k = s === 'L' ? 1 : -1; put(h, `upperArm${s}`, yl, ni(new THREE.CylinderGeometry(0.02, 0.17, 0.3, 3).rotateZ(k * -1.2).translate(k * 0.06, 0.05, 0))); put(h, `upperArm${s}`, dk, box(0.075, 0.27, 0.07, 0, -0.14, 0)); put(h, `foreArm${s}`, st, box(0.09, 0.28, 0.06, 0, -0.14, 0)); put(h, `foreArm${s}`, dk, box(0.07, 0.09, 0.06, 0, -0.32, 0)); put(h, `thigh${s}`, dk, box(0.11, 0.4, 0.1, 0, -0.21, 0)); put(h, `shin${s}`, st, box(0.1, 0.4, 0.09, 0, -0.21, 0)); put(h, `shin${s}`, dk, box(0.1, 0.07, 0.26, 0, -0.455, 0.06)); }
    const e = inkMat({ color: '#d5d8de', emissive: INK.red, glow: 0.12 }); const mk = (sd: 'L' | 'R', ed: InkMat) => weapon(h, sd, [[ed, [ruler(1.6, 0.1)]], [dk, [cyl(0.026, 0.026, 0.36, 0, 0, 0), box(0.16, 0.035, 0.06, 0, -0.18, 0), ...ticks(1.5, 0.1)]]], 0.3, 1.8, ed);
    const second = mk('L', inkMat({ color: '#d5d8de', emissive: INK.red, glow: 0.9 })); second.group.visible = false; return { h, side: 'R', weapon: mk('R', e), second };
  }
  // the Proofreader: tall, robed in marked pages, a red pen for a sword
  mannequin(h, wood('#4a4452'), wood('#15121b'), 0.95); const page = inkMat({ color: '#cbbf9f', pattern: 'page', side: THREE.DoubleSide }), black = inkMat({ color: '#221d2b', side: THREE.DoubleSide }); put(h, 'hips', page, skirt(0.17, 0.5, 0.9, 0.1, 1.1)); put(h, 'spine', black, skirt(0.11, 0.42, 0.72, 0.52, 2.6, 0.7)); put(h, 'spine', page, ni(new THREE.CylinderGeometry(0.31, 0.12, 0.3, 14, 1, true, 0.9, Math.PI * 2 - 1.8).translate(0, 0.55, -0.02)));
  const lens = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.6 }); const rim = (x: number) => ni(new THREE.TorusGeometry(0.052, 0.011, 6, 18).translate(x, 0.165, 0.125)); put(h, 'head', lens, rim(-0.06), rim(0.06), box(0.03, 0.012, 0.012, 0, 0.165, 0.13)); put(h, 'head', black, cone(0.12, 0.46, 5, 0, 0.44, -0.03));
  const e = inkMat({ color: '#a01208', emissive: INK.red, glow: 0.55 });
  return { h, side: 'R', weapon: weapon(h, 'R', [[wood('#1a1620'), [cyl(0.035, 0.035, 0.5, 0, 0.02, 0)]], [wood('#c8bd9f'), [cyl(0.042, 0.042, 0.05, 0, -0.24, 0)]], [e, [ni(new THREE.CylinderGeometry(0.045, 0.03, 0.7, 4).scale(1, 1, 0.4).translate(0, -0.6, 0)), ni(new THREE.ConeGeometry(0.03, 0.3, 4).rotateX(Math.PI).scale(1, 1, 0.4).translate(0, -1.1, 0))]]], 0.25, 1.25, e) };
}

/** Ink that got up. */
export function makeBlot(): { root: THREE.Group; mat: InkMat; body: THREE.Mesh } {
  const mat = inkMat({ color: '#0f0c17' }); mat.roughness = 0.18; const g = new THREE.IcosahedronGeometry(0.42, 3); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); v.multiplyScalar(1 + 0.16 * Math.sin(n.x * 7 + 1) * Math.sin(n.y * 6) * Math.sin(n.z * 8 + 2) + 0.35 * Math.max(0, n.y - 0.6)); if (v.y < -0.2) v.y = -0.2; p.setXYZ(i, v.x, v.y + 0.2, v.z); } g.computeVertexNormals();
  const root = new THREE.Group(), body = new THREE.Mesh(g, mat); body.castShadow = true; root.add(body); const red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2 }); const e = new THREE.Mesh(mergeGeometries([ell(0.05, 0.03, 0.03, -0.12, 0.36, 0.36), ell(0.05, 0.03, 0.03, 0.12, 0.36, 0.36)]), red); body.add(e); return { root, mat, body };
}

/** A book that isn't. Shut, it's got something shining on it; open, it's all teeth. */
export function makeFolio(): { root: THREE.Group; mat: InkMat; body: THREE.Group; lid: THREE.Group; bait: THREE.Mesh } {
  const mat = inkMat({ color: '#7a2f2a' }), pg = inkMat({ color: '#d2c5a5' }), gilt = inkMat({ color: '#b08d3c' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2 }); const root = new THREE.Group(), body = new THREE.Group(), lid = new THREE.Group(); root.add(body);
  const add = (g: THREE.Group, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); }; const teeth = (y: number, up: number): G[] => { const o: G[] = []; for (let i = 0; i < 7; i++) o.push(ni(new THREE.ConeGeometry(0.055, 0.2, 4).rotateX(up > 0 ? 0 : Math.PI).translate(-0.42 + i * 0.14, y, 0.42))); for (const x of [-0.46, 0.46]) for (let i = 0; i < 4; i++) o.push(ni(new THREE.ConeGeometry(0.05, 0.17, 4).rotateX(up > 0 ? 0 : Math.PI).translate(x, y, 0.28 - i * 0.18))); return o; };
  add(body, mat, box(1.12, 0.05, 1, 0, 0.03, 0), box(1.12, 0.42, 0.06, 0, 0.22, -0.5)); add(body, pg, box(1.02, 0.16, 0.92, 0, 0.13, 0), ...teeth(0.27, 1)); lid.position.set(0, 0.42, -0.48); body.add(lid); add(lid, mat, box(1.12, 0.05, 1, 0, 0.02, 0.48)); add(lid, pg, box(1.02, 0.14, 0.92, 0, -0.08, 0.48)); const t = teeth(-0.2, -1).map((q) => q.translate(0, 0, 0.46)); add(lid, pg, ...t); add(lid, gilt, ...[-1, 1].flatMap((a) => [0.04, 0.92].map((z) => box(0.2, 0.06, 0.2, a * 0.47, 0.022, z)))); add(lid, red, ell(0.09, 0.05, 0.05, -0.24, -0.02, 0.97), ell(0.09, 0.05, 0.05, 0.24, -0.02, 0.97));
  const bait = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), inkMat({ color: '#ffd890', emissive: '#ffd890', glow: 2 })); bait.position.y = 0.95; root.add(bait); return { root, mat, body, lid, bait };
}

export interface Pose { state: string; t: number; wind: number; hit: number; tm: number; dt: number; /** The bigger ones want to know which move, how fast they're going, and how far round you are. */ move?: string; speed?: number; rel?: number }
/** A flower somebody did by accident, and couldn't do again. It spits. */
export function makeBloom(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const mat = inkMat({ color: '#b8406e', pattern: 'wash', side: THREE.DoubleSide }), st = inkMat({ color: '#4f7a62', pattern: 'wash' }), gold = inkMat({ color: '#d8a030', emissive: '#ff9a20', glow: 0.5 }); const root = new THREE.Group(), head = new THREE.Group(); const add = (g: THREE.Group, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); return x; };
  add(root, st, ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 0.6, -0.35), new THREE.Vector3(0, 1.25, 0)), 10, 0.07, 7)), ...[0, 1, 2, 3, 4].map((i) => ell(0.2, 0.05, 0.62, 0, 0.12, 0.55).rotateX(-0.25).rotateY(i * 1.257 + 0.4)));
  head.position.y = 1.25; root.add(head); const core = add(head, gold, ell(0.2, 0.2, 0.2, 0, 0, 0.12)); const petals: THREE.Group[] = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.rotation.z = (i / 7) * Math.PI * 2; const q = new THREE.Group(); add(q, mat, ell(0.2, 0.42, 0.04, 0, 0.42, 0)); g.add(q); head.add(g); petals.push(q); } let o = 0.2;
  return { root, mat, pose({ state, t, wind, hit, tm, dt }) { const to = state === 'idle' ? -1.25 : state === 'attack' ? (t < wind ? -1.1 * Math.min(1, t / wind) : t < hit + 0.2 ? 0.55 : 0.1) : state === 'dead' ? 1.5 : state === 'broken' ? 1.1 : 0.1 + Math.sin(tm * 2) * 0.08; o += (to - o) * Math.min(1, dt * (state === 'attack' && t > wind ? 26 : 8)); for (const p of petals) p.rotation.x = -o; core.scale.setScalar(state === 'attack' && t < hit ? 1 + 0.9 * Math.min(1, t / wind) : 1); head.position.y = state === 'dead' ? Math.max(0.2, 1.25 - t * 3) : 1.25 + Math.sin(tm * 1.7) * 0.05; head.rotation.x = state === 'broken' || state === 'dead' ? 1.1 : state === 'idle' ? -0.9 : 0; } };
}
/** What comes off a rubber: a bit of rubber, a bit of whoever it was used on. Runs up to you, and goes off. */
export function makeCrumb(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const mat = inkMat({ color: '#c58a90' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2 }), dk = inkMat({ color: '#26222e' }); const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const g = new THREE.IcosahedronGeometry(0.34, 1); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.22 * Math.sin(p.getX(i) * 13 + p.getY(i) * 9) * Math.cos(p.getZ(i) * 11); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); const b = new THREE.Mesh(g, mat); b.castShadow = true; b.position.y = 0.46; body.add(b); const eye = new THREE.Mesh(mergeGeometries([ell(0.05, 0.05, 0.03, -0.11, 0.05, 0.31), ell(0.05, 0.05, 0.03, 0.11, 0.05, 0.31)]), red); b.add(eye);
  const legs = [-1, 1].map((s) => { const l = new THREE.Mesh(cyl(0.03, 0.045, 0.3, 0, -0.13, 0), dk); l.position.set(s * 0.13, 0.28, 0); body.add(l); return l; });
  return { root, mat, pose({ state, t, wind, tm, dt }) { void dt; const run = state === 'chase' || state === 'home'; legs.forEach((l, i) => (l.rotation.x = run ? Math.sin(tm * 26 + i * Math.PI) * 0.9 : 0)); body.position.y = run ? Math.abs(Math.sin(tm * 26)) * 0.08 : 0; const k = state === 'attack' ? 1 + 0.55 * Math.min(1, t / wind) + Math.sin(t * 60) * 0.05 : state === 'dead' ? Math.max(0.01, 1 - t * 7) : state === 'idle' ? 1 + Math.sin(tm * 2) * 0.03 : 1; b.scale.setScalar(k); mat.emissive.set(state === 'attack' && Math.sin(t * 40) > 0 ? '#ff2a1c' : '#000000'); mat.emissiveIntensity = 0.8; } };
}

/** An idea he had at three in the morning. */
export function makeMoth(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const mat = inkMat({ color: '#9a8f7c', pattern: 'page', side: THREE.DoubleSide }), fur = inkMat({ color: '#4a4236' }), eye = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2.2 }); const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const add = (g: THREE.Group, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); };
  add(body, fur, ell(0.1, 0.1, 0.24, 0, 0, -0.1), ell(0.12, 0.12, 0.13, 0, 0.02, 0.14), ...[-1, 1].map((s) => ni(new THREE.ConeGeometry(0.03, 0.3, 4).rotateX(1).rotateY(s * 0.5).translate(s * 0.09, 0.16, 0.3)))); add(body, eye, ell(0.045, 0.045, 0.035, -0.07, 0.04, 0.24), ell(0.045, 0.045, 0.035, 0.07, 0.04, 0.24));
  const wings = [-1, 1].map((s) => { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.bezierCurveTo(0.3, 0.5, 0.85, 0.42, 0.8, 0.1); sh.bezierCurveTo(0.78, -0.1, 0.5, -0.12, 0.42, -0.14); sh.bezierCurveTo(0.6, -0.3, 0.42, -0.62, 0.2, -0.5); sh.bezierCurveTo(0.08, -0.4, 0.02, -0.2, 0, -0.1); sh.closePath(); const q = ni(new THREE.ShapeGeometry(sh, 8).rotateX(Math.PI / 2)); if (s < 0) q.scale(-1, 1, 1); add(g, mat, q); add(g, fur, ni(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 12).translate(s * 0.5, 0.004, 0.16))); g.position.set(s * 0.06, 0.05, 0.05); body.add(g); return g; }); let y = 0.3;
  return { root, mat, pose({ state, t, wind, hit, tm, dt }) { const flap = state === 'idle' ? 0.12 : state === 'dead' || state === 'broken' ? 0.1 : state === 'attack' && t < wind ? 0.3 : 1; const a = state === 'idle' ? 1.25 + Math.sin(tm * 2) * 0.08 : state === 'attack' && t < wind ? 1.1 : state === 'attack' && t < hit + 0.1 ? 0.1 : Math.sin(tm * 26) * 0.85 * flap; wings[1].rotation.z = a; wings[0].rotation.z = -a; const to = state === 'dead' || state === 'broken' ? 0.12 : state === 'idle' ? 0.3 : state === 'attack' ? (t < wind ? 1.75 : 0.95) : 1.25 + Math.sin(tm * 3.1) * 0.2; y += (to - y) * Math.min(1, dt * 7); body.position.y = y; body.position.x = state === 'chase' ? Math.sin(tm * 5.3) * 0.18 : 0; body.rotation.x = state === 'attack' ? (t < wind ? -0.5 : 0.5) : 0.1; } };
}

/** A page folded into a dart, and thrown a long time ago. Nobody ever told it to land. */
export function makeDart(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const mat = inkMat({ color: '#d2c5a5', pattern: 'page', side: THREE.DoubleSide }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2 }); const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const tri = (...v: number[][]): G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return g; };
  const m = new THREE.Mesh(mergeGeometries([-1, 1].flatMap((s) => [tri([0, 0.05, 0.85], [s * 0.56, 0.13, -0.5], [s * 0.05, 0.05, -0.5]), tri([0, 0.05, 0.85], [s * 0.05, 0.05, -0.5], [0, -0.24, -0.5])])), mat); m.castShadow = true; body.add(m); body.add(new THREE.Mesh(mergeGeometries([ell(0.03, 0.03, 0.06, -0.1, 0.09, 0.32), ell(0.03, 0.03, 0.06, 0.1, 0.09, 0.32)]), red)); let y = 0.3, rx = 0, rz = 0;
  return { root, mat, pose({ state, t, wind, hit, tm, dt }) { const a = state === 'attack', w = a && t < wind, dn = state === 'dead' || state === 'broken', k = Math.min(1, dt * 8); y += ((dn ? 0.25 : state === 'idle' ? 1 + Math.sin(tm * 1.3) * 0.25 : w ? 2.1 : a && t < hit + 0.1 ? 0.95 : 1.5 + Math.sin(tm * 2.6) * 0.3) - y) * k; rx += ((dn ? 0.5 : w ? -0.75 : a && t < hit + 0.1 ? 0.5 : Math.sin(tm * 2.6 + 1.5) * 0.2) - rx) * k; rz += ((state === 'chase' ? Math.sin(tm * 1.9) * 0.7 : dn ? 1.1 : 0) - rz) * k; body.position.y = y; body.rotation.set(rx, w ? Math.sin(tm * 40) * 0.05 : 0, rz); } };
}
/** A wrong number, on legs. Rings, and runs at you, and rings. */
export function makeRinger(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const mat = inkMat({ color: '#2a2534' }), br = inkMat({ color: '#b08d3c' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2 }); mat.roughness = 0.25; const root = new THREE.Group(), body = new THREE.Group(), top = new THREE.Group(); root.add(body); const add = (g: THREE.Group, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); return x; };
  body.position.y = 0.3; add(body, mat, ni(new THREE.CylinderGeometry(0.17, 0.33, 0.34, 4).rotateY(Math.PI / 4).translate(0, 0.17, 0)), box(0.3, 0.05, 0.1, 0, 0.36, 0)); add(body, br, ni(new THREE.TorusGeometry(0.1, 0.02, 6, 20).rotateX(-0.42).translate(0, 0.18, 0.19))); add(body, red, ell(0.045, 0.045, 0.03, 0, 0.18, 0.2)); top.position.y = 0.42; body.add(top); add(top, mat, ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.24, 0, 0), new THREE.Vector3(0, 0.16, 0), new THREE.Vector3(0.24, 0, 0)), 10, 0.045, 7)), ...[-1, 1].map((s) => cyl(0.06, 0.085, 0.09, s * 0.25, -0.02, 0, 10)));
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const l = add(new THREE.Group(), mat, cyl(0.022, 0.03, 0.34, 0, -0.15, 0, 6)); l.position.set(x * 0.17, 0.03, z * 0.16); l.rotation.z = x * 0.35; body.add(l); return l; });
  return { root, mat, pose({ state, t, wind, tm }) { const run = state === 'chase' || state === 'home', a = state === 'attack'; legs.forEach((l, i) => (l.rotation.x = run ? Math.sin(tm * 30 + (i % 3 ? 0 : Math.PI)) * 0.8 : 0)); const rg = a || (run && Math.sin(tm * 3.2) > 0.1) ? 1 : 0; top.position.y = 0.42 + rg * Math.abs(Math.sin(tm * 46)) * 0.09; top.rotation.z = rg * Math.sin(tm * 46) * 0.16; body.rotation.z = rg * Math.sin(tm * 38) * 0.05; const k = a ? 1 + 0.5 * Math.min(1, t / wind) : state === 'dead' ? Math.max(0.01, 1 - t * 7) : 1; body.scale.setScalar(k); mat.emissive.set(a && Math.sin(t * 40) > 0 ? '#ff2a1c' : '#000000'); mat.emissiveIntensity = 0.8; } };
}
/** NUMBER NINE: a rough with no cross on it, because nobody ever got round to it. */
export function makeNine(): Humanoid { const h = new Humanoid(false); const a = inkMat({ color: '#c9bc9e' }); mannequin(h, a, inkMat({ color: '#5a5348' })); const l = new THREE.LineBasicMaterial({ color: '#5a5348' }); for (const [b, y, q] of [['head', 0.14, 0.15], ['spine', 0.25, 0.24]] as const) for (const rx of [0, Math.PI / 2]) { const c = new THREE.LineLoop(new THREE.CircleGeometry(q, 32), l); c.rotation.x = rx; c.position.y = y; h.bones[b].add(c); } return h; }
/** DOG-EAR: a page corner that got folded so many times it sat up. */
export function makeDog(): { root: THREE.Group; head: THREE.Group; tail: THREE.Group } {
  const pg = inkMat({ color: '#e0d3b2', pattern: 'page', side: THREE.DoubleSide }), sh = inkMat({ color: '#b3a47f', side: THREE.DoubleSide }), dk = inkMat({ color: '#26222e' }); const root = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
  const tri = (...p: number[]): G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }; const both = (...p: number[]): G[] => { const m = p.map((v, i) => (i % 3 === 0 ? -v : v)); return [tri(...p), tri(...m)]; }; const add = (g: THREE.Group, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); };
  add(root, pg, ...both(0, 0.78, 0.28, 0.26, 0.02, 0.3, 0, 0.42, -0.42), ...both(0, 0.78, 0.28, 0.26, 0.02, 0.3, 0, 0.12, 0.42)); add(root, sh, ...both(0, 0.42, -0.42, 0.26, 0.02, 0.3, 0.3, 0.02, -0.4), ...both(0.02, 0.4, 0.3, 0.1, 0, 0.44, 0.17, 0, 0.32));
  head.position.set(0, 0.74, 0.26); add(head, pg, ...both(0, 0.3, 0, 0.2, 0.08, 0.02, 0, 0.02, 0.42), ...both(0, 0.3, 0, 0.2, 0.08, 0.02, 0, 0.1, -0.2)); add(head, sh, ...both(0, 0.02, 0.42, 0.2, 0.08, 0.02, 0, -0.06, 0.04), tri(0.06, 0.28, 0, 0.2, 0.09, 0, 0.27, 0.42, -0.06), tri(-0.06, 0.28, 0, -0.2, 0.09, 0, -0.3, 0.16, 0.16)); add(head, dk, ell(0.025, 0.03, 0.02, 0.085, 0.16, 0.14), ell(0.025, 0.03, 0.02, -0.085, 0.16, 0.14), ell(0.035, 0.028, 0.03, 0, 0.035, 0.42)); root.add(head);
  tail.position.set(0, 0.4, -0.4); add(tail, pg, ...both(0, 0, 0, 0.05, 0.02, -0.02, 0, 0.36, -0.2)); root.add(tail); root.scale.setScalar(1.15); return { root, head, tail };
}

/** SCRATCH: the first scribble of Pip. */
export function makeScratch(): THREE.Group {
  const g = new THREE.Group(); const mat = new THREE.LineBasicMaterial({ color: '#efe3c4' }); const pts: THREE.Vector3[] = []; for (let i = 0; i < 260; i++) { const a = i * 0.42, b = i * 0.037; const r = 0.2 + 0.025 * Math.sin(i * 1.7); pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(b) * r, Math.sin(b * 2.1) * r * 0.85, Math.sin(a) * r)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), inkMat({ color: '#d8cbb0' })); g.add(core); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), inkMat({ color: '#0f3d30', emissive: INK.mint, glow: 1.8 })); eye.position.set(0, 0.02, 0.13); g.add(eye);
  const an = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.18, 0), new THREE.Vector3(0.03, 0.27, 0), new THREE.Vector3(-0.02, 0.34, 0)]), mat); g.add(an); return g;
}
