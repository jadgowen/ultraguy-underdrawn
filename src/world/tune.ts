// The Score's moving parts: the notes coming along the Stave, the keys that are about to be played, and a row of metronomes
// that all agree with each other, which metronomes don't.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import { type G, ni } from './brush';
import { keyAt, KEYS, runnerAt, runners } from './level';

/** The head of a note, sat on the line; where its stem goes is up to you. */
export const head = (r: number): G => ni(new THREE.SphereGeometry(r, 14, 10).scale(1.32, 0.86, 0.86).rotateZ(0.36));
export const flag = (h: number): G => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.1, -0.34, 0.62, -0.42, 0.44, -1.1); s.bezierCurveTo(0.5, -0.66, 0.16, -0.6, 0, -0.5); return ni(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 6 }).scale(h, h, 1)); };
export interface TuneParts { update(beat: number): { landed: number[]; struck: number[] } }

export function tuneParts(g: THREE.Group): TuneParts {
  const ink = inkMat({ color: '#2b2636' }), red = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.22, 0.16) }), brass = inkMat({ color: '#b08d3c' }), wood = inkMat({ color: '#6b3f34', pattern: 'wood' }), cream = inkMat({ color: '#d9ceb0' });
  const note = mergeGeometries([head(0.5).translate(0, 0.44, 0), ni(new THREE.BoxGeometry(0.09, 2, 0.09).translate(0.58, 1.55, 0)), flag(0.9).translate(0.58, 2.52, -0.03)]);
  const rs = runners.map((r) => { const m = new THREE.Mesh(note, ink); m.castShadow = true; const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 24).rotateX(-Math.PI / 2), red); g.add(m, ring); return { r, m, ring, n: NaN }; });
  const d = (KEYS.z1 - KEYS.z0) / KEYS.n, h = (KEYS.y1 - KEYS.y0) / KEYS.n;
  const ks = Array.from({ length: KEYS.n }, (_, i) => {
    const top = KEYS.y0 + h * (i + 1), z = KEYS.z0 + d * (i + 0.5), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 0.24, 0.16), transparent: true, opacity: 0, depthWrite: false }), glow = new THREE.Mesh(new THREE.PlaneGeometry(KEYS.w * 2 - 0.2, d - 0.16).rotateX(-Math.PI / 2), mat); glow.position.set(0, top + 0.02, z);
    // a felt hammer over each, because it is a piano, and that is what does it
    const ham = new THREE.Group(), felt = new THREE.Mesh(ni(new THREE.CylinderGeometry(0.62, 0.62, KEYS.w * 2 - 0.4, 14).rotateZ(Math.PI / 2)), cream), bar = new THREE.Mesh(mergeGeometries([-1, 1].map((k) => ni(new THREE.BoxGeometry(0.2, 7, 0.24).translate(k * (KEYS.w - 1), 3.6, 0)))), wood); felt.castShadow = true; ham.add(felt, bar); ham.position.set(0, top + 9, z); g.add(glow, ham); return { mat, ham, top, was: false };
  });
  // metronomes, out past the edges, up to their knees in nothing
  const arms: { a: THREE.Group; side: number }[] = [], case_ = mergeGeometries([ni(new THREE.CylinderGeometry(0.9, 2.1, 6.4, 4).rotateY(Math.PI / 4).translate(0, 3.2, 0)), ni(new THREE.BoxGeometry(3.5, 0.5, 3.5).translate(0, 0.1, 0))]), rod = mergeGeometries([ni(new THREE.CylinderGeometry(0.05, 0.05, 5.6, 6).translate(0, 2.8, 0))]), bob = ni(new THREE.CylinderGeometry(0.34, 0.5, 0.7, 4).translate(0, 3.9, 0));
  for (const [x, y, z, k] of [[-19, -1, 1594, 1.2], [19, -2, 1600, 1.4], [-13, -3, 1618, 1.5], [13.4, -2, 1626, 1.3], [-22, -1, 1636, 1.7], [23, -3, 1650, 1.8], [-15, 0, 1662, 1.3], [15.4, 1, 1670, 1.2]] as const) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; q.scale.setScalar(k); const c = new THREE.Mesh(case_, wood); c.castShadow = true; const a = new THREE.Group(); a.position.set(0, 1.1, 1.75); a.rotation.x = -0.26; const sw = new THREE.Group(); sw.add(new THREE.Mesh(rod, brass), new THREE.Mesh(bob, brass)); a.add(sw); const plate = new THREE.Mesh(ni(new THREE.BoxGeometry(1.1, 4.6, 0.06).translate(0, 3.1, 1.36).rotateX(0)), cream); plate.rotation.x = -0.2; plate.position.y = 0.2; q.add(c, a, plate); g.add(q); arms.push({ a: sw, side: x < 0 ? 1 : -1 }); }
  return {
    update(beat) {
      const landed: number[] = [], struck: number[] = [], n = Math.floor(beat);
      rs.forEach((q, i) => { const p = runnerAt(q.r, beat), f = beat - n; q.m.position.set(p.x, p.y, p.z); q.m.scale.set(p.k * (1 + Math.max(0, 0.18 - Math.abs(f - 0.58)) * 0.9), Math.max(0.001, p.k * (1 - Math.max(0, 0.2 - Math.abs(f - 0.6)) * 1.3)), p.k); q.m.visible = p.k > 0.02; const nx = runnerAt(q.r, n + 0.999); q.ring.position.set(nx.x, 3.03, nx.z); q.ring.visible = f < 0.55 && p.k > 0.9; q.ring.scale.setScalar(1.7 - f); const at = Math.floor(beat - 0.55); if (at !== q.n) { if (!Number.isNaN(q.n) && p.k > 0.5) landed.push(i); q.n = at; } });
      ks.forEach((q, i) => { const k = keyAt(i, beat); q.mat.opacity = k.down ? 0.85 : k.warn ? 0.16 + k.warn * 0.4 * (0.6 + 0.4 * Math.sin(beat * 12)) : 0; q.ham.position.y = q.top + (k.down ? 0.62 : k.warn > 0.86 ? 0.62 + 8.4 * (1 - (k.warn - 0.86) / 0.14) ** 0.5 : 9 + k.warn * 0.8); if (k.down && !q.was) struck.push(i); q.was = k.down; });
      const s = Math.sin(beat * Math.PI) * 0.42; for (const a of arms) a.a.rotation.z = s * a.side; return { landed, struck };
    },
  };
}
