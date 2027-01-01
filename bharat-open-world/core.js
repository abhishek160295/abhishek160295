// Engine: toon material, geometry builder, sky, clouds, water, reflections, post.
import * as THREE from './lib/three.module.min.js';
export { THREE };
const V3 = THREE.Vector3, C = THREE.Color;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); }
export function fbm(x, y, o = 4) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 31; a *= .5; } return s; }

// ---------- shared uniforms ----------
function tex(w, h, f, rep = true) { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = f(x, y); const i = (y * w + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] ?? 255; } const t = new THREE.DataTexture(d, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
// tileable painterly noise: R broad blotches, G stretched brush strokes, B fine grain
const tn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), m = (a) => ((a % p) + p) % p; let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => h2(m(a) + s * 97, m(b) + s * 31); return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
const noiseTex = tex(256, 256, (x, y) => {
  const a = tn(x / 32, y / 32, 8, 1) * .55 + tn(x / 16, y / 16, 16, 2) * .3 + tn(x / 8, y / 8, 32, 3) * .15;
  const b = tn(x / 32 + a, y / 4, 64, 4) * .6 + tn(x / 16, y / 4, 64, 5) * .4, c = tn(x / 2, y / 2, 128, 6) * .5 + tn(x / 4, y / 4, 64, 7) * .5;
  return [a * 255, b * 255, c * 255];
});
const black = tex(1, 1, () => [0, 0, 0, 255]);
const NL = 10;
export const U = {
  uTime: { value: 0 }, uSun: { value: new V3(.5, .7, .3) }, uSunC: { value: new C() }, uZen: { value: new C() }, uHor: { value: new C() },
  uFog: { value: new C() }, uFogS: { value: new C() }, uDen: { value: .0016 }, uNight: { value: 0 }, uWet: { value: 0 }, uWind: { value: 1 },
  uNoise: { value: noiseTex }, uRefl: { value: black }, uReflOn: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uWY: { value: 0 },
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLC: { value: Array.from({ length: NL }, () => new V3()) },
};
const FOG = `
uniform vec3 uFog,uFogS,uSun,uSunC,uZen,uHor;uniform float uDen,uTime,uNight,uWet;
vec3 atmos(vec3 c,vec3 wp){vec3 v=wp-cameraPosition;float d=length(v);v/=d;float f=1.-exp(-pow(d*uDen,1.35));f*=mix(1.,.55,clamp((wp.y-20.)/260.,0.,1.));
 float s=pow(max(dot(v,uSun),0.),5.);return mix(c,mix(uFog,uFogS,s*.8),clamp(f,0.,1.));}`;

// ---------- toon material ----------
export function mat(o = {}) {
  const { kind = 'static', ...p } = o;
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...p });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 ex;${kind === 'skin' ? 'attribute vec2 pu;' : ''}varying vec3 vEx,vWP,vWN;varying vec2 vPU;uniform float uTime,uWind;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vEx=ex;vPU=${kind === 'skin' ? 'pu' : 'uv'};
#ifdef USE_INSTANCING
vec3 ip=instanceMatrix[3].xyz;
#else
vec3 ip=vec3(0.);
#endif
${kind === 'leaf' ? `{float w=sin(uTime*1.3+ip.x*.3+ip.z*.2+position.x*.6)*.10+sin(uTime*3.1+position.z*2.+position.x*3.)*.035;transformed.xz+=w*uWind*clamp(position.y*.25,0.,1.5);}` : ''}
${kind === 'grass' ? `{float w=sin(uTime*1.8+ip.x*.35+ip.z*.25)*.5+sin(uTime*3.3+ip.x*1.3)*.2;transformed.xz+=w*uWind*.28*position.y*position.y*2.;}` : ''}
${kind === 'flag' ? `{transformed+=normal*sin(uTime*5.+position.x*3.+position.z*2.+ip.x)*.12*ex.x*uWind;}` : ''}`)
      .replace('#include <uv_pars_vertex>', `#include <uv_pars_vertex>
#ifndef USE_MAP
#endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
{vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
#endif
vWP=(modelMatrix*q).xyz;vWN=mat3(modelMatrix)*nn;}`);
    let f = s.fragmentShader;
    f = f.replace('#include <common>', `#include <common>
varying vec3 vEx,vWP,vWN;varying vec2 vPU;uniform sampler2D uNoise,uRefl;uniform float uReflOn;uniform vec2 uRes;uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];${FOG}`);
    f = f.replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace(/float dotNL\s*=[^;]+;/, kind === 'leaf' || kind === 'grass'
      ? `float dd=dot(geometryNormal,directLight.direction);float dotNL=smoothstep(-.45,.75,dd)*1.05;`
      : kind === 'char' || kind === 'skin' ? `float dd=dot(geometryNormal,directLight.direction);float dotNL=smoothstep(.0,.14,dd)*.92;`
        : `float dd=dot(geometryNormal,directLight.direction);float dotNL=smoothstep(-.02,.42,dd)*(.72+.28*max(dd,0.));`));
    if (kind === 'leaf' || kind === 'grass') f = f.replace('#include <normal_fragment_begin>', `float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>
