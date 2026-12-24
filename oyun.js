import * as T from 'three';
const $ = s => document.querySelector(s), kok = document.documentElement;
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
let tohum = 11; const rnd = (a = 1, b) => { tohum = tohum * 16807 % 2147483647; const r = tohum / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const sec = d => d[Math.floor(rnd(d.length))], kar = (a, b, t) => a + (b - a) * t, sinir = (v, a, b) => Math.max(a, Math.min(b, v));

// ============ Yerler ============
const YER = [
  { id: 'egitim', tr: 'Eğitim', en: 'Education', x: -10.3, z: -4, bx: -16, bz: -4, h: 8.4 },
  { id: 'arastirma', tr: 'Araştırma', en: 'Research', x: -7, z: -11, bx: -7, bz: -16, h: 7.6 },
  { id: 'proje', tr: 'Projeler', en: 'Projects', x: 8, z: -11, bx: 8, bz: -16, h: 6.2 },
  { id: 'deneyim', tr: 'Deneyim', en: 'Experience', x: -8.6, z: 11, bx: -14, bz: 11, h: 8 },
  { id: 'iletisim', tr: 'İletişim', en: 'Contact', x: 20.5, z: -3, bx: 18, bz: -7.5, h: 10 }
];
const METIN = {
  tr: { basla: 'Oyna', gorev: n => n < 5 ? 'Meydandaki O, noktalarını kaybetmiş. CV sayfalarını bul, geri gelsinler.' : 'Ö tamamlandı! Gezdiğin için teşekkürler.', ilk: 'Binaların önündeki sayfaları topla.', cay: 'Çaylar bitti! Artık çok daha hızlı koşuyorsun.', sayfa: 'Sayfa', cayad: 'Çay', incele: 'incele', sev: 'Kediyi sev', kedi: 'Kedi artık seninle geziyor.', kapat: 'Devam et' },
  en: { basla: 'Play', gorev: n => n < 5 ? 'The O in the square has lost its dots. Find the CV pages to bring them back.' : 'The Ö is complete! Thanks for walking around.', ilk: '', cay: 'All the tea is gone! You run much faster now.', sayfa: 'Pages', cayad: 'Tea', incele: 'inspect', sev: 'Pet the cat', kedi: 'The cat is coming with you.', kapat: 'Carry on' }
};
const M = () => METIN[kok.lang];

// ============ Çizici: sahne küçük çizilir, piksel piksel büyütülür ============
const tuval = $('#tuval'); let gl;
try { gl = new T.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { $('#basla').hidden = true; $('#cv').showModal(); throw e; }
gl.shadowMap.enabled = true; gl.shadowMap.type = T.BasicShadowMap; gl.setPixelRatio(1);
const sahne = new T.Scene(), kamera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 160);
const BAK = V(1, .86, 1).normalize(), SAG = V(1, 0, -1).normalize(), UST = V(0, 1, 0).cross(BAK); UST.copy(BAK).cross(SAG).normalize();
const hedefRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
const normalRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); normalRT.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
let olcek = 3, W = 4, H = 4;
const son = new T.ShaderMaterial({
  uniforms: { r: { value: hedefRT.texture }, n: { value: normalRT.texture }, d: { value: normalRT.depthTexture }, px: { value: new T.Vector2() }, gece: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D r,n,d;uniform vec2 px;uniform float gece;
  float D(vec2 o){return texture2D(d,u+o*px).r*159.;}
  float bayer(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);return fract((p.x*2.+p.y*3.+a*5.)/16.);}
  void main(){
    vec3 c=texture2D(r,u).rgb;vec4 N=texture2D(n,u);float d0=D(vec2(0.));float de=0.,ne=0.;
    if(N.a>.5){for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);
      vec4 M=texture2D(n,u+o*px);if(M.a<.5)continue;float f=D(o)-d0;de=max(de,step(.55,f));
      vec3 q=N.rgb-M.rgb;ne=max(ne,step(.12,length(q))*step(0.,dot(q,vec3(.6,1.,.4)))*step(f,.55)*step(-.3,f));}}
    c=mix(c,c*vec3(.34,.36,.46),de*.85);c+=c*ne*(1.-de)*.38;
    vec2 v=u-.5;c*=1.-dot(v,v)*.45;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb=floor(gl_FragColor.rgb*26.+bayer(gl_FragCoord.xy)*.9)/26.;
  }`, depthTest: false, depthWrite: false
});
const sonSahne = new T.Scene(), sonKamera = new T.Camera(); { const m = new T.Mesh(new T.PlaneGeometry(2, 2), son); m.frustumCulled = false; sonSahne.add(m); }
function boyut() {
  olcek = innerWidth < 760 ? 2 : Math.max(2, Math.round(innerHeight / 285));
  W = Math.ceil(innerWidth / olcek) + 2; H = Math.ceil(innerHeight / olcek) + 2;
  gl.setSize(W, H, false); hedefRT.setSize(W, H); normalRT.setSize(W, H); son.uniforms.px.value.set(1 / W, 1 / H);
  tuval.style.width = W * olcek + 'px'; tuval.style.height = H * olcek + 'px';
}
addEventListener('resize', boyut);

// ============ Malzemeler ============
const basamak = new T.DataTexture(new Uint8Array([70, 135, 200, 255]), 4, 1, T.RedFormat); basamak.minFilter = basamak.magFilter = T.NearestFilter; basamak.needsUpdate = true;
const zaman = { value: 0 };
// karakterin önünü kapatan her şey, çevresinde noktalanarak saydamlaşır
const oyuncuG = { value: new T.Vector3() }, ayakY = { value: 0 };
const DELIK_V = 'varying vec3 vG;varying float vY;\n', DELIK_VS = '\nvG=(modelViewMatrix*vec4(position,1.)).xyz;vY=(modelMatrix*vec4(position,1.)).y;\n';
const DELIK_F = 'varying vec3 vG;varying float vY;uniform vec3 pG;uniform float pY;\n', DELIK_FS = '\n{float dl=length((vG.xy-pG.xy)*vec2(1.,.85));if(vG.z>pG.z+1.1&&vY>pY+.55&&dl<1.75){vec2 b=mod(floor(gl_FragCoord.xy),2.);if(dl<1.25||b.x==b.y)discard;}}\n';
const delik = s => { s.uniforms.pG = oyuncuG; s.uniforms.pY = ayakY; s.vertexShader = DELIK_V + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + DELIK_VS); s.fragmentShader = DELIK_F + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + DELIK_FS); };
const kati = new T.MeshToonMaterial({ vertexColors: true, gradientMap: basamak });
kati.onBeforeCompile = s => { delik(s); // yüzeylere hafif piksel dokusu
  s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
  s.fragmentShader = 'varying vec3 vL;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 kq=floor(vL*9.+.01);diffuseColor.rgb*=.93+.14*fract(sin(dot(kq,vec3(12.98,78.23,37.71)))*43758.54);');
};
const normalM = new T.MeshNormalMaterial(); normalM.onBeforeCompile = delik;
const pencereM = new T.MeshBasicMaterial({ color: '#4f86a8' }), sariM = new T.MeshToonMaterial({ color: '#ffd23f', emissive: '#a86f00', gradientMap: basamak });
const dokuYap = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; };
const bayrakM = map => new T.ShaderMaterial({ uniforms: { m: { value: map }, pG: oyuncuG, pY: ayakY }, vertexShader: DELIK_V + 'varying vec2 u;void main(){u=uv;' + DELIK_VS + 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: DELIK_F + 'varying vec2 u;uniform sampler2D m;void main(){' + DELIK_FS + 'if(texture2D(m,u).a<.5)discard;gl_FragColor=vec4(.5,.5,1.,0.);}' });

// ============ Parça birleştirici ============
class Yapi {
  constructor() { this.p = []; this.n = []; this.c = []; }
  ekle(g, renk, m) { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m); const c = C(renk); this.p.push(...g.attributes.position.array); this.n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) this.c.push(c.r, c.g, c.b); return this; }
  mat(x, y, z, rx = 0, ry = 0, rz = 0) { return new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)); }
  kutu(x, y, z, w, h, d, renk, ry = 0, rx = 0, rz = 0) { return this.ekle(new T.BoxGeometry(w, h, d), renk, this.mat(x, y + h / 2, z, rx, ry, rz)); } // y: taban
  sil(x, y, z, r1, r2, h, renk, s = 10) { return this.ekle(new T.CylinderGeometry(r1, r2, h, s), renk, this.mat(x, y + h / 2, z)); }
  top(x, y, z, r, renk, d = 1) { return this.ekle(new T.IcosahedronGeometry(r, d), renk, this.mat(x, y, z)); }
  bitir(m = kati, golge = true) { const g = new T.BufferGeometry(); for (const [k, v] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new T.Float32BufferAttribute(v, 3)); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = golge; return o; }
}
const engel = []; // {x,z,r} daire veya {x0,x1,z0,z1} kutu
const kutuEngel = (x, z, w, d) => engel.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }), daire = (x, z, r) => engel.push({ x, z, r });

// ============ Ada ============
const cimR = a => 24 + 1.6 * Math.sin(3 * a + .5) + 1.1 * Math.sin(5 * a + 2) + .6 * Math.sin(9 * a), kumR = a => cimR(a) + 2.7;
const parca = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = sinir(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
const yollar = [...YER.map(y => [0, 0, y.x, y.z]), [0, 0, 9, 11], [20, -3, 27, -3]];
const yolU = (x, z) => Math.min(Math.hypot(x, z) - 4.6, ...yollar.map(y => parca(x, z, ...y) - .95));
const oz = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const gurultu = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return kar(kar(oz(i, j), oz(i + 1, j), u), kar(oz(i, j + 1), oz(i + 1, j + 1), u), v); };
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const zemin = dokuYap(1024, 1024, (c, w) => {
  const im = c.createImageData(w, w), cim = ['#4f8f3f', '#5a9c45', '#67aa4b', '#76b653'].map(hx), kum = ['#dcc084', '#e6cd93', '#eed9a4'].map(hx), yol = ['#b98f5e', '#c69c69', '#d0a875'].map(hx), tas = ['#a9a594', '#b9b5a3', '#c6c2b0'].map(hx), derz = hx('#8d8978');
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const x = i / 16 - 32, z = j / 16 - 32, r = Math.hypot(x, z), a = Math.atan2(z, x), n = gurultu(x * .32, z * .32) * .65 + gurultu(x * 1.5 + 9, z * 1.5) * .35, h = oz(i, j);
    let k = cim[sinir(Math.floor(n * 5.2 - .8 + (h - .5) * .9), 0, 3)];
    const y = yolU(x, z) + (gurultu(x * 1.8, z * 1.8) - .5) * .75;
    if (y < 0) k = yol[Math.floor(sinir(n * 3 + (h - .5), 0, 2.9))]; else if (y < .14) k = cim[0];
    if (r < 5.1) { const s = Math.floor(r / .85), t = Math.floor((a + 3.2) * (s + 1) * 1.1 + s * .5), fr = (r / .85) % 1, ft = ((a + 3.2) * (s + 1) * 1.1 + s * .5) % 1; k = fr < .09 || ft < .05 ? derz : tas[Math.floor(oz(s, t) * 3)]; }
    if (r > cimR(a) - .02) k = kum[Math.floor(sinir(n * 3 + (h - .5) * .8, 0, 2.9))];
    im.data.set([k[0], k[1], k[2], 255], (j * w + i) * 4);
  }
  c.putImageData(im, 0, 0);
});
function ada(rf, y0, y1, yan) {
  const p = [], n = [], u = [], S = 180, uv = (x, z) => u.push((x + 32) / 64, 1 - (z + 32) / 64);
  for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2, b = (i + 1) / S * Math.PI * 2, A = [Math.cos(a) * rf(a), Math.sin(a) * rf(a)], B = [Math.cos(b) * rf(b), Math.sin(b) * rf(b)]; p.push(0, y0, 0, B[0], y0, B[1], A[0], y0, A[1]); n.push(0, 1, 0, 0, 1, 0, 0, 1, 0); uv(0, 0); uv(...B); uv(...A); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const ust = new T.Mesh(g, new T.MeshToonMaterial({ map: zemin, gradientMap: basamak })); ust.receiveShadow = true; sahne.add(ust);
  const Y = new Yapi();
  for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2, b = (i + 1) / S * Math.PI * 2, A = [Math.cos(a) * rf(a), Math.sin(a) * rf(a)], B = [Math.cos(b) * rf(b), Math.sin(b) * rf(b)]; Y.p.push(A[0], y0, A[1], B[0], y0, B[1], A[0], y1, A[1], B[0], y0, B[1], B[0], y1, B[1], A[0], y1, A[1]); const c = C(yan); for (let k = 0; k < 6; k++) { Y.n.push(Math.cos(a), 0, Math.sin(a)); Y.c.push(c.r, c.g, c.b); } }
  sahne.add(Y.bitir());
}
ada(cimR, 0, -.4, '#8a6a42'); ada(kumR, -.28, -1.6, '#c9ab70');
const iskelede = (x, z) => x > 21 && x < 36 && Math.abs(z + 3) < 1.15;
const yukseklik = (x, z) => iskelede(x, z) ? .06 : Math.hypot(x, z) < cimR(Math.atan2(z, x)) ? 0 : -.28;

const suM = new T.ShaderMaterial({
  uniforms: { t: zaman, derin: { value: C('#1f6f92') }, sig: { value: C('#4fb8bd') }, kopuk: { value: C('#eafcf6') } },
  vertexShader: 'varying vec2 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `varying vec2 w;uniform float t;uniform vec3 derin,sig,kopuk;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float g(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=floor(w*12.)/12.;float a=atan(p.y,p.x);float d=length(p)-(26.7+1.6*sin(3.*a+.5)+1.1*sin(5.*a+2.)+.6*sin(9.*a));
    float n=g(p*.55+t*.12)*.6+g(p*1.4-t*.18)*.4;float e=d+(n-.5)*2.2;
    vec3 c=mix(sig,derin,floor(clamp(e/9.,0.,1.)*5.)/5.);
    float dalga=fract(d*.42-t*.16+(n-.5)*.7);c=mix(c,kopuk,step(.9,dalga)*step(d,5.5)*step(.38,n)*(1.-d/7.));
    c=mix(c,kopuk,step(d+(n-.5)*.7,.32));
    float par=g(vec2(p.x*.9+p.y*.9,(p.x-p.y)*3.5)+vec2(t*.25,t*.1));c=mix(c,kopuk,step(.86,par)*.4);
    gl_FragColor=vec4(c,1.);}`
});
{ const s = new T.Mesh(new T.PlaneGeometry(260, 260), suM); s.rotation.x = -Math.PI / 2; s.position.y = -.85; s.userData.gizli = true; sahne.add(s); }

// ============ Yaprak ve çimen: kameraya dönük piksel parçaları ============
const yaprakD = dokuYap(16, 16, c => { c.fillStyle = '#fff'; for (const [x, y, w, h] of [[5, 1, 5, 3], [2, 4, 6, 4], [9, 3, 5, 5], [4, 8, 7, 4], [1, 9, 3, 3], [11, 9, 4, 4], [6, 12, 5, 3]]) c.fillRect(x, y, w, h); });
const cimenD = dokuYap(12, 10, c => { c.fillStyle = '#fff'; for (const [x, y, h] of [[1, 5, 5], [3, 2, 8], [4, 4, 6], [6, 0, 10], [8, 3, 7], [10, 5, 5]]) c.fillRect(x, y, 1, h); });
class Serpme {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  ekle(m, w, h, nrm, renk, alt = false) { const x = SAG.clone().multiplyScalar(w / 2), y = (alt ? V(0, 1.2, 0) : UST.clone()).multiplyScalar(h / 2), c = C(renk); const a = alt ? 0 : -1, b = alt ? 2 : 1; for (const [i, j] of [[-1, a], [1, a], [1, b], [-1, a], [1, b], [-1, b]]) { this.p.push(m.x + x.x * i + y.x * j, m.y + x.y * i + y.y * j, m.z + x.z * i + y.z * j); this.n.push(nrm.x, nrm.y, nrm.z); this.c.push(c.r, c.g, c.b); this.u.push((i + 1) / 2, j === b ? 1 : 0); } }
  bitir(doku, golge, salla) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    const m = new T.MeshToonMaterial({ map: doku, alphaTest: .5, vertexColors: true, gradientMap: basamak });
    m.onBeforeCompile = s => { delik(s); s.uniforms.zt = zaman; s.vertexShader = 'uniform float zt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat sl=sin(zt*1.7+position.x*.6+position.z*.4)*${salla.toFixed(3)}*${golge ? '1.' : 'uv.y'};transformed.x+=sl;transformed.z-=sl;`); };
    const o = new T.Mesh(g, m); o.castShadow = golge; o.receiveShadow = true; o.userData.bayrak = bayrakM(doku); return o;
  }
}
const yapraklar = new Serpme(), cimenler = new Serpme(), doga = new Yapi();
const YESIL = ['#3f8a45', '#4c9a49', '#5bab50'], KOYU = ['#2c6b4c', '#357a52', '#418a58'], PEMBE = ['#e58aa6', '#f0a3b8', '#f7bccb'], TURUNCU = ['#d9792f', '#e5923b', '#efab4c'];
function agac(x, z, s = 1, pal = YESIL) {
  doga.sil(x, -.1, z, .2 * s, .32 * s, 2 * s, '#6b4a33', 7); doga.kutu(x + .28 * s, 1.35 * s, z, .7 * s, .16 * s, .16 * s, '#6b4a33', .4, 0, .6);
  const yumak = [[0, 3.3, 0, 1.25], [.95, 2.7, .2, .9], [-.85, 2.75, .35, .92], [.15, 2.65, .95, .88], [-.1, 2.8, -.9, .9], [.1, 4.15, -.1, .8]];
  for (const [a, b, c, r] of yumak) { const m = V(x + a * s, b * s, z + c * s), R = r * s; doga.top(m.x, m.y, m.z, R * .72, pal[0]);
    for (let i = 0; i < 30; i++) { const n = V(rnd(-1, 1), rnd(-.75, 1), rnd(-1, 1)).normalize(); if (n.dot(BAK) < -.35) continue; const q = m.clone().addScaledVector(n, R * .84); const N = n.clone().add(V(a * .5, (b - 2.9) * .5 + .15, c * .5)).normalize(); yapraklar.ekle(q, .82 * s, .82 * s, N, pal[n.y > .45 ? 2 : n.y > -.1 ? 1 : 0]); } }
  daire(x, z, .5 * s);
}
function cam(x, z, s = 1) { doga.sil(x, -.1, z, .16 * s, .24 * s, 1.1 * s, '#5d4030', 7); for (let k = 0; k < 4; k++) { const y = (1 + k * .85) * s, r = (1.45 - k * .33) * s; doga.sil(x, y, z, .08, r * .86, 1.25 * s, KOYU[0], 8); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + k, n = V(Math.cos(a), .45, Math.sin(a)).normalize(); if (n.dot(BAK) < -.3) continue; yapraklar.ekle(V(x + Math.cos(a) * r * .8, y + .22 * s, z + Math.sin(a) * r * .8), .72 * s, .6 * s, n, KOYU[1 + (i + k) % 2]); } } daire(x, z, .45 * s); }
[[-20, -11, 1.15], [-12.5, -14.5, 1], [-1, -18.5, 1.2], [2.6, -13.6, .9], [14.5, -14, 1.1], [-20.5, 3, 1.1], [-19, 16, 1], [3, 19.5, 1.15], [15, 13.5, 1.1], [20, 5, .95], [-4, 18, .95]].forEach(([x, z, s], i) => agac(x, z, s, i % 5 === 3 ? PEMBE : i % 5 === 1 ? TURUNCU : YESIL));
agac(9.4, 3.4, .85, PEMBE); agac(-6.2, 5.4, .9, PEMBE); agac(-5.6, -6.8, .8);
[[-17, -13, 1], [-14.5, -17, 1.2], [-3, -21, 1.1], [13, -18.5, 1.15], [-22, -3, 1], [-8, 20, 1.1], [10, 19, 1], [19.5, 10, 1.05], [-21, 9, 1.1]].forEach(a => cam(...a));

