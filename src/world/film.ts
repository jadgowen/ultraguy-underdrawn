// The Cutting Room's moving parts: the joiners, which don't wait for you, and the tape, which hums.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import { box, type G, ni } from './brush';
import { joinAt, joiners, SCREEN, splices } from './level';

export interface FilmParts { /** Which of them has just shut. */ update(t: number): number[]; /** What's on the screen: nothing, or a number, or a line through it. */ screen: THREE.ShaderMaterial }
export function filmParts(g: THREE.Group): FilmParts {
  const steel = inkMat({ color: '#a9b0ba' }), dark = inkMat({ color: '#3b3546' }), edge = inkMat({ color: '#e8d9b4', emissive: '#ffe2a8', glow: 0.4 }), red = new THREE.Color(2.2, 0.26, 0.16);
  const js = joiners.map((j) => {
    const q = new THREE.Group(), arm = new THREE.Group(); q.position.set(0, 3, j.z); arm.position.set(3.1, 0.5, 0); q.add(arm); g.add(q); const m = (p: THREE.Object3D, k: THREE.Material, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), k); x.castShadow = true; p.add(x); };
    m(q, dark, box(2.3, 3.9, -0.5, 0.9, -1, 1), box(-3.1, -2.3, -0.4, 0.05, -1, 1)); m(q, steel, ni(new THREE.CylinderGeometry(0.24, 0.24, 2.3, 14).rotateX(Math.PI / 2).translate(3.1, 0.5, 0)));
    m(arm, dark, box(-6, 0.5, 0.12, 0.62, -0.5, 0.5), ni(new THREE.SphereGeometry(0.42, 14, 10).translate(-6.3, 0.5, 0))); m(arm, steel, box(-5.7, -0.3, -0.42, 0.14, -0.07, 0.07)); m(arm, edge, box(-5.7, -0.3, -0.5, -0.4, -0.08, 0.08));
    const mat = new THREE.MeshBasicMaterial({ color: red, transparent: true, opacity: 0, depthWrite: false }), glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.7).rotateX(-Math.PI / 2), mat); glow.position.set(0, 0.025, 0); q.add(glow); return { j, arm, mat, was: false };
  });
  // tape: a cream patch across the film, with the light coming through the join
  const VERT = 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', tape = splices.map((s) => {
    const u = { t: { value: 0 }, bad: { value: s.bad ? 1 : 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: VERT, fragmentShader: `varying vec2 v; uniform float t,bad; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      void main(){ vec2 p=(v-.5)*vec2(3.6,1.8); float jag=abs(fract(v.x*14.)-.5)*.16; vec3 c=mix(vec3(.93,.87,.68),vec3(.86,.62,.55),bad)*(.92+.1*h(floor(v*vec2(80.,40.)))); float a=.86*step(abs(p.x)+jag*.6,1.76); float l=smoothstep(.13,.0,abs(p.y+sin(p.x*3.+t)*.01)); vec3 lit=mix(vec3(1.5,1.35,.95),vec3(2.2,.3,.18),bad); c=mix(c,lit,l*(.65+.35*sin(t*3.))); float x=min(abs(p.x*.7-p.y),abs(p.x*.7+p.y)); c=mix(c,vec3(1.7,.16,.1),bad*smoothstep(.12,.06,x)*step(abs(p.x),1.05)); float ho=step(abs(fract(v.x*9.)-.5),.2)*step(.36,abs(v.y-.5))*step(abs(v.y-.5),.45); a*=1.-ho*.8; gl_FragColor=vec4(c,a); }` }));
    m.position.set(s.at[0], s.at[1] + 0.03, s.at[2]); if (s.id === 'out') m.rotation.y = Math.PI / 2; if (s.id === 'trima') m.rotation.y = 0.785; g.add(m);
    const rays = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6).translate(0, 1.3, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: VERT, fragmentShader: `varying vec2 v; uniform float t,bad; void main(){ float k=(1.-v.y); k*=k; float s=.5+.5*sin(v.x*38.+t*1.4)*sin(v.x*17.-t*.9); gl_FragColor=vec4(mix(vec3(1.,.86,.55),vec3(1.,.2,.12),bad),k*(.14+.3*s)*smoothstep(.0,.16,min(v.x,1.-v.x))); }` })); rays.position.copy(m.position); rays.rotation.y = m.rotation.y; g.add(rays); return u;
  });
  const screen = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, mode: { value: 0 }, n: { value: 3 } }, vertexShader: VERT, fragmentShader: `varying vec2 v; uniform float t,mode,n; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float bx(vec2 p,vec2 c,vec2 b,float r){ vec2 q=abs(p-c)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
    void main(){ float fr=floor(t*12.); vec2 j=(vec2(h(vec2(fr,1.)),h(vec2(fr,2.)))-.5)*.012; vec2 p=(v-.5)*vec2(28.,13.)+j*8.; vec3 c=vec3(1.02,.96,.82)*(.74+.09*h(vec2(fr,5.))); vec3 ink=vec3(.14,.11,.16);
     // two of them, sat on a wall, not saying anything
     float w=step(p.y,-2.4); c=mix(c,vec3(.62,.56,.5)*(.9+.14*step(.08,abs(fract(p.x*.5+floor(p.y*1.2)*.5)-.5))),w); float s=sin(t*.8)*.05; float d=bx(p,vec2(-1.7,.95+s),vec2(.52,.5),.24); d=min(d,bx(p,vec2(-1.7,-.62+s),vec2(.86,.95),.28)); d=min(d,bx(p,vec2(-2.,-2.7),vec2(.3,1.2),.2)); d=min(d,bx(p,vec2(-1.3,-2.7),vec2(.3,1.2),.2)); float e=min(length((p-vec2(1.3,.05-s))*vec2(1.,.95))-.46,bx(p,vec2(1.3,-1.4-s),vec2(.42,1.),.3)); c=mix(c,vec3(.72,.42,.2),smoothstep(.05,-.05,d)); c=mix(c,vec3(.36,.4,.5),smoothstep(.05,-.05,e)); c=mix(c,ink,smoothstep(.09,.03,abs(min(d,e)))); 
     float sun=length(p-vec2(8.,3.2)); c=mix(c,vec3(1.,.8,.5),smoothstep(1.3,1.2,sun)*.6); c*=1.-.3*step(.5,mode); if(mode>.5){ float x=min(abs(p.x*.46-p.y),abs(p.x*.46+p.y)); c=mix(c,vec3(1.5,.16,.1),smoothstep(.42,.26,x)); }
     float l=h(vec2(floor(t*3.),7.)); c=mix(c,ink,smoothstep(.003,.0,abs(v.x-l))*.6); c*=.86+.14*smoothstep(.5,.4,max(abs(v.x-.5),abs(v.y-.5))); gl_FragColor=vec4(c,1.); }` });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(28, 13), screen); sm.position.set(SCREEN.x, SCREEN.y + 9.4, SCREEN.z + SCREEN.d + 2.6); sm.rotation.y = Math.PI; g.add(sm);
  return { screen, update(t) {
    const hit: number[] = []; js.forEach((q, i) => { const k = joinAt(q.j, t); q.arm.rotation.z = -k.gap * 0.95; q.mat.opacity = k.down ? 0.8 : k.warn ? 0.14 + k.warn * 0.42 * (0.6 + 0.4 * Math.sin(t * 24)) : 0; if (k.down && !q.was) hit.push(i); q.was = k.down; });
    for (const u of tape) u.t.value = t; screen.uniforms.t.value = t; return hit;
  } };
}
