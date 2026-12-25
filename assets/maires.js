// Outil « Maires » (flips.html#maire) : maire en poste, vote, calendrier, élections passées et objets dont le prix peut bouger.
const Maires = (() => {
  let E = window.ELECTIONS || {}, choix = null, pret = false;
  const long = t => new Date(t).toLocaleString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const ecart = t => { const s = (t - Date.now()) / 1000, a = Math.abs(s), j = Math.floor(a / 86400), h = Math.floor(a % 86400 / 3600), m = Math.floor(a % 3600 / 60), n = j ? `${j}${L(' j', 'd')} ${h}${L(' h', 'h')}` : h ? `${h}${L(' h', 'h')} ${m} min` : `${m} min`; return s < 0 ? L(`il y a ${n}`, `${n} ago`) : L(`dans ${n}`, `in ${n}`); };
  const voix = c => c.reduce((a, x) => a + x[1], 0), exacte = p => Math.abs(p) < 0.0005 ? 'stable' : `${p > 0 ? '+' : '−'}${pct(Math.abs(p))}`;
  // Le texte du jeu contient des symboles qui n'existent que dans sa police.
  const sansSymboles = d => d.replace(/[^\x20-\x7e]+/g, '');
  const avantage = ([n, d]) => `<li><b>${esc(n)}</b>${L(' :', ':')} ${esc(!EN && AVANTAGES[n] || sansSymboles(d))}</li>`;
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
    const actifs = [...e.perks.map(p => [e.maire, L('Maire', 'Mayor'), p[0]]), ...(e.ministre ? [[e.ministre[0], L('Ministre', 'Minister'), e.ministre[1][0]]] : [])].filter(x => EFFETS[x[2]]);
    if (!c.some(x => x[0] === choix)) choix = premier?.[0] || null;
    const elu = c.find(x => x[0] === choix), avecMinistre = elu && [...elu[2].map(p => [elu[0], L('Maire', 'Mayor'), p[0]]), ...(c.find(x => x !== elu)?.[2].filter(p => p[2] !== 0).map(p => [c.find(x => x !== elu)[0], L('Ministre possible', 'Possible minister'), p[0]]) || [])].filter(x => EFFETS[x[2]]);
    const fiches = [];
    for (const [qui, role, p] of avecMinistre || []) for (const id of EFFETS[p][2]) {
      if (fiches.some(f => f.id === id)) continue;
      const prix = Prix.p[id]?.[0] ?? window.HDV.p[id]?.[1], v = constat(id, qui), d = depuis(id, k.ouverture);
      fiches.push({ id, html: carte(id, null, [[L('Prix actuel', 'Current price'), prix ? plein(prix) : L('inconnu', 'unknown')],
        v ? [L('Constaté', 'Observed'), `${exacte(v.pct)}<small>${L(`${v.n} mandat${v.n > 1 ? 's' : ''} de ${esc(qui)}`, `${v.n} term${v.n > 1 ? 's' : ''} of ${esc(qui)}`)}</small>`, v.pct > 0 ? 'gain' : 'baisse'] : [L('Tendance', 'Trend'), EFFETS[p][0] > 0 ? L('Hausse probable', 'Likely rise') : L('Baisse probable', 'Likely drop'), EFFETS[p][0] > 0 ? 'gain' : 'baisse'],
        [L('Déjà bougé', 'Already moved'), d ? `${exacte(d.pct)}<small>${L('depuis le', 'since')} ${quand(d.t)}</small>` : L('pas assez de relevés', 'not enough records')], [L('Idée', 'Idea'), EFFETS[p][0] > 0 ? L("Acheter avant la fin du vote, revendre pendant le mandat", 'Buy before the vote ends, sell during the term') : L('Acheter vers la fin du mandat, revendre après', 'Buy near the end of the term, sell after')], null, [role, `${esc(qui)}<small>${esc(p)}</small>`]]) });
    }
    const passees = Object.entries(E).sort((a, b) => b[0] - a[0]);
    return `<div class="barre sommaire"><button type="button" data-vers="m-suivi">${L('Élection', 'Election')}</button><button type="button" data-vers="m-objets">${L('Objets concernés', 'Affected items')}</button><button type="button" data-vers="m-flips">${L('Flips de maire', 'Mayor flips')}</button><button type="button" data-vers="m-passe">${L('Élections passées', 'Past elections')}</button></div>
      <section id="m-suivi" tabindex="-1"><p class="releve${perime ? ' alerte' : ''}">${perime ? L(`Ce relevé du ${quand(e.t)} date d'avant le dernier changement de maire : les informations ci-dessous sont dépassées.`, `This record from ${quand(e.t)} is older than the last mayor change: the information below is out of date.`) : L(`Élection relevée le ${quand(e.t)}.`, `Election recorded ${quand(e.t)}.`)}</p>
      <div class="tuiles maires">${bloc(L('Maire en poste', 'Current mayor'), e.maire, [e.ministre && `${L('Ministre :', 'Minister:')} ${esc(e.ministre[0])}`, L(`Élection de l'année ${k.annee - 1}`, `Year ${k.annee - 1} election`)], 'poste')}
        ${bloc(L('Prochain maire', 'Next mayor'), !vote ? L('Vote fermé', 'Voting closed') : serre ? L('Indécis', 'Undecided') : premier[0], vote ? [total ? `${serre ? L('En tête : ', 'Leading: ') + esc(premier[0]) + ', ' : ''}${pct(part(premier))} ${L('des votes', 'of votes')}` : L('Votes pas encore publiés', 'Votes not published yet'), serre ? L("Moins de 10 points d'écart", 'Gap under 10 points') : L("En tête, rien n'est encore joué", 'Leading, nothing is settled yet'), second && total && `${L('Ministre probable :', 'Likely minister:')} ${esc(second[0])}`] : [`${L('Ouverture', 'Opens')} ${ecart(k.ouvert ? k.suivante : k.ouverture)}`])}
        ${bloc(L('Maire précédent', 'Previous mayor'), passe?.m || L('Inconnu', 'Unknown'), [`${L('A quitté son poste', 'Left office')} ${ecart(k.precedente)}`, L(`Élection de l'année ${k.annee - 2}`, `Year ${k.annee - 2} election`)])}</div>
      <h2>${L(`Calendrier de l'élection ${k.annee}`, `Year ${k.annee} election dates`)}</h2><p>${k.ouvert ? L('Le vote est ouvert, dans la salle des élections du Community Center.', 'Voting is open, in the election room of the Community Center.') : L("Le vote n'est pas encore ouvert.", 'Voting is not open yet.')}</p>
      <dl class="dates">${[[L('Dernier changement de maire', 'Last mayor change'), k.precedente], [k.ouvert ? L('Ouverture du vote en cours', 'Current vote opened') : L('Ouverture du prochain vote', 'Next vote opens'), k.ouverture], [L('Fermeture du vote, nouveau maire', 'Vote closes, new mayor'), k.fermeture], [L(`Ouverture du vote suivant, année ${k.annee + 1}`, `Next vote opens, year ${k.annee + 1}`), k.suivante]].map(([a, t]) => `<dt>${a}</dt><dd><b>${ecart(t)}</b> <span>${long(t)}</span></dd>`).join('')}</dl>
      <p class="releve">${L("Dates calculées avec le calendrier du jeu, à l'heure de ton appareil. Une maintenance du serveur peut les décaler.", "Dates worked out from the game calendar, in your device's time. Server maintenance can shift them.")}</p>
      ${vote ? `<h2>${L('Votes en cours', 'Current votes')}</h2><ul class="votes">${c.map(x => `<li><div><b>${esc(x[0])}</b><span>${total ? `${pct(part(x))}, ${nf.format(x[1])} votes` : L('votes inconnus', 'votes unknown')}</span></div><i style="width:${(part(x) * 100).toFixed(1)}%"></i><ul>${x[2].map(avantage).join('')}</ul></li>`).join('')}</ul>` : ''}
      <h2>${L(`Avantages de ${esc(e.maire)}`, `${esc(e.maire)}'s perks`)}</h2><ul>${e.perks.map(avantage).join('')}</ul>${e.ministre ? `<h3>${L(`Avantage de ${esc(e.ministre[0])}, ministre`, `Perk of ${esc(e.ministre[0])}, minister`)}</h3><ul>${e.ministre.slice(1).map(avantage).join('')}</ul>` : ''}</section>
      <section id="m-objets" tabindex="-1"><h2>${L('Objets concernés en ce moment', 'Items affected right now')}</h2><p>${L("Ces objets ont un lien avec un avantage en poste. Clique sur un nom pour voir l'évolution de son prix.", 'These items are tied to a perk in office. Click a name to see its price history.')}</p>
      ${actifs.length ? `<div class="effets">${actifs.map(([qui, role, p]) => `<article><h3>${esc(p)}</h3><small>${role}${L(' :', ':')} ${esc(qui)}</small><p>${esc(EFFETS[p][1])}</p><p>${EFFETS[p][2].map(lienObjet).join(', ')}</p></article>`).join('')}</div>` : L('<p>Aucun objet connu pour les avantages en poste.</p>', '<p>No known item for the perks in office.</p>')}</section>
      <section id="m-flips" tabindex="-1"><h2>${L('Flips de maire', 'Mayor flips')}</h2>${vote ? `<p>${L("Objets dont le prix peut bouger si ce candidat gagne. La tendance est notre lecture des avantages tant qu'aucun mandat complet n'a été suivi.", 'Items whose price could move if this candidate wins. The trend is our reading of the perks until a full term has been tracked.')}</p>
        <label class="choix-maire">${L('Si ce candidat est élu', 'If this candidate wins')}<select id="m-choix">${c.map(x => `<option${x[0] === choix ? ' selected' : ''}>${esc(x[0])}</option>`).join('')}</select></label>${fiches.length ? grille(fiches.map(f => f.html)) : L('<p>Aucun objet connu pour les avantages de ce candidat.</p>', "<p>No known item for this candidate's perks.</p>")}` : `<p>${L("Les candidats seront connus à l'ouverture du vote,", 'Candidates will be known when voting opens,')} ${ecart(k.ouvert ? k.suivante : k.ouverture)}.</p>`}
      <div class="questions">${MAIRE_QUESTIONS.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div></section>
      <section id="m-passe" tabindex="-1"><h2>${L('Élections passées', 'Past elections')}</h2><p>${L('Le site garde chaque résultat depuis le 25 décembre 2026 ; Hypixel ne donne que le dernier.', 'The site has kept every result since December 25, 2026; Hypixel only gives the latest one.')}</p><table class="stack"><thead><tr><th>${L('Année', 'Year')}</th><th>${L('Maire', 'Mayor')}</th><th>${L('Ministre', 'Minister')}</th><th>Votes</th></tr></thead><tbody>${passees.map(([a, x]) => { const n = voix(x.c); return `<tr><td>${esc(a)}</td><td><b>${esc(x.m)}</b></td><td>${esc(x.min || L('inconnu', 'unknown'))}</td><td>${n ? [...x.c].sort((p, q) => q[1] - p[1]).map(p => `${esc(p[0])} ${pct(p[1] / n)}`).join(', ') : L('inconnus', 'unknown')}</td></tr>`; }).join('')}</tbody></table></section>`;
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