// ============ Binalar (yerel: ön yüz +z) ============
const isiklar = [];
function bina(x, z, ry, f) { const g = new T.Group(), y = new Yapi(), p = new Yapi(); f(y, p, g); g.add(y.bitir()); if (p.p.length) { const m = p.bitir(pencereM, false); g.add(m); } g.position.set(x, 0, z); g.rotation.y = ry; sahne.add(g); return g; }
const lamba = (x, y, z, r = 9, g = 26) => { const l = new T.PointLight('#ffb35c', 0, r, 1.6); l.position.set(x, y, z); l.userData.g = g; sahne.add(l); isiklar.push(l); };
const pencere = (y, p, x, a, z, w = .8, h = 1.1) => { y.kutu(x, a - .1, z, w + .22, h + .2, .12, '#f4ead2'); p.kutu(x, a, z + .05, w, h, .08, '#ffffff'); y.kutu(x, a, z + .1, .07, h, .05, '#f4ead2'); y.kutu(x, a + h / 2 - .03, z + .1, w, .07, .05, '#f4ead2'); y.kutu(x, a - .2, z + .1, w + .35, .12, .22, '#d8c9a6'); };

// Eğitim: sütunlu fakülte
bina(-16, -4, Math.PI / 2, (y, p) => {
  y.kutu(0, 0, 0, 10.6, .45, 6.2, '#b9ae97'); y.kutu(0, .45, -.3, 10, 4.3, 5, '#e6d3ab'); y.kutu(0, 4.75, -.3, 10.5, .35, 5.5, '#cdb888');
  for (let i = 0; i < 3; i++) y.kutu(0, i * .15, 3.7 - i * .35, 4.8 - i * .1, .15, .8, '#cfc5ae');
  y.kutu(0, .45, 2.5, 5, .1, 1.3, '#cfc5ae');
  for (let i = 0; i < 4; i++) { const x = -1.95 + i * 1.3; y.kutu(x, .5, 2.75, .6, .2, .6, '#f7eeda'); y.sil(x, .7, 2.75, .2, .24, 3.35, '#fbf4e4', 10); y.kutu(x, 4.05, 2.75, .6, .2, .6, '#f7eeda'); }
  y.kutu(0, 4.25, 2.5, 5.2, .55, 1.4, '#f0e2c1'); for (let i = 0; i < 6; i++) y.kutu(0, 4.8 + i * .24, 2.5, 5.3 - i * .88, .24, 1.45, i % 2 ? '#c4573f' : '#cf6148');
  y.kutu(0, .5, 2.25, 1.3, 2.5, .12, '#6b3f2b'); y.kutu(0, .5, 2.33, .08, 2.4, .05, '#3f2417'); y.kutu(.2, 1.6, 2.36, .1, .2, .08, '#ffd23f');
  for (const x of [-4.05, -3.1, 3.1, 4.05]) { pencere(y, p, x, 1.05, 2.25, .62); pencere(y, p, x, 3, 2.25, .62); }
  for (const z of [-2, -.4, 1.2]) for (const a of [1.05, 3]) { p.kutu(5.02, a, z, .06, 1.1, .8, '#fff'); y.kutu(5.04, a - .16, z, .16, .12, 1.1, '#d8c9a6'); }
  for (let i = 0; i < 5; i++) y.kutu(0, 5.1 + i * .3, -.3, 10.4 - i * 1.1, .3, 5.4 - i * 1.05, i % 2 ? '#b34c37' : '#c4573f');
  y.kutu(0, 6.2, -.3, 1.9, 1.7, 1.9, '#e6d3ab'); y.kutu(0, 7.9, -.3, 2.2, .2, 2.2, '#cdb888'); for (let i = 0; i < 4; i++) y.kutu(0, 8.1 + i * .3, -.3, 1.9 - i * .5, .3, 1.9 - i * .5, '#c4573f');
  p.kutu(0, 6.55, .68, .95, .95, .08, '#fff'); y.kutu(0, 7, .74, .07, .4, .05, '#14232e'); y.kutu(.14, 6.98, .74, .32, .07, .05, '#14232e');
});
kutuEngel(-16.2, -4, 5.4, 10.8); kutuEngel(-12.5, -4, 1.9, 5.2); lamba(-11.4, 2.6, -1); lamba(-11.4, 2.6, -7);

