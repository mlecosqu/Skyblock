// Outil « Maires » (flips.html#maire) : maire en poste, vote, calendrier, élections passées et objets dont le prix peut bouger.
const Maires = (() => {
  let E = window.ELECTIONS || {}, choix = null, pret = false;
  const long = t => new Date(t).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const ecart = t => { const s = (t - Date.now()) / 1000, a = Math.abs(s), j = Math.floor(a / 86400), h = Math.floor(a % 86400 / 3600), m = Math.floor(a % 3600 / 60), n = j ? `${j} j ${h} h` : h ? `${h} h ${m} min` : `${m} min`; return s < 0 ? `il y a ${n}` : `dans ${n}`; };
  const voix = c => c.reduce((a, x) => a + x[1], 0), exacte = p => Math.abs(p) < 0.0005 ? 'stable' : `${p > 0 ? '+' : '−'}${pct(Math.abs(p))}`;
  const avantage = ([n, d]) => `<li><b>${esc(n)}</b> : ${esc(AVANTAGES[n] || d)}</li>`;
  const objets = [...new Set(Object.values(EFFETS).flatMap(e => e[2]))];

  // Les avantages d'un ancien relevé n'ont pas de troisième valeur : ils sont alors tous montrés.
  // Variation constatée lors des mandats complets où cet avantage était en poste (même maire).
  function constat(id, nom) {
    const l = Histo.milieux(id), v = Object.entries(E).filter(([, e]) => e.m === nom).map(([a]) => Calc.effetMandat(l, +a)).filter(x => x !== null);
    return v.length ? { pct: Calc.mediane(v), n: v.length } : null;
  }
  // Variation depuis une date, ou depuis le premier relevé s'il est plus récent.
  function depuis(id, t) {
    const l = Histo.milieux(id), p = l.find(x => x[0] >= t), d = l.at(-1);
    return p && d[0] - p[0] > 36e5 ? { t: p[0], pct: d[1] / p[1] - 1 } : null;
  }
  const lienObjet = id => `<a href="${lieu(id)}">${esc(joli(id))}</a>`;

  function rendu(e, { carte, grille }) {
    const k = Calc.calendrier(Date.now()), vote = e.vote && k.ouvert && e.vote.annee === k.annee ? e.vote : null, c = vote ? [...vote.candidats].sort((a, b) => b[1] - a[1]) : [];
    const total = voix(c), part = x => total ? x[1] / total : 0, premier = c[0], second = c[1], serre = !total || part(premier) - part(second) < 0.1;
    // Relevé d'avant le dernier changement de maire : on le dit au lieu d'afficher un maire périmé.
    const perime = e.t < k.precedente, passe = E[k.annee - 2];
    const bloc = (titre, nom, lignes, classe = '') => `<div class="${classe}"><span>${titre}</span><b>${esc(nom)}</b>${lignes.filter(Boolean).map(l => `<small>${l}</small>`).join('')}</div>`;
    const actifs = [...e.perks.map(p => [e.maire, 'Maire', p[0]]), ...(e.ministre ? [[e.ministre[0], 'Ministre', e.ministre[1][0]]] : [])].filter(x => EFFETS[x[2]]);
    if (!c.some(x => x[0] === choix)) choix = premier?.[0] || null;
    const elu = c.find(x => x[0] === choix), avecMinistre = elu && [...elu[2].map(p => [elu[0], 'Maire', p[0]]), ...(c.find(x => x !== elu)?.[2].filter(p => p[2] !== 0).map(p => [c.find(x => x !== elu)[0], 'Ministre possible', p[0]]) || [])].filter(x => EFFETS[x[2]]);
    const fiches = [];
    for (const [qui, role, p] of avecMinistre || []) for (const id of EFFETS[p][2]) {
      if (fiches.some(f => f.id === id)) continue;
      const prix = Prix.p[id]?.[0] ?? window.HDV.p[id]?.[1], v = constat(id, qui), d = depuis(id, k.ouverture);
      fiches.push({ id, html: carte(id, null, [['Prix actuel', prix ? plein(prix) : 'inconnu'],
        v ? ['Constaté', `${exacte(v.pct)}<small>${v.n} mandat${v.n > 1 ? 's' : ''} de ${esc(qui)}</small>`, v.pct > 0 ? 'gain' : 'baisse'] : ['Tendance', EFFETS[p][0] > 0 ? 'Hausse probable' : 'Baisse probable', EFFETS[p][0] > 0 ? 'gain' : 'baisse'],
        ['Déjà bougé', d ? `${exacte(d.pct)}<small>depuis le ${quand(d.t)}</small>` : 'pas assez de relevés'], ['Idée', EFFETS[p][0] > 0 ? "Acheter avant la fin du vote, revendre pendant le mandat" : 'Acheter vers la fin du mandat, revendre après'], null, [role, `${esc(qui)}<small>${esc(p)}</small>`]]) });
    }
    const passees = Object.entries(E).sort((a, b) => b[0] - a[0]);
    return `<div class="barre sommaire"><button type="button" data-vers="m-suivi">Élection</button><button type="button" data-vers="m-objets">Objets concernés</button><button type="button" data-vers="m-flips">Flips de maire</button><button type="button" data-vers="m-passe">Élections passées</button></div>
      <section id="m-suivi" tabindex="-1"><p class="releve${perime ? ' alerte' : ''}">${perime ? `Ce relevé du ${quand(e.t)} date d'avant le dernier changement de maire : les informations ci-dessous sont dépassées.` : `Élection relevée le ${quand(e.t)}.`}</p>
      <div class="tuiles maires">${bloc('Maire en poste', e.maire, [e.ministre && `Ministre : ${esc(e.ministre[0])}`, `Élection de l'année ${k.annee - 1}`], 'poste')}
        ${bloc('Prochain maire', !vote ? 'Vote fermé' : serre ? 'Indécis' : premier[0], vote ? [total ? `${serre ? 'En tête : ' + esc(premier[0]) + ', ' : ''}${pct(part(premier))} des votes` : 'Votes pas encore publiés', serre ? 'Moins de 10 points d\'écart' : 'En tête, rien n\'est encore joué', second && total && `Ministre probable : ${esc(second[0])}`] : [`Ouverture ${ecart(k.ouvert ? k.suivante : k.ouverture)}`])}
        ${bloc('Maire précédent', passe?.m || 'Inconnu', [`A quitté son poste ${ecart(k.precedente)}`, `Élection de l'année ${k.annee - 2}`])}</div>
      <h2>Calendrier de l'élection ${k.annee}</h2><p>${k.ouvert ? 'Le vote est ouvert, dans la salle des élections du Community Center.' : 'Le vote n\'est pas encore ouvert.'}</p>
      <dl class="dates">${[['Dernier changement de maire', k.precedente], [k.ouvert ? 'Ouverture du vote en cours' : 'Ouverture du prochain vote', k.ouverture], ['Fermeture du vote, nouveau maire', k.fermeture], [`Ouverture du vote suivant, année ${k.annee + 1}`, k.suivante]].map(([a, t]) => `<dt>${a}</dt><dd><b>${ecart(t)}</b> <span>${long(t)}</span></dd>`).join('')}</dl>
      <p class="releve">Dates calculées avec le calendrier du jeu, à l'heure de ton appareil. Une maintenance du serveur peut les décaler.</p>
      ${vote ? `<h2>Votes en cours</h2><ul class="votes">${c.map(x => `<li><div><b>${esc(x[0])}</b><span>${total ? `${pct(part(x))}, ${nf.format(x[1])} votes` : 'votes inconnus'}</span></div><i style="width:${(part(x) * 100).toFixed(1)}%"></i><ul>${x[2].map(avantage).join('')}</ul></li>`).join('')}</ul>` : ''}
      <h2>Avantages de ${esc(e.maire)}</h2><ul>${e.perks.map(avantage).join('')}</ul>${e.ministre ? `<h3>Avantage de ${esc(e.ministre[0])}, ministre</h3><ul>${e.ministre.slice(1).map(avantage).join('')}</ul>` : ''}</section>
      <section id="m-objets" tabindex="-1"><h2>Objets concernés en ce moment</h2><p>Ces objets ont un lien avec un avantage en poste. Clique sur un nom pour voir l'évolution de son prix.</p>
      ${actifs.length ? `<div class="effets">${actifs.map(([qui, role, p]) => `<article><h3>${esc(p)}</h3><small>${role} : ${esc(qui)}</small><p>${esc(EFFETS[p][1])}</p><p>${EFFETS[p][2].map(lienObjet).join(', ')}</p></article>`).join('')}</div>` : '<p>Aucun objet connu pour les avantages en poste.</p>'}</section>
      <section id="m-flips" tabindex="-1"><h2>Flips de maire</h2>${vote ? `<p>Objets dont le prix peut bouger si ce candidat gagne. La tendance est notre lecture des avantages tant qu'aucun mandat complet n'a été suivi.</p>
        <label class="choix-maire">Si ce candidat est élu<select id="m-choix">${c.map(x => `<option${x[0] === choix ? ' selected' : ''}>${esc(x[0])}</option>`).join('')}</select></label>${fiches.length ? grille(fiches.map(f => f.html)) : '<p>Aucun objet connu pour les avantages de ce candidat.</p>'}` : `<p>Les candidats seront connus à l'ouverture du vote, ${ecart(k.ouvert ? k.suivante : k.ouverture)}.</p>`}
      <div class="questions">${MAIRE_QUESTIONS.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div></section>
      <section id="m-passe" tabindex="-1"><h2>Élections passées</h2><p>Le site garde chaque résultat depuis le 25 décembre 2026 ; Hypixel ne donne que le dernier.</p><table class="stack"><thead><tr><th>Année</th><th>Maire</th><th>Ministre</th><th>Votes</th></tr></thead><tbody>${passees.map(([a, x]) => { const n = voix(x.c); return `<tr><td>${esc(a)}</td><td><b>${esc(x.m)}</b></td><td>${esc(x.min || 'inconnu')}</td><td>${n ? [...x.c].sort((p, q) => q[1] - p[1]).map(p => `${esc(p[0])} ${pct(p[1] / n)}`).join(', ') : 'inconnus'}</td></tr>`; }).join('')}</tbody></table></section>`;
  }
  // Charge les prix passés des objets suivis, puis les résultats d'élections en ligne.
  let suite = () => {};
  async function charger(f) {
    suite = f;
    if (pret) return;
    pret = true;
    const k = [...new Set(objets.map(i => Calc.tranche(i)))];
    await Promise.all(k.map(n => Histo.charger(n))); suite();
    const [el, ...neufs] = await Promise.all([enLigne('elections.js'), ...k.map(n => Histo.actualiser(n))]);
    if (el) E = { ...E, ...el };
    if (el || neufs.some(Boolean)) suite();
  }
  document.addEventListener('change', e => { if (e.target.id === 'm-choix') { choix = e.target.value; suite(); $('m-choix')?.focus(); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-vers]'); if (b) { const s = $(b.dataset.vers); s.scrollIntoView(); s.focus({ preventScroll: true }); } });
  return { rendu, charger };
})();
