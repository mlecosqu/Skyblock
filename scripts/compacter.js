// Réécrit des fichiers de data/ en plus court, sans rien perdre : node scripts/compacter.js flips jeu collections relief
// Lancé par les générateurs eux-mêmes. Chaque fichier contient de quoi se déplier au chargement : les pages lisent les mêmes données qu'avant.
// - noms, liens du wiki, raretés, catégories : une seule liste d'identifiants. Un nom déduit de son identifiant (HOT_POTATO_BOOK, « Hot Potato Book ») n'est pas écrit.
// - relief : chaque hauteur est écrite comme un écart avec ses voisines.
const fs = require('fs'), path = require('path'), assert = require('assert'), DATA = path.join(__dirname, '..', 'data');
const VAR = { flips: 'FLIPS', jeu: 'JEU', collections: 'COLLECTIONS', relief: 'RELIEF' };
const lire = s => { const w = {}; new Function('window', s)(w); return w; };

// Écrites telles quelles dans les fichiers.
function deplier(X) {
  const Z = X.z, deduit = i => i[0] + i.slice(1).toLowerCase().replace(/_(of|the|and)(?![^_])|_(.?)/g, (t, m, c) => ' ' + (m || c.toUpperCase()));
  delete X.z; X.noms = {}; if (Z.w) X.wiki = {};
  const g = {}; for (const c in Z.g) { X[c] = {}; g[c] = Z.g[c][0].map(() => []); }
  Z.l.split('|').forEach((e, k) => {
    const p = e.split('='), i = p[0], n = p[1] === '' ? null : p[1] || deduit(i);
    if (n !== null) X.noms[i] = n;
    if (Z.w && Z.w[i] !== 0) X.wiki[i] = Z.w[i] || (n || deduit(i)).replace(/ /g, '_');
    for (const c in g) { const v = Z.g[c][1].charCodeAt(k) - 65; if (v >= 0) g[c][v].push(i); }
  });
  for (const c in g) Z.g[c][0].forEach((n, v) => { X[c][n] = g[c][v].join(); });
}
function deplierRelief(X) {
  for (const k in X) {
    const r = X[k], t = r.d, nom = r.noms ? 'sols' : 'y'; if (t === undefined) continue; delete r.d;
    // Déplié au premier usage seulement : une page n'affiche qu'une île à la fois.
    Object.defineProperty(r, nom, { enumerable: true, configurable: true, get() {
      const o = []; for (let i = 0; i < t.length; i++) { let v = t.charCodeAt(i) - 35; if (v === 91) v = (t.charCodeAt(++i) - 35) * 16 + t.charCodeAt(++i) - 35; else if (v > 56) v--; o.push(v & 1 ? -(v + 1) / 2 : v / 2); }
      let s = '';
      if (r.noms) { const n = o.length / 4, p = [0, 0, 0]; for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) s += String.fromCharCode(p[c] = p[c] + o[c * n + i] & 255); s += String.fromCharCode(o[3 * n + i] & 255); }  }
      else { const h = []; for (let i = 0; i < o.length; i++) { const g = i % r.w, u = i >= r.w; h[i] = o[i] + (g && u ? h[i - 1] + h[i - r.w] - h[i - r.w - 1] : g ? h[i - 1] : u ? h[i - r.w] : 0) & 255; s += String.fromCharCode(h[i]); }  }
      s = btoa(s); Object.defineProperty(r, nom, { value: s, enumerable: true, configurable: true, writable: true }); return s;
    } });
  }
}

const deduit = i => { const x = { z: { l: i, g: {} } }; deplier(x); return x.noms[i]; };
function plier(X) {
  const { noms, wiki, rangs, cats, ...reste } = X, groupes = Object.entries({ rangs, cats }).filter(x => x[1]), de = {};
  for (const [c, d] of groupes) { de[c] = {}; Object.values(d).forEach((l, v) => l.split(',').forEach(i => { de[c][i] = v; })); }
  const ids = [...new Set([...Object.keys(noms), ...Object.keys(wiki || {}), ...Object.values(de).flatMap(d => Object.keys(d))])].sort();
  for (const t of [...ids, ...Object.values(noms)]) assert(!/[|=]/.test(t) && t, `caractère réservé : ${t}`);
  const z = { l: ids.map(i => !(i in noms) ? i + '=' : noms[i] === deduit(i) ? i : `${i}=${noms[i]}`).join('|'), g: {} };
  if (wiki) { z.w = {}; for (const i of ids) if (!(i in wiki)) z.w[i] = 0; else if (wiki[i] !== (noms[i] || deduit(i)).replace(/ /g, '_')) z.w[i] = wiki[i]; }
  for (const [c, d] of groupes) z.g[c] = [Object.keys(d), ids.map(i => i in de[c] ? String.fromCharCode(65 + de[c][i]) : '.').join('')];
  return { ...reste, z };
}
function plierRelief(X) {
  const e = (a, b) => (a - b << 24) >> 24, car = v => { const q = v < 0 ? -2 * v - 1 : 2 * v; return q < 90 ? String.fromCharCode(q + (q > 56 ? 36 : 35)) : '~' + String.fromCharCode(35 + (q >> 4), 35 + (q & 15)); };
  return Object.fromEntries(Object.entries(X).map(([k, { y, sols, ...r }]) => {
    const b = Buffer.from(y || sols, 'base64'), o = [];
    if (sols) for (let c = 0; c < 4; c++) for (let i = c; i < b.length; i += 4) o.push(e(b[i], c < 3 && i > 3 ? b[i - 4] : 0));
    else for (let i = 0; i < b.length; i++) { const g = i % r.w, u = i >= r.w; o.push(e(b[i], g && u ? b[i - 1] + b[i - r.w] - b[i - r.w - 1] : g ? b[i - 1] : u ? b[i - r.w] : 0)); }
    return [k, { ...r, d: o.map(car).join('') }];
  }));
}
// Même contenu, sans tenir compte de l'ordre des identifiants dans une liste de raretés.
const trie = Y => { const X = JSON.parse(JSON.stringify(Y)); for (const c of ['rangs', 'cats']) if (X[c]) for (const k in X[c]) X[c][k] = X[c][k].split(',').sort().join(); return X; };

function compacter(f) {
  const u = path.join(DATA, f + '.js'), avant = fs.readFileSync(u, 'utf8'), v = VAR[f], X = lire(avant)[v], relief = f === 'relief', d = relief ? deplierRelief : deplier;
  // JSON.parse : lu environ deux fois plus vite par les navigateurs qu'un objet écrit en JavaScript.
  const apres = `${avant.split('\n')[0]}\nwindow.${v}=JSON.parse('${JSON.stringify(relief ? plierRelief(X) : plier(X)).replace(/[\\']/g, '\\$&')}');\n(${d})(window.${v});\n`;
  assert.deepStrictEqual(trie(lire(apres)[v]), trie(lire(avant)[v]), `${f} : contenu changé`);
  fs.writeFileSync(u, apres); return [avant.length, apres.length];
}
if (require.main === module) for (const f of process.argv.slice(2)) console.log(f, compacter(f).join(' -> '));
module.exports = { plier, deplier, plierRelief, deplierRelief };