// Araştırma: gözlemevi
let kubbe; bina(-7, -16, 0, (y, p, g) => {
  y.sil(0, 0, 0, 3.5, 3.7, .4, '#9aa3ab', 16); y.sil(0, .4, 0, 3, 3.1, 3, '#e9edf0', 16); y.sil(0, 3.4, 0, 3.25, 3.25, .35, '#5d7f99', 16);
  y.kutu(0, .4, 3.05, 1.7, 2.3, .5, '#c9d2d8'); y.kutu(0, .4, 3.28, 1.15, 1.95, .12, '#2f5d7c'); p.kutu(0, 1.5, 3.33, .7, .5, .06, '#fff'); y.kutu(0, 0, 3.8, 2, .2, .9, '#b7bfc5');
  for (const a of [-.95, .95, 1.75]) { const x = Math.sin(a) * 3.02, z = Math.cos(a) * 3.02; p.ekle(new T.BoxGeometry(.75, 1, .12), '#fff', y.mat(x, 2, z, 0, a)); }
  y.kutu(4.4, 0, .4, 2.4, 1.9, 2.6, '#dfe5e9'); y.kutu(4.4, 1.9, .4, 2.7, .25, 2.9, '#5d7f99'); pencere(y, p, 4.4, .7, 1.72, 1.1, .7); y.sil(4.9, 2.1, 0, .07, .07, 1.5, '#5b6770', 6); y.top(4.9, 3.7, 0, .16, '#e0503c');
  const k = new Yapi(); k.ekle(new T.SphereGeometry(2.95, 16, 7, 0, 6.2832, 0, Math.PI / 2), '#7fa3bb', k.mat(0, 0, 0)); k.kutu(0, .5, 1.7, 1, 2.1, 1.9, '#2b4558', 0, -.55); k.ekle(new T.CylinderGeometry(.36, .46, 3.2, 10), '#f4f6f7', k.mat(0, 2.35, 2.35, .85)); k.ekle(new T.CylinderGeometry(.44, .44, .4, 10), '#ffd23f', k.mat(0, 3.35, 3.5, .85));
  kubbe = k.bitir(); kubbe.position.y = 3.75; g.add(kubbe);
});
daire(-7, -16, 3.8); kutuEngel(-2.6, -15.6, 2.7, 2.9); lamba(-5, 2.4, -11.6);

