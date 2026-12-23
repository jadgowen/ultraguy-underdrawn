// The Underdrawing, drawn: the hub's own dressing, a skyline out over the ink, and every zone as its own group.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type InkMat, inkMat } from '../render/ink';
import { box, flush, type G, MATS, ni, put, rnd, solid, spire, windowOn } from './brush';
import { DRESS } from './dress';
import { millParts, washWater } from './moving';
import { type Fog, fogs, type Gate, gates, graves, lamps, pencils, solids, type Zone, zones } from './level';

export interface City { group: THREE.Group; zones: { z: Zone; g: THREE.Group }[]; gates: { g: Gate; m: THREE.Group; k: number }[]; fogs: { f: Fog; m: THREE.Mesh }[]; rose: InkMat[]; lamps: { root: THREE.Group; glow: InkMat; id: string; x: number; y: number; z: number }[]; portrait: THREE.Mesh; ink: THREE.Mesh; sheets: THREE.Mesh[]; wash: ReturnType<typeof washWater>; mill: ReturnType<typeof millParts> }

export function buildCity(): City {
  const group = new THREE.Group();
  for (const b of solids) if (b.zone === 'hub') solid(b);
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
  for (const r of [0.8, 1.7, 2.6]) put('pale', ni(new THREE.TorusGeometry(r, 0.11, 6, 36).translate(0, 20, 97.9))); const rose = ['#ffc21c', '#2f7dff', '#ff3a28'].map((c, i) => { const m = inkMat({ color: '#241f2e', emissive: c, glow: 0 }); group.add(new THREE.Mesh(new THREE.CircleGeometry(2.5, 14, Math.PI / 6 + (i * Math.PI * 2) / 3, (Math.PI * 2) / 3).rotateY(Math.PI).translate(0, 20, 97.97), m)); return m; }); for (let i = 0; i < 12; i++) put('iron', ni(new THREE.BoxGeometry(0.09, 2.6, 0.1).translate(0, 1.3, 0).rotateZ((i * Math.PI) / 6).translate(0, 20, 97.88)));
  // crumpled pages where he landed; loose sheets everywhere
  for (let i = 0; i < 26; i++) { const g = new THREE.IcosahedronGeometry(0.35 + rnd() * 0.5, 1); const p = g.attributes.position; const q = new Map<string, number>(); for (let j = 0; j < p.count; j++) { const k = `${p.getX(j).toFixed(2)},${p.getY(j).toFixed(2)},${p.getZ(j).toFixed(2)}`; if (!q.has(k)) q.set(k, 0.75 + rnd() * 0.5); const m = q.get(k)!; p.setXYZ(j, p.getX(j) * m, p.getY(j) * m, p.getZ(j) * m); } const a = rnd() * 6.3, r = 3.6 + rnd() * 2.4; g.deleteAttribute('uv'); g.translate(Math.cos(a) * r, 0.2, -5 + Math.sin(a) * r * 0.8); g.computeVertexNormals(); put('page', g); }
  for (let i = 0; i < 120; i++) { const [x0, x1, z0, z1, y] = ([[-6, 6, -9, 9, 0], [-12, 12, 25, 45, 3], [16, 66, 35, 43, 3], [27, 39, 13, 25, 3], [53, 73, 59, 79, 9], [-13, 12, 50, 81, 3], [-16, 16, 100, 139, 9]] as const)[i % 7]; put('page', ni(new THREE.PlaneGeometry(0.3, 0.42).rotateX(-Math.PI / 2 + (rnd() - 0.5) * 0.15).rotateY(rnd() * 6).translate(x0 + rnd() * (x1 - x0), y + 0.03 + rnd() * 0.02, z0 + rnd() * (z1 - z0)))); }
  // ink runs down the walls
  // out over the ink: the rest of the city, further and further from finished
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, r = 90 + rnd() * 130, x = 20 + Math.cos(a) * r, z = 65 + Math.sin(a) * r, w = 4 + rnd() * 9, h = 6 + rnd() * 30; if (x > -84 && x < 160 && z > -110 && z < 158) continue; put('dark', box(x - w / 2, x + w / 2, -16, h, z - w / 2, z + w / 2)); if (rnd() < 0.6) spire(x, h, z, w * 0.18, w); if (rnd() < 0.4) for (const s of [-1, 1]) spire(x + (s * w) / 2, h - 2, z - w / 2, w * 0.09, w * 0.6); }
  flush(group);
  const zs: City['zones'] = []; for (const z of zones) if (z.id !== 'hub') { const zg = new THREE.Group(); for (const b of solids) if (b.zone === z.id) solid(b); DRESS[z.id]?.(zg); flush(zg); group.add(zg); zs.push({ z, g: zg }); }

  // the ink itself
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#100d18' })); ink.position.set(20, -8, 60); group.add(ink);
  // the ways that are shut
  const gs: City['gates'] = gates.map((q) => {
    const b = q.box, alongX = b.x1 - b.x0 > b.z1 - b.z0, w = alongX ? b.x1 - b.x0 : b.z1 - b.z0, h = b.y1 - b.y0, m = new THREE.Group(); const mesh = (mat: InkMat, ...g: G[]) => { const x = new THREE.Mesh(mergeGeometries(g), mat); x.castShadow = true; m.add(x); };
    if (q.look === 'book') { mesh(inkMat({ color: '#6b2a24' }), ni(new THREE.BoxGeometry(w, h, 0.34).translate(0, h / 2, 0))); const f: G[] = []; for (const s of [-1, 1]) { for (const y of [0.35, h - 0.35]) f.push(ni(new THREE.BoxGeometry(w - 0.5, 0.07, 0.03).translate(0, y, s * 0.18))); for (const x of [-1, 1]) f.push(ni(new THREE.BoxGeometry(0.07, h - 0.7, 0.03).translate(x * (w / 2 - 0.28), h / 2, s * 0.18))); f.push(ni(new THREE.TorusGeometry(0.5, 0.05, 5, 24).translate(0, h * 0.55, s * 0.18))); } mesh(MATS.gilt, ...f); const c = new THREE.BoxGeometry(0.1, 2.3, 0.03); mesh(MATS.redmark, ni(c.clone().rotateZ(0.7).translate(0, h * 0.55, 0.21)), ni(c.clone().rotateZ(-0.7).translate(0, h * 0.55, 0.21))); }
    else if (q.look === 'plug') { mesh(MATS.lead, ni(new THREE.CylinderGeometry(w / 2 + 0.2, w / 2 + 0.2, 0.5, 24).rotateX(Math.PI / 2).translate(0, h / 2, 0))); mesh(MATS.iron, ni(new THREE.TorusGeometry(w * 0.3, 0.12, 6, 24).translate(0, h / 2, -0.32)), ni(new THREE.TorusGeometry(w * 0.3, 0.12, 6, 24).translate(0, h / 2, 0.32))); }
    else { const bars: G[] = [], n = Math.round(w * 2); for (let i = 0; i <= n; i++) bars.push(ni(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 6).translate(-w / 2 + 0.1 + (i * (w - 0.2)) / n, 2.3, 0)), ni(new THREE.ConeGeometry(0.1, 0.34, 6).translate(-w / 2 + 0.1 + (i * (w - 0.2)) / n, 4.75, 0))); for (const y of [0.4, 2.4, 4.3]) bars.push(ni(new THREE.BoxGeometry(w, 0.12, 0.12).translate(0, y, 0))); mesh(MATS.iron, ...bars); }
    if (!alongX) m.rotation.y = Math.PI / 2; m.position.set((b.x0 + b.x1) / 2, b.y0, (b.z0 + b.z1) / 2); group.add(m); return { g: q, m, k: 0 };
  });
  // the fog: a page that hasn't been written yet
  const fogMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float t,a; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec2 p=v*vec2(5.,3.); float k=n(p+vec2(t*.15,-t*.35))*.55+n(p*2.3+vec2(-t*.2,-t*.5))*.3+n(p*6.-t*.4)*.15; vec3 c=mix(vec3(.55,.5,.42),vec3(1.05,.97,.82),k); gl_FragColor=vec4(c,a*(.55+.45*smoothstep(.25,.6,k))); }` });
  const fg: City['fogs'] = fogs.map((f) => { const b = f.box, m = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0, b.y1 - b.y0), fogMat); m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z0); m.rotation.y = f.yaw + Math.PI; if (Math.abs(Math.sin(f.yaw)) > 0.5) { m.scale.x = (b.z1 - b.z0) / (b.x1 - b.x0); m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); } group.add(m); return { f, m }; });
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
  const at = (id: string) => zs.find((q) => q.z.id === id)!.g;
  return { group, wash: washWater(at('wash')), mill: millParts(at('mill')), zones: zs, gates: gs, fogs: fg, rose, lamps: ls, portrait, ink, sheets };
}

