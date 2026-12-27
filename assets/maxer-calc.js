// Calculs purs de « Tout maxer », testés. Lignes : voir l'en-tête de data/maxer.js.
const MaxerCalc = (() => {
  // Éclats à dépenser pour chaque niveau d'un attribut, selon sa rareté (NEU, attribute_shards).
  const ECLATS = { COMMON: [1, 3, 5, 6, 7, 8, 10, 14, 18, 24], UNCOMMON: [1, 2, 3, 4, 5, 6, 7, 8, 12, 16], RARE: [1, 2, 3, 3, 4, 4, 5, 6, 8, 12], EPIC: [1, 1, 2, 2, 3, 3, 4, 4, 5, 7], LEGENDARY: [1, 1, 1, 2, 2, 2, 3, 3, 4, 5] };
  const opt = l => l[7] || {};
  const visible = (l, cible) => { const o = opt(l); return (!o.c || o.c.includes(cible)) && (!o.sc || !!o.sc[cible]); };
  // Valeur d'une ligne à un niveau donné pour une clé (« sw », ou « swp » pour un pourcentage).
  const valeur = (l, niv, cle, cible) => { if (!niv || !visible(l, cible)) return 0; const o = opt(l), s = o.sc ? o.sc[cible] : l[3]; return (s[cle] || 0) * niv + (o.b?.[cle] || 0); };
  // Total d'une stat. etat(ligne) = niveau ; garder(options) = lignes à compter ; base = valeur de départ.
  function total(lignes, etat, stat, cible, garder = () => true, base = 0) {
    const niv = new Map(lignes.map(l => [l[0], etat(l)]));
    const somme = cle => {
      const seuls = new Map(), melange = new Map(); let t = 0;
      for (const l of lignes) {
        const o = opt(l); if (!garder(o) || (o.si && !niv.get(o.si))) continue;
        const v = valeur(l, niv.get(l[0]), cle, cible); if (!v) continue;
        if (o.x && o.q) { const g = melange.get(o.x) || []; g.push([v / niv.get(l[0]), niv.get(l[0])]); melange.set(o.x, g); } else if (o.x) { const m = seuls.get(o.x); if (m === undefined || v > m) seuls.set(o.x, v); } else t += v;
      }
      // Sets sans bonus : les meilleures pièces d'abord, jusqu'à une tenue entière.
      for (const [k, g] of melange) { let place = 1, s = 0; for (const [v, n] of g.sort((a, b) => b[0] - a[0])) { const p = Math.min(place, n); s += v * p; place -= p; } seuls.set(k, Math.max(seuls.get(k) ?? 0, s)); }
      for (const v of seuls.values()) t += v;
      return t;
    };
    return (somme(stat) + base) * (1 + somme(stat + 'p') / 100);
  }
  // Ce qu'il reste à acheter pour finir la ligne : { objet: quantité }, ou null si rien ne s'achète.
  function achats(l, niv, cible) {
    const o = opt(l), a = o.a ? o.a[cible] : l[5], reste = l[4] - niv; if (!a || reste <= 0) return null;
    if (a[0] === '~') { const [r, id] = a.slice(1).split(':'); return { [id]: ECLATS[r].slice(niv).reduce((s, n) => s + n, 0) }; }
    if (!o.u && !o.q && niv > 0) return null; // livre ou familier déjà acheté : la suite se gagne en jouant
    const r = {}; for (const x of a.split('+')) { const [id, q] = x.split('*'); r[id] = (r[id] || 0) + (Number(q) || 1) * (o.u ? reste : 1); }
    return r;
  }
  // Prix de ces achats, null dès qu'un prix manque.
  const cout = (a, prix) => { if (!a) return null; let s = 0; for (const [id, q] of Object.entries(a)) { const p = id === 'SKYBLOCK_COIN' ? 1 : prix(id); if (!Number.isFinite(p)) return null; s += p * q; } return s; };
  // Une pièce déjà possédée d'un set qui se mélange (option q) ne se rachète pas.
  function prixRestant(lignes, possede, prix) { const p = new Set(lignes.filter(l => opt(l).q).flatMap(l => l[5].split('+'))); return id => p.has(id) && possede.has(id) ? 0 : prix(id); }
  // Achats encore utiles, du moins cher par point gagné au plus cher.
  function suivants(lignes, etat, stat, cible, prix, garder, base) {
    const avant = total(lignes, etat, stat, cible, garder, base), l = [];
    for (const x of lignes) {
      if (!visible(x, cible) || !garder(opt(x)) || etat(x) >= x[4]) continue;
      const c = cout(achats(x, etat(x), cible), prix); if (c === null || (c === 0 && opt(x).q)) continue;
      const g = total(lignes, y => y === x ? x[4] : etat(y), stat, cible, garder, base) - avant;
      if (g > 1e-9) l.push({ l: x, g, c });
    }
    return l.sort((a, b) => a.c / a.g - b.c / b.g);
  }
  return { ECLATS, visible, valeur, total, achats, cout, prixRestant, suivants };
})();
if (typeof module !== 'undefined') module.exports = MaxerCalc;
