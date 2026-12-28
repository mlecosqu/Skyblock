// Page « Ressources ». Adresse : #identifiant de la collection. Textes et réponse : assets/ressources-dit.js.
// Clé carnet.ressources : réglages changés par le joueur.
(() => {
  const X = Ressources, CATS = L({ FARMING: 'Farming', MINING: 'Mining', COMBAT: 'Combat', FORAGING: 'Foraging', FISHING: 'Fishing', RIFT: 'Rift' }, { FARMING: 'Farming', MINING: 'Mining', COMBAT: 'Combat', FORAGING: 'Foraging', FISHING: 'Fishing', RIFT: 'Rift' }), CHAMPS = ['vitesse', 'fortune', 'ferme', 'blocs', 'part', 'nb'];
  const P = L(' :', ':'), B = window.BESTIAIRE, zone = new Map(B.f.map(f => [f[0], B.z[f[1]]]));
  const parCat = new Map(); for (const c of X.cols.values()) { if (!parCat.has(c.cat)) parCat.set(c.cat, []); parCat.get(c.cat).push(c); }
  $('res-id').innerHTML = [...parCat].map(([k, l]) => `<optgroup label="${CATS[k]}">${[...l].sort((a, b) => a.n.localeCompare(b.n)).map(c => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('')}</optgroup>`).join('');
  $('niveau').innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
  $('carburant').innerHTML = `<option value="">${L('Aucun', 'None')}</option>` + window.CARBURANTS.map(c => `<option value="${c.id}">${esc(c.nom)}, ${c.x > 1 ? 'x' + c.x : `+${c.v}${L(' %', '%')}`}</option>`).join('');
  const r0 = X.reglages(); for (const k of [...CHAMPS, 'niveau', 'carburant']) $(k).value = r0[k];

  // Lieu d'une créature : le Bestiary, sinon celui noté dans nos données. Pêche : dit, car il faut une canne.
  const PECHE = { 'fishing/fishing': L('à pêcher dans l’eau', 'fished in water'), 'fishing/lava': L('à pêcher dans la lave', 'fished in lava'), 'fishing/winter': L("à pêcher à Jerry's Workshop", "fished at Jerry's Workshop"), 'fishing/backwater_bayou': L('à pêcher au Backwater Bayou', 'fished in the Backwater Bayou') };
  const lieu = ([n, , , i, g]) => [i === '?' ? L('lieu inconnu de nos sources', 'place unknown to our sources') : i ? X.nomIle(i) : zone.has(n) ? PECHE[zone.get(n)[0]] || (zone.get(n)[0] === 'dynamic' ? L('ton île', 'your island') : zone.get(n)[1]) : '', g === 'b' && 'boss'].filter(Boolean).join(', ');
  function lire() {
    const r = {}; $('err').textContent = '';
    for (const k of CHAMPS) { const e = $(k), v = e.valueAsNumber, ok = v >= +e.min && v <= +e.max; e.setAttribute('aria-invalid', !ok); if (!ok) { $('reglages').open = true; $('err').textContent = L(`Entre un nombre de ${e.min} à ${nf.format(+e.max)}.`, `Enter a number from ${e.min} to ${nf.format(+e.max)}.`); return null; } r[k] = v; }
    return { ...r, niveau: +$('niveau').value, carburant: $('carburant').value };
  }
  const LIEUX = Lieux.preparer(window), images = Perso.choisir($('res-img'), $('res-id'), i => Icones.objet(i, 0, ''));
  function afficher() {
    const id = $('res-id').value, r = lire(), n = lireMontant($('quantite').value.trim() || 'x'), ok = n >= 1 && n <= 1e9; $('quantite').setAttribute('aria-invalid', !ok);
    if (!ok) $('err').textContent = L('Écris une quantité, par exemple 10000 ou 50k.', 'Write an amount, for example 10000 or 50k.'); if (!r || !ok) return;
    const x = X.reponse(id, r, Math.ceil(n)), { b } = x, R = b.R, d = X.manque(id);
    const vide = !x.l.some(y => y.g !== 'achat') ? `<p class="alerte">${L('Nos sources ne disent pas encore comment récolter cette ressource vite. Rien n’est inventé ici.', 'Our sources do not say yet how to gather this resource quickly. Nothing here is made up.')}</p>` : '';
    const tab = (t, l) => l.length ? `<details class="mod"><summary>${t}</summary><ul class="nv-l">${l.join('')}</ul></details>` : '', li = (a, s, v) => `<li><div><b>${a}</b><small>${s}</small></div><b>${v}</b></li>`;
    const lieuA = b.mains.find(y => LIEUX.nomDe.has(y.m.i))?.m, pt = lieuA && lieuA.z.map(z => LIEUX.l.find(k => k.ile === lieuA.i && k.n === z)).find(k => k?.p);
    const minion = b.minion && Figures.image(Icones.spec(b.minion.code + '_GENERATOR_1', window.APPARENCES).replace(/^tete:/, ''), b.minion.code);
    $('res').innerHTML = `${Perso.cadre(minion, minion && esc(window.JEU.minions[b.minion.code].nom), lieuA ? [lieuA.i, pt?.p || null, pt?.n || X.nomIle(lieuA.i)] : null)}<h2 class="rs-n"><i>${Icones.objet(id, 0, '')}</i>${esc(x.nom)}</h2>${d.palier && Math.ceil(n) === d.n ? `<p>${L(`${nf.format(d.n)}, c'est ce qu'il te manque pour le palier ${d.palier}.`, `${nf.format(d.n)} is what you need for tier ${d.palier}.`)}</p>` : d.fini ? `<p>${L('Ta collection est déjà au maximum.', 'Your collection is already maxed.')}</p>` : ''}${vide}${X.html(x)}`
      + (R?.t ? `<ul class="q-liste">${R.t.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
      + tab(L('Comparer les blocs', 'Compare the blocks'), b.mains.length > 1 ? b.mains.map(y => li(esc(y.m.b), X.ou(y.m) + (y.m.c ? '' : `, ${L('solidité', 'strength')} ${nf1.format(y.m.s)}`), y.heure ? L(`${X.rond(y.heure)} / h`, `${X.rond(y.heure)} / h`) : L('inconnu', 'unknown'))) : [])
      + tab(L('Les créatures qui en donnent', 'Mobs that drop it'), b.creatures.l.map(k => li(`<a href="${zone.has(k[0]) ? 'bestiaire.html' : 'index.html'}#${encodeURIComponent(k[0])}">${esc(k[0])}</a>`, [k[1] && L(`niveau ${k[1]}`, `level ${k[1]}`), esc(lieu(k))].filter(Boolean).join(', '), L(`${k[2]} par kill`, `${k[2]} per kill`))))
      + tab(L('Les minions qui en donnent', 'Minions that produce it'), b.minions.length ? b.minions.slice(0, 5).map(m => li(`<a href="minions.html#cout/${m.code}">${esc(window.JEU.minions[m.code].nom)}</a>`, L(`niveau ${m.n}, un seul minion, à vider tous les ${X.jours(m.plein)} avec un Super Compactor 3000`, `tier ${m.n}, one minion, empty it every ${X.jours(m.plein)} with a Super Compactor 3000`), L(`${X.rond(m.jour)} / jour`, `${X.rond(m.jour)} / day`))) : [])
      + `<p class="actions">${b.minion ? `<a class="bouton" href="minions.html#cout/${b.minion.code}">${L('Coût du minion', 'Minion cost')}</a>` : ''}${b.mains.some(y => !y.m.c) ? `<a class="bouton" href="metiers.html#mining/maxer">${L('Miner plus vite', 'Mine faster')}</a>` : b.mains.length ? `<a class="bouton" href="metiers.html#farming/maxer">${L('Plus de Farming Fortune', 'More Farming Fortune')}</a>` : R?.lien ? `<a class="bouton" href="${R.lien}">${L('Améliorer ton stuff', 'Improve your gear')}</a>` : ''}<a class="bouton" href="collections.html#objets/${encodeURIComponent(id)}">${L('Voir la collection', 'See the collection')}</a></p>`; Perso.cartes($('res')); images();
  }
  let cle = null;
  function ouvrir() {
    let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* adresse abîmée */ }
    const id = X.cols.has(h) ? h : X.cols.has(cle) ? cle : 'ICE'; if (id !== cle) { cle = id; $('res-id').value = id; $('quantite').value = X.manque(id).n; } afficher();
  }
  $('f-rs').onsubmit = e => e.preventDefault();
  $('f-rs').onchange = e => {
    if (e.target.id === 'res-id') { location.hash = encodeURIComponent(e.target.value); return; }
    const k = e.target.id; if ([...CHAMPS, 'niveau', 'carburant'].includes(k)) { const r = lire(); if (r) memoire.ecrire('ressources', { ...memoire.lire('ressources', {}), [k]: r[k] }); }
    afficher();
  };
  addEventListener('hashchange', ouvrir); ouvrir();
  Prix.suivre(afficher);
})();
