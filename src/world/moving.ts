// What moves in the two far zones: the tide, the belts, the drums, and the floor that can be taken away.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type InkMat, inkMat, inkUniforms } from '../render/ink';
import { box, type G, MATS, ni } from './brush';
import { belts, DRUM, drumAt, drums, TIDE, TILE } from './level';

const WATER = `varying vec3 w; uniform vec3 uFog; uniform float t,red; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return n(p)*.55+n(p*2.1+4.)*.28+n(p*4.4+9.)*.17; }
void main(){ vec2 p=w.xz*.16; vec2 q=vec2(fb(p+t*.03),fb(p+vec2(5.2,1.3)-t*.025)); float a=fb(p*1.6+q*2.2); float b=fb(p*.7-q*1.4+7.);
  vec3 c=mix(vec3(.10,.17,.36),vec3(.20,.38,.62),smoothstep(.3,.7,a)); c=mix(c,vec3(.50,.22,.42),smoothstep(.52,.74,b)*.85); c=mix(c,vec3(.62,.46,.22),smoothstep(.74,.88,q.y+a*.25)*.5); c=mix(c,vec3(.55,.05,.06),red*smoothstep(.3,.7,a));
  float e=abs(a-.52); c*=1.-.45*smoothstep(.03,.0,e); c=mix(c,vec3(.85,.82,.76),.5*smoothstep(.012,.0,abs(fract(a*5.-t*.05)-.5)*.2)*smoothstep(.45,.7,b)); // where it dried, and was wetted again
  float d=length(w-cameraPosition); c=mix(c,uFog,1.-exp(-pow(d*.0125,1.35))); gl_FragColor=vec4(c,.86); }`;
export interface Water { m: THREE.Mesh; mat: THREE.ShaderMaterial }
export function water(g: THREE.Group, x0: number, x1: number, z0: number, z1: number, y: number): Water {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, red: { value: 0 }, uFog: inkUniforms.uFog }, vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', fragmentShader: WATER });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); g.add(m); return { m, mat };
}
export const washWater = (g: THREE.Group) => ({ tide: water(g, TIDE.x0, TIDE.x1, -47.9, TIDE.z1, TIDE.low), basin: water(g, 18, 50, -86, -54, 0.07) });

export interface Tile { x: number; z: number; m: THREE.Mesh; mat: InkMat; /** Counts down to going, then to coming back. */ warn: number; gone: number }
export function millParts(g: THREE.Group): { update(t: number): void; tiles: Tile[] } {
  const slats = belts.map((b) => { const gs: G[] = []; for (let x = b.x0; x < b.x1; x++) gs.push(box(x, x + 0.14, b.y, b.y + 0.035, b.z0 + 0.1, b.z1 - 0.1)); const m = new THREE.Mesh(mergeGeometries(gs), MATS.pale); m.receiveShadow = true; g.add(m); return { b, m }; });
  const dr = drums.map((d) => { const w = d.x1 - d.x0 - 0.2, m = new THREE.Group(); const add = (k: THREE.Material, ...q: G[]) => { const x = new THREE.Mesh(mergeGeometries(q), k); x.castShadow = true; m.add(x); }; add(inkMat({ color: '#a8787a' }), ni(new THREE.CylinderGeometry(DRUM.r, DRUM.r, w, 18).rotateZ(Math.PI / 2))); add(MATS.iron, ...[-1, 1].map((s) => ni(new THREE.CylinderGeometry(DRUM.r + 0.06, DRUM.r + 0.06, 0.2, 18).rotateZ(Math.PI / 2).translate(s * (w / 2 - 0.2), 0, 0)))); add(MATS.redmark, ...[0, 1, 2, 3].map((i) => box(-w / 2 + 0.4, w / 2 - 0.4, DRUM.r - 0.02, DRUM.r + 0.03, -0.08, 0.08).rotateX((i * Math.PI) / 2))); g.add(m); return { d, m }; });
  const tiles: Tile[] = []; for (let i = 0; i < TILE.n; i++) for (let j = 0; j < TILE.n; j++) { const mat = inkMat({ color: (i + j) % 2 ? '#8b8a96' : '#a19d9c', pattern: 'wash', world: true, emissive: '#ff2a1c', glow: 0 }); const m = new THREE.Mesh(new THREE.BoxGeometry(TILE.size - 0.08, 0.9, TILE.size - 0.08), mat); const x = TILE.x0 + (i + 0.5) * TILE.size, z = TILE.z0 + (j + 0.5) * TILE.size; m.position.set(x, TILE.y - 0.45, z); m.castShadow = m.receiveShadow = true; g.add(m); tiles.push({ x, z, m, mat, warn: 0, gone: 0 }); }
  return { tiles, update(t) { for (const { b, m } of slats) m.position.x = ((((t * b.vx) % 1) + 1) % 1) - (b.vx < 0 ? 0 : 0); for (const { d, m } of dr) { const q = drumAt(d, t); m.visible = !!q; if (q) { m.position.set((d.x0 + d.x1) / 2, q.y + DRUM.r, q.z); m.rotation.x = (q.z - d.z0) / DRUM.r; } } } };
}
