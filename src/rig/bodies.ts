// Who's down here. The drafts are an artist's wooden mannequins, never given faces; the rest are what was used on them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import { Humanoid } from './humanoid';
import type { Bone } from './pose';

type G = THREE.BufferGeometry;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const ell = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0): G => ni(new THREE.SphereGeometry(1, 14, 10).scale(rx, ry, rz).translate(x, y, z));
const cyl = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 8): G => ni(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z));
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => ni(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
const cone = (r: number, h: number, n: number, x = 0, y = 0, z = 0): G => ni(new THREE.ConeGeometry(r, h, n).translate(x, y, z));

/** A weapon in a hand: it points down its own -Y, on from the arm. `base`..`tip` is the part that cuts. */
export interface Weapon { group: THREE.Group; base: THREE.Vector3; tip: THREE.Vector3; edge: InkMat }

function put(h: Humanoid, b: Bone, mat: InkMat, ...gs: G[]): void {
  const m = new THREE.Mesh(mergeGeometries(gs), mat); m.castShadow = true; m.receiveShadow = true; h.bones[b].add(m); if (!h.mats.includes(mat)) h.mats.push(mat);
}
function weapon(h: Humanoid, side: 'L' | 'R', parts: [InkMat, G[]][], base: number, tip: number, edge: InkMat): Weapon {
  const g = new THREE.Group(); for (const [m, gs] of parts) { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); if (!h.mats.includes(m)) h.mats.push(m); }
  h.bones[`hand${side}`].add(g); return { group: g, base: new THREE.Vector3(0, -base, 0), tip: new THREE.Vector3(0, -tip, 0), edge };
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
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 0.5 - p.getY(i) / len; const w = 1 + k * 0.16 * Math.sin(a * 7 + seed); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); if (k > 0.99) p.setY(i, p.getY(i) + 0.13 * Math.abs(Math.sin(a * 5.5 + seed * 3)) * len); }
  g.translate(0, y - len / 2, 0); g.computeVertexNormals(); return ni(g);
}

export interface Body { h: Humanoid; weapon: Weapon; side: 'L' | 'R' }
export type Look = 'sketch' | 'hatcher' | 'quill' | 'eraser' | 'proof' | 'first';
const PAPER = '#b9ab8e', GREY = '#77717a', DARK = '#26222e';

export function makeHero(): { h: Humanoid; w: Weapon; flask: THREE.Mesh } {
  const h = new Humanoid(true);
  const steel = inkMat({ color: '#cfd6dc' }), grip = inkMat({ color: '#2b2540' }), edge = inkMat({ color: '#5ef0c8', emissive: INK.mint, glow: 0.75 });
  // the Edge Blade, down here where there's no current: a real edge, with a line of its light left in it
  const blade = ni(new THREE.CylinderGeometry(0.062, 0.05, 0.98, 4).scale(1, 1, 0.26).translate(0, -0.71, 0)), tip = ni(new THREE.ConeGeometry(0.05, 0.2, 4).rotateX(Math.PI).scale(1, 1, 0.26).translate(0, -1.3, 0));
  const w = weapon(h, 'L', [[steel, [blade, tip]], [grip, [cyl(0.02, 0.022, 0.26, 0, -0.03, 0), box(0.3, 0.045, 0.06, 0, -0.18, 0)]], [edge, [box(0.014, 0.9, 0.045, 0, -0.72, 0), ell(0.032, 0.032, 0.032, 0, 0.12, 0)]]], 0.2, 1.4, edge);
  const flask = new THREE.Mesh(mergeGeometries([cyl(0.05, 0.07, 0.11, 0, 0, 0, 8), cyl(0.026, 0.03, 0.05, 0, 0.08, 0)]), inkMat({ color: '#e07820', emissive: '#ff8a20', glow: 1.2 })); flask.position.set(0, -0.06, 0.06); flask.visible = false; h.bones.handL.add(flask);
  return { h, w, flask };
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
  const h = new Humanoid(false);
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

/** SCRATCH: the first scribble of Pip. */
export function makeScratch(): THREE.Group {
  const g = new THREE.Group(); const mat = new THREE.LineBasicMaterial({ color: '#efe3c4' }); const pts: THREE.Vector3[] = []; for (let i = 0; i < 260; i++) { const a = i * 0.42, b = i * 0.037; const r = 0.2 + 0.025 * Math.sin(i * 1.7); pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(b) * r, Math.sin(b * 2.1) * r * 0.85, Math.sin(a) * r)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), inkMat({ color: '#d8cbb0' })); g.add(core); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), inkMat({ color: '#0f3d30', emissive: INK.mint, glow: 1.8 })); eye.position.set(0, 0.02, 0.13); g.add(eye);
  const an = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.18, 0), new THREE.Vector3(0.03, 0.27, 0), new THREE.Vector3(-0.02, 0.34, 0)]), mat); g.add(an); return g;
}
