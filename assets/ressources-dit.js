// Réponse « comment farmer cette ressource », partagée par ressources.html et la barre de recherche de l'accueil. Calculs : assets/ressources-calc.js.
const Ressources = (() => {
  const C = RessourcesCalc, P = L(' :', ':'), DEPART = { vitesse: 1000, fortune: 200, ferme: 300, blocs: 10, part: 60, niveau: 11, nb: 10, carburant: 'ENCHANTED_LAVA_BUCKET' };
  const cols = new Map(Object.entries(window.PALIERS.col).flatMap(([cat, l]) => l.map(([id, n, p]) => [id, { id, n, cat, p }])));
  const D = () => ({ R: window.RESSOURCES, J: window.JEU, REC: window.RECOLTES });
  const rond = n => { const e = n < 100 ? 1 : 10 ** (Math.floor(Math.log10(n)) - 1); return nf.format(Math.round(n / e) * e); };
  const duree = h => h < 1 / 60 ? L('moins d’une minute', 'less than a minute') : h < 1 ? `${Math.ceil(h * 60)} min` : h < 100 ? `${nf1.format(h)} h` : L(`${nf.format(h / 24)} jours sans arrêt`, `${nf.format(h / 24)} days non-stop`);
  const jours = d => d < 1 ? duree(d * 24) : L(`${nf1.format(d)} jour${d >= 2 ? 's' : ''}`, `${nf1.format(d)} day${d >= 2 ? 's' : ''}`);
  // Réglages : ceux du joueur, sinon les stats lues dans son profil, sinon notre départ.
  function reglages() {
    const s = memoire.lire('profil', null)?.s?.s || {}, somme = k => Array.isArray(s[k]) ? Math.round(s[k].reduce((a, x) => a + (+x[1] || 0), 0)) : 0;
    const lu = { vitesse: somme('Mining Speed'), fortune: somme('Mining Fortune'), ferme: somme('Farming Fortune') };
    return { ...DEPART, ...Object.fromEntries(Object.entries(lu).filter(([, v]) => v > 0)), ...memoire.lire('ressources', {}) };
  }
  const pourCalcul = r => ({ vitesse: r.vitesse, fortune: r.fortune, ferme: r.ferme, blocs: r.blocs, part: r.part / 100, minion: { niveau: r.niveau, nb: r.nb, carburant: window.CARBURANTS.find(c => c.id === r.carburant) || null } });
  // Ce qu'il manque pour le palier suivant, d'après la quantité connue. Sans elle : 10 000.
  function manque(id) {
    const c = cols.get(id), q = memoire.lire('collections-objets', {})[id] || 0, k = c.p.findIndex(p => p[0] > q);
    return q && k >= 0 ? { n: Math.ceil(c.p[k][0] - q), palier: k + 1 } : { n: 10000, palier: null, fini: q > 0 && k < 0 };
  }
  const nomIle = i => window.FAIRY.iles.find(x => x.id === i)?.nom || i;
  let LX = null;
  const lieux = m => { LX ||= Lieux.preparer(window); return m.z.map(z => { const l = LX.l.find(x => x.ile === m.i && x.n === z); return l ? `<a href="${esc(Lieux.adresse(l.ile, l.p, z))}">${esc(z)}</a>` : esc(z); }); };
  const ou = m => esc(nomIle(m.i)) + (m.z.length ? `${P} ${lieux(m).slice(0, 3).join(', ')}` : ''), quand = t => new Date(t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const atelier = a => a.decembre ? L("Jerry's Workshop est ouvert tout le mois de décembre : profites-en.", "Jerry's Workshop is open all December: make the most of it.") : a.ouvert ? L(`Jerry's Workshop est ouvert jusqu'au ${quand(a.fin)}.`, `Jerry's Workshop is open until ${quand(a.fin)}.`) : L(`Jerry's Workshop est fermé. Il ouvre le ${quand(a.debut)}, pour environ 10 heures.`, `Jerry's Workshop is closed. It opens on ${quand(a.debut)}, for about 10 hours.`);
  const bilan = (id, r, n, t = Date.now()) => C.bilan(id, D(), pourCalcul(r), n, t, Prix.p?.[id]?.[0] || null);
  const minion = b => window.JEU.minions[b.minion.code].nom;

  // Les trois réponses : en jouant, sans jouer, acheter. Texte simple (sans HTML) pour « court ».
  function reponse(id, r, n) {
    const b = bilan(id, r, n), R = b.R, c = cols.get(id), nom = esc(c.n), l = [], k = b.creatures, une = x => L(`${esc(x[0])}${x[1] ? ` (niveau ${x[1]})` : ''}, ${x[2]} par kill`, `${esc(x[0])}${x[1] ? ` (level ${x[1]})` : ''}, ${x[2]} per kill`);
    // En jouant.
    if (b.main) {
      const m = b.main.m; l.push({ g: 'jeu', t: L('En jouant', 'By playing'), v: L(`jusqu'à ${rond(b.main.heure)} par heure`, `up to ${rond(b.main.heure)} per hour`),
        d: `<b>${esc(m.b)}</b>, ${ou(m)}.${m.saison ? ' ' + esc(atelier(b.atelier)) : ''}${m.n ? ' ' + esc(m.n) : ''}`, temps: duree(b.heures) });
    } else if (R?.f) l.push({ g: 'jeu', t: L('En jouant', 'By playing'), v: L('rythme inconnu', 'pace unknown'), d: esc(R.f) + (k.facile && k.facile[2] >= 8 ? ` ${L('Aussi', 'Also')}${P} ${une(k.facile)}.` : '') });
    else if (k.forte) l.push({ g: 'jeu', t: L('En jouant', 'By playing'), v: L(`jusqu'à ${k.forte[2]} par kill`, `up to ${k.forte[2]} per kill`), d: `${une(k.forte)}.${k.facile && k.facile !== k.forte ? ` ${L('Plus facile', 'Easier')}${P} ${une(k.facile)}.` : ''}`, temps: `${nf.format(Math.ceil(n / k.forte[2]))} kills` });
    else if (b.mains.length) { const m = (b.fermee || b.mains[0]).m; l.push({ g: 'jeu', t: L('En jouant', 'By playing'), v: b.fermee ? L('fermé en ce moment', 'closed right now') : L('rythme inconnu', 'pace unknown'), d: `<b>${esc(m.b)}</b>, ${ou(m)}.${m.saison ? ' ' + esc(atelier(b.atelier)) : ''}${m.n ? ' ' + esc(m.n) : ''}` }); }
    // Sans jouer.
    if (b.minion) l.push({ g: 'minion', t: L('Sans jouer', 'While away'), v: L(`${rond(b.jour)} par jour`, `${rond(b.jour)} per day`), d: L(`${r.nb} ${esc(minion(b))}${r.nb > 1 ? 's' : ''} de niveau ${b.minion.n}. Ce que tu ramasses dedans compte pour la collection.`, `${r.nb} ${esc(minion(b))}${r.nb > 1 ? 's' : ''} at tier ${b.minion.n}. What you collect from them counts towards the collection.`), temps: jours(b.jours) });
    // Acheter.
    if (b.achat) l.push({ g: 'achat', t: L('Si tu veux juste l’objet', 'If you only want the item'), v: `${nf.format(Math.ceil(b.achat))} coins`, d: L(`Achat immédiat de ${nf.format(n)} ${nom} au bazar, au premier prix. Acheter n'avance pas la collection.`, `Instant buy of ${nf.format(n)} ${nom} at the Bazaar, at the first price. Buying does not advance the collection.`), temps: L('tout de suite', 'right away') });
    // Pourquoi ce choix.
    const pq = [];
    if (b.main && b.minion) pq.push(b.vaut >= 1 ? L(`Une journée de ces minions vaut ${nf1.format(b.vaut)} h de récolte à la main : pose-les, même si tu joues.`, `One day of these minions is worth ${nf1.format(b.vaut)} h by hand: place them even if you play.`) : L(`À la main, ${duree(b.vaut)} suffisent pour égaler une journée de ces minions.`, `By hand, ${duree(b.vaut)} is enough to match a full day of these minions.`));
    if (b.fermee && b.minion) pq.push(L('Tant que l’atelier est fermé, les minions sont la façon la plus régulière.', 'While the workshop is closed, minions are the steadiest way.'));
    const autre = b.main && b.mains.find(x => x.heure && x !== b.main && x.m.b !== b.main.m.b);
    if (autre) pq.push(L(`Avec tes stats, ${esc(b.main.m.b)} passe devant ${esc(autre.m.b)} (${rond(autre.heure)} par heure).`, `With your stats, ${esc(b.main.m.b)} beats ${esc(autre.m.b)} (${rond(autre.heure)} per hour).`));
    if (b.seuil && k.forte[2] > 1) pq.push(L(`Pour faire mieux avec ${esc(k.forte[0])}, il faudrait ${rond(Math.ceil(b.seuil))} kills par heure.`, `To beat that with ${esc(k.forte[0])}, you would need ${rond(Math.ceil(b.seuil))} kills per hour.`));
    if (R?.seul) l.unshift({ g: 'jeu', t: L('La seule façon', 'The only way'), v: 'Inferno Minion', d: esc(R.seul) });
    const p = l[0], court = !p ? L('Nos sources ne disent pas encore comment la récolter vite.', 'Our sources do not say yet how to gather it quickly.') : l.filter(x => x.g !== 'achat').map(x => `${x.t}${P} ${x.v}${x.g === 'minion' ? L(` avec ${r.nb} ${minion(b)}s`, ` with ${r.nb} ${minion(b)}s`) : b.main ? ` (${b.main.m.b}, ${nomIle(b.main.m.i)})` : ''}.`).join(' ');
    return { b, l, pq, court, n, nom: c.n };
  }
  const html = (x) => `<div class="rs-l">${x.l.map(y => `<section class="rs-c"><h3>${y.t}</h3><b class="rs-v">${y.v}</b>${y.temps ? `<span class="rs-t">${y.g === 'achat' ? y.temps : `${nf.format(x.n)} ${L('en', 'in')} ${y.temps}`}</span>` : ''}<p>${y.d}</p></section>`).join('')}</div>${x.pq.length ? `<p class="rs-q"><b>${L('Pourquoi ?', 'Why?')}</b> ${x.pq.join(' ')}</p>` : ''}`;
  return { cols, reglages, manque, bilan, reponse, html, rond, duree, jours, nomIle, ou, DEPART };
})();
