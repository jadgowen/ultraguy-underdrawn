// So nobody's ever stuck wondering where to go: what each of them opened when they went down, a light over the doors that'll
// have you now, somebody's footprints to follow if you ask, and a way back up from the far end of everything.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { fogs, type Kind, lamps, START, zones } from '../world/level';
import { type Chapter, chapterOf, CHAPTERS, doorOf, goalOf, nextUp, opens, type P3, plan, stateOf, Way, wayIn, wayUp } from './chapters';
import type { Game } from './game';

const V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), HOT = new THREE.Color(), PRINTS = 40, LAST = 22, AHEAD = 26;
/** A sole and a heel. */
const boot = (): THREE.BufferGeometry => { const s = new THREE.Shape(); s.absellipse(0, 0.09, 0.085, 0.14, 0, Math.PI * 2, false, 0); const h = new THREE.Shape(); h.absellipse(0, -0.13, 0.065, 0.065, 0, Math.PI * 2, false, 0); return new THREE.ShapeGeometry([s, h], 10).rotateX(Math.PI / 2); };
export class Guide {
  private way: Way | null = null; private marks: { x: number; y: number; z: number; yaw: number; s: number }[] = []; private t = 99; private at = 0; private news: { k: Kind; t: number } | null = null; private slow = 0; private clock = 0;
  private readonly prints: THREE.InstancedMesh; private readonly beams: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = []; private readonly pools: { k: Kind; front: boolean; m: THREE.Mesh; x: number; y: number; z: number }[] = []; private readonly rise: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
  constructor(private readonly g: Game) {
    this.prints = new THREE.InstancedMesh(boot(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), PRINTS); this.prints.frustumCulled = false; this.prints.count = 0; this.prints.setColorAt(0, HOT.set(1, 1, 1)); g.scene.add(this.prints);
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d')!, px = x.createImageData(64, 128); for (let v = 0; v < 128; v++) for (let u = 0; u < 64; u++) { const up = 1 - v / 127, a = Math.abs(u - 31.5) / 32, k = Math.max(0, 1 - a / (0.55 + up * 0.45)) ** 1.6 * (1 - up) ** 1.4 * Math.min(1, up * 14) * 255, o = (v * 64 + u) * 4; px.data[o] = px.data[o + 1] = px.data[o + 2] = k; px.data[o + 3] = 255; } x.putImageData(px, 0, 0); const map = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(3.4, 8).translate(0, 4, 0);
    for (let i = 0; i < 4; i++) { const mat = new THREE.MeshBasicMaterial({ map, color: '#ff9a38', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), m = new THREE.Mesh(geo, mat); m.visible = false; g.scene.add(m); this.beams.push({ m, mat }); }
    const disc = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2); for (let i = 0; i < 2; i++) { const mat = new THREE.MeshBasicMaterial({ map, color: i ? '#5fe0d0' : '#ff9a38', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), m = new THREE.Mesh(geo, mat); m.visible = false; g.scene.add(m); this.rise.push({ m, mat }); }
    for (const f of fogs) for (const front of [false, true]) { const [px, y, pz] = wayUp(f.k, front ? -1 : 1); const m = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: front ? new THREE.Color(0.16, 1.2, 1.05) : new THREE.Color(1.5, 0.62, 0.12), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(px, y + 0.03, pz); m.visible = false; g.scene.add(m); this.pools.push({ k: f.k, front, m, x: px, y, z: pz }); }
  }
  /** Wherever he's said he's going; or wherever he ought to be. */
  get next(): Chapter | undefined { const d = this.g.save.downed, c = chapterOf(this.g.save.goal); return c && stateOf(c, d) === 'open' ? c : nextUp(d); }
  /** One of them's just gone down. It keeps until he's got a moment. */
  fell(k: Kind, wait: number): void { this.news = { k, t: wait }; if (this.g.save.goal === k) this.g.save.goal = ''; this.quiet(); }
  /** Somebody else's trail altogether. */
  forget(): void { this.news = null; this.quiet(); }
  quiet(): void { this.way = null; this.marks = []; this.t = 99; }
  /** Shows him. */
  ask(): void {
    const g = this.g, p = g.player, c = this.next; if (g.trial || g.inBoss || p.dead || p.b.z > 300 && p.b.z < 600) { g.hud.say('NOT FROM HERE'); return; } if (!c) { g.hud.say('THERE IS NOBODY LEFT'); return; } if (this.way) return;
    this.marks = []; this.t = 99; this.slow = 0; this.way = new Way(plan(g.save.open, g.save.downed), [p.b.x, p.b.y, p.b.z], goalOf(c), g.save.downed); g.hud.news('Where next', [c], true); g.audio.play('select', 0.3, 0.8);
  }
  private lay(): void {
    const l = this.way!.path; this.way = null; this.at = 0; this.t = 0; this.marks = []; let gone = 0, side = 1; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], d = Math.hypot(b[0] - a[0], b[2] - a[2]); if (d > 14) { gone = 0; continue; } gone += d; if (gone < 0.95) continue; gone = 0; const j = l[Math.min(l.length - 1, i + 1)], far = Math.hypot(j[0] - a[0], j[2] - a[2]) > 14, yaw = far ? Math.atan2(b[0] - a[0], b[2] - a[2]) : Math.atan2(j[0] - a[0], j[2] - a[2]); side = -side; this.marks.push({ x: b[0] + Math.cos(yaw) * 0.15 * side, y: b[1], z: b[2] - Math.sin(yaw) * 0.15 * side, yaw, s: this.marks.length }); }
    if (!this.marks.length) this.g.hud.say('YOU ARE STOOD ON IT');
  }
  update(dt: number): void {
    const g = this.g, p = g.player, b = p.b, d = g.save.downed; if (this.news && g.playing && !p.dead && !g.trial && !g.fighting && (this.news.t -= dt) < 0) { const l = opens(this.news.k, d), n = this.next; this.news = null; if (l.length) { g.hud.news(l.length > 1 ? 'These are open to you now' : 'This is open to you now', l); g.audio.play('checkpoint', 0.4, 0.8); } else if (n) g.hud.news('Still waiting', [n]); }
    // working it out, a bit every frame: more of it when the frames are long, so a slow machine isn't left waiting
    const now = performance.now(), spare = Math.max(5, Math.min(60, (now - this.clock) * 0.3)); this.clock = now; if (!g.atlas.ready && !this.way) g.atlas.work(spare); if (this.way?.work(spare)) this.lay(); else if (this.way && (this.slow += dt) > 12) this.quiet();
    this.t += dt; let n = 0; if (this.marks.length && this.t < LAST) {
      let bd = 1e9, bi = this.at; for (let i = Math.max(0, this.at - 12); i < Math.min(this.marks.length, this.at + 40); i++) { const m = this.marks[i], q = Math.hypot(m.x - b.x, m.z - b.z) + Math.abs(m.y - b.y); if (q < bd) { bd = q; bi = i; } } if (bi > this.at) this.at = bi; if (bi >= this.marks.length - 2 && bd < 3) this.t = Math.max(this.t, LAST - 1.5);
      const out = Math.min(1, (LAST - this.t) / 1.5); for (let i = this.at; i < Math.min(this.marks.length, this.at + AHEAD) && n < PRINTS; i++) { const m = this.marks[i], k = Math.min(1, (this.t * 16 - (i - this.at)) / 3) * out * Math.min(1, (this.at + AHEAD - i) / 6); if (k <= 0.02) continue; const s = 1.35 * (0.5 + 0.5 * k), w = 0.75 + 0.5 * Math.sin(this.t * 5 - i * 0.55); M.compose(V.set(m.x, m.y + 0.035, m.z), Q.setFromAxisAngle(UP, m.yaw), S.set(s, 1, s)); this.prints.setMatrixAt(n, M); this.prints.setColorAt(n, HOT.set('#ff9a30').multiplyScalar((1.1 + w) * k)); n++; }
      if (n && Math.random() < dt * 12) { const m = this.marks[Math.min(this.marks.length - 1, this.at + 3 + Math.floor(Math.random() * 14))]; g.fx.mote(V.set(m.x, m.y + 0.1, m.z).clone(), INK.orange, 0.5, 0.03, 1.1); }
    } this.prints.count = n; if (n) { this.prints.instanceMatrix.needsUpdate = true; this.prints.instanceColor!.needsUpdate = true; }
    const l = this.doors(), t = g.time; this.beams.forEach(({ m, mat }, i) => { const q = l[i]; m.visible = !!q; if (!q) return; m.position.set(q[0], q[1], q[2]); m.rotation.y = Math.atan2(g.cam.position.x - q[0], g.cam.position.z - q[2]); const far = Math.hypot(q[0] - b.x, q[2] - b.z); mat.opacity = (0.75 + Math.sin(t * 1.7 + i) * 0.07) * Math.min(1, Math.max(0.12, (far - 1) / 5)); if (far < 40 && Math.random() < dt * 7) g.fx.mote(V.set(q[0] + (Math.random() - 0.5) * 1.5, q[1] + Math.random() * 1.5, q[2] + (Math.random() - 0.5) * 1.5).clone(), INK.orange, 1, 0.035, 2); });
    for (const v of this.rise) v.m.visible = false; for (const q of this.pools) { q.m.visible = d.includes(q.k) && !g.trial && g.inBoss !== q.k && !g.enemies.some((e) => e.s.k === q.k && e.alive); if (!q.m.visible) continue; q.m.scale.setScalar(0.85 + Math.sin(t * 1.3 + +q.front) * 0.04); const far = Math.hypot(q.x - b.x, q.z - b.z); if (far < 60) { const v = this.rise[+q.front]; v.m.visible = true; v.m.position.set(q.x, q.y, q.z); v.m.scale.set(0.6, 0.8, 1); v.m.rotation.y = Math.atan2(g.cam.position.x - q.x, g.cam.position.z - q.z); v.mat.opacity = (0.7 + Math.sin(t * 1.7 + +q.front) * 0.08) * Math.min(1, Math.max(0.15, (far - 1) / 5)); } if (far < 40 && Math.random() < dt * 9) { const a = Math.random() * 6.28; g.fx.mote(V.set(q.x + Math.cos(a) * 0.6, q.y + 0.1, q.z + Math.sin(a) * 0.6).clone(), q.front ? INK.mint : INK.orange, 1.1, 0.035, 1.6); } }
  }
  /** The nearest few doors that'll have him, and that he's not been through. */
  doors(): P3[] {
    const g = this.g, s = g.save, b = g.player.b; if (g.trial || g.inBoss) return []; const zone = (z: string): boolean => { const q = zones.find((v) => v.id === z); return !!q && lamps.some((l) => s.lit.includes(l.id) && l.x > q.x0 && l.x < q.x1 && l.z > q.z0 && l.z < q.z1); };
    return CHAPTERS.filter((c) => stateOf(c, s.downed) === 'open' && (c.gate ? !s.open.includes(c.gate) : c.picture ? !zone({ mirror: 'eight', flip: 'flip', phone: 'wires', popup: 'popup', score: 'score', map: 'edge', box: 'toys', film: 'cuts', arcade: 'arcade', post: 'post', globe: 'globe', tank: 'tank', funnies: 'funnies', fridge: 'fridge', chalk: 'chalk', telly: 'telly', lights: 'lights', paste: 'paste', hearth: 'mantel', lift: 'office', games: 'games', radio: 'radio', parade: 'parade' }[c.picture]!) : c.k === 'first')).map(doorOf).filter((q) => Math.hypot(q[0] - b.x, q[2] - b.z) < 90).sort((u, v) => Math.hypot(u[0] - b.x, u[2] - b.z) - Math.hypot(v[0] - b.x, v[2] - b.z)).slice(0, this.beams.length);
  }
  /** Down through the ink, and up by the lamp; or up at the front, where you came in. */
  *back(): Generator<{ x: number; y: number; z: number; to: P3; yaw: number; label: string }> { if (this.g.trial || this.g.inBoss) return; const l = lamps.find((q) => q.id === this.g.save.lamp); for (const q of this.pools) if (q.m.visible) { const f = q.front ? wayIn(q.k) : null, at = { x: q.x, y: q.y, z: q.z }; yield f ? { ...at, to: f.to, yaw: f.yaw, label: `Down through the ink, to the way in: ${f.name}` } : { ...at, to: l ? [l.x, l.y, l.z - 2.1] : [START.x, START.y, START.z], yaw: 0, label: `Down through the ink, to the last lamp${l ? `: ${l.name.charAt(0)}${l.name.slice(1).toLowerCase()}` : ''}` }; } }
}
