// Carte 3D des îles : relief de data/relief.js, zones de terrain.js, bâtiments et arbres en blocs (dessins originaux). WebGL 2, sans bibliothèque.
// Rendu : soleil avec ombres portées, matières dessinées pixel par pixel dans le shader, ombres de contact, ciel et brume.
const Carte3D = (() => {
  const { rgb, hasard, bruit } = Terrain, FOV = .6;
  let gl, cv, vao, nb = 0, R, haut, vw = 1, vh = 1, air, ile, creuse = false, cam = { yaw: .5, pitch: .8, dist: 100, t: [0, 0, 0] }, loin = 100, M = null, coupe = 1e4;

  const BRUIT = `
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float bv(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+e.yyy),f.x),f.y),f.z);}`;
  const VS = `#version 300 es
precision highp float;in vec3 p;in vec4 c;uniform mat4 m,om;out vec3 k,w,o;flat out int t,f;
const vec3 N[6]=vec3[6](vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(-1,0,0),vec3(1,0,0));uniform float grain;
void main(){gl_Position=m*vec4(p,1.);k=c.rgb;w=p;int a=int(c.a*255.+.5);t=a/8;f=a%8;vec4 s=om*vec4(p+N[f]*grain,1.);o=s.xyz*.5+.5;}`;
  // Matières : 0 uni, 1 herbe, 2 feuillage, 3 eau, 4 bois, 5 lumière, 6 pierre taillée, 7 sable ou neige, 8 nuage, 9 roche, 10 fairy soul.
  const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 k,w,o;flat in int t,f;uniform float h,force,cible,voile;uniform vec3 oeil,sol,csol,cciel,cbas,brume;uniform sampler2DShadow ombre;out vec4 r;${BRUIT}
const vec3 N[6]=vec3[6](vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(-1,0,0),vec3(1,0,0));
void main(){
 if(w.y>h)discard;if(cible>.5){r=vec4(t==10?1.:0.);return;}
 vec3 n=N[f],q=w-n*.02,c=k;float px=length(fwidth(w)),fin=1.-smoothstep(.06,.2,px),gros=1.-smoothstep(.5,1.6,px);
 float a=(h1(floor(q*8.)+7.)-.5)*fin,b=(h1(floor(q)+3.)-.5)*gros,l=bv(w*.11)-.5;vec2 u=f<2?w.xz:f<4?w.xy:w.zy;
 if(t==0)c*=1.+.14*a+.07*b;
 else if(t==1){c*=1.+.42*a+.16*b+.34*l;c=mix(c,c*vec3(1.14,1.03,.7),smoothstep(.0,.4,bv(w*.045+9.)-.45));}
 else if(t==2){float e=h1(floor(q*4.)+11.);if(px<.22&&e<.2)discard;c*=mix(1.,.58+.8*e,1.-smoothstep(.12,.5,px))*(1.+.3*b+.25*l);}
 else if(t==4){float y=f<2?u.y:u.y,g=fract(y);c*=1.+.22*(h1(vec3(floor(y),floor(u.x*.25+floor(y)*.37),2.))-.5)*gros+.2*(h1(vec3(floor(u.x*3.),floor(y*8.),5.))-.5)*fin;if(g<.13)c*=1.-.32*fin;}
 else if(t==6){float y=u.y*2.,g=u.x+floor(y)*.5;c*=1.+.2*(h1(vec3(floor(g),floor(y),4.))-.5)*gros+.14*a;if(fract(y)<.16||fract(g)<.08)c*=1.-.24*fin;c*=1.+.16*l;}
 else if(t==7)c*=1.+.1*a+.05*b+.1*l;
 else if(t==9){float s=bv(vec3(w.x*.16,w.y*.42,w.z*.16)),z=bv(w*vec3(.7,1.1,.7));c*=.66+.42*s+.3*z*gros+.24*a+.14*b;}
 vec3 v=normalize(oeil-w);c=pow(clamp(c,0.,1.),vec3(2.5));if(t!=10)c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),t==5?0.:.2);
 float om=1.;if(force>0.&&t!=8&&o.x>0.&&o.x<1.&&o.y>0.&&o.y<1.){om=0.;vec2 e=1./vec2(textureSize(ombre,0));for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)om+=texture(ombre,vec3(o.xy+vec2(i,j)*e*1.1,o.z-.0006));om=mix(1.,om/9.,force);}
 if(t==5)c*=1.5;else if(t==10)c*=1.7;else if(t==8)c=c*(1.6+.5*n.y);
 else{vec3 amb=mix(cbas,cciel,n.y*.5+.5);
  if(t==3){vec3 g=normalize(n+.16*vec3(bv(w*.9)-.5,0,bv(w*.9+40.)-.5)+.05*vec3(a,0,-a));float fr=.05+.75*pow(1.-max(dot(g,v),0.),4.);
   c=c*(.42+.3*bv(w*.2))*(csol*max(dot(n,sol),0.)*om*.8+amb)+0.;c=mix(c,cciel*1.15,fr)+csol*om*pow(max(dot(reflect(-sol,g),v),0.),90.)*.9;}
  else c*=csol*(max(dot(n,sol),0.)+(t==2?.18:0.))*om+amb;}
 float d=length(oeil-w)*voile;c=mix(c,brume,(1.-exp(-d*d))*.72);
 c*=.6;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);r=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
  // Second passage : ombres de contact dans les creux, puis ciel derrière l'île.
  const VF = '#version 300 es\nin vec3 p;out vec2 n;void main(){n=p.xy;gl_Position=vec4(p.xy,0.,1.);}';
  const FF = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 n;uniform sampler2D img,prof;uniform vec4 z;uniform vec3 X,Y,Z,haut,horizon,bas;uniform float etoiles,contact;out vec4 r;${BRUIT}
