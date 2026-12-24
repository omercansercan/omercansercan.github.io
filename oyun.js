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
const ETK = [
  { id: 'balik', tr: 'Balık tut', en: 'Fishing', x: 35.2, z: -3, r: 1.7, is: { tr: 'Oltayı at', en: 'Cast the line' } },
  { id: 'futbol', tr: 'Futbol', en: 'Football', x: 15, z: 7.4 },
  { id: 'yaris', tr: 'Sahil yarışı', en: 'Beach race', x: 0, z: 23.4, r: 2, is: { tr: 'Yarışı başlat', en: 'Start the race' } },
  { id: 'piyano', tr: 'Dev piyano', en: 'Giant piano', x: -.4, z: 12.2 },
  { id: 'balon', tr: 'Balon turu', en: 'Balloon ride', x: 0, z: -11, r: 2.7, is: { tr: 'Balona bin', en: 'Board the balloon' } }
], KOSE = { id: 'wisconsin', tr: 'Wisconsin', en: 'Wisconsin', x: 15.6, z: 16.6, bx: 12.9, bz: 15.6, h: 4, r: 2.3, is: { tr: 'Wisconsin: incele', en: 'Wisconsin: inspect' } }, HEP = [...YER, KOSE, ...ETK];
const METIN = {
  tr: { basla: 'Oyna', gorev: n => n < 5 ? 'Meydandaki O, noktalarını kaybetmiş. CV sayfalarını bul, geri gelsinler.' : 'Ö tamamlandı! Gezdiğin için teşekkürler.', ilk: 'Binaların önündeki sayfaları topla.', cay: 'Çaylar bitti! Artık çok daha hızlı koşuyorsun.', sayfa: 'Sayfa', cayad: 'Çay', etkad: 'Etkinlik', hepsi: 'Beş etkinliği de bitirdin. Ada artık senin!', bekle: 'Bekle', bekle2: 'Şamandıra batınca hemen çek!', cek: 'Çek', kacti: 'Kaçtı! Bir daha dene.', erken: 'Çok erken çektin.', tuttun: (b, n) => `${b} tuttun! Toplam ${n}.`, sn: 'sn', halka: 'Sahilden git, sarı halkaların hepsinden geç.', bitti: (s, r, y) => y ? `${s} saniye, yeni rekor!` : `${s} saniye. Rekorun ${r}.`, sureb: 'Süre doldu, bir daha dene.', ucus: 'Ada buradan daha güzel.', kurtardi: 'Kaleci kurtardı!', gol: n => `GOOOL! Toplam ${n}.`, sesac: 'Sesi kapat', seskapa: 'Sesi aç', incele: 'incele', sev: 'Kediyi sev', kedi: 'Kedi artık seninle geziyor.', kapat: 'Devam et' },
  en: { basla: 'Play', gorev: n => n < 5 ? 'The O in the square has lost its dots. Find the CV pages to bring them back.' : 'The Ö is complete! Thanks for walking around.', ilk: '', cay: 'All the tea is gone! You run much faster now.', sayfa: 'Pages', cayad: 'Tea', etkad: 'Activities', hepsi: 'All five activities done. The island is yours!', bekle: 'Wait', bekle2: 'Pull as soon as the float dips!', cek: 'Pull', kacti: 'It got away! Try again.', erken: 'Too early.', tuttun: (b, n) => `You caught: ${b}! Total ${n}.`, sn: 's', halka: 'Follow the beach and run through every yellow ring.', bitti: (s, r, y) => y ? `${s} seconds, a new record!` : `${s} seconds. Your record is ${r}.`, sureb: 'Out of time, try again.', ucus: 'The island looks even better from here.', kurtardi: 'Saved!', gol: n => `GOAL! Total ${n}.`, sesac: 'Sound off', seskapa: 'Sound on', incele: 'inspect', sev: 'Pet the cat', kedi: 'The cat is coming with you.', kapat: 'Carry on' }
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
  uniforms: { r: { value: hedefRT.texture }, n: { value: normalRT.texture }, d: { value: normalRT.depthTexture }, b: { value: null }, px: { value: new T.Vector2() }, pu: { value: 30 }, gece: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D r,n,d,b;uniform vec2 px;uniform float gece,pu;
  float D(vec2 o){return texture2D(d,u+o*px).r*159.;}
  float bayer(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);return fract((p.x*2.+p.y*3.+a*5.)/16.);}
  void main(){
    vec3 c=texture2D(r,u).rgb;vec4 N=texture2D(n,u);float d0=D(vec2(0.));float de=0.,ne=0.;
    if(N.a>.5&&d0<150.){
      for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);
        vec4 M=texture2D(n,u+o*px);if(M.a<.5)continue;float f=D(o)-d0;de=max(de,step(.5,f));
        vec3 q=N.rgb-M.rgb;ne=max(ne,step(.12,length(q))*step(0.,dot(q,vec3(.6,1.,.4)))*step(f,.5)*step(-.3,f));}
      // köşe ve temas gölgeleri
      vec3 nn=N.rgb*2.-1.;float oc=0.,a0=bayer(gl_FragCoord.xy)*6.28;
      for(int i=0;i<12;i++){float a=a0+float(i)*2.4,rr=(float(i)+.8)/12.*.8;vec2 o=vec2(cos(a),sin(a))*rr;
        float f=d0+dot(nn.xy,o)/max(nn.z,.25)-D(o*pu);oc+=smoothstep(.05,.28,f)*(1.-smoothstep(1.,2.,f));}
      c*=mix(vec3(1.),vec3(.42,.42,.56),min(1.,oc/12.*1.35));
    }
    c=mix(c,c*vec3(.32,.33,.44),de*.8);c+=c*ne*(1.-de)*.32;
    c+=texture2D(b,u).rgb*mix(.35,.95,gece);
    vec3 fz=max(c-.55,0.);c=min(c,.55)+.45*(1.-exp(-fz/.62)); // parlak yerler patlamasın
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c*vec3(.95,.98,1.08),c*vec3(1.04,1.01,.95),smoothstep(.05,.6,l));
    vec2 v=u-.5;c*=1.-dot(v,v)*.5;
    gl_FragColor=vec4(max(c,0.),1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb=floor(gl_FragColor.rgb*44.+bayer(gl_FragCoord.xy)*.9)/44.;
  }`, depthTest: false, depthWrite: false
});
const parM = new T.ShaderMaterial({ uniforms: { t: { value: null }, yon: { value: new T.Vector2() }, esik: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform vec2 yon;uniform float esik;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)/7.);vec3 c=min(texture2D(t,u+yon*float(i)).rgb,vec3(3.));if(esik>0.)c*=smoothstep(esik,esik+.5,max(c.r,max(c.g,c.b)));s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}', depthTest: false, depthWrite: false });
const pRT = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
const sonSahne = new T.Scene(), sonKamera = new T.Camera(), perde = new T.Mesh(new T.PlaneGeometry(2, 2), son); perde.frustumCulled = false; sonSahne.add(perde);
const gecir = (m, rt) => { perde.material = m; gl.setRenderTarget(rt); gl.render(sonSahne, sonKamera); };
function parilti() { const p = parM.uniforms, w = pRT[0].width, h = pRT[0].height; let k = hedefRT; for (const [i, c] of [[0, 1], [1, 2.6]]) { p.t.value = k.texture; p.esik.value = i ? 0 : kar(1.25, .55, son.uniforms.gece.value); p.yon.value.set(c / w, 0); gecir(parM, pRT[0]); p.t.value = pRT[0].texture; p.esik.value = 0; p.yon.value.set(0, c / h); gecir(parM, pRT[1]); k = pRT[1]; if (!i) { p.t.value = k.texture; p.yon.value.set(2.6 / w, 0); gecir(parM, pRT[0]); p.t.value = pRT[0].texture; p.yon.value.set(0, 2.6 / h); gecir(parM, pRT[1]); break; } } son.uniforms.b.value = pRT[1].texture; }
let kalite = 0; const dar = () => innerWidth < 760;
function boyut() {
  const o = devicePixelRatio || 1; olcek = (Math.max(2, Math.round(innerHeight * o / 520)) + kalite) / o;
  W = Math.ceil(innerWidth / olcek) + 2; H = Math.ceil(innerHeight / olcek) + 2;
  gl.setSize(W, H, false); hedefRT.setSize(W, H); normalRT.setSize(W, H); pRT.forEach(p => p.setSize(W >> 2, H >> 2)); son.uniforms.px.value.set(1 / W, 1 / H);
  tuval.style.width = W * olcek + 'px'; tuval.style.height = H * olcek + 'px';
}
addEventListener('resize', boyut);

// ============ Malzemeler ============
const basamak = new T.DataTexture(new Uint8Array([58, 104, 150, 196, 230, 255, 255, 255]), 8, 1, T.RedFormat); basamak.minFilter = basamak.magFilter = T.NearestFilter; basamak.needsUpdate = true;
const zaman = { value: 0 };
// karakterin önünü kapatan her şey, çevresinde noktalanarak saydamlaşır
const oyuncuG = { value: new T.Vector3() }, ayakY = { value: 0 };
const DELIK_V = 'varying vec3 vG;varying float vY;\n', DELIK_VS = '\nvG=(modelViewMatrix*vec4(position,1.)).xyz;vY=(modelMatrix*vec4(position,1.)).y;\n';
const DELIK_F = 'varying vec3 vG;varying float vY;uniform vec3 pG;uniform float pY;\n', DELIK_FS = '\n{float dl=length((vG.xy-pG.xy)*vec2(1.,.85));if(vG.z>pG.z+1.1&&vY>pY+.55&&dl<1.75){vec2 b=mod(floor(gl_FragCoord.xy),2.);if(dl<1.25||b.x==b.y)discard;}}\n';
const delik = s => { s.uniforms.pG = oyuncuG; s.uniforms.pY = ayakY; s.vertexShader = DELIK_V + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + DELIK_VS); s.fragmentShader = DELIK_F + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + DELIK_FS); };
// renk -> yüzey dokusu: 1 tuğla, 2 ahşap, 3 kiremit, 4 taş, 5 sıva
const TIP = {}; for (const [t, l] of [[1, '#b5533c #a84a35 #c46f4b'], [2, '#a87850 #96683f #8a5f3c #6b4a33 #9a7043 #c2925f #5d4030 #7a5236'], [3, '#c4573f #b34c37 #cf6148 #3d4d59 #4b5d6a #5d7f99'], [4, '#b9ae97 #cfc5ae #9aa3ab #b7bfc5 #8b8f92 #a8a69c #c9c3b2 #d6cfba #e2dcc9 #9a9d9c'], [5, '#e6d3ab #e9edf0 #dfe5e9 #bdbbb0 #cbc9be #f6efe2 #d8432f #7fa3bb']]) for (const c of l.split(' ')) TIP[c] = t;
const basan = { value: new T.Vector3() };
const kati = new T.MeshToonMaterial({ vertexColors: true, gradientMap: basamak });
kati.onBeforeCompile = s => { delik(s);
  s.vertexShader = 'attribute float tip;varying float vT;varying vec3 vL,vNo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vNo=normal;vT=tip;');
  s.fragmentShader = 'varying float vT;varying vec3 vL,vNo;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 an=abs(vNo);vec2 q=an.y>.6?vL.xz:(an.x>an.z?vL.zy:vL.xy);q+=.003;float f=1.;
    if(vT>4.5)f=.93+.1*hs(floor(q*vec2(3.,5.)))+(hs(floor(q*18.))>.965?-.12:0.);
    else if(vT>3.5){float s=floor(q.y/.36);vec2 b=vec2(q.x/.78+mod(s,2.)*.5,q.y/.36),g=fract(b);f=(g.x<.05||g.y<.1)?.78:.92+.16*hs(floor(b));}
    else if(vT>2.5){float s=floor(q.y/.24);vec2 b=vec2(q.x/.3+mod(s,2.)*.5,q.y/.24),g=fract(b);f=(.8+.26*g.y)*(.92+.18*hs(floor(b)))*(g.x<.1?.82:1.);}
    else if(vT>1.5)f=.82+.24*hs(vec2(floor(q.y*13.),floor(q.x*1.3)))+(hs(floor(q*vec2(5.,26.)))>.9?-.14:0.);
    else if(vT>.5){float s=floor(q.y/.17);vec2 b=vec2(q.x/.44+mod(s,2.)*.5,q.y/.17),g=fract(b);f=(g.x<.08||g.y<.17)?.7:.88+.26*hs(floor(b));}
    diffuseColor.rgb*=f*(.955+.09*hs(floor(q*20.)+floor(vL.y*20.))); }`);
};
const normalM = new T.MeshNormalMaterial(); normalM.onBeforeCompile = delik;
const pencereM = new T.MeshBasicMaterial({ color: '#4f86a8' }), sariM = new T.MeshToonMaterial({ color: '#ffd23f', emissive: '#a86f00', gradientMap: basamak });
const dokuYap = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; };
const bayrakM = (map, es) => new T.ShaderMaterial({ uniforms: { m: { value: map }, pG: oyuncuG, pY: ayakY, zt: zaman, uO: basan }, vertexShader: DELIK_V + 'uniform float zt;uniform vec3 uO;varying vec2 u;void main(){u=uv;vec3 transformed=position;' + es + DELIK_VS + 'gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}', fragmentShader: DELIK_F + 'varying vec2 u;uniform sampler2D m;void main(){' + DELIK_FS + 'if(texture2D(m,u).a<.5)discard;gl_FragColor=vec4(.5,.5,1.,0.);}' });

