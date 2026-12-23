// What's in the air: scraps in the Court, drips in the Wash, soot in the Mill. It goes round with you, and there's always more of it.
import * as THREE from 'three';
interface Kind { /** How many, of the lot. */ n: number; c: string[]; w: number; h: number; wind: [number, number]; fall: number; flap: number; spin: number }
export const AIR: Record<string, Kind[]> = {
  hub: [{ n: 26, c: ['#cfc4a4', '#b8ab8a', '#e6dcc0'], w: 0.13, h: 0.1, wind: [1.5, -0.7], fall: 0.35, flap: 0.5, spin: 1.7 }, { n: 60, c: ['#8f879a'], w: 0.018, h: 0.018, wind: [0.5, -0.2], fall: 0.06, flap: 0.3, spin: 1 }],
  bindery: [{ n: 16, c: ['#e2d6b4', '#cbbd97'], w: 0.24, h: 0.32, wind: [0.1, 0.12], fall: 0.42, flap: 1, spin: 0.8 }, { n: 90, c: ['#d8b878'], w: 0.016, h: 0.016, wind: [0.08, 0.05], fall: 0.04, flap: 0.2, spin: 1 }],
  wash: [{ n: 110, c: ['#6fa0dd', '#8fb6e4', '#c06a9a'], w: 0.012, h: 0.42, wind: [0.25, 0.1], fall: 9, flap: 0, spin: 0 }],
  mill: [{ n: 60, c: ['#b27a78', '#4a3b44', '#d49a90'], w: 0.045, h: 0.035, wind: [0.5, 0.3], fall: 0.55, flap: 0.3, spin: 3 }, { n: 40, c: ['#ff8a2a'], w: 0.022, h: 0.022, wind: [0.3, 0.2], fall: -0.9, flap: 0.6, spin: 3 }],
  gallery: [{ n: 110, c: ['#e8c98a', '#c9a96a'], w: 0.017, h: 0.017, wind: [0.06, 0.03], fall: 0.03, flap: 0.25, spin: 1 }],
  picture: [{ n: 50, c: ['#ffffff', '#f3e6c8', '#e9a7a0'], w: 0.07, h: 0.05, wind: [2.4, 0.6], fall: 0.25, flap: 0.8, spin: 2.4 }],
  hours: [{ n: 26, c: ['#6d6680', '#8a7f96'], w: 0.05, h: 0.035, wind: [0.1, 0.1], fall: 0.18, flap: 0.8, spin: 2 }],
  flip: [{ n: 14, c: ['#fff8e2', '#efe3c2'], w: 0.42, h: 0.3, wind: [0.4, 1.6], fall: 0.6, flap: 1.2, spin: 1.2 }, { n: 30, c: ['#7f745c'], w: 0.05, h: 0.012, wind: [0.4, 1.4], fall: 0.4, flap: 0.6, spin: 2 }],
  wires: [{ n: 30, c: ['#ffb050', '#ffe0a0'], w: 0.02, h: 0.06, wind: [0.1, 0], fall: 2.8, flap: 0.3, spin: 0 }, { n: 60, c: ['#7fa8ac'], w: 0.016, h: 0.016, wind: [0.1, 0.1], fall: 0.05, flap: 0.2, spin: 1 }],
  // rubbings-out, going back up
  eight: [{ n: 80, c: ['#e79a92', '#c86a60', '#f2c4b8'], w: 0.045, h: 0.03, wind: [0.1, 0.1], fall: -0.5, flap: 0.4, spin: 2.4 }],
  tank: [{ n: 60, c: ['#d8f4ff', '#a8e0e8'], w: 0.03, h: 0.03, wind: [0.03, 0.02], fall: -0.16, flap: 0, spin: 0 }], funnies: [{ n: 26, c: ['#e8dcc0', '#b8b0a0'], w: 0.03, h: 0.03, wind: [0.05, 0.03], fall: 0.05, flap: 0.3, spin: 1 }], chalk: [{ n: 80, c: ['#eef2ea', '#cfd8cc', '#f2a7b4'], w: 0.028, h: 0.028, wind: [0.05, 0.04], fall: 0.06, flap: 0.2, spin: 1 }], telly: [{ n: 40, c: ['#cfd8e8', '#8fa8d8'], w: 0.03, h: 0.03, wind: [0.08, 0.02], fall: 0.02, flap: 0.2, spin: 1 }], paste: [{ n: 34, c: ['#f0e8d4', '#d8483a', '#6fb0d0'], w: 0.06, h: 0.045, wind: [0.06, 0.03], fall: 0.12, flap: 0.8, spin: 2 }], mantel: [{ n: 60, c: ['#ff9a40', '#ff6a20', '#c8b0a0'], w: 0.024, h: 0.024, wind: [0.05, 0.02], fall: -0.14, flap: 0.3, spin: 1 }], office: [{ n: 30, c: ['#e8e4d4', '#c8c4b4'], w: 0.03, h: 0.03, wind: [0.04, 0.02], fall: 0.05, flap: 0.2, spin: 1 }], lights: [{ n: 46, c: ['#ffcf8a', '#a898d8'], w: 0.028, h: 0.028, wind: [0.03, 0.02], fall: 0.03, flap: 0.2, spin: 0.6 }], fridge: [{ n: 40, c: ['#ee8a22', '#2f6fc4', '#3f9e4d', '#d8372c', '#f4c92a'], w: 0.05, h: 0.02, wind: [0.04, 0.03], fall: 0.07, flap: 0.4, spin: 1.4 }],
  arcade: [{ n: 50, c: ['#6fe8ff', '#ff6ab0', '#a8e060'], w: 0.03, h: 0.03, wind: [0, 0.02], fall: -0.12, flap: 0, spin: 0 }], post: [{ n: 26, c: ['#f0e6cc', '#e0d2b0'], w: 0.14, h: 0.1, wind: [0.1, 0.12], fall: 0.22, flap: 1, spin: 1.6 }, { n: 50, c: ['#e8dcc0'], w: 0.02, h: 0.02, wind: [0.06, 0.04], fall: 0.02, flap: 0.2, spin: 1 }], globe: [{ n: 40, c: ['#ffffff'], w: 0.02, h: 0.02, wind: [0.2, 0.1], fall: 0.14, flap: 0.6, spin: 1 }],
  toys: [{ n: 60, c: ['#f0dcb4', '#e0c08a'], w: 0.022, h: 0.022, wind: [0.05, 0.03], fall: 0.03, flap: 0.3, spin: 1 }, { n: 14, c: ['#b5402f', '#3f70a6', '#d2a336', '#4f8a5a'], w: 0.05, h: 0.03, wind: [0.1, 0.05], fall: 0.16, flap: 1, spin: 2.4 }], cuts: [{ n: 40, c: ['#4a4258', '#6a6078'], w: 0.04, h: 0.16, wind: [0.08, 0.06], fall: 0.14, flap: 0.8, spin: 2 }, { n: 60, c: ['#ffe9b8'], w: 0.015, h: 0.015, wind: [0.06, 0.04], fall: 0.01, flap: 0.2, spin: 1 }],
  score: [{ n: 40, c: ['#e9dfc4', '#cbbd9f'], w: 0.09, h: 0.12, wind: [0.1, 0.12], fall: 0.22, flap: 1, spin: 1.4 }, { n: 46, c: ['#ffd98a'], w: 0.016, h: 0.016, wind: [0.04, 0.03], fall: 0.02, flap: 0.2, spin: 1 }], edge: [{ n: 46, c: ['#e6dabb', '#c9a869', '#8a6a48'], w: 0.06, h: 0.05, wind: [1.7, 0.1], fall: 0.16, flap: 1, spin: 3 }, { n: 30, c: ['#fff4d8'], w: 0.018, h: 0.018, wind: [0.9, 0.1], fall: 0.02, flap: 0.2, spin: 1 }],
  popup: [{ n: 44, c: ['#c9705c', '#d6a34a', '#5f938c', '#e9dfc4', '#8a6aa0'], w: 0.075, h: 0.05, wind: [0.25, 0.1], fall: 0.34, flap: 0.9, spin: 3 }, { n: 40, c: ['#fff4d8'], w: 0.016, h: 0.016, wind: [0.08, 0.05], fall: 0.03, flap: 0.2, spin: 1 }],
  margin: [{ n: 40, c: ['#3b5aa8', '#c9301f', '#5a5266'], w: 0.09, h: 0.014, wind: [0.3, 0.1], fall: 0.22, flap: 0.5, spin: 1.6 }],
  verso: [{ n: 60, c: ['#17121c', '#4a4048'], w: 0.03, h: 0.03, wind: [0.05, 0.05], fall: -0.28, flap: 0.5, spin: 1.4 }],
};
const BX = 19, BY = 8, MAX = 170;
export class Air {
  private readonly m: THREE.InstancedMesh; private readonly p = Array.from({ length: MAX }, () => ({ x: Math.random() * BX, y: Math.random() * BY, z: Math.random() * BX, a: Math.random() * 6.28, s: 0.6 + Math.random() * 0.8 }));
  private now = ''; private want = ''; private k = 0; private t = 0; private readonly o = new THREE.Object3D(); private readonly c = new THREE.Color();
  /** How hard it's blowing: it comes and goes. */ gust = 0;
  constructor(scene: THREE.Scene) { const g = new THREE.PlaneGeometry(1, 1, 2, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.abs(a.getX(i)) * 0.5); this.m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.22 }), MAX); this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3).fill(1), 3); this.m.frustumCulled = false; this.m.count = 0; scene.add(this.m); }
  place(z: string): void { this.want = AIR[z] ? z : 'hub'; }
  update(dt: number, cam: THREE.Vector3): void {
    this.t += dt; if (this.now !== this.want) { this.k -= dt * 1.6; if (this.k <= 0 || !this.now) { this.now = this.want; this.k = 0; } } else this.k = Math.min(1, this.k + dt * 0.8); const ks = AIR[this.now]; if (!ks) return;
    this.gust = 0.55 + 0.45 * Math.sin(this.t * 0.31) * Math.sin(this.t * 0.13 + 1); const wrap = (v: number, c: number, b: number): number => c - b / 2 + ((((v - c + b / 2) % b) + b) % b); let i = 0;
    for (const q of ks) for (let j = 0; j < q.n && i < MAX; j++, i++) {
      const p = this.p[i], f = Math.sin(this.t * q.spin + p.a), w = 0.4 + this.gust; p.x += (q.wind[0] * w + f * q.flap * 0.5) * dt * p.s; p.z += (q.wind[1] * w + Math.cos(this.t * q.spin * 0.8 + p.a) * q.flap * 0.5) * dt * p.s; p.y -= q.fall * dt * p.s * (q.flap > 0.4 ? 1 + f * 0.8 : 1);
      p.x = wrap(p.x, cam.x, BX); p.z = wrap(p.z, cam.z, BX); p.y = wrap(p.y, cam.y + 1, BY); const o = this.o, dx = p.x - cam.x, dz = p.z - cam.z, d = Math.hypot(dx, p.y - cam.y, dz), e = this.k * p.s * Math.min(1, Math.max(0, (d - 1.6) * 0.8)) * Math.min(1, Math.max(0, (BX / 2 - Math.max(Math.abs(dx), Math.abs(dz))) * 0.6));
      o.position.set(p.x, p.y, p.z); if (q.spin) o.rotation.set(p.a + this.t * q.spin * 0.6, p.a * 2 + f, f * 0.7); else o.rotation.set(0, Math.atan2(dx, dz), 0); { const u = e * (q.w > 0.025 && q.spin ? 1.45 : 1.25); o.scale.set(q.w * u, q.h * u, q.w * u); }; o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.m.setColorAt(i, this.c.set(q.c[(j * 7) % q.c.length]));
    }
    this.m.count = i; this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor!.needsUpdate = true;
  }
}