${kind === 'static' ? `{vec2 a=vWP.xz*.09+vWP.y*vec2(.021,.083);vec3 n=texture2D(uNoise,a).rgb;vec3 n2=texture2D(uNoise,a*5.3+.37).rgb;
float k=(n.r-.5)*.34+(n.g-.5)*.16+(n2.g-.5)*.15;k*=1.-.75*vEx.z;diffuseColor.rgb*=1.+k;diffuseColor.rgb+=vec3(.022,.0,-.022)*(n.r-.5)*3.*(1.-vEx.z);}` : ''}
${kind === 'ground' ? `{vec3 n=texture2D(uNoise,vWP.xz*.013).rgb,n2=texture2D(uNoise,vWP.xz*.11).rgb,n3=texture2D(uNoise,vWP.zx*.5).rgb;
float g=clamp((diffuseColor.g-diffuseColor.r)*8.,0.,1.);diffuseColor.rgb*=1.+(n.r-.5)*.5+(n2.g-.5)*.34+(n3.b-.5)*.22;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.12,.7),g*smoothstep(.45,.75,n2.r));
float st=smoothstep(.62,.9,1.-vWN.y/length(vWN)*1.0);}` : ''}
if(vEx.y>.5){float id=floor(vEx.y+.02);vec2 q=vPU;float pm=0.;
 if(id<1.5){vec2 g=fract(q*18.+vec2(0.,.5*mod(floor(q.x*18.),2.)))-.5;pm=smoothstep(.2,.14,length(g));}
 else if(id<2.5){pm=smoothstep(.34,.38,abs(fract(q.y*14.)-.5));}
 else if(id<3.5){vec2 g=step(.5,fract(q*12.));pm=(g.x+g.y)*.5;}
 else if(id<4.5){vec2 g=fract(q*9.+vec2(.5*mod(floor(q.y*9.),2.),0.))-.5;float a=atan(g.y,g.x);pm=smoothstep(.03,.0,length(g)-.2-.09*cos(a*5.));}
 else if(id<5.5){pm=step(.5,fract(q.y*10.+abs(fract(q.x*6.)-.5)*1.4));}
 else {pm=step(.5,fract(q.x*16.));}
 float sel=fract(vEx.y+.02);vec3 pc=sel<.25?vec3(.95,.9,.82):sel<.5?vec3(.9,.58,.12):sel<.75?vec3(.09,.08,.16):vec3(.75,.08,.12);
 diffuseColor.rgb=mix(diffuseColor.rgb,pc,pm*.85);}`);
    f = f.replace('#include <opaque_fragment>', `
{vec3 N=normalize(vWN)${kind === 'static' ? '*(gl_FrontFacing?1.:-1.)' : ''};vec3 V=normalize(cameraPosition-vWP);
 ${kind === 'leaf' ? `float bl=pow(max(dot(-V,uSun),0.),3.);outgoingLight+=diffuseColor.rgb*uSunC*bl*.35*vec3(1.1,1.,.4);` : ''}
 ${kind === 'char' || kind === 'skin' ? `float rim=pow(1.-max(dot(N,V),0.),3.5)*smoothstep(-.3,.5,dot(N,uSun)+.15);outgoingLight+=rim*(uSunC*.22+uZen*.18)*(diffuseColor.rgb+.25);` : ''}
 vec3 L=vec3(0.);for(int i=0;i<${NL};i++){vec3 d=uLP[i].xyz-vWP;float r=length(d);float a=max(0.,1.-r/uLP[i].w);L+=uLC[i]*a*a*(.35+.65*max(0.,dot(N,d/max(r,.01))));}
 outgoingLight+=L*diffuseColor.rgb;
 if(vEx.z>.01){vec3 R=reflect(-V,N);float fr=.12+.88*pow(1.-max(dot(N,V),0.),4.);vec3 sk=mix(uHor,uZen,clamp(R.y*1.4,0.,1.));sk=mix(sk*.35,sk,smoothstep(-.1,.08,R.y));
  float cl=smoothstep(.5,.62,texture2D(uNoise,R.xz/(abs(R.y)+.35)*.22).r)*step(0.,R.y);sk=mix(sk,uHor*1.25,cl*.6);
  outgoingLight=mix(outgoingLight,sk,fr*vEx.z*.75)+uSunC*pow(max(dot(R,uSun),0.),120.)*vEx.z*2.2;}
 ${kind === 'static' || kind === 'ground' ? `if(uWet>.01&&N.y>.7){float pd=smoothstep(.42,.6,texture2D(uNoise,vWP.xz*.035).r);outgoingLight*=mix(1.,.62,uWet);
  float fr=.3+.7*pow(1.-max(dot(N,V),0.),2.2);vec2 sc=gl_FragCoord.xy/uRes;vec2 dis=(texture2D(uNoise,vWP.xz*.35+uTime*.05).rg-.5)*.035;
  vec3 rf=mix(mix(uHor,uZen,.4)*.7,texture2D(uRefl,vec2(sc.x,sc.y)+dis).rgb,uReflOn);outgoingLight=mix(outgoingLight,rf,clamp(fr*uWet*mix(.6,1.1,pd),0.,.9));}` : ''}
 outgoingLight+=diffuseColor.rgb*max(0.,vEx.x)*(vEx.x>=2.?1.:uNight)*1.9*${kind === 'flag' ? '0.' : '1.'};
 outgoingLight=atmos(outgoingLight,vWP);}
