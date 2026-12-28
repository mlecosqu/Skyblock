// Créatures et personnages dessinés en entier, en cubes, pour les fiches du wiki. Pur et testé (sauf image).
// Dessins à nous : une forme par famille (deux pattes, quatre pattes, araignée…) et des couleurs d'après le nom. Ce n'est pas leur apparence en jeu, la page le dit.
const Figures = (() => {
  const I = typeof Icones === 'undefined' ? require('./icones.js') : Icones, { ton, bruit, couleur } = I;
  // Une boîte : [x, y, z, largeur, hauteur, profondeur, couleur, visage devant ?]. y : hauteur depuis le sol ; z : vers l'avant. A, B, C : couleurs du visage ; D, E : habits ; W : blanc.
  const deux = (bras, jambe, haut = 12) => [[-4, 0, -2, 4, haut, 4, jambe], [0, 0, -2, 4, haut, 4, jambe], [-4, haut, -2, 8, 12, 4, bras === 'A' ? 'A' : 'D'], [-8, haut, -2, 4, 12, 4, bras], [4, haut, -2, 4, 12, 4, bras], [-4, haut + 12, -4, 8, 8, 8, 'A', 1]];
  const fins = (haut, tronc) => [[-3, 0, -1, 2, haut, 2, 'A'], [1, 0, -1, 2, haut, 2, 'A'], [-4, haut, -2, 8, tronc, 4, 'A'], [-6, haut + tronc - 12, -1, 2, 12, 2, 'A'], [4, haut + tronc - 12, -1, 2, 12, 2, 'A'], [-4, haut + tronc, -4, 8, 8, 8, 'A', 1]];
  const pattes = (h, l) => [[-4, 0, 3, 3, h, 3, 'C'], [1, 0, 3, 3, h, 3, 'C'], [-4, 0, -l + 3, 3, h, 3, 'C'], [1, 0, -l + 3, 3, h, 3, 'C']];
  const CORPS = {
    humain: deux('D', 'E'), crane: fins(12, 12), simple: deux('A', 'C'), masque: deux('A', 'C'), minion: deux('D', 'E'),
    ender: [[-3, 0, -1, 2, 26, 2, 'A'], [1, 0, -1, 2, 26, 2, 'A'], [-4, 26, -2, 8, 10, 4, 'A'], [-6, 10, -1, 2, 26, 2, 'A'], [4, 10, -1, 2, 26, 2, 'A'], [-4, 36, -4, 8, 8, 8, 'A', 1]],
    creeper: [[-4, 0, 1, 4, 6, 4, 'A'], [0, 0, 1, 4, 6, 4, 'A'], [-4, 0, -5, 4, 6, 4, 'A'], [0, 0, -5, 4, 6, 4, 'A'], [-4, 6, -2, 8, 12, 4, 'A'], [-4, 18, -4, 8, 8, 8, 'A', 1]],
    golem: [[-6, 0, -3, 5, 14, 5, 'A'], [1, 0, -3, 5, 14, 5, 'A'], [-5, 14, -3, 10, 5, 6, 'C'], [-8, 19, -5, 16, 11, 9, 'A'], [-12, 4, -3, 4, 26, 6, 'A'], [8, 4, -3, 4, 26, 6, 'A'], [-4, 29, 0, 8, 9, 8, 'A', 1]],
    bete: [...pattes(7, 15), [-5, 7, -13, 10, 9, 19, 'A'], [-4, 10, 5, 8, 8, 8, 'A', 1], [-4, 18, 7, 2, 2, 2, 'C'], [2, 18, 7, 2, 2, 2, 'C'], [-1, 11, -19, 2, 3, 7, 'C']],
    oiseau: [[-3, 0, 0, 2, 5, 2, 'B'], [1, 0, 0, 2, 5, 2, 'B'], [-3, 5, -4, 6, 6, 9, 'A'], [-4, 6, -4, 1, 5, 7, 'C'], [3, 6, -4, 1, 5, 7, 'C'], [-4, 10, 1, 8, 8, 6, 'A', 1], [-1, 12, 7, 2, 2, 2, 'B'], [-2, 9, -8, 4, 2, 5, 'C']],
    arai: [[-4, 5, -14, 8, 8, 11, 'C'], [-3, 5, -4, 6, 6, 6, 'A'], [-4, 4, 1, 8, 8, 8, 'A', 1], ...[-6, -3, 0, 3].flatMap(z => [[-15, 6, z, 11, 2, 2, 'A'], [-17, 0, z, 2, 8, 2, 'A'], [4, 6, z, 11, 2, 2, 'A'], [15, 0, z, 2, 8, 2, 'A']])],
    insecte: [[-4, 4, -8, 8, 7, 9, 'A'], [-3, 5, -13, 6, 5, 5, 'C'], [-4, 4, 1, 8, 8, 7, 'A', 1], [-3, 12, 5, 1, 4, 1, 'C'], [2, 12, 5, 1, 4, 1, 'C'], ...[-7, -3, 0].flatMap(z => [[-7, 0, z, 3, 5, 1, 'C'], [4, 0, z, 3, 5, 1, 'C']])],
    poisson: [[-3, 5, -9, 6, 8, 14, 'A'], [-4, 5, 5, 8, 8, 5, 'A', 1], [-1, 5, -16, 2, 9, 7, 'C'], [-1, 13, -5, 2, 4, 7, 'C'], [-6, 6, -1, 3, 2, 5, 'B'], [3, 6, -1, 3, 2, 5, 'B']],
    dragon: [...pattes(6, 16), [-6, 6, -13, 12, 9, 19, 'A'], [-2, 13, 5, 4, 8, 4, 'A'], [-4, 19, 6, 8, 8, 9, 'A', 1], [-22, 15, -8, 16, 2, 11, 'C'], [6, 15, -8, 16, 2, 11, 'C'], [-2, 8, -24, 4, 4, 11, 'A'], [-1, 15, -11, 2, 3, 3, 'B'], [-1, 15, -5, 2, 3, 3, 'B'], [-1, 15, 1, 2, 3, 3, 'B']],
    serpent: [[-5, 0, -5, 10, 5, 10, 'C'], [-4, 5, -5, 8, 5, 8, 'A'], [-3, 10, -4, 6, 7, 6, 'A'], [-4, 16, -4, 8, 8, 9, 'A', 1], [-2, 0, -13, 4, 3, 8, 'C']],
    ver: [[-4, 0, -18, 8, 7, 5, 'C'], [-4, 0, -12, 8, 8, 5, 'A'], [-4, 0, -6, 8, 9, 5, 'C'], [-4, 0, 0, 8, 8, 8, 'A', 1]],
    fantome: [[-8, 10, -8, 16, 16, 16, 'A', 1], ...[-7, -1, 5].flatMap(x => [-6, 0, 5].map(z => [x, 3 + (x + z & 3), z, 2, 8, 2, 'A']))],
    esprit: [[-3, 3, -2, 6, 4, 4, 'C'], [-4, 7, -3, 8, 12, 6, 'A'], [-8, 9, -2, 4, 9, 4, 'C'], [4, 9, -2, 4, 9, 4, 'C'], [-4, 19, -4, 8, 8, 8, 'A', 1], [-1, 0, -1, 2, 3, 2, 'C']],
    gelee: [[-8, 0, -8, 16, 16, 16, 'A', 1]],
  };
  // Noms que les règles des icônes prennent pour autre chose, ou ne connaissent pas : la forme est la bonne famille, les couleurs sont nos choix.
  const NOMS = [[/^Voidgloom/, 'ender,332c40,c050e0,f0b0ff'], [/^Riftstalker/, 'humain,e6dcd8,8a1e2c,5a1420'], [/^Inferno Demonlord/, 'golem,f0a420,8a3a10,c86414'], [/Adventurer|^The Professor|^Livid|^Shadow Assassin|^Mage Outlaw|^Barbarian Duke|^Frozen Steve|^Phantom Fisher|^(King Minos|Minos (Champion|Hunter|Inquisitor))$/, 'humain,e0b088,3a4a6a,5a3a24'], [/^Grinch/, 'humain,7ab83a,20242a,4a8a24'], [/^(Crypt (Dreadlord|Souleater)|Sadan)$/, 'humain,6a8a5a,20242a,2a2430'], [/^Redstone Piglin/, 'humain,e8a098,3a3f48,b02a26'], [/^Scarecrow/, 'humain,dcb84a,3a2a1a,8a5a2c'], [/^(Catfish|Tiger Shark)/, 'poisson,7a8894,d8dce0,4a5866'], [/^(Water|Poisoned Water) Worm|^Sea Leech/, 'ver,6a8aa0,c8d8e0,3a5a70'], [/^Water (Hydra|Snake)/, 'serpent,3a8aa8,c8e8f0,1e5a74'], [/^Fire Eel/, 'serpent,e0701e,f8d050,8a2a10'], [/^Magma Cube$/, 'gelee,5a2418,f0a020,f07a18'], [/^Emerald Slime/, 'gelee,3ad46a,1a7a34,2aa04a'], [/^Fiery Scuttler/, 'insecte,d8501e,f8d050,7a2410']];
  // Puis le type donné par le jeu (« Undead », « Animal »…).
  const TYPES = [[/Dragon/, 'dragon,44304e,d060e0,8a5a9a'], [/Ender/, 'ender,332c40,c050e0,f0b0ff'], [/Arachnal/, 'arai,4a403a,d02a2a,1e1816'], [/Arthropod|Pest/, 'insecte,6a8a3a,c83a2a,3a4a20'], [/Cubic/, 'gelee,7cc868,3a7a30,5aa84a'], [/Construct|Woodland/, 'golem,b8b0a4,b02a26,8a7a60'], [/Skeletal/, 'crane,cacac2'], [/Wither/, 'crane,50535a'], [/Infernal|Magmatic/, 'golem,f0a420,8a3a10,c86414'], [/Undead/, 'humain,5a9048,20242a,3f6a34'], [/Spooky|Arcane/, 'esprit,b89ae0,5a2a90,6a3ab0'], [/Frozen/, 'esprit,b8dcf4,3a7ac0,8ab8e0'], [/Aquatic/, 'poisson,7a9aa0,c8d8d4,4a7078'], [/Animal/, 'bete,9a7650,d8c0a0,5a4028'], [/Humanoid|Subterranean/, 'humain,d8a27c,4a3a2c,5a3a24']];
  const cle = n => n.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const tirer = (n, k) => { let h = 2166136261; for (const c of n + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  const PEAUX = ['f0c49a', 'd8a27c', 'b87c54', '8a5a3a'], CHEVEUX = ['2a2028', '5a3a24', '8a5a2c', 'c89a4a', '9a9aa4', 'a0402a'], HABITS = ['3a6ab0', '4a8a4a', 'b04038', '8a5ac0', 'c88a30', '3a8a90', '6a7078', 'b85a8a', '5a6a3a', 'e0e2e6'], BAS = ['34406a', '4a3a2c', '3a3f48', '5a5040', '2a4a3a'];
  // Description « visage,A,B,C » d'une créature : reconnue par son nom, sinon par son type ; null si rien ne la décrit.
  const decrire = (n, type = '') => NOMS.find(x => x[0].test(n))?.[1] || I.creatureDe(cle(n)) || TYPES.find(x => x[0].test(type))?.[1] || null;
  const personne = n => { const de = (l, k) => l[tirer(n, k) * l.length | 0]; return `humain,${de(PEAUX, 'a')},4a3a6a,${de(CHEVEUX, 'c')}`; };
  // Tenue portée par un personnage : une boîte un peu plus large par pièce.
  const TENUE = { casque: [[-4.5, 27, -4.5, 9, 6, 9]], plastron: [[-4.5, 13, -2.5, 9, 11.5, 5], [-8.5, 16, -2.5, 4.5, 8.5, 5], [4, 16, -2.5, 4.5, 8.5, 5]], jambieres: [[-4.4, 4, -2.4, 4.4, 9, 4.8], [0, 4, -2.4, 4.4, 9, 4.8]], bottes: [[-4.6, 0, -2.6, 4.6, 5, 5.2], [0, 0, -2.6, 4.6, 5, 5.2]] };
  // Rend { w, h, d } (octets RVBA). v : description ; n : nom, qui choisit les habits ; tenue : { casque: couleur… }.
  function peindre(v, n = '', P = 4, tenue = {}) {
    const [forme, a, b, c] = v.split(','), corps = CORPS[forme] ? forme : 'simple', boites = [...CORPS[corps], ...Object.keys(tenue).flatMap(k => TENUE[k].map(b => [...b, k]))], f = I.visages[forme] || I.visages.simple, C = { A: couleur(a || 'c3c9d1') };
    C.B = b ? couleur(b) : ton(C.A, -1); C.C = c ? couleur(c) : ton(C.A, -2); const de = (l, k) => couleur(l[tirer(n, k) * l.length | 0]);
    C.D = corps === 'minion' ? C.C : de(HABITS, 'd'); C.E = corps === 'minion' ? ton(C.C, -2) : de(BAS, 'e'); C.K = [21, 23, 28]; C.W = [244, 246, 248]; C.R = couleur('d23b32');
    for (const k in tenue) C[k] = couleur(tenue[k]);
    // Vue de trois quarts : l'avant (z) vers la gauche, le côté (x) vers la droite.
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const H = 1.12;
    for (const [x, y, z, l, h, p] of boites) { x0 = Math.min(x0, x - z - p); x1 = Math.max(x1, x + l - z); y0 = Math.min(y0, (x + z) / 2 - (y + h) * H); y1 = Math.max(y1, (x + l + z + p) / 2 - y * H); }
    x0 -= 1; x1 += 1; y0 -= 1; y1 += 2;
    const w = Math.ceil((x1 - x0) * P / 2), t = Math.ceil((y1 - y0) * P / 2), d = new Uint8ClampedArray(w * t * 4);
    const grain = (q, i, j, s) => { const k = bruit(i, j, s); return (k < .13 ? ton(q, -1) : q).map(m => m * (1 + (bruit(i, j, s + 3) - .5) * .12)); };
    for (let j = 0; j < t; j++) for (let i = 0; i < w; i++) {
      const sx = x0 + (i + .5) * 2 / P, sy = y0 + (j + .5) * 2 / P; let mieux = -1e9, q = null;
      for (let k = 0; k < boites.length; k++) {
        const [x, y, z, l, h, p, m, face] = boites[k], base = C[m];
        // Dessus, avant, côté : le point du rayon le plus proche de l'œil l'emporte.
        const voir = (X, Y, Z, rendu) => { if (X < x - 1e-6 || X > x + l + 1e-6 || Y < y - 1e-6 || Y > y + h + 1e-6 || Z < z - 1e-6 || Z > z + p + 1e-6) return; const g = X + Z + Y; if (g > mieux) { mieux = g; q = rendu(Math.min(l - 1, Math.max(0, X - x | 0)), Math.min(h - 1, Math.max(0, y + h - Y | 0)), Math.min(p - 1, Math.max(0, Z - z | 0))); } };
        const cheveux = face && /^(humain|minion)$/.test(forme), s = k * 7;
        const S = (sy + (y + h) * H) * 2; voir((S + sx) / 2, y + h, (S - sx) / 2, (u, _, r) => grain(cheveux ? C.C : base, u, r, s).map(e => e * 1.06));
        const X = sx + z + p; voir(X, ((X + z + p) / 2 - sy) / H, z + p, (u, r) => { if (!face) return grain(base, u, r, s + 1).map(e => e * .88); const c1 = f[Math.min(7, r * 8 / h | 0) * 8 + Math.min(7, u * 8 / l | 0)], c2 = c1.toUpperCase(), e = C[c2] || base; return (/[KW]/.test(c2) ? e : grain(c1 === c2 ? e : ton(e, 1), u, r, s + 1)).map(o => o * .95); });
        const Z = x + l - sx; voir(x + l, ((x + l + Z) / 2 - sy) / H, Z, (_, r, u) => grain(cheveux && (r < 3 || u < 3 && r < 6) ? C.C : base, u, r, s + 2).map(e => e * .68));
      }
      if (q) { const o = (j * w + i) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
    }
    return { w, h: t, d, ox: -x0 * P / 2, oy: -y0 * P / 2 }; // ox, oy : point du sol entre les pieds
  }
  const images = new Map();
  // Navigateur : une balise img, ou rien si aucune forme ne convient.
  function image(v, n, tenue) {
    if (!v) return '';
    const k = v + '|' + n + JSON.stringify(tenue || ''); let u = images.get(k);
    if (!u) { const { w, h, d } = peindre(v, n, 6, tenue), t = Object.assign(document.createElement('canvas'), { width: w, height: h }); t.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); images.set(k, u = [t.toDataURL(), w, h]); }
    return `<img class="figure" src="${u[0]}" width="${u[1]}" height="${u[2]}" alt="">`;
  }
  return { decrire, personne, peindre, image, corps: Object.keys(CORPS) };
})();
if (typeof module === 'object') module.exports = Figures;