// Projeler: atölye
let ekranM; bina(8, -16, 0, (y, p, g) => {
  y.kutu(0, 0, 0, 7.6, .3, 5.4, '#8b8f92'); y.kutu(0, .3, -2.3, 7, 3.1, .4, '#b5533c'); y.kutu(-3.3, .3, 0, .4, 3.1, 5, '#b5533c'); y.kutu(3.3, .3, 0, .4, 3.1, 5, '#a84a35');
  y.kutu(0, 2.7, 2.35, 7, .75, .35, '#b5533c'); y.kutu(-2.6, .3, 2.35, 1.4, 2.4, .35, '#b5533c'); y.kutu(2.6, .3, 2.35, 1.4, 2.4, .35, '#b5533c');
  for (let i = 0; i < 5; i++) y.kutu(0, 3.4 + i * .3, 0, 7.8, .3, 5.9 - i * 1.2, i % 2 ? '#3d4d59' : '#4b5d6a');
  for (let i = 0; i < 3; i++) y.kutu(0, 2.35 + i * .12, 2.5 - i * .02, 3.7, .1, .12, '#dfe3e5');
  y.kutu(0, .3, -1.5, 3.6, .9, .9, '#8a5f3c'); y.kutu(0, 1.2, -1.5, 3.8, .12, 1.1, '#a87850');
  y.kutu(0, 1.3, -1.7, 2, 1.1, .15, '#1d2a33'); y.kutu(-1.4, 1.3, -1.4, .3, .4, .3, '#ffd23f'); y.kutu(1.4, 1.3, -1.4, .5, .3, .4, '#4fb8bd');
  y.kutu(3.9, 0, 3.1, .9, .9, .9, '#a87850'); y.kutu(4.1, .9, 3, .6, .6, .6, '#c2925f'); y.kutu(-3.9, 0, 3.2, .8, .7, .8, '#a87850'); y.sil(2.5, 4.5, -1, .3, .3, 1.3, '#6b737a', 8);
  ekranM = new T.MeshBasicMaterial({ map: dokuYap(32, 18, c => { c.fillStyle = '#0d2f2a'; c.fillRect(0, 0, 32, 18); const r = ['#7ff0b0', '#ffd23f', '#8ec5ff', '#f38ba8']; for (let i = 0; i < 6; i++) { c.fillStyle = r[i % 4]; c.fillRect(3 + (i % 3) * 3, 2 + i * 2.5 | 0, 7 + (i * 5) % 13, 1); } }) });
  const e = new T.Mesh(new T.PlaneGeometry(1.8, .92), ekranM); e.position.set(0, 1.86, -1.6); g.add(e);
  pencere(y, p, -2.6, 1, 2.5, .7, .9); pencere(y, p, 2.6, 1, 2.5, .7, .9);
});
kutuEngel(8, -16, 7.9, 5.6); daire(11.9, -12.9, .7); daire(4.1, -12.8, .6); lamba(8, 2, -14, 8, 34);

// Deneyim: inşaat
let vinc; bina(-14, 11, Math.PI / 2, (y, p, g) => {
  y.kutu(0, 0, 0, 7.4, .3, 5.4, '#a8a69c');
  for (let k = 0; k < 3; k++) { const a = .3 + k * 2; for (const x of [-3, 0, 3]) for (const z of [-2, 2]) if (k < 2 || x < 3) y.kutu(x, a, z, .4, 1.8, .4, '#bdbbb0'); if (k < 2) y.kutu(0, a + 1.8, 0, 7, .22, 5, '#cbc9be'); }
  y.kutu(-1.5, .3, 2, 2.6, 1.8, .22, '#c46f4b'); y.kutu(-1.5, 2.3, 2, 2.6, 1.1, .22, '#c46f4b'); y.kutu(-3, .3, 0, .22, 1.8, 3.6, '#c46f4b');
  for (const x of [-3.6, -1.2, 1.2, 3.6]) y.kutu(x, 0, 3.05, .1, 5.3, .1, '#d9a441'); for (const a of [1.7, 3.6]) { y.kutu(0, a, 3.05, 7.4, .1, .1, '#d9a441'); y.kutu(0, a - .1, 2.75, 7.3, .1, .6, '#9a7043'); }
  for (let i = 0; i < 4; i++) y.kutu(2.3 + (i % 2) * .75, .3 + (i >> 1) * .35, 4, .7, .33, .5, '#c46f4b'); 
  y.kutu(-2.9, 0, 4.1, .12, 1.1, .12, '#6b4a33'); y.kutu(-1.5, 0, 4.1, .12, 1.1, .12, '#6b4a33'); for (let i = 0; i < 6; i++) y.kutu(-3.05 + i * .34 + .05, .7, 4.18, .34, .38, .08, i % 2 ? '#14232e' : '#ffd23f');
  y.sil(1.2, 0, 4.2, .05, .26, .6, '#ee6b2f', 8); y.sil(-.4, 0, 4.3, .05, .26, .6, '#ee6b2f', 8);
  y.kutu(-3.2, 4.3, -1.4, .4, 4.2, .4, '#e8b53a'); 
  const v = new Yapi(); v.kutu(2, 0, 0, 6.4, .3, .3, '#e8b53a'); v.kutu(-1.6, -.1, 0, .9, .6, .6, '#7d8288'); v.kutu(0, .3, 0, .3, .9, .3, '#e8b53a'); v.kutu(4.6, -2.2, 0, .05, 2.2, .05, '#14232e'); v.kutu(4.6, -2.7, 0, .9, .5, .5, '#c46f4b');
  vinc = v.bitir(); vinc.position.set(-3.2, 8.4, -1.4); g.add(vinc);
});
kutuEngel(-14, 11, 6.6, 7.8); kutuEngel(-9.9, 13.2, .4, 1.7); lamba(-9.5, 2.4, 8.4);

// İletişim: deniz feneri, iskele, tekne
let huzme; bina(18, -7.5, 0, (y, p, g) => {
  y.sil(0, 0, 0, 2.1, 2.3, .5, '#9a9d9c', 12); const r = ['#f6efe2', '#d8432f']; for (let i = 0; i < 6; i++) y.sil(0, .5 + i * 1.1, 0, 1.33 - i * .11, 1.44 - i * .11, 1.1, r[i % 2], 12);
  y.sil(0, 7.1, 0, 1.15, 1.15, .22, '#3c4a54', 12); p.sil(0, 7.32, 0, .58, .58, .95, '#fff', 10); y.sil(0, 8.27, 0, .1, .95, .75, '#d8432f', 12); y.top(0, 9.1, 0, .14, '#ffd23f');
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; y.kutu(Math.cos(a) * 1.02, 7.3, Math.sin(a) * 1.02, .07, .5, .07, '#3c4a54'); }
  y.kutu(0, .5, 1.33, .9, 1.6, .25, '#2f5d7c'); p.kutu(0, 3.2, 1.2, .45, .6, .1, '#fff'); p.kutu(0, 5.2, 1, .4, .55, .1, '#fff');
  huzme = new T.Mesh(new T.ConeGeometry(2.4, 20, 12, 1, true), new T.MeshBasicMaterial({ color: '#ffe7a0', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  huzme.geometry.rotateZ(Math.PI / 2); huzme.geometry.translate(-10, 0, 0); huzme.position.y = 7.8; huzme.userData.gizli = true; g.add(huzme);
});
daire(18, -7.5, 2.4); lamba(19.8, 2.4, -4.6);
{ const y = new Yapi(); for (let i = 0; i < 30; i++) y.kutu(21.2 + i * .5, -.12, -3, .44, .16, 2.5, i % 3 ? '#a87850' : '#96683f'); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { y.sil(22 + i * 2.2, -1.5, -3 + s * 1.2, .14, .14, 2.2, '#6b4a33', 7); }
  y.kutu(19, -.02, -1.1, .14, 1.15, .14, '#6b4a33'); y.kutu(19, 1.05, -1.1, .55, .5, .85, '#d8432f'); y.kutu(19.3, 1.35, -1.1, .05, .08, .5, '#14232e'); y.kutu(18.85, 1.4, -.62, .28, .1, .08, '#ffd23f'); sahne.add(y.bitir()); daire(19, -1.1, .5); }
const tekne = (() => { const y = new Yapi(); y.kutu(0, 0, 0, 3, .5, 1.3, '#f6efe2'); y.kutu(0, .4, .62, 3.2, .22, .16, '#2f5d7c'); y.kutu(0, .4, -.62, 3.2, .22, .16, '#2f5d7c'); y.kutu(1.65, .15, 0, .5, .45, .8, '#f6efe2'); y.kutu(-.5, .4, 0, .3, .2, 1.1, '#a87850'); y.sil(.4, .4, 0, .06, .08, 3.2, '#6b4a33', 6); for (let i = 0; i < 6; i++) y.kutu(-.35 - (5 - i) * .06, 1 + i * .4, 0, 1.4 - i * .22, .4, .06, i === 2 ? '#d8432f' : '#fff8e8'); const m = y.bitir(); m.position.set(31, -.9, .6); sahne.add(m); return m; })();

// Meydan: noktalarını arayan O
let havuz; const noktalar = [];
{ const y = new Yapi(); y.sil(0, 0, 0, 3.3, 3.4, .55, '#c9c3b2', 20); y.sil(0, .55, 0, 3.45, 3.45, .14, '#e2dcc9', 20); y.sil(0, .3, 0, 1.3, 1.5, .9, '#d6cfba', 12);
  y.ekle(new T.TorusGeometry(1.62, .55, 8, 22), '#fbf6ea', new T.Matrix4().compose(V(0, 3.3, 0), new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 4, 0)), V(1, 1, 1))); sahne.add(y.bitir());
  const s = new T.Mesh(new T.RingGeometry(1.4, 3, 20), new T.MeshBasicMaterial({ color: '#5cc3c9' })); s.rotation.x = -Math.PI / 2; s.position.y = .71; sahne.add(s); havuz = s; daire(0, 0, 3.6);
  for (const k of [-1, 1]) { const n = new T.Mesh(new T.IcosahedronGeometry(.52, 2), sariM); n.castShadow = true; n.position.copy(SAG).multiplyScalar(k * .95); n.visible = false; sahne.add(n); noktalar.push(n); } }