#include <opaque_fragment>`);
    f = f.replace('#include <tonemapping_fragment>', '').replace('#include <fog_fragment>', '');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'toon' + kind;
  if (!p.map) m.defines = { ...(m.defines || {}), USE_UV: '' };
  if (p.map && p.alphaTest) m.alphaToCoverage = true;
  return m;
}
export const M = {
  st: mat({ side: THREE.DoubleSide }), ground: mat({ kind: 'ground' }), ch: mat({ kind: 'char' }), veh: mat({ kind: 'char', side: THREE.DoubleSide }), flag: mat({ kind: 'flag', side: THREE.DoubleSide }),
};
export function outlineMat(w = .012) {
  const m = new THREE.MeshBasicMaterial({ color: 0x3a2636, side: THREE.BackSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifndef USE_SKINNING
vec3 objectNormal=normal;
#endif
float dd=-(modelViewMatrix*vec4(position,1.)).z;transformed+=normalize(objectNormal)*${w}*clamp(dd*.16,.28,1.8);`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.vertexShader = s.vertexShader.replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)/, '#if 1').replace('vec3 objectNormal=normal;', '');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + FOG).replace('#include <opaque_fragment>', 'outgoingLight*=mix(1.,.5,uNight);outgoingLight=atmos(outgoingLight,vWP);\n#include <opaque_fragment>').replace('#include <tonemapping_fragment>', '');
  };
  return m;
}
export const OUT = outlineMat(.0042), OUTV = outlineMat(.0075);

// ---------- geometry builder ----------
const _c = new C(), _v = new V3(), _n = new V3(), _m3 = new THREE.Matrix3();
const cc = new Map();
export const col = h => { if (Array.isArray(h)) return h; let c = cc.get(h); if (!c) { _c.set(h); cc.set(h, c = [_c.r, _c.g, _c.b]); } return c; };
export const shade = (h, k) => { const c = col(h); return [c[0] * k, c[1] * k, c[2] * k]; };
export const mixc = (a, b, t) => { a = col(a); b = col(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
const unit = {};
export class B {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.u = []; this.i = []; this.m = new THREE.Matrix4(); this.st = []; this.ex = [0, 0, 0]; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.st.push(this.m.clone()); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')); this.m.multiply(new THREE.Matrix4().compose(new V3(x, y, z), q, Array.isArray(s) ? new V3(...s) : new V3(s, s, s))); return this; }
  pop() { this.m = this.st.pop(); return this; }
  glow(g) { this.ex = [g, 0, 0]; return this; } gloss(g) { this.ex = [0, 0, g]; return this; } no() { this.ex = [0, 0, 0]; return this; }
  // raw triangles: positions array of [x,y,z], faces, flat normals optional
  geo(g, color, ao = 0) {
    const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, o = this.p.length / 3; _m3.getNormalMatrix(this.m);
    let lo = 1e9, hi = -1e9; if (ao) for (let i = 0; i < P.count; i++) { const y = P.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const fn = typeof color === 'function', c0 = fn ? null : col(color);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); const c = fn ? col(color(_v.x, _v.y, _v.z)) : c0; const k = ao ? 1 - ao * (1 - clamp((_v.y - lo) / (hi - lo + 1e-6))) : 1;
      _v.applyMatrix4(this.m); this.p.push(_v.x, _v.y, _v.z); _n.fromBufferAttribute(N, i).applyMatrix3(_m3).normalize(); this.n.push(_n.x, _n.y, _n.z);
      this.c.push(c[0] * k, c[1] * k, c[2] * k); this.e.push(...this.ex); this.u.push(UV ? UV.getX(i) : 0, UV ? UV.getY(i) : 0);
    }
    if (g.index) { const I = g.index.array; for (let i = 0; i < I.length; i++) this.i.push(I[i] + o); } else for (let i = 0; i < P.count; i++) this.i.push(o + i);
    return this;
  }
  // y is the bottom of the box
  box(x, y, z, w, h, d, c, ry = 0, ao = .18) { const g = unit.box ??= new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); this.push(x, y, z, ry, [w, h, d]); this.geo(g, c, ao); return this.pop(); }
  cyl(x, y, z, r0, r1, h, c, seg = 12, ao = .15, rx = 0, rz = 0) { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 1).translate(0, h / 2, 0); this.push(x, y, z, 0, 1, rx, rz); this.geo(g, c, ao); return this.pop(); }
  sph(x, y, z, r, c, sx = 1, sy = 1, sz = 1, seg = 12) { const k = 's' + seg, g = unit[k] ??= new THREE.SphereGeometry(1, seg, Math.ceil(seg * .7)); this.push(x, y, z, 0, [r * sx, r * sy, r * sz]); this.geo(g, c, .2); return this.pop(); }
  lathe(x, y, z, prof, c, seg = 20, s = 1, ao = .1) { const g = new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(q[0], q[1])), seg); this.push(x, y, z, 0, s); this.geo(g, c, ao); return this.pop(); }
  tor(x, y, z, R, r, c, rx = 0, ry = 0, seg = 20, arc = Math.PI * 2, rz = 0) { const g = new THREE.TorusGeometry(R, r, 6, seg, arc); this.push(x, y, z, ry, 1, rx, rz); this.geo(g, c); return this.pop(); }
  tube(pts, r, c, seg = 6, n = 0) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new V3(...q))), n || pts.length * 4, r, seg); return this.geo(g, c); }
  ext(shape, d, c, bevel = 0) { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: bevel > .06 ? 3 : 1, curveSegments: 8 }); return this.geo(g, c, .12); }
  quad(a, b, c, d, color, uv = [0, 0, 1, 1]) { const o = this.p.length / 3, A = new V3(...a), n = new V3(...c).sub(A).cross(new V3(...d).sub(new V3(...b))), k = col(color); if (n.lengthSq() < 1e-12) n.set(0, 1, 0); n.normalize(); _m3.getNormalMatrix(this.m); n.applyMatrix3(_m3).normalize();[a, b, c, d].forEach((q, j) => { _v.set(...q).applyMatrix4(this.m); this.p.push(_v.x, _v.y, _v.z); this.n.push(n.x, n.y, n.z); this.c.push(...k); this.e.push(...this.ex); this.u.push(j == 1 || j == 2 ? uv[2] : uv[0], j > 1 ? uv[3] : uv[1]); }); this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); return this; }
  // loft closed cross-sections (arrays of [x,y,z]) into a smooth skin
  loft(secs, color, cap = true) {
    const n = secs[0].length, P = [], I = []; secs.forEach(s => s.forEach(q => P.push(...q)));
    for (let a = 0; a < secs.length - 1; a++) for (let b = 0; b < n; b++) { const p = a * n + b, q = a * n + (b + 1) % n; I.push(p, q, p + n, q, q + n, p + n); }
    if (cap) for (const a of [0, secs.length - 1]) { const o = P.length / 3, s = secs[a]; let m = [0, 0, 0]; s.forEach(q => { P.push(...q); m = m.map((v, i) => v + q[i] / n); }); P.push(...m); for (let b = 0; b < n; b++) a ? I.push(o + b, o + (b + 1) % n, o + n) : I.push(o + (b + 1) % n, o + b, o + n); }
    if (cap) { let v = 0; const o = P.slice(0, 3); for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3].map(k => [P[k] - o[0], P[k + 1] - o[1], P[k + 2] - o[2]]); v += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); } if (v < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return this.geo(g, color);
  }
  build() {
    const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
    g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('ex', new F(this.e, 3)); g.setAttribute('uv', new F(this.u, 2));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g;
  }
  mesh(m = M.st, cast = true) { const k = new THREE.Mesh(this.build(), m); k.castShadow = cast; k.receiveShadow = true; return k; }
}

// ---------- time of day ----------
const KEYS = [
  // hour sunColour int  skyAmb  gndAmb   ai  zenith  horizon  fog     fogSun  cloudLit cloudShade night
  [0, '#8fa8ff', .55, '#3c4f9c', '#1f2448', 1.25, '#0b1338', '#27346f', '#26336c', '#2c3a78', '#6678b8', '#232e62', 1],
  [4.8, '#8fa8ff', .5, '#4a58a4', '#2a2a52', 1.3, '#141d4c', '#54508c', '#4b4a86', '#6b5a94', '#7f80bc', '#343a74', .95],
  [5.8, '#ffb08a', 1.5, '#8a86c4', '#6e5468', 1.5, '#4a68b4', '#ffc0a4', '#dfaeb8', '#ffc89a', '#ffd8c4', '#9a88b8', .4],
  [7, '#ffd9a0', 2.9, '#93a9e2', '#8c6f64', 1.5, '#3f83d6', '#ffe3c0', '#cfd3e6', '#ffe2b0', '#fff2de', '#a8b0d8', 0],
  [10, '#fff1d2', 3.5, '#9dbcf2', '#8d8068', 1.5, '#1f78e6', '#a8dcff', '#a9d4f5', '#d8ecf8', '#ffffff', '#a9c0e6', 0],
  [14, '#fff3d8', 3.5, '#9dbcf2', '#8d8068', 1.5, '#1f76e4', '#a8dcff', '#a9d4f5', '#d8ecf6', '#ffffff', '#a6bee6', 0],
  [16.3, '#ffe0a4', 3.3, '#9fb0e6', '#94765e', 1.45, '#3a7cd2', '#ffe9c4', '#d3d2dc', '#ffe3ae', '#fff3da', '#abaed6', 0],
  [17.6, '#ffb162', 3.1, '#a294cf', '#96645a', 1.4, '#4a6cbe', '#ffc68a', '#ecb9a0', '#ffc987', '#ffdcae', '#a98bb6', .12],
  [18.4, '#ff8a5c', 1.7, '#8474bc', '#704a66', 1.45, '#40458f', '#ff9c7c', '#bf7f9c', '#ff9d74', '#ffae94', '#765c9c', .65],
  [19.2, '#8d90e8', .7, '#5660ac', '#3a2f58', 1.45, '#1a2258', '#7a5896', '#534d8c', '#87609a', '#8c7cba', '#3a3c7a', .95],
  [20.5, '#8fa8ff', .55, '#3f529f', '#232850', 1.3, '#0c153d', '#2c3a78', '#2a3772', '#31407e', '#6b7cbc', '#26326a', 1],
  [24, '#8fa8ff', .55, '#3c4f9c', '#1f2448', 1.25, '#0b1338', '#27346f', '#26336c', '#2c3a78', '#6678b8', '#232e62', 1]];
export const env = { hour: 9, az: null, el: null, rain: 0, haze: 1, overcast: 0, focus: new V3(), cloudLit: new C(), cloudSh: new C(), sunVis: 1, exposure: 1, shadowR: 55 };

export class Engine {
  constructor(canvas, opt = {}) {
    this.opt = { shadow: 2048, ratio: 1, msaa: 4, reflScale: .5, ...opt };
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.capture });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, 16 / 9, .15, 9000);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(this.opt.shadow, this.opt.shadow); this.sun.shadow.bias = -.0003; this.sun.shadow.normalBias = .025;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.lamps = []; this.reflect = null; this.water = null; this.mir = new THREE.PerspectiveCamera();
    this.sky(); this.makePost(); this.glows();
  }
  sky() {
    const s = this.skyM = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uSunV: { value: 1 }, uOver: { value: 0 }, uMoon: { value: new V3(-.35, .5, -.75).normalize() } },
      vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
      fragmentShader: `varying vec3 d;uniform vec3 uZen,uHor,uSun,uSunC,uFog,uFogS,uMoon;uniform float uNight,uTime,uSunV,uOver;uniform sampler2D uNoise;
float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,45.16)))*43758.55);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uHor,uZen,1.-pow(1.-y,2.6));c=mix(c,uFog,exp(-y*16.)*.6);c*=1.12;
float s=max(dot(v,uSun),0.);c=mix(c,uFogS,pow(s,7.)*.5*(1.-y));c+=uSunC*(smoothstep(.9992,.9996,s)*3.+pow(s,350.)*.55+pow(s,40.)*.08)*uSunV;
c=mix(c,mix(uFog,uZen,.25)*.8,uOver);
if(uNight>.3){vec3 q=floor(v*190.);float r=h(q);float st=step(.9965,r)*smoothstep(.55,.0,length(fract(v*190.)-.5));c+=st*(uNight-.3)*1.6*(.6+.4*sin(uTime*3.+r*900.))*smoothstep(.02,.25,v.y)*(1.-uOver);
float mw=exp(-pow(dot(v,normalize(vec3(.6,.35,.5)))*3.2,2.));c+=mw*vec3(.16,.13,.3)*texture2D(uNoise,v.xy*1.1).r*(uNight-.3)*(1.-uOver)*smoothstep(0.,.3,v.y);
float m=dot(v,uMoon);c+=(smoothstep(.99935,.99955,m)*vec3(2.,1.95,1.7)+pow(max(m,0.),300.)*.25)*(uNight-.3)*1.3*(1.-uOver);}
gl_FragColor=vec4(c,1.);}` });
    const k = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), s); k.frustumCulled = false; k.renderOrder = -10; this.scene.add(k);
    // clouds: sphere-splatted cumulus with stored normals, lit by the live sun
    const R = rng(7), g = this.clouds = new THREE.Group(); this.cloudU = { lit: { value: env.cloudLit }, sh: { value: env.cloudSh }, op: { value: 1 } };
    const W = 512, H = 288, texs = [];
    for (let k = 0; k < 6; k++) {
      const wide = k > 3, d = new Uint8Array(W * H * 4), zb = new Float32Array(W * H).fill(-1e9), S = [];
      const add = (x, y, r, dep) => { S.push([x, y, (R() - .5) * 50, r]); if (dep) for (let j = 0; j < 4; j++) { const a = R() * Math.PI * 1.15 - .2, rr = r * (.42 + R() * .25); add(x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .8, rr, dep - 1); } };
      const nb = wide ? 9 : 6; for (let j = 0; j < nb; j++) { const t = (j + .5) / nb, e = Math.sin(t * Math.PI); add(W * (.16 + .68 * t), 62 + R() * 8, (wide ? 20 : 30) + e * (wide ? 18 : 34) * (.7 + R() * .6), 2); if (!wide && e > .7) add(W * (.3 + .4 * R()), 105 + R() * 45, 34 + R() * 20, 2); }
      for (const [cx, cy, cz, r] of S) for (let y = Math.max(0, cy - r * 1.3 | 0); y < Math.min(H, cy + r * 1.3); y++) for (let x = Math.max(0, cx - r * 1.3 | 0); x < Math.min(W, cx + r * 1.3); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r, w = 1 + (fbm(x * .035 + cx, y * .035 + cy, 5) - .47) * .8, q = (dx * dx + dy * dy) / (w * w); if (q > 1) continue;
        const z = Math.sqrt(1 - q), zz = cz + z * r, i = y * W + x, al = clamp((1 - q) * r * .13); const o = i * 4; d[o + 3] = Math.max(d[o + 3], al * 255 * sstep(40, 78, y + (fbm(x * .02, 3.3, 3) - .5) * 26));
        if (zz > zb[i] && al > .35) { zb[i] = zz; d[o] = (dx / w * .5 + .5) * 255; d[o + 1] = (dy / w * .5 + .5) * 255; d[o + 2] = clamp(y / 210 + z * .15) * 255; }
      }
      const t = new THREE.DataTexture(d, W, H); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; texs.push(t);
    }
    const ms = texs.map(t => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, t: { value: t }, ...this.cloudU },
      vertexShader: `varying vec2 u;varying vec3 d;varying vec3 rt;void main(){u=uv;vec3 w=mat3(modelMatrix)*position+modelMatrix[3].xyz;d=w;rt=normalize(modelMatrix[0].xyz);vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(w,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`,
      fragmentShader: `varying vec2 u;varying vec3 d,rt;uniform sampler2D t;uniform vec3 lit,sh,uSun,uSunC,uFog,uHor;uniform float op,uNight;void main(){vec4 c=texture2D(t,u);if(c.a<.01)discard;vec3 v=normalize(d);vec2 n=c.rg*2.-1.;
float fc=dot(v,uSun);vec3 N=normalize(rt*n.x+vec3(0,1,0)*n.y-v*.45*sign(-fc+.25));float l=dot(N,uSun);float k=smoothstep(-.15,.55,l)*.75+c.b*.35;k=mix(k,smoothstep(.15,.9,k),.5);
vec3 o=mix(sh*1.12,lit*1.5,clamp(k,0.,1.));o+=uSunC*pow(max(fc,0.),8.)*(1.-c.a*.6)*.22;o=mix(o,uFog,exp(-max(v.y,0.)*16.)*.5);gl_FragColor=vec4(o,c.a*op);}` }));
    const pg = new THREE.PlaneGeometry(1, W ? H / W : 1);
    for (let i = 0; i < 34; i++) { const low = i < 20, a = (low ? i / 20 : (i - 20) / 14) * Math.PI * 2 + R() * .25, e = low ? .07 + R() * .08 : .32 + R() * .42, s = low ? 420 + R() * 420 : 260 + R() * 300, m = new THREE.Mesh(pg, ms[low ? i % 4 : 4 + i % 2]); const r = 1000; m.position.set(Math.cos(a) * r * Math.cos(e), Math.sin(e) * r + s * .12, Math.sin(a) * r * Math.cos(e)); m.scale.set(s * (R() < .5 ? -1 : 1), s, 1); m.lookAt(0, m.position.y * .5, 0); m.userData.a = a; m.frustumCulled = false; m.renderOrder = low ? -8 : -9; g.add(m); }
    this.scene.add(g);
  }
  glows() { // soft additive halo sprites for lamps, diyas, headlights
    const N = 5000, g = this.glowG = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.gp = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.gc = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); g.setAttribute('a', this.gp); g.setAttribute('b', this.gc); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute vec4 a;attribute vec3 b;varying vec2 u;varying vec3 c;uniform float uDen;void main(){u=position.xy;c=b;vec4 p=viewMatrix*vec4(a.xyz,1.);c*=exp(-length(p.xyz)*uDen*.5);p.xy+=position.xy*a.w;p.z+=.25;gl_Position=projectionMatrix*p;}`, fragmentShader: `varying vec2 u;varying vec3 c;void main(){float r=length(u);if(r>1.)discard;float k=1.-r;gl_FragColor=vec4(c*(k*k*k*.55+smoothstep(.18,.05,r)*1.6),1.);}` }));
    m.frustumCulled = false; m.renderOrder = 20; this.scene.add(m); this.dyn = []; // dyn: [x,y,z,size,r,g,b] pushed every frame
  }
  lamp(x, y, z, size, c, r = 14, always = false) { this.lamps.push({ x, y, z, size, c: col(c), r, always }); }
  flushGlows() {
    const n = U.uNight.value, f = this.cam.position; let k = 0; const P = this.gp.array, Q = this.gc.array;
    const put = (x, y, z, s, r, g, b) => { if (k >= 5000) return; P.set([x, y, z, s], k * 4); Q.set([r, g, b], k * 3); k++; };
    for (const d of this.dyn) put(...d);
    const near = []; for (const l of this.lamps) { const d = Math.hypot(l.x - f.x, l.z - f.z), b = l.always ? Math.max(.35, n) : n; if (d > 420 || b < .05) continue; put(l.x, l.y, l.z, l.size, l.c[0] * b, l.c[1] * b, l.c[2] * b); if (l.r) near.push([Math.hypot(l.x - env.focus.x, l.z - env.focus.z), l, b]); }
    near.sort((a, b) => a[0] - b[0]); const extra = this.extraLamps || [];
    for (let i = 0; i < NL; i++) { const e = extra[i], q = near[i - extra.length]; if (e) { U.uLP.value[i].set(e[0], e[1], e[2], e[3]); U.uLC.value[i].set(e[4], e[5], e[6]); } else if (q) { const l = q[1], b = q[2] * 1.5; U.uLP.value[i].set(l.x, l.y, l.z, l.r); U.uLC.value[i].set(l.c[0] * b, l.c[1] * b, l.c[2] * b); } else { U.uLP.value[i].set(0, -999, 0, 1); U.uLC.value[i].set(0, 0, 0); } }
    this.gp.needsUpdate = this.gc.needsUpdate = true; this.glowG.instanceCount = k; this.dyn.length = 0;
  }
  setEnv() {
    let h = ((env.hour % 24) + 24) % 24, i = 0; while (KEYS[i + 1][0] <= h && i < KEYS.length - 2) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((h - a[0]) / (b[0] - a[0])); const mc = (j, o) => o.set(a[j]).lerp(_c.set(b[j]), t);
    const over = env.overcast; mc(1, this.sun.color); this.sun.intensity = lerp(a[2], b[2], t) * (1 - .8 * over); mc(3, this.hemi.color); mc(4, this.hemi.groundColor); this.hemi.intensity = lerp(a[5], b[5], t) * 1.32 * (1 + .15 * over);
    mc(6, U.uZen.value); mc(7, U.uHor.value); mc(8, U.uFog.value); mc(9, U.uFogS.value); mc(10, env.cloudLit); mc(11, env.cloudSh); U.uNight.value = clamp(lerp(a[12], b[12], t) + over * .25);
    const day = h > 5.4 && h < 18.75, an = clamp((h - 5.6) / 13) * Math.PI, el = env.el ?? (day ? Math.max(.07, Math.sin(an) * .95) : .8), az = env.az ?? (day ? lerp(.5, Math.PI - .5, clamp((h - 5.6) / 13)) : 2.2);
    U.uSun.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize(); U.uSunC.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * .33);
    if (over) { const g = new C('#8794b4').multiplyScalar(lerp(1, .16, lerp(a[12], b[12], t))); U.uFog.value.lerp(g, over * .8); U.uHor.value.lerp(g, over * .7); U.uZen.value.lerp(g, over * .6); env.cloudLit.lerp(g, over * .7); env.cloudSh.lerp(g, over * .6); }
    this.skyM.uniforms.uSunV.value = day ? 1 - over : 0; this.skyM.uniforms.uOver.value = over * .5; U.uDen.value = .00115 * env.haze * (1 + over * 1.6); U.uWet.value = env.rain;
    const f = env.focus, R = env.shadowR, tx = 2 * R / this.opt.shadow; const s = this.sun.shadow.camera; s.left = s.bottom = -R; s.right = s.top = R; s.near = 1; s.far = 700; s.updateProjectionMatrix();
    const q = (v, k) => Math.round(v / k) * k; this.sun.target.position.set(q(f.x, tx * 8), q(f.y, tx * 8), q(f.z, tx * 8)); this.sun.position.copy(this.sun.target.position).addScaledVector(U.uSun.value, 300); this.sun.target.updateMatrixWorld();
    const ct = U.uTime.value * .0012; this.clouds.rotation.y = ct;
  }
  size(w, h, ratio = this.opt.ratio) {
    this.w = w; this.h = h; this.r.setPixelRatio(1); const W = this.W = Math.round(w * ratio), H = this.H = Math.round(h * ratio); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    for (const t of this.rts || []) t.dispose(); const T = (a, b, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: THREE.HalfFloatType, ...o }); return t; };
    this.main = T(W, H, { samples: this.opt.msaa }); this.rf = T(W * this.opt.reflScale, H * this.opt.reflScale); this.bl = []; for (let i = 0, a = W / 2, b = H / 2; i < 5; i++, a /= 2, b /= 2) this.bl.push(T(a, b, { depthBuffer: false }), T(a, b, { depthBuffer: false }));
    this.rts = [this.main, this.rf, ...this.bl]; U.uRes.value.set(W, H);
  }
  makePost() {
    this.qs = new THREE.Scene(); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qm.frustumCulled = false; this.qs.add(this.qm);
    const S = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + f });
    this.pD = S(`uniform sampler2D t;uniform vec2 p;uniform float th;void main(){vec3 c=texture2D(t,u+p*vec2(-.5,-.5)).rgb+texture2D(t,u+p*vec2(.5,-.5)).rgb+texture2D(t,u+p*vec2(-.5,.5)).rgb+texture2D(t,u+p*vec2(.5,.5)).rgb;c*=.25;if(th>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+1.2,l);}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, p: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.pB = S(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, p: { value: new THREE.Vector2() } });
    this.pF = S(`uniform sampler2D t,b0,b1,b2,b3,b4,uNoise;uniform float ex,bl,vg,sat,fade,uNight,paint;uniform vec2 px,sun;uniform float shaft;uniform vec3 sc;uniform vec3 flash;
vec3 kuw(vec2 q){vec3 best=vec3(0.);float mv=1e9;for(int k=0;k<4;k++){vec2 d=vec2(k<2?-1.:1.,(k==0||k==2)?-1.:1.);vec3 m=vec3(0.),s=vec3(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec3 c=min(texture2D(t,q+d*vec2(float(i),float(j))*px*paint).rgb,vec3(6.));m+=c;s+=c*c;}m/=9.;s=abs(s/9.-m*m);float v=(s.r+s.g+s.b)/(.02+dot(m,vec3(.33)));if(v<mv){mv=v;best=m;}}return best;}
vec3 tone(vec3 x){x*=ex;vec3 a=x*(2.38*x+.05);return clamp(a/(x*(2.3*x+.62)+.13),0.,1.);}
void main(){vec3 c=texture2D(t,u).rgb;if(paint>0.)c=mix(c,kuw(u),.72);vec3 b=texture2D(b0,u).rgb*.3+texture2D(b1,u).rgb*.28+texture2D(b2,u).rgb*.24+texture2D(b3,u).rgb*.2+texture2D(b4,u).rgb*.2;c+=b*bl;
if(shaft>0.){vec2 d=(sun-u)/14.;vec3 s=vec3(0.);float w=1.;vec2 q=u+d*texture2D(uNoise,u*px.yx*900.+u*7.).b;for(int i=0;i<14;i++){s+=texture2D(b1,clamp(q,0.,1.)).rgb*w;w*=.93;q+=d;}c+=s/14.*shaft*.55;}
c=tone(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.12);c+=vec3(.012,.004,.03)*(1.-l);vec2 v=u-.5;c*=1.-vg*dot(v,v)*1.1;c=mix(c,flash,fade);
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-4)),vec3(.41667))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.,1.);}`,
      { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, b4: { value: null }, uNoise: U.uNoise, uNight: U.uNight, ex: { value: 1 }, bl: { value: .5 }, vg: { value: .5 }, sat: { value: 1.06 }, fade: { value: 0 }, flash: { value: new C(0, 0, 0) }, px: { value: new THREE.Vector2() }, sun: { value: new THREE.Vector2() }, shaft: { value: 0 }, sc: { value: new C() }, paint: { value: 0 } });
  }
  pass(m, rt) { this.qm.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.qc); }
  mirror(y) {
    const c = this.cam, m = this.mir; m.fov = c.fov; m.aspect = c.aspect; m.near = c.near; m.far = c.far;
    const p = new V3().setFromMatrixPosition(c.matrixWorld), d = new V3(0, 0, -1).transformDirection(c.matrixWorld), up = new V3(0, 1, 0).transformDirection(c.matrixWorld);
    p.y = 2 * y - p.y; d.y *= -1; up.y *= -1; m.position.copy(p); m.up.copy(up); m.lookAt(p.clone().add(d)); m.updateMatrixWorld(); m.projectionMatrix.copy(c.projectionMatrix);
    // mirrored view flips x; flip it back in the lookup. Oblique near plane at the water.
    const pl = new THREE.Plane(new V3(0, 1, 0), -(y - (this.wetRoad ? 0 : .03))).applyMatrix4(m.matrixWorldInverse), cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = m.projectionMatrix.elements, q = new THREE.Vector4();
    q.x = (Math.sign(cp.x) + e[8]) / e[0]; q.y = (Math.sign(cp.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14]; cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert(); return m;
  }
  render() {
    const r = this.r, c = this.cam; r.info.reset(); c.updateMatrixWorld(); this.setEnv(); this.flushGlows(); r.shadowMap.needsUpdate = true;
    const ry = this.reflect; U.uReflOn.value = 0; U.uRefl.value = black;
    if (ry !== null && c.position.y > ry) { const m = this.mirror(ry), hid = [this.water, ...(this.noRefl || [])].filter(o => o && o.visible); hid.forEach(o => o.visible = false); r.setRenderTarget(this.rf); r.clear(); r.render(this.scene, m); hid.forEach(o => o.visible = true); U.uRefl.value = this.rf.texture; U.uReflOn.value = 1; }
    r.setRenderTarget(this.main); r.clear(); r.render(this.scene, c);
    let src = this.main, B = this.bl; for (let i = 0; i < 5; i++) { const a = B[i * 2], b = B[i * 2 + 1]; this.pD.uniforms.t.value = src.texture; this.pD.uniforms.p.value.set(1 / src.width, 1 / src.height); this.pD.uniforms.th.value = i ? 0 : lerp(1.05, .55, U.uNight.value); this.pass(this.pD, a); this.pB.uniforms.t.value = a.texture; this.pB.uniforms.p.value.set(1 / a.width, 0); this.pass(this.pB, b); this.pB.uniforms.t.value = b.texture; this.pB.uniforms.p.value.set(0, 1 / a.height); this.pass(this.pB, a); src = a; }
    const u = this.pF.uniforms; u.t.value = this.main.texture; for (let i = 0; i < 5; i++) u['b' + i].value = B[i * 2].texture; u.px.value.set(1 / this.W, 1 / this.H); u.ex.value = env.exposure * lerp(1.06, 1.3, U.uNight.value); u.bl.value = lerp(.32, .8, U.uNight.value);
    const s = U.uSun.value.clone().multiplyScalar(1000).add(c.position).project(c), f = new V3(0, 0, -1).transformDirection(c.matrixWorld).dot(U.uSun.value); u.sun.value.set(s.x * .5 + .5, s.y * .5 + .5); u.shaft.value = f > 0 && env.hour > 5.4 && env.hour < 18.8 ? f * f * sstep(1.6, .9, Math.max(Math.abs(s.x), Math.abs(s.y))) * (1 - env.overcast) : 0;
    this.pass(this.pF, null);
  }
}

// ---------- water ----------
export function makeWater(heightTex, span) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, hT: { value: heightTex }, span: { value: span }, deep: { value: new C('#0f6fa0') }, shal: { value: new C('#3fc0b8') }, murk: { value: 0 }, chop: { value: 1 } },
    vertexShader: `varying vec3 w;varying vec4 q;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=projectionMatrix*viewMatrix*p;gl_Position=q;}`,
    fragmentShader: `varying vec3 w;varying vec4 q;uniform sampler2D uRefl,uNoise,hT;uniform float uReflOn,span,murk,chop;uniform vec3 deep,shal;${FOG}
