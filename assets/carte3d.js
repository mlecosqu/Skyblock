// Carte 3D des îles : relief de data/relief.js, couleurs et zones de terrain.js, bâtiments et arbres en blocs (dessins originaux). WebGL 2, sans bibliothèque.
const Carte3D = (() => {
  const { rgb, hasard, bruit } = Terrain, FOV = .6;
  let gl, prog, u, cv, vao, nb = 0, R, haut, cam = { yaw: .5, pitch: .8, dist: 100, t: [0, 0, 0] }, loin = 100, M = null, coupe = 1e4;

  function ouvrir(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec3 p;in vec3 c;uniform mat4 m;out vec3 k;out float y;void main(){gl_Position=m*vec4(p,1.);k=c;y=p.y;}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float;in vec3 k;in float y;uniform float h;out vec4 o;void main(){if(y>h)discard;o=vec4(k,1.);}'));
    gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 'c'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    u = { m: gl.getUniformLocation(prog, 'm'), h: gl.getUniformLocation(prog, 'h') }; gl.useProgram(prog); gl.enable(gl.DEPTH_TEST);
    return true;
  }

  // Modèles en blocs. b(x, y, z, largeur, hauteur, profondeur, couleur) : x et z au centre, y à la base.
  const arbre = (a, c, tr = '#7a5634', h = 5) => b => { b(0, 0, 0, 1.4, h, 1.4, tr); b(0, h - 1, 0, 6.5, 3, 6.5, c); b(0, h + 2, 0, 4.5, 2, 4.5, a); };
  const sapin = (a, c) => b => { b(0, 0, 0, 1.3, 2.5, 1.3, '#6b4a2d'); b(0, 2, 0, 6, 2.4, 6, c); b(0, 4.4, 0, 4.2, 2.4, 4.2, a); b(0, 6.8, 0, 2.2, 2.6, 2.2, a); };
  const maison = (toit, mur, neige) => b => { b(0, 0, 0, 10, 6, 8, mur); b(0, 0, 4.1, 2, 4, .4, '#5c4124'); b(-3, 2.5, 4.1, 1.6, 1.6, .4, '#ffe08a'); b(3, 2.5, 4.1, 1.6, 1.6, .4, '#ffe08a'); b(0, 6, 0, 12, 1.6, 10, toit); b(0, 7.6, 0, 12, 1.6, 6.5, neige || toit); b(0, 9.2, 0, 12, 1.4, 3, neige || toit); };
  const cristal = (a, c) => b => { b(0, 0, 0, 1.8, 7.5, 1.8, a); b(1.8, 0, .8, 1.4, 4.5, 1.4, c); b(-1.4, 0, -1, 1.2, 3.4, 1.2, c); };
  const filon = c => b => { b(0, 0, 0, 6, 4, 6, '#8d929c'); b(0, 0, 3, 2.6, 2.6, .5, '#2a2730'); b(-2, 4, 0, 1.4, .8, 1.4, c); b(1.6, 4, 1.4, 1.2, .8, 1.2, c); b(2.6, 1.4, 3, 1.2, 1.2, .6, c); };
  const roc = (a, c) => b => { b(0, 0, 0, 4.2, 2.6, 3.8, c); b(-.4, 2.6, 0, 2.6, 1.4, 2.4, a); };
  const pagode = (toit, mur, or) => b => { b(0, 0, 0, 9, 5, 9, mur); b(0, 0, 4.6, 2, 3.6, .4, '#5a2a20'); b(0, 5, 0, 13, 1.4, 13, toit); b(0, 6.4, 0, 10.5, .7, 10.5, or); b(0, 7.1, 0, 6, 4, 6, mur); b(0, 11.1, 0, 9.5, 1.4, 9.5, toit); b(0, 12.5, 0, 7, .7, 7, or); b(0, 13.2, 0, 2.6, 2.4, 2.6, toit); };
  const chateau = (a, c, or) => b => {
    b(0, 0, 0, 30, 9, 22, a); b(0, 9, 0, 26, 1, 18, c);
    for (const x of [-15, 15]) for (const z of [-11, 11]) { b(x, 0, z, 8, 17, 8, a); b(x, 17, z, 9.5, 1.6, 9.5, or || c); for (const k of [-3.4, 3.4]) for (const l of [-3.4, 3.4]) b(x + k, 18.6, z + l, 2, 2, 2, or || a); }
    b(0, 0, -2, 11, 24, 10, a); b(0, 24, -2, 13, 1.8, 12, or || c); b(0, 25.8, -2, 1, 7, 1, '#6b4a2d'); b(2.6, 29.6, -2, 4.4, 3, .5, '#d3445a'); b(0, 0, 11.2, 6, 7, .8, '#3b2f33');
  };
  const D = {
    arbre: arbre('#8fd860', '#58a83c'), chene: arbre('#4f8a3a', '#38702c'), bouleau: arbre('#f0d264', '#d9b13c', '#ece8dc'), saule: arbre('#86b86a', '#4f8555'), jungle: arbre('#76d650', '#36932a', '#7d5a30', 9), cerisierpetit: arbre('#ffd3e4', '#f59cc0', '#5a3a44'), arbrenether: arbre('#5f6fd0', '#36408f', '#6b3040'),
    acacia: b => { b(0, 0, 0, 1.4, 5, 1.4, '#96613c'); b(.6, 5, 0, 8, 1.6, 8, '#7f9c37'); b(.6, 6.6, 0, 5, 1.2, 5, '#a3c04b'); }, helice: b => { for (let k = 0; k < 6; k++) b(k % 2 ? .4 : -.4, k * 2, k % 3 ? .4 : -.4, 2.4, 2, 2.4, k % 2 ? '#c4452f' : '#f0d7a4'); b(0, 12, 0, 6, 1.6, 6, '#5da04a'); b(0, 13.6, 0, 3.6, 1, 3.6, '#85c866'); },
    cerisier: b => { b(0, 0, 0, 3, 9, 3, '#5a3a44'); b(0, 7, 0, 16, 5, 16, '#f59cc0'); b(0, 12, 0, 10, 4, 10, '#ffd3e4'); }, grandarbre: b => { b(0, 0, 0, 4, 14, 4, '#6b4a2d'); b(0, 11, 0, 20, 6, 20, '#4f933e'); b(0, 17, 0, 13, 5, 13, '#7cc058'); },
    sapin: sapin('#6fae6a', '#3c7547'), sapinneige: sapin('#e9f3f7', '#3c7a58'), sapingeant: b => { b(0, 0, 0, 3, 5, 3, '#6b4a2d'); for (let k = 0; k < 6; k++) { const l = 16 - k * 2.5; b(0, 4 + k * 3.6, 0, l, 3.6, l, k % 2 ? '#3f8458' : '#2f6d49'); for (const [x, z, f] of [[1, 1, '#ff5a5a'], [-1, 1, '#ffd84d'], [1, -1, '#5fb4ff'], [-1, -1, '#ff5a5a']]) b(x * l / 2.6, 7.4 + k * 3.6, z * l / 2.6, 1.2, 1.2, 1.2, f); } b(0, 25.6, 0, 2.2, 2.6, 2.2, '#ffe66b'); },
    mort: b => { b(0, 0, 0, 1.2, 7, 1.2, '#5b4b52'); b(1.6, 4, 0, 2.6, .9, .9, '#5b4b52'); b(-1.4, 5.4, 0, 2.2, .9, .9, '#5b4b52'); b(0, 3, 1.4, .9, .9, 2.4, '#5b4b52'); }, buisson: b => b(0, 0, 0, 2.8, 1.8, 2.8, '#5fa944'), buissonrouge: b => b(0, 0, 0, 2.8, 1.8, 2.8, '#8a322e'), fleur: b => { b(-1, 0, 0, .7, 1.4, .7, '#ff7fb0'); b(1, 0, .8, .7, 1.2, .7, '#fff2a0'); b(.4, 0, -1.2, .7, 1.3, .7, '#ffffff'); }, gerbe: b => { b(0, 0, 0, 2.2, 2, 2.2, '#d9a93a'); }, plante: b => { b(0, 0, 0, .8, 4, .8, '#9a6fb0'); b(0, 4, 0, 1.6, 1.2, 1.6, '#c9a2dd'); }, citrouille: b => b(0, 0, 0, 2, 1.7, 2, '#f08a2b'), melon: b => b(0, 0, 0, 2, 1.7, 2, '#7fc043'), roseau: b => { b(0, 0, 0, .6, 4, .6, '#94a84c'); b(1, 0, .7, .6, 3, .6, '#7d8f3f'); }, cactus: b => { b(0, 0, 0, 1.6, 5.5, 1.6, '#4f9a45'); b(1.6, 2, 0, 1.6, 1.2, 1.2, '#4f9a45'); b(2.2, 2.6, 0, 1.1, 2, 1.1, '#5cab50'); }, cactussec: b => b(0, 0, 0, 1, 3.4, 1, '#7c5a3a'),
    champignon: b => { b(0, 0, 0, 1.4, 3, 1.4, '#f1e4d3'); b(0, 3, 0, 4.6, 1.6, 4.6, '#d8433f'); b(0, 4.6, 0, 2.6, .8, 2.6, '#ef6a5e'); }, champigeant: b => { b(0, 0, 0, 3.4, 10, 3.4, '#f1e4d3'); b(0, 9, 0, 14, 4, 14, '#cf4a42'); b(0, 13, 0, 9, 2.4, 9, '#e8685c'); b(4.4, 13, 3, 2, .5, 2, '#fff'); b(-4.6, 13, -2, 2, .5, 2, '#fff'); },
    rocher: roc('#c2c8cf', '#979ea8'), rochenoir: b => { b(0, 0, 0, 2.6, 5, 2.6, '#544a56'); b(1.8, 0, .8, 2, 3, 2, '#453d47'); }, rocherocre: roc('#f0a873', '#bd6a40'), rocherneige: roc('#ffffff', '#8f99a6'),
    maison: maison('#d3604c', '#f3e3c3'), maisonmage: maison('#5f7fe0', '#d8cdf0'), maisonneige: maison('#c94f4f', '#d9a873', '#ffffff'), maisonsombre: maison('#7a2433', '#b9a08f'), maisonjaune: maison('#f2c93f', '#f3e3c3'), maisonviolette: maison('#a83f78', '#e6d2b5'), maisonnoire: maison('#4a4552', '#c08a5a'), maisonnaine: maison('#8f6a3f', '#c9c2b4'), chalet: maison('#a8623a', '#d9a873', '#ffffff'), cabane: maison('#9b7444', '#c79a62'),
    grange: b => { b(0, 0, 0, 16, 10, 24, '#c0453a'); b(0, 10, 0, 19, 2, 26, '#8c2f2b'); b(0, 12, 0, 13, 2.4, 26, '#a63a33'); b(0, 14.4, 0, 7, 2.2, 26, '#a63a33'); b(0, 0, 12.2, 6, 7, .6, '#f0dcc0'); }, moulin: b => { b(0, 0, 0, 9, 15, 9, '#efe3cd'); b(0, 15, 0, 11, 2, 11, '#b04a38'); b(0, 17, 0, 6, 2.6, 6, '#c9584a'); for (let k = -9; k < 10; k += 2) { b(k, 12 + k, 5.4, 2, 2, .8, '#8a5f38'); b(k, 12 - k, 5.4, 2, 2, .8, '#8a5f38'); } }, silo: b => { b(0, 0, 0, 6, 17, 6, '#b9bfc8'); b(0, 17, 0, 4.4, 2, 4.4, '#d8dce2'); },
    tente: b => { for (let k = 0; k < 5; k++) b(0, k * 1.2, 0, 8 - k * 1.7, 1.2, 8 - k * 1.7, k % 2 ? '#d98a4a' : '#f0b36a'); }, tentesable: b => { for (let k = 0; k < 5; k++) b(0, k * 1.4, 0, 10 - k * 2, 1.4, 8, k % 2 ? '#e9dcc0' : '#d96b52'); }, tombe: b => { b(0, 0, 0, 2.2, 3, .9, '#c3c8cc'); b(0, 0, 1.8, 2, .4, 2.6, '#6b5a44'); }, toile: b => { b(0, .1, 0, 6, .35, .7, '#e6e2ea'); b(0, .1, 0, .7, .35, 6, '#e6e2ea'); b(0, .1, 0, 3, .3, 3, '#cfc9d4'); }, toilegeante: b => { b(-5, 0, 0, 1, 12, 1, '#5b4b52'); b(5, 0, 0, 1, 12, 1, '#5b4b52'); for (let k = 0; k < 5; k++) b(0, 1.5 + k * 2.3, 0, 9, .5, .4, '#f2eef6'); for (let k = -3; k < 4; k++) b(k * 1.3, 1, 0, .4, 10.5, .4, '#ddd6e4'); },
    araignee: b => { b(0, 3, -4, 9, 6, 9, '#3a3242'); b(0, 3, 4, 6, 4.4, 6, '#4c4256'); b(-1.6, 5.4, 7.1, 1.2, 1.2, .5, '#ff4a4a'); b(1.6, 5.4, 7.1, 1.2, 1.2, .5, '#ff4a4a'); for (const s of [-1, 1]) for (const z of [-5, -1.5, 2, 5]) { b(s * 6.5, 5, z, 6, 1.1, 1.1, '#2a2430'); b(s * 9.5, 0, z, 1.1, 6, 1.1, '#2a2430'); } },
    flamme: b => { b(0, 0, 0, 1.8, 2, 1.8, '#ff8a2b'); b(0, 2, 0, 1, 1.6, 1, '#ffd257'); }, bulle: b => b(0, 0, 0, 1.8, .5, 1.8, '#ffe07a'), vague: () => {}, reflet: () => {}, nenuphar: b => { b(0, 0, 0, 2.6, .4, 2.6, '#6cbf5a'); b(.4, .4, 0, .9, .7, .9, '#ff9ccc'); }, nenuphars: b => { b(-3, 0, 0, 4, .4, 4, '#6cbf5a'); b(3, 0, 2, 3.4, .4, 3.4, '#5aa84c'); b(-3, .4, 0, 1.2, 1, 1.2, '#ff9ccc'); }, bonhomme: b => { b(0, 0, 0, 2.6, 2.2, 2.6, '#fff'); b(0, 2.2, 0, 1.8, 1.6, 1.8, '#fff'); b(0, 2.8, 1, .5, .4, .8, '#f08a2b'); }, cadeau: b => { b(0, 0, 0, 2.4, 2, 2.4, '#4d9a5c'); b(0, 2, 0, 2.5, .3, .7, '#ffd84d'); }, torche: b => { b(0, 0, 0, .8, 4, .8, '#6b4a2d'); b(0, 4, 0, 1.2, 1.2, 1.2, '#ffd257'); }, colonne: b => { b(0, 0, 0, 3.4, 1, 3.4, '#888fa0'); b(0, 1, 0, 2.2, 7, 2.2, '#b3b9c6'); b(0, 8, 0, 3.4, 1, 3.4, '#cdd2dc'); },
    pilier: b => { b(0, 0, 0, 5, 26, 5, '#3f3060'); b(0, 26, 0, 2, 2.4, 2, '#f08be0'); }, pilierpetit: b => { b(0, 0, 0, 2.4, 8, 2.4, '#3f3060'); b(0, 8, 0, 1.2, 1.2, 1.2, '#f08be0'); }, dragon: b => { b(0, 6, 0, 6, 5, 14, '#33264d'); b(0, 9, 10, 4, 4, 6, '#33264d'); b(-1.2, 11, 13.1, .9, .9, .4, '#f08be0'); b(1.2, 11, 13.1, .9, .9, .4, '#f08be0'); b(-10, 10, 0, 14, 1, 9, '#4e3b73'); b(10, 10, 0, 14, 1, 9, '#4e3b73'); b(-20, 11.4, 0, 8, 1, 6, '#5d4888'); b(20, 11.4, 0, 8, 1, 6, '#5d4888'); b(0, 7, -11, 2.6, 2.6, 9, '#33264d'); },
    tour: b => { b(0, 0, 0, 11, 26, 11, '#a9a4b8'); b(0, 26, 0, 14, 2, 14, '#c6c1d3'); for (let k = 0; k < 6; k++) b(0, 28 + k * 2.6, 0, 13 - 2.2 * k, 2.6, 13 - 2.2 * k, k % 2 ? '#7b4fb5' : '#8d62c9'); b(0, 18, 5.6, 2.4, 3.4, .4, '#ffe08a'); b(0, 0, 5.6, 3, 5, .4, '#5c4124'); }, chateau: chateau('#b5bac4', '#c9cdd5'), forteresse: chateau('#6f6a78', '#4d4854'), palais: chateau('#ece7ec', '#d9d3da', '#d9a93a'),
    cathedrale: b => { b(0, 0, 0, 16, 18, 44, '#5a3440'); for (let k = 0; k < 4; k++) b(0, 18 + 2 * k, 0, 18 - 4.4 * k, 2, 46, '#3f2430'); for (const x of [-10, 10]) { b(x, 0, 20, 7, 32, 7, '#6b414e'); b(x, 32, 20, 5, 5, 5, '#3f2430'); b(x, 37, 20, 2.4, 5, 2.4, '#3f2430'); } b(0, 9, 22.4, 5, 6, .6, '#ff7fd0'); }, bastion: b => { b(0, 0, 0, 34, 12, 34, '#4a3038'); for (const x of [-16, 16]) for (const z of [-16, 16]) { b(x, 0, z, 10, 20, 10, '#5d3d46'); b(x, 20, z, 11, 2, 11, '#c9584a'); } b(0, 12, 0, 14, 1, 14, '#ff9a2e'); },
    arene: b => { for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10; b(Math.cos(a) * 17, 0, Math.sin(a) * 17, 6, k % 2 ? 9 : 11, 6, '#d9c3a0'); } for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; b(Math.cos(a) * 11.5, 0, Math.sin(a) * 11.5, 5.4, 4.5, 5.4, '#b89a74'); } }, phare: b => { b(0, 0, 0, 7, 7, 7, '#efe6d6'); b(0, 7, 0, 6, 5, 6, '#d3604c'); b(0, 12, 0, 5, 5, 5, '#efe6d6'); b(0, 17, 0, 6, 3, 6, '#ffe08a'); b(0, 20, 0, 7, 2, 7, '#4a3b66'); }, mairie: b => { b(0, 0, 0, 34, 12, 16, '#efe3cd'); b(0, 12, 0, 36, 3, 18, '#5b3d56'); b(0, 15, 0, 28, 3, 11, '#74506e'); b(0, 0, 3, 10, 27, 12, '#efe3cd'); b(0, 27, 3, 12, 3, 14, '#5b3d56'); b(0, 30, 3, 7, 3, 8, '#74506e'); b(0, 20, 9.2, 5, 5, .5, '#ffe08a'); b(0, 0, 9.2, 4, 7, .5, '#5c4124'); }, fontaine: b => { b(0, 0, 0, 10, 1.6, 10, '#dfe1e5'); b(0, 1.6, 0, 8, .4, 8, '#5cbdea'); b(0, 2, 0, 1.8, 4, 1.8, '#dfe1e5'); b(0, 6, 0, 3, .8, 3, '#c5ecfb'); },
    entree: b => { b(0, 0, 0, 14, 10, 8, '#8d8790'); b(0, 0, 4.2, 7, 7, .5, '#231f29'); b(-4, 0, 4.4, 1.2, 7.6, .8, '#8a5f38'); b(4, 0, 4.4, 1.2, 7.6, .8, '#8a5f38'); b(0, 7, 4.4, 9, 1.2, .8, '#8a5f38'); }, portecatacombe: b => { b(0, 0, 0, 6, 18, 20, '#6d7383'); b(0, 18, 0, 7, 2, 22, '#a7adbb'); b(3.2, 0, 0, .6, 12, 10, '#17141f'); b(3.2, 13.6, 0, .6, 2.6, 4, '#d3445a'); }, pagodesombre: pagode('#33211f', '#6b3b33', '#ffb547'), pagode: pagode('#1f8f8f', '#f0dcae', '#f3c541'), manoir: b => { b(0, 0, 0, 34, 14, 24, '#6d6878'); b(0, 14, 0, 38, 3, 28, '#3a3445'); b(0, 17, 0, 28, 4, 18, '#4a4358'); b(0, 21, 0, 9, 7, 9, '#3a3445'); for (const x of [-13, -7, 7, 13]) for (const y of [3, 9]) b(x, y, 12.2, 2, 3, .4, '#ffd257'); b(0, 0, 12.2, 4, 7, .5, '#1f1a28'); }, statue: b => { b(0, 0, 0, 7, 3, 7, '#c8b98a'); b(0, 3, 0, 3.4, 8, 3, '#e2d5a8'); b(0, 7.6, 0, 9, 1.8, 1.8, '#e2d5a8'); b(0, 11, 0, 2.6, 2.6, 2.6, '#e2d5a8'); },
    crane: b => { b(0, 5, 0, 26, 18, 22, '#efe3c4'); b(0, 23, 0, 20, 3, 17, '#f7eed6'); b(0, 0, 2, 16, 6, 16, '#d8c9a4'); b(-6, 11, 11.2, 6, 6, .6, '#2a1c1f'); b(6, 11, 11.2, 6, 6, .6, '#2a1c1f'); b(0, 7, 11.2, 2.4, 3, .6, '#2a1c1f'); for (const x of [-5, -1.7, 1.7, 5]) b(x, 0, 10.2, 1, 5, .5, '#2a1c1f'); }, squelette: b => { b(0, 5, 0, 40, 2.4, 2.4, '#efe9dd'); for (let x = -16; x < 16; x += 5) for (const s of [-1, 1]) { b(x, 5.6, s * 4, 1.4, 1.4, 7, '#efe9dd'); b(x, 0, s * 7.5, 1.4, 6.4, 1.4, '#d5cdbd'); } b(23, 3, 0, 9, 7, 8, '#efe9dd'); }, portailend: b => { b(-6, 0, 0, 3, 16, 3, '#dedb9b'); b(6, 0, 0, 3, 16, 3, '#dedb9b'); b(0, 15, 0, 18, 3, 3, '#dedb9b'); b(0, 0, 0, 9, 15, 1, '#2a1a4a'); b(-9, 14, 0, 3, 9, 3, '#33264d'); b(9, 14, 0, 3, 9, 3, '#33264d'); }, forgenaine: b => { b(0, 0, 0, 16, 10, 13, '#7c7f8a'); b(0, 10, 0, 19, 2, 16, '#5c5f6a'); b(0, 12, 0, 6, 9, 6, '#6b6e79'); b(0, 21, 0, 3.6, 1.6, 3.6, '#ff9a2e'); b(0, 0, 6.7, 8, 7, .6, '#ff8a2b'); }, muraille: b => { for (let x = -54; x < 55; x += 9) { b(x, 0, 0, 9, 22, 6, x / 9 & 1 ? '#c9def0' : '#b7d0e6'); b(x, 22, 0, 4.5, 3, 6, '#e8f4fc'); } b(0, 0, 3.2, 10, 14, .6, '#5a7a98'); },
    bateau: b => { b(0, -1, 0, 7, 4, 18, '#9b6a3c'); b(0, 1, 11, 4.4, 3, 5, '#9b6a3c'); b(0, 3, 0, 1.2, 14, 1.2, '#6b4a2d'); b(0, 6, .8, 11, 9, .7, '#f5ecd8'); }, cheminee: b => { b(0, 0, 0, 7, 22, 7, '#a3aab3'); b(0, 22, 0, 8.4, 2, 8.4, '#c3c8ce'); b(0, 24, 0, 4.6, .3, 4.6, '#231f29'); }, crevette: b => { b(0, 0, 0, 7, 4, 4, '#3fb7b0'); b(-2, 4, 0, 5, 2, 3, '#69d6cf'); }, golem: b => { b(-2, 0, 0, 2.6, 5, 2.6, '#b96f48'); b(2, 0, 0, 2.6, 5, 2.6, '#b96f48'); b(0, 5, 0, 8, 7, 5, '#d98a5f'); b(-5.4, 3, 0, 2.6, 9, 2.6, '#b96f48'); b(5.4, 3, 0, 2.6, 9, 2.6, '#b96f48'); b(0, 12, .6, 4, 4, 4, '#eba377'); b(-1, 13.6, 2.7, .8, .8, .3, '#5cf0c0'); b(1, 13.6, 2.7, .8, .8, .3, '#5cf0c0'); }, ruche: b => { b(0, 0, 0, 1.4, 3, 1.4, '#7a5634'); b(0, 3, 0, 5, 5, 5, '#f0b93a'); }, lotus: b => { b(0, 0, 0, 12, .6, 12, '#4f9f63'); b(0, .6, 0, 8, 2, 8, '#f39cc6'); b(0, 2.6, 0, 5, 2, 5, '#ffc1de'); b(0, 4.6, 0, 1.8, 1, 1.8, '#ffd84d'); }, volcan: b => { for (let k = 0; k < 6; k++) b(0, k * 5, 0, 46 - k * 6, 5, 46 - k * 6, k % 2 ? '#4c3436' : '#5d4042'); b(0, 30, 0, 11, 1, 11, '#ff9a2e'); },
    cristalbleu: cristal('#5d86f0', '#4168cc'), cristalrouge: cristal('#f0555a', '#cc3b42'), cristalvert: cristal('#4fd87f', '#37b364'), cristalclair: cristal('#8df0ee', '#5fcfd6'), cristalviolet: cristal('#b57bf0', '#9159cc'), minecuivre: filon('#ff9a5c'), minefer: filon('#f3dfcf'), mineor: filon('#ffd84d'),
  };
  const LIQUIDES = new Set(['eau', 'eauprofonde', 'glace', 'lagon', 'etang', 'acide', 'lave']);
  const LACS = new Set(['eauprofonde', 'glace', 'lagon', 'etang', 'acide']);
  // Zones des grottes à étages : chaque niveau a sa couleur.
  const NIVEAU = { 'Lapis Quarry': 'lapis', 'Redstone Caverns': 'redstone', "Piglin's Den": 'desertorange', Slimehill: 'slime', 'Diamond Reserve': 'diamant' };
  const SOLS = { lapis: [['#6f86c9', '#667dbf', '#5d74b5'], ['#6b7080', '#565b6a', '#434754'], { cristalbleu: .14, rocher: .1 }], redstone: [['#b06a6c', '#a66163', '#9c585a'], ['#6b5a60', '#564850', '#433840'], { cristalrouge: .14, rocher: .1 }], slime: [['#7fb56c', '#76ab63', '#6da15a'], ['#5f6a5c', '#4d574b', '#3d453b'], { cristalvert: .14, rocher: .1 }], diamant: [['#8cc5cf', '#83bbc5', '#7ab1bb'], ['#5f7078', '#4d5c63', '#3d494f'], { cristalclair: .16, rocher: .1 }] };
  const octets = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), couleurs = {}, rvb = h => couleurs[h] ??= rgb(h.length === 4 ? '#' + [...h.slice(1)].map(k => k + k).join('') : h);

  function charger(i) {
    const r = R = window.RELIEF[i.id], { c, x0, z0, w, h } = r, m = window.ILES[i.id], T = Math.max(w, h) * c, graine = [...i.id].reduce((a, k) => a * 31 + k.charCodeAt(0) | 0, 7);
    const { sol, cles } = Terrain.tracer(i, w, h, -x0 / c - .5, -z0 / c - .5, 1 / c), biome = k => SOLS[k] || Terrain.biomes[k];
    let pos = new Float32Array(1 << 20), col = new Uint8Array(1 << 20), n = 0;
    const quad = (q, k, f) => {
      if (n + 18 > pos.length) { const p2 = new Float32Array(pos.length * 2), c2 = new Uint8Array(pos.length * 2); p2.set(pos); c2.set(col); pos = p2; col = c2; }
      for (const s of [0, 1, 2, 0, 2, 3]) { for (let j = 0; j < 3; j++) { pos[n] = q[s * 3 + j]; col[n++] = Math.min(255, k[j] * f); } }
    };
    // Faces d'un pavé : dessus clair, ouest et nord éclairés, est et sud dans l'ombre.
    const pave = (a, y, b, A, Y, B, k) => { quad([a, Y, b, A, Y, b, A, Y, B, a, Y, B], k, 1.04); quad([a, y, B, A, y, B, A, Y, B, a, Y, B], k, .86); quad([a, y, b, A, y, b, A, Y, b, a, Y, b], k, .7); quad([a, y, b, a, y, B, a, Y, B, a, Y, b], k, .94); quad([A, y, b, A, y, B, A, Y, B, A, Y, b], k, .76); };
    haut = new Float32Array(w * h).fill(NaN);
    const pas = c / 2, sommet = new Map(), xi = a => x0 + a * c, zi = b => z0 + b * c, ton = (a, b) => { const v = hasard(a, b, graine); return v < .5 ? 0 : v < .8 ? 1 : 2; };
    if (r.y) {
      const y = octets(r.y), bas = new Float32Array(w * h), bord = new Int16Array(w * h);
      for (let k = 0; k < w * h; k++) if (sol[k]) haut[k] = Math.round((y[k] - (LIQUIDES.has(cles[sol[k] - 1]) ? pas : 0)) / pas) * pas;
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
      for (let k = 0; k < w * h; k++) if (sol[k]) bas[k] = Math.min(haut[k] - c, socle[k] - T * (.012 + .0045 * Math.min(bord[k], 26) + .045 * bruit(k % w / 3, (k / w | 0) / 3, graine + 4)));
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
        const k = b * w + a; if (!sol[k]) continue;
        const nom = cles[sol[k] - 1], B = biome(nom), H = haut[k], x = xi(a), z = zi(b), cote = (e, f) => e < 0 || f < 0 || e >= w || f >= h || !sol[f * w + e] ? -1 : f * w + e;
        let g = B[0][ton(a, b)]; if (B[3] === 'raies') g = B[0][b % 3]; if (B[3] === 'dalles') g = B[0][a + b & 1];
        const k0 = rvb(g), ombre = [cote(a - 1, b), cote(a, b - 1)].some(e => e >= 0 && haut[e] > H + pas) ? .9 : 1;
        quad([x, H, z, x + c, H, z, x + c, H, z + c, x, H, z + c], k0, (LIQUIDES.has(nom) ? 1.06 : 1.02) * ombre);
        for (const [e, f, q, s] of [[a, b + 1, [x, z + c, x + c, z + c], .86], [a, b - 1, [x, z, x + c, z], .7], [a - 1, b, [x, z, x, z + c], .94], [a + 1, b, [x + c, z, x + c, z + c], .76]]) {
          const v = cote(e, f), mur = (y1, y2, k) => { if (y2 > y1) quad([q[0], y1, q[1], q[2], y1, q[3], q[2], y2, q[3], q[0], y2, q[1]], k, s); };
          if (v >= 0 && haut[v] >= H && bas[v] <= bas[k]) continue;
          const fin = v < 0 ? bas[k] : Math.max(bas[k], haut[v]);
          if (v >= 0 && H - fin <= pas * 2) mur(fin, H, k0.map(t => t * .95));
          else { const p = T * .012, l = [H, H - pas, H - pas - p, H - pas - p * 3.2, -1e3]; [k0, rvb(B[1][0]), rvb(B[1][1]), rvb(B[1][2])].forEach((t, j) => mur(Math.max(fin, l[j + 1]), l[j], t)); }
          if (v >= 0 && bas[v] > bas[k]) mur(bas[k], Math.min(bas[v], H), rvb(B[1][2]));
        }
      }
    } else {
      const s = octets(r.sols), cases = new Map(), voisins = (a, b, y) => (cases.get(b * w + a) || []).some(v => Math.abs(v - y) <= 3);
      for (let k = 0; k < s.length; k += 4) { const j = s[k + 1] * w + s[k]; cases.has(j) ? cases.get(j).push(s[k + 2]) : cases.set(j, [s[k + 2]]); }
      for (let k = 0; k < s.length; k += 4) {
        const a = s[k], b = s[k + 1], y = s[k + 2], j = b * w + a, zone = NIVEAU[r.noms[s[k + 3]].replace(/^Hidden Caverns? \((.*)\)$/, '$1')], nom = zone || (i.id === 'mining_2' ? 'basalte' : cles[sol[j] - 1] || m.terres[0][0]), B = biome(nom), x = xi(a), z = zi(b), e = 3;
        if (!(haut[j] >= y)) { haut[j] = y; sommet.set(j, nom); }
        const g = rvb(B[0][B[3] === 'dalles' ? a + b & 1 : ton(a, b)]), f = rvb(B[1][1]);
        quad([x, y, z, x + c, y, z, x + c, y, z + c, x, y, z + c], g, 1.02);
        if (!voisins(a, b + 1, y)) quad([x, y - e, z + c, x + c, y - e, z + c, x + c, y, z + c, x, y, z + c], f, .95); if (!voisins(a, b - 1, y)) quad([x, y - e, z, x + c, y - e, z, x + c, y, z, x, y, z], f, .75);
        if (!voisins(a - 1, b, y)) quad([x, y - e, z, x, y - e, z + c, x, y, z + c, x, y, z], f, 1.05); if (!voisins(a + 1, b, y)) quad([x + c, y - e, z, x + c, y - e, z + c, x + c, y, z + c, x + c, y, z], f, .82);
      }
    }
    // Arbres, rochers et bâtiments. Rien sur les fairy souls, les portails, les routes ni l'eau.
    const esp = Math.max(5, T / 52), u1 = Math.max(.55, esp / 10), repere = [...i.souls, ...i.portails, ...i.warps];
    const poser = (s, x, z, e) => { const y = hauteur(x, z); if (y === null || !D[s]) return; D[s]((a, b, d, l, t, p, k) => pave(x + (a - l / 2) * e, y + b * e, z + (d - p / 2) * e, x + (a + l / 2) * e, y + (b + t) * e, z + (d + p / 2) * e, rvb(k))); };
    for (let b = 0; b * esp < h * c; b++) for (let a = 0; a * esp < w * c; a++) {
      const x = x0 + (a + .15 + .7 * hasard(a, b, graine + 3)) * esp, z = z0 + (b + .15 + .7 * hasard(a, b, graine + 4)) * esp, k = ((z - z0) / c | 0) * w + ((x - x0) / c | 0), nom = r.y ? cles[sol[k] - 1] : sommet.get(k);
      if (!nom || hauteur(x, z) === null || repere.some(p => Math.hypot(p[0] - x, p[2] - z) < 5 * u1) || m.objets.some(o => Math.hypot(o[1] - x, o[2] - z) < 16 * u1)) continue;
      let v = hasard(a, b, graine + 6); for (const [s, f] of Object.entries(biome(nom)[2])) { if (v < f) { poser(s, x, z, u1 * (.8 + .4 * hasard(a, b, graine + 7))); break; } v -= f; }
    }
    for (const [s, x, z] of m.objets) poser(s, x, z, u1 * 1.7);
    if (m.ciel[2] !== 'nuages' && m.ciel[2] !== 'neige') { /* pas de nuages sous terre */ } else for (let k = 0; k < 16; k++) { const a = k * 2.4, d = T * (.62 + .3 * hasard(k, 1, graine)), l = T * (.05 + .06 * hasard(k, 2, graine)), x = x0 + w * c / 2 + Math.cos(a) * d, z = z0 + h * c / 2 + Math.sin(a) * d, y = (hauteur(m.objets[0]?.[1], m.objets[0]?.[2]) ?? 70) - T * (.12 + .16 * hasard(k, 3, graine)); pave(x, y, z, x + l * 2, y + l * .28, z + l, [250, 253, 255]); pave(x + l * .4, y + l * .28, z + l * .15, x + l * 1.4, y + l * .5, z + l * .8, [255, 255, 255]); }
    if (vao) gl.deleteVertexArray(vao); vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const t of tampons.splice(0)) gl.deleteBuffer(t);
    [[pos, gl.FLOAT, false], [col, gl.UNSIGNED_BYTE, true]].forEach(([d, t, g], j) => { const o = gl.createBuffer(); tampons.push(o); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, n), gl.STATIC_DRAW); gl.enableVertexAttribArray(j); gl.vertexAttribPointer(j, 3, t, g, 0, 0); });
    nb = n / 3; coupe = 1e4; coins(i); cam.yaw = .5; cam.pitch = .8; cadrer();
  }
  const tampons = []; let bornes = [], niveaux = [];
  // Hauteur du sol à cet endroit, ou null hors de l'île.
  function hauteur(x, z) { const a = Math.floor((x - R.x0) / R.c), b = Math.floor((z - R.z0) / R.c), y = a < 0 || b < 0 || a >= R.w || b >= R.h ? NaN : haut[b * R.w + a]; return y === y ? y : null; }
  function coins(i) {
    bornes = i.souls.map(s => s.slice(0, 3)); niveaux = [];
    if (R.y) { for (let b = 0; b < R.h; b += 3) for (let a = 0; a < R.w; a += 3) if (haut[b * R.w + a] === haut[b * R.w + a]) bornes.push([R.x0 + a * R.c, haut[b * R.w + a], R.z0 + b * R.c]); return; }
    const s = octets(R.sols), z = {};
    for (let k = 0; k < s.length; k += 4) { const p = [R.x0 + s[k] * R.c, s[k + 2], R.z0 + s[k + 1] * R.c], n = R.noms[s[k + 3]]; if (k % 48 === 0) bornes.push(p); if (i.id === 'mining_2' && NIVEAU[n]) (z[n] ??= []).push(p); }
    // Légende des étages, du plus haut au plus bas.
    niveaux = Object.entries(z).map(([n, l]) => [n, (SOLS[NIVEAU[n]] || Terrain.biomes[NIVEAU[n]])[0][0], l.reduce((a, p) => a + p[1], 0) / l.length]).sort((a, b) => b[2] - a[2]);
  }

  function matrice() {
    const { yaw, pitch, dist, t } = cam, L = cv.clientWidth / cv.clientHeight, f = 1 / Math.tan(FOV / 2), pres = Math.max(1, dist * .02), fin = dist * 4 + 2000, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const X = [cy, 0, -sy], Y = [-sy * sp, cp, -cy * sp], Z = [sy * cp, sp, cy * cp], o = t.map((v, j) => v + Z[j] * dist), p = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], a = (fin + pres) / (pres - fin), b = 2 * fin * pres / (pres - fin);
    M = [0, 1, 2].flatMap(j => [X[j] * f / L, Y[j] * f, Z[j] * a, -Z[j]]).concat([-p(X, o) * f / L, -p(Y, o) * f, -p(Z, o) * a + b, p(Z, o)]);
  }
  const projeter = (x, y, z) => { const v = j => M[j] * x + M[4 + j] * y + M[8 + j] * z + M[12 + j], w = v(3); return w <= 0 ? null : [(v(0) / w + 1) / 2 * cv.clientWidth, (1 - v(1) / w) / 2 * cv.clientHeight]; };
  // Recule juste assez pour voir toute l'île.
  function cadrer() {
    M || matrice(); const b = [0, 1, 2].map(j => [Math.min(...bornes.map(p => p[j])), Math.max(...bornes.map(p => p[j]))]); cam.t = b.map(p => (p[0] + p[1]) / 2); cam.t[1] = b[1][0] * .7 + b[1][1] * .3;
    let z; for (let t = 0; t < 4; t++) { let a = 10; z = 6000; for (let k = 0; k < 24; k++) { cam.dist = (a + z) / 2; matrice(); bornes.every(p => { const q = projeter(...p); return q && q[0] > 12 && q[0] < cv.clientWidth - 12 && q[1] > 34 && q[1] < cv.clientHeight - 30; }) ? z = cam.dist : a = cam.dist; }
      cam.dist = z; matrice(); const q = bornes.map(p => projeter(...p)), m = j => { let u = 1e9, v = -1e9; for (const p of q) { u = Math.min(u, p[j]); v = Math.max(v, p[j]); } return (u + v) / 2; };
      if (t < 3) glisser(cv.clientWidth / 2 - m(0), cv.clientHeight / 2 - m(1)); }
    loin = cam.dist *= 1.1; matrice();
  }
  function dessiner() {
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    matrice(); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(u.m, false, M); gl.uniform1f(u.h, coupe); gl.drawArrays(gl.TRIANGLES, 0, nb);
  }
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const tourner = (dx, dy) => { cam.yaw += dx; cam.pitch = borne(cam.pitch + dy, .2, 1.55); };
  const approcher = k => { cam.dist = borne(cam.dist * k, loin * .08, loin * 1.4); };
  function glisser(dx, dy) { const e = 2 * cam.dist * Math.tan(FOV / 2) / cv.clientHeight, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), f = dy * e / Math.max(.35, Math.sin(cam.pitch)); cam.t[0] -= dx * e * c + f * s; cam.t[2] -= -dx * e * s + f * c; for (const j of [0, 2]) { const v = bornes.map(p => p[j]); cam.t[j] = borne(cam.t[j], Math.min(...v), Math.max(...v)); } }
  const viser = p => { if (cam.dist < loin * .8) cam.t = p.slice(0, 3); };
  return { nord: () => { cam.yaw = 0; cam.pitch = .8; cadrer(); }, etages: () => niveaux, ouvrir, charger, dessiner, projeter, hauteur, cadrer, tourner, approcher, glisser, viser, couper: y => { coupe = y; }, grotte: () => !R.y, etat: () => ({ ...cam, loin, triangles: nb / 3 }), verifier: () => [...Object.values(Terrain.biomes), ...Object.values(SOLS)].flatMap(b => Object.keys(b[2])).concat(Object.values(window.ILES).flatMap(m => m.objets.map(o => o[0]))).filter(k => !D[k]) };
})();
if (typeof module !== 'undefined') module.exports = Carte3D;
