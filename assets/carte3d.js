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

  const { SOL, M: D, DECOR, ROCHE, ROCHEBIOME, GRIS, oct } = Modeles3D;
  const LIQUIDES = new Set(['eau', 'eauprofonde', 'glace', 'lagon', 'etang', 'acide', 'lave']);
  // Rayon dégagé autour des grands monuments, en blocs.
  const GRANDS = { volcan: 95, forteresse: 52, cathedrale: 52, bastion: 48, crane: 44, ruinescrimson: 40, dojo: 34, chateau: 42, colisee: 32, carnaval: 23, monticule: 42, squelette: 26, mairie: 20, palais: 36, manoir: 25, arbregeant: 14, cerisiergeant: 7, tentetorrhus: 8, autel: 18, longhouse: 19, golem: 13 };
  const LACS = new Set(['eauprofonde', 'glace', 'lagon', 'etang', 'acide']);
  // Zones des grottes à étages : chaque niveau a sa couleur.
  const NIVEAU = { 'Lapis Quarry': 'lapis', 'Redstone Caverns': 'redstone', "Piglin's Den": 'desertorange', Slimehill: 'slime', 'Diamond Reserve': 'diamant' };
  const SOLS = { lapis: [['#6f86c9', '#667dbf', '#5d74b5'], ['#6b7080', '#565b6a', '#434754']], redstone: [['#b06a6c', '#a66163', '#9c585a'], ['#6b5a60', '#564850', '#433840']], slime: [['#7fb56c', '#76ab63', '#6da15a'], ['#5f6a5c', '#4d574b', '#3d453b']], diamant: [['#8cc5cf', '#83bbc5', '#7ab1bb'], ['#5f7078', '#4d5c63', '#3d494f']] };
  const octets = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), couleurs = {}, rvb = h => couleurs[h] ??= rgb(h.length === 4 ? '#' + [...h.slice(1)].map(k => k + k).join('') : h);

  function charger(i) {
    const r = R = window.RELIEF[i.id], { c, x0, z0, w, h } = r, m = window.ILES[i.id], T = Math.max(w, h) * c, graine = [...i.id].reduce((a, k) => a * 31 + k.charCodeAt(0) | 0, 7);
    const { sol, cles } = Terrain.tracer(i, w, h, -x0 / c - .5, -z0 / c - .5, 1 / c), biome = k => SOLS[k] || (SOL[k] ? [SOL[k], ...Terrain.biomes[k].slice(1)] : Terrain.biomes[k]);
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
        const roche = (ROCHEBIOME[nom] && i.id !== 'hub' ? ROCHEBIOME[nom] : ROCHE[i.id] || GRIS).map(rvb), k0 = rvb(g), ombre = [cote(a - 1, b), cote(a, b - 1)].some(e => e >= 0 && haut[e] > H + pas) ? .9 : 1;
        quad([x, H, z, x + c, H, z, x + c, H, z + c, x, H, z + c], k0, (LIQUIDES.has(nom) ? 1.06 : 1.02) * ombre);
        for (const [e, f, q, s] of [[a, b + 1, [x, z + c, x + c, z + c], .86], [a, b - 1, [x, z, x + c, z], .7], [a - 1, b, [x, z, x, z + c], .94], [a + 1, b, [x + c, z, x + c, z + c], .76]]) {
          const v = cote(e, f), mur = (y1, y2, k) => { if (y2 > y1) quad([q[0], y1, q[1], q[2], y1, q[3], q[2], y2, q[3], q[0], y2, q[1]], k, s); };
          if (v >= 0 && haut[v] >= H && bas[v] <= bas[k]) continue;
          const fin = v < 0 ? bas[k] : Math.max(bas[k], haut[v]);
          if (v >= 0 && H - fin <= pas * 2) mur(fin, H, k0.map(t => t * .95));
          else { const p = T * .012, l = [H, H - pas, H - pas - p * .5, H - pas - p * 3, -1e3]; [k0, rvb(B[1][0]), roche[0], roche[1]].forEach((t, j) => mur(Math.max(fin, l[j + 1]), l[j], t)); }
          if (v >= 0 && bas[v] > bas[k]) mur(bas[k], Math.min(bas[v], H), roche[2]);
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
    // Arbres, rochers et monuments, à l'échelle du jeu. Le décor semé évite les fairy souls, les portails et les monuments.
    const lieux = window.LIEUX[i.id], esp = Math.max(4, T / 60), u1 = Math.min(1.7, Math.max(1, T / 420)), repere = [...i.souls, ...i.portails, ...i.warps];
    const poser = (s, x, z, e = 1, tour = 0, sol0) => {
      const y = sol0 ?? hauteur(x, z) ?? autour(x, z); if (y === null) return;
      const co = [1, 0, -1, 0][tour], si = [0, 1, 0, -1][tour];
      D[s]((a, b, d, l, t, p, k) => {
        const f = .955 + .09 * hasard(Math.round(a * 7), Math.round(b * 7), Math.round(d * 7) + graine % 997), [r1, r2, r3] = rvb(k); if (tour & 1) [l, p] = [p, l]; [a, d] = [a * co + d * si, d * co - a * si];
        pave(x + (a - l / 2) * e, y + b * e, z + (d - p / 2) * e, x + (a + l / 2) * e, y + (b + t) * e, z + (d + p / 2) * e, [r1 * f, r2 * f, r3 * f]);
      });
    };
    const autour = (x, z) => { for (let d = 1; d < 9; d++) for (let a = 0; a < 8; a++) { const y = hauteur(x + Math.cos(a * .785) * d * 3, z + Math.sin(a * .785) * d * 3); if (y !== null) return y; } return null; };
    // Colonnes de roche arrondies le long des falaises, dont certaines dépassent du bord.
    if (r.y) for (let b = 1; b < h - 1; b++) for (let a = 1; a < w - 1; a++) {
      const k = b * w + a; if (!sol[k] || (sol[k - 1] && sol[k + 1] && sol[k - w] && sol[k + w]) || hasard(a, b, graine + 21) > .42) continue;
      const nom = cles[sol[k] - 1], c3 = (ROCHEBIOME[nom] && i.id !== 'hub' ? ROCHEBIOME[nom] : ROCHE[i.id] || GRIS), d = T * (.018 + .026 * hasard(a, b, graine + 22)), x = xi(a + .5), z = zi(b + .5), H = haut[k], long = T * (.03 + .1 * hasard(a, b, graine + 23)), haute = hasard(a, b, graine + 24) < .2 && !lieux.some(o => Math.hypot(o[1] - x, o[2] - z) < (GRANDS[o[0]] || 11) * (o[4] || 1) + d) && !repere.some(p => Math.hypot(p[0] - x, p[2] - z) < d + 4);
      const etage = (y, Y, q, t) => { if (Y > y) oct((x1, y1, z1, l, t1, p, q1) => pave(x + x1 - l / 2, y1, z + z1 - p / 2, x + x1 + l / 2, y1 + t1, z + z1 + p / 2, q1), 0, y, 0, d * q, Y - y, rvb(c3[t])); };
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
    const bornes0 = [...haut].find(v => v === v);
    if (m.ciel[2] !== 'nuages' && m.ciel[2] !== 'neige') { /* pas de nuages sous terre */ } else for (let k = 0; k < 16; k++) { const a = k * 2.4, d = T * (.62 + .3 * hasard(k, 1, graine)), l = T * (.05 + .06 * hasard(k, 2, graine)), x = x0 + w * c / 2 + Math.cos(a) * d, z = z0 + h * c / 2 + Math.sin(a) * d, y = (bornes0 ?? 70) - T * (.12 + .16 * hasard(k, 3, graine)); pave(x, y, z, x + l * 2, y + l * .28, z + l, [250, 253, 255]); pave(x + l * .4, y + l * .28, z + l * .15, x + l * 1.4, y + l * .5, z + l * .8, [255, 255, 255]); }
    if (vao) gl.deleteVertexArray(vao); vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const t of tampons.splice(0)) gl.deleteBuffer(t);
    [[pos, gl.FLOAT, false], [col, gl.UNSIGNED_BYTE, true]].forEach(([d, t, g], j) => { const o = gl.createBuffer(); tampons.push(o); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, n), gl.STATIC_DRAW); gl.enableVertexAttribArray(j); gl.vertexAttribPointer(j, 3, t, g, 0, 0); });
    nb = n / 3; coupe = 1e4; coins(i); cam.yaw = .5; cam.pitch = .8; cadrer();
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
  return { nord: () => { cam.yaw = 0; cam.pitch = .8; cadrer(); }, etages: () => niveaux, ouvrir, charger, dessiner, projeter, hauteur, cadrer, tourner, approcher, glisser, viser, couper: y => { coupe = y; }, grotte: () => !R.y, etat: () => ({ ...cam, loin, triangles: nb / 3 }), verifier: () => [...Object.values(DECOR).flatMap(d => Object.keys(d)), ...Object.values(window.LIEUX).flatMap(l => l.map(o => o[0]))].filter(k => !D[k]) };
})();
if (typeof module !== 'undefined') module.exports = Carte3D;
