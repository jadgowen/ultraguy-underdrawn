// The look: every surface is shaded as a pen drawing. Three.js does the lighting, then the lit result is
// banded, hatched (in the world for scenery, on the body for characters, so strokes never swim) and fogged.
import * as THREE from 'three';

export const INK = {
  ink: new THREE.Color('#0b0912'), paper: new THREE.Color('#d8cbb0'), fog: new THREE.Color('#4a4a5e'),
  red: new THREE.Color('#ff2a1c'), orange: new THREE.Color('#f28c28'), mint: new THREE.Color('#5ef0c8'), blue: new THREE.Color('#3b78d8'),
};
export const inkUniforms = {
  uFog: { value: INK.fog.clone() }, uFogD: { value: 0.0125 }, uInk: { value: INK.ink }, uTime: { value: 0 },
};

export type Pattern = 'none' | 'stone' | 'flag' | 'wood' | 'page' | 'wash' | 'dots' | 'wax';
const PATTERN: Record<Pattern, number> = { none: 0, stone: 1, flag: 2, wood: 3, page: 4, wash: 5, dots: 6, wax: 7 };

export interface InkOpts { color: THREE.ColorRepresentation; pattern?: Pattern; world?: boolean; emissive?: THREE.ColorRepresentation; glow?: number; side?: THREE.Side }