// Kamp ateşi, banklar, fenerler
let ates; { const y = new Yapi(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; y.top(9.5 + Math.cos(a) * .72, .1, 12 + Math.sin(a) * .72, .22, '#8f9296', 0); } y.kutu(9.5, .05, 12, 1, .2, .22, '#6b4a33', .6); y.kutu(9.5, .1, 12, 1, .2, .22, '#5d4030', -.7);
  for (const [x, z, r] of [[7.4, 12.6, 1.2], [10.4, 14, -.3]]) { y.ekle(new T.CylinderGeometry(.3, .3, 1.9, 8), '#8a5f3c', y.mat(x, .28, z, 0, r, Math.PI / 2)); daire(x, z, .7); }
  for (const [x, z] of [[4.9, 2.6], [-5, 1.6], [2.2, -5.4], [-2.6, 5.2]]) { y.kutu(x, 0, z, .34, .2, .34, '#3c4a54'); y.sil(x, .2, z, .06, .08, 2.2, '#3c4a54', 6); y.kutu(x, 2.35, z, .5, .12, .5, '#3c4a54'); y.kutu(x, 2.95, z, .55, .14, .55, '#3c4a54'); daire(x, z, .3); const l = new T.Mesh(new T.BoxGeometry(.36, .5, .36), pencereM); l.position.set(x, 2.71, z); sahne.add(l); }
  sahne.add(y.bitir()); daire(9.5, 12, 1); lamba(4.9, 2.6, 3.4, 9, 24); lamba(-5, 2.6, 2.4, 9, 24);
  ates = new T.Group(); for (const [s, r, a] of [[.42, '#ee6b2f', 0], [.28, '#ffb03a', .12], [.14, '#fff0b0', .2]]) { const m = new T.Mesh(new T.ConeGeometry(s, s * 2.6, 6), new T.MeshBasicMaterial({ color: r })); m.position.set(a * .7, s * 1.3 + .15, a * .7); ates.add(m); } ates.position.set(9.5, 0, 12); sahne.add(ates); lamba(9.5, 1.4, 12, 10, 34); isiklar.at(-1).userData.hep = 14; }
const dolu = (x, z) => engel.some(e => e.r ? e.r > .9 && Math.hypot(x - e.x, z - e.z) < e.r + .2 : x > e.x0 - .45 && x < e.x1 + .45 && z > e.z0 - .45 && z < e.z1 + .45);
const cimRenk = ['#4c8c3e', '#5a9e47', '#6db052', '#7fc05c'], cicek = ['#ffffff', '#ffd23f', '#f38ba8', '#8ec5ff'];
for (let i = 0; i < 4200; i++) { const a = rnd(6.283), r = Math.sqrt(rnd()) * 24, x = Math.cos(a) * r, z = Math.sin(a) * r; if (dolu(x, z) || r > cimR(a) - .4 || yolU(x, z) < .25 || r < 5.3 || gurultu(x * .5 + 40, z * .5) < .36) continue; const s = rnd(.32, .62); cimenler.ekle(V(x, -.02, z), s * 1.15, s, V(0, 1, 0), cimRenk[sinir(Math.floor(gurultu(x * .32, z * .32) * 4 + rnd(-.3, .9)), 0, 3)], true); if (rnd() < .05) doga.kutu(x, s * .5, z, .15, .15, .15, sec(cicek)); }
for (let i = 0; i < 26; i++) { const a = rnd(6.283), r = rnd(8, 26), x = Math.cos(a) * r, z = Math.sin(a) * r; if (dolu(x, z) || yolU(x, z) < .8) continue; const s = rnd(.18, .5); doga.top(x, yukseklik(x, z) + s * .3, z, s, sec(['#8f9296', '#a2a5a6', '#7d8288']), 0); }
sahne.add(doga.bitir(), yapraklar.bitir(yaprakD, true, .035), cimenler.bitir(cimenD, false, .13));

// ============ Karakter: kıvırcık saç, hafif esmer ten, goatee ============
function karakter() {
  const TEN = '#c08a60', TEN2 = '#ab754d', SAC = ['#2a1b14', '#38251a', '#463022'], g = new T.Group(), govde = new T.Group(), kafa = new T.Group(), P = f => { const y = new Yapi(); f(y); return y.bitir(); };
  govde.add(P(y => { y.kutu(0, 0, 0, .6, .62, .36, '#1f6b52'); y.kutu(0, -.03, 0, .62, .1, .38, '#175341'); y.kutu(0, .02, .19, .34, .18, .03, '#175341'); y.kutu(0, .56, -.05, .44, .14, .4, '#2a8064'); y.kutu(-.07, .36, .19, .03, .2, .02, '#f4ead2'); y.kutu(.07, .36, .19, .03, .2, .02, '#f4ead2'); y.kutu(0, .06, -.29, .46, .5, .22, '#ffd23f'); y.kutu(0, .12, -.41, .32, .2, .06, '#e0b12a'); y.kutu(-.2, .1, .185, .08, .5, .02, '#e0b12a'); y.kutu(.2, .1, .185, .08, .5, .02, '#e0b12a'); }));
  kafa.add(P(y => {
    y.kutu(0, 0, 0, .7, .68, .62, TEN); y.kutu(0, -.08, 0, .26, .12, .26, TEN2); y.kutu(-.38, .22, 0, .08, .18, .16, TEN2); y.kutu(.38, .22, 0, .08, .18, .16, TEN2); y.kutu(0, .22, .33, .12, .15, .08, '#b47d54');
    for (const k of [-1, 1]) { y.kutu(k * .17, .32, .312, .16, .13, .02, '#fbf6ea'); y.kutu(k * .155, .31, .322, .09, .14, .02, '#21140e'); y.kutu(k * .175, .515, .32, .18, .045, .03, SAC[0], 0, 0, k * -.16); }
    // goatee: ince bıyık, ağız kenarları, çene
    y.kutu(0, .165, .32, .3, .05, .04, SAC[0]); y.kutu(-.135, .05, .32, .05, .14, .04, SAC[0]); y.kutu(.135, .05, .32, .05, .14, .04, SAC[0]); y.kutu(0, -.05, .3, .26, .12, .1, SAC[0]); y.kutu(0, -.1, .28, .16, .07, .1, SAC[1]); y.kutu(0, .085, .315, .17, .06, .02, '#fbf6ea'); y.kutu(0, .068, .316, .13, .025, .02, '#8a4a3c');
    // saç: yanlar kısa, üst hafif kıvırcık
    y.kutu(0, .3, -.3, .72, .4, .1, SAC[0]); y.kutu(-.36, .4, -.06, .06, .26, .46, SAC[0]); y.kutu(.36, .4, -.06, .06, .26, .46, SAC[0]); y.kutu(0, .62, -.02, .72, .14, .62, SAC[0]);
    const eski = tohum; tohum = 77; for (let i = -3; i <= 3; i++) for (let j = -2; j <= 3; j++) { const x = i * .115, z = j * .115 - .04, r = Math.hypot(i / 3.4, (j - .5) / 3); if (r > 1.12) continue; const s = rnd(.13, .19); y.kutu(x + rnd(-.03, .03), .7 + (1 - r * r) * .12 + rnd(-.02, .045), z + rnd(-.03, .03), s, s, s, SAC[Math.floor(rnd(3))], rnd(-.5, .5), rnd(-.4, .4), rnd(-.4, .4)); }
    for (const [x, a, s] of [[-.27, .6, .14], [-.13, .625, .15], [.03, .595, .16], [.18, .63, .14], [.29, .6, .12]]) y.kutu(x, a, .32, s, s, .1, SAC[1], 0, 0, x); tohum = eski;
  })); kafa.position.y = .72;
  const uzuv = (x, y0, f) => { const u = new T.Group(); u.add(P(f)); u.position.set(x, y0, 0); return u; };
  const kol = k => uzuv(k * .385, .58, y => { y.kutu(0, -.42, 0, .17, .46, .22, '#1f6b52'); y.kutu(0, -.45, 0, .185, .07, .235, '#175341'); y.kutu(0, -.57, 0, .15, .13, .17, TEN); }), bacak = k => uzuv(k * .155, .5, y => { y.kutu(0, -.4, 0, .24, .44, .27, '#35506e'); y.kutu(0, -.5, .04, .25, .13, .38, '#f6f2e8'); y.kutu(0, -.51, .04, .26, .05, .4, '#c9c3b2'); });
  const k1 = kol(-1), k2 = kol(1), b1 = bacak(-1), b2 = bacak(1); govde.add(kafa, k1, k2); govde.position.y = .5; g.add(govde, b1, b2); g.scale.setScalar(1.12); sahne.add(g); return { g, govde, kafa, k1, k2, b1, b2 };
}
const O = Object.assign(karakter(), { x: 5.6, z: 5.6, y: 0, vy: 0, yon: Math.PI / 4, adim: 0, hiz: 0 });
const kedi = (() => { const g = new T.Group(), y = new Yapi(), r = '#e8953c', b = '#fff3e0'; y.kutu(0, .22, 0, .3, .28, .62, r); y.kutu(0, .2, .05, .24, .06, .5, b); y.kutu(0, .36, .38, .36, .32, .3, r); y.kutu(0, .38, .54, .2, .12, .03, b); for (const k of [-1, 1]) { y.kutu(k * .12, .66, .36, .1, .12, .08, r); y.kutu(k * .09, .52, .535, .05, .07, .02, '#14232e'); for (const z of [-.2, .22]) y.kutu(k * .09, 0, z, .09, .24, .1, b); } y.kutu(0, .5, -.1, .31, .02, .08, '#c2742a'); y.kutu(0, .5, .1, .31, .02, .08, '#c2742a'); g.add(y.bitir()); const k = new Yapi(); k.kutu(0, 0, 0, .09, .5, .09, r); k.kutu(0, .46, 0, .1, .12, .1, b); const t = k.bitir(); t.position.set(0, .4, -.3); t.rotation.x = -.5; g.add(t); g.position.set(8.2, 0, 10.4); g.rotation.y = .8; sahne.add(g); return { g, t, dost: false }; })();

