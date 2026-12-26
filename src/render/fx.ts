// Ink splashes, sparks, blade trails, floor marks, projectile bodies: everything short-lived.
import * as THREE from 'three';
import { INK } from './ink';

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; max: number; size: number; r: number; g: number; b: number; grav: number; drag: number; floor: number }
const MAX = 1400;

export class Trail {
  readonly mesh: THREE.Mesh;
  private readonly pts: { a: THREE.Vector3; b: THREE.Vector3; t: number }[] = [];
  private readonly pos = new Float32Array(48 * 6); private readonly alp = new Float32Array(48 * 2);
  readonly mat: THREE.ShaderMaterial;
  constructor(color: THREE.Color, private readonly life = 0.16) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('al', new THREE.BufferAttribute(this.alp, 1));
    const idx: number[] = []; for (let i = 0; i < 47; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: color.clone() } },
      vertexShader: 'attribute float al; varying float a; void main(){ a=al; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying float a; uniform vec3 c; void main(){ gl_FragColor=vec4(c,a*a*.75); }' });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false;
  }
  add(a: THREE.Vector3, b: THREE.Vector3): void { this.pts.push({ a: a.clone(), b: b.clone(), t: 0 }); if (this.pts.length > 48) this.pts.shift(); }
  update(dt: number): void {
    for (const p of this.pts) p.t += dt;
    while (this.pts.length && this.pts[0].t > this.life) this.pts.shift();
    const n = this.pts.length;
    this.pts.forEach((p, i) => { p.a.toArray(this.pos, i * 6); p.b.toArray(this.pos, i * 6 + 3); const k = 1 - p.t / this.life; this.alp[i * 2] = k * 0.4; this.alp[i * 2 + 1] = k; });
    const g = this.mesh.geometry; g.setDrawRange(0, Math.max(0, (n - 1) * 6)); g.attributes.position.needsUpdate = true; g.attributes.al.needsUpdate = true;
    this.mesh.visible = n > 1;
  }
}

