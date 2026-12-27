// « Comment maxer une stat » : toutes les sources d'une stat, lues dans le texte du jeu (data/descriptions.js, data/sources.js). Pur et testé.
const StatCalc = (() => {
  const nombre = t => +t.replace(/,/g, '');
  const echap = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const TENUE = ['casque', 'plastron', 'jambieres', 'bottes'], EQUIPEMENT = ['collier', 'cape', 'ceinture', 'gants'];
  // Lecteurs d'une stat. tous : noms de toutes les stats, pour que « Speed » ne lise pas « Mining Speed ».
  function lecteurs(noms, tous) {
    const avant = [...new Set(tous.filter(t => !noms.includes(t)).flatMap(t => noms.filter(n => t.endsWith(' ' + n)).map(n => t.slice(0, -n.length - 1))))].concat('Arrow', 'Minion', 'Rift', 'Swing', 'Bonus', 'Mob');
    const n = `(?:${noms.map(echap).join('|')})`, sauf = `(?<!\\b(?:${avant.map(echap).join('|')}) )`, suite = '(?! ?(?:Cap|Limit|Wisdom|Resistance|Regen|Steal|Potion|Pet|Fortune|Chance|Damage|Speed)\\b)';
    return {
      ligne: new RegExp(`^${n}: \\+([\\d.,]*\\d)(%?)$`),
      plus: new RegExp(`\\+ ?([\\d.,]*\\d)(%?) (?:Walk |Movement |base |bonus )?${sauf}${n}\\b${suite}|\\bIncreases ${n} by \\+?([\\d.,]*\\d)(%?)`, 'g'),
      cap: new RegExp(`\\+([\\d.,]*\\d)%? (?:Walk |Max )?${sauf}${n} (?:Cap|Limit)\\b|${n} Cap by \\+([\\d.,]*\\d)`),
    };
  }
  const lireLigne = (l, r) => { for (const x of l) { const m = r.ligne.exec(x); if (m) return { v: nombre(m[1]), u: m[2] }; } return null; };
  const somme = (t, r) => /Halves|for every \+?[\d.,]+%? [A-Z]/.test(t) ? 0 : [...t.matchAll(r.plus)].reduce((a, m) => a + nombre(m[1] || m[3]), 0);

  // w : D (descriptions), S (sources), familles (accessoires), nom(id).
  function sources(noms, tous, { D, S, familles }) {
    const r = lecteurs(noms, tous), places = {}, cles = new Set(noms), res = { places, effets: [], plafond: [], pouvoirs: [], ensembles: [], u: '' };
    const textes = i => (D.d[i] || S.plus[i]?.slice(1))?.[0] || [];
    const uniques = (l, k) => { const m = new Map(); for (const x of l.sort((a, b) => b.v - a.v || (a.i < b.i ? -1 : 1))) if (!m.has(k(x))) m.set(k(x), x); return [...m.values()]; };
    const base = i => i.replace(/^STARRED_/, '').replace(/;\d$/, '').replace(/_(HELMET|CHESTPLATE|LEGGINGS|BOOTS)$/, '');
    const parSet = {}; for (const p of TENUE) for (const i of S.places[p].split(',')) { const m = /^(.+)_(HELMET|CHESTPLATE|LEGGINGS|BOOTS)$/.exec(i); if (m) (parSet[m[1]] ||= []).push(i); }
    for (const [place, l] of Object.entries(S.places)) {
      if (place === 'pouvoir') { for (const i of l.split(',')) { const t = textes(i).join(' '), k = /unlock the (.+?) power/.exec(t), v = Math.round(somme(t, r) * 100) / 100; if (k && v) res.pouvoirs.push({ i, n: k[1], v }); } continue; }
      const p = [];
      for (const i of l.split(',')) {
        const x = lireLigne(textes(i), r);
        if (x && x.v > 0) { p.push({ i, v: x.v }); res.u ||= x.u; }
        for (const t of textes(i)) {
          if (r.ligne.test(t)) continue;
          const c = r.cap.exec(t); if (c) res.plafond.push({ i, v: nombre(c[1] || c[2]), t, set: /^Full Set Bonus/.test(t) ? parSet[base(i)] : null });
          const s = somme(t, r); if (!s) continue;
          if (place === 'objet-familier') { if (!p.some(y => y.i === i)) p.push({ i, v: s, t }); } else res.effets.push({ i, v: s, t, place });
        }
      }
      // Une seule rareté par familier, une seule version entre l'objet normal et l'objet « frag ».
      const vus = new Map(), cle = i => place === 'familier' ? i.split(';')[0] : i.replace(/^STARRED_/, '');
      for (const x of p.sort((a, b) => b.v - a.v)) if (!vus.has(cle(x.i))) vus.set(cle(x.i), x);
      if (vus.size) places[place] = [...vus.values()];
    }
    // Armures complètes : quatre pièces du même nom, plus le bonus de set chiffré.
    for (const [k, l] of Object.entries(parSet)) {
      if (l.length !== 4) continue;
      const v = l.reduce((a, i) => a + (lireLigne(textes(i), r)?.v || 0), 0), t = textes(l[0]).find(x => /^Full Set Bonus/.test(x)), b = t ? somme(t, r) : 0;
      if (v + b > 0) res.ensembles.push({ k, l, v, b, t: b ? t : '' });
    }
    res.ensembles = uniques(res.ensembles.map(x => ({ ...x, i: x.k, v: x.v + x.b, pieces: x.v })), x => base(x.k));
    res.effets = uniques(res.effets.filter(x => !/^Full Set Bonus/.test(x.t)), x => base(x.i)); res.plafond = uniques(res.plafond, x => base(x.i)); res.pouvoirs = uniques(res.pouvoirs, x => x.n);
    // Accessoires : la meilleure version de chaque famille compte, une seule fois.
    const fam = new Map(familles.flatMap((f, k) => f.map(i => [i, k])));
    if (places.accessoire) places.accessoire = uniques(places.accessoire, x => fam.has(x.i) ? 'f' + fam.get(x.i) : x.i);
    const parNom = s => Object.entries(s).reduce((a, [k, v]) => a + (cles.has(k) ? v : 0), 0);
    res.reforges = S.reforges.map(([n, type, s, pierre]) => ({ n, type, pierre, v: parNom(s) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    res.gemmes = Object.entries(S.gemmes).filter(([, g]) => cles.has(g[0])).map(([k, g]) => ({ i: `PERFECT_${k}_GEM`, v: g[1], fine: g[2] }));
    res.enchants = Object.entries(D.e).map(([i, e]) => ({ i, n: e[0], max: e[1], v: e[2].reduce((a, t) => a + somme(t, r), 0), t: e[2].find(t => somme(t, r)), sur: e[5] })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const texte = l => l.map(([i, n, t]) => ({ i, n, t, v: somme(t, r) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    res.eclats = texte(S.eclats); res.potions = texte(S.potions);
    for (const [i, n, t] of S.eclats) { const c = r.cap.exec(t); if (c) res.plafond.push({ i, n, v: nombre(c[1] || c[2]), t, eclat: true }); }
    // Reste : ce qui se mange ou se pose (gâteau, bol...), donc sans emplacement.
    const places2 = new Set(Object.values(S.places).join(',').split(','));
    res.conso = uniques(Object.entries(D.d).filter(([i]) => !places2.has(i)).flatMap(([i, d]) => d[0].filter(t => /\b(consume|eating|eat)\b/i.test(t) && somme(t, r)).map(t => ({ i, t, v: somme(t, r) }))), x => x.i);
    return res;
  }
  // Total de ce qui s'additionne toujours : la valeur de départ, la meilleure tenue (pièces seules), l'équipement, les accessoires, un familier.
  function total(s, depart = 0) {
    const tete = p => s.places[p]?.[0]?.v || 0, tenue = TENUE.reduce((a, p) => a + tete(p), 0), equipement = EQUIPEMENT.reduce((a, p) => a + tete(p), 0), accessoires = (s.places.accessoire || []).reduce((a, x) => a + x.v, 0), familier = tete('familier');
    const l = { depart, tenue, equipement, accessoires, familier };
    return { ...l, v: Math.round(Object.values(l).reduce((a, b) => a + b, 0) * 100) / 100 };
  }
  const vide = s => !Object.keys(s.places).length && !['effets', 'ensembles', 'reforges', 'gemmes', 'enchants', 'eclats', 'potions', 'conso', 'pouvoirs'].some(k => s[k].length);
  // Reforges qui vont sur un objet, d'après son emplacement ou son genre (cat : FLIPS.cats). null si on ne sait pas le dire.
  function reforgesDe(S, i, cat) {
    const lieu = Object.keys(S.places).find(k => k !== 'main' && !/familier|pouvoir/.test(k) && `,${S.places[k]},`.includes(`,${i},`));
    const T = lieu === 'accessoire' ? null : TENUE.includes(lieu) ? ['ARMOR', { casque: 'HELMET', plastron: 'CHESTPLATE' }[lieu]] : lieu ? ['EQUIPMENT', { cape: 'CLOAK', ceinture: 'BELT' }[lieu]]
      : /PICKAXE|DRILL|GAUNTLET/.test(i) ? ['PICKAXE'] : /_HOE|DICER|CHOPPER_CACTUS/.test(i) ? ['FARMING_TOOL'] : /FISHING_NET/.test(i) ? ['FISHING_NET'] : cat === 'arc' ? ['BOW'] : cat === 'epee' && !/AXE/.test(i) ? ['SWORD', 'SWORD/ROD'] : /_ROD$/.test(i) ? ['ROD', 'SWORD/ROD'] : null;
    const l = T ? S.reforges.filter(x => T.includes(x[1])) : []; return l.length ? l : null;
  }
  return { reforgesDe, lecteurs, sources, total, vide, TENUE, EQUIPEMENT };
})();
if (typeof module !== 'undefined') module.exports = StatCalc;