// ============ Toplanacaklar ============
const sayfalar = YER.map(y => { const Y = new Yapi(); Y.kutu(0, -.45, 0, .7, .9, .05, '#fffaf0'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) Y.kutu(i === 4 ? -.12 : 0, .25 - i * .15, s * .035, i === 4 ? .26 : .5, .05, .02, i ? '#7b8a94' : '#d8432f'); const m = Y.bitir(); m.position.set(y.x, 1.35, y.z); sahne.add(m); return { m, y, alindi: false }; });
const caylar = [[4.4, 13.2], [-3, -9.5], [12.4, 9], [-18.5, 1.8], [33.6, -3], [14.5, 2.2], [-9, 16.5], [.8, 14.5], [12.8, -9.5], [-12.6, 4.6]].map(([x, z]) => { const Y = new Yapi(); Y.sil(0, 0, 0, .3, .26, .06, '#fbf6ea', 10); Y.sil(0, .06, 0, .13, .16, .18, '#a8321c', 10); Y.sil(0, .24, 0, .18, .12, .2, '#c2411f', 10); Y.sil(0, .44, 0, .19, .18, .07, '#f7e6d0', 10); Y.kutu(.2, .06, .08, .1, .09, .1, '#ffffff'); const m = Y.bitir(); m.scale.setScalar(1.25); m.position.set(x, .3, z); sahne.add(m); return { m, x, z, var: true }; });

// ============ Parçacıklar ============
class Zerre { constructor(n, b) { this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.c = new Float32Array(n * 3); this.v = Array.from({ length: n }, () => ({ o: 0 })); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('color', new T.BufferAttribute(this.c, 3)); this.o = new T.Points(g, new T.PointsMaterial({ size: b, sizeAttenuation: false, vertexColors: true })); this.o.frustumCulled = false; this.o.userData.gizli = true; sahne.add(this.o); }
  at(x, y, z, vx, vy, vz, renk, o = 1, g = 9) { const i = this.i = (this.i + 1) % this.n, c = C(renk); this.p.set([x, y, z], i * 3); this.c.set([c.r, c.g, c.b], i * 3); this.v[i] = { x: vx, y: vy, z: vz, o, g }; this.o.geometry.attributes.color.needsUpdate = true; }
  adim(dt) { for (let i = 0; i < this.n; i++) { const v = this.v[i]; if (v.o <= 0) continue; v.o -= dt; if (v.o <= 0) { this.p[i * 3 + 1] = -99; continue; } v.y -= v.g * dt; this.p[i * 3] += v.x * dt; this.p[i * 3 + 1] += v.y * dt; this.p[i * 3 + 2] += v.z * dt; } this.o.geometry.attributes.position.needsUpdate = true; } }
const toz = new Zerre(500, 2), su = new Zerre(160, 2), R = Math.random, r2 = (a, b) => a + R() * (b - a);
const patla = (x, y, z, n, renkler, g = 9, h = 5) => { for (let i = 0; i < n; i++) { const a = r2(0, 6.283), k = r2(.3, 1) * h; toz.at(x, y, z, Math.cos(a) * k, r2(.3, 1) * h, Math.sin(a) * k, renkler[Math.floor(R() * renkler.length)], r2(.6, 1.5), g); } };
const bocek = (() => { const n = 60, p = new Float32Array(n * 3), t = []; for (let i = 0; i < n; i++) { const a = rnd(6.283), r = rnd(6, 22); t.push([Math.cos(a) * r, rnd(.5, 2.2), Math.sin(a) * r, rnd(9)]); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: '#ffe98a', size: 2, sizeAttenuation: false, transparent: true, opacity: 0 })); o.frustumCulled = false; o.userData.gizli = true; sahne.add(o); return { o, p, t }; })();
// görünmez bulutlar: yalnızca gölgeleri adanın üstünden geçer
const bulutlar = [...Array(5)].map((_, i) => { const y = new Yapi(); for (let k = 0; k < 6; k++) y.kutu(rnd(-3, 3), rnd(0, .5), rnd(-2, 2), rnd(2.5, 5), .5, rnd(2, 4), '#fff', rnd(1)); const m = y.bitir(new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.receiveShadow = false; m.userData.gizli = true; m.position.set(-40 + i * 17, 17, rnd(-20, 20)); sahne.add(m); return m; });

// ============ Işık ve gün döngüsü ============
const gunes = new T.DirectionalLight('#fff', 3); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 130 }); gunes.shadow.bias = -.0012; gunes.shadow.normalBias = .03; sahne.add(gunes, gunes.target);
const gok = new T.HemisphereLight('#fff', '#888', 1); sahne.add(gok);
const GUN = [ // [an, güneş rengi, şiddet, konum, gök, yer, şiddet, derin su, sığ su, gece]
  [0, '#fff0d2', 3.5, [34, 44, 12], '#cfe6ff', '#8f8a62', 1.35, '#1f6f92', '#4fb8bd', 0], [.38, '#fff0d2', 3.5, [34, 40, 14], '#cfe6ff', '#8f8a62', 1.35, '#1f6f92', '#4fb8bd', 0], [.52, '#ff9a52', 3.7, [40, 19, 22], '#e6a9b8', '#6b5266', 1.2, '#3d4f7d', '#d48a7c', .45], [.62, '#86a4ff', 1.35, [26, 42, 16], '#5b6fc0', '#2b2f58', 1.05, '#14264f', '#2f5c86', 1], [.86, '#86a4ff', 1.35, [26, 42, 16], '#5b6fc0', '#2b2f58', 1.05, '#14264f', '#2f5c86', 1], [.95, '#ffc08a', 3, [38, 26, 8], '#dcc3d6', '#77685f', 1.2, '#386489', '#8dbdb8', .25], [1, '#fff0d2', 3.5, [34, 44, 12], '#cfe6ff', '#8f8a62', 1.35, '#1f6f92', '#4fb8bd', 0]
].map(k => [k[0], C(k[1]), k[2], V(...k[3]), C(k[4]), C(k[5]), k[6], C(k[7]), C(k[8]), k[9]]);
let gun = .2, gece = 0; const gunduzP = C('#4f86a8'), geceP = C('#ffd074');
function isik(t) {
  let i = 0; while (GUN[i + 1][0] < t) i++; const a = GUN[i], b = GUN[i + 1], f = (t - a[0]) / (b[0] - a[0]);
  gunes.color.lerpColors(a[1], b[1], f); gunes.intensity = kar(a[2], b[2], f); gunes.position.lerpVectors(a[3], b[3], f); gok.color.lerpColors(a[4], b[4], f); gok.groundColor.lerpColors(a[5], b[5], f); gok.intensity = kar(a[6], b[6], f);
  suM.uniforms.derin.value.lerpColors(a[7], b[7], f); suM.uniforms.sig.value.lerpColors(a[8], b[8], f); gece = kar(a[9], b[9], f); suM.uniforms.kopuk.value.set('#eafcf6').lerp(C('#7f9fd0'), gece * .8);
  pencereM.color.lerpColors(gunduzP, geceP, Math.min(1, gece * 1.6)); for (const l of isiklar) l.intensity = Math.max(l.userData.hep || 0, l.userData.g * gece); huzme.material.opacity = gece * .1; bocek.o.material.opacity = gece; bocek.o.visible = gece > .15; son.uniforms.gece.value = gece;
}

// ============ Kontroller ============
const tus = new Set(); let durum = 'giris', yakin = null, isaret = null, sayi = 0, cay = 0, sonAn = 0, gosterilen = null;
const TUS = { KeyW: 'u', ArrowUp: 'u', KeyS: 'a', ArrowDown: 'a', KeyA: 's', ArrowLeft: 's', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'h', ShiftRight: 'h', Space: 'z' };
addEventListener('keydown', e => { if ($('#cv').open || e.ctrlKey || e.metaKey) return; if (durum === 'kart') { if (e.code === 'KeyE' || e.code === 'Escape') { e.preventDefault(); kapat(); } return; } if (durum !== 'oyun') return; if (e.code === 'KeyE' && !e.repeat) eylem(); const t = TUS[e.code]; if (!t || (t === 'z' && e.target.closest('button,summary'))) return; e.preventDefault(); tus.add(t); isaret = null; });
addEventListener('keyup', e => tus.delete(TUS[e.code])); addEventListener('blur', () => { tus.clear(); isaret = null; });
const kutucuk = $('#sahne'); let basili = false;
const isle = e => { const nx = (e.clientX / innerWidth) * 2 - 1, ny = 1 - (e.clientY / innerHeight) * 2, r = new T.Raycaster(); r.setFromCamera(new T.Vector2(nx, ny), kamera); const o = r.ray.origin, d = r.ray.direction, t = -o.y / d.y; isaret = { x: o.x + d.x * t, z: o.z + d.z * t }; };
kutucuk.onpointerdown = e => { $('#harita').open = false; if (durum !== 'oyun') return; basili = true; try { kutucuk.setPointerCapture(e.pointerId); } catch (_) {} isle(e); }; kutucuk.onpointermove = e => { if (basili && durum === 'oyun') isle(e); }; kutucuk.onpointerup = kutucuk.onpointercancel = () => { basili = false; };

