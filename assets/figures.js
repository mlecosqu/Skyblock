// Créatures et personnages dessinés en entier, en cubes. Pur et testé (sauf image).
// Chaque créature du jeu part de son vrai mob de Minecraft (corps dans modeles-mobs.js, mob et tenue dans data/figures.js), puis change de couleurs, d'armure, de taille ou de monture. Dessins à nous, aucune texture reprise.
// Description : « base,A,B,C…;t=casque.plastron.jambières.bottes;m=arme.couleur;p=ajouts;s=qui est dessus;b=bébé;a=opacité;g=grandeur ».
const Figures = (() => {
  const node = typeof Icones === 'undefined', I = node ? require('./icones.js') : Icones, { M, PLUS } = node ? require('./modeles-mobs.js') : ModelesMobs, { ton, bruit, couleur } = I;
  const cle = n => n.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const tirer = (n, k) => { let h = 2166136261; for (const c of n + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  const PEAUX = ['f0c49a', 'd8a27c', 'b87c54', '8a5a3a'], CHEVEUX = ['2a2028', '5a3a24', '8a5a2c', 'c89a4a', '9a9aa4', 'a0402a'], HABITS = ['3a6ab0', '4a8a4a', 'b04038', '8a5ac0', 'c88a30', '3a8a90', '6a7078', 'b85a8a', '5a6a3a', 'e0e2e6'], BAS = ['34406a', '4a3a2c', '3a3f48', '5a5040', '2a4a3a'];
  // Par le type du jeu, quand ni le nom ni NEU ne disent rien.
  const TYPES = [[/Dragon/, 'dragon'], [/Ender/, 'ender'], [/Arachnal/, 'araignee'], [/Arthropod|Pest/, 'coleoptere'], [/Cubic/, 'gelee'], [/Construct|Woodland/, 'golem'], [/Skeletal/, 'squelette'], [/Wither/, 'squelnoir'], [/Infernal|Magmatic/, 'blaze'], [/Undead/, 'zombie'], [/Spooky|Arcane|Frozen/, 'spectre'], [/Aquatic/, 'morue'], [/Animal/, 'loup'], [/Humanoid|Subterranean/, 'joueur']];
  const table = () => (typeof window === 'undefined' ? globalThis : window).FIGURES || {};
  const decrire = (n, type = '') => table()[n] || table()[n.replace(/ (I|II|III|IV|V|VI)$| \([^)]*\)$|^(Blessed|Stalwart|Venerable|Exalted|Empyrean|Baby|Medium|Large|Bloated) /g, '')] || I.creatureDe(cle(n)) || TYPES.find(x => x[0].test(type))?.[1] || null;
  const personne = n => { const de = (l, k) => l[tirer(n, k) * l.length | 0]; return `joueur,${de(PEAUX, 'a')},${de(CHEVEUX, 'c')},${de(HABITS, 'd')},${de(BAS, 'e')}`; };

  // Déplace une boîte (et le centre de sa rotation), après l'avoir agrandie de k.
  const bouge = (x, dy = 0, dz = 0, k = 1) => ({ ...x, a: [x.a[0] * k, x.a[1] * k + dy, x.a[2] * k + dz], q: x.q.map(v => v * k), ...(x.o ? { o: [x.o[0] * k, x.o[1] * k + dy, x.o[2] * k + dz] } : {}) });
  const gonfle = (x, e, plus) => ({ a: x.a.map(v => v - e), q: x.q.map(v => v + 2 * e), ...(x.r ? { r: x.r, o: x.o } : {}), ...plus });
  // Pièces d'armure posées sur un corps à deux jambes.
  function habille(l, t) {
    const r = [];
    for (const x of l) {
      if (x.t && t.casque && !r.some(y => y.c === 'casque')) r.push(gonfle(x, .6, { c: 'casque', t: 1, f: ['........', '........', '........', '.      .', '.  ..  .', '.  ..  .', '.      .', '.      .'], s: ['........', '........', '........', '........', '........', '........', ' .......', ' .......'] }));
      const m = Math.max(0, (4 - x.q[0]) / 2), large = { a: [x.a[0] - m, x.a[1], x.a[2] - (x.q[2] < 4 ? 1 : 0)], q: [x.q[0] + 2 * m, x.q[1], Math.max(4, x.q[2])], r: x.r, o: x.o };
      if (x.g === 'corps' && t.plastron) r.push(gonfle(x, .5, { c: 'plastron', f: ['..aaaa..', '........', '.A....A.', '...aa...', '...aa...', '........', '........', '.aaaaaa.', '........'].map(z => z.replace(/A/g, '.').replace(/a/g, '-')) }));
      if (x.g === 'corps' && t.jambieres) r.push({ a: [x.a[0] - .35, x.a[1] - .2, x.a[2] - .35], q: [x.q[0] + .7, 3, x.q[2] + .7], c: 'jambieres' });
      if (x.g === 'bras' && t.plastron) r.push(x.q[1] > x.q[2] ? gonfle({ ...large, a: [large.a[0], x.a[1] + x.q[1] * .4, large.a[2]], q: [large.q[0], x.q[1] * .6, large.q[2]] }, .5, { c: 'plastron' }) : gonfle({ ...large, a: [large.a[0], x.a[1] - (4 - x.q[1]) / 2, x.a[2]], q: [large.q[0], 4, x.q[2] * .6] }, .5, { c: 'plastron' }));
      if (x.g === 'jambes' && t.jambieres) r.push(gonfle({ ...large, a: [large.a[0], x.a[1] + 4, large.a[2]], q: [large.q[0], x.q[1] - 4, large.q[2]] }, .35, { c: 'jambieres' }));
      if (x.g === 'jambes' && t.bottes) r.push(gonfle({ ...large, a: [large.a[0], x.a[1] + .5, large.a[2]], q: [large.q[0], 5, large.q[2]] }, .55, { c: 'bottes' }));
    }
    return [...l, ...r];
  }
  // Ce que tient la main, dressé depuis l'origine.
  const c = (x, y, z, l, h, p, k) => ({ a: [x, y, z], q: [l, h, p], c: k });
  const OUTILS = {
    epee: [c(-.5, -3, -.5, 1, 4, 1, 'M'), c(-.6, 1, -2.5, 1.2, 1.2, 5, 'm'), c(-.4, 2, -1.2, .8, 13, 2.4, 'O')], dague: [c(-.5, -3, -.5, 1, 3.4, 1, 'M'), c(-.4, .4, -.9, .8, 7, 1.8, 'O')],
    pioche: [c(-.5, -4, -.5, 1, 15, 1, 'M'), c(-.7, 10, -4, 1.4, 1.8, 8, 'O'), c(-.7, 8.6, -5.4, 1.4, 1.8, 1.8, 'O'), c(-.7, 8.6, 3.6, 1.4, 1.8, 1.8, 'O')], hache: [c(-.5, -4, -.5, 1, 15, 1, 'M'), c(-.7, 6.6, .4, 1.4, 5, 3.8, 'O'), c(-.7, 7.6, -1.4, 1.4, 3, 1, 'O')],
    faux: [c(-.5, -5, -.5, 1, 18, 1, 'M'), c(-.6, 12, -.5, 1.2, 1.6, 5, 'O'), c(-.5, 10.8, 4, 1, 1.8, 3, 'O'), c(-.4, 9, 6.6, .8, 2, 1.8, 'O')], baton: [c(-.5, -4, -.5, 1, 14, 1, 'M'), c(-1.1, 9.4, -1.1, 2.2, 2.6, 2.2, 'O')], os: [c(-.7, -4, -.7, 1.4, 12, 1.4, 'O'), c(-1, 7.4, -1.8, 2, 2, 3.6, 'O')],
    canne: [c(-.4, -3, -.4, .8, 17, .8, 'M'), c(-.1, 4, 5, .2, 10, .2, 'W'), c(-.2, 13.6, 0, .4, .4, 5.2, 'W')], arc: [c(-.5, -2, 1.4, 1, 4, 1.2, 'M'), c(-.5, 2, .6, 1, 4, 1.1, 'O'), c(-.5, -6, .6, 1, 4, 1.1, 'O'), c(-.5, 5.6, -.8, 1, 2.6, 1.4, 'O'), c(-.5, -8.2, -.8, 1, 2.6, 1.4, 'O'), c(-.1, -7.6, -1.1, .2, 15, .2, 'W')],
    livre: [c(-1, -1, -2.5, 2, 6, 5, 'O'), c(-.6, -.6, -2.2, 1.8, 5.2, 4.8, 'W')], etoile: [c(-.5, -.5, -.5, 1, 6, 1, 'O'), c(-.5, 2, -3, 1, 1, 6, 'O'), c(-.8, 1, -1.5, 1.6, 3, 3, 'O')], bloc: [c(-3, -3, -3, 6, 6, 6, 'O')],
  };
  function tient(l, nom) {
    const o = OUTILS[nom], m = l.find(x => x.g === 'bras'); if (!o || !m) return l; // premier bras : le droit
    const tendu = m.q[2] > m.q[1], h = [m.a[0] + m.q[0] / 2, tendu ? m.a[1] + 1 : m.a[1] + 1.4, tendu ? m.a[2] + m.q[2] - .6 : m.a[2] + m.q[2]];
    if (nom === 'bloc') { h[0] = 0; h[2] += 3; }
    return [...l, ...o.map(x => ({ ...x, a: x.a.map((v, i) => v + h[i]), r: [nom === 'arc' ? 0 : nom === 'bloc' ? 0 : tendu ? 25 : 62, 0, 0], o: h }))];
  }
  const DEUX_JAMBES = x => x.g === 'jambes', SELLE = { cheval: 21, chevalos: 21, chevalzombie: 21, gardien: 16, poulet: 11, strider: 29, araignee: 11, araignee2: 11, cochon: 14, magma: 15.5, gelee: 16, blaze: 31, grenouille: 7 };
  // Têtes d'icône sans corps à leur nom.
  const ALIAS = { arai: 'araignee', slime: 'gelee', humain: 'joueur', crane: 'squelette', courge: 'neige', esprit: 'spectre', insecte: 'coleoptere', oiseau: 'poulet', poisson: 'morue', fantome: 'ghast', masque: 'tiki', bete: 'loup', simple: 'minion' };
  // Toutes les boîtes d'une description, et ses couleurs.
  function boites(v, tenue = {}) {
    const [tete, ...o] = v.split(';'), [nom, ...pal] = tete.split(','), op = Object.fromEntries(o.map(x => [x[0], x.slice(2)])), mo = M[nom] || M[ALIAS[nom]] || M.joueur, C = {};
    'ABCDEFGH'.split('').forEach((k, i) => { const u = pal[i] || mo.pal[i]; C[k] = u ? couleur(u) : ton(C.A, -i); });
    Object.assign(C, { K: [21, 23, 28], W: [244, 246, 248], R: couleur('d23b32'), X: couleur('f5c832'), Q: couleur('e0841c'), V: couleur('4a7a2a') });
    const t = { ...Object.fromEntries((op.t || '').split('.').map((x, i) => [['casque', 'plastron', 'jambieres', 'bottes'][i], x]).filter(x => x[0] && x[1])), ...tenue }, [outil, co, manche] = (op.m || '').split('.');
    let l = mo.b({ arc: outil === 'arc' });
    for (const k of (op.p || '').split('+').filter(Boolean)) l = [...l, ...PLUS[k]()];
    if (Object.keys(t).length && l.some(DEUX_JAMBES)) { l = habille(l, t); for (const k in t) C[k] = couleur(t[k]); }
    if (outil) { C.O = couleur(co || 'd0d6dc'); C.M = couleur(manche || '6a4a2c'); l = tient(l, outil); }
    if (op.b) { const cou = Math.min(...l.filter(x => x.t).map(x => x.a[1])); l = l.map(x => x.t ? bouge(x, cou * (.5 - .8), 0, .8) : bouge(x, 0, 0, .5)); }
    if (op.a) l = l.map(x => ({ ...x, x: +op.a * (x.x || 1) }));
    // Celui qui est dessus : assis s'il a des jambes.
    if (op.s) {
      const [n2, ...r2] = op.s.split('~'), d = boites(n2.replace(/!/g, ';').replace(/_/g, ',').replace(/:/g, '=')), haut = (SELLE[nom] ?? Math.max(...l.map(x => x.a[1] + x.q[1]))) * (op.b ? .5 : 1), assis = d.l.some(DEUX_JAMBES), k = /b=/.test(n2.replace(':', '=')) ? .5 : 1, dy = haut - (assis ? 10.5 * k : 0);
      l = [...l, ...d.l.map(x => { let y = bouge(x, dy, nom.startsWith('cheval') ? -2 : 0); if (assis && (x.g === 'jambes' || /jambieres|bottes/.test(x.c)) && x.a[1] < 11 * k) y = { ...y, r: [-68, x.a[0] < -.6 * k ? -24 : 24, 0], o: [y.a[0] + y.q[0] / 2, dy + 11.5 * k, y.a[2] + y.q[2] / 2] }; return { ...y, C: x.C || d.C }; })];
    }
    return { l, C, g: +(op.g || 1) };
  }

  const rot = ([rx, ry, rz]) => { const f = Math.PI / 180, [a, b, g] = [rx * f, ry * f, rz * f], [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)]; return [[cb * cg + sb * sa * sg, -cb * sg + sb * sa * cg, sb * ca], [ca * sg, ca * cg, -sa], [-sb * cg + cb * sa * sg, sb * sg + cb * sa * cg, cb * ca]]; }; // lacet, puis tangage, puis roulis
  const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], H = 1.12, OEIL = [1, 1 / H, 1];
  // Motifs : colorent les pixels qu'aucun dessin ne fixe. x, y, z : position entière dans la boîte ; q : ses dimensions ; f : axe de la face.
  const MOTIFS = {
    mouche: (x, y, z, q, f, s) => bruit((x >> 1) + z * 13, y * 7 + (z >> 1), s) < .24, taches: (x, y, z, q, f, s) => bruit((x + s) >> 2, (y + (z >> 2) * 7) >> 2, s) < .42, ventre: (x, y, z, q) => y < q[1] * .36,
    bandes: (x, y, z) => ((z % 5) + 5) % 5 > 2, raies: (x, y) => y % 4 === 0, colonnes: (x, y, z, q, f) => (f === 2 ? x : z) % 3 === 0 && bruit(x + z, y >> 2, 3) < .75, anneaux: (x, y, z) => { const u = (x + z + 1) % 5, w = (y + 1) % 5; return u < 4 && w < 4 && (u % 3 === 0 || w % 3 === 0); },
    boucles: (x, y, z, q, f, s) => bruit((x + z) >> 1, y >> 1, s) < .3, lianes: (x, y, z, q, f, s) => bruit(x * 3 + z, y >> 3, s) < .1 && bruit(x + z, y, s) < .75, ecailles: (x, y, z) => (x + z + (y & 1) * 2) % 4 === 0, cotes: (x, y, z, q, f) => f === 0 && z % 3 === 0 && y > 1 && y < q[1] - 2,
    dos: (x, y, z, q) => y > q[1] * .62 + (x + z) % 3, cadre: (x, y, z, q, f) => (f === 0 ? [z, y] : f === 1 ? [x, z] : [x, y]).some((v, i) => { const n = f === 0 ? [q[2], q[1]][i] : f === 1 ? [q[0], q[2]][i] : [q[0], q[1]][i]; return v < 2 || v >= n - 2; }),
  };
  // Rend { w, h, d } (octets RVBA). v : description ; P : pixels pour deux unités ; tenue : { casque: couleur… } en plus ; seule : la tête seulement.
  function peindre(v, n = '', P = 4, tenue = {}, seule = false) {
    let { l, C: C0 } = boites(v, tenue);
    if (seule) { const t = l.filter(x => x.t && !x.C); if (t.length) l = t; }
    // Coins à l'écran : l'avant (z) vers la gauche, le côté (x) vers la droite.
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const prets = l.map((b, k) => {
      const R = b.r ? rot(b.r) : ID, o = b.o || b.a, e = [1e9, -1e9, 1e9, -1e9];
      for (let m = 0; m < 8; m++) { const p = [0, 1, 2].map(i => b.a[i] + (m >> i & 1) * b.q[i] - o[i]), w = R.map((r, i) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + o[i]), X = w[0] - w[2], Y = (w[0] + w[2]) / 2 - w[1] * H; e[0] = Math.min(e[0], X); e[1] = Math.max(e[1], X); e[2] = Math.min(e[2], Y); e[3] = Math.max(e[3], Y); }
      x0 = Math.min(x0, e[0]); x1 = Math.max(x1, e[1]); y0 = Math.min(y0, e[2]); y1 = Math.max(y1, e[3]);
      const D = [0, 1, 2].map(i => R[0][i] * OEIL[0] + R[1][i] * OEIL[1] + R[2][i] * OEIL[2]); // rayon vu depuis la boîte
      return { b, k, R, o, e, D, C: b.C || C0, mo: b.m ? b.m.split(':') : null };
    });
    x0 -= 1; x1 += 1; y0 -= 1; y1 += 1;
    const w = Math.ceil((x1 - x0) * P / 2), h = Math.ceil((y1 - y0) * P / 2), d = new Uint8ClampedArray(w * h * 4), vus = new Array(w * h);
    for (const { b, k, R, o, e, D, C, mo } of prets) {
      const [a, q] = [b.a, b.q], base = C[b.c.toUpperCase()] || C[b.c], fond = C[b.c] && b.c.length > 1 || b.c === b.c.toUpperCase() ? base : ton(base, -1), mince = q.indexOf(Math.min(...q)), fin = q[mince] <= 1;
      // Lumière par axe local : dessus clair, avant moyen, côté sombre.
      const lum = [0, 1, 2].map(i => { const s = Math.sign(D[i]) || 1, N = [R[0][i] * s, R[1][i] * s, R[2][i] * s]; const g = N[1] * N[1] * (N[1] > 0 ? 1.08 : .5) + N[2] * N[2] * (N[2] > 0 ? .92 : .6) + N[0] * N[0] * (N[0] > 0 ? .72 : .62); return b.l ? .45 + g * .6 : g; });
      const dessin = [b.s, b.d, b.f];
      for (let j = Math.max(0, (e[2] - y0) * P / 2 | 0), jm = Math.min(h - 1, Math.ceil((e[3] - y0) * P / 2)); j <= jm; j++) for (let i = Math.max(0, (e[0] - x0) * P / 2 | 0), im = Math.min(w - 1, Math.ceil((e[1] - x0) * P / 2)); i <= im; i++) {
        const sx = x0 + (i + .5) * 2 / P, sy = y0 + (j + .5) * 2 / P, p = [sx - o[0], (sx / 2 - sy) / H - o[1], -o[2]], L = [0, 1, 2].map(m => R[0][m] * p[0] + R[1][m] * p[1] + R[2][m] * p[2] + o[m]);
        let t0 = -1e9, t1 = 1e9, axe = 0, hors = false;
        for (let m = 0; m < 3; m++) { if (Math.abs(D[m]) < 1e-9) { if (L[m] < a[m] || L[m] > a[m] + q[m]) hors = true; continue; } const u = (a[m] - L[m]) / D[m], z = (a[m] + q[m] - L[m]) / D[m]; t0 = Math.max(t0, Math.min(u, z)); const g = Math.max(u, z); if (g < t1) { t1 = g; axe = m; } }
        if (hors || t1 <= t0) continue;
        const X = [0, 1, 2].map(m => Math.min(q[m] - 1e-4, Math.max(0, L[m] + t1 * D[m] - a[m])));
        const lit = f => { const g = dessin[f]; if (!g) return '.'; const [u, y] = f === 2 ? [X[0] / q[0], 1 - X[1] / q[1]] : f === 0 ? [1 - X[2] / q[2], 1 - X[1] / q[1]] : [X[0] / q[0], X[2] / q[2]], r = g[Math.min(g.length - 1, y * g.length | 0)]; return r[Math.min(r.length - 1, Math.max(0, u * r.length | 0))]; };
        const face = D[axe] > 0 || fin && axe === mince;
        if (fin && lit(mince) === ' ') continue;
        const ch = face ? lit(axe) : '.'; if (ch === ' ') continue;
        const [xi, yi, zi] = X.map(z => z | 0); let col, brut = false;
        if (ch === '-') col = ton(fond, -1); else if (ch !== '.') { col = C[ch] || (C[ch.toUpperCase()] ? ton(ch.toUpperCase() === b.c ? fond : C[ch.toUpperCase()], -1) : fond); brut = /[KW]/.test(ch); }
        else col = mo && MOTIFS[mo[0]]?.(xi, yi, zi, q, axe, k) ? mo[1] === b.c ? ton(fond, mo[0] === 'boucles' ? -1 : 1) : C[mo[1]] || ton(C[mo[1].toUpperCase()], -1) : fond;
        const g = lum[axe] * (brut ? 1.04 : 1 + (bruit(xi + zi * 5, yi + axe * 11, k) - .5) * .13);
        (vus[j * w + i] ||= []).push([t1, col[0] * g, col[1] * g, col[2] * g, b.x || 1]);
      }
    }
    for (let i = 0; i < vus.length; i++) {
      const u = vus[i]; if (!u) continue; if (u.length > 1) u.sort((a, b) => b[0] - a[0]);
      let r = 0, v = 0, b = 0, reste = 1; for (const z of u) { const k = reste * z[4]; r += z[1] * k; v += z[2] * k; b += z[3] * k; reste -= k; if (reste < .02) break; }
      const s = 1 - reste; d[i * 4] = r / s; d[i * 4 + 1] = v / s; d[i * 4 + 2] = b / s; d[i * 4 + 3] = s * 255;
    }
    return { w, h, d, ox: -x0 * P / 2, oy: -y0 * P / 2 }; // ox, oy : point du sol entre les pieds
  }
  const images = new Map();
  // Navigateur : une balise img, ou rien si aucune forme ne convient.
  function image(v, n, tenue, seule) {
    if (!v) return '';
    const k = v + '|' + JSON.stringify(tenue || '') + (seule ? 1 : ''); let u = images.get(k);
    if (!u) { let { w, h, d } = peindre(v, n, seule ? 6 : 4, tenue, seule), P = 4; if (!seule && Math.max(w, h) < 110) ({ w, h, d } = peindre(v, n, 8, tenue)); const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); t.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); images.set(k, u = [t.toDataURL(), w, h]); }
    return `<img class="figure${seule ? ' buste' : ''}" src="${u[0]}" width="${u[1]}" height="${u[2]}" alt="">`;
  }
  return { decrire, personne, peindre, image, tete: v => image(v, '', undefined, true), corps: Object.keys(M) };
})();
if (typeof module === 'object') module.exports = Figures;
