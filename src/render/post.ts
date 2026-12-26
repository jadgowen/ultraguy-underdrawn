// The frame: the scene, a soft bloom, then the pen (outlines found in the depth), the paper it's on, and the mood.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

export class Post {
  private readonly rt: THREE.WebGLRenderTarget;
  private readonly bloom: UnrealBloomPass;
  private readonly quad: FullScreenQuad;
  readonly u = {
    tC: { value: null as THREE.Texture | null }, tD: { value: null as THREE.Texture | null }, px: { value: new THREE.Vector2() },
    near: { value: 0.1 }, far: { value: 400 }, time: { value: 0 }, hurt: { value: 0 }, grey: { value: 0 }, erase: { value: 0 }, low: { value: 0 }, white: { value: 0 },
  };
  constructor(private readonly r: THREE.WebGLRenderer, private readonly scene: THREE.Scene, private readonly cam: THREE.PerspectiveCamera) {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.55, 0.5, 0.95);
    { // one dot that isn't a number, spread about, is a black screen. It doesn't get as far as being spread about
      const m = this.bloom.materialHighPassFilter, a = 'vec4 texel = texture2D( tDiffuse, vUv );'; if (!m.fragmentShader.includes(a)) throw new Error('the bloom has changed'); m.fragmentShader = m.fragmentShader.replace(a, a + ' if ( any( isnan( texel ) ) || any( isinf( texel ) ) ) texel = vec4( 0., 0., 0., 1. );'); m.needsUpdate = true; }
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D tC,tD; uniform vec2 px; uniform float near,far,time,hurt,grey,erase,low,white;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      // 1/z: linear across any flat surface, so its second difference is nothing but edges and creases
      float iz(vec2 p){ float d=texture2D(tD,p).r; return (far-d*(far-near))/(far*near); }
      void main(){
        float boil=floor(time*6.); // the line's redrawn six times a second
        vec2 w=(vec2(vn(v*90.+boil*3.1),vn(v*90.+40.+boil*1.7))-.5)*px*1.6; vec2 p=v+w; vec2 o=px*1.15;
        float c0=iz(p),a=iz(p+vec2(o.x,0.)),b=iz(p-vec2(o.x,0.)),c=iz(p+vec2(0.,o.y)),d=iz(p-vec2(0.,o.y));
        float lap=abs(a+b-2.*c0)+abs(c+d-2.*c0); float z=1./max(c0,1e-5);
        float e=smoothstep(.012,.045,lap*z)*(1.-smoothstep(60.,170.,z));
        vec3 col=texture2D(tC,v).rgb;
        float L=dot(col,vec3(.3,.59,.11));
        vec3 pen=mix(vec3(.50,.47,.50),vec3(.035,.028,.055),smoothstep(.015,.10,L)); // chalk on black, ink on everything else
        col=mix(col,pen,e*mix(.5,.92,smoothstep(.015,.10,L)));
        col=col/(1.+max(vec3(0.),col-.7)*.55);
        float g=dot(col,vec3(.3,.59,.11)); col=mix(col,vec3(g)*vec3(1.05,1.,.92),grey);
        vec2 q=(v-.5)*vec2(px.y/px.x,1.); float r=length(q);
        col*=1.-smoothstep(.42,1.05,r)*.72;
        float edge=smoothstep(.35,.95,r+vn(v*9.+time*.3)*.18);
        col=mix(col,vec3(.62,.03,.02)*(.25+L),edge*clamp(hurt+low*(.35+.15*sin(time*5.)),0.,1.));
        float pap=vn(v/px*.35)*.5+vn(v/px*.9)*.5; col*=.93+.14*pap; col+=(h(v/px+fract(time))-.5)*.018;
        if(erase>0.){ float n=vn(vec2(q.x*3.+q.y*9.,q.y*2.-q.x)*2.)*.6+vn(q*30.)*.25+.15*v.x; float k=smoothstep(n-.05,n+.05,erase*1.1); col=mix(col,vec3(.72,.67,.58)*(.88+.2*pap),k); }
        col=mix(col,vec3(1.,.97,.9),white);
        gl_FragColor=vec4(pow(max(col,0.),vec3(1./2.2)),1.);
      }`,
    }));
  }
  size(w: number, h: number): void {
    this.rt.setSize(w, h); this.bloom.setSize(w / 2, h / 2); this.u.px.value.set(1 / w, 1 / h);
  }
  render(dt: number): void {
    const u = this.u; u.near.value = this.cam.near; u.far.value = this.cam.far; u.time.value += dt;
    this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(this.scene, this.cam);
    this.bloom.render(this.r, this.rt as never, this.rt, dt, false);
    u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture;
    this.r.setRenderTarget(null); this.quad.render(this.r);
  }
}