// ============ Parça birleştirici ============
class Yapi {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; }
  ekle(g, renk, m) { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m); const c = C(renk); this.p.push(...g.attributes.position.array); this.n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { this.c.push(c.r, c.g, c.b); this.t.push(TIP[renk] || 0); } return this; }
  mat(x, y, z, rx = 0, ry = 0, rz = 0) { return new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)); }
  kutu(x, y, z, w, h, d, renk, ry = 0, rx = 0, rz = 0) { return this.ekle(new T.BoxGeometry(w, h, d), renk, this.mat(x, y + h / 2, z, rx, ry, rz)); } // y: taban
  sil(x, y, z, r1, r2, h, renk, s = 10) { return this.ekle(new T.CylinderGeometry(r1, r2, h, s), renk, this.mat(x, y + h / 2, z)); }
  top(x, y, z, r, renk, d = 1) { return this.ekle(new T.IcosahedronGeometry(r, d), renk, this.mat(x, y, z)); }
  bitir(m = kati, golge = true) { const g = new T.BufferGeometry(); for (const [k, v] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new T.Float32BufferAttribute(v, 3)); while (this.t.length < this.p.length / 3) this.t.push(0); g.setAttribute('tip', new T.Float32BufferAttribute(this.t, 1)); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = golge; return o; }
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
const zemin = dokuYap(innerWidth < 760 ? 1024 : 2048, innerWidth < 760 ? 1024 : 2048, (c, w) => {
  const bol = w / 64, cizgi = (x, z) => { const L = .06, k = (a, b) => Math.abs(a - b) < L; if (x < 11.55 || x > 18.45 || z < 2.2 || z > 8.9) return false; return k(x, 11.6) || k(x, 18.4) || k(z, 2.3) || k(z, 8.8) || ((k(x, 12.8) || k(x, 17.2)) && z < 4.7) || (k(z, 4.7) && x > 12.8 && x < 17.2) || k(Math.hypot(x - 15, z - 8.8), 1.3) || Math.hypot(x - 15, z - 6) < .1; };
  const im = c.createImageData(w, w), cim = ['#4f8f3f', '#5a9c45', '#67aa4b', '#76b653'].map(hx), kum = ['#dcc084', '#e6cd93', '#eed9a4'].map(hx), yol = ['#b98f5e', '#c69c69', '#d0a875'].map(hx), tas = ['#a9a594', '#b9b5a3', '#c6c2b0'].map(hx), derz = hx('#8d8978');
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const x = i / bol - 32, z = j / bol - 32, r = Math.hypot(x, z); if (r > 31) continue; const a = Math.atan2(z, x), n = gurultu(x * .32, z * .32) * .65 + gurultu(x * 1.5 + 9, z * 1.5) * .35, h = oz(i, j);
    let k = cim[sinir(Math.floor(n * 5.2 - .8 + (h - .5) * .9), 0, 3)];
    const y = yolU(x, z) + (gurultu(x * 1.8, z * 1.8) - .5) * .75;
    if (y < 0) k = yol[Math.floor(sinir(n * 3 + (h - .5), 0, 2.9))]; else if (y < .14) k = cim[0];
    if (x > 11.3 && x < 18.7 && z > 1 && z < 9.1 && y > .14) { k = Math.floor((z + 1) / 1.1) % 2 ? cim[2] : cim[1]; if (h > .9) k = cim[3]; if (cizgi(x, z)) k = [238, 242, 226]; }
    if (r < 5.1) { const s = Math.floor(r / .85), t = Math.floor((a + 3.2) * (s + 1) * 1.1 + s * .5), fr = (r / .85) % 1, ft = ((a + 3.2) * (s + 1) * 1.1 + s * .5) % 1; k = fr < .09 || ft < .05 ? derz : tas[Math.floor(oz(s, t) * 3)]; }
    if (r > cimR(a) - .02) k = kum[Math.floor(sinir(n * 3 + (h - .5) * .8, 0, 2.9))];
    const g = .965 + .07 * oz(j, i + 7); im.data.set([k[0] * g, k[1] * g, k[2] * g, 255], (j * w + i) * 4);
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
const yukseklik = (x, z) => piyanoda(x, z) ? .09 : iskelede(x, z) ? .06 : Math.hypot(x, z) < cimR(Math.atan2(z, x)) ? 0 : -.28;

const ADACIK = [[39, -21, 3.4], [-38, 17, 4], [27, 33, 3], [-33, -28, 3.6]];
const suM = new T.ShaderMaterial({
  uniforms: { t: zaman, gece: { value: 0 }, derin: { value: C('#1f6f92') }, sig: { value: C('#4fb8bd') }, kopuk: { value: C('#eafcf6') }, ad: { value: ADACIK.map(a => V(...a)) } },
  vertexShader: 'varying vec2 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `varying vec2 w;uniform float t,gece;uniform vec3 derin,sig,kopuk,ad[4];
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float g(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float ag(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);float k=h(i+o)*6.28+t*.7;vec2 q=o+.5+.36*vec2(cos(k),sin(k*1.3))-f;float m=dot(q,q);if(m<a){b=a;a=m;}else if(m<b)b=m;}return sqrt(b)-sqrt(a);}
  void main(){vec2 p=floor(w*22.)/22.;float a=atan(p.y,p.x);float d=length(p)-(26.7+1.6*sin(3.*a+.5)+1.1*sin(5.*a+2.)+.6*sin(9.*a));
    for(int i=0;i<4;i++)d=min(d,length(p-ad[i].xy)-ad[i].z-.35);
    float n=g(p*.55+t*.12)*.6+g(p*1.4-t*.18)*.4;float e=d+(n-.5)*2.6;
    vec3 c=mix(sig*1.12,derin,floor(clamp(e/11.,0.,1.)*9.)/9.);
    c=mix(c,vec3(.86,.77,.55)*(1.-gece*.65),.42*(1.-smoothstep(.1,1.9,e))); // sığda kum görünür
    float k=ag(p*.62+n*.5);c+=sig*step(k,.07)*(.42*(1.-smoothstep(1.,9.,d))+.07);
    c*=.95+.1*g(p*.18-t*.05);
    float dalga=fract(d*.36-t*.15+(n-.5)*.7);c=mix(c,kopuk,step(.93,dalga)*step(d,6.)*step(.36,n)*(1.-d/8.));
    float kf=d+(n-.5)*.8+sin(t*.9+a*6.)*.14;c=mix(c,kopuk,step(kf,.3));c=mix(c,kopuk,step(kf,.62)*step(.55,g(p*5.+t*.3))*.7);
    float par=g(vec2((p.x-p.y)*.75,(p.x+p.y)*3.2)+vec2(t*.2,t*.12));c=mix(c,kopuk,step(.9,par)*.2);
    float pr=h(floor(p*9.)+floor(t*2.5));c+=step(.9982,pr)*mix(vec3(1.),vec3(.6,.75,1.),gece)*.9*step(1.,d);
    gl_FragColor=vec4(c,1.);}`
});

{ const s = new T.Mesh(new T.PlaneGeometry(260, 260), suM); s.rotation.x = -Math.PI / 2; s.position.y = -.85; sahne.add(s); }

// ============ Yaprak ve çimen: kameraya dönük piksel parçaları ============
const yaprakD = dokuYap(32, 32, c => { const s = ['#a9a9a9', '#c9c9c9', '#e6e6e6', '#ffffff']; for (let i = 0; i < 34; i++) { const a = rnd(6.283), r = Math.sqrt(rnd()) * 11, x = 16 + Math.cos(a) * r | 0, y = 16 + Math.sin(a) * r | 0; c.fillStyle = s[Math.min(3, Math.floor(i / 9 + (y < 14 ? .6 : 0)))]; c.fillRect(x - 2, y - 1, 5, 2); c.fillRect(x - 1, y - 2, 3, 4); } });
const cimenD = dokuYap(24, 20, c => { for (const [x, h, e] of [[2, 9, -1], [5, 15, 1], [8, 11, -1], [11, 19, 1], [14, 14, 1], [17, 17, -1], [20, 10, 1]]) for (let k = 0; k < h; k++) { const f = k / h; c.fillStyle = f > .75 ? '#ffffff' : f > .4 ? '#dedede' : '#b4b4b4'; c.fillRect(x + Math.round(f * f * 2.4 * e), 19 - k, f > .55 ? 1 : 2, 1); } });
const esinti = (g, s) => `float sl=(sin(zt*1.7+position.x*.6+position.z*.4)+.5*sin(zt*3.1+position.x*1.7))*${s.toFixed(3)}*${g ? '1.' : 'uv.y'};transformed.x+=sl;transformed.z-=sl;` + (g ? '' : 'vec2 di=position.xz-uO.xz;float it=max(0.,1.-length(di)/.95)*uv.y*step(uO.y,.6);transformed.xz+=normalize(di+.001)*it*.42;transformed.y-=it*.2;');
class Serpme {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  ekle(m, w, h, nrm, renk, alt = false) { const x = SAG.clone().multiplyScalar(w / 2), y = (alt ? V(0, 1.2, 0) : UST.clone()).multiplyScalar(h / 2), c = C(renk); const a = alt ? 0 : -1, b = alt ? 2 : 1, t = rnd() < .5 ? -1 : 1; for (const [i, j] of [[-1, a], [1, a], [1, b], [-1, a], [1, b], [-1, b]]) { this.p.push(m.x + x.x * i + y.x * j, m.y + x.y * i + y.y * j, m.z + x.z * i + y.z * j); this.n.push(nrm.x, nrm.y, nrm.z); this.c.push(c.r, c.g, c.b); this.u.push((i * t + 1) / 2, j === b ? 1 : 0); } }
  bitir(doku, golge, salla) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    const m = new T.MeshToonMaterial({ map: doku, alphaTest: .5, vertexColors: true, gradientMap: basamak });
    m.onBeforeCompile = s => { delik(s); s.uniforms.zt = zaman; s.uniforms.uO = basan; s.vertexShader = 'uniform float zt;uniform vec3 uO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + esinti(golge, salla)); };
    m.customProgramCacheKey = () => 'serpme' + golge;
    const o = new T.Mesh(g, m); o.castShadow = golge; o.receiveShadow = true; o.userData.bayrak = bayrakM(doku, esinti(golge, salla)); return o;
  }
}
const yapraklar = new Serpme(), cimenler = new Serpme(), doga = new Yapi();
const YESIL = ['#3f8a45', '#4c9a49', '#5bab50'], KOYU = ['#2c6b4c', '#357a52', '#418a58'], PEMBE = ['#e58aa6', '#f0a3b8', '#f7bccb'], TURUNCU = ['#d9792f', '#e5923b', '#efab4c'];
function agac(x, z, s = 1, pal = YESIL) {
  doga.sil(x, -.1, z, .2 * s, .32 * s, 2 * s, '#6b4a33', 7); doga.kutu(x + .28 * s, 1.35 * s, z, .7 * s, .16 * s, .16 * s, '#6b4a33', .4, 0, .6);
  const yumak = [[0, 3.3, 0, 1.25], [.95, 2.7, .2, .9], [-.85, 2.75, .35, .92], [.15, 2.65, .95, .88], [-.1, 2.8, -.9, .9], [.1, 4.15, -.1, .8]];
  for (const [a, b, c, r] of yumak) { const m = V(x + a * s, b * s, z + c * s), R = r * s; doga.top(m.x, m.y, m.z, R * .72, pal[0]);
    for (let i = 0; i < 52; i++) { const n = V(rnd(-1, 1), rnd(-.75, 1), rnd(-1, 1)).normalize(); if (n.dot(BAK) < -.35) continue; const q = m.clone().addScaledVector(n, R * .84); const N = n.clone().add(V(a * .5, (b - 2.9) * .5 + .15, c * .5)).normalize(); yapraklar.ekle(q, .68 * s, .68 * s, N, pal[n.y > .45 ? 2 : n.y > -.1 ? 1 : 0]); } }
  daire(x, z, .5 * s);
}
function cam(x, z, s = 1) { doga.sil(x, -.1, z, .16 * s, .24 * s, 1.1 * s, '#5d4030', 7); for (let k = 0; k < 4; k++) { const y = (1 + k * .85) * s, r = (1.45 - k * .33) * s; doga.sil(x, y, z, .08, r * .86, 1.25 * s, KOYU[0], 8); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + k, n = V(Math.cos(a), .45, Math.sin(a)).normalize(); if (n.dot(BAK) < -.3) continue; yapraklar.ekle(V(x + Math.cos(a) * r * .8, y + .22 * s, z + Math.sin(a) * r * .8), .72 * s, .6 * s, n, KOYU[1 + (i + k) % 2]); } } daire(x, z, .45 * s); }
[[-20, -11, 1.15], [-12.5, -14.5, 1], [-1, -18.5, 1.2], [14.5, -14, 1.1], [-20.5, 3, 1.1], [-19, 16, 1], [3, 19.5, 1.15], [21.6, 3.6, .9], [-4, 18, .95]].forEach(([x, z, s], i) => agac(x, z, s, i % 5 === 3 ? PEMBE : i % 5 === 1 ? TURUNCU : YESIL));
agac(9.4, 3.4, .85, PEMBE); agac(-6.2, 5.4, .9, PEMBE); agac(-5.6, -6.8, .8);
[[-17, -13, 1], [-14.5, -17, 1.2], [-3, -21, 1.1], [13, -18.5, 1.15], [-22, -3, 1], [-8, 20, 1.1], [10, 19, 1], [-21, 9, 1.1]].forEach(a => cam(...a));

// ============ Binalar (yerel: ön yüz +z) ============
const isiklar = [];
function bina(x, z, ry, f) { const g = new T.Group(), y = new Yapi(), p = new Yapi(); f(y, p, g); g.add(y.bitir()); if (p.p.length) { const m = p.bitir(pencereM, false); g.add(m); } g.position.set(x, 0, z); g.rotation.y = ry; sahne.add(g); return g; }
const lamba = (x, y, z, r = 9, g = 26) => { const l = new T.PointLight('#ffb35c', 0, r, 1.6); l.position.set(x, y, z); l.userData.g = g; sahne.add(l); isiklar.push(l); };
const pencere = (y, p, x, a, z, w = .8, h = 1.1) => { y.kutu(x, a - .1, z, w + .22, h + .2, .12, '#f4ead2'); p.kutu(x, a, z + .05, w, h, .08, '#ffffff'); y.kutu(x, a, z + .1, .07, h, .05, '#f4ead2'); y.kutu(x, a + h / 2 - .03, z + .1, w, .07, .05, '#f4ead2'); y.kutu(x, a - .2, z + .1, w + .35, .12, .22, '#d8c9a6'); };

// Gazi Üniversitesi amblemi, piksel çizim
const gaziD = dokuYap(96, 96, c => {
  const d = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(48, 48, r, 0, 7); c.fill(); };
  d(48, '#2b2a6b'); d(46, '#ffffff'); d(43.5, '#2f2f73'); d(36, '#2a4a80'); d(28.5, '#ffffff'); d(27, '#a9d5f5');
  c.fillStyle = '#ffffff'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const yazi = 'GAZİ ÜNİVERSİTESİ'; [...yazi].forEach((h, i) => { const a = (i / (yazi.length - 1) - .5) * 3.5; c.save(); c.translate(48 + Math.sin(a) * 36, 48 - Math.cos(a) * 36); c.rotate(a); c.fillText(h, 0, 0); c.restore(); });
  c.fillStyle = '#b9c8f0'; [...'1926'].forEach((h, i) => { const a = (1.5 - i) * .2; c.save(); c.translate(48 + -Math.sin(a) * 36, 48 + Math.cos(a) * 36); c.rotate(a); c.fillText(h, 0, 0); c.restore(); });
  c.strokeStyle = '#0f2f5c'; c.lineCap = c.lineJoin = 'round'; c.setTransform(.156, 0, 0, .156, -6.6, -4.6); c.lineWidth = 23;
  c.beginPath(); c.moveTo(352, 240); c.bezierCurveTo(350, 200, 270, 225, 240, 280); c.bezierCurveTo(220, 330, 280, 325, 350, 240); c.bezierCurveTo(310, 330, 290, 440, 235, 465); c.bezierCurveTo(200, 460, 250, 380, 350, 310);
  c.bezierCurveTo(360, 280, 385, 280, 385, 290); c.bezierCurveTo(350, 300, 350, 325, 388, 290); c.lineTo(392, 312); c.lineTo(412, 288); c.lineTo(436, 290); c.lineTo(418, 318); c.bezierCurveTo(450, 320, 425, 365, 405, 365); c.moveTo(430, 325); c.lineTo(466, 290); c.lineTo(470, 304); c.stroke();
  c.fillStyle = '#0f2f5c'; c.fillRect(476, 240, 26, 26);
}); gaziD.generateMipmaps = true; gaziD.minFilter = T.LinearMipmapLinearFilter; gaziD.anisotropy = 4;
// Eğitim: sütunlu fakülte
bina(-16, -4, Math.PI / 2, (y, p, g) => {
  y.ekle(new T.CylinderGeometry(1.02, 1.02, .16, 28), '#f7eeda', y.mat(0, 5.4, 3.27, Math.PI / 2, 0, 0));
  { const m = new T.MeshToonMaterial({ map: gaziD, gradientMap: basamak }); m.onBeforeCompile = delik; const a = new T.Mesh(new T.CircleGeometry(.94, 28), m); a.position.set(0, 5.4, 3.37); g.add(a); }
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
const cimRenk = ['#4c8c3e', '#5a9e47', '#6db052', '#7fc05c'], cicek = ['#ffffff', '#ffd23f', '#f38ba8', '#8ec5ff'];
// ============ Ada süsleri ve etkinlik alanları ============
function cali(x, z, s = 1, pal = YESIL, cicekli = true) { for (const [a, c, r] of [[0, 0, .62], [.5, .2, .46], [-.45, .25, .48]]) { doga.top(x + a * s, .3 * s, z + c * s, r * s * .8, pal[0]); for (let i = 0; i < 16; i++) { const n = V(rnd(-1, 1), rnd(-.1, 1), rnd(-1, 1)).normalize(); if (n.dot(BAK) < -.2) continue; const q = V(x + a * s, .32 * s, z + c * s).addScaledVector(n, r * s * .85); yapraklar.ekle(q, .5 * s, .5 * s, n, pal[n.y > .5 ? 2 : 1]); if (cicekli && rnd() < .22) doga.kutu(q.x + n.x * .12, q.y + .06, q.z + n.z * .12, .11, .11, .11, sec(cicek)); } } daire(x, z, .5 * s); }
[[-12.4, -8.2], [-12.4, .3], [-2.6, -13.5], [12.7, -14.2], [15.2, -10], [15.6, -5.3], [-9.6, 7], [6.6, 1.2], [-5.2, -3.6]].forEach(([x, z], i) => cali(x, z, .95, i % 3 === 1 ? KOYU : YESIL));
const ampulM = new T.MeshBasicMaterial({ color: '#fff' });
{ const y = new Yapi(), a = new Yapi(); // meydan ışıkları
  for (const [p, q] of [[[4.9, 2.6], [2.2, -5.4]], [[4.9, 2.6], [-2.6, 5.2]], [[-2.6, 5.2], [-5, 1.6]]]) { const n = Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / .55), k = i => { const f = i / n; return V(kar(p[0], q[0], f), 3.05 - Math.sin(f * Math.PI) * .75, kar(p[1], q[1], f)); }; for (let i = 0; i < n; i++) { const u = k(i), v = k(i + 1), o = u.clone().add(v).multiplyScalar(.5), m = new T.Matrix4().lookAt(u, v, V(0, 1, 0)); m.setPosition(o); y.ekle(new T.BoxGeometry(.03, .03, u.distanceTo(v)), '#2b3238', m); if (i) a.kutu(u.x, u.y - .17, u.z, .13, .16, .13, '#fff'); } }
  // çay ocağı, şemsiyeli masalar
  y.kutu(12.5, 0, -7.6, 2.7, 1, 1.5, '#8a5f3c'); y.kutu(12.5, 1, -7.6, 2.95, .1, 1.75, '#c2925f'); for (const i of [-1, 1]) for (const j of [-1, 1]) y.kutu(12.5 + i * 1.28, 1.1, -7.6 + j * .66, .1, 1.4, .1, '#6b4a33'); for (let i = 0; i < 8; i++) y.kutu(11.1 + i * .4, 2.5, -7.6, .4, .14, 2.3, i % 2 ? '#fff6e4' : '#c93a2e', 0, .12); y.sil(12, 1.1, -7.6, .2, .24, .4, '#b9c0c6', 10); y.sil(12, 1.5, -7.6, .12, .16, .22, '#dfe4e8', 10); y.kutu(12.8, 1.1, -7.3, .5, .14, .3, '#f6efe2'); kutuEngel(12.5, -7.6, 2.9, 1.7);
  for (const [x, z, r] of [[15.6, -7.4, '#2f8f86'], [10.2, -6.2, '#c93a2e']]) { y.sil(x, 0, z, .3, .34, .08, '#5b6770', 10); y.sil(x, 0, z, .045, .045, 2.2, '#f6efe2', 6); y.sil(x, .68, z, .58, .58, .07, '#c2925f', 14); for (let i = 0; i < 8; i++) y.ekle(new T.ConeGeometry(1.25, .5, 1, 1, false, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#fff6e4' : r, y.mat(x, 2.35, z)); for (const a of [.6, 2.7, 4.8]) { y.sil(x + Math.cos(a) * .95, 0, z + Math.sin(a) * .95, .2, .17, .42, '#a87850', 8); } y.sil(x + .2, .75, z + .1, .07, .05, .14, '#c2411f', 8); daire(x, z, .55); }
  // banklar
  for (const [x, z, r] of [[-4.2, -5.2, .9], [6.2, -3.2, -1.1], [-6.6, 3.4, 1.9]]) { const m = new T.Matrix4().makeRotationY(r).setPosition(x, 0, z), b = (...k) => { const t = new Yapi(); t.kutu(...k); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(t.n, 3)); y.ekle(g, k[6], m); }; for (let i = 0; i < 3; i++) b(0, .4, -.18 + i * .17, 1.5, .06, .14, '#a87850'); for (let i = 0; i < 2; i++) b(0, .6 + i * .2, -.32, 1.5, .14, .06, '#a87850'); for (const i of [-1, 1]) b(i * .6, 0, -.05, .1, .42, .5, '#3c4a54'); daire(x, z, .6); }
  // futbol sahası: kale
  for (const i of [-1, 1]) { y.kutu(15 + i * 1.7, 0, 2.3, .13, 1.85, .13, '#fbf6ea'); y.kutu(15 + i * 1.7, 0, 1.2, .08, 1.2, .08, '#cfd6da'); daire(15 + i * 1.7, 2.3, .07); y.ekle(new T.BoxGeometry(.06, .06, 1.28), '#cfd6da', y.mat(15 + i * 1.7, 1.52, 1.75, -.5)); } y.kutu(15, 1.8, 2.3, 3.53, .13, .13, '#fbf6ea'); y.kutu(15, 1.15, 1.2, 3.4, .06, .06, '#cfd6da'); for (let i = 0; i < 15; i++) y.kutu(13.35 + i * .235, 0, 1.2, .03, 1.16, .03, '#e6ebee'); for (let i = 0; i < 5; i++) y.kutu(15, .1 + i * .24, 1.2, 3.4, .03, .03, '#e6ebee'); kutuEngel(15, 1.1, 3.5, .2);
  for (const [i, j] of [[11.6, 2.3], [18.4, 2.3], [11.6, 8.8], [18.4, 8.8]]) { y.kutu(i, 0, j, .06, 1, .06, '#fbf6ea'); y.kutu(i + .17, .74, j, .3, .24, .03, '#ffd23f'); }
  // sahil yarışı başlangıcı
  for (const i of [-1, 1]) { y.kutu(i * 1.7, -.3, 23.4, .16, 3, .16, '#fbf6ea'); daire(i * 1.7, 23.4, .1); } for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) y.kutu(-1.56 + i * .24, 2.1 + j * .2, 23.4, .24, .2, .1, (i + j) % 2 ? '#1d252b' : '#fbf6ea');
  // piyano çerçevesi
  y.kutu(-.4, 0, 10.2, 7.7, .32, .3, '#7a2f2a'); y.kutu(-.4, .32, 10.2, 7.7, .05, .36, '#ffd23f'); y.kutu(-4.18, 0, 11.5, .18, .16, 2.5, '#7a2f2a'); y.kutu(3.38, 0, 11.5, .18, .16, 2.5, '#7a2f2a');
  // balon pisti
  y.sil(0, -.02, -11, 2.2, 2.25, .07, '#c9c3b2', 20); for (const a of [.5, 2.1, 3.7, 5.3]) y.kutu(Math.cos(a) * 2, 0, -11 + Math.sin(a) * 2, .12, .4, .12, '#6b4a33');
  // Wisconsin köşesi: kulübe, göl, kano, pierogi tezgahı
  bina(12.6, 16.4, Math.PI / 2, (y, p) => {
    y.kutu(0, 0, 0, 3.7, .3, 3.3, '#8b8f92'); for (let i = 0; i < 7; i++) { const c = i % 2 ? '#7a5236' : '#8a5f3c'; y.kutu(0, .3 + i * .25, 0, 3.2 + (i % 2) * .12, .25, 2.7 + (i % 2) * .12, c); }
    for (let i = 0; i < 6; i++) y.kutu(0, 2.05 + i * .24, 0, 3.8, .24, 3.5 - i * .6, i % 2 ? '#4b5d6a' : '#3d4d59'); y.kutu(-.95, 2.1, -.7, .55, 1.75, .55, '#9a9d9c'); y.kutu(-.95, 3.85, -.7, .65, .12, .65, '#7d8288');
    y.kutu(.1, .3, 1.42, .75, 1.35, .1, '#a83a2e'); y.kutu(.35, .9, 1.49, .07, .07, .05, '#ffd23f'); pencere(y, p, -.95, .85, 1.42, .6, .65); pencere(y, p, 1.1, .85, 1.42, .5, .65); y.kutu(0, 0, 1.95, 2.2, .18, .7, '#a87850');
    p.kutu(-1.67, .85, 0, .06, .65, .8, '#fff'); y.kutu(-1.68, .7, 0, .1, .1, 1, '#f4ead2');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) y.ekle(new T.CylinderGeometry(.13, .13, .6, 7), '#a87850', y.mat(-1.95, .15 + i * .23, -.9 + j * .27 + i * .13, 0, 0, Math.PI / 2));
  });
  kutuEngel(12.6, 16.4, 3.5, 3.9); lamba(15, 1.9, 16.4, 7, 20);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, k = 2.25 + rnd(-.08, .12); y.top(16.4 + Math.cos(a) * k, 0, 13 + Math.sin(a) * k * .92, rnd(.17, .3), sec(['#8f9296', '#a2a5a6', '#7d8288']), 0); } daire(16.4, 13, 2);
  for (const [a, k] of [[2.4, 1.9], [2.6, 2], [2.2, 2.02], [5.6, 1.95], [5.8, 1.9]]) { const x = 16.4 + Math.cos(a) * k, z = 13 + Math.sin(a) * k * .9, h = rnd(.7, 1.1); y.kutu(x, 0, z, .04, h, .04, '#5a9e47'); y.kutu(x, h, z, .09, .26, .09, '#7a5236'); }
  y.kutu(16.2, .06, 13.1, 2.2, .1, .5, '#c93a2e', .5); for (const s of [-1, 1]) { y.kutu(16.2 + s * .26 * Math.sin(.5), .1, 13.1 + s * .26 * Math.cos(.5), 2.3, .2, .07, '#d8432f', .5); y.kutu(16.2 + s * 1.17 * Math.cos(.5), .1, 13.1 - s * 1.17 * Math.sin(.5), .16, .3, .3, '#d8432f', .5); } y.kutu(16.2, .22, 13.1, .12, .06, .5, '#c2925f', .5); y.kutu(16.3, .3, 13, 1.3, .04, .05, '#c2925f', .9);
  y.kutu(13, 0, 12.6, 1.8, .85, .9, '#a87850'); y.kutu(13, .85, 12.6, 2, .08, 1.1, '#c2925f'); for (const i of [-1, 1]) y.kutu(13 + i * .85, .9, 12.2, .08, 1.2, .08, '#6b4a33'), y.kutu(13 + i * .85, .9, 13, .08, 1.1, .08, '#6b4a33'); for (let i = 0; i < 7; i++) y.kutu(12.04 + i * .32, 2.05, 12.6, .32, .1, 1.4, i % 2 ? '#fff6e4' : '#c93a2e', 0, .1);
  y.sil(12.7, .93, 12.7, .34, .28, .05, '#fbf6ea', 12); for (let i = 0; i < 5; i++) { const a = i * 1.256; y.ekle(new T.SphereGeometry(.12, 8, 5, 0, 6.2832, 0, Math.PI / 2), '#f0d79a', y.mat(12.7 + Math.cos(a) * .17, .97, 12.7 + Math.sin(a) * .17)); } y.sil(13.4, .93, 12.6, .2, .18, .3, '#8f9296', 10); kutuEngel(13, 12.6, 2, 1.1);
  // adacıklar ve palmiyeler
  for (const [x, z, r] of ADACIK) { y.sil(x, -1.6, z, r, r + .5, 1.15, '#e6cd93', 18); y.sil(x, -.5, z, r * .62, r * .75, .3, '#67aa4b', 14); for (let k = 0; k < 2; k++) { const px = x + (k ? -.9 : .6), pz = z + (k ? .7 : -.4), b = k ? 2.6 : 3.6; let qx = px, qz = pz; for (let i = 0; i < 8; i++) { qx = px + (i / 8) ** 2 * (k ? -1 : 1); y.sil(qx, -.3 + i * b / 8, qz, .13, .16, b / 8 + .04, i % 2 ? '#8a5f3c' : '#7a5236', 7); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; for (let s = 0; s < 4; s++) y.ekle(new T.BoxGeometry(.5, .06, .42 - s * .08), YESIL[(i + s) % 3], y.mat(qx + Math.cos(a) * (.25 + s * .42), b - .3 + .14 - s * s * .13, qz + Math.sin(a) * (.25 + s * .42), 0, -a, -s * .28)); } y.top(qx + .15, b - .4, qz + .15, .14, '#6b4a33', 0); } for (let i = 0; i < 4; i++) { const a = rnd(6.283); y.top(x + Math.cos(a) * r, -.6, z + Math.sin(a) * r, rnd(.3, .7), '#8f9296', 0); } }
  for (const [x, z, s] of [[30, -14, .9], [31.2, -13.2, .6], [-30, 4, 1], [-29, 5.4, .6], [14, 30, .8], [-12, 31, 1], [6, -31, .9]]) y.top(x, -.8, z, s, '#7d8288', 0);
  sahne.add(y.bitir()); const am = a.bitir(ampulM, false); sahne.add(am); }
const golM = new T.ShaderMaterial({ uniforms: { t: zaman, gece: suM.uniforms.gece }, vertexShader: 'varying vec2 w;void main(){w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 w;uniform float t,gece;void main(){vec2 p=floor(w*22.)/22.;float r=length(p);vec3 c=mix(vec3(.05,.24,.36),vec3(.13,.45,.52),floor(smoothstep(.4,2.2,r)*5.)/5.);float k=sin(p.x*5.+sin(p.y*4.+t)*1.4+t*.8)*sin(p.y*7.-t*.6);c+=step(.82,k)*.12;c+=step(2.02+sin(t+p.x*4.)*.05,r)*.25;gl_FragColor=vec4(c*mix(vec3(1.),vec3(.4,.5,.85),gece),1.);}' });
{ const m = new T.Mesh(new T.CircleGeometry(2.2, 30), golM); m.rotation.x = -Math.PI / 2; m.position.set(16.4, .03, 13); m.scale.y = .92; sahne.add(m); }
const piyanoda = (x, z, p = 0) => x > -4.1 - p && x < 3.3 + p && z > 10.3 - p && z < 12.7 + p, sahada = (x, z, p = 0) => x > 11.5 - p && x < 18.5 + p && z > 1.1 - p && z < 8.9 + p;
const TUSLAR = []; for (let i = 0; i < 8; i++) TUSLAR.push({ x: -3.6 + i * .9, z: 11.5, w: .86, d: 2.4, n: [0, 2, 4, 5, 7, 9, 11, 12][i] }); for (const [i, n] of [[0, 1], [1, 3], [3, 6], [4, 8], [5, 10]]) TUSLAR.push({ x: -3.15 + i * .9, z: 11, w: .5, d: 1.35, n, k: true });
TUSLAR.forEach((t, i) => { t.r = C(t.k ? '#20242a' : '#fbf6ea'); t.p = C(['#ff6b6b', '#ff9f43', '#ffd23f', '#7bd389', '#4fc3c7', '#5b9bf3', '#a77bf3', '#f38ba8'][i % 8]); t.m = new T.Mesh(new T.BoxGeometry(t.w, .16, t.d), new T.MeshToonMaterial({ color: t.r, gradientMap: basamak })); t.y = t.k ? .06 : 0; t.m.position.set(t.x, t.y, t.z); t.m.receiveShadow = true; t.i = 0; sahne.add(t.m); });
const balon = (() => { const g = new T.Group(), y = new Yapi(), r = ['#e0483a', '#fff3dc', '#f4b63f', '#fff3dc']; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; y.ekle(new T.SphereGeometry(2.6, 2, 9, a, Math.PI / 8, 0, Math.PI * .62), r[i % 4], y.mat(0, 6.4, 0)); y.ekle(new T.CylinderGeometry(2.42, .7, 2.1, 2, 1, true, a - Math.PI / 2, Math.PI / 8), r[i % 4], y.mat(0, 4.4, 0)); } y.sil(0, 3.2, 0, .72, .66, .2, '#7a2f2a', 14); for (const i of [-1, 1]) for (const j of [-1, 1]) y.kutu(i * .5, .9, j * .5, .04, 2.4, .04, '#5d4030'); y.kutu(0, .12, 0, 1.3, .12, 1.3, '#7a5236'); for (const i of [-1, 1]) { y.kutu(i * .62, .15, 0, .1, .8, 1.3, '#a87850'); y.kutu(0, .15, i * .62, 1.3, .8, .1, '#a87850'); y.kutu(i * .62, .92, 0, .16, .1, 1.4, '#7a2f2a'); y.kutu(0, .92, i * .62, 1.4, .1, .16, '#7a2f2a'); } y.sil(0, 2.3, 0, .16, .2, .3, '#8f9296', 8); const m = y.bitir(); g.add(m); const a = new T.Mesh(new T.ConeGeometry(.2, .8, 7), new T.MeshBasicMaterial({ color: '#ffb03a' })); a.position.y = 3; g.add(a); g.position.set(0, 0, -11); sahne.add(g); daire(0, -11, 1); return { g, a, t: -1 }; })();
const martilar = [...Array(7)].map((_, i) => { const g = new T.Group(), b = new Yapi(), k = [-1, 1].map(s => { const y = new Yapi(); y.kutu(s * .3, 0, 0, .6, .05, .26, '#fbfbf7'); y.kutu(s * .7, 0, -.03, .28, .05, .18, '#6b737a'); const m = y.bitir(); g.add(m); return m; }); b.kutu(0, -.08, 0, .2, .18, .62, '#fbfbf7'); b.kutu(0, 0, .36, .17, .16, .18, '#fbfbf7'); b.kutu(0, .02, .5, .07, .06, .12, '#f4a93f'); g.add(b.bitir()); sahne.add(g); return { g, k, r: rnd(12, 30), y: rnd(8, 12), h: rnd(.14, .24) * (i % 2 ? 1 : -1), f: rnd(6.283) }; });
const kelebek = [...Array(14)].map(() => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: sec(['#ffd23f', '#f38ba8', '#8ec5ff', '#ffffff', '#ff9f43']), side: T.DoubleSide }), k = [-1, 1].map(s => { const q = new T.PlaneGeometry(.17, .2); q.rotateX(-Math.PI / 2); q.translate(s * .09, 0, 0); const o = new T.Mesh(q, m); g.add(o); return o; }), a = rnd(6.283), r = rnd(6, 20); sahne.add(g); return { g, k, x: Math.cos(a) * r, z: Math.sin(a) * r, f: rnd(9) }; });
const yunus = (() => { const y = new Yapi(), a = '#5f87a3'; y.kutu(0, -.2, 0, .5, .46, 1.3, a); y.kutu(0, -.22, 0, .4, .12, 1.2, '#e3edf1'); y.kutu(0, -.14, .82, .38, .34, .4, a); y.kutu(0, -.12, 1.12, .2, .14, .3, a); y.kutu(0, -.12, -.85, .28, .26, .5, a); y.kutu(0, -.02, -1.2, .8, .07, .3, a); y.kutu(0, .22, -.1, .08, .32, .3, a, 0, -.4); for (const i of [-1, 1]) y.kutu(i * .2, .02, .85, .04, .07, .07, '#14232e'); const m = y.bitir(); m.visible = false; sahne.add(m); return { m, t: -6, a: 0 }; })();
const topg = (() => { const g = new T.Group(), y = new Yapi(); y.top(0, 0, 0, .27, '#ffffff', 2); for (let i = 0; i < 12; i++) { const a = Math.acos(1 - 2 * (i + .5) / 12), b = i * 2.4; const n = V(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); y.top(n.x * .2, n.y * .2, n.z * .2, .088, '#20242a', 0); } g.add(y.bitir()); sahne.add(g); return { g, x: 15, y: .27, z: 6, vx: 0, vy: 0, vz: 0, bek: 0 }; })();
const kaleci = (() => { const y = new Yapi(); y.kutu(0, .12, 0, .62, .62, .34, '#4fb8bd'); y.kutu(0, .74, 0, .48, .4, .34, '#dfe5e9'); y.kutu(0, .84, .18, .36, .17, .03, '#14232e'); for (const i of [-1, 1]) { y.kutu(i * .09, .89, .2, .07, .07, .02, '#7ff0b0'); y.kutu(i * .42, .5, 0, .18, .46, .18, '#ffd23f', 0, 0, i * .5); y.sil(i * .18, 0, 0, .12, .12, .14, '#3c4a54', 8); } y.kutu(0, 1.14, 0, .05, .2, .05, '#3c4a54'); y.top(0, 1.38, 0, .07, '#e0503c', 0); const m = y.bitir(); m.position.set(15, 0, 2.65); sahne.add(m); return m; })();
const dolu = (x, z) => sahada(x, z, .15) || piyanoda(x, z, .25) || Math.hypot(x, z + 11) < 2.3 || (Math.abs(x) < 2 && Math.abs(z - 23.4) < .6) || engel.some(e => e.r ? e.r > .9 && Math.hypot(x - e.x, z - e.z) < e.r + .2 : x > e.x0 - .45 && x < e.x1 + .45 && z > e.z0 - .45 && z < e.z1 + .45);
for (let i = 0; i < (innerWidth < 760 ? 5000 : 10000); i++) { const a = rnd(6.283), r = Math.sqrt(rnd()) * 24, x = Math.cos(a) * r, z = Math.sin(a) * r; if (dolu(x, z) || r > cimR(a) - .4 || yolU(x, z) < .25 || r < 5.3 || gurultu(x * .5 + 40, z * .5) < .36) continue; const s = rnd(.28, .6); cimenler.ekle(V(x, -.02, z), s * 1.15, s, V(0, 1, 0), cimRenk[sinir(Math.floor(gurultu(x * .32, z * .32) * 4 + rnd(-.3, .9)), 0, 3)], true); if (rnd() < .055) { const c = sec(cicek); doga.kutu(x, 0, z, .03, s * .6, .03, '#4c8c3e'); for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) doga.kutu(x + a * .065, s * .6, z + b * .065, .075, .05, .075, c); doga.kutu(x, s * .6 + .015, z, .06, .06, .06, '#f4a93f'); }; }
for (let i = 0; i < 26; i++) { const a = rnd(6.283), r = rnd(8, 26), x = Math.cos(a) * r, z = Math.sin(a) * r; if (dolu(x, z) || yolU(x, z) < .8) continue; const s = rnd(.18, .5); doga.top(x, yukseklik(x, z) + s * .3, z, s, sec(['#8f9296', '#a2a5a6', '#7d8288']), 0); }
sahne.add(doga.bitir(), yapraklar.bitir(yaprakD, true, .035), cimenler.bitir(cimenD, false, .13));

// ============ Karakter: kıvırcık saç, hafif esmer ten, goatee; üç kıyafet ============
const KIYAFET = [
  { tr: 'Kolej ceketi', en: 'Varsity jacket', ana: '#24365f', koyu: '#1a2747', kol: '#efe5cf', serit: '#c8372d', pant: '#3b3f47', ayk: '#fbfbf7', taban: '#c8372d' },
  { tr: 'Deri ceket', en: 'Leather jacket', ana: '#2d2c33', koyu: '#1f1e24', kol: '#2d2c33', serit: '#b9bec6', pant: '#4b6e95', ayk: '#26262b', taban: '#f1ede2' },
  { tr: 'Yazlık', en: 'Summer shirt', ana: '#f3ead6', koyu: '#dccfae', kol: '#f3ead6', serit: '#2f8f86', pant: '#c4a573', ayk: '#e9e4d6', taban: '#a87a4c', yaz: true }
];
function karakter() {
  const TEN = '#c08a60', TEN2 = '#a97449', TEN3 = '#d09b70', SAC = ['#2a1b14', '#35231a', '#432e21'], g = new T.Group(), govde = new T.Group(), kafa = new T.Group(), P = f => { const y = new Yapi(); f(y); return y.bitir(); }, takim = [[], [], []];
  const giy = (yer, f) => KIYAFET.forEach((k, i) => { const m = P(y => f(y, k, i)); m.visible = !i; takim[i].push(m); yer.add(m); });
  const O_ = (y, x, a, z, r, s, c1, c2) => { for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; y.kutu(x + Math.cos(q) * r, a + Math.sin(q) * r - s / 2, z, s, s, .015, c1); } for (const k of [-1, 1]) y.kutu(x + k * r * .55, a + r * 1.45, z, s * 1.1, s * 1.1, .015, c2); };
  giy(govde, (y, k, i) => {
    y.kutu(0, 0, 0, .54, .58, .31, k.ana); y.kutu(0, .56, 0, .24, .12, .22, TEN2); y.kutu(0, .5, 0, .6, .07, .28, k.kol);
    if (i === 0) { y.kutu(0, -.05, 0, .55, .1, .32, k.koyu); y.kutu(0, -.03, 0, .556, .018, .326, k.kol); y.kutu(0, .01, 0, .556, .018, .326, k.serit); y.kutu(0, .03, .15, .17, .54, .02, '#fbfbf7'); y.kutu(0, .5, .155, .12, .05, .015, TEN); for (const s of [-1, 1]) { y.kutu(s * .095, .0, .158, .028, .57, .02, k.koyu); y.kutu(s * .19, .09, .158, .1, .02, .012, k.kol, 0, 0, s * .6); y.kutu(s * .11, .54, .06, .1, .08, .2, k.koyu); y.kutu(s * .11, .58, .06, .104, .015, .204, k.serit); } for (let j = 0; j < 4; j++) y.kutu(.115, .09 + j * .11, .165, .022, .022, .012, '#ffd23f'); y.kutu(0, .54, -.11, .32, .08, .08, k.koyu); y.kutu(0, .58, -.11, .325, .015, .085, k.serit); O_(y, .19, .35, .162, .042, .022, k.kol, '#ffd23f'); O_(y, 0, .3, -.162, .12, .042, k.kol, '#ffd23f'); }
    if (i === 1) { y.kutu(0, -.03, 0, .55, .07, .32, k.koyu); y.kutu(0, .02, .15, .2, .54, .02, '#a4a8b0'); for (const s of [-1, 1]) { y.kutu(s * .045, .3, .165, .018, .18, .012, '#f4f4f0'); y.kutu(s * .15, .34, .16, .12, .2, .02, '#3d3c45', 0, 0, s * -.3); y.kutu(s * .11, .0, .16, .015, .4, .02, k.serit); y.kutu(s * .19, .16, .158, .1, .018, .012, k.serit, 0, 0, s * .5); } y.kutu(0, .48, -.16, .4, .18, .14, '#a4a8b0'); y.kutu(0, .54, -.15, .28, .13, .14, '#7f838b'); y.kutu(0, .4, -.158, .5, .015, .012, k.koyu); }
    if (i === 2) { y.kutu(0, .4, .15, .13, .17, .02, TEN); for (const s of [-1, 1]) y.kutu(s * .09, .46, .15, .1, .1, .03, '#fbf5e6', 0, 0, s * -.5); y.kutu(0, 0, .157, .016, .4, .01, k.koyu); for (let j = 0; j < 3; j++) y.kutu(.02, .08 + j * .12, .162, .018, .018, .01, '#8a6a4a'); const e = tohum; tohum = 9; for (let j = 0; j < 26; j++) { const a = rnd(-.22, .22), b = rnd(.04, .46), o = j % 2 ? 1 : -1; if (o > 0 && Math.abs(a) < .08) continue; const c = sec(['#2f8f86', '#e88a5b', '#3f7fae']); y.kutu(a, b, o * .157, .06, .022, .01, c, 0, 0, .7); y.kutu(a, b, o * .157, .06, .022, .01, c, 0, 0, -.7); } tohum = e; }
    if (i < 2) { y.ekle(new T.TorusGeometry(.2, .026, 6, 16, Math.PI * 1.35), '#23262b', new T.Matrix4().compose(V(0, .645, -.01), new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, Math.PI * -.175 + Math.PI)), V(1, 1, 1))); for (const s of [-1, 1]) { y.kutu(s * .175, .56, .1, .07, .13, .12, '#23262b', s * .4); y.kutu(s * .15, .575, .125, .04, .1, .1, '#4a5059', s * .4); } }
  });
  kafa.add(P(y => {
    y.kutu(0, 0, 0, .56, .58, .52, TEN); y.kutu(0, .04, 0, .585, .44, .46, TEN); y.kutu(0, .06, .02, .5, .46, .53, TEN); y.kutu(0, -.02, .02, .42, .06, .44, TEN2);
    for (const k of [-1, 1]) {
      y.kutu(k * .31, .18, -.01, .06, .17, .13, TEN); y.kutu(k * .335, .21, 0, .02, .1, .07, TEN2);
      y.kutu(k * .135, .265, .285, .125, .115, .012, '#fdfaf2'); y.kutu(k * .128, .262, .293, .072, .11, .012, '#3a2217'); y.kutu(k * .128, .275, .299, .04, .07, .01, '#160d09'); y.kutu(k * .128 + .018, .34, .305, .022, .022, .006, '#ffffff'); y.kutu(k * .135, .372, .29, .135, .018, .014, SAC[0]);
      y.kutu(k * .14, .425, .29, .15, .034, .022, SAC[0], 0, 0, k * -.12); y.kutu(k * .2, .165, .284, .08, .045, .008, '#c98768');
    }
    y.kutu(0, .19, .3, .07, .13, .05, TEN3); y.kutu(0, .175, .3, .11, .055, .06, TEN); 
    // goatee: bıyık, ağız kenarları, çene
    y.kutu(0, .132, .29, .23, .034, .022, SAC[0]); for (const k of [-1, 1]) { y.kutu(k * .118, .02, .288, .036, .13, .02, SAC[0]); y.kutu(k * .062, .092, .29, .03, .018, .012, '#8a4336'); } y.kutu(0, .08, .29, .11, .02, .012, '#8a4336'); y.kutu(0, .055, .288, .08, .016, .01, '#b9725a'); y.kutu(0, .02, .288, .05, .034, .014, SAC[1]); y.kutu(0, -.055, .27, .22, .085, .055, SAC[0]); y.kutu(0, -.085, .262, .14, .05, .05, SAC[1]);
    // saç: yanlar kısa, üst hafif kıvırcık
    y.kutu(0, .24, -.27, .54, .32, .06, SAC[0]); for (const k of [-1, 1]) { y.kutu(k * .295, .34, -.07, .035, .22, .38, SAC[0]); y.kutu(k * .29, .2, .12, .03, .2, .07, SAC[0]); } y.kutu(0, .52, -.02, .58, .1, .52, SAC[0]);
    const eski = tohum; tohum = 77; const renk = () => rnd() < .13 ? '#5b4030' : SAC[Math.floor(rnd(3))];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const r = Math.hypot(i / 4.5, j / 4.4); if (r > 1.13) continue; const s = rnd(.085, .125); y.kutu(i * .072 + rnd(-.02, .02), .575 + (1 - r * r) * .105 + rnd(-.015, .03), j * .066 - .01 + rnd(-.02, .02), s, s, s, renk(), rnd(-.7, .7), rnd(-.5, .5), rnd(-.5, .5)); }
    for (let i = 0; i < 9; i++) { const x = -.26 + i * .065, s = rnd(.08, .115); y.kutu(x, .5 + rnd(-.02, .035), .275, s, s, .08, renk(), rnd(-.3, .3), 0, rnd(-.6, .6)); }
    for (let i = 0; i < 22; i++) y.kutu(rnd(-.25, .25), rnd(.3, .56), -.3 + rnd(-.015, .015), .1, .1, .07, renk(), 0, 0, rnd(-.7, .7)); for (let i = 0; i < 16; i++) y.kutu((i % 2 ? 1 : -1) * .305, rnd(.42, .55), rnd(-.25, .2), .05, .09, .1, renk(), 0, rnd(-.7, .7)); tohum = eski;
  })); kafa.position.y = .68;
  const eklem = (ust, x, y) => { const u = new T.Group(); u.position.set(x, y, 0); ust.add(u); return u; };
  const kol = s => { const u = eklem(govde, s * .345, .52), a = eklem(u, 0, -.23); giy(u, (y, k) => { y.kutu(0, -.24, 0, .165, .29, .2, k.yaz ? TEN : k.kol); if (k.yaz) { y.kutu(0, -.14, 0, .19, .2, .225, k.kol); y.kutu(0, -.145, 0, .196, .025, .23, k.serit); } }); giy(a, (y, k) => { y.kutu(0, -.2, 0, .15, .22, .18, k.yaz ? TEN : k.kol); if (!k.yaz) { y.kutu(0, -.22, 0, .162, .07, .192, k.koyu); y.kutu(0, -.195, 0, .166, .016, .196, k.serit); } else if (s > 0) y.kutu(0, -.19, 0, .162, .04, .19, '#5d4030'); y.kutu(0, -.31, 0, .115, .1, .14, TEN); y.kutu(-s * .05, -.27, .07, .045, .07, .05, TEN3); }); return [u, a]; };
  const bacak = s => { const u = eklem(g, s * .138, .5), a = eklem(u, 0, -.23); giy(u, (y, k) => { y.kutu(0, -.24, 0, .235, .28, .26, k.pant); if (k.yaz) y.kutu(0, -.25, 0, .25, .04, .275, '#ab8d5c'); else y.kutu(s * .115, -.18, -.02, .02, .13, .14, k.pant); }); giy(a, (y, k) => { y.kutu(0, -.18, 0, k.yaz ? .17 : .21, .2, k.yaz ? .18 : .23, k.yaz ? TEN : k.pant); y.kutu(0, -.19, 0, .175, .05, .19, '#fbfbf7'); y.kutu(0, -.245, .045, .21, .1, .33, k.ayk); y.kutu(0, -.27, .045, .225, .045, .35, k.taban); y.kutu(0, -.155, .1, .1, .014, .12, '#c9c3b2'); y.kutu(s * .108, -.215, .04, .008, .035, .16, k.serit); }); return [u, a]; };
  const [k1, d1] = kol(-1), [k2, d2] = kol(1), [b1, z1] = bacak(-1), [b2, z2] = bacak(1); govde.add(kafa); govde.position.y = .5; g.add(govde); g.scale.setScalar(1.14); sahne.add(g);
  const olta = P(y => { y.ekle(new T.CylinderGeometry(.012, .03, 2.2, 6), '#7a5236', y.mat(0, -.28, 1, Math.PI / 2 - .1)); y.sil(0, -.36, .1, .05, .05, .06, '#20242a', 8); }); olta.visible = false; d2.add(olta);
  return { g, govde, kafa, k1, k2, d1, d2, b1, b2, z1, z2, takim, olta };
}
const O = Object.assign(karakter(), { x: 5.6, z: 5.6, y: 0, vy: 0, yon: Math.PI / 4, adim: 0, hiz: 0 });
const kedi = (() => { const g = new T.Group(), y = new Yapi(), r = '#e8953c', b = '#fff3e0'; y.kutu(0, .22, 0, .3, .28, .62, r); y.kutu(0, .2, .05, .24, .06, .5, b); y.kutu(0, .36, .38, .36, .32, .3, r); y.kutu(0, .38, .54, .2, .12, .03, b); for (const k of [-1, 1]) { y.kutu(k * .12, .66, .36, .1, .12, .08, r); y.kutu(k * .09, .52, .535, .05, .07, .02, '#14232e'); for (const z of [-.2, .22]) y.kutu(k * .09, 0, z, .09, .24, .1, b); } y.kutu(0, .5, -.1, .31, .02, .08, '#c2742a'); y.kutu(0, .5, .1, .31, .02, .08, '#c2742a'); g.add(y.bitir()); const k = new Yapi(); k.kutu(0, 0, 0, .09, .5, .09, r); k.kutu(0, .46, 0, .1, .12, .1, b); const t = k.bitir(); t.position.set(0, .4, -.3); t.rotation.x = -.5; g.add(t); g.position.set(8.2, 0, 10.4); g.rotation.y = .8; sahne.add(g); return { g, t, dost: false }; })();

// ============ Toplanacaklar ============
const sayfalar = YER.map(y => { const Y = new Yapi(); Y.kutu(0, -.45, 0, .7, .9, .05, '#fffaf0'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) Y.kutu(i === 4 ? -.12 : 0, .25 - i * .15, s * .035, i === 4 ? .26 : .5, .05, .02, i ? '#7b8a94' : '#d8432f'); const m = Y.bitir(); m.position.set(y.x, 1.35, y.z); sahne.add(m); return { m, y, alindi: false }; });
const caylar = [[5.4, 14.6], [-3.4, -9], [12.4, 10.6], [-18.5, 1.8], [33.6, -3], [20.2, 1.4], [-9, 16.5], [.8, 14.5], [12.8, -9.5], [-12.6, 4.6]].map(([x, z]) => { const Y = new Yapi(); Y.sil(0, 0, 0, .3, .26, .06, '#fbf6ea', 10); Y.sil(0, .06, 0, .13, .16, .18, '#a8321c', 10); Y.sil(0, .24, 0, .18, .12, .2, '#c2411f', 10); Y.sil(0, .44, 0, .19, .18, .07, '#f7e6d0', 10); Y.kutu(.2, .06, .08, .1, .09, .1, '#ffffff'); const m = Y.bitir(); m.scale.setScalar(1.25); m.position.set(x, .3, z); sahne.add(m); return { m, x, z, var: true }; });

// ============ Parçacıklar ============
class Zerre { constructor(n, b) { this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.c = new Float32Array(n * 3); this.v = Array.from({ length: n }, () => ({ o: 0 })); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('color', new T.BufferAttribute(this.c, 3)); this.o = new T.Points(g, new T.PointsMaterial({ size: b, sizeAttenuation: false, vertexColors: true })); this.o.frustumCulled = false; this.o.userData.gizli = true; sahne.add(this.o); }
  at(x, y, z, vx, vy, vz, renk, o = 1, g = 9) { const i = this.i = (this.i + 1) % this.n, c = C(renk); this.p.set([x, y, z], i * 3); this.c.set([c.r, c.g, c.b], i * 3); this.v[i] = { x: vx, y: vy, z: vz, o, g }; this.o.geometry.attributes.color.needsUpdate = true; }
  adim(dt) { for (let i = 0; i < this.n; i++) { const v = this.v[i]; if (v.o <= 0) continue; v.o -= dt; if (v.o <= 0) { this.p[i * 3 + 1] = -99; continue; } v.y -= v.g * dt; this.p[i * 3] += v.x * dt; this.p[i * 3 + 1] += v.y * dt; this.p[i * 3 + 2] += v.z * dt; } this.o.geometry.attributes.position.needsUpdate = true; } }
const toz = new Zerre(900, 3), su = new Zerre(300, 3), R = Math.random, r2 = (a, b) => a + R() * (b - a);
const patla = (x, y, z, n, renkler, g = 9, h = 5) => { for (let i = 0; i < n; i++) { const a = r2(0, 6.283), k = r2(.3, 1) * h; toz.at(x, y, z, Math.cos(a) * k, r2(.3, 1) * h, Math.sin(a) * k, renkler[Math.floor(R() * renkler.length)], r2(.6, 1.5), g); } };
const bocek = (() => { const n = 60, p = new Float32Array(n * 3), t = []; for (let i = 0; i < n; i++) { const a = rnd(6.283), r = rnd(6, 22); t.push([Math.cos(a) * r, rnd(.5, 2.2), Math.sin(a) * r, rnd(9)]); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: '#ffe98a', size: 3, sizeAttenuation: false, transparent: true, opacity: 0 })); o.frustumCulled = false; o.userData.gizli = true; sahne.add(o); return { o, p, t }; })();
// görünmez bulutlar: yalnızca gölgeleri adanın üstünden geçer
const bulutlar = [...Array(5)].map((_, i) => { const y = new Yapi(); for (let k = 0; k < 6; k++) y.kutu(rnd(-3, 3), rnd(0, .5), rnd(-2, 2), rnd(2.5, 5), .5, rnd(2, 4), '#fff', rnd(1)); const m = y.bitir(new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.receiveShadow = false; m.userData.gizli = true; m.position.set(-40 + i * 17, 17, rnd(-20, 20)); sahne.add(m); return m; });

// ============ Işık ve gün döngüsü ============
const gunes = new T.DirectionalLight('#fff', 3); gunes.castShadow = true; { const m = innerWidth < 760 ? 2048 : 4096; gunes.shadow.mapSize.set(m, m); }; Object.assign(gunes.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 130 }); gunes.shadow.bias = -.0012; gunes.shadow.normalBias = .03; sahne.add(gunes, gunes.target);
const gok = new T.HemisphereLight('#fff', '#888', 1); sahne.add(gok);
const GUN = [ // [an, güneş rengi, şiddet, konum, gök, yer, şiddet, derin su, sığ su, gece]
  [0, '#fff0d2', 3.5, [34, 44, 12], '#cfe6ff', '#8f8a62', 1.35, '#1f6f92', '#4fb8bd', 0], [.38, '#fff0d2', 3.5, [34, 40, 14], '#cfe6ff', '#8f8a62', 1.35, '#1f6f92', '#4fb8bd', 0], [.52, '#ff9a52', 3.7, [40, 19, 22], '#e6a9b8', '#6b5266', 1.2, '#3d4f7d', '#d48a7c', .45], [.62, '#86a4ff', 1.35, [26, 42, 16], '#5b6fc0', '#2b2f58', 1.05, '#14264f', '#2f5c86', 1], [.86, '#86a4ff', 1.35, [26, 42, 16], '#5b6fc0', '#2b2f58', 1.05, '#14264f', '#2f5c86', 1], [.95, '#ffc08a', 3, [38, 26, 8], '#dcc3d6', '#77685f', 1.2, '#386489', '#8dbdb8', .25], [1, '#fff0d2', 3.5, [34, 44, 12], '#cfe6ff', '#8f8a62', 1.35, '#1f6f92', '#4fb8bd', 0]
].map(k => [k[0], C(k[1]), k[2], V(...k[3]), C(k[4]), C(k[5]), k[6], C(k[7]), C(k[8]), k[9]]);
let gun = .2, gece = 0; const gunduzP = C('#4f86a8'), geceP = C('#ffd074');
function isik(t) {
  let i = 0; while (GUN[i + 1][0] < t) i++; const a = GUN[i], b = GUN[i + 1], f = (t - a[0]) / (b[0] - a[0]);
  gunes.color.lerpColors(a[1], b[1], f); gunes.intensity = kar(a[2], b[2], f); gunes.position.lerpVectors(a[3], b[3], f); gok.color.lerpColors(a[4], b[4], f); gok.groundColor.lerpColors(a[5], b[5], f); gok.intensity = kar(a[6], b[6], f);
  suM.uniforms.derin.value.lerpColors(a[7], b[7], f); suM.uniforms.sig.value.lerpColors(a[8], b[8], f); gece = kar(a[9], b[9], f); suM.uniforms.kopuk.value.set('#eafcf6').lerp(C('#7f9fd0'), gece * .8);
  suM.uniforms.gece.value = gece; ampulM.color.set('#efe3c4').lerp(C('#ffcf70'), gece); pencereM.color.lerpColors(gunduzP, geceP, Math.min(1, gece * 1.6)); for (const l of isiklar) l.intensity = Math.max(l.userData.hep || 0, l.userData.g * gece); huzme.material.opacity = gece * .1; bocek.o.material.opacity = gece; bocek.o.visible = gece > .15; son.uniforms.gece.value = gece;
}

// ============ Kontroller ============
const tus = new Set(); let durum = 'giris', yakin = null, isaret = null, sayi = 0, cay = 0, sonAn = 0, gosterilen = null;
const TUS = { KeyW: 'u', ArrowUp: 'u', KeyS: 'a', ArrowDown: 'a', KeyA: 's', ArrowLeft: 's', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'h', ShiftRight: 'h', Space: 'z' };
addEventListener('keydown', e => { if ($('#cv').open || e.ctrlKey || e.metaKey) return; if (durum === 'kart') { if (e.code === 'KeyE' || e.code === 'Escape') { e.preventDefault(); kapat(); } return; } if (durum !== 'oyun') return; if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '0') { e.preventDefault(); yakinlas(e.key === '0' ? 0 : e.key === '-' ? 1 / 1.15 : 1.15); return; } if (e.code === 'KeyE' && !e.repeat) eylem(); if (e.code === 'KeyC' && !e.repeat) kiyDegis(); const t = TUS[e.code]; if (!t || (t === 'z' && e.target.closest('button,summary'))) return; e.preventDefault(); tus.add(t); isaret = null; });
addEventListener('keyup', e => tus.delete(TUS[e.code])); addEventListener('blur', () => { tus.clear(); isaret = null; });
const kutucuk = $('#sahne'); let basili = false, yk = 1, aralik = 0; const parmak = new Map();
const yakinlas = k => { yk = k ? sinir(yk * k, .6, 2.4) : 1; }, olc = () => { const [a, b] = [...parmak.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
kutucuk.addEventListener('wheel', e => { e.preventDefault(); if (durum === 'oyun') yakinlas(Math.exp(-sinir(e.deltaY * (e.deltaMode ? 33 : 1), -120, 120) * (e.ctrlKey ? .01 : .0014))); }, { passive: false });
const isle = e => { const nx = (e.clientX / innerWidth) * 2 - 1, ny = 1 - (e.clientY / innerHeight) * 2, r = new T.Raycaster(); r.setFromCamera(new T.Vector2(nx, ny), kamera); const o = r.ray.origin, d = r.ray.direction, t = -o.y / d.y; isaret = { x: o.x + d.x * t, z: o.z + d.z * t }; };
kutucuk.onpointerdown = e => { $('#harita').open = false; if (durum !== 'oyun') return; parmak.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (parmak.size > 1) { basili = false; isaret = null; aralik = olc(); return; } basili = true; try { kutucuk.setPointerCapture(e.pointerId); } catch (_) {} isle(e); }; kutucuk.onpointermove = e => { if (parmak.has(e.pointerId)) parmak.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (parmak.size > 1) { const a = olc(); if (durum === 'oyun') yakinlas(a / aralik); aralik = a; return; } if (basili && durum === 'oyun') isle(e); }; kutucuk.onpointerup = kutucuk.onpointercancel = e => { parmak.delete(e.pointerId); if (parmak.size > 1) aralik = olc(); basili = false; };

function yaz() { const m = M(); $('#sayfa').textContent = `${m.sayfa} ${sayi}/5`; $('#cay').textContent = `${m.cayad} ${cay}/10`; $('#etks').textContent = `${m.etkad} ${biten.size}/5`; $('#ses').textContent = sesAcik ? m.sesac : m.seskapa; $('#kkapat').textContent = m.kapat; if (!$('#basla').disabled) $('#basla').textContent = m.basla; document.querySelectorAll('[data-ad]').forEach(e => { e.textContent = HEP.find(y => y.id === e.dataset.ad)[kok.lang]; }); if (gosterilen) doldur(gosterilen); yakin = null; }
let mesajZ; const mesaj = (s, sure = 4) => { $('#gorev').textContent = s; clearTimeout(mesajZ); mesajZ = setTimeout(() => { $('#gorev').textContent = M().gorev(sayi); }, sure * 1000); };
const doldur = y => { const s = $(`#cv [data-yer=${y.id}]`), ek = $(`#cv [data-ek=${y.id}]`); $('#kbaslik').textContent = y[kok.lang]; $('#kmetin').replaceChildren(...[...s.children].slice(1).map(e => e.cloneNode(true))); if (ek) { const p = document.createElement('p'), b = document.createElement('strong'); b.append(...[...ek.children[0].childNodes].map(e => e.cloneNode(true))); p.append(b, document.createElement('br'), ...[...ek.children[1].childNodes].map(e => e.cloneNode(true))); $('#kmetin').append(p); } };
function ac(y) { durum = 'kart'; tus.clear(); isaret = null; gosterilen = y; doldur(y); $('#kart').hidden = false; $('#eylem').hidden = true; $('#kkapat').focus({ preventScroll: true }); const s = sayfalar.find(s => s.y === y); if (!s) $(`#etiketler [data-ad=${y.id}]`).classList.add('tamam'); else if (!s.alindi) { s.alindi = true; s.m.visible = false; sayi++; ezgi([0, 7, 12]); patla(y.x, 1.4, y.z, 40, ['#fff', '#ffd23f', '#fff3c4']); $(`#etiketler [data-ad=${y.id}]`).classList.add('tamam'); yaz(); $('#gorev').textContent = M().gorev(sayi); } }
function kapat() { $('#kart').hidden = true; gosterilen = null; $('#kkapat').blur(); durum = 'oyun'; if (sayi === 5 && !sonAn) { sonAn = zaman.value; O.x = 5.2; O.z = 5.2; O.yon = -Math.PI * .75; } }
function eylem() { if (!yakin) return; if (yakin.fn) return yakin.fn(); if (yakin === kedi) { kedi.dost = true; patla(kedi.g.position.x, .9, kedi.g.position.z, 14, ['#f38ba8', '#e0503c'], 2, 1.6); mesaj(M().kedi); } else ac(yakin); }
$('#eylem').onclick = eylem; $('#kkapat').onclick = kapat;
$('#dil').onclick = () => { kok.lang = kok.lang === 'tr' ? 'en' : 'tr'; try { localStorage.setItem('dil', kok.lang); } catch (e) {} yaz(); $('#gorev').textContent = M().gorev(sayi); };
document.querySelectorAll('.cvac').forEach(b => { b.onclick = () => $('#cv').showModal(); }); $('#yazdir').onclick = () => print();
for (const y of HEP) { const e = document.createElement('div'); e.dataset.ad = y.id; $('#etiketler').append(e); y.e = e; const b = document.createElement('button'); b.type = 'button'; b.dataset.ad = y.id; b.onclick = () => { if (durum === 'kart') kapat(); $('#harita').open = false; b.blur(); isaret = null; if (durum === 'balon') return; if (av) avBitir(); if (yaris) yarisBitir(); O.x = y.x + (y.bx < y.x - 2 ? 1.3 : 0); O.z = y.z + (y.id === 'balon' ? 2 : y.bx === undefined || y.bx < y.x - 2 ? 0 : 1.3); O.y = 3; O.vy = 0; O.yon = Math.PI / 4; if (kedi.dost) kedi.g.position.set(O.x + 1, 0, O.z + 1); }; $(y.bx === undefined ? '#yetk' : '#yerler').append(b); }
$('#basla').onclick = () => { document.body.classList.remove('giris'); durum = 'oyun'; $('#basla').blur(); $('#gorev').textContent = M().gorev(0); };

KOSE.fn = () => ac(KOSE);
// ============ Etkinlikler ============
let sesAcik = true, sesC; try { sesAcik = localStorage.getItem('ses') !== '0'; } catch (e) {}
function ses(f, sure = .18, tip = 'triangle', g = .12, gec = 0, f2) { if (!sesAcik) return; try { sesC = sesC || new AudioContext(); if (sesC.state === 'suspended') sesC.resume(); const o = sesC.createOscillator(), k = sesC.createGain(), t = sesC.currentTime + gec; o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(g, t + .008); k.gain.exponentialRampToValueAtTime(.0008, t + sure); o.connect(k).connect(sesC.destination); o.start(t); o.stop(t + sure + .05); } catch (e) {} }
const ezgi = (l, a = .09) => l.forEach((n, i) => ses(261.63 * 2 ** (n / 12), .28, 'square', .045, i * a));
const biten = new Set(), etk = id => ETK.find(e => e.id === id);
const basar = id => { if (biten.has(id)) return; biten.add(id); $(`#etiketler [data-ad=${id}]`).classList.add('tamam'); patla(O.x, O.y + 1.6, O.z, 46, ['#ffd23f', '#fff', '#7ff0b0'], 7, 4); yaz(); if (biten.size === 5) { setTimeout(() => { mesaj(M().hepsi, 7); ezgi([0, 4, 7, 12, 7, 12, 16]); }, 2600); } };
let rekor = 0; try { rekor = +localStorage.getItem('rekor') || 0; } catch (e) {}
// balık
const BALIK = [['Levrek', 'Sea bass', '#9fb1bb'], ['İstavrit', 'Horse mackerel', '#6f9fb8'], ['Çipura', 'Sea bream', '#c9cdd0'], ['Barbun', 'Red mullet', '#e8705a'], ['Lüfer', 'Bluefish', '#5b86b8'], ['Eski bot', 'Old boot', '#7a5236']];
const samandira = (() => { const y = new Yapi(); y.top(0, 0, 0, .13, '#e0483a', 1); y.sil(0, .04, 0, .09, .13, .1, '#fbf6ea', 8); const m = y.bitir(); m.visible = false; sahne.add(m); return m; })();
const ip = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(36), 3)), new T.LineBasicMaterial({ color: '#f4f4f0' })); ip.frustumCulled = false; ip.visible = false; ip.userData.gizli = true; sahne.add(ip);
const baliklar = BALIK.map(([, , c], i) => { const y = new Yapi(); if (i === 5) { y.kutu(0, 0, 0, .24, .4, .26, c); y.kutu(0, -.1, .12, .26, .16, .5, c); y.kutu(0, -.14, .12, .28, .06, .52, '#2b2b2b'); } else { y.kutu(0, 0, 0, .16, .28, .56, c); y.kutu(0, -.01, .03, .165, .1, .5, '#f1f3f2'); y.kutu(0, .04, .33, .12, .18, .14, c); y.kutu(0, -.02, -.38, .05, .32, .2, c); y.kutu(0, .26, 0, .04, .1, .26, c); for (const s of [-1, 1]) y.kutu(s * .075, .14, .3, .03, .05, .05, '#14232e'); } const m = y.bitir(); m.visible = false; sahne.add(m); return m; });
let av = null, tutulan = 0;
const avBitir = () => { av = null; O.olta.visible = samandira.visible = ip.visible = false; yakin = null; };
etk('balik').fn = () => {
  if (av && av.tut !== undefined) return;
  if (!av) { O.x = 35.3; O.z = -3; O.yon = Math.PI / 2; O.hiz = 0; isaret = null; av = { t: 0, an: r2(1.8, 4.2) }; O.olta.visible = samandira.visible = ip.visible = true; ses(500, .35, 'sine', .08, 0, 160); $('#eylem').textContent = 'E  ' + M().bekle; mesaj(M().bekle2, 6); return; }
  if (av.t > av.an && av.t < av.an + 1.3) { const i = R() < .12 ? 5 : Math.floor(R() * 5); av.tut = i; av.z = 0; tutulan++; baliklar[i].visible = true; ses(180, .3, 'sine', .14, 0, 700); ezgi([7, 12, 16]); for (let k = 0; k < 24; k++) su.at(38.2, -.6, -3, r2(-1.4, 1.4), r2(2, 4.5), r2(-1.4, 1.4), '#d9f7f7', .9, 9); mesaj(M().tuttun(BALIK[i][kok.lang === 'tr' ? 0 : 1], tutulan), 5); basar('balik'); }
  else { mesaj(M().erken); avBitir(); }
};
// sahil yarışı
const KAPI = [...Array(12)].map((_, i) => { const a = Math.PI / 2 + (i + 1) * Math.PI / 6, r = Math.min(cimR(a) + .7, kumR(a) - .6); return { x: Math.cos(a) * r, z: Math.sin(a) * r, a }; }); let yaris = null;
const halka = new T.Mesh(new T.TorusGeometry(1.25, .13, 8, 28), new T.MeshBasicMaterial({ color: '#ffd23f' })); halka.visible = false; sahne.add(halka);
const okm = (() => { const m = new T.Mesh(new T.ConeGeometry(.2, .5, 4), new T.MeshBasicMaterial({ color: '#ffd23f' })); m.geometry.rotateX(Math.PI / 2); m.visible = false; sahne.add(m); return m; })();
etk('yaris').fn = () => { yaris = { t: -3, i: 0, s: 4 }; O.x = 0; O.z = 23.4; O.yon = -Math.PI / 2; O.hiz = 0; isaret = null; tus.clear(); yakin = null; $('#eylem').hidden = true; mesaj(M().halka, 8); };
const yarisBitir = () => { yaris = null; halka.visible = okm.visible = false; $('#sure').hidden = true; };
// balon turu
etk('balon').fn = () => { durum = 'balon'; balon.t = 0; tus.clear(); isaret = null; yakin = null; $('#eylem').hidden = true; mesaj(M().ucus, 8); ezgi([0, 7, 12, 16], .14); };
let gol = 0, sonTus = null; const calinan = new Set();
function etkinlikler(dt, t) {
  // balık
  if (av) { av.t += dt; const b = av.tut !== undefined; if (!b) { const v = av.t > av.an && av.t < av.an + 1.3; if (v && !av.uyari) { av.uyari = true; $('#eylem').textContent = 'E  ' + M().cek; $('#eylem').hidden = false; mesaj(M().cek + '!', 2); ses(880, .1, 'square', .06); ses(1175, .14, 'square', .06, .1); } if (av.t > av.an + 1.3) { mesaj(M().kacti); avBitir(); } else { const f = Math.min(1, av.t / .5); samandira.position.set(kar(36.6, 38.2, f), kar(1.2, -.72, f) + Math.sin(f * Math.PI) * 1.2 + (v ? -.16 + Math.sin(t * 30) * .06 : Math.sin(t * 2.5) * .035), -3); if (v && R() < .5) su.at(38.2, -.6, -3, r2(-1, 1), r2(1, 2.4), r2(-1, 1), '#d9f7f7', .5, 9); } } else { av.z += dt; const f = Math.min(1, av.z / .9), m = baliklar[av.tut]; m.position.set(kar(38.2, O.x, f), kar(-.6, 2.75, f) + Math.sin(f * Math.PI) * 1.6, -3); m.rotation.set(0, t * 3, f < 1 ? av.z * 7 : 0); samandira.visible = ip.visible = false; if (av.z > 3) { m.visible = false; avBitir(); } }
    if (av && ip.visible) { v3.set(0, -.17, 2.09); O.d2.localToWorld(v3); const p = ip.geometry.attributes.position; for (let i = 0; i < 12; i++) { const f = i / 11; p.setXYZ(i, kar(v3.x, samandira.position.x, f), kar(v3.y, samandira.position.y, f) - Math.sin(f * Math.PI) * .35, kar(v3.z, samandira.position.z, f)); } p.needsUpdate = true; } }
  // yarış
  if (yaris) { const o = yaris.t; yaris.t += dt; const s = $('#sure'); s.hidden = false; if (yaris.t < 0) { const n = Math.ceil(-yaris.t); if (n !== yaris.s) { yaris.s = n; ses(440, .14, 'square', .06); } s.textContent = n; } else { if (o < 0) { ses(880, .4, 'square', .06); } s.textContent = `${yaris.t.toFixed(1)} ${M().sn}   ${yaris.i}/12`; const k = KAPI[yaris.i]; if (Math.hypot(O.x - k.x, O.z - k.z) < 2.1) { yaris.i++; ses(660 + yaris.i * 40, .15, 'triangle', .12); patla(k.x, 1.2, k.z, 18, ['#ffd23f', '#fff'], 6, 3); if (yaris.i === 12) { const q = yaris.t, y = !rekor || q < rekor; if (y) { rekor = q; try { localStorage.setItem('rekor', q.toFixed(1)); } catch (e) {} } mesaj(M().bitti(q.toFixed(1), rekor.toFixed(1), y), 7); ezgi([0, 4, 7, 12]); yarisBitir(); basar('yaris'); } } else if (yaris.t > 75) { mesaj(M().sureb); yarisBitir(); } } }
  halka.visible = okm.visible = !!yaris; if (yaris) { const k = KAPI[yaris.i]; halka.position.set(k.x, 1.05 + Math.sin(t * 3) * .08, k.z); halka.rotation.y = -k.a; const a = Math.atan2(k.x - O.x, k.z - O.z); okm.position.set(O.x + Math.sin(a) * 1.1, 2.35 + O.y, O.z + Math.cos(a) * 1.1); okm.rotation.y = a; }
  // futbol
  { const b = topg; kaleci.position.x = 15 + Math.sin(t * 1.35) * 1.05; kaleci.rotation.z = Math.cos(t * 1.35) * .1; if (b.bek > 0) { b.bek -= dt; if (b.bek <= 0) Object.assign(b, { x: 15, y: 1.6, z: 6, vx: 0, vy: 0, vz: 0 }); }
    const dx = b.x - O.x, dz = b.z - O.z, d = Math.hypot(dx, dz) || 1; if (d < .66 && b.y < O.y + 1.1 && durum === 'oyun') { const g = Math.max(O.hiz * 1.75, 2.2); if (O.hiz > .5) { b.vx = dx / d * g * .55 + (O.dx || 0) * g * .55; b.vz = dz / d * g * .55 + (O.dz || 0) * g * .55; b.vy = O.hiz > 6 ? 3.4 : 1.3; ses(150, .1, 'sine', .25, 0, 70); } b.x = O.x + dx / d * .68; b.z = O.z + dz / d * .68; }
    const kx = b.x - kaleci.position.x, kz = b.z - 2.65; if (b.bek <= 0 && b.y < 1.2 && Math.abs(kx) < .58 && Math.abs(kz) < .45) { b.vz = Math.abs(b.vz) * .75 + 1.5; b.vx += kx * 4; b.z = 3.12; ses(220, .09, 'square', .05); if (d < 9) mesaj(M().kurtardi, 2); }
    b.vy -= 15 * dt; const hz = Math.hypot(b.vx, b.vz), n = Math.ceil(hz * dt / .15) || 1; for (let i = 0; i < n; i++) { const px = b.x + b.vx * dt / n, pz = b.z + b.vz * dt / n, q = { x: px, z: pz }; if (b.y < 2) cozCarp(q); const nx = q.x - px, nz = q.z - pz, m = Math.hypot(nx, nz); if (m > .001) { const v = (b.vx * nx + b.vz * nz) / m; if (v < 0) { b.vx -= 1.55 * v * nx / m; b.vz -= 1.55 * v * nz / m; } } b.x = q.x; b.z = q.z; }
    const yy = yukseklik(b.x, b.z) + .27; b.y += b.vy * dt; if (b.y < yy) { b.y = yy; b.vy = b.vy < -1.4 ? -b.vy * .55 : 0; } const s = Math.exp(-dt * (b.y > yy + .05 ? .25 : 1.25)); b.vx *= s; b.vz *= s;
    b.g.position.set(b.x, b.y, b.z); if (hz > .05) { const e = V(b.vz, 0, -b.vx).normalize(); b.g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(e, hz * dt / .27)); }
    if (b.bek <= 0 && b.z < 2.15 && b.z > 1.1 && Math.abs(b.x - 15) < 1.6 && b.y < 1.75) { gol++; b.bek = 1.6; b.vx *= .2; b.vz *= .2; mesaj(M().gol(gol), 4); ezgi([0, 4, 7, 12, 12], .1); patla(15, 1.8, 2.6, 80, ['#ffd23f', '#f38ba8', '#8ec5ff', '#fff', '#7ff0b0'], 6, 5); basar('futbol'); }
    if (b.bek <= 0 && !sahada(b.x, b.z, 5) && hz < .3) b.bek = .4; }
  // dev piyano
  { let k = null; if (piyanoda(O.x, O.z) && O.y < .2) k = TUSLAR.slice(8).find(q => Math.abs(O.x - q.x) < q.w / 2 && Math.abs(O.z - q.z) < q.d / 2) || TUSLAR.slice(0, 8).find(q => Math.abs(O.x - q.x) < .45) || null; if (k && k !== sonTus && durum === 'oyun') { const f = 261.63 * 2 ** (k.n / 12); ses(f, 1, 'triangle', .2); ses(f * 2, .5, 'sine', .06); k.i = 1; patla(O.x, .3, O.z, 8, ['#' + k.p.getHexString(), '#fff'], 3, 2); if (!k.k) calinan.add(k.n); if (calinan.size === 8) basar('piyano'); } sonTus = k; for (const q of TUSLAR) { q.i = Math.max(q === k ? .55 : 0, q.i - dt * 1.6); q.m.material.color.lerpColors(q.r, q.p, q.i); q.m.position.y = q.y - (q === k ? .05 : 0); } }
  // balon
  if (balon.t >= 0) { balon.t += dt / 26; const u = balon.t, y = Math.sin(Math.min(1, u) * Math.PI) ** .6, a = -Math.PI / 2 + u * Math.PI * 2, r = 11 + Math.sin(u * Math.PI) * 5; if (u >= 1) { balon.t = -1; balon.g.position.set(0, 0, -11); balon.g.rotation.z = 0; O.x = 0; O.z = -9.2; O.y = 0; O.vy = 0; durum = 'oyun'; basar('balon'); } else { const k = Math.min(1, u * 6, (1 - u) * 6), e = k * k * (3 - 2 * k); balon.g.position.set(Math.cos(a) * r, y * 11 * e + Math.sin(t * 1.4) * .15 * e, Math.sin(a) * r); balon.g.rotation.z = Math.sin(t * .9) * .025; O.x = balon.g.position.x; O.y = balon.g.position.y + .24; O.z = balon.g.position.z; O.vy = 0; O.yon = aciYaklas(O.yon, Math.PI / 4, .05); } } balon.a.visible = balon.t >= 0 ? Math.sin(t * 1.7) > -.5 : Math.sin(t * .9) > .75; balon.a.scale.y = 1 + Math.sin(t * 24) * .2;
  // canlılar
  for (const m of martilar) { m.f += m.h * dt; const r = m.r; m.g.position.set(Math.cos(m.f) * r + 6, m.y + Math.sin(t * .5 + r) * .6, Math.sin(m.f) * r); m.g.rotation.set(0, m.h > 0 ? -m.f : -m.f + Math.PI, 0); const k = Math.sin(t * 7 + r) * (Math.sin(t * .5 + r * 2) > -.2 ? .55 : .1); m.k[0].rotation.z = -k; m.k[1].rotation.z = k; }
  for (const k of kelebek) { k.g.visible = gece < .5; k.g.position.set(k.x + Math.sin(t * .5 + k.f) * 1.8, .8 + Math.sin(t * 1.9 + k.f) * .35, k.z + Math.cos(t * .4 + k.f * 2) * 1.8); k.g.rotation.y = t * .4 + k.f; const a = Math.sin(t * 16 + k.f) * .9; k.k[0].rotation.z = -a; k.k[1].rotation.z = a; }
  { yunus.t += dt; if (yunus.t > 9) { yunus.t = 0; yunus.a = r2(-.35, .9); } const f = yunus.t / 1.5, v = yunus.t >= 0 && f < 1; if (v !== yunus.m.visible) { yunus.m.visible = v; const q = yunus.m.position; for (let i = 0; i < 20; i++) su.at(q.x || 99, -.7, q.z, r2(-1.5, 1.5), r2(1.5, 4), r2(-1.5, 1.5), '#eafcf6', .8, 9); } if (v) { const c = 34, a = yunus.a, x = Math.cos(a) * c, z = Math.sin(a) * c; yunus.m.position.set(x - Math.sin(a) * (f - .5) * 5, -1.1 + Math.sin(f * Math.PI) * 2.5, z + Math.cos(a) * (f - .5) * 5); yunus.m.rotation.set((f - .5) * 2.2, -a, 0, 'YXZ'); } }
  for (const [x, z] of [[9.4, 3.4], [-6.2, 5.4], [14.5, -14], [-12.5, -14.5]]) if (R() < dt * 1.6) toz.at(x + r2(-1.3, 1.3), r2(2, 3.6), z + r2(-1.3, 1.3), r2(-.5, .1), -.45, r2(-.3, .4), z === -14.5 ? '#efab4c' : '#f7bccb', r2(3, 5), .02);
  if (R() < dt * 5) toz.at(10.5, 5.8, -17, r2(.1, .5), r2(.6, 1), r2(-.2, .2), R() < .5 ? '#e4e6e8' : '#c3c8cc', r2(1.4, 2.6), -.1);
}
// kıyafet ve ses düğmeleri
let kiy = 0; const giydir = i => { kiy = i % KIYAFET.length; O.takim.forEach((l, j) => l.forEach(m => { m.visible = j === kiy; })); try { localStorage.setItem('kiyafet', kiy); } catch (e) {} };
const kiyDegis = () => { giydir(kiy + 1); ses(520, .12, 'triangle', .1); if (durum !== 'giris') { mesaj(KIYAFET[kiy][kok.lang], 2); patla(O.x, O.y + .9, O.z, 18, ['#fff', '#ffd23f'], 3, 2); } };
try { giydir(+localStorage.getItem('kiyafet') || 0); } catch (e) {}
document.querySelectorAll('.kiy').forEach(b => { b.onclick = () => { kiyDegis(); b.blur(); }; });
document.querySelectorAll('.yk').forEach(b => { b.onclick = () => { yakinlas(+b.dataset.k); b.blur(); }; });
$('#ses').onclick = () => { sesAcik = !sesAcik; try { localStorage.setItem('ses', sesAcik ? '1' : '0'); } catch (e) {} yaz(); ses(660, .15); };

