// The Underdrawing, drawn: the solids dressed as gothic stonework, pencils for spires, and a skyline out over the ink.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import { fogWall, gate, graves, lamps, pencils, solids, type Solid } from './layout';

type G = THREE.BufferGeometry;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): G => ni(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
let seed = 7; const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const MATS = {
  stone: inkMat({ color: '#8d8494', pattern: 'stone', world: true }), flag: inkMat({ color: '#a49a94', pattern: 'flag', world: true }), wood: inkMat({ color: '#b08d50', pattern: 'wood', world: true }), dark: inkMat({ color: '#4a4456', world: true }),
  pale: inkMat({ color: '#bcb09a', world: true }), page: inkMat({ color: '#d2c5a5', pattern: 'page', world: true, side: THREE.DoubleSide }), hole: inkMat({ color: '#14111b', world: true }), glow: inkMat({ color: '#6b4a18', emissive: '#ffb14a', glow: 1.1, world: true }),
  book1: inkMat({ color: '#5d3b42', world: true }), book2: inkMat({ color: '#3f4c5c', world: true }), book3: inkMat({ color: '#6b5b3c', world: true }), lead: inkMat({ color: '#2a2733', world: true }), yellow: inkMat({ color: '#a8873e', world: true }), pink: inkMat({ color: '#9c7476', world: true }), iron: inkMat({ color: '#35313f', world: true }),
};
type K = keyof typeof MATS;
const bag = new Map<K, G[]>(); const put = (k: K, ...g: G[]): void => { let l = bag.get(k); if (!l) bag.set(k, (l = [])); l.push(...g); };

function arch(w: number, h: number, grow = 0): THREE.Shape { // a pointed window, foot at the origin
  const a = w / 2 + grow, t = h + grow * 1.4, sp = h * 0.62; const s = new THREE.Shape(); s.moveTo(-a, -grow); s.lineTo(-a, sp); s.quadraticCurveTo(-a * 0.92, sp + (t - sp) * 0.62, 0, t); s.quadraticCurveTo(a * 0.92, sp + (t - sp) * 0.62, a, sp); s.lineTo(a, -grow); s.closePath(); return s;
}
/** Turns something made facing +Z so it faces along a wall's normal, and stands it there. */
const face = (g: G, d: string, a: number, y: number, p: number): G => { const r = { N: 0, S: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[d as 'N']; g.rotateY(r); return d === 'N' || d === 'S' ? g.translate(a, y, p) : g.translate(p, y, a); };
function windowOn(d: string, a: number, y: number, p: number, w: number, h: number, lit: boolean): void {
  const outer = arch(w, h, 0.16); outer.holes.push(new THREE.Path(arch(w, h).getPoints(8)));
  put('pale', face(ni(new THREE.ExtrudeGeometry(outer, { depth: 0.16, bevelEnabled: false, curveSegments: 8 })), d, a, y, p));
  put(lit ? 'glow' : 'hole', face(ni(new THREE.ShapeGeometry(arch(w, h), 8).translate(0, 0, 0.03)), d, a, y, p));
  const m = 0.035; put('iron', face(ni(new THREE.BoxGeometry(m * 2, h * 0.95, 0.07).translate(0, h * 0.475, 0.06)), d, a, y, p), face(ni(new THREE.BoxGeometry(w, m * 2, 0.07).translate(0, h * 0.34, 0.06)), d, a, y, p), face(ni(new THREE.BoxGeometry(w, m * 2, 0.07).translate(0, h * 0.62, 0.06)), d, a, y, p));
  put('pale', face(ni(new THREE.BoxGeometry(w + 0.6, 0.14, 0.34).translate(0, -0.2, 0.12)), d, a, y, p));
}
/** A pencil, point up, at x,z. */
function spire(x: number, y: number, z: number, r: number, h: number): void {
  put('yellow', ni(new THREE.CylinderGeometry(r, r, h, 6).translate(x, y + h / 2, z))); put('iron', ni(new THREE.CylinderGeometry(r * 1.1, r * 1.1, r * 0.9, 6).translate(x, y + r * 0.45, z)), ni(new THREE.CylinderGeometry(r * 1.06, r * 1.06, r * 0.2, 6).translate(x, y + h * 0.7, z)));
  put('pale', ni(new THREE.ConeGeometry(r, r * 4.4, 6).translate(x, y + h + r * 2.2, z))); put('lead', ni(new THREE.ConeGeometry(r * 0.35, r * 1.54, 6).translate(x, y + h + r * 3.65, z)));
}
function facade(b: Solid, d: string, floorY: number): void {
  const ns = d === 'N' || d === 'S', a0 = ns ? b.x0 : b.z0, a1 = ns ? b.x1 : b.z1, p = d === 'N' ? b.z1 : d === 'S' ? b.z0 : d === 'E' ? b.x1 : b.x0, s = d === 'N' || d === 'E' ? 1 : -1;
  const at = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number): G => { const q0 = Math.min(p + s * o0, p + s * o1), q1 = Math.max(p + s * o0, p + s * o1); return ns ? box(u0, u1, y0, y1, q0, q1) : box(q0, q1, y0, y1, u0, u1); };
  const len = a1 - a0, n = Math.max(1, Math.round(len / 4.4)), w = len / n;
  put('pale', at(a0, a1, b.y1 - 0.5, b.y1, 0, 0.35), at(a0, a1, b.y1 - 0.85, b.y1 - 0.62, 0, 0.2), at(a0, a1, floorY + 4.6, floorY + 4.85, 0, 0.18)); put('dark', at(a0, a1, floorY, floorY + 0.5, 0, 0.12));
  for (let i = 0; i <= n; i++) { const c = Math.min(a1 - 0.35, Math.max(a0 + 0.35, a0 + w * i)); put('stone', at(c - 0.32, c + 0.32, floorY, b.y1 - 0.9, 0, 0.34)); put('pale', at(c - 0.4, c + 0.4, b.y1 - 1.5, b.y1 - 1.2, 0, 0.45)); if (b.y1 > floorY + 9 && i % 2 === 0) { const x = ns ? c : p + s * 0.05, z = ns ? p + s * 0.05 : c; spire(x, b.y1, z, 0.26, 2 + rnd() * 1.6); } }
  for (let i = 0; i < n; i++) { const c = a0 + w * (i + 0.5); const o = ns ? c : c; for (let y = floorY + 1.4, k = 0; y + 3.2 < b.y1 - 0.6; y += 4.4, k++) { const lit = k > 0 && rnd() < 0.16; if (k > 0 || rnd() < 0.7) windowOn(d, o, y, p, 1.5, k ? 2.8 : 2.4, lit); } }
}

export interface City { group: THREE.Group; gate: THREE.Group; fog: THREE.Mesh; lamps: { root: THREE.Group; glow: InkMat; id: string; x: number; y: number; z: number }[]; portrait: THREE.Mesh; ink: THREE.Mesh; sheets: THREE.Mesh[] }

export function buildCity(): City {
  const group = new THREE.Group();
  for (const b of solids) {
    if (b.m === 'none') continue;
    if (b.m === 'book') { // a pile of books filling the box
      let y = b.y0; const ks: K[] = ['book1', 'book2', 'book3']; while (y < b.y1 - 0.02) { const h = Math.min(b.y1 - y, 0.16 + rnd() * 0.2), i = rnd() * 0.16, j = rnd() * 0.16, k = ks[Math.floor(rnd() * 3)]; put(k, box(b.x0 + i, b.x1 - j, y, y + 0.025, b.z0 + j, b.z1 - i), box(b.x0 + i, b.x1 - j, y + h - 0.025, y + h, b.z0 + j, b.z1 - i), box(b.x0 + i, b.x0 + i + 0.05, y, y + h, b.z0 + j, b.z1 - i)); put('pale', box(b.x0 + i + 0.05, b.x1 - j - 0.06, y + 0.025, y + h - 0.025, b.z0 + j + 0.05, b.z1 - i - 0.05)); y += h; } continue;
    }
    put(b.m as K, box(b.x0, b.x1, b.y0, b.y1, b.z0, b.z1));
    if (b.deco) facade(b, b.deco.slice(-1), b.z0 >= 98 ? 9 : b.y1 === 16 && b.z0 === 57 ? 9 : 3);
  }
  for (const [x, y, z, r, h] of pencils) spire(x, y, z, r, h);
  for (const [x, y, z] of graves) { const g = new THREE.BoxGeometry(0.8, 1.25, 0.34, 3, 3, 1).toNonIndexed(); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) p.setY(i, p.getY(i) - Math.abs(p.getX(i)) * 0.35); g.translate(0, 0.6, 0).rotateZ((rnd() - 0.5) * 0.24).rotateX((rnd() - 0.5) * 0.2).translate(x, y, z); g.computeVertexNormals(); put('pink', g); }
  // the ruler: marks along it, every ten centimetres of it a metre
  for (let i = 0; i <= 88; i++) { const x = 30 + i * 0.25, l = i % 4 === 0 ? 0.9 : i % 2 === 0 ? 0.55 : 0.3; put('lead', box(x - 0.015, x + 0.015, 9, 9.008, 67.25, 67.25 + l)); } put('iron', box(30, 52, 8.7, 9.05, 67.12, 67.2));
  // compass legs over the tower: it's what it's named for
  const leg = (r: number): G => ni(new THREE.CylinderGeometry(0.5, 0.12, 21, 8).translate(0, -10.5, 0).rotateZ(r).translate(22, 45, 69)); put('iron', leg(0.42), leg(-0.42), ni(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 12).rotateX(Math.PI / 2).translate(22, 45, 69)), ni(new THREE.CylinderGeometry(0.3, 0.3, 3, 8).translate(22, 47, 69)));
  for (const [x, z] of [[13.6, 59.4], [30.6, 59.4], [13.6, 78.6], [30.6, 78.6]]) spire(x, 24, z, 0.7, 4);
  for (const [y, d, a, p] of [[14, 'E', 63.5, 31.2], [14, 'E', 73.5, 31.2], [11, 'W', 62, 12.8], [11, 'W', 73.5, 12.8], [14, 'W', 66, 12.8], [18, 'E', 68.5, 31.2]] as const) windowOn(d, a, y, p, 1.6, 4, y === 18);
  // the cathedral's ribs: pointed arches from pencil to pencil, and no roof
  for (const z of [106, 116, 126]) for (const s of [-1, 1]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(13 * s, 24, z), new THREE.Vector3(11 * s, 34, z), new THREE.Vector3(0, 37, z)); put('stone', ni(new THREE.TubeGeometry(c, 14, 0.45, 6))); }
  put('stone', ni(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 37, 100), new THREE.Vector3(0, 37, 140)), 8, 0.4, 6)));
  for (const z of [103, 111, 121, 131]) for (const s of ['E', 'W']) windowOn(s, z, 12, s === 'E' ? -17 : 17, 3, 9, false);
  for (const x of [-18, 18]) for (const z of [98.5, 141]) spire(x, 27, z, 1.3, 9); spire(-9.5, 27, 98.5, 0.6, 5); spire(9.5, 27, 98.5, 0.6, 5);
  for (const x of [-3.5, 3.5]) put('pale', box(x - 0.5, x + 0.5, 9, 15.4, 97.5, 98.2)); put('pale', box(-4, 4, 15, 15.8, 97.4, 98.2));
  // a rose window over the door, ruled with a compass
  for (const r of [0.8, 1.7, 2.6]) put('pale', ni(new THREE.TorusGeometry(r, 0.11, 6, 36).translate(0, 20, 97.9))); put('glow', ni(new THREE.CircleGeometry(2.5, 36).rotateY(Math.PI).translate(0, 20, 97.97))); for (let i = 0; i < 12; i++) put('iron', ni(new THREE.BoxGeometry(0.09, 2.6, 0.1).translate(0, 1.3, 0).rotateZ((i * Math.PI) / 6).translate(0, 20, 97.88)));
  // crumpled pages where he landed; loose sheets everywhere
  for (let i = 0; i < 26; i++) { const g = new THREE.IcosahedronGeometry(0.35 + rnd() * 0.5, 1); const p = g.attributes.position; const q = new Map<string, number>(); for (let j = 0; j < p.count; j++) { const k = `${p.getX(j).toFixed(2)},${p.getY(j).toFixed(2)},${p.getZ(j).toFixed(2)}`; if (!q.has(k)) q.set(k, 0.75 + rnd() * 0.5); const m = q.get(k)!; p.setXYZ(j, p.getX(j) * m, p.getY(j) * m, p.getZ(j) * m); } const a = rnd() * 6.3, r = 3.6 + rnd() * 2.4; g.deleteAttribute('uv'); g.translate(Math.cos(a) * r, 0.2, -5 + Math.sin(a) * r * 0.8); g.computeVertexNormals(); put('page', g); }
  for (let i = 0; i < 120; i++) { const [x0, x1, z0, z1, y] = ([[-6, 6, -9, 9, 0], [-12, 12, 25, 45, 3], [16, 66, 35, 43, 3], [27, 39, 13, 25, 3], [53, 73, 59, 79, 9], [-13, 12, 50, 81, 3], [-16, 16, 100, 139, 9]] as const)[i % 7]; put('page', ni(new THREE.PlaneGeometry(0.3, 0.42).rotateX(-Math.PI / 2 + (rnd() - 0.5) * 0.15).rotateY(rnd() * 6).translate(x0 + rnd() * (x1 - x0), y + 0.03 + rnd() * 0.02, z0 + rnd() * (z1 - z0)))); }
  // ink runs down the walls
  // out over the ink: the rest of the city, further and further from finished
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, r = 70 + rnd() * 110, x = 20 + Math.cos(a) * r, z = 65 + Math.sin(a) * r, w = 4 + rnd() * 9, h = 6 + rnd() * 30; if (x > -34 && x < 88 && z > -26 && z < 158) continue; put('dark', box(x - w / 2, x + w / 2, -16, h, z - w / 2, z + w / 2)); if (rnd() < 0.6) spire(x, h, z, w * 0.18, w); if (rnd() < 0.4) for (const s of [-1, 1]) spire(x + (s * w) / 2, h - 2, z - w / 2, w * 0.09, w * 0.6); }
  for (const [k, gs] of bag) { const m = new THREE.Mesh(mergeGeometries(gs), MATS[k]); m.castShadow = k !== 'page' && k !== 'glow'; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); } bag.clear();

  // the ink itself
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#100d18' })); ink.position.set(20, -8, 60); group.add(ink);
  // the gate
  const g = new THREE.Group(); const bars: G[] = []; for (let i = 0; i <= 10; i++) bars.push(ni(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 6).translate(-2.4 + i * 0.48, 2.3, 0)), ni(new THREE.ConeGeometry(0.1, 0.34, 6).translate(-2.4 + i * 0.48, 4.75, 0))); for (const y of [0.4, 2.4, 4.3]) bars.push(ni(new THREE.BoxGeometry(5, 0.12, 0.12).translate(0, y, 0))); const gm = new THREE.Mesh(mergeGeometries(bars), MATS.iron); gm.castShadow = true; g.add(gm); g.position.set(0, gate.y0, (gate.z0 + gate.z1) / 2); group.add(g);
  // the fog: a page that hasn't been written yet
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float t,a; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec2 p=v*vec2(5.,3.); float k=n(p+vec2(t*.15,-t*.35))*.55+n(p*2.3+vec2(-t*.2,-t*.5))*.3+n(p*6.-t*.4)*.15; vec3 c=mix(vec3(.55,.5,.42),vec3(1.05,.97,.82),k); gl_FragColor=vec4(c,a*(.55+.45*smoothstep(.25,.6,k))); }` })); fog.position.set(0, 12, (fogWall.z0 + fogWall.z1) / 2 - 0.1); fog.rotation.y = Math.PI; group.add(fog);
  // the Creator's desk lamps
  const ls = lamps.map((l) => { const root = new THREE.Group(); const glow = inkMat({ color: '#6b5a38', emissive: '#ffca70', glow: 0 }); const gs = [ni(new THREE.CylinderGeometry(0.42, 0.5, 0.14, 20).translate(0, 0.07, 0)), ni(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8).translate(0, 0.62, 0).rotateZ(0.32).translate(0.1, 0.1, 0)), ni(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 8).translate(0, 0.6, 0).rotateZ(-0.62).translate(-0.29, 1.26, 0)), ni(new THREE.SphereGeometry(0.075, 10, 8).translate(-0.29, 1.27, 0)), ni(new THREE.CylinderGeometry(0.1, 0.36, 0.36, 16, 1, true).rotateZ(0.3).translate(0.52, 2.12, 0)), ni(new THREE.SphereGeometry(0.11, 10, 8).translate(0.44, 2.3, 0))]; const m = new THREE.Mesh(mergeGeometries(gs), inkMat({ color: '#7d3a2c', side: THREE.DoubleSide })); m.castShadow = true; const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10).translate(0.57, 2.02, 0), glow); root.add(m, bulb); root.position.set(l.x, l.y, l.z); group.add(root); return { root, glow, id: l.id, x: l.x, y: l.y, z: l.z }; });
  // the great unfinished page behind the altar
  const portrait = new THREE.Mesh(new THREE.PlaneGeometry(13, 15), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { done: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float done; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float bx(vec2 p,vec2 c,vec2 b,float r){ vec2 q=abs(p-c)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
    void main(){ vec2 p=(v-.5)*vec2(13.,15.); p+=(vec2(n(p*2.),n(p*2.+9.))-.5)*.16; vec3 c=vec3(.60,.54,.43)*(.8+.3*n(p*1.3));
      float d=bx(p,vec2(0.,4.3),vec2(1.,1.05),.5); d=min(d,bx(p,vec2(0.,1.2),vec2(1.75,1.7),.5)); d=min(d,bx(p,vec2(-2.7,1.),vec2(.65,1.9),.45)); d=min(d,bx(p,vec2(2.7,1.),vec2(.65,1.9),.45)); d=min(d,bx(p,vec2(-.95,-3.4),vec2(.7,2.7),.4)); d=min(d,bx(p,vec2(.95,-3.4),vec2(.7,2.7),.4)); float vis=bx(p,vec2(0.,4.4),vec2(.8,.26),.2);
      vec3 ink=vec3(.05,.04,.07); float fill=smoothstep(-.02,-.08,d); c=mix(c,vec3(.95,.42,.08),fill*done); c=mix(c,vec3(.2,.95,.7),smoothstep(0.,-.05,vis)*done);
      float ln=smoothstep(.07,.02,abs(d))+smoothstep(.05,.02,abs(vis)); c=mix(c,ink,clamp(ln,0.,1.)*.9); float sk=smoothstep(.05,.02,abs(d-.16+.2*(n(p*.7)-.5)))*.4; c=mix(c,ink,sk); float g=smoothstep(.03,.01,abs(p.x))+smoothstep(.03,.01,abs(p.y-4.3))+smoothstep(.03,.01,abs(p.y+.6)); c=mix(c,ink,min(g,1.)*.2);
      float x=min(abs(p.x*.86-p.y*.7),abs(p.x*.86+p.y*.7)); c=mix(c,vec3(.75,.03,.02),smoothstep(.26,.14,x+n(p*4.)*.12)*(1.-done)); gl_FragColor=vec4(c*.8,1.); }` })); portrait.position.set(0, 18.5, 139.8); portrait.rotation.y = Math.PI; group.add(portrait);
  // sheets hung out over the street like washing
  const sheets: THREE.Mesh[] = []; for (const [x, y, z, w, h, r] of [[21, 9.5, 39, 2.4, 3.6, 0], [34, 10, 39.5, 3, 4.2, 0.1], [44, 9, 38, 2.2, 3.4, -0.1], [-6, 8.5, 45.7, 2.6, 4.4, Math.PI / 2], [6, 8.5, 45.7, 2.6, 4.4, Math.PI / 2], [-16.6, 19, 116, 0.1, 0.1, 0], [-7, 9, 60, 2, 3, 0.3]] as const) { const g2 = new THREE.PlaneGeometry(w, h, 8, 12).rotateY(Math.PI / 2 + r); const m = new THREE.Mesh(g2, inkMat({ color: '#c9bc9c', pattern: 'page', side: THREE.DoubleSide })); m.position.set(x, y, z); m.castShadow = true; m.userData.p0 = (g2.attributes.position.array as Float32Array).slice(); m.userData.h = h; sheets.push(m); group.add(m); }
  const ropes: G[] = []; for (const [x, y] of [[21, 11.3], [34, 12.1], [44, 10.7]]) ropes.push(ni(new THREE.CylinderGeometry(0.025, 0.025, 10, 4).rotateX(Math.PI / 2).translate(x, y, 39))); group.add(new THREE.Mesh(mergeGeometries(ropes), MATS.iron));
  return { group, gate: g, fog, lamps: ls, portrait, ink, sheets };
}
void INK;