void main(){vec3 V=cameraPosition-w;float d=length(V);V/=d;float t=uTime;vec2 a=texture2D(uNoise,w.xz*.021+vec2(t*.011,t*.007)).rg,b=texture2D(uNoise,w.zx*.063-vec2(t*.021,t*.013)).rg,c=texture2D(uNoise,w.xz*vec2(.19,.11)+vec2(t*.05,-t*.03)).rg;
vec2 n=((a-.5)*1.1+(b-.5)*.9+(c-.5)*.55)*chop;float far=1./(1.+d*.012);vec3 N=normalize(vec3(n.x*.34*far,1.,n.y*.34*far));
float h=texture2D(hT,w.xz/span+.5).r*40.-20.;float dep=clamp(-h/7.,0.,1.);
vec3 base=mix(shal,deep,smoothstep(0.,.75,dep+(a.x-.5)*.35));base=mix(base,vec3(.34,.42,.32),murk);float day=dot(uSunC,vec3(.33));base*=(mix(uHor,uZen,.5)*.55+uSunC*.42);
float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.2);vec3 R=reflect(-V,N);vec3 sk=mix(uHor,uZen,pow(max(R.y,0.),.55));
vec2 sc=q.xy/q.w*.5+.5;vec3 rf=texture2D(uRefl,clamp(sc+n*vec2(.055,.085)*(.35+far),.002,.998)).rgb;rf=mix(sk,rf,uReflOn);
vec3 o=mix(base,rf,clamp(fr*1.05,0.,.94));
float sp=pow(max(dot(normalize(vec3(R.x,max(R.y,.02),R.z)),uSun),0.),220.);o+=uSunC*smoothstep(.15,.6,sp)*2.2;
float cr=smoothstep(.66,.76,a.g*.5+b.r*.35+c.g*.25)*(1.-murk)*smoothstep(.45,1.,chop);o+=cr*(uSunC*.28+uZen*.08)*far;
float sh=smoothstep(-1.5,-.1,h);float fm=sh*smoothstep(.48,.56,sin(h*3.2+t*1.1+a.x*9.)*.28+b.g*.75)*(1.-murk);o=mix(o,(uSunC*.75+uHor*.4),fm*.75);
gl_FragColor=vec4(max(atmos(o,w),0.),1.);}` });
  const k = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000, 1, 1).rotateX(-Math.PI / 2), m); k.frustumCulled = false; return k;
}
// small still pools use the same shader
export { FOG };