// ============ Oyun döngüsü ============
const cozCarp = o => { for (const e of engel) { if (e.r) { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz), m = e.r + .34; if (d < m && d > 0) { o.x = e.x + dx / d * m; o.z = e.z + dz / d * m; } } else { const p = .34; if (o.x > e.x0 - p && o.x < e.x1 + p && o.z > e.z0 - p && o.z < e.z1 + p) { const a = [o.x - e.x0 + p, e.x1 + p - o.x, o.z - e.z0 + p, e.z1 + p - o.z], k = a.indexOf(Math.min(...a)); if (k === 0) o.x = e.x0 - p; else if (k === 1) o.x = e.x1 + p; else if (k === 2) o.z = e.z0 - p; else o.z = e.z1 + p; } } }
  if (!iskelede(o.x, o.z)) { const a = Math.atan2(o.z, o.x), r = Math.hypot(o.x, o.z), m = kumR(a) - .35; if (r > m) { if (o.x > 24 && Math.abs(o.z + 3) < 2.2) { o.z = sinir(o.z, -4.1, -1.9); o.x = Math.min(o.x, 35.9); } else { o.x = Math.cos(a) * m; o.z = Math.sin(a) * m; } } } };
const aciYaklas = (a, b, t) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return a + d * t; };
const odak = V(O.x, 1, O.z); let ppu = 58, sonZ = 0, tozZ = 0; const v3 = V(0, 0, 0);
function guncelle(dt) {
  const t = zaman.value += dt; gun = (gun + dt / 260) % 1; isik(gun);
  // oyuncu
  let mx = 0, mz = 0; if (durum === 'oyun' && !(yaris && yaris.t < 0)) { const s = (tus.has('d') ? 1 : 0) - (tus.has('s') ? 1 : 0), u = (tus.has('u') ? 1 : 0) - (tus.has('a') ? 1 : 0); mx = s * SAG.x - u * .7071; mz = s * SAG.z - u * .7071; if (!s && !u && isaret) { const dx = isaret.x - O.x, dz = isaret.z - O.z, d = Math.hypot(dx, dz); if (d > .3) { mx = dx / d; mz = dz / d; } else if (!basili) isaret = null; } }
  const l = Math.hypot(mx, mz); if (l && av) { baliklar.forEach(b => { b.visible = false; }); avBitir(); } const uzak = isaret ? Math.hypot(isaret.x - O.x, isaret.z - O.z) > 5 : false, max = (tus.has('h') || uzak ? 8.2 : 5) * (cay === 10 ? 1.4 : 1); O.hiz = kar(O.hiz, l ? max : 0, 1 - Math.exp(-dt * 12)); if (l) { O.dx = mx / l; O.dz = mz / l; O.yon = aciYaklas(O.yon, Math.atan2(mx, mz), 1 - Math.exp(-dt * 14)); }
  if (O.hiz > .05 && O.dx !== undefined) { const n = Math.ceil(O.hiz * dt / .2); for (let i = 0; i < n; i++) { O.x += O.dx * O.hiz * dt / n; O.z += O.dz * O.hiz * dt / n; cozCarp(O); } }
  const yer = yukseklik(O.x, O.z), yerde = O.y <= yer + .01; if (yerde && tus.has('z') && durum === 'oyun') { O.vy = 6.6; tozAt(6); ses(300, .14, 'sine', .07, 0, 520); } O.vy -= 19 * dt; O.y += O.vy * dt; if (O.y < yer) { if (O.vy < -5) tozAt(8); O.y = yer; O.vy = 0; }
  O.adim += O.hiz * dt * 2.5; const h = Math.min(1, O.hiz / 5), s = Math.sin(O.adim), hava = O.y > yer + .08; O.g.position.set(O.x, O.y, O.z); O.g.rotation.y = O.yon;
  O.b1.rotation.x = hava ? .5 : s * .85 * h; O.b2.rotation.x = hava ? -.35 : -s * .85 * h; O.k1.rotation.x = hava ? -2.3 : -s * .75 * h; O.k2.rotation.x = hava ? -2.3 : s * .75 * h; const co = Math.cos(O.adim); O.d1.rotation.x = O.d2.rotation.x = hava ? -.5 : -.14 - h * .75; O.z1.rotation.x = hava ? .9 : Math.max(0, -co) * 1.15 * h; O.z2.rotation.x = hava ? .5 : Math.max(0, co) * 1.15 * h; O.k1.rotation.z = -.07 - h * .05; O.k2.rotation.z = .07 + h * .05; O.govde.position.y = .5 + Math.abs(Math.cos(O.adim)) * .055 * h + Math.sin(t * 2.2) * .012 * (1 - h); O.govde.rotation.x = h * .09; O.kafa.rotation.y = (1 - h) * Math.sin(t * .7) * .16;
  if (durum === 'giris') { O.k2.rotation.z = 1.9; O.k2.rotation.x = 0; O.d2.rotation.x = 0; O.d2.rotation.z = .75 + Math.sin(t * 7) * .32 * (Math.sin(t * .8) > -.2 ? 1 : 0); } else O.d2.rotation.z = 0;
  if (av) { O.k2.rotation.x = av.tut !== undefined ? -2.7 : -.75 + (av.uyari ? Math.sin(t * 40) * .05 : 0); O.d2.rotation.x = -.35; if (av.tut !== undefined) O.k1.rotation.x = -2.7; } basan.value.set(O.x, O.y, O.z); etkinlikler(dt, t);
  if (h > .5 && yerde && (tozZ -= dt) < 0) { tozZ = .16; tozAt(1); }
  // kedi
  { const k = kedi.g.position; if (kedi.dost) { const dx = O.x - k.x, dz = O.z - k.z, d = Math.hypot(dx, dz); if (d > 1.5) { const v = Math.min(d * 2.2, 9) * dt; k.x += dx / d * v; k.z += dz / d * v; const q = { x: k.x, z: k.z }; cozCarp(q); k.x = q.x; k.z = q.z; k.y = yukseklik(k.x, k.z) + Math.abs(Math.sin(t * 13)) * .1; kedi.g.rotation.y = aciYaklas(kedi.g.rotation.y, Math.atan2(dx, dz), .2); } else k.y = yukseklik(k.x, k.z); } kedi.t.rotation.z = Math.sin(t * 2.6) * .4; }
  // toplanacaklar ve yakındaki yer
  for (const q of sayfalar) if (!q.alindi) { q.m.position.y = 1.4 + Math.sin(t * 2.4 + q.y.x) * .14; q.m.rotation.y = t * 1.5; if (R() < dt * 3) toz.at(q.y.x + r2(-.5, .5), r2(.6, 1.8), q.y.z + r2(-.5, .5), 0, .5, 0, '#ffd23f', .8, 0); }
  for (const c of caylar) if (c.var) { c.m.position.y = yukseklik(c.x, c.z) + .28 + Math.sin(t * 2.8 + c.x) * .08; if (R() < dt * 2.5) toz.at(c.x, .95, c.z, r2(-.1, .1), .6, r2(-.1, .1), '#ffffff', .8, 0); if (durum === 'oyun' && Math.hypot(O.x - c.x, O.z - c.z) < .95) { c.var = false; c.m.visible = false; cay++; ses(700 + cay * 60, .16); ses(1050 + cay * 90, .22, 'triangle', .1, .07); patla(c.x, .8, c.z, 16, ['#c2411f', '#ffb03a', '#fff'], 8, 3); yaz(); if (cay === 10) mesaj(M().cay, 6); } }
  if (durum === 'oyun') { let y = YER.find(y => Math.hypot(O.x - y.x, O.z - y.z) < 2.3) || null; if (!y && !kedi.dost && Math.hypot(O.x - kedi.g.position.x, O.z - kedi.g.position.z) < 1.8) y = kedi; if (!y) y = [KOSE, ...ETK].find(e => e.fn && !(e.id === 'yaris' && yaris) && Math.hypot(O.x - e.x, O.z - e.z) < e.r) || null; if (y !== yakin) { yakin = y; const e = $('#eylem'); e.hidden = !y; if (y) e.textContent = 'E  ' + (y === kedi ? M().sev : y.fn ? (av ? M().bekle : y.is[kok.lang]) : `${y[kok.lang]}: ${M().incele}`); } }
  // hareketli dünya
  kubbe.rotation.y = Math.sin(t * .12) * .9 + .5; vinc.rotation.y = Math.sin(t * .22) * 1.1; tekne.position.y = -.9 + Math.sin(t * 1.3) * .08; tekne.rotation.set(Math.sin(t * 1.1) * .04, .25, Math.sin(t * .9) * .05); huzme.rotation.y = t * .55; ates.children.forEach((m, i) => m.scale.set(1, 1 + Math.sin(t * (9 + i * 3)) * .2, 1)); if (R() < dt * 9) toz.at(9.5 + r2(-.25, .25), .9, 12 + r2(-.25, .25), r2(-.2, .2), r2(1, 2), r2(-.2, .2), R() < .5 ? '#ffb03a' : '#ee6b2f', r2(.5, 1.3), 0);
  for (let i = 0; i < 2; i++) if (R() < dt * 45) { const a = r2(0, 6.283); su.at(Math.cos(a) * 1.35, 1.2, Math.sin(a) * 1.35, Math.cos(a) * 1.1, 2.6, Math.sin(a) * 1.1, R() < .5 ? '#d9f7f7' : '#8fdde2', .72, 9); }
  for (const b of bulutlar) { b.position.x += dt * .75; b.position.z += dt * .2; if (b.position.x > 46) { b.position.x = -44; b.position.z = r2(-24, 18); } }
  if (bocek.o.visible) { bocek.t.forEach((b, i) => { bocek.p[i * 3] = b[0] + Math.sin(t * .6 + b[3]) * 1.2; bocek.p[i * 3 + 1] = Math.sin(t * 2 + b[3] * 3) > -.3 ? b[1] + Math.sin(t + b[3]) * .3 : -99; bocek.p[i * 3 + 2] = b[2] + Math.cos(t * .5 + b[3]) * 1.2; }); bocek.o.geometry.attributes.position.needsUpdate = true; }
  if (sonAn) { const g = t - sonAn; noktalar.forEach((n, i) => { const f = sinir((g - .5 - i * .45) / .9, 0, 1), e = 1 - (1 - f) ** 3; n.visible = f > 0; n.position.y = kar(13, 6.15, e) + (f === 1 ? Math.sin(t * 1.6 + i) * .06 : 0); n.scale.setScalar(.4 + e * .6); if (f === 1 && !n.userData.p) { n.userData.p = true; patla(n.position.x, 6, n.position.z, 60, ['#ffd23f', '#fff', '#f38ba8', '#7ff0b0', '#8ec5ff'], 6, 6); } }); if (g > 1.6 && g < 9 && R() < dt * 3) patla(r2(-6, 6), r2(6, 9), r2(-6, 6), 34, [['#ffd23f', '#fff'], ['#f38ba8', '#fff'], ['#8ec5ff', '#7ff0b0']][Math.floor(R() * 3)], 5, 4.5); }
  toz.adim(dt); su.adim(dt);
  // kamera
  const son5 = sonAn && t - sonAn < 7, d_ = dar(); let hx = O.x, hy = O.y * .4 + 1, hz = O.z, hp = H / (d_ ? 21 : 14.6) * yk;
  if (durum === 'giris') { hp = H / (d_ ? 7.4 : 4.3); hy = 1.12; const k = d_ ? 0 : W / hp * .2; hx -= SAG.x * k; hz -= SAG.z * k; if (d_) hy -= 1.5; }
  else if (durum === 'balon') { hy = O.y + 1.5; hp = H / (d_ ? 48 : 36); hx *= .55; hz *= .55; hy *= .6; }
  else if (son5) { hx = 1.5; hz = 1.5; hy = 3.2; hp = H / (d_ ? 19 : 12); }
  else if (gosterilen) { const y = gosterilen; hx = kar(y.bx, y.x, .45); hz = kar(y.bz, y.z, .45); hy = 2.6; hp = H / (d_ ? 21 : 12.4); const k = d_ ? 0 : W / hp * .16; hx += SAG.x * k; hz += SAG.z * k; if (d_) hy -= 5; }
  const f = 1 - Math.exp(-dt * (durum === 'giris' ? 50 : 4.2)); odak.x = kar(odak.x, hx, f); odak.y = kar(odak.y, hy, f); odak.z = kar(odak.z, hz, f); ppu = kar(ppu, hp, 1 - Math.exp(-dt * (durum === 'giris' ? 50 : durum === 'balon' ? 1.2 : durum === 'oyun' && !son5 ? 6 : 2.8)));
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
  son.uniforms.pu.value = ppu; parilti(); gecir(son, null);
  if (durum !== 'giris') for (const y of HEP) { v3.set(y.x, y.id === 'yaris' ? 3.6 : 2.7, y.z).project(kamera); const x = (v3.x + 1) / 2 * innerWidth, k = (1 - v3.y) / 2 * innerHeight, g = Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && durum === 'oyun' && k > 110 && y !== yakin; y.e.style.opacity = g ? 1 : 0; if (g) y.e.style.transform = `translate(${Math.round(x)}px,${Math.round(k)}px) translate(-50%,-100%)`; }
}
sahne.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) gecis.push({ o, k: o.material, gizli: !!o.userData.gizli, m: o.userData.bayrak || normalM }); });
boyut(); ppu = H / 4.3; isik(gun); yaz();
let kareler = 0; let yavas = 0; const dongu = z => { const f = z - sonZ; if (f < 200) { yavas = yavas * .97 + f * .03; if (yavas > 27 && kareler > 150 && kalite < 2) { kalite++; yavas = 0; kareler = 0; boyut(); } } const dt = Math.min(.05, (z - sonZ) / 1000 || .016); sonZ = z; if (!$('#cv').open) { guncelle(dt); ciz(); kareler++; } requestAnimationFrame(dongu); };
if (sakin) bulutlar.forEach(b => { b.visible = false; });
document.fonts.load('600 20px "Jersey 15"').catch(() => {}).finally(() => { $('#basla').disabled = false; yaz(); requestAnimationFrame(dongu); });
if (location.hostname === 'localhost') window.OYUN = { yk: () => [yk, ppu], topg, balon, biten, KAPI, boy: () => [W, H, olcek, kalite], T, sahne, O, YER, gl, guncelle, ciz, kedi, caylar, kare: () => kareler, durum: () => ({ durum, sayi, cay, gece, gun }), saat: g => { gun = g; } };