const VERT_HEAD = `varying vec3 vWP; varying vec3 vHP; varying vec3 vHN;\n`;
const FRAG_HEAD = `
varying vec3 vWP; varying vec3 vHP; varying vec3 vHN;
uniform vec3 uFog, uInk; uniform float uFogD, uTime;
uniform float uPattern, uFade; const float BODY=__BODY__; uniform vec3 uFlash;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float strokes(vec2 p,float sp,float w){ float x=p.x/sp+vn(p*vec2(1.2,.7)/sp*.12)*1.1; float d=fwidth(p.x/sp)+.02;
  float v=abs(fract(x)-.5)*2.; float brk=smoothstep(.1,.3,vn(vec2(floor(x)*7.3,p.y/sp*.16)));
  return mix(smoothstep(1.-w-d*1.4,1.-w+d*1.4,v)*brk, w*.8, smoothstep(.22,.6,d)); }
float hatch(vec2 uv,float I,float dist){
  float l=log2(max(dist,1.2)); float lf=floor(l); float f=smoothstep(.35,.65,fract(l));
  float s0=.0085*exp2(lf), s1=s0*2.;
  mat2 r1=mat2(.77,.64,-.64,.77), r2=mat2(.6,-.8,.8,.6);
  float w1=smoothstep(.62,.12,I)*.62, w2=smoothstep(.34,.04,I)*.62;
  float a=w1<.02?0.:mix(strokes(r1*uv,s0,w1),strokes(r1*uv,s1,w1),f);
  float b=w2<.02?0.:mix(strokes(r2*uv,s0,w2),strokes(r2*uv,s1,w2),f);
  return max(a,b*.9);
}
float seam(float d,float w){ float a=fwidth(d); return 1.-smoothstep(w,w+a*1.5,abs(d)); }
`;
const FRAG_MAIN = `
{
  vec3 hn=abs(normalize(vHN)); vec2 uv = hn.y>.62 ? vHP.xz : (hn.x>hn.z ? vHP.zy : vHP.xy);
  float dist=length(vViewPosition);
  vec3 wc=vec3(1.); float line=0., tint=1.; float fadeD=1.-smoothstep(16.,60.,dist);
  if(uPattern>.5 && uPattern<1.5){ // courses of stone
    if(hn.y<=.62){ float row=floor(uv.y/.62); float x=uv.x+mod(row,2.)*.7+h21(vec2(row,3.))*.3; float col=floor(x/1.4);
      vec2 c=vec2(abs(fract(x/1.4)-.5)*1.4, abs(fract(uv.y/.62)-.5)*.62); vec2 e=vec2(.7,.31)-c; float id=h21(vec2(col,row));
      float wob=vn(uv*6.)*.012; float keep=step(.18,vn(uv*.8+3.));
      line=max(seam(e.x+wob,.010),seam(e.y+wob,.012))*mix(.35,1.,keep); tint=.80+.34*id; tint*=1.-.25*vn(uv*1.7); }
    else tint=.9;
  } else if(uPattern<2.5 && uPattern>1.5){ // flagstones
    if(hn.y>.62){ vec2 g=uv/vec2(1.7,1.25); float row=floor(g.y); g.x+=mod(row,2.)*.5+h21(vec2(row,9.))*.2; vec2 c=fract(g)-.5; float id=h21(floor(g));
      vec2 e=(.5-abs(c))*vec2(1.7,1.25); float wob=vn(uv*5.)*.02; line=max(seam(e.x+wob,.014),seam(e.y+wob,.014)); tint=.78+.36*id;
      float cr=vn(uv*1.1+id*9.); line=max(line,.7*seam((cr-.5)*.5,.002)*step(.9,id)); tint*=1.-.3*vn(uv*.6); }
    else tint=.8;
  } else if(uPattern<3.5 && uPattern>2.5){ // planks
    float y=uv.y/.34; float id=h21(vec2(floor(y),1.)); line=seam((.5-abs(fract(y)-.5))*.34,.008);
    line=max(line,.6*seam((vn(vec2(uv.x*.7,uv.y*22.))-.5)*.05,.002)); tint=.8+.3*id;
  } else if(uPattern>3.5 && uPattern<4.5){ // a written page
    float y=uv.y/.16; line=.35*seam((.5-abs(fract(y)-.5))*.16,.004);
    float w=vn(vec2(uv.x*17.,floor(y)*5.)); line=max(line,.8*step(.52,w)*smoothstep(.1,.02,abs(fract(y)-.55+vn(vec2(uv.x*30.,floor(y)))*.2-.1))); tint=.92+.12*vn(uv);
  } else if(uPattern>4.5 && uPattern<5.5){ // put on wet: pools, and a dark edge where each one dried
    float a=vn(uv*.45+vn(uv*.9)*1.6)*.65+vn(uv*1.7+3.)*.35; tint=.72+.55*a; line=.5*seam(a-.5,.004)+.3*seam(a-.66,.003);
    wc=mix(vec3(.80,.92,1.22),vec3(1.22,.86,.98),smoothstep(.35,.65,vn(uv*.21+11.))); wc=mix(wc,vec3(1.15,1.05,.78),smoothstep(.6,.8,vn(uv*.17+31.)));
  } else if(uPattern>5.5 && uPattern<6.5){ // newsprint: a screen of dots, and what's come through from the other side
    vec2 q=mat2(.707,.707,-.707,.707)*uv/.17; float r=length(fract(q)-.5), a=fwidth(q.x)+.02; float v=vn(uv*.33)*.24+.12; line=.5*(1.-smoothstep(v-a,v+a,r))*(1.-smoothstep(.35,.8,a)); tint=.95+.1*vn(uv*3.);
  } else if(uPattern>6.5){ // wax, on sugar paper, by somebody in a hurry
    float a=.5+.45*sin(floor(uv.x*.35)*7.); vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*uv; float w=vn(vec2(q.x*9.,q.y*.9)); float z=q.x/.16+vn(vec2(q.y*1.3,floor(q.x/.16)))*.9; float s=abs(fract(z)-.5)*2.; tint=.84+.3*w; wc=mix(vec3(1.),vec3(1.32,1.28,1.2),smoothstep(.55,.95,s)*smoothstep(.25,.6,vn(uv*21.))*.75*fadeD); line=.12*step(.8,vn(uv*34.));
  }
  float alb=max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.04);
  vec3 base=(outgoingLight-totalEmissiveRadiance);
  float I=dot(base,vec3(.3,.59,.11))/alb;
  float band=.5*I+.5*(smoothstep(.06,.14,I)*.16+smoothstep(.26,.36,I)*.26+smoothstep(.6,.75,I)*.34+smoothstep(1.1,1.5,I)*.5);
  vec3 c=base*(band/max(I,.001))*tint*wc;
  c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.12,1.02,.86),uFade);
  float h=hatch(uv,I*tint+BODY*.17,dist)*(1.-BODY*.5);
  c=mix(c,uInk,h*.78*(1.-smoothstep(40.,90.,dist)));
  c=mix(c,uInk,line*.8*fadeD);
  c+=totalEmissiveRadiance*mix(1.,.45,uFade)+uFlash;
  // GONE
  float low=smoothstep(2.,-7.,vWP.y); // the ink mist lies thick below the streets
  float fg=1.-exp(-pow(dist*uFogD,1.35)-low*2.6);
  vec3 fc=mix(uFog,uInk*1.6,low);
  outgoingLight=mix(c,fc,clamp(fg,0.,1.));
}
`;

