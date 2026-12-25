// Nom, rareté et icône de chaque objet, partagés par les pages. Les dessins sont dans assets/icones.js.
const COULEURS = { b: '#22303f', w: '#ffffff', g: '#8b98a8', o: '#f2a03d', j: '#ffd84d', r: '#d9483b', v: '#4fae4a', c: '#3fa7d6', m: '#8a5a34', f: '#e0218a', p: '#8d4fe0', X: 'currentColor' };
const pixels = s => `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${s.split('|').map((l, y) => [...l].map((c, x) => COULEURS[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${COULEURS[c]}"/>` : '').join('')).join('')}</svg>`;
const nom = i => window.JEU.noms[i] || window.FLIPS.noms[i] || window.COLLECTIONS?.noms[i] || window.HDV?.p[i]?.[4] || i.replace(/_/g, ' ').toLowerCase();
const joli = i => nom(i).replace(/^[^\x20-\x7e]+ +/, '').replace(/^Shard (.+)$/, L('Éclat de $1', '$1 Shard')).trim();
const duree = s => s >= 172800 ? nf1.format(s / 86400) + L(' j', ' d') : s >= 3600 ? nf1.format(s / 3600) + ' h' : s >= 60 ? nf.format(s / 60) + ' min' : nf.format(s) + ' s';
const pct = x => nf1.format(x * 100) + L(' %', '%'), quand = t => new Date(t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Rareté (couleur du nom) et icône de chaque objet.
const eclater = d => Object.fromEntries(Object.entries(d).flatMap(([k, l]) => l.split(',').map(i => [i, k])));
const RANGS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE'], NOMS_RANGS = { COMMON: 'Common', UNCOMMON: 'Uncommon', RARE: 'Rare', EPIC: 'Epic', LEGENDARY: 'Legendary', MYTHIC: 'Mythic', DIVINE: 'Divine' };
const rangs = { ...eclater(window.COLLECTIONS?.rangs || {}), ...eclater(window.FLIPS.rangs) }, cats = eclater(window.FLIPS.cats);
for (const e of window.FLIPS.eclats) { rangs[e.b] = RANGS['CUREL'.indexOf(e.id[0])]; cats[e.b] = 'gemme'; }
const rang = i => /;\d$/.test(i) && !/_RUNE;/.test(i) ? RANGS[+i.at(-1)] || 'COMMON' : rangs[i] || 'COMMON';
// Montant en toutes lettres sur les cartes : 2 000 000 coins.
const plein = x => `${Math.abs(x) < 100 ? nf1.format(x) : nf.format(x)} coins`;
// Noms donnés par Calc.comparer : clés en français dans les calculs, traduites à l'affichage.
const FACONS = { 'Achat immédiat au bazar': 'Instant buy at the Bazaar', "Ordre d'achat au bazar": 'Buy order at the Bazaar', 'Vendeur PNJ': 'NPC shop', 'Hôtel des ventes': 'Auction House', Fabrication: 'Crafting' };
const nomFacon = n => EN && FACONS[n] || n;
const lieu = i => 'objet.html#' + encodeURIComponent(i);
const dessin = i => `<span class="dessin r-${rang(i)}">${Icones.objet(i, rang(i), cats[i])}</span>`;
// Recette dans sa grille de 3 x 3 (ou simple liste), partagée par Flips et Collections.
const case1 = (i, n) => `<a class="case" href="${lieu(i)}" title="${esc(joli(i))}" aria-label="${nf.format(n)} ${esc(joli(i))}">${dessin(i)}<b>${n > 1 ? nf.format(n) : ''}</b></a>`;

function grilleRecette(r, id, prix) {
  const ids = Object.keys(r.i), par = c => r.i[ids[c.charCodeAt(0) - 97]] / [...r.g].filter(x => x === c).length;
  const cases = r.g ? `<div class="grille3">${[...r.g].map((c, k) => c === '.' ? '<span class="case"></span>' : case1(ids[c.charCodeAt(0) - 97], r.n ? r.n[k] : par(c))).join('')}</div>` : `<div class="ingredients">${ids.map(i => i === 'SKYBLOCK_COIN' ? '' : case1(i, r.i[i])).join('')}</div>`;
  return `<div class="recette">${cases}<span class="fleche" aria-hidden="true"></span>${case1(id, r.q)}<b class="badge">${prix}</b></div>`;
}