function yaz() { const m = M(); $('#sayfa').textContent = `${m.sayfa} ${sayi}/5`; $('#cay').textContent = `${m.cayad} ${cay}/10`; $('#kkapat').textContent = m.kapat; if (!$('#basla').disabled) $('#basla').textContent = m.basla; document.querySelectorAll('[data-ad]').forEach(e => { e.textContent = YER.find(y => y.id === e.dataset.ad)[kok.lang]; }); if (gosterilen) doldur(gosterilen); yakin = null; }
let mesajZ; const mesaj = (s, sure = 4) => { $('#gorev').textContent = s; clearTimeout(mesajZ); mesajZ = setTimeout(() => { $('#gorev').textContent = M().gorev(sayi); }, sure * 1000); };
const doldur = y => { const s = $(`#cv [data-yer=${y.id}]`); $('#kbaslik').textContent = y[kok.lang]; $('#kmetin').replaceChildren(...[...s.children].slice(1).map(e => e.cloneNode(true))); };
function ac(y) { durum = 'kart'; tus.clear(); isaret = null; gosterilen = y; doldur(y); $('#kart').hidden = false; $('#eylem').hidden = true; $('#kkapat').focus({ preventScroll: true }); const s = sayfalar.find(s => s.y === y); if (!s.alindi) { s.alindi = true; s.m.visible = false; sayi++; patla(y.x, 1.4, y.z, 40, ['#fff', '#ffd23f', '#fff3c4']); $(`#etiketler [data-ad=${y.id}]`).classList.add('tamam'); yaz(); $('#gorev').textContent = M().gorev(sayi); } }
function kapat() { $('#kart').hidden = true; gosterilen = null; $('#kkapat').blur(); durum = 'oyun'; if (sayi === 5 && !sonAn) { sonAn = zaman.value; O.x = 5.2; O.z = 5.2; O.yon = -Math.PI * .75; } }
function eylem() { if (!yakin) return; if (yakin === kedi) { kedi.dost = true; patla(kedi.g.position.x, .9, kedi.g.position.z, 14, ['#f38ba8', '#e0503c'], 2, 1.6); mesaj(M().kedi); } else ac(yakin); }
$('#eylem').onclick = eylem; $('#kkapat').onclick = kapat;
$('#dil').onclick = () => { kok.lang = kok.lang === 'tr' ? 'en' : 'tr'; try { localStorage.setItem('dil', kok.lang); } catch (e) {} yaz(); $('#gorev').textContent = M().gorev(sayi); };
document.querySelectorAll('.cvac').forEach(b => { b.onclick = () => $('#cv').showModal(); }); $('#yazdir').onclick = () => print();
for (const y of YER) { const e = document.createElement('div'); e.dataset.ad = y.id; $('#etiketler').append(e); y.e = e; const b = document.createElement('button'); b.type = 'button'; b.dataset.ad = y.id; b.onclick = () => { if (durum === 'kart') kapat(); $('#harita').open = false; b.blur(); isaret = null; O.x = y.x + (y.bx < y.x - 2 ? 1.3 : 0); O.z = y.z + (y.bx < y.x - 2 ? 0 : 1.3); O.y = 3; O.vy = 0; O.yon = Math.PI / 4; if (kedi.dost) kedi.g.position.set(O.x + 1, 0, O.z + 1); }; $('#yerler').append(b); }
$('#basla').onclick = () => { document.body.classList.remove('giris'); durum = 'oyun'; $('#basla').blur(); $('#gorev').textContent = M().gorev(0); };

// ============ Oyun döngüsü ============
const cozCarp = o => { for (const e of engel) { if (e.r) { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz), m = e.r + .34; if (d < m && d > 0) { o.x = e.x + dx / d * m; o.z = e.z + dz / d * m; } } else { const p = .34; if (o.x > e.x0 - p && o.x < e.x1 + p && o.z > e.z0 - p && o.z < e.z1 + p) { const a = [o.x - e.x0 + p, e.x1 + p - o.x, o.z - e.z0 + p, e.z1 + p - o.z], k = a.indexOf(Math.min(...a)); if (k === 0) o.x = e.x0 - p; else if (k === 1) o.x = e.x1 + p; else if (k === 2) o.z = e.z0 - p; else o.z = e.z1 + p; } } }
  if (!iskelede(o.x, o.z)) { const a = Math.atan2(o.z, o.x), r = Math.hypot(o.x, o.z), m = kumR(a) - .35; if (r > m) { if (o.x > 24 && Math.abs(o.z + 3) < 2.2) { o.z = sinir(o.z, -4.1, -1.9); o.x = Math.min(o.x, 35.9); } else { o.x = Math.cos(a) * m; o.z = Math.sin(a) * m; } } } };