/** Running down into the floor; or screwed up. */
const GONE_VERT = `uniform vec4 uGone,uAt,uTurn;
float gh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float gn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 gone(vec3 w){ vec3 r=w-uAt.xyz; float p=uGone.y, H=uGone.w;
  if(uGone.x>6.5){ vec3 X=vec3(uTurn.x,0.,uTurn.y), N=vec3(-uTurn.y,0.,uTurn.x); float u=dot(r,X), d=dot(r,N), y=r.y;
    if(uGone.x<7.5){ // flat, and then in half, and in half, and in half
      d*=mix(1.,.02,min(1.,p)); float f=uGone.z, a=3.1*clamp(f,0.,1.); if(u>0.){ d+=u*sin(a); u*=cos(a); } a=3.1*clamp(f-1.,0.,1.); if(y>H*.5){ float q=y-H*.5; y=H*.5+q*cos(a); d+=q*sin(a); } a=3.1*clamp(f-2.,0.,1.); float m=-uAt.w*.5; if(u<m){ float q=m-u; u=m-q*cos(a); d+=q*sin(a); }
      float c=cos(uTurn.z), s=sin(uTurn.z); return uAt.xyz+X*u+N*(y*s+d*c)+vec3(0.,y*c-d*s+.02,0.); }
    if(uGone.x<8.5){ if(uTurn.z<.5){ float a=smoothstep(0.,.4,p); y=H*.5+(y-H*.5)*(1.-.993*a); u*=(1.+.7*a)*(1.-smoothstep(.55,1.,p)); d*=1.-.97*a; } // the telly's gone off
      else { float a=smoothstep(0.,.45,p), b=smoothstep(.45,1.,p); u*=1.-.975*a; d*=1.-.975*a; y=y*(1.+a*.5+b*2.)+b*b*16.; } return uAt.xyz+X*u+N*d+vec3(0.,y,0.); }
    if(uGone.x<9.5){ float s=mix(.05,.46,p); vec3 g=floor(r/s); r=mix(r,(g+.5)*s,min(1.,p*5.)); float q=max(0.,p-.45-gh(g)*.3); r.y=max(.03,r.y-q*q*26.); return uAt.xyz+r; }
    r.y=r.y*mix(1.,.01,min(1.,p))+.13*min(1.,p); return uAt.xyz+r; }
  if(uGone.x<2.5){ float up=clamp(r.y/H,0.,1.), a=gn(vec3(r.xz*7.,uGone.z)), k=pow(1.-p,1.25); // like a candle
    float y=max(0.,r.y)*mix(1.,k,smoothstep(0.,.25,p+.1)) - a*H*.42*p*(1.-p)*2.*up; r.xz*=(1.-.45*p*up)*(1.+1.1*p*p*(1.-up*.6)); r.xz+=(vec2(gn(vec3(r.y*5.,a*4.,uGone.z)),gn(vec3(a*4.,r.y*5.,uGone.z+7.)))-.5)*.16*p; r.xz*=1.-.72*smoothstep(.62,1.,p); r.y=max(y,.012+.03*a*(1.-p)); return uAt.xyz+r; }
  float k=min(1.,p); vec3 d=normalize(r+vec3(1e-4)); float c=gn(d*3.1+uGone.z)*.6+gn(d*7.3+uGone.z)*.4, R=.3*(.62+.62*c)*(1.-.12*max(0.,p-1.)); float kk=clamp(k*1.25-.25*gn(d*4.+9.),0.,1.); r=mix(r,d*R,kk); r+=d*sin(k*9.4)*.05*(1.-k);
  float s=sin(uTurn.z), o=cos(uTurn.z); vec2 g=uTurn.xy; float f=dot(r.xz,g); vec2 side=r.xz-g*f; float f2=f*o+r.y*s, y2=r.y*o-f*s; r.xz=side+g*f2; r.y=y2; return uAt.xyz+r; }
`;
const GONE_FRAG = `if(uGone.x>.5){ float p=uGone.y, H=uGone.w; vec3 r=vWP-uAt.xyz; float up=clamp(r.y/H,0.,1.); float gr=vn(vHP.xy*34.+vHP.z*19.+uGone.z), big=vn(vHP.xy*6.+vHP.z*4.+uGone.z); vec3 pap=vec3(.80,.74,.62);
    if(uGone.x<1.5){ float x=clamp(dot(r.xz,uTurn.xy)/uAt.w*.5+.5,0.,.999), b=clamp(1.-up+(x-.5)*.07,0.,.999)*5., i=floor(b), s=(i+(mod(i,2.)<.5?x:1.-x))/5.; float e=p-s+(gr-.5)*.05; // a line at a time
      if(e>0. && !(gr>.8 && e<.16)) discard; if(e>0.) c=mix(c,pap*.8,.8); else c=mix(c,pap,smoothstep(-.09,0.,e)*.75); }
    else if(uGone.x<2.5){ float w=smoothstep(0.,.3,p*1.3-up*.35+(big-.5)*.3); c=mix(c,uFlood,w); float sh=pow(max(dot(normalize(vNormal),normalize(vec3(.3,.8,.5))),0.),22.); c+=vec3(.5,.52,.62)*sh*w*.7*(1.-p); if(p>.985) discard; }
    else if(uGone.x<3.5){ float k=min(1.,p); vec3 fn=normalize(cross(dFdx(vWP),dFdy(vWP))); float l=.42+.62*max(dot(fn,normalize(vec3(.35,.85,.3))),0.); float cr=smoothstep(.06,.0,abs(vn(vHP.xy*9.+vHP.z*7.)-.5)); vec3 q=pap*1.12*l; q=mix(q,uInk,cr*.45); c=mix(c,q,smoothstep(.1,.85,k)*.92);
      float t=max(0.,p-1.); float soak=t*1.5-(r.y/.36+.5)+(gr-.5)*.3; if(t>0.) c=mix(c,uFlood,smoothstep(-.12,.05,soak)); if(t>.45 && big*.7+gr*.3<(t-.45)*1.9) discard; }
    else if(uGone.x<4.5){ float e=p*1.55-(big*.55+gr*.12+up*.75); if(e>0.) discard; c=mix(c,vec3(.03,.02,.03),smoothstep(-.34,-.06,e)); c+=vec3(3.2,.95,.12)*smoothstep(-.075,-.012,e)*step(.001,p); }
    else if(uGone.x>5.5){ float x=clamp(dot(r.xz,uTurn.xy)/uAt.w*.5+.5,0.,.999), was=l2(c), gn2=big*.6+gr*.4;
      if(uGone.x<6.5){ float l=dot(vHP,uTurn.xyz); if(l<uAt.x || l>uAt.y) discard; if(!gl_FrontFacing) c=uInk*1.3; c=mix(c,uFlood*(.6+.5*was),uTurn.w); if(p>0. && gn2<p*1.05) discard; }
      else if(uGone.x<7.5){ c=mix(c,uFlood*(.55+.7*was),uTurn.w); if(p>1. && gn2<(p-1.)*1.05) discard; }
      else if(uGone.x<8.5) c=mix(c,vec3(1.7,1.95,2.3),smoothstep(0.,.35,p));
      else if(uGone.x<9.5){ float s=mix(.05,.46,p); vec3 g=floor(r/s); c=mix(c,floor(c*5.+.6)/5.*1.2,min(1.,p*6.)); if(p>.5 && h21(g.xy+g.z*7.)<(p-.5)*2.) discard; }
      else if(uGone.x<10.5){ float b=clamp(1.-up,0.,.999)*3., i=floor(b), e=p*1.25-(i+(mod(i,2.)<.5?x:1.-x))/3.+(gr-.5)*.2; c=mix(c,vec3(.84,.87,.82)*(.55+.6*was),smoothstep(-.45,-.05,e)); if(e>0. && gr<.45+e*3.) discard; } // one arm's reach at a time
      else if(uGone.x<11.5){ float l=abs(fract(r.y/H*5.)-.5)*2.; c=mix(c,uFlood,smoothstep(0.,.45,p)); if(p>0. && l<smoothstep(0.,.5,p)*.9) discard; if(p>.6 && x>1.-(p-.6)*2.5) discard; }
      else if(uGone.x<12.5){ float a=atan(r.z,r.x)/6.2832+.5, t=(1.-up)*11.-a, e=p*1.2-(floor(t)+a+1.)/12.; c=mix(c,uFlood,smoothstep(-.2,-.02,e)); if(e>0.) discard; if(abs(fract(t)-.5)*2.>1.-smoothstep(-.4,0.,e)*.75) discard; }
      else if(uGone.x<13.5){ float k=min(1.,p); bool ol=uTurn.w>.5; c=mix(c,ol?uFlood:mix(uInk,uFlood,smoothstep(.03,.34,was)),smoothstep(.05,.8,k)); if(ol && k>.5 && abs(fract((r.x*.8+r.z*.6)*7.+vn(r.xz*5.)*.5)-.5)*2.<(k-.5)*.9) discard; if(dot(r.xz,uTurn.xy)>uTurn.z) discard; if(p>1. && gn2<(p-1.)*1.05) discard; }
      else { float e=p*1.6-(big*.5+gr*.2+up*.75); if(e>0.) discard; c=mix(c,uFlood*(.8+.5*was),smoothstep(-.6,-.04,e)); } }
    else { float d=(vHP.x+vHP.y*.8+vHP.z*.6)/.045+vn(vHP.xy*5.)*1.4, s=abs(fract(d)-.5)*2., th=smoothstep(.12,1.,p+(big-.5)*.3); c=mix(c,pap*(.55+.5*l2(c)),smoothstep(0.,.3,p)); c=mix(c,uInk*2.,smoothstep(.2,.6,p)*.8); if(p>.12 && s<th) discard; if(p>.7 && gr<(p-.7)*3.4) discard; }
  }`;