float li(vec2 u){float d=texture(prof,u).r*2.-1.;return z.y/(d+z.x);}
vec3 vu(vec2 u){float d=li(u);return vec3((u*2.-1.)*z.zw*d,-d);}
void main(){vec2 u=n*.5+.5;vec4 c=texture(img,u);vec3 d=normalize(X*n.x*z.z+Y*n.y*z.w-Z);
 vec3 s=d.y>0.?mix(horizon,haut,pow(min(1.,d.y*1.6),.6)):mix(horizon,bas,pow(min(1.,-d.y*1.3),.7));
 if(etoiles>0.){float e=h1(floor(d*190.));if(e>.9965)s+=etoiles*(e-.9965)*280.*vec3(.8,.75,1.);}
 if(contact>0.&&c.a>.5){vec3 p=vu(u),e1=1./vec2(textureSize(prof,0)).xyy*vec3(1,1,0),a1=vu(u+e1.xz)-p,a2=p-vu(u-e1.xz),b1=vu(u+e1.zy)-p,b2=p-vu(u-e1.zy),g=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2));float R=clamp(-p.z*.01,1.4,7.),e=0.,t=6.28*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));vec2 q=clamp(R/-p.z/z.zw*.5,vec2(.003),vec2(.09));
  for(int i=0;i<16;i++){float a=t+float(i)*2.4,l=sqrt((float(i)+.5)/16.);vec2 T=vec2(textureSize(prof,0));vec3 v=vu((floor((u+vec2(cos(a),sin(a))*q*l)*T)+.5)/T)-p;e+=max(0.,dot(v,g)+p.z*.0016-.04*R)/(dot(v,v)+R*R*.03)*step(dot(v,v),R*R*4.);}
  c.rgb*=mix(1.,max(.35,1.-e*R*.055),contact);}
 r=vec4(mix(s,c.rgb,c.a),1.);}`;
  const programme = (vs, fs) => {
    const p = gl.createProgram(), noms = {};
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(o)); }
    gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'c'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    for (let k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); k--;) { const n = gl.getActiveUniform(p, k).name; noms[n] = gl.getUniformLocation(p, n); }
    return { p, u: noms };
  };
  let peinture, voute, ecran, ombre, cote = 2048, cibles = null;
  function ouvrir(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) return false;
    peinture = programme(VS, FS); voute = programme(VF, FF); if (!peinture || !voute) return false;
    ecran = gl.createVertexArray(); gl.bindVertexArray(ecran); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    // Carte des ombres, vue depuis le soleil.
    cote = Math.min(innerWidth < 700 ? 2048 : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)); ombre = { t: gl.createTexture(), f: gl.createFramebuffer() };
    gl.bindTexture(gl.TEXTURE_2D, ombre.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, cote, cote);
    for (const [a, b] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ombre.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, ombre.t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }
  // Images de travail : dessin lissé (4 échantillons), puis copie lisible par le second passage.
  function preparer(w, h) {
    if (cibles && cibles.w === w && cibles.h === h) return cibles;
    if (cibles) { cibles.r.forEach(o => gl.deleteRenderbuffer(o)); cibles.t.forEach(o => gl.deleteTexture(o)); [cibles.f, cibles.g].forEach(o => gl.deleteFramebuffer(o)); }
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = gl.createFramebuffer(), g = gl.createFramebuffer(), genres = [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]];
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); const r = genres.map(([t, a]) => { const o = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, t, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, o); return o; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, g); const t = genres.map(([t, a]) => { const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o); gl.texStorage2D(gl.TEXTURE_2D, 1, t, w, h); for (const x of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, x, gl.NEAREST); for (const x of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, a, gl.TEXTURE_2D, o, 0); return o; });
    return cibles = { w, h, f, g, r, t };
  }
  // Lumière de chaque île : ciel (zénith, horizon, dessous), soleil, lumière du ciel et du sol, force des ombres.
  const JOUR = { ciel: ['#3f7fc9', '#b9d6ea', '#86aecb'], soleil: [2.7, 2.4, 1.95], haut: [.62, .78, 1.05], bas: [.3, .27, .22], ombre: 1 };
  const AIR = {
    crimson_isle: { ciel: ['#1d0808', '#6e2414', '#34100b'], soleil: [2.3, 1.45, .95], haut: [.72, .42, .36], bas: [.5, .2, .1], ombre: .85 },
    combat_1: { ciel: ['#4b5264', '#a4a8b4', '#6b7080'], soleil: [2, 1.85, 1.7], haut: [.62, .68, .82], bas: [.26, .25, .25], ombre: .9 },
    winter: { ciel: ['#4c86c4', '#d2e2ee', '#a2bfd6'], soleil: [2, 1.86, 1.62], haut: [.55, .7, .98], bas: [.36, .4, .46], ombre: 1 },
    foraging_2: { ciel: ['#4d7f94', '#bccfc4', '#86a59c'], soleil: [2.5, 2.3, 1.75], haut: [.6, .78, .86], bas: [.24, .27, .2], ombre: 1 },
    fishing_1: { ciel: ['#5d7f80', '#c3c9a6', '#8f9d80'], soleil: [2.5, 2.2, 1.55], haut: [.6, .72, .7], bas: [.26, .26, .18], ombre: 1 },
    foraging_3: { ciel: ['#5b8fc0', '#ecd0a8', '#c79f78'], soleil: [2.9, 2.3, 1.6], haut: [.66, .7, .82], bas: [.38, .24, .16], ombre: 1 },
    combat_3: { ciel: ['#05030a', '#1a1028', '#08050f'], soleil: [1.25, 1.1, 1.35], haut: [.95, .85, 1.2], bas: [.4, .3, .55], ombre: 0, etoiles: 1 },
    mining_2: { ciel: ['#08080b', '#1a1a20', '#0b0b0e'], soleil: [1.3, 1.2, 1.05], haut: [1.05, 1, .95], bas: [.4, .36, .32], ombre: 0 },
    mining_3: { ciel: ['#070a12', '#18202c', '#0a0e16'], soleil: [1.3, 1.22, 1.1], haut: [1, 1.02, 1.08], bas: [.36, .36, .38], ombre: 0 },
    dungeon_hub: { ciel: ['#0a0e1a', '#2b3448', '#121826'], soleil: [1.3, 1.25, 1.2], haut: [.95, 1, 1.12], bas: [.36, .36, .4], ombre: 0, etoiles: .6 },
  };
  const SOLEIL = [-.52, .72, .46];
  // Matière d'une couleur de modèle ; « ~ » en fin de couleur marque un feuillage.
  const matieres = {};
  function matiere(hex, s) {
    if (hex.endsWith('~')) return 2;
    const cle = hex + (/^(roc|strate|colonne|fumerolle)/.test(s) ? '*' : ''); if (cle in matieres) return matieres[cle];
    const [r, g, b] = rvb(hex).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0, t = !d ? 0 : 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return matieres[cle] = r > .98 && sat > .6 && t > 14 && t < 58 && b < .7 ? 5 : cle.endsWith('*') ? 9 : sat < .14 && l > .2 && l < .74 ? 6 : t > 12 && t < 43 && sat > .16 && sat < .62 && l < .54 ? 4 : t > 68 && t < 165 && sat > .14 && l < .5 ? 2 : 0;
  }

  const { SOL, M: D, DECOR, ROCHE, ROCHEBIOME, GRIS, oct } = Modeles3D;
  const LIQUIDES = new Set(['eau', 'eauprofonde', 'glace', 'lagon', 'etang', 'acide', 'lave']);
  // Rayon dégagé autour des grands monuments, en blocs.
  const GRANDS = { volcan: 95, forteresse: 52, cathedrale: 52, bastion: 48, crane: 44, ruinescrimson: 40, dojo: 34, chateau: 42, colisee: 32, carnaval: 23, monticule: 42, squelette: 26, mairie: 20, palais: 36, manoir: 25, arbregeant: 14, cerisiergeant: 7, tentetorrhus: 8, autel: 18, longhouse: 19, golem: 13 };
  const LACS = new Set(['eauprofonde', 'glace', 'lagon', 'etang', 'acide']);
  // Zones des grottes à étages : chaque niveau a sa couleur.
  const NIVEAU = { 'Lapis Quarry': 'lapis', 'Redstone Caverns': 'redstone', "Piglin's Den": 'desertorange', Slimehill: 'slime', 'Diamond Reserve': 'diamant' };
  const SOLS = { lapis: [['#6f86c9', '#667dbf', '#5d74b5'], ['#6b7080', '#565b6a', '#434754']], redstone: [['#b06a6c', '#a66163', '#9c585a'], ['#6b5a60', '#564850', '#433840']], slime: [['#7fb56c', '#76ab63', '#6da15a'], ['#5f6a5c', '#4d574b', '#3d453b']], diamant: [['#8cc5cf', '#83bbc5', '#7ab1bb'], ['#5f7078', '#4d5c63', '#3d494f']] };
  const octets = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), couleurs = {}, rvb = h => couleurs[h] ??= rgb((h.length === 4 ? '#' + [...h.slice(1)].map(k => k + k).join('') : h).slice(0, 7));

  // « passage » : points du chemin sous terre ; le terrain est alors ouvert autour, en tranchée.
  function charger(i, passage) {
    const r0 = window.RELIEF[i.id], n0 = !r0.y ? 1 : r0.c >= 2.5 ? 2 : 1, r = R = { ...r0, c: r0.c / n0, w: r0.w * n0, h: r0.h * n0 }, { c, x0, z0, w, h } = r, m = window.ILES[i.id], T = Math.max(w, h) * c, graine = [...i.id].reduce((a, k) => a * 31 + k.charCodeAt(0) | 0, 7), meme = ile === i.id;
    ile = i.id; air = { ...JOUR, ...AIR[i.id] };
    const { sol, cles } = Terrain.tracer(i, w, h, -x0 / c - .5, -z0 / c - .5, 1 / c), biome = k => SOLS[k] || (SOL[k] ? [SOL[k], ...Terrain.biomes[k].slice(1)] : Terrain.biomes[k]);
    let pos = new Float32Array(1 << 21), col = new Uint8Array(1 << 21), n = 0, v = 0;
    // Face d'un pavé : 0 dessus, 2 sud, 3 nord, 4 ouest, 5 est ; « e » éclaircit ou assombrit chaque coin.
    const quad = (q, k, f, t, e) => {
      if (v + 24 > col.length) { const p2 = new Float32Array(pos.length * 2), c2 = new Uint8Array(pos.length * 2); p2.set(pos); c2.set(col); pos = p2; col = c2; }
      for (const s of [0, 1, 2, 0, 2, 3]) { const o = e ? e[s] : 1; for (let j = 0; j < 3; j++) { pos[n++] = q[s * 3 + j]; col[v++] = Math.min(255, k[j] * o); } col[v++] = t * 8 + f; }
    };
    const pave = (a, y, b, A, Y, B, k, t) => { quad([a, Y, b, A, Y, b, A, Y, B, a, Y, B], k, 0, t); quad([a, y, B, A, y, B, A, Y, B, a, Y, B], k, 2, t); quad([a, y, b, A, y, b, A, Y, b, a, Y, b], k, 3, t); quad([a, y, b, a, y, B, a, Y, B, a, Y, b], k, 4, t); quad([A, y, b, A, y, B, A, Y, B, A, Y, b], k, 5, t); };
    const VERT = /^(herbe|foret|foretverte|jungle|sombre|cerisaie|bouleau|savane|marais|oasis|marecage|canyon|goblin|cimetiere|slime)$/, DOUX = /sable|neige|mesa|ble$|end/;
    const matsol = k => k === 'lave' ? 5 : LIQUIDES.has(k) ? 3 : VERT.test(k) ? 1 : DOUX.test(k) ? 7 : biome(k)[3] === 'dalles' ? 6 : 9;
    haut = new Float32Array(w * h).fill(NaN);
    const pas = 1, sommet = new Map(), xi = a => x0 + a * c, zi = b => z0 + b * c, ton = (a, b) => { const v = hasard(a, b, graine); return v < .5 ? 0 : v < .8 ? 1 : 2; }, creux = new Uint8Array(w * h);
    if (r.y) {
      const y0 = octets(r.y), bas = new Float32Array(w * h), bord = new Int16Array(w * h), li = (a, b) => y0[borne(b, 0, r0.h - 1) * r0.w + borne(a, 0, r0.w - 1)];
      // Affine les hauteurs entre les cases du relevé.
      const lire = (a, b) => { const u = (a + .5) / n0 - .5, t = (b + .5) / n0 - .5, p = Math.floor(u), q = Math.floor(t), e = u - p, f = t - q; return (li(p, q) * (1 - e) + li(p + 1, q) * e) * (1 - f) + (li(p, q + 1) * (1 - e) + li(p + 1, q + 1) * e) * f; };
      for (let k = 0; k < w * h; k++) if (sol[k]) haut[k] = Math.round(lire(k % w, k / w | 0) - (LIQUIDES.has(cles[sol[k] - 1]) ? 1 : 0));
      // L'île est épaisse au centre, fine au bord.
      for (let t = 0; t < 2; t++) for (let q = 0; q < w * h; q++) { const k = t ? w * h - 1 - q : q, a = k % w, b = k / w | 0, s = t ? 1 : -1; if (!sol[k]) continue; const v = [[a + s, b], [a, b + s]].map(([e, f]) => e < 0 || f < 0 || e >= w || f >= h ? 0 : bord[f * w + e]); bord[k] = Math.min(t ? bord[k] : 999, 1 + Math.min(...v)); }
      // Donne à chaque case la hauteur « part » (0 à 1) des cases voisines du même groupe.
      const niveler = (ok, part) => {
        const v = new Float32Array(w * h).fill(NaN);
        for (let d = 0; d < w * h; d++) if (ok(d, d) && v[d] !== v[d]) {
          const l = [d]; v[d] = 0;
          for (let q = 0; q < l.length; q++) { const k = l[q], a = k % w; for (const o of [a ? k - 1 : -1, a < w - 1 ? k + 1 : -1, k - w, k + w]) if (o >= 0 && o < w * h && ok(o, d) && v[o] !== v[o]) { v[o] = 0; l.push(o); } }
          const y = l.map(k => haut[k]).sort((p, q) => p - q)[l.length * part | 0]; for (const k of l) v[k] = y;
        }
        return v;
      };
      // Les lacs sont plats ; chaque îlot a son propre dessous, pour ne pas le poser sur une colonne.
      const lac = niveler((k, d) => sol[k] === sol[d] && LACS.has(cles[sol[k] - 1]), .4); for (let k = 0; k < w * h; k++) if (lac[k] === lac[k]) haut[k] = lac[k];
      const socle = niveler(k => sol[k], .25);
      for (const p of passage || []) for (let b = Math.max(0, Math.floor((p[2] - 34 - z0) / c)); b < Math.min(h, (p[2] + 34 - z0) / c); b++) for (let a = Math.max(0, Math.floor((p[0] - 34 - x0) / c)); a < Math.min(w, (p[0] + 34 - x0) / c); a++) {
        const k = b * w + a, y = Math.floor(p[1] + Math.max(0, Math.hypot(xi(a + .5) - p[0], zi(b + .5) - p[2]) - 3.5) * 1.9); if (sol[k] && haut[k] > y) { haut[k] = y; creux[k] = Math.hypot(xi(a + .5) - p[0], zi(b + .5) - p[2]) < 2.6 ? 2 : 1; }
      }
      for (let k = 0; k < w * h; k++) if (sol[k]) bas[k] = Math.min(haut[k] - c, socle[k] - T * (.012 + .0045 * Math.min(bord[k] / n0, 26) + .05 * bruit(k % w / 3 / n0, (k / w | 0) / 3 / n0, graine + 4) + .02 * bruit(k % w / 1.3, (k / w | 0) / 1.3, graine + 9)));
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
        const k = b * w + a; if (!sol[k]) continue;
        const nom = cles[sol[k] - 1], B = biome(nom), H = haut[k], x = xi(a), z = zi(b), cote = (e, f) => e < 0 || f < 0 || e >= w || f >= h || !sol[f * w + e] ? -1 : f * w + e;
        let g = B[0][nom === 'cerisaie' ? ton(a, b) : bruit(a * c / 9, b * c / 9, graine + 2) * 2.99 | 0]; if (B[3] === 'raies') g = B[0][b % 3]; if (B[3] === 'dalles') g = B[0][a + b & 1];
        const roche = (ROCHEBIOME[nom] && i.id !== 'hub' ? ROCHEBIOME[nom] : ROCHE[i.id] || GRIS).map(rvb), k0 = creux[k] === 2 ? rvb('#a98f68') : creux[k] ? roche[0] : rvb(g), mt = creux[k] ? 9 : matsol(nom), plus = (e, f) => { const o = cote(e, f); return o >= 0 && haut[o] > H + .5 ? 1 : 0; };
        const [N, S, O, E] = [plus(a, b - 1), plus(a, b + 1), plus(a - 1, b), plus(a + 1, b)], coin = (u, v, d) => 1 - .15 * (u + v + (u && v ? 1 : d));
        quad([x, H, z, x + c, H, z, x + c, H, z + c, x, H, z + c], k0, 0, mt, mt === 3 || mt === 5 ? null : [coin(N, O, plus(a - 1, b - 1)), coin(N, E, plus(a + 1, b - 1)), coin(S, E, plus(a + 1, b + 1)), coin(S, O, plus(a - 1, b + 1))]);
        const terre = creux[k] ? roche[1] : rvb(B[1][0]), mat2 = creux[k] || mt === 9 || mt === 6 ? 9 : mt === 7 ? 7 : 0;
        for (const [e, f, q, s] of [[a, b + 1, [x, z + c, x + c, z + c], 2], [a, b - 1, [x, z, x + c, z], 3], [a - 1, b, [x, z, x, z + c], 4], [a + 1, b, [x + c, z, x + c, z + c], 5]]) {
          const o = cote(e, f), mur = (y1, y2, k, t) => { if (y2 > y1) quad([q[0], y1, q[1], q[2], y1, q[3], q[2], y2, q[3], q[0], y2, q[1]], k, s, t); };
          if (o >= 0 && haut[o] >= H && bas[o] <= bas[k]) continue;
          const fin = o < 0 ? bas[k] : Math.max(bas[k], haut[o]), frange = mt === 1 ? .45 : mt === 3 || mt === 5 ? 30 : 1;
          const p = T * .012, l = [H, H - frange, H - 1 - Math.min(4, p * .7), H - 1 - p * 3, -1e3]; [[k0, mt], [mt === 1 || creux[k] ? terre : k0, mat2], [roche[0], 9], [roche[1], 9]].forEach(([t, g], j) => mur(Math.max(fin, l[j + 1]), l[j], t, g));
          if (o >= 0 && bas[o] > bas[k]) mur(bas[k], Math.min(bas[o], H), roche[2], 9);
        }
      }
    } else {
      const s = octets(r.sols), cases = new Map(), voisins = (a, b, y) => (cases.get(b * w + a) || []).some(v => Math.abs(v - y) <= 3);
      for (let k = 0; k < s.length; k += 4) { const j = s[k + 1] * w + s[k]; cases.has(j) ? cases.get(j).push(s[k + 2]) : cases.set(j, [s[k + 2]]); }
      for (let k = 0; k < s.length; k += 4) {
        const a = s[k], b = s[k + 1], y = s[k + 2], j = b * w + a, zone = NIVEAU[r.noms[s[k + 3]].replace(/^Hidden Caverns? \((.*)\)$/, '$1')], nom = zone || (i.id === 'mining_2' ? 'basalte' : cles[sol[j] - 1] || m.terres[0][0]), B = biome(nom), x = xi(a), z = zi(b), e = 3;
        if (!(haut[j] >= y)) { haut[j] = y; sommet.set(j, nom); }
        const g = rvb(B[0][B[3] === 'dalles' ? a + b & 1 : bruit(a * c / 9, b * c / 9, graine + 2) * 2.99 | 0]), f = rvb(B[1][1]), mt = matsol(nom), e2 = (e, f) => (cases.get(f * w + e) || []).some(v => v > y && v - y <= 5) ? .8 : 1, bN = e2(a, b - 1), bS = e2(a, b + 1), bO = e2(a - 1, b), bE = e2(a + 1, b);
        quad([x, y, z, x + c, y, z, x + c, y, z + c, x, y, z + c], g, 0, mt, [bN * bO, bN * bE, bS * bE, bS * bO]);
        if (!voisins(a, b + 1, y)) quad([x, y - e, z + c, x + c, y - e, z + c, x + c, y, z + c, x, y, z + c], f, 2, 9); if (!voisins(a, b - 1, y)) quad([x, y - e, z, x + c, y - e, z, x + c, y, z, x, y, z], f, 3, 9);
        if (!voisins(a - 1, b, y)) quad([x, y - e, z, x, y - e, z + c, x, y, z + c, x, y, z], f, 4, 9); if (!voisins(a + 1, b, y)) quad([x + c, y - e, z, x + c, y - e, z + c, x + c, y, z + c, x + c, y, z], f, 5, 9);
      }
    }
    // Arbres, rochers et monuments, à l'échelle du jeu. Le décor semé évite les fairy souls, les portails et les monuments.
    const lieux = window.LIEUX[i.id], esp = Math.max(4, T / 60), u1 = Math.min(1.7, Math.max(1, T / 420)), repere = [...i.souls, ...i.portails, ...i.warps];
    const poser = (s, x, z, e = 1, tour = 0, sol0) => {
      const y = sol0 ?? hauteur(x, z) ?? autour(x, z), k0 = ((z - z0) / c | 0) * w + ((x - x0) / c | 0); if (y === null || creux[k0]) return;
      const co = [1, 0, -1, 0][tour], si = [0, 1, 0, -1][tour];
      D[s]((a, b, d, l, t, p, k) => {
        const f = .955 + .09 * hasard(Math.round(a * 7), Math.round(b * 7), Math.round(d * 7) + graine % 997), [r1, r2, r3] = rvb(k); if (tour & 1) [l, p] = [p, l]; [a, d] = [a * co + d * si, d * co - a * si];
        pave(x + (a - l / 2) * e, y + b * e, z + (d - p / 2) * e, x + (a + l / 2) * e, y + (b + t) * e, z + (d + p / 2) * e, [r1 * f, r2 * f, r3 * f], matiere(k, s));
      });
    };
    const autour = (x, z) => { for (let d = 1; d < 9; d++) for (let a = 0; a < 8; a++) { const y = hauteur(x + Math.cos(a * .785) * d * 3, z + Math.sin(a * .785) * d * 3); if (y !== null) return y; } return null; };
    // Colonnes de roche arrondies le long des falaises, dont certaines dépassent du bord.
    if (r.y) for (let b = 1; b < h - 1; b++) for (let a = 1; a < w - 1; a++) {
      const k = b * w + a; if (!sol[k] || (sol[k - 1] && sol[k + 1] && sol[k - w] && sol[k + w]) || creux[k] || hasard(a, b, graine + 21) > .4 / n0) continue;
      const nom = cles[sol[k] - 1], c3 = (ROCHEBIOME[nom] && i.id !== 'hub' ? ROCHEBIOME[nom] : ROCHE[i.id] || GRIS), d = T * (.018 + .026 * hasard(a, b, graine + 22)), x = xi(a + .5), z = zi(b + .5), H = haut[k], long = T * (.03 + .1 * hasard(a, b, graine + 23)), haute = hasard(a, b, graine + 24) < .12 && !lieux.some(o => Math.hypot(o[1] - x, o[2] - z) < (GRANDS[o[0]] || 11) * (o[4] || 1) + d) && !repere.some(p => Math.hypot(p[0] - x, p[2] - z) < d + 4);
      const etage = (y, Y, q, t) => { if (Y > y) oct((x1, y1, z1, l, t1, p, q1) => pave(x + x1 - l / 2, y1, z + z1 - p / 2, x + x1 + l / 2, y1 + t1, z + z1 + p / 2, q1, 9), 0, y, 0, d * q, Y - y, rvb(c3[t])); };
      const top = H - pas - T * .006, f = H - long; etage(f, top, 1, a + b & 1); etage(f - d * .35, f, .8, 1); etage(f - d * .65, f - d * .35, .5, 2);
      if (haute) { const u = d * (.5 + hasard(a, b, graine + 25)); etage(top, top + u, .92, 0); etage(top + u, top + u * 1.35, .7, 0); etage(top + u * 1.35, top + u * 1.55, .4, 0); }
    }
    // The End : l'île est enfermée dans une coque d'éclats noirs, abaissée ici pour voir l'intérieur.
    if (i.id === 'combat_3') for (let k = 0; k < 46; k++) { const a = k * Math.PI / 23, q = .53 + .07 * hasard(k, 3, graine); poser('eclat', x0 + w * c * (.5 + Math.cos(a) * q), z0 + h * c * (.5 + Math.sin(a) * q), .8 + .7 * hasard(k, 4, graine), 0, -40 - 26 * hasard(k, 5, graine)); }
    for (let b = 0; b * esp < h * c; b++) for (let a = 0; a * esp < w * c; a++) {
      const x = x0 + (a + .1 + .8 * hasard(a, b, graine + 3)) * esp, z = z0 + (b + .1 + .8 * hasard(a, b, graine + 4)) * esp, k = ((z - z0) / c | 0) * w + ((x - x0) / c | 0), nom = r.y ? cles[sol[k] - 1] : sommet.get(k), dc = DECOR[nom];
      if (!dc || hauteur(x, z) === null || repere.some(p => Math.hypot(p[0] - x, p[2] - z) < 6 * u1) || lieux.some(o => Math.hypot(o[1] - x, o[2] - z) < (GRANDS[o[0]] || 11) * (o[4] || 1))) continue;
      let v = hasard(a, b, graine + 6) * 100 / (esp * esp); for (const s in dc) { const f = dc[s] / (u1 * u1); if (v < f) { poser(s, x, z, u1 * (.75 + .5 * hasard(a, b, graine + 7)), hasard(a, b, graine + 8) * 4 | 0); break; } v -= f; }
    }
    for (const [s, x, z, t, e, y] of lieux) poser(s, x, z, e, t, y);
    // Torches le long d'un passage ouvert.
    (passage || []).forEach((p, k) => { if (k % 5 === 2) { const x = p[0] + 2.6 * (k % 2 ? 1 : -1), z = p[2] + 2.6 * (k % 4 < 2 ? 1 : -1), y = Math.max(p[1], hauteur(x, z) ?? p[1]); pave(x - .15, y, z - .15, x + .15, y + 1.5, z + .15, [110, 78, 48], 4); pave(x - .3, y + 1.5, z - .3, x + .3, y + 2.1, z + .3, [255, 170, 60], 5); } });
    // La fairy soul elle-même : un petit bloc rose à ailes blanches.
    for (const [x, y, z] of i.souls) { pave(x - .1, y, z - .1, x + 1.1, y + 1.2, z + 1.1, [255, 90, 170], 10); for (const s of [-1.1, 1.4]) pave(x + s, y + .5, z + .4, x + s + .7, y + 1.6, z + .6, [255, 225, 240], 10); }
    const bornes0 = [...haut].find(v => v === v);
    if (m.ciel[2] !== 'nuages' && m.ciel[2] !== 'neige') { /* pas de nuages sous terre */ } else for (let k = 0; k < 16; k++) { const a = k * 2.4, d = T * (.62 + .3 * hasard(k, 1, graine)), l = T * (.05 + .06 * hasard(k, 2, graine)), x = x0 + w * c / 2 + Math.cos(a) * d, z = z0 + h * c / 2 + Math.sin(a) * d, y = (bornes0 ?? 70) - T * (.12 + .16 * hasard(k, 3, graine)); pave(x, y, z, x + l * 2, y + l * .28, z + l, [250, 253, 255], 8); pave(x + l * .4, y + l * .28, z + l * .15, x + l * 1.4, y + l * .5, z + l * .8, [255, 255, 255], 8); }
    if (vao) gl.deleteVertexArray(vao); vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const t of tampons.splice(0)) gl.deleteBuffer(t);
    [[pos.subarray(0, n), gl.FLOAT, false, 3], [col.subarray(0, v), gl.UNSIGNED_BYTE, true, 4]].forEach(([d, t, g, l], j) => { const o = gl.createBuffer(); tampons.push(o); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(j); gl.vertexAttribPointer(j, l, t, g, 0, 0); });
    nb = n / 3; coupe = 1e4; creuse = !!passage; coins(i); ombrer(); if (!meme) { cam.yaw = .5; cam.pitch = .8; cadrer(); }
  }
  const tampons = []; let bornes = [], niveaux = [];
  // Hauteur du sol à cet endroit, ou null hors de l'île.
  function hauteur(x, z) { const a = Math.floor((x - R.x0) / R.c), b = Math.floor((z - R.z0) / R.c), y = a < 0 || b < 0 || a >= R.w || b >= R.h ? NaN : haut[b * R.w + a]; return y === y ? y : null; }
  function coins(i) {
    bornes = i.souls.map(s => s.slice(0, 3)); niveaux = []; for (const [, x, z, , e = 1, y] of window.LIEUX[i.id]) { const h = y ?? hauteur(x, z); if (h !== null) bornes.push([x, h + 28 * e, z]); }
    if (R.y) { for (let b = 0; b < R.h; b += 3) for (let a = 0; a < R.w; a += 3) if (haut[b * R.w + a] === haut[b * R.w + a]) bornes.push([R.x0 + a * R.c, haut[b * R.w + a], R.z0 + b * R.c]); return; }
    const s = octets(R.sols), z = {};
    for (let k = 0; k < s.length; k += 4) { const p = [R.x0 + s[k] * R.c, s[k + 2], R.z0 + s[k + 1] * R.c], n = R.noms[s[k + 3]]; if (k % 48 === 0) bornes.push(p); if (i.id === 'mining_2' && NIVEAU[n]) (z[n] ??= []).push(p); }
    // Légende des étages, du plus haut au plus bas.
    niveaux = Object.entries(z).map(([n, l]) => [n, (SOLS[NIVEAU[n]] || Terrain.biomes[NIVEAU[n]])[0][0], l.reduce((a, p) => a + p[1], 0) / l.length]).sort((a, b) => b[2] - a[2]);
  }

  let axes, plans, lumiere;
  function matrice() {
    const { yaw, pitch, dist, t } = cam, L = vw / vh, f = 1 / Math.tan(FOV / 2), pres = Math.max(1, dist * .02), fin = dist * 4 + 2000, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const X = [cy, 0, -sy], Y = [-sy * sp, cp, -cy * sp], Z = [sy * cp, sp, cy * cp], o = t.map((v, j) => v + Z[j] * dist), p = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], a = (fin + pres) / (pres - fin), b = 2 * fin * pres / (pres - fin);
    axes = [X, Y, Z, o]; plans = [a, b, L / f, 1 / f];
    M = [0, 1, 2].flatMap(j => [X[j] * f / L, Y[j] * f, Z[j] * a, -Z[j]]).concat([-p(X, o) * f / L, -p(Y, o) * f, -p(Z, o) * a + b, p(Z, o)]);
  }
  const projeter = (x, y, z) => { const v = j => M[j] * x + M[4 + j] * y + M[8 + j] * z + M[12 + j], w = v(3); return w <= 0 ? null : [(v(0) / w + 1) / 2 * vw, (1 - v(1) / w) / 2 * vh]; };
  const mesurer = () => { vw = cv.clientWidth || vw; vh = cv.clientHeight || vh; };
  // Dessine l'île vue du soleil : tout ce qui est plus loin que cette image est à l'ombre.
  function ombrer() {
    const l = Math.hypot(...SOLEIL), S = SOLEIL.map(v => v / l), q = Math.hypot(S[0], S[2]), X = [S[2] / q, 0, -S[0] / q], Y = [S[1] * X[2], S[2] * X[0] - S[0] * X[2], -S[1] * X[0]], ax = [X, Y, S].map(a => { let u = 1e9, v = -1e9; for (const p of bornes) { const d = a[0] * p[0] + a[1] * p[1] + a[2] * p[2]; u = Math.min(u, d); v = Math.max(v, d); } return [a, u - 45, v + 45]; });
    lumiere = [0, 1, 2].flatMap(j => ax.map(([a, u, v], k) => a[j] * 2 / (v - u) * (k === 2 ? -1 : 1)).concat(0)).concat(ax.map(([, u, v], k) => -(u + v) / (v - u) * (k === 2 ? -1 : 1)), 1); lumiere.grain = Math.max(...ax.slice(0, 2).map(([, u, v]) => v - u)) / cote * 1.6;
    if (!air.ombre) return;
    const { u, p } = peinture; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, ombre.f); gl.viewport(0, 0, cote, cote); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.uniform1i(u.ombre, 1);
    gl.uniformMatrix4fv(u.m, false, lumiere); gl.uniformMatrix4fv(u.om, false, lumiere); gl.uniform1f(u.h, 1e4); gl.uniform1f(u.cible, 1); gl.uniform1f(u.force, 0); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, nb); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // Recule juste assez pour voir toute l'île.
  function cadrer() {
    mesurer(); M || matrice(); const b = [0, 1, 2].map(j => [Math.min(...bornes.map(p => p[j])), Math.max(...bornes.map(p => p[j]))]); cam.t = b.map(p => (p[0] + p[1]) / 2); cam.t[1] = b[1][0] * .7 + b[1][1] * .3;
    let z; for (let t = 0; t < 4; t++) { let a = 10; z = 6000; for (let k = 0; k < 24; k++) { cam.dist = (a + z) / 2; matrice(); bornes.every(p => { const q = projeter(...p); return q && q[0] > 12 && q[0] < vw - 12 && q[1] > 34 && q[1] < vh - 30; }) ? z = cam.dist : a = cam.dist; }
      cam.dist = z; matrice(); const q = bornes.map(p => projeter(...p)), m = j => { let u = 1e9, v = -1e9; for (const p of q) { u = Math.min(u, p[j]); v = Math.max(v, p[j]); } return (u + v) / 2; };
      if (t < 3) glisser(vw / 2 - m(0), vh / 2 - m(1)); }
    loin = cam.dist *= 1.1; matrice();
  }
  const lin = h => rvb(h).map(v => (v / 255) ** 2.2);
  function scene(w, h) {
    const { u, p } = peinture; gl.useProgram(p); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ombre.t); gl.uniform1i(u.ombre, 1);
    gl.uniformMatrix4fv(u.m, false, M); gl.uniformMatrix4fv(u.om, false, lumiere); gl.uniform1f(u.grain, lumiere.grain); gl.uniform1f(u.h, coupe); gl.uniform1f(u.cible, 0); gl.uniform1f(u.force, air.ombre); gl.uniform1f(u.voile, .42 / loin); gl.uniform3fv(u.oeil, axes[3]);
    const l = Math.hypot(...SOLEIL); gl.uniform3fv(u.sol, SOLEIL.map(v => v / l)); gl.uniform3fv(u.csol, air.soleil); gl.uniform3fv(u.cciel, air.haut); gl.uniform3fv(u.cbas, air.bas); gl.uniform3fv(u.brume, lin(air.ciel[1])); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, nb);
  }
  // « vite » : moins fin, pour garder un mouvement fluide sur les appareils lents.
  function dessiner(vite, W, H) {
    if (!W) { mesurer(); const d = Math.min(vite ? 1 : 2, devicePixelRatio || 1); W = Math.round(vw * d); H = Math.round(vh * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } } else { vw = W; vh = H; }
    matrice(); const b = preparer(W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); scene(W, H);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b.g); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const { u, p } = voute; gl.useProgram(p); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); b.t.forEach((t, k) => { gl.activeTexture(k ? gl.TEXTURE2 : gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1i(u.img, 0); gl.uniform1i(u.prof, 2);
    gl.uniform4fv(u.z, plans); ['X', 'Y', 'Z'].forEach((k, j) => gl.uniform3fv(u[k], axes[j])); ['haut', 'horizon', 'bas'].forEach((k, j) => gl.uniform3fv(u[k], rvb(air.ciel[j]).map(v => v / 255))); gl.uniform1f(u.etoiles, air.etoiles || 0); gl.uniform1f(u.contact, vite ? 0 : 1); gl.bindVertexArray(ecran); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  // Vue rapprochée d'une fairy soul : essaie plusieurs angles et garde celui où on la voit le mieux.
  function photo(s, toile, traits = []) {
    const avant = { cam: { ...cam, t: [...cam.t] }, coupe }, W = Math.min(toile.width, cv.width), H = Math.round(W * toile.height / toile.width), g = toile.getContext('2d'), N = 120;
    if (!R.y) coupe = s[1] + 7; let mieux = { n: -1 }; const px = new Uint8Array(41 * 41 * 4); vw = vh = N; const b = preparer(N, N);
    for (const pitch of [.5, .85, 1.2]) for (let k = 0; k < 8; k++) {
      Object.assign(cam, { yaw: .5 + k * Math.PI / 4, pitch, dist: 42, t: [s[0] + .5, s[1] + .8, s[2] + .5] }); matrice(); gl.bindFramebuffer(gl.FRAMEBUFFER, b.g); gl.viewport(0, 0, N, N); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const { u, p } = peinture; gl.useProgram(p); gl.uniformMatrix4fv(u.m, false, M); gl.uniform1f(u.h, coupe); gl.uniform1f(u.cible, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ombre.t); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, nb); gl.readPixels(N / 2 - 20, N / 2 - 20, 41, 41, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let v = 0; for (let j = 0; j < px.length; j += 4) v += px[j] > 0; const n = v * (1 - pitch * .22) * (1 - k * .008); if (n > mieux.n) mieux = { n, cam: { ...cam, t: [...cam.t] } };
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); Object.assign(cam, mieux.cam); if (cv.height < H) return null; dessiner(false, W, H);
    g.drawImage(cv, 0, cv.height - H, W, H, 0, 0, toile.width, toile.height); const e = toile.width / W, P = p => projeter(p[0] + .5, p[1] + .6, p[2] + .5);
    for (const [c, l] of [['#0a1626', 9], ['#ffd21f', 5]]) { g.strokeStyle = c; g.lineWidth = l; g.lineJoin = g.lineCap = 'round'; g.beginPath(); let t = false; for (const p of traits) { const q = P(p); if (!q) { t = false; continue; } g[t ? 'lineTo' : 'moveTo'](q[0] * e, q[1] * e); t = true; } g.stroke(); }
    const q = P(s); for (const [c, l] of [['#fff', 7], ['#e0218a', 4]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(q[0] * e, q[1] * e, toile.width * .055, 0, 7); g.stroke(); }
    const vue = { ...cam, t: [...cam.t] }; Object.assign(cam, avant.cam); coupe = avant.coupe; mesurer(); matrice(); return { vue, visible: mieux.n > 0 };
  }
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const tourner = (dx, dy) => { cam.yaw += dx; cam.pitch = borne(cam.pitch + dy, .12, 1.55); };
  const approcher = k => { cam.dist = borne(cam.dist * k, Math.min(24, loin * .08), loin * 1.4); };
  function glisser(dx, dy) { const e = 2 * cam.dist * Math.tan(FOV / 2) / vh, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), f = dy * e / Math.max(.35, Math.sin(cam.pitch)); cam.t[0] -= dx * e * c + f * s; cam.t[2] -= -dx * e * s + f * c; for (const j of [0, 2]) { const v = bornes.map(p => p[j]); cam.t[j] = borne(cam.t[j], Math.min(...v), Math.max(...v)); } }
  const viser = p => { if (cam.dist < loin * .8) cam.t = p.slice(0, 3); }, placer = v => Object.assign(cam, v, { t: [...v.t] });
  return { nord: () => { cam.yaw = 0; cam.pitch = .8; cadrer(); }, etages: () => niveaux, ouvrir, charger, dessiner, projeter, hauteur, cadrer, tourner, approcher, glisser, viser, placer, photo, creuse: () => creuse, couper: y => { coupe = y; }, grotte: () => !R.y, etat: () => ({ ...cam, loin, triangles: nb / 3 }), verifier: () => [...Object.values(DECOR).flatMap(d => Object.keys(d)), ...Object.values(window.LIEUX).flatMap(l => l.map(o => o[0]))].filter(k => !D[k]) };
})();
if (typeof module !== 'undefined') module.exports = Carte3D;
