// The sky is the underside of the page: the Creator's lamp shines through it, and his perspective lines were never
// rubbed out. They all run to one vanishing point, over the cathedral: that's the way.
import * as THREE from 'three';
import { inkUniforms } from './ink';

export function makeSky(vanish: THREE.Vector3): { mesh: THREE.Mesh; update(cam: THREE.Vector3, t: number): void; white: { value: number } } {
  const u = { ...inkUniforms, vp: { value: new THREE.Vector3(0, 0.2, 1) }, t: { value: 0 }, white: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 vp,uFog,uInk; uniform float t,white;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ return vn(p)*.5+vn(p*2.1+3.)*.25+vn(p*4.3+7.)*.125+vn(p*8.7)*.06; }
    float ln(float x,float w){ float a=fwidth(x); return 1.-smoothstep(w,w+a*1.4,abs(x)); }
    void main(){ vec3 n=normalize(d);
      vec3 col=mix(uFog*1.05,vec3(.045,.042,.085),smoothstep(-.02,.75,n.y));
      vec2 cp=n.xz/(abs(n.y)+.35); float cl=fbm(cp*2.2+t*.004); col=mix(col,uFog*1.5,smoothstep(.42,.75,cl)*.55*smoothstep(0.,.3,n.y));
      vec3 m=normalize(vec3(-.52,.42,.74)); float md=acos(clamp(dot(n,m),-1.,1.));
      float disc=smoothstep(.155,.150,md); float tex=.82+.3*fbm(n.xy*16.);
      col+=vec3(.95,.84,.62)*exp(-md*5.5)*.3; col=mix(col,vec3(.92,.82,.62)*tex,disc);
      col=mix(col,vec3(.05,.04,.07),ln(md-.158,.0006)*.8);
      col+=vec3(.8,.75,.65)*(ln(md-.25,.0005)*.22+ln(md-.42,.0005)*.12);
      vec3 f=normalize(vp), r=normalize(cross(vec3(0,1,0),f)), up=cross(f,r); float z=dot(n,f);
      vec2 q=vec2(dot(n,r),dot(n,up)); float a=atan(q.y,q.x); float k=a/6.28318*36.; float id=floor(k+.5);
      float g=ln((k-id)*length(q)*.17,.0005)*step(.35,h(vec2(id,2.)))*smoothstep(.02,.15,length(q));
      col+=vec3(.78,.73,.62)*g*(.10+.16*h(vec2(id,5.)))*smoothstep(-.05,.04,n.y)*smoothstep(-.6,.6,z);
      col=mix(col,uFog*(.92+.12*fbm(n.xy*9.+n.z*4.)),white); gl_FragColor=vec4(col,1.); }`,
  }));
  mesh.renderOrder = -10; mesh.frustumCulled = false;
  return { mesh, white: u.white, update(cam, t) { mesh.position.copy(cam); u.vp.value.copy(vanish).sub(cam).normalize(); u.t.value = t; } };
}