export class Fx {
  private readonly ps: P[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly marks: { m: THREE.Mesh; t: number; life: number; grow: number; mat: THREE.MeshBasicMaterial; a: number; /** Spreading to this, over so long, once it's waited. */ to?: number; over?: number; wait?: number }[] = [];
  private readonly glints: { s: THREE.Sprite; t: number; at: THREE.Vector3; size: number }[] = [];
  shake = 0;
  private readonly ring = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2);
  private readonly blot: THREE.BufferGeometry;
  private readonly boot = new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2);
  private readonly strip = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private readonly star: THREE.Texture;
  constructor(private readonly scene: THREE.Scene) {
    this.mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
    this.mesh.frustumCulled = false; this.mesh.count = 0; scene.add(this.mesh);
    const sh = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; const r = 0.7 + 0.3 * Math.sin(a * 3 + 1) * Math.sin(a * 7) + (i % 5 === 0 && i < 40 ? 0.25 : 0); if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(r, 0); }
    this.blot = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; x.translate(32, 32); x.fillStyle = '#fff';
    for (const [l, w] of [[31, 2.4], [17, 2]] as const) { x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? w : l; x.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r); } x.fill(); x.rotate(Math.PI / 4); }
    this.star = new THREE.CanvasTexture(c);
  }
  burst(at: THREE.Vector3, color: THREE.Color, n: number, o: { speed?: number; size?: number; life?: number; grav?: number; up?: number; dir?: THREE.Vector3; floor?: number } = {}): void {
    const sp = o.speed ?? 4;
    for (let i = 0; i < n && this.ps.length < MAX; i++) {
      const a = Math.random() * 6.28, e = Math.random() * 2 - 1, r = Math.sqrt(1 - e * e), s = sp * (0.3 + Math.random() * 0.9), life = (o.life ?? 0.6) * (0.5 + Math.random());
      this.ps.push({ x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * r * s + (o.dir?.x ?? 0), vy: e * s + (o.up ?? 1.5) + (o.dir?.y ?? 0), vz: Math.sin(a) * r * s + (o.dir?.z ?? 0), life, max: life, size: (o.size ?? 0.05) * (0.5 + Math.random()), r: color.r, g: color.g, b: color.b, grav: o.grav ?? 12, drag: 1.5, floor: o.floor ?? -99 });
    }
  }
  /** A slow mote, drifting. */
  mote(at: THREE.Vector3, color: THREE.Color, vy = 0.5, size = 0.03, life = 2.5): void {
    if (this.ps.length < MAX - 200) this.ps.push({ x: at.x, y: at.y, z: at.z, vx: Math.random() - 0.5, vy, vz: Math.random() - 0.5, life, max: life, size, r: color.r, g: color.g, b: color.b, grav: -0.2, drag: 0.6, floor: -99 });
  }
  /** How high the floor is just there, if it isn't the same all over; and nothing, if it is. */
  relief: ((x: number, z: number, y: number) => number) | null = null;
  /** Lays something flat over whatever's under it: up the steps, and over the hill. */
  private drape(m: THREE.Mesh, cut: number): void {
    const f = this.relief; if (!f) return; const y0 = m.position.y; m.updateMatrix(); const src = cut > 1 ? new THREE.PlaneGeometry(1, 1, 1, cut).rotateX(-Math.PI / 2) : m.geometry, p = src.attributes.position, v = new THREE.Vector3(); let up = false; const h: number[] = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); const q = f(v.x, v.z, y0) - y0; h.push(q > -2 && q < 2.4 ? q : 0); if (Math.abs(h[i]) > 0.05) up = true; }
    if (!up) { if (src !== m.geometry) src.dispose(); return; } const g = src === m.geometry ? src.clone() : src; for (let i = 0; i < p.count; i++) g.attributes.position.setY(i, h[i] + 0.04); g.computeBoundingSphere(); m.geometry = g; m.userData.own = true;
  }
  private mark(g: THREE.BufferGeometry, x: number, y: number, z: number, color: THREE.Color, a: number, life: number, grow: number): THREE.Mesh {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const m = new THREE.Mesh(g, mat); m.position.set(x, y + 0.03 + Math.random() * 0.01, z); this.scene.add(m);
    this.marks.push({ m, t: 0, life, grow, mat, a }); if (this.marks.length > 90) this.drop(0); return m;
  }
  private drop(i: number): void { const k = this.marks[i]; this.scene.remove(k.m); if (k.m.userData.own) k.m.geometry.dispose(); k.mat.dispose(); this.marks.splice(i, 1); }
  splat(x: number, y: number, z: number, size: number, color = INK.ink): void { const m = this.mark(this.blot, x, y, z, color, 0.85, 14, 0); m.scale.setScalar(size); m.rotation.y = Math.random() * 6; }
  /** Coming out from under somebody. */
  pool(x: number, y: number, z: number, size: number, color: THREE.Color, over: number, wait = 0): void { const m = this.mark(this.blot, x, y, z, color, 0.9, 14 + over, 0); m.scale.setScalar(0.001); m.rotation.y = Math.random() * 6; Object.assign(this.marks[this.marks.length - 1], { to: size, over, wait }); }
  /** Where somebody's been. */
  print(x: number, y: number, z: number, yaw: number, color = INK.ink, a = 0.3, k = 1): void { const m = this.mark(this.boot, x, y - 0.012, z, color, a, 9, 0); m.scale.set(0.1 * k, 1, 0.17 * k); m.rotation.y = yaw; }
  shock(x: number, y: number, z: number, r: number, color: THREE.Color, life = 0.45): void { this.mark(this.ring, x, y, z, color, 0.9, life, r).scale.setScalar(0.3); }
  /** A line across the floor from a to b. */
  line(ax: number, az: number, bx: number, bz: number, y: number, w: number, color: THREE.Color, life: number): THREE.Mesh {
    const m = this.mark(this.strip, (ax + bx) / 2, y, (az + bz) / 2, color, 0.85, life, 0); m.scale.set(w, 1, Math.hypot(bx - ax, bz - az)); m.rotation.y = Math.atan2(bx - ax, bz - az); this.drape(m, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4)); return m;
  }
  /** A disc that fills in as it's about to go off. */
  disc(x: number, y: number, z: number, r: number, color: THREE.Color, life: number): void { const m = this.mark(this.ring, x, y, z, color, 0.9, life, 0); m.scale.set(r, 1, r); this.drape(m, 1); }
  glint(at: THREE.Vector3, color: THREE.ColorRepresentation = 0xffffff, size = 1.1): void {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.star, color, transparent: true, depthTest: false, blending: THREE.AdditiveBlending })); this.scene.add(s); s.position.copy(at); this.glints.push({ s, t: 0, at, size });
  }
  clear(): void { while (this.marks.length) this.drop(0); this.ps.length = 0; }
  private readonly o = new THREE.Object3D();
  update(dt: number): void {
    let n = 0; const col = this.mesh.instanceColor!.array as Float32Array;
    for (let i = this.ps.length - 1; i >= 0; i--) {
      const p = this.ps[i]; p.life -= dt; if (p.life <= 0) { this.ps[i] = this.ps[this.ps.length - 1]; this.ps.pop(); continue; }
      const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.floor) { p.y = p.floor; p.vx = p.vz = p.vy = 0; }
    }
    for (const p of this.ps) { const k = Math.min(1, (p.life / p.max) * 2) * p.size; this.o.position.set(p.x, p.y, p.z); this.o.scale.set(k, k * (1 + Math.min(3, Math.abs(p.vy) * 0.25)), k); this.o.updateMatrix(); this.o.matrix.toArray(this.mesh.instanceMatrix.array, n * 16); col[n * 3] = p.r; col[n * 3 + 1] = p.g; col[n * 3 + 2] = p.b; n++; }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true;
    for (let i = this.marks.length - 1; i >= 0; i--) { const m = this.marks[i]; m.t += dt; const k = m.t / m.life; if (k >= 1) { this.drop(i); continue; } if (m.to) { const q = Math.max(0, Math.min(1, (m.t - m.wait!) / m.over!)); m.m.scale.setScalar(Math.max(0.001, m.to * (1 - (1 - q) ** 2.4))); } if (m.grow) m.m.scale.setScalar(0.3 + m.grow * (1 - (1 - k) * (1 - k))); m.mat.opacity = m.a * (k > 0.6 ? (1 - k) / 0.4 : 1); }
    for (let i = this.glints.length - 1; i >= 0; i--) { const g = this.glints[i]; g.t += dt; const k = g.t / 0.28; if (k >= 1) { this.scene.remove(g.s); g.s.material.dispose(); this.glints.splice(i, 1); continue; } g.s.position.copy(g.at); g.s.scale.setScalar(g.size * Math.sin(k * Math.PI)); g.s.material.rotation = k * 1.2; }
    this.shake = Math.max(0, this.shake - dt * 2.2);
  }
}
