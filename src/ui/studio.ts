// A table with a lamp over it. Things get put on it and drawn, in the same pen as everything else: small, once, for the
// squares they sit in; and large, turning, for whoever's looking at one.
import * as THREE from 'three';
import { makeDragon, makeRose, makeSerpent } from '../rig/beast';
import { makeCrane } from '../rig/paper';
import { makeCrotchet } from '../rig/song';
import { makeJack } from '../rig/toy';
import { makeClapper } from '../rig/reel';
import { makeByte, makeInvader } from '../rig/coin';
import { makeStamp } from '../rig/mail';
import { makePenguin, makeThaw } from '../rig/yule';
import { makeGoldfish, makeTetra } from '../rig/fish';
import { makeBalloon } from '../rig/comic';
import { makePup } from '../rig/wax';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { COATS } from '../game/items';
import { DEFS, setOf } from '../game/moves';
import { inkUniforms } from '../render/ink';
import { type Look, makeBlot, makeBloom, makeBody, makeCrumb, makeDart, makeFolio, makeHero, makeMoth, makeRinger } from '../rig/bodies';
import type { Humanoid } from '../rig/humanoid';
import type { Kind, WeaponId } from '../world/kit';
import { PROPS } from './props';
import { makeOdd } from '../rig/class';
import { makeDolly } from '../rig/screen';
import { makeBunny, makeHands } from '../rig/night';
import { makeDropcap } from '../rig/pasted';
import { makeCoal, makeMonday } from '../rig/shelf';
import { makeTyper } from '../rig/suits';
import { makePawn } from '../rig/parlour';
import { makeValve } from '../rig/wireless';
import { makeBlimp } from '../rig/march';
import { makeWord } from '../rig/word';

/** Repaints him: every orange thing on him, in something else. */
export function paint(mats: THREE.MeshStandardMaterial[], main: string, glow = 0): void { const k = new THREE.Color(), q = { h: 0, s: 0, l: 0 }; for (const m of mats) { m.userData.c0 ??= m.color.clone(); m.color.copy(m.userData.c0 as THREE.Color); if (m.userData.lit) { m.emissive.setScalar(0); m.emissiveIntensity = 1; m.userData.lit = false; } if (!main) continue; m.color.getHSL(q); if (q.s > 0.45 && q.h > 0.01 && q.h < 0.16 && q.l > 0.08) { const l = q.l; k.set(main); m.color.copy(k).multiplyScalar(Math.min(1.5, 0.45 + l * 1.3)); if (glow && m.emissive.getHex() === 0) { m.emissive.copy(m.color); m.emissiveIntensity = glow; m.userData.lit = true; } } } }

