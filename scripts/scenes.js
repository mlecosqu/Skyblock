// Dessine le décor en haut de chaque page : assets/scenes/<page>.png. À relancer après un changement ici ou dans assets/figures.js : node scripts/scenes.js
// Dessins à nous, en cubes : aucune texture ni capture du jeu.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), I = require('../assets/icones.js'), F = require('../assets/figures.js');
global.window = global; require('../data/monstres.js'); require('../data/figures.js');
const DOSSIER = path.join(__dirname, '../assets/scenes'), W = 240, H = 216, E = 2, HAUT = 1.12, B = 16;
const SOLS = { herbe: ['6fb050', '8a6242'], pierre: ['9aa1a8', '7c838b'], sable: ['e6d49a', 'cdb87c'], neige: ['f2f7fb', '8a6242'], bois: ['b98c56', '8f6a3e'], nether: ['8a3434', '5e2328'], end: ['e4e2a4', 'c0be82'], brique: ['8d939a', '6a7078'], profond: ['585c68', '42454f'], terre: ['7a5434', '6a4a30'], blé: ['e2b93c', '8a6242'], eau: ['4a90d8', '3a74b8'], or: ['f2c234', 'd09a20'], diamant: ['62dcd2', '46b0a8'], emeraude: ['3ccf6a', '2aa050'], rouge: ['d04038', 'a83028'], violet: ['a060d8', '7a40b0'], charbon: ['3a3e46', '2a2d34'], livre: ['b98c56', '9c4a34'], feuille: ['4f9a44', '3f8238'] };
// sol : [blocs en X, blocs en Z, matière]. b : blocs posés [X, étage, Z, matière]. f : figures [description ou nom, X, Z, tenue]. o : objets [dessin, X, Z, taille].
const pj = (n, tenue) => ({ v: F.personne(n), n, tenue }), bete = n => ({ v: F.decrire(n, window.MONSTRES.m[n]?.t), n });
const FER = { casque: 'd8dce2', plastron: 'd8dce2', jambieres: 'd8dce2', bottes: 'd8dce2' }, OR = { casque: 'f2c234', plastron: 'f2c234', jambieres: 'f2c234', bottes: 'f2c234' }, SAGE = { casque: '48c8d8', plastron: '48c8d8', jambieres: '48c8d8', bottes: '48c8d8' };
const SCENES = {
  argent: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'or'], [0, 1, 0, 'or'], [1, 0, 0, 'emeraude'], [3, 0, 0, 'diamant']], f: [[pj('Banker', OR), 2.1, 1.3]], o: [['sac,b98a3a,e8d8b0', 3.4, 1.5, 3]] },
  flips: { sol: [4, 2, 'bois'], b: [[0, 0, 0, 'emeraude'], [3, 0, 0, 'or'], [3, 1, 0, 'or']], f: [[pj('Auctioneer'), 1.3, 1], [pj('Trader'), 2.7, 1.5]], o: [] },
  minions: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'pierre'], [2, 0, 0, 'or'], [3, 0, 0, 'diamant']], f: [[{ v: 'minion,f0c49a,c07850,8a8f96', n: 'm1' }, .9, 1.4], [{ v: 'minion,f0c49a,c07850,e2b93c', n: 'm2' }, 2, 1.4], [{ v: 'minion,f0c49a,c07850,46b0e8', n: 'm3' }, 3.1, 1.4]] },
  stats: { sol: [3, 3, 'pierre'], b: [[0, 0, 0, 'or'], [2, 0, 0, 'rouge'], [0, 0, 2, 'diamant']], f: [[pj('Hero', SAGE), 1.7, 1.7]] },
  niveau: { sol: [4, 2, 'herbe'], b: [[1, 0, 0, 'pierre'], [2, 0, 0, 'pierre'], [2, 1, 0, 'pierre'], [3, 0, 0, 'pierre'], [3, 1, 0, 'pierre'], [3, 2, 0, 'or']], f: [[pj('Climber', FER), 1.4, 1.4]] },
  quetes: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'bois'], [0, 1, 0, 'feuille'], [3, 0, 0, 'livre']], f: [[pj('Elder'), 1.4, 1.2], [pj('Player', FER), 2.8, 1.4]] },
  donjons: { sol: [4, 2, 'brique'], b: [[0, 0, 0, 'brique'], [0, 1, 0, 'brique'], [3, 0, 0, 'brique'], [3, 1, 0, 'brique']], f: [[bete('Necron'), 2.2, .9], [pj('Mage', SAGE), 1.1, 1.6]] },
  metiers: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'bois'], [0, 1, 0, 'feuille'], [1, 0, 0, 'blé'], [2, 0, 0, 'pierre'], [3, 0, 0, 'eau']], f: [[pj('Miner', FER), 2, 1.5]], o: [['pioche,62dcd2,8a5f34', 3.2, 1.5, 3]] },
  reforges: { sol: [4, 2, 'brique'], b: [[0, 0, 0, 'nether'], [0, 1, 0, 'nether'], [2, 0, 0, 'charbon'], [3, 0, 0, 'violet']], f: [[pj('Blacksmith'), 1.3, 1.3]], o: [['epee,62dcd2,f2c234', 2.9, 1.5, 3]] },
  bestiaire: { sol: [4, 2, 'end'], b: [], f: [[bete('Blaze'), .6, .8], [bete('Witch'), 1.6, 1], [bete('Zealot'), 2.5, .7], [bete('Creeper'), 3.3, 1.3]] },
  ressources: { sol: [4, 2, 'pierre'], b: [[0, 0, 0, 'or'], [0, 1, 0, 'pierre'], [1, 0, 0, 'diamant'], [2, 0, 0, 'charbon'], [2, 1, 0, 'emeraude'], [3, 0, 0, 'rouge']], f: [[pj('Digger', FER), 1.8, 1.5]] },
  arbres: { sol: [3, 3, 'profond'], b: [[0, 0, 0, 'emeraude'], [1, 0, 0, 'diamant'], [1, 1, 0, 'emeraude'], [2, 0, 0, 'violet'], [0, 0, 1, 'diamant']], f: [[pj('Dwarf King', OR), 1.9, 1.8]] },
  collections: { sol: [4, 2, 'bois'], b: [[0, 0, 0, 'pierre'], [1, 0, 0, 'or'], [2, 0, 0, 'pierre'], [3, 0, 0, 'diamant']], f: [[pj('Curator'), 2, 1.5]], o: [['coffre,a5713a,6b4726', 3.2, 1.5, 1.3]] },
  evenements: { sol: [4, 2, 'neige'], b: [[0, 0, 0, 'rouge'], [3, 0, 0, 'emeraude']], f: [[bete('Frosty') .v ? bete('Frosty') : pj('Frosty'), 1.2, 1.1], [pj('Jerry', { casque: 'd23b32', plastron: 'd23b32', bottes: '3a3e46' }), 2.6, 1.3]] },
  patchs: { sol: [4, 2, 'pierre'], b: [[0, 0, 0, 'livre'], [0, 1, 0, 'livre'], [3, 0, 0, 'emeraude']], f: [[bete('Goblin'), 1.4, 1.2], [pj('Builder'), 2.7, 1.4]] },
  nouveautes: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'bois'], [2, 0, 0, 'bois'], [3, 0, 0, 'bois'], [3, 1, 0, 'bois']], f: [[pj('Workshop'), 1.5, 1.4]] },
  joueur: { sol: [4, 2, 'herbe'], b: [], f: [[pj('Alpha', FER), .7, 1], [pj('Bravo', SAGE), 1.8, 1.1], [pj('Charlie', OR), 2.9, 1.2]] },
  parcours: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'pierre'], [3, 0, 0, 'or']], f: [[pj('Me', SAGE), 1.5, 1.2], [bete('Wolf'), 2.8, 1.3]] },
  wiki: { sol: [4, 2, 'bois'], b: [[0, 0, 0, 'livre'], [0, 1, 0, 'livre'], [1, 0, 0, 'livre'], [1, 1, 0, 'livre'], [3, 0, 0, 'livre']], f: [[pj('Librarian'), 1.7, 1.4], [bete('Creeper'), 3, 1.4]] },
  guides: { sol: [4, 2, 'sable'], b: [[0, 0, 0, 'eau'], [1, 0, 0, 'eau'], [3, 0, 0, 'bois'], [3, 1, 0, 'feuille']], f: [[pj('Explorer'), 1.9, 1.4]] },
  avis: { sol: [4, 2, 'herbe'], b: [[0, 0, 0, 'bois'], [3, 0, 0, 'bois']], f: [[pj('Postman'), 1.4, 1.2], [bete('Chicken').v ? bete('Chicken') : pj('Visitor'), 2.7, 1.4]] },
};
function dessiner(s) {
  const d = new Uint8ClampedArray(W * H * 4), [nx, nz, sol] = s.sol, px = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
  const fond = (x, y, c, a) => { const i = ((y | 0) * W + (x | 0)) * 4; px(x, y, a < 1 && d[i + 3] ? c.map((v, e) => v * a + d[i + e] * (1 - a)) : c); };
  // Même vue que figures.js : X vers la droite, Z vers la gauche. Le bas du sol touche le bas de l'image.
  const X0 = W / 2 - (nx - nz) * B * E / 2, Y0 = H - 2 - ((nx + nz) * B / 2 + B * .7 * HAUT) * E, proj = (X, Y, Z) => [X0 + (X - Z) * E, Y0 + ((X + Z) / 2 - Y * HAUT) * E];
  const bloc = (bx, by, bz, m, h = B) => {
    const [t, c] = SOLS[m].map(I.couleur), y = by * B + (h < B ? -h : 0), [ax, ay] = proj(bx * B, y + h, bz * B), g = (q, i, j, k) => q.map(v => v * (.93 + I.bruit(i + bx * 5, j + bz * 7 + by * 3, k) * .14));
    for (let i = -B * E; i < B * E; i++) for (let j = 0; j < (B + h * HAUT) * E + 2; j++) {
      const sx = (i + .5) / E, sy = (j + .5) / E, u = sy + sx / 2, v = sy - sx / 2;
      if (u >= 0 && u < B && v >= 0 && v < B) { px(ax + i, ay + j, g(t, u | 0, v | 0, 1).map(k => k * 1.04)); continue; }
      if (sx < 0) { const X = sx + B, Y = (sy - (X + B) / 2) / HAUT; if (Y >= 0 && Y < h) px(ax + i, ay + j, g(Y < 3 && t !== c ? t : c, X | 0, Y | 0, 2).map(k => k * .86)); }
      else { const Z = B - sx, Y = (sy - (B + Z) / 2) / HAUT; if (Y >= 0 && Y < h) px(ax + i, ay + j, g(Y < 3 ? t : c, Z | 0, Y | 0, 3).map(k => k * .68)); }
    }
  };
  for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) bloc(x, 0, z, sol, B * .7);
  const l = [...s.b.map(b => [b[0] + b[2] + 1 + b[1] * .01, () => bloc(...b)]),
    ...s.f.map(([q, x, z]) => [x + z, () => { if (!q.v) throw new Error('sans forme : ' + q.n); const [cx, cy] = proj(x * B, 0, z * B), f = F.peindre(q.v, q.n, E * 2, q.tenue);
      for (let j = -5; j <= 5; j++) for (let i = -20; i <= 20; i++) if (i * i / 400 + j * j / 26 < 1) { const k = ((cy + j | 0) * W + (cx + i | 0)) * 4; if (d[k + 3]) for (let e = 0; e < 3; e++) d[k + e] *= .72; }
      for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const k = (j * f.w + i) * 4; if (f.d[k + 3]) fond(cx - f.ox + i, cy - f.oy + j, [f.d[k], f.d[k + 1], f.d[k + 2]], f.d[k + 3] / 255); } }]),
    ...(s.o || []).map(([spec, x, z, taille]) => [x + z, () => { const [cx, cy] = proj(x * B, 0, z * B), { n, d: q } = I.peindre(spec), t = n === 32 ? taille / 2 : taille, w = n * t | 0; for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const k = ((j / t | 0) * n + (i / t | 0)) * 4; if (q[k + 3]) px(cx - w / 2 + i, cy - w + 4 + j, [q[k], q[k + 1], q[k + 2]]); } }])];
  for (const [, f] of l.sort((a, b) => a[0] - b[0])) f();
  return d;
}
// PNG à palette quand il y a peu de couleurs : ici, couleurs arrondies pour alléger le fichier.
const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; };
const partie = (t, b) => { const x = Buffer.concat([Buffer.from(t), b]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(b.length); c.writeUInt32BE(crc(x)); return Buffer.concat([l, x, c]); };
function png(d) {
  let pas = 8, p; for (;;) { p = new Map([[-1, 0]]); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const k = (d[i] / pas | 0) << 16 | (d[i + 1] / pas | 0) << 8 | (d[i + 2] / pas | 0); if (!p.has(k)) p.set(k, p.size); } if (p.size <= 256) break; pas += 2; }
  const brut = Buffer.alloc((W + 1) * H), pal = Buffer.alloc(p.size * 3); for (const [k, i] of p) if (i) [k >> 16, k >> 8 & 255, k & 255].forEach((v, e) => { pal[i * 3 + e] = Math.min(255, v * pas + pas / 2); });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; brut[y * (W + 1) + 1 + x] = d[i + 3] ? p.get((d[i] / pas | 0) << 16 | (d[i + 1] / pas | 0) << 8 | (d[i + 2] / pas | 0)) : 0; }
  const h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), partie('IHDR', h), partie('PLTE', pal), partie('tRNS', Buffer.from([0])), partie('IDAT', zlib.deflateSync(brut, { level: 9 })), partie('IEND', Buffer.alloc(0))]);
}
fs.mkdirSync(DOSSIER, { recursive: true });
for (const [n, s] of Object.entries(SCENES)) fs.writeFileSync(path.join(DOSSIER, n + '.png'), png(dessiner(s)));
console.log(Object.keys(SCENES).length + ' décors');