const aciYaklas = (a, b, t) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return a + d * t; };
const odak = V(O.x, 1, O.z); let ppu = 58, sonZ = 0, tozZ = 0; const v3 = V(0, 0, 0);
function guncelle(dt) {
  const t = zaman.value += dt; gun = (gun + dt / 260) % 1; isik(gun);
  // oyuncu
  let mx = 0, mz = 0; if (durum === 'oyun') { const s = (tus.has('d') ? 1 : 0) - (tus.has('s') ? 1 : 0), u = (tus.has('u') ? 1 : 0) - (tus.has('a') ? 1 : 0); mx = s * SAG.x - u * .7071; mz = s * SAG.z - u * .7071; if (!s && !u && isaret) { const dx = isaret.x - O.x, dz = isaret.z - O.z, d = Math.hypot(dx, dz); if (d > .3) { mx = dx / d; mz = dz / d; } else if (!basili) isaret = null; } }
  const l = Math.hypot(mx, mz), uzak = isaret ? Math.hypot(isaret.x - O.x, isaret.z - O.z) > 5 : false, max = (tus.has('h') || uzak ? 8.2 : 5) * (cay === 10 ? 1.4 : 1); O.hiz = kar(O.hiz, l ? max : 0, 1 - Math.exp(-dt * 12)); if (l) { O.dx = mx / l; O.dz = mz / l; O.yon = aciYaklas(O.yon, Math.atan2(mx, mz), 1 - Math.exp(-dt * 14)); }
  if (O.hiz > .05 && O.dx !== undefined) { const n = Math.ceil(O.hiz * dt / .2); for (let i = 0; i < n; i++) { O.x += O.dx * O.hiz * dt / n; O.z += O.dz * O.hiz * dt / n; cozCarp(O); } }
  const yer = yukseklik(O.x, O.z), yerde = O.y <= yer + .01; if (yerde && tus.has('z') && durum === 'oyun') { O.vy = 6.6; tozAt(6); } O.vy -= 19 * dt; O.y += O.vy * dt; if (O.y < yer) { if (O.vy < -5) tozAt(8); O.y = yer; O.vy = 0; }
  O.adim += O.hiz * dt * 2.5; const h = Math.min(1, O.hiz / 5), s = Math.sin(O.adim), hava = O.y > yer + .08; O.g.position.set(O.x, O.y, O.z); O.g.rotation.y = O.yon;
  O.b1.rotation.x = hava ? .5 : s * .85 * h; O.b2.rotation.x = hava ? -.35 : -s * .85 * h; O.k1.rotation.x = hava ? -2.3 : -s * .75 * h; O.k2.rotation.x = hava ? -2.3 : s * .75 * h; O.k1.rotation.z = -.07 - h * .05; O.k2.rotation.z = .07 + h * .05; O.govde.position.y = .5 + Math.abs(Math.cos(O.adim)) * .055 * h + Math.sin(t * 2.2) * .012 * (1 - h); O.govde.rotation.x = h * .09; O.kafa.rotation.y = (1 - h) * Math.sin(t * .7) * .16;
  if (durum === 'giris') { O.k2.rotation.z = 2.55 + Math.sin(t * 7) * .22 * (Math.sin(t * .8) > -.2 ? 1 : 0); O.k2.rotation.x = 0; }
  if (h > .5 && yerde && (tozZ -= dt) < 0) { tozZ = .16; tozAt(1); }
  // kedi
  { const k = kedi.g.position; if (kedi.dost) { const dx = O.x - k.x, dz = O.z - k.z, d = Math.hypot(dx, dz); if (d > 1.5) { const v = Math.min(d * 2.2, 9) * dt; k.x += dx / d * v; k.z += dz / d * v; const q = { x: k.x, z: k.z }; cozCarp(q); k.x = q.x; k.z = q.z; k.y = yukseklik(k.x, k.z) + Math.abs(Math.sin(t * 13)) * .1; kedi.g.rotation.y = aciYaklas(kedi.g.rotation.y, Math.atan2(dx, dz), .2); } else k.y = yukseklik(k.x, k.z); } kedi.t.rotation.z = Math.sin(t * 2.6) * .4; }
  // toplanacaklar ve yakındaki yer
  for (const q of sayfalar) if (!q.alindi) { q.m.position.y = 1.4 + Math.sin(t * 2.4 + q.y.x) * .14; q.m.rotation.y = t * 1.5; if (R() < dt * 3) toz.at(q.y.x + r2(-.5, .5), r2(.6, 1.8), q.y.z + r2(-.5, .5), 0, .5, 0, '#ffd23f', .8, 0); }
  for (const c of caylar) if (c.var) { c.m.position.y = yukseklik(c.x, c.z) + .28 + Math.sin(t * 2.8 + c.x) * .08; if (R() < dt * 2.5) toz.at(c.x, .95, c.z, r2(-.1, .1), .6, r2(-.1, .1), '#ffffff', .8, 0); if (durum === 'oyun' && Math.hypot(O.x - c.x, O.z - c.z) < .95) { c.var = false; c.m.visible = false; cay++; patla(c.x, .8, c.z, 16, ['#c2411f', '#ffb03a', '#fff'], 8, 3); yaz(); if (cay === 10) mesaj(M().cay, 6); } }
  if (durum === 'oyun') { let y = YER.find(y => Math.hypot(O.x - y.x, O.z - y.z) < 2.3) || null; if (!y && !kedi.dost && Math.hypot(O.x - kedi.g.position.x, O.z - kedi.g.position.z) < 1.8) y = kedi; if (y !== yakin) { yakin = y; const e = $('#eylem'); e.hidden = !y; if (y) e.textContent = 'E  ' + (y === kedi ? M().sev : `${y[kok.lang]}: ${M().incele}`); } }
  // hareketli dünya
  kubbe.rotation.y = Math.sin(t * .12) * .9 + .5; vinc.rotation.y = Math.sin(t * .22) * 1.1; tekne.position.y = -.9 + Math.sin(t * 1.3) * .08; tekne.rotation.set(Math.sin(t * 1.1) * .04, .25, Math.sin(t * .9) * .05); huzme.rotation.y = t * .55; ates.children.forEach((m, i) => m.scale.set(1, 1 + Math.sin(t * (9 + i * 3)) * .2, 1)); if (R() < dt * 9) toz.at(9.5 + r2(-.25, .25), .9, 12 + r2(-.25, .25), r2(-.2, .2), r2(1, 2), r2(-.2, .2), R() < .5 ? '#ffb03a' : '#ee6b2f', r2(.5, 1.3), 0);
  for (let i = 0; i < 2; i++) if (R() < dt * 45) { const a = r2(0, 6.283); su.at(Math.cos(a) * 1.35, 1.2, Math.sin(a) * 1.35, Math.cos(a) * 1.1, 2.6, Math.sin(a) * 1.1, R() < .5 ? '#d9f7f7' : '#8fdde2', .72, 9); }
  for (const b of bulutlar) { b.position.x += dt * .75; b.position.z += dt * .2; if (b.position.x > 46) { b.position.x = -44; b.position.z = r2(-24, 18); } }
  if (bocek.o.visible) { bocek.t.forEach((b, i) => { bocek.p[i * 3] = b[0] + Math.sin(t * .6 + b[3]) * 1.2; bocek.p[i * 3 + 1] = Math.sin(t * 2 + b[3] * 3) > -.3 ? b[1] + Math.sin(t + b[3]) * .3 : -99; bocek.p[i * 3 + 2] = b[2] + Math.cos(t * .5 + b[3]) * 1.2; }); bocek.o.geometry.attributes.position.needsUpdate = true; }
  if (sonAn) { const g = t - sonAn; noktalar.forEach((n, i) => { const f = sinir((g - .5 - i * .45) / .9, 0, 1), e = 1 - (1 - f) ** 3; n.visible = f > 0; n.position.y = kar(13, 6.15, e) + (f === 1 ? Math.sin(t * 1.6 + i) * .06 : 0); n.scale.setScalar(.4 + e * .6); if (f === 1 && !n.userData.p) { n.userData.p = true; patla(n.position.x, 6, n.position.z, 60, ['#ffd23f', '#fff', '#f38ba8', '#7ff0b0', '#8ec5ff'], 6, 6); } }); if (g > 1.6 && g < 9 && R() < dt * 3) patla(r2(-6, 6), r2(6, 9), r2(-6, 6), 34, [['#ffd23f', '#fff'], ['#f38ba8', '#fff'], ['#8ec5ff', '#7ff0b0']][Math.floor(R() * 3)], 5, 4.5); }
  toz.adim(dt); su.adim(dt);
  // kamera
  const son5 = sonAn && t - sonAn < 7, dar = innerWidth < 760; let hx = O.x, hy = O.y * .4 + 1, hz = O.z, hp = dar ? 17 : 19.5;
  if (durum === 'giris') { hp = dar ? 50 : 62; hy = 1.05; const k = dar ? 0 : innerWidth / olcek / hp * .2; hx -= SAG.x * k; hz -= SAG.z * k; if (dar) hy -= 1.6; }
  else if (son5) { hx = 1.5; hz = 1.5; hy = 3.2; hp = dar ? 20 : 25; }
  else if (gosterilen) { const y = gosterilen; hx = kar(y.bx, y.x, .45); hz = kar(y.bz, y.z, .45); hy = 2.6; hp = dar ? 17 : 24; const k = dar ? 0 : innerWidth / olcek / hp * .16; hx += SAG.x * k; hz += SAG.z * k; if (dar) hy -= 5; }
  const f = 1 - Math.exp(-dt * (durum === 'giris' ? 50 : 4.2)); odak.x = kar(odak.x, hx, f); odak.y = kar(odak.y, hy, f); odak.z = kar(odak.z, hz, f); ppu = kar(ppu, hp, 1 - Math.exp(-dt * (durum === 'giris' ? 50 : 2.8)));
}
function tozAt(n) { for (let i = 0; i < n; i++) toz.at(O.x + r2(-.2, .2), O.y + .08, O.z + r2(-.2, .2), r2(-1, 1), r2(.4, 1.3), r2(-1, 1), '#e8d5ad', r2(.25, .5), 3); }
const gecis = []; // normal geçişi için malzeme listesi
function ciz() {
  // kamerayı piksel ızgarasına oturt, artanı tuvali kaydırarak telafi et
  const a = odak.dot(SAG), b = odak.dot(UST), da = a - Math.round(a * ppu) / ppu, db = b - Math.round(b * ppu) / ppu;
  kamera.left = -W / 2 / ppu; kamera.right = W / 2 / ppu; kamera.top = H / 2 / ppu; kamera.bottom = -H / 2 / ppu; kamera.updateProjectionMatrix(); kamera.position.copy(odak).addScaledVector(SAG, -da).addScaledVector(UST, -db).addScaledVector(BAK, 80); kamera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(SAG, UST, BAK)); kamera.updateMatrixWorld(); oyuncuG.value.set(O.x, O.y + .95, O.z).applyMatrix4(kamera.matrixWorldInverse); ayakY.value = O.y;
  tuval.style.transform = `translate(${(-1 - da * ppu) * olcek}px,${(-1 + db * ppu) * olcek}px)`;
  gl.setRenderTarget(hedefRT); gl.setClearColor('#1c5a78', 1); gl.render(sahne, kamera);
  for (const g of gecis) { g.v = g.o.visible; if (g.gizli) g.o.visible = false; else g.o.material = g.m; } gl.shadowMap.autoUpdate = false; gl.setRenderTarget(normalRT); gl.setClearColor('#8080ff', 1); gl.render(sahne, kamera); gl.shadowMap.autoUpdate = true; for (const g of gecis) { g.o.visible = g.v; g.o.material = g.k; }
  gl.setRenderTarget(null); gl.render(sonSahne, sonKamera);
  if (durum !== 'giris') for (const y of YER) { v3.set(y.x, 2.7, y.z).project(kamera); const x = (v3.x + 1) / 2 * innerWidth, k = (1 - v3.y) / 2 * innerHeight, g = Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && durum === 'oyun' && k > 110 && y !== yakin; y.e.style.opacity = g ? 1 : 0; if (g) y.e.style.transform = `translate(${Math.round(x)}px,${Math.round(k)}px) translate(-50%,-100%)`; }
}
sahne.traverse(o => { if (o.isMesh || o.isPoints) gecis.push({ o, k: o.material, gizli: !!o.userData.gizli, m: o.userData.bayrak || normalM }); });
boyut(); isik(gun); yaz();
let kareler = 0; const dongu = z => { const dt = Math.min(.05, (z - sonZ) / 1000 || .016); sonZ = z; if (!$('#cv').open) { guncelle(dt); ciz(); kareler++; } requestAnimationFrame(dongu); };
if (sakin) bulutlar.forEach(b => { b.visible = false; });
document.fonts.load('600 20px "Jersey 15"').catch(() => {}).finally(() => { $('#basla').disabled = false; yaz(); requestAnimationFrame(dongu); });
if (location.hostname === 'localhost') window.OYUN = { O, YER, gl, guncelle, ciz, kedi, caylar, kare: () => kareler, durum: () => ({ durum, sayi, cay, gece, gun }), saat: g => { gun = g; } };