interface Thing { root: THREE.Object3D; /** Where to look, and how much of it. */ c: THREE.Vector3; r: number; bust?: { c: THREE.Vector3; r: number }; h?: Humanoid; kind?: Kind; yaw: number; tick?: (t: number, dt: number) => void }
const ARMS: WeaponId[] = ['edge', 'scalpel', 'compass', 'rule', 'brush', 'pencil', 'shears', 'phone', 'fan', 'baton', 'fist', 'mallet', 'bang', 'brolly', 'claws', 'mace', 'obelus'];
const SMALL: Partial<Record<Kind, () => { root: THREE.Group; pose?: (p: never) => void }>> = { blot: makeBlot, folio: makeFolio, bloom: makeBloom, crumb: makeCrumb, moth: makeMoth, dart: makeDart, ringer: makeRinger, crane: makeCrane, crotchet: makeCrotchet, rose: makeRose, serpent: makeSerpent, dragon: makeDragon, jack: makeJack, clapper: makeClapper, byte: makeByte, invader: makeInvader, stamp: makeStamp, penguin: makePenguin, thaw: makeThaw, goldfish: makeGoldfish, tetra: makeTetra, balloon: makeBalloon, pup: makePup, odd: makeOdd, dolly: makeDolly, bunny: makeBunny, hands: makeHands, dropcap: makeDropcap, coal: makeCoal, typer: makeTyper, monday: makeMonday, pawn: makePawn, valve: makeValve, blimp: makeBlimp, word: makeWord };
const UP = 60; // well clear of the ink mist, which knows how high up things are
export class Studio {
  private readonly scene = new THREE.Scene(); private readonly cam = new THREE.PerspectiveCamera(24, 1, 0.05, 60); private readonly key = new THREE.DirectionalLight('#ffe6bd', 3.7); private readonly things = new Map<string, Thing>(); private readonly done = new Map<string, HTMLCanvasElement>(); private readonly urls = new Map<string, string>(); private queue: string[] = []; private hero: ReturnType<typeof makeHero> | null = null; private now = ''; private t = 0; private act = 2.2; private n = 0;
  private readonly small = new THREE.WebGLRenderTarget(224, 224, { type: THREE.HalfFloatType, samples: 4 }); private readonly big = new THREE.WebGLRenderTarget(560, 560, { type: THREE.HalfFloatType, samples: 4 }); private readonly out = new THREE.WebGLRenderTarget(224, 224); private readonly pen: FullScreenQuad; private readonly u = { tC: { value: null as THREE.Texture | null }, tD: { value: null as THREE.Texture | null }, px: { value: 1 / 224 }, near: { value: 0.05 }, far: { value: 60 }, plate: { value: 0 }, time: { value: 0 } };
  constructor(private readonly r: THREE.WebGLRenderer) {
    for (const t of [this.small, this.big]) t.depthTexture = new THREE.DepthTexture(t.width, t.height, THREE.FloatType); this.key.castShadow = true; this.key.shadow.mapSize.set(1024, 1024); this.key.shadow.bias = -0.0008; this.key.shadow.normalBias = 0.03; const rim = new THREE.DirectionalLight('#8fb4ff', 2.4), low = new THREE.DirectionalLight('#ff9a5a', 0.7); rim.position.set(3, UP + 2, -4); low.position.set(3, UP - 2, 3); rim.target.position.set(0, UP, 0); low.target.position.set(0, UP, 0); this.scene.add(this.key, this.key.target, rim, rim.target, low, low.target, new THREE.HemisphereLight('#c3c8ea', '#5a4650', 1.5));
    this.pen = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 v; uniform sampler2D tC,tD; uniform float px,near,far,plate,time;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float iz(vec2 p){ float d=texture2D(tD,p).r; return (far-d*(far-near))/(far*near); }
      float on(vec2 p){ return step(texture2D(tD,p).r,.99999); }
      void main(){
        float boil=floor(time*6.); vec2 p=v+(vec2(vn(v*70.+boil*3.1),vn(v*70.+40.+boil*1.7))-.5)*px*1.5; vec2 o=vec2(px*1.3);
        float c0=iz(p),a=iz(p+vec2(o.x,0.)),b=iz(p-vec2(o.x,0.)),c=iz(p+vec2(0.,o.y)),d=iz(p-vec2(0.,o.y)); float z=1./max(c0,1e-5);
        float e=smoothstep(.010,.035,(abs(a+b-2.*c0)+abs(c+d-2.*c0))*z); float m=on(p);
        float w=px*(2.4+plate*.6), near1=0.; for(int i=0;i<12;i++){ float q=float(i)*.5236; near1=max(near1,on(p+vec2(cos(q),sin(q))*w)); }
        vec3 col=texture2D(tC,v).rgb; col=mix(col,vec3(.035,.028,.055),e*m*.88); col=col/(1.+max(vec3(0.),col-.7)*.55);
        float line=(1.-m)*near1; vec3 back=vec3(0.); float al=max(m,line);
        if(plate>.5){ vec2 q=v-vec2(.46,.56); float g=smoothstep(.78,.05,length(q)); back=mix(vec3(.012,.009,.022),vec3(.115,.085,.125),g); float s=abs(fract((v.x*.8+v.y)*46.+vn(v*16.)*.9)-.5)*2.; back*=1.-.34*smoothstep(.62,.9,s)*(1.-g*.75); float fl=smoothstep(.30,.10,length((v-vec2(.5,.13))*vec2(1.,3.6))); back=mix(back,vec3(.008,.006,.014),fl*.8); al=1.; }
        col=mix(back,col,m); col=mix(col,vec3(.72,.65,.50),line*(plate>.5?.72:.95)); col*=.95+.1*vn(v/px*.6);
        gl_FragColor=vec4(pow(max(col,0.),vec3(1./2.2)),al);
      }` }));
  }
  private ink(): void { // no fog in here
    this.fogD = inkUniforms.uFogD.value; inkUniforms.uFogD.value = 0; }
  private fogD = 0;
  private thing(id: string): Thing {
    let t = this.things.get(id); if (t) return t; const root = new THREE.Group(); const fit = (o: THREE.Object3D): { c: THREE.Vector3; r: number } => { o.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(o, true), s = b.getBoundingSphere(new THREE.Sphere()); return { c: s.center, r: s.radius }; };
    if (id.startsWith('who:')) {
      const k = id.slice(4) as Kind, d = DEFS[k], sm = SMALL[k]; if (sm) { const q = sm(); root.add(q.root); const f = fit(q.root); let a = 0; t = { root, ...f, ...(k === 'monday' ? { c: new THREE.Vector3(0, 5, 2) } : {}), r: k === 'monday' ? 8.2 : f.r * (k === 'dragon' ? 0.66 : k === 'rose' || k === 'crane' ? 0.8 : 1.02), kind: k, yaw: k === 'monday' ? 0.25 : 0.45, tick: q.pose ? (_, dt) => q.pose!({ state: 'idle', t: (a += dt), wind: 1, hit: 0, tm: 0, dt } as never) : undefined }; }
      else { const b = makeBody(k as Look), set = setOf(k, b.side); b.h.setStance(set.stance, 0.01); root.add(b.h.root); b.h.update(0.2, { speed: 0, rel: 0, run: 5 }); root.updateWorldMatrix(true, true); const head = b.h.at('head'), hip = b.h.at('hips'), tall = Math.max(1.4, head.y + 0.3); t = { root, c: new THREE.Vector3(0, tall * 0.53, 0), r: tall * 0.68 * (d.boss ? 1.12 : 1), bust: { c: new THREE.Vector3(head.x * 0.7, head.y - (head.y - hip.y) * 0.24, head.z * 0.6), r: (head.y - hip.y) * 0.92 }, h: b.h, kind: k, yaw: 0.5 }; }
    } else if (id.startsWith('coat:')) { const q = makeHero(); for (const w of Object.values(q.arms)) w.group.visible = false; for (const w of Object.values(q.arms)) if (w.twin) w.twin.group.visible = false; q.flask.visible = false; paint(q.h.mats, COATS[id.slice(5)]?.main ?? '', COATS[id.slice(5)]?.glow); q.h.stanceW = 0; root.add(q.h.root); q.h.update(0.2, { speed: 0, rel: 0, run: 5 }); root.updateWorldMatrix(true, true); const hd = q.h.at('head'); t = { root, c: new THREE.Vector3(0, 0.92, 0), r: 1.02, bust: { c: new THREE.Vector3(0, hd.y - 0.12, 0), r: 0.56 }, h: q.h, yaw: 0.55 }; }
    else if (ARMS.includes(id as WeaponId)) { this.hero ??= makeHero(); const w = this.hero.arms[id as WeaponId], g = new THREE.Group(); const put = (o: THREE.Object3D, rz: number, z = 0): void => { const c = o.clone(true); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); const box = new THREE.Box3().setFromObject(c), m = box.getCenter(new THREE.Vector3()), h = new THREE.Group(), s = new THREE.Group(); c.position.sub(m); h.add(c); h.rotation.y = 0.5; s.add(h); s.rotation.z = rz; s.position.z = z; g.add(s); }; if (w.twin) { put(w.group, 2.5, 0.05); put(w.twin.group, -2.5, -0.05); } else put(w.group, 2.42); root.add(g); const f = fit(g); t = { root, c: f.c, r: f.r * 0.94, yaw: 0 }; }
    else { const g = (PROPS[id] ?? PROPS.mystery)(); root.add(g); const f = fit(g); t = { root, c: f.c, r: Math.min(f.r, 1.5) * 0.93, yaw: 0 }; }
    root.position.y = UP; this.things.set(id, t); if (this.things.size > 90) { const [old] = this.things.keys(); if (old !== this.now) this.things.delete(old); } return t;
  }
  private shoot(t: Thing, rt: THREE.WebGLRenderTarget, yaw: number, bust: boolean): void {
    const f = bust && t.bust ? t.bust : t, dist = f.r / Math.sin((this.cam.fov * Math.PI) / 360) * 1.02, y = UP + f.c.y; t.root.rotation.y = yaw; this.scene.add(t.root); const cx = f.c.x * Math.cos(yaw) + f.c.z * Math.sin(yaw), cz = -f.c.x * Math.sin(yaw) + f.c.z * Math.cos(yaw);
    this.cam.position.set(cx, y + dist * (t.h ? 0.1 : 0.22), cz + dist * 0.98); this.cam.lookAt(cx, y, cz); this.cam.near = Math.max(0.05, dist - f.r * 4); this.cam.far = dist + f.r * 5; this.cam.updateProjectionMatrix(); this.key.position.set(cx - 2.6 * f.r, y + 3.4 * f.r, cz + 2.8 * f.r); this.key.target.position.set(cx, y, cz); const s = this.key.shadow.camera; s.left = s.bottom = -f.r * 1.7; s.right = s.top = f.r * 1.7; s.near = 0.1; s.far = f.r * 11; s.updateProjectionMatrix();
    const u = this.u; u.near.value = this.cam.near; u.far.value = this.cam.far; u.tC.value = rt.texture; u.tD.value = rt.depthTexture; u.px.value = 1 / rt.width; const r = this.r, was = r.getClearAlpha(), wc = r.getClearColor(new THREE.Color()); r.setClearColor(0x15101f, 1); this.ink(); r.setRenderTarget(rt); r.clear(); r.render(this.scene, this.cam); inkUniforms.uFogD.value = this.fogD; r.setClearColor(wc, was); this.scene.remove(t.root);
  }
  /** Drawn small, with nothing behind it. */
  canvas(id: string): HTMLCanvasElement {
    const have = this.done.get(id); if (have) return have; const N = this.out.width, t = this.thing(id); this.u.plate.value = 0; this.u.time.value = 0; this.shoot(t, this.small, t.yaw, true); this.r.setRenderTarget(this.out); this.r.clear(); this.pen.render(this.r); const px = new Uint8Array(N * N * 4); this.r.readRenderTargetPixels(this.out, 0, 0, N, N, px); this.r.setRenderTarget(null);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!, im = x.createImageData(N, N); for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); x.putImageData(im, 0, 0); this.done.set(id, c); return c;
  }
  /** Its address, if it's been drawn; if not, it goes to the back of the queue, and turns up when it's ready. */
  url(id: string): string { const u = this.urls.get(id); if (u) return u; if (!this.queue.includes(id)) this.queue.push(id); return ''; }
  private bake(id: string): void { const u = this.canvas(id).toDataURL(); this.urls.set(id, u); document.querySelectorAll<HTMLImageElement>(`img[data-ic="${id}"]`).forEach((i) => { i.src = u; }); }
  /** A few at a time, so nobody notices. */
  pump(ms = 7): void { const t0 = performance.now(); do { const id = this.queue.pop() ?? (ms > 6 ? this.later.pop() : undefined); if (!id) return; if (!this.urls.has(id)) this.bake(id); } while (performance.now() - t0 < ms); }
  /** Everything there is, done ahead of time, while nobody's doing anything. */
  private later = [...Object.keys(COATS).map((k) => `coat:${k}`), ...Object.keys(DEFS).map((k) => `who:${k}`), ...ARMS, ...Object.keys(PROPS)];
  /** Large, and turning, and (if it's somebody) showing off. */
  live(id: string, to: HTMLCanvasElement, dt: number): void {
    const t = this.thing(id); if (id !== this.now) { this.now = id; this.t = 0; this.act = 1.6; this.n = 0; t.h?.stop(0.01); } this.t += dt; const r = this.r, N = Math.min(this.big.width, r.domElement.height, r.domElement.width);
    if (t.h) { if (t.kind && (this.act -= dt) <= 0) { const ms = DEFS[t.kind].moves, m = ms[this.n++ % ms.length]; t.h.play(m.anim, 0.18); this.act = m.end + 1.7; } t.h.update(dt, { speed: 0, rel: 0, run: 5 }); } t.tick?.(this.t, dt);
    this.u.plate.value = 1; this.u.time.value = this.t; const sway = t.h || t.kind ? t.yaw + Math.sin(this.t * 0.42) * 0.75 : t.yaw + Math.sin(this.t * 0.7) * 0.85; this.shoot(t, this.big, sway, false); r.setRenderTarget(null); const vp = r.getViewport(new THREE.Vector4()); r.setViewport(0, 0, N, N); r.setScissor(0, 0, N, N); r.setScissorTest(true); this.pen.render(r); r.setScissorTest(false); r.setViewport(vp); if (to.width !== N) to.width = to.height = N; to.getContext('2d')!.drawImage(r.domElement, 0, r.domElement.height - N, N, N, 0, 0, N, N);
  }
}
