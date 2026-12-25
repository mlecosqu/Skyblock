// Façons d'obtenir un objet et leur prix, communes à Collections et à la carte.
const Moyens = (() => {
  const C = window.COLLECTIONS, F = window.FLIPS, recettes = { ...window.JEU, recettes: F.recettes }, fini = Number.isFinite;
  let prix = new Map();
  const capital = s => s.toLowerCase().split('_').map(m => /^(of|the|and)$/.test(m) ? m : m[0]?.toUpperCase() + m.slice(1)).join(' ').replace(/^./, c => c.toUpperCase());
  const NOM_MOYEN = { bazar: 'Bazar', hdv: 'Hôtel des ventes', craft: 'Craft', pnj: 'Boutique', butin: 'Butin', quete: 'Quête' };
  // Toutes les façons connues d'obtenir un objet : { t: type, n: nom, c: coût ou null, d: précision }.
  const options = () => ({ H: window.HDV.p, achat: 'direct' });
  const monnaie = i => i === 'SKYBLOCK_COIN' ? 'coins' : i.startsWith('SKYBLOCK_') ? capital(i.slice(9)) : joli(i);
  const ou = qui => { const p = window.PNJ?.[qui] || window.PNJ?.[`${qui} (Rift)`]; return p ? `. ${p[3]}, X ${p[0]}, Y ${p[1]}, Z ${p[2]}` : ''; };
  const ecrit = ([t, n, d, u]) => ({ t, n, d: d + (/^Chez /.test(n) ? ou(n.slice(5)) : ''), u, c: null });
  const TYPES = { 'Achat immédiat au bazar': 'bazar', "Ordre d'achat au bazar": 'ordre', 'Vendeur PNJ': 'pnj', 'Hôtel des ventes': 'hdv', Fabrication: 'craft' };
  const vider = () => { prix = new Map(); };
  function moyens(id, vus = []) {
    if (prix.has(id)) return prix.get(id);
    const v = window.VOYAGES?.find(x => x.id === id);
    if (v?.seul) return v.s.map(ecrit);
    const l = Calc.comparer(Prix.p, recettes, id, 1, options()).map(([n, c]) => ({ t: TYPES[n], n, c })).filter(x => x.t !== 'ordre');
    if ((F.recettes[id] || []).some(r => r.f)) { const f = Calc.comparer(Prix.p, recettes, id, 1, { ...options(), forge: true }).find(x => x[0] === 'Fabrication'); if (f) l.push({ t: 'craft', n: 'Forge', c: f[1], forge: true }); }
    if ((F.recettes[id] || []).length && !l.some(x => x.t === 'craft')) l.push({ t: 'craft', n: F.recettes[id].every(r => r.f) ? 'Forge' : 'Fabrication', c: null, d: "Un ingrédient n'a pas de prix connu.", forge: F.recettes[id].every(r => r.f) });
    const payer = c => { let s = 0; for (const [i, q] of Object.entries(c)) { const u = i === 'SKYBLOCK_COIN' ? 1 : i.startsWith('SKYBLOCK_') || vus.includes(i) || vus.length > 4 ? null : meilleur(i, [...vus, id])?.c; if (!fini(u)) return null; s += u * q; } return s; };
    const contre = c => Object.entries(c).map(([i, q]) => `${nf.format(q)} ${monnaie(i)}`).join(', ');
    for (const [i, q, c, qui] of F.boutiques) if (i === id) { const s = payer(c); l.push({ t: 'pnj', n: `Chez ${qui}`, c: s === null ? null : s / q, d: `Contre ${contre(c)}${q > 1 ? ` les ${q}` : ''}${ou(qui)}` }); }
    if (l.some(x => x.t === 'pnj' && x.n !== 'Vendeur PNJ')) for (let k = l.length; k--;) if (l[k].n === 'Vendeur PNJ') l.splice(k, 1);
    // Conditions d'accès inconnues : montré, jamais compté comme prix.
    if (C.echanges[id]) l.push({ t: 'pnj', n: 'Menu Trades du jeu', c: null, d: `Contre ${contre(C.echanges[id])}. Il peut falloir débloquer l'échange avant.` });
    for (const x of v?.s || []) if (x[0] !== 'butin' || !C.butins[id]) l.push(ecrit(x));
    if (C.butins[id]) l.push({ t: 'butin', n: 'Butin', c: null, b: C.butins[id] });
    const q = (window.QUETES?.journal || []).filter(x => x.gain && joli(id).length > 5 && x.gain.includes(joli(id)));
    for (const x of q) l.push({ t: 'quete', n: `Quête : ${x.nom}`, c: null, q: x.id });
    l.sort((a, b) => (a.c ?? Infinity) - (b.c ?? Infinity));
    if (!vus.length) prix.set(id, l);
    return l;
  }
  const meilleur = (id, vus) => moyens(id, vus).find(x => fini(x.c)) || null;
  return { moyens, meilleur, vider, options, recettes, capital, NOM_MOYEN };
})();