export type InkMat = THREE.MeshStandardMaterial & { u: { uPattern: { value: number }; uFade: { value: number }; uFlash: { value: THREE.Color }; /** Which way the loose parts of it are hanging, and how far out they've been flung. */ uHang: { value: THREE.Vector4 }; /** Knee, ankle, knee, ankle: so they go under it and not through it. */ uLegs: { value: THREE.Vector3[] }; /** On its way off the page: how (see leaving.ts), how far along, a number of its own, and how tall it was. */ uGone: { value: THREE.Vector4 }; /** Where, and half how wide. */ uAt: { value: THREE.Vector4 }; /** What colour it runs. */ uFlood: { value: THREE.Color }; /** Which way's across; and how far it's rolled. */ uTurn: { value: THREE.Vector4 } } };

export function inkify(m: THREE.MeshStandardMaterial, pattern: Pattern = 'none', world = false): InkMat {
  const mat = m as InkMat;
  mat.u = { uPattern: { value: PATTERN[pattern] }, uFade: { value: 0 }, uFlash: { value: new THREE.Color(0, 0, 0) }, uHang: { value: new THREE.Vector4() }, uLegs: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uGone: { value: new THREE.Vector4() }, uFlood: { value: INK.ink.clone() }, uAt: { value: new THREE.Vector4() }, uTurn: { value: new THREE.Vector4() } };
  mat.fog = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, inkUniforms, mat.u);
    s.vertexShader = VERT_HEAD + (world ? '' : GONE_VERT) + (world ? '' : 'attribute float cloth; uniform vec4 uHang; uniform vec3 uLegs[4]; uniform float uTime;\nvec2 legAt(vec3 k, vec3 a, float y){ return y>k.y ? k.xz*clamp(y/min(k.y,-.05),0.,1.) : mix(k.xz,a.xz,clamp((k.y-y)/max(k.y-a.y,.05),0.,1.)); }\n') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${world ? '' : `if(cloth>0.){ float q=length(uHang.xz)+uHang.w*.4; vec2 o=normalize(position.xz+vec2(1e-4)); transformed+=uHang.xyz*cloth; transformed.xz+=o*cloth*(uHang.w+(.03+q*.16)*sin(atan(o.x,o.y)*5.+position.y*7.+uTime*(3.+q*5.)));
        for(int l=0;l<2;l++){ vec2 g=legAt(uLegs[l*2],uLegs[l*2+1],transformed.y); float r=length(g),t=length(transformed.xz); if(r>.02) transformed.xz+=o*smoothstep(.05,.8,dot(normalize(transformed.xz+1e-4),g/r))*max(0.,r+.085+.12*length(position.xz)-t); } }`}`).replace('#include <project_vertex>', `#include <project_vertex>
      vWP=(modelMatrix*vec4(transformed,1.)).xyz; ${world ? 'vHP=vWP; vHN=mat3(modelMatrix)*normal;' : `vHP=position; vHN=normal;
      if((uGone.x>1.5 && uGone.x<3.5) || (uGone.x>6.5 && uGone.x<9.5) || (uGone.x>12.5 && uGone.x<13.5)){ vWP=gone(vWP); mvPosition=viewMatrix*vec4(vWP,1.); gl_Position=projectionMatrix*mvPosition; }`}`);
    s.fragmentShader = FRAG_HEAD.replace('__BODY__', world ? '0.' : '1.') + (world ? '' : 'uniform vec4 uGone,uAt,uTurn; uniform vec3 uFlood; float l2(vec3 c){ return dot(c,vec3(.3,.59,.11)); }\n') + s.fragmentShader.replace('#include <opaque_fragment>', (world ? FRAG_MAIN : FRAG_MAIN.replace('// GONE', GONE_FRAG)) + '\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'ink' + (world ? 'W' : 'O');
  return mat;
}

export function inkMat(o: InkOpts): InkMat {
  return inkify(new THREE.MeshStandardMaterial({
    color: o.color, roughness: 0.85, metalness: 0, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.glow ?? 1, side: o.side ?? THREE.FrontSide,
  }), o.pattern, o.world);
}
