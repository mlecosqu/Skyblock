{
  const J = window.JEU, F = window.FLIPS, PAS = 30, recettes = { ...J, recettes: F.recettes }, API = 'https://api.hypixel.net/v2/';
  const fini = Number.isFinite;
  let H = window.HDV, direct = false, actif = null, vus = PAS, fusions = null, election = H.e, suivi = 0;
  const releves = memoire.lire('flips.releves', []);
  const val = i => $(i).value, nombre = (i, min, max) => Math.min(max, Math.max(min, +val(i) || 0));
  const marche = () => ({ P: Prix.p, H: H.p, pnj: J.pnj });
  const champs = [...document.querySelectorAll('#form input, #form select')].map(e => e.id);

  const CALCUL = {
    kat: o => Calc.flipsKat(marche(), F.kat, o), craft: o => Calc.flipsCraft(Prix.p, recettes, o), forge: o => Calc.flipsForge(Prix.p, recettes, o),
    recents: o => Calc.flipsRecents(H.v, H.p, o), bazar: o => Calc.flipsBazar(Prix.p, o), avance: o => Calc.flipsAvance(Prix.p, o),
    pnj: o => Calc.flipsPnj(marche(), F.boutiques, o), inverse: o => Calc.flipsPnjInverse(marche(), F.pnj, o), livres: o => Calc.flipsLivres(Prix.p, F.livres, o),
    fusion: o => Calc.flipsFusion(Prix.p, fusions ||= Calc.preparerFusions(F.eclats, F.fusions), o), amelioration: o => Calc.flipsAmelioration(marche(), H.a, F.livres, o),
  };
  const PLAFOND = { bazar: 'Gain possible/h', craft: 'Gain possible/h', livres: 'Gain possible/h', fusion: 'Gain possible/h', avance: 'Gain estimé/h', forge: 'Gain possible/h', pnj: 'Gain possible/jour', inverse: 'Gain possible/jour' };
  const COUT = { bazar: "Ordre d'achat", avance: "Ordre d'achat", recents: 'Payé', kat: 'Coût total', amelioration: 'Coût total', pnj: "Prix d'achat", inverse: "Prix d'achat" };
  const VENTE = { inverse: 'Prix PNJ', recents: 'Moins chère en vente' };

  const OU = { bazar: 'Bazar', pnj: 'PNJ', hdv: 'Hôtel des ventes', coins: '' };
  // Conditions de l'objet et de ses étapes : pour une même collection ou un même slayer, seul le plus haut niveau est gardé.
  const ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
  const conditions = f => {
    const haut = new Map();
    for (const r of [f.id, ...(f.etages || []).map(e => e[0])].flatMap(i => F.req[i]?.split(' & ') || [])) {
      const [, n, t] = r.match(/^(.*?) (\d+|[IVX]+)$/) || [0, r, 0], v = +t || ROMAINS.indexOf(t) + 1;
      if (!haut.has(n) || haut.get(n)[0] < v) haut.set(n, [v, r]);
    }
    return [...haut.values()].map(x => x[1]);
  };
  let affiches = [];

  // Une carte : titre, étiquettes, lignes [libellé, valeur, classe], null = trait de séparation.
  function carte(id, k, lignes, plus = {}) {
    const dl = l => l.length ? `<dl>${l.map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>` : '', groupes = [[]];
    for (const l of lignes) if (l) groupes.at(-1).push(l); else if (l === null) groupes.push([]);
    const titre = `${dessin(id)}<span class="r-${rang(id)}">${esc(joli(id))}</span>`;
    return `<li class="objet"><h2>${k === null ? `<a href="${lieu(id)}">${titre}</a>` : `<button type="button" data-k="${k}" aria-haspopup="dialog">${titre}</button>`}</h2>${plus.badge ? `<p><span class="badge">${plus.badge}</span></p>` : ''}${groupes.map(dl).join('')}${plus.pied || ''}</li>`;
  }
  const grille = l => `<ul class="fiches" data-col="${val('col')}">${l.join('')}</ul>`;
  const echanges = f => f.volume === null || f.volume === undefined ? ['En vente', nf.format(f.stock || 1)] : ['Volume', `${f.volume < 10 ? nf1.format(f.volume) : nf.format(f.volume)} par heure`];

  function fiche(m, f, k) {
    const fin = [['Revente', plein(f.vente)], ['Gain', plein(f.gain), 'gain'], ['Marge', pct(f.marge)]], p = PLAFOND[m];
    if (m === 'kat') {
      const [pet, ...reste] = f.ing, mat = reste.filter(i => i.via !== 'coins'), prix = mat.reduce((a, i) => a + i.q * i.pu, 0);
      return carte(f.id, k, [['Achat', plein(pet.pu)], ['Amélioration', plein(f.cout - pet.pu)], ...fin, null, echanges(f), ['Rareté visée', NOMS_RANGS[rang(f.id)], 'r-' + rang(f.id)], ['Durée', duree(f.duree)], null,
        ['Matériaux', mat.length ? plein(prix) : 'Aucun'], ...mat.slice(0, 3).map((i, n) => [n ? '' : 'Liste', `${nf.format(i.q)} × ${esc(joli(i.id))}`])]);
    }
    if (VENTE[m]) fin[0][0] = VENTE[m];
    const total = p && [p, `${plein(f.plafond)}<small>${nf.format(f.unites)} ${f.unites > 1 ? 'unités' : 'unité'}</small>`];
    return carte(f.id, k, [[COUT[m] || 'Coût du craft', plein(f.cout)], ...fin, echanges(f), f.pnj && ['Vendeur', esc(f.pnj)], f.duree && ['Durée', duree(f.duree)],
      m === 'avance' && ['Cycle', `${duree((f.tAchat + f.tVente) * 3600)} pour ${nf.format(f.unites)} ${f.unites > 1 ? 'unités' : 'unité'}`], m === 'recents' && ['Vendu le', quand(f.t)], f.plus && ['Avec', esc(f.plus)],
      f.etapes && ['À ajouter', esc(f.etapes.slice(0, 2).map(e => e[0]).join(', ')) + (f.etapes.length > 2 ? `, et ${f.etapes.length - 2} autre${f.etapes.length > 3 ? 's' : ''}` : '')], ...(total && f.volume !== null ? [null, total] : [])], {
      badge: f.etages?.length && 'Multi-étapes',
      pied: (m === 'craft' || m === 'forge' ? `<p class="req">${conditions(f).slice(0, 3).map(r => `Demande : <b>${esc(r)}</b>`).join('<br>') || 'Aucune condition connue'}</p>` : '') + '',
    });
  }

  // Détail d'une carte, dans une fenêtre. Pour un craft : quantité, recette, liste d'achats et étapes, avec le choix d'acheter ou de fabriquer.
  const dl = l => `<dl>${l.filter(Boolean).map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>`;
  const PRESSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3H3v11h10V3h-2M5 1.5h6v3H5z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const copie = (x, quoi, visible) => `<button type="button" class="mini" data-u="${esc(x)}" aria-label="Copier ${esc(quoi)}">${PRESSE}<span data-t>${visible}</span></button>`;
  let ouvert = null;
  // Une ligne d'objet : icône, nom (vers sa page), quantité, coût à comparer, boutons de copie.
  function article(x, niveau, plus = '') {
    const n = x.n, prix = x.via === 'coins' ? '' : `<button type="button" class="prix" data-c="${esc(x.id)}" data-n="${n}" aria-expanded="false">${plein(x.c)} · Comparer</button>`;
    return `<li style="--niv:${niveau}"><div class="article">${x.via === 'coins' ? `<b>${plein(n)}</b> à payer` : `${dessin(x.id)}<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <span>(${nf.format(n)}x)</span>${prix}${plus}${copie(nom(x.id), 'le nom', '')}${n > 1 ? copie(String(n), 'la quantité', nf.format(n)) : ''}`}</div>${x.mince ? '<small class="alerte">Plus que le carnet visible au bazar : le vrai coût sera plus haut.</small>' : ''}</li>`;
  }
  const lignesArbre = (l, niveau) => l.map(d => article(d, niveau,
    d.craft !== null && d.achat !== null ? `<button type="button" class="choix" data-choix="${esc(d.id)}" data-v="${d.fils ? 'achat' : 'craft'}">${d.fils ? 'Acheter' : 'Fabriquer'} : ${plein(d.fils ? d.achat : d.craft)}</button>` : '') + (d.fils ? lignesArbre(d.fils, niveau + 1) : '')).join('');
  const case1 = (i, n) => `<a class="case" href="${lieu(i)}" title="${esc(joli(i))}" aria-label="${nf.format(n)} ${esc(joli(i))}">${dessin(i)}<b>${n > 1 ? nf.format(n) : ''}</b></a>`;

  function grilleRecette(r, id, prix) {
    const ids = Object.keys(r.i), par = c => r.i[ids[c.charCodeAt(0) - 97]] / [...r.g].filter(x => x === c).length;
    const cases = r.g ? `<div class="grille3">${[...r.g].map((c, k) => c === '.' ? '<span class="case"></span>' : case1(ids[c.charCodeAt(0) - 97], r.n ? r.n[k] : par(c))).join('')}</div>` : `<div class="ingredients">${ids.map(i => i === 'SKYBLOCK_COIN' ? '' : case1(i, r.i[i])).join('')}</div>`;
    return `<div class="recette">${cases}<span class="fleche" aria-hidden="true"></span>${case1(id, r.q)}<b class="badge">${prix}</b></div>`;
  }
  function detailCraft(m, f) {
    const s = ouvert, r = Calc.arbre(Prix.p, recettes, f.id, s.n, { ...options(), forge: m === 'forge', choix: s.choix, defaut: $('etages').checked ? null : 'achat' });
    if (!r) return '<p class="alerte">Impossible de réunir cette quantité avec les prix actuels. Essaie un nombre plus petit.</p>';
    const c = conditions({ id: f.id, etages: r.etages });
    return `<h3>Recette</h3>${grilleRecette(r.d.r, f.id, r.vente ? plein(r.vente / r.n * r.d.r.q) : 'Prix inconnu')}
      <div class="tuiles"><div><span>Coût des achats</span><b>${plein(r.cout)}</b></div><div${r.gain > 0 ? '' : ' class="perte"'}><span>Gain potentiel, après taxes</span><b>${r.vente ? plein(r.gain) : 'Inconnu'}</b></div></div>
      ${r.n !== s.n ? `<p class="releve">Cette recette donne ${nf.format(r.d.r.q)} exemplaires à la fois : calcul pour ${nf.format(r.n)}.</p>` : ''}
      ${c.length ? `<p>Demande : <b>${c.map(esc).join(', ')}</b></p>` : ''}${f.duree ? `<p>Durée de forge : <b>${duree(f.duree)}</b> par exemplaire et par emplacement</p>` : ''}
      <h3>Liste d'achats</h3><p class="releve">Les ingrédients identiques sont additionnés pour tout acheter en une fois.</p><ul class="articles">${[...r.liste].sort((a, b) => b.c - a.c).map(x => article(x, 0)).join('')}</ul>
      <h3>Étapes de la recette</h3><p class="releve">Chaque ingrédient est fabriqué si c'est au moins 1 % moins cher. Le bouton bleu change ce choix.</p><ul class="articles">${lignesArbre(r.d.fils, 0)}</ul>
      <h3>Calcul</h3>${dl([['Revente', r.vente ? plein(r.vente) : 'Inconnue'], r.vente && ['Taxes et frais', '−' + plein(r.frais)], ['Coût', '−' + plein(r.cout)], r.vente && ['Gain', plein(r.gain), r.gain > 0 ? 'gain' : 'baisse'], r.vente && ['Marge', pct(r.gain / r.cout)], ['Revendu', OU[r.ou] || 'Nulle part'], echanges(f)])}`;
  }
  function detailSimple(m, f) {
    const lot = f.parCraft || 1, net = f.gain + f.cout, x = Prix.p[f.id];
    return `${f.pnj ? `<p>À acheter chez <b>${esc(f.pnj)}</b>.</p>` : ''}
      <div class="tuiles"><div><span>${COUT[m] || 'Coût'}</span><b>${plein(f.cout)}</b></div><div><span>Gain potentiel, après taxes</span><b>${plein(f.gain)}</b></div></div>
      ${f.ing ? `<h3>Liste d'achats${lot > 1 ? ` pour ${nf.format(lot)} exemplaires` : ''}</h3><ul class="articles">${f.ing.filter(i => i.q).map(i => article({ id: i.id, n: i.q, c: i.pu * i.q, via: i.via }, 0)).join('')}</ul>` : ''}
      ${f.etapes ? `<h3>À faire</h3>${dl([["Acheter l'objet nu", plein(f.base)], ...f.etapes.map(([n, c]) => [esc(n), plein(c)])])}` : ''}
      <h3>Calcul${lot > 1 ? ' pour un exemplaire' : ''}</h3>${dl([[VENTE[m] || 'Revente', plein(f.vente)], f.vente - net > 0.005 && ['Taxes et frais', '−' + plein(f.vente - net)], ['Coût', '−' + plein(f.cout)], ['Gain', plein(f.gain), 'gain'], ['Marge', pct(f.marge)], echanges(f), f.duree && ['Durée', duree(f.duree)], PLAFOND[m] && f.volume !== null && [PLAFOND[m], `${plein(f.plafond)}, avec ${nf.format(f.unites)} ${f.unites > 1 ? 'unités' : 'unité'}`]])}
      ${m === 'avance' ? `<h3>Durée du cycle</h3>${dl([['Pour acheter', duree(f.tAchat * 3600)], ['Pour vendre', duree(f.tVente * 3600)], ['Gain du cycle', plein(f.total)], f.stockJours !== null && ['Offres en place', `${nf1.format(f.stockJours)} jours d'achats, ${nf.format(f.offres)} vendeurs`, f.stockJours > 3 && 'alerte']])}` : ''}
      ${x && f.ou !== 'hdv' ? `<h3>Au bazar en ce moment</h3>${dl([['Achat immédiat', fini(x[0]) ? plein(x[0]) : 'Aucune offre'], ['Vente immédiate', fini(x[1]) ? plein(x[1]) : 'Aucun ordre']])}` : ''}`;
  }
  const estCraft = m => m === 'craft' || m === 'forge';
  function detail() {
    const { m, f } = ouvert;
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${dessin(f.id)}<a class="r-${rang(f.id)}" href="${lieu(f.id)}">${esc(joli(f.id))}</a></h2><button type="button" class="petit" data-fermer>Fermer</button></div>
      ${estCraft(m) ? `<div class="ligne"><label>Quantité<input id="f-n" type="number" inputmode="numeric" min="1" max="9999" value="${ouvert.n}"></label><label>Acheter<select id="f-achat">${$('achat').innerHTML}</select></label></div>` : ''}
      ${f.suspect ? '<p class="alerte">Marge inhabituelle : vérifie les prix en jeu avant d\'acheter.</p>' : ''}<div id="f-detail">${estCraft(m) ? detailCraft(m, f) : detailSimple(m, f)}</div>
      <div class="actions"><a class="bouton" href="${lieu(f.id)}">Voir l'évolution du prix</a></div>`;
    if ($('f-achat')) $('f-achat').value = $('achat').value;
  }
  function comparaison(b) {
    const li = b.closest('li'), vieux = li.querySelector('.compare'), id = b.dataset.c, n = +b.dataset.n;
    b.setAttribute('aria-expanded', !vieux);
    if (vieux) return vieux.remove();
    const l = Calc.comparer(Prix.p, recettes, id, n, options());
    li.insertAdjacentHTML('beforeend', `<div class="compare">${dl(l.map(([t, c, mince], k) => [t, plein(c) + (mince ? '<small class="alerte">au moins : carnet visible épuisé</small>' : ''), !k && l.length > 1 && 'gain']))}</div>`);
  }

  // Réglages du joueur, communs aux listes et au détail.
  const options = () => ({ budget: Infinity, H: H.p, etages: $('etages').checked, taxe: nombre('taxe', 0, 100), achat: val('achat'), vente: val('vente'), niveau: nombre('niveau', 1, 100), slots: nombre('slots', 1, 7), rapide: nombre('rapide', 0, 90), part: nombre('part', 1, 100), duree: nombre('duree', 1, 1e4) });
  // Méthodes à liste : mêmes filtres et mêmes cartes.
  function liste(m) {
    const q = val('q').trim().toLowerCase(), a = k => m.c.includes(k), montant = (i, vide) => val(i).trim() ? lireMontant(val(i)) : vide;
    const budget = a('budget') ? montant('budget', Infinity) : Infinity, gmin = montant('gmin', 0);
    $('err').textContent = budget && gmin !== null ? '' : `${budget ? 'Gain minimum' : 'Budget'} illisible. Exemples : 500k, 10M, 1,5M.`;
    if (!budget || gmin === null) return null;
    const vol = a('vol') ? +val('vol') : 0, stock = a('stock') ? +val('stock') : 1;
    const o = { ...options(), budget, vol };
    const tri = a('tri') ? val('tri') : m.id === 'recents' ? 't' : 'gain';
    return CALCUL[m.id](o).filter(f => f.unites > 0 && f.gain >= gmin && (f.volume === null ? (f.stock || 1) >= stock : f.volume >= vol) && ($('sus').checked || !f.suspect)
      && (!a('ou') || !val('ou') || f.ou === val('ou')) && (!a('skins') || $('skins').checked || !/SKIN|^DYE_|_RUNE;/.test(f.id) && !/ Skin$/.test(nom(f.id))) && (!q || joli(f.id).toLowerCase().includes(q)))
      .sort((x, y) => y[tri] - x[tri]);
  }

  const reference = () => {
    const l = [...releves, ...[window.PRIX_AVANT, window.PRIX && { t: window.PRIX.t, p: Calc.milieux(window.PRIX.p) }].filter(Boolean)].filter(r => Prix.t - r.t > 1800e3).sort((a, b) => b.t - a.t);
    return l;
  };
  function variations() {
    const l = reference(), s = $('ref'), avant = s.value, ecart = r => Math.abs(Prix.t - r.t - 864e5);
    s.innerHTML = l.map(r => `<option value="${r.t}">${quand(r.t)}</option>`).join('');
    s.value = l.some(r => String(r.t) === avant) ? avant : l.length ? [...l].sort((a, b) => ecart(a) - ecart(b))[0].t : '';
    const r = l.find(x => String(x.t) === s.value);
    if (!r) return "<p>Aucun relevé assez ancien pour comparer. Reviens dans quelques heures : celui d'aujourd'hui est gardé sur ton appareil.</p>";
    const q = val('q').trim().toLowerCase(), sens = val('sens');
    const v = Calc.mouvements(Prix.p, r.p).filter(x => x.volume >= +val('vol') && Math.abs(x.pct) >= 0.005 && (!sens || (sens === 'h') === x.pct > 0) && (!q || joli(x.id).toLowerCase().includes(q))).sort((a, b) => Math.abs(Math.log1p(b.pct)) - Math.abs(Math.log1p(a.pct)));
    $('plus').hidden = v.length <= vus;
    return `<p>Sur ${duree((Prix.t - r.t) / 1000)}.</p>` + (v.length ? grille(v.slice(0, vus).map(x => carte(x.id, null, [['Avant', plein(x.avant)], ['Maintenant', plein(x.prix)], ['Variation', `${x.pct > 0 ? '+' : '−'}${pct(Math.abs(x.pct))}`, x.pct > 0 ? 'gain' : 'baisse'], ['Volume', `${nf.format(x.volume)} par heure`]]))) : '<p>Aucune variation avec ces réglages. Baisse le volume minimum.</p>');
  }

  function composteur() {
    const r = Calc.composteur(Prix.p, F, { vitesse: nombre('vitesse', 0, 25), multi: nombre('multi', 0, 25), reduction: nombre('reduction', 0, 25), achat: val('achat'), vente: val('vente'), taxe: nombre('taxe', 0, 100) });
    if (!r) return '<p>Prix insuffisants pour ce calcul en ce moment.</p>';
    const t = (titre, l, besoin, pris) => `<h2>${titre}</h2><table class="stack"><thead><tr><th>Objet</th><th class="n">Prix à l'unité</th><th class="n">Quantité par compost</th><th class="n">Coût par compost</th></tr></thead><tbody>${l.slice(0, 6).map(x => `<tr><td><b>${esc(joli(x.id))}</b>${x.id === pris ? '<small>Retenu pour le calcul</small>' : ''}</td><td class="n">${coins(x.parUnite * x.n)}</td><td class="n">${nf2.format(besoin / x.n)}</td><td class="n">${coins(x.parUnite * besoin)}</td></tr>`).join('')}</tbody></table>`;
    return `<div class="chiffres"><div><b class="${r.gainHeure > 0 ? 'gain' : 'baisse'}">${coins(r.gainHeure)}</b>de gain par heure</div><div><b>${nf1.format(r.parHeure)}</b>Compost par heure</div><div><b>${coins(r.gainHeure * 24)}</b>par jour sans interruption</div></div>
      <p>Chaque heure : ${nf.format(r.qM)} ${esc(joli(r.m.id))} et ${nf1.format(r.qC)} ${esc(joli(r.c.id))}. Le Compost se revend ${coins(r.vente)}.</p>${t('Matière organique', r.matiere, r.besoinM, r.m.id)}${t('Carburant', r.carburant, r.besoinC, r.c.id)}`;
  }

  function plumes() {
    const r = Calc.ananke(marche(), F.rng, { vente: val('vente'), taxe: nombre('taxe', 0, 100) }), q = val('q').trim().toLowerCase();
    if (!r) return "<p>Aucune Ananke Feather en vente dans ce relevé : impossible de comparer.</p>";
    const l = r.liste.filter(x => !q || joli(x.id).toLowerCase().includes(q));
    $('plus').hidden = l.length <= vus;
    return `<div class="chiffres"><div><b>${coins(r.plume)}</b>la plume la moins chère</div></div>${grille(l.slice(0, vus).map(x => carte(x.id, null, [['Plumes', nf2.format(x.plumes)], ['Coût des plumes', plein(x.cout)], ['Revente', plein(x.vente)], ['Gain', plein(x.gain), x.gain > 0 ? 'gain' : 'baisse'], echanges(x), null, ['Par plume', plein(x.valeur)]])))}`;
  }

  function maire() {
    const e = election, av = l => l.map(([n, d]) => `<li><b>${esc(n)}</b> : ${esc(AVANTAGES[n] || d)}</li>`).join('');
    // Une année SkyBlock dure 124 h ; le maire change le 27 du troisième mois.
    const AN = 446400e3, debut = 1560275700e3 + Math.floor((Date.now() - 1560275700e3) / AN) * AN, fin = debut + 88 * 1200e3 > Date.now() ? debut + 88 * 1200e3 : debut + AN + 88 * 1200e3;
    const total = e.vote ? e.vote.candidats.reduce((a, c) => a + c[1], 0) : 0;
    const prix = n => (SURVEILLER[n] || []).map(i => Prix.p[i] ? `<li><span>${esc(joli(i))}</span> <b>${coins(Prix.p[i][0])}</b></li>` : '').join('');
    return `<p class="releve">Élection relevée le ${quand(e.t)}.</p><div class="duo"><div><h2>Maire en poste : ${esc(e.maire)}</h2><ul>${av(e.perks)}</ul></div>${e.ministre ? `<div><h2>Ministre : ${esc(e.ministre[0])}</h2><ul>${av(e.ministre.slice(1))}</ul></div>` : ''}</div>
      ${e.vote ? `<h2>Vote en cours, année ${e.vote.annee}</h2><p>Changement de maire vers le ${quand(fin)}, d'après le calendrier du jeu.</p><div class="methodes">${[...e.vote.candidats].sort((a, b) => b[1] - a[1]).map(([n, v, p]) => `<article class="methode"><h3>${esc(n)}<span>${total ? pct(v / total) : ''}</span></h3><div class="corps"><ul>${av(p)}</ul>${prix(n) ? `<p class="releve">À surveiller, prix d'achat immédiat</p><ul class="prix">${prix(n)}</ul>` : ''}</div></article>`).join('')}</div>` : "<p>Aucun vote n'est ouvert en ce moment.</p>"}`;
  }

  const LIBRES = { hdv: () => '', variations, composteur, ananke: plumes, maire, guides: () => GUIDES };
  function etatHdv() {
    const age = (Date.now() - H.t) / 1000;
    $('hdv').textContent = `Hôtel des ventes : ${direct ? 'lu en direct' : 'relevé enregistré'} le ${quand(H.t)}, il y a ${duree(age)}.`;
    $('hdv').className = age > 900 && actif?.id === 'recents' ? 'alerte' : '';
  }
  function rendu() {
    if (!actif) return;
    $('plus').hidden = true; $('err').textContent = ''; etatHdv();
    const m = actif;
    if (LIBRES[m.id]) { $('res').innerHTML = LIBRES[m.id](); return; }
    const l = liste(m);
    if (!l) return;
    $('plus').hidden = l.length <= vus;
    $('res').innerHTML = l.length ? grille((affiches = l.slice(0, vus)).map((f, k) => fiche(m.id, f, k))) : `<p>Aucun flip ne correspond. ${m.id === 'recents' ? 'Laisse la page ouverte : les ventes arrivent chaque minute.' : 'Baisse le volume ou le nombre en vente, ou augmente le budget.'}</p>`;
  }
  const change = () => { vus = PAS; rendu(); };

  // Une adresse par méthode (flips.html#kat) : le bouton retour du navigateur ramène à la grille.
  const boite = $('fiche'), cleDe = f => f.id + (f.t ? '@' + f.t : '');
  // flips.html#craft/OBJET ouvre la fenêtre de cet objet : le bouton retour y ramène depuis la page d'un ingrédient.
  function montrer(cle) {
    if (!cle) { if (boite.open) boite.close(); return; }
    const k = decodeURIComponent(cle), est = f => cleDe(f) === k, f = affiches.find(est) || (CALCUL[actif.id] && CALCUL[actif.id](options()).find(est));
    if (!f) return history.replaceState(null, '', '#' + actif.id);
    if (ouvert?.cle !== k || ouvert.m !== actif.id) ouvert = { cle: k, m: actif.id, n: f.parCraft || 1, choix: {} };
    ouvert.f = f; detail();
    if (!boite.open) { boite.showModal(); boite.scrollTop = 0; }
  }
  function ouvrir(deplacer) {
    const avant = actif, [mid, cle] = location.hash.slice(1).split('/');
    actif = METHODES.find(m => m.id === mid) || null;
    if (deplacer && actif && avant === actif) return montrer(cle);
    if (boite.open) boite.close();
    $('accueil').hidden = !!actif; $('outil').hidden = !actif;
    document.title = (actif ? actif.t + ' : ' : '') + 'Flips SkyBlock' + (actif ? '' : ' : toutes les méthodes');
    clearInterval(suivi);
    $('ah').hidden = actif?.id !== 'hdv'; Encheres[actif?.id === 'hdv' ? 'ouvrir' : 'fermer']();
    if (actif) {
      const m = actif;
      $('titre').textContent = m.t; $('aide').textContent = m.aide; $('b-hdv').hidden = !m.h; $('releve').hidden = ['guides', 'hdv'].includes(m.id);
      const reg = [...m.c, ...(m.c.includes('q') ? ['col'] : []), ...(CALCUL[m.id] ? ['gmin'] : [])];
      $('reglages').hidden = !champs.some(i => reg.includes(i) && $(i).closest('#reglages')); $('consigne').hidden = !CALCUL[m.id];
      for (const i of champs) $(i).closest('label').hidden = !reg.includes(i);
      $('form').hidden = !m.c.length;
      $('questions').innerHTML = [...m.notes, ...(CALCUL[m.id] ? COMMUNES : [])].map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('');
      change();
      if (m.id === 'recents') { const lire = async () => { try { const n = await HDVLecture.ventes(), v = new Map([...n, ...H.v].map(x => [x.join(), x])); H.v = [...v.values()].slice(0, 5000); if (actif === m) rendu(); } catch { /* API absente : on garde le relevé */ } }; lire(); suivi = setInterval(() => { if (!document.hidden) lire(); }, 60000); }
      if (m.id === 'maire') lireElection();
    }
    if (actif && cle) montrer(cle);
    else if (deplacer) { scrollTo(0, 0); if (actif) $('titre').focus({ preventScroll: true }); else if (avant) document.querySelector(`#cartes a[href="#${avant.id}"]`)?.focus(); }
  }
  async function lireElection() {
    try {
      const e = await (await fetch(API + 'resources/skyblock/election')).json(), c = l => l.map(p => [p.name, p.description.replace(/§./g, '')]);
      election = { t: e.lastUpdated, maire: e.mayor.name, perks: c(e.mayor.perks), ministre: e.mayor.minister && [e.mayor.minister.name, ...c([e.mayor.minister.perk])], vote: e.current && { annee: e.current.year, candidats: e.current.candidates.map(x => [x.name, x.votes || 0, c(x.perks)]) } };
      rendu();
    } catch { /* on garde le relevé daté */ }
  }

  $('cartes').innerHTML = METHODES.map(m => `<article class="methode"><h2>${icone(m.id)}${esc(m.t)}</h2><div class="corps"><p>${esc(m.d)}</p><a class="bouton fort" href="#${m.id}">${esc(m.b)}</a></div></article>`).join('');
  $('relire').onclick = async () => {
    const b = $('relire'), t = b.textContent;
    b.disabled = true;
    try {
      H = window.HDV = { ...await HDVLecture.lire((n, k) => { b.textContent = `Lecture : page ${n} sur ${k}`; }) }; direct = true; rendu();
    } catch { etatHdv(); $('hdv').textContent += " La lecture en direct a échoué : l'API d'Hypixel n'est pas joignable depuis cette page."; $('hdv').className = 'alerte'; }
    b.disabled = false; b.textContent = t;
  };
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s), u = q('[data-u]'), k = q('[data-k]'), c = q('[data-c]'), x = q('[data-choix]');
    if (u) copier(u.querySelector('[data-t]') || u, u.dataset.u);
    else if (k) { history.replaceState('liste', ''); location.hash = `${actif.id}/${encodeURIComponent(cleDe(affiches[k.dataset.k]))}`; history.replaceState('fiche', ''); }
    else if (c) comparaison(c);
    else if (x) { const id = x.dataset.choix, h = boite.scrollTop; ouvert.choix[id] = x.dataset.v; $('f-detail').innerHTML = detailCraft(ouvert.m, ouvert.f); boite.scrollTop = h; [...document.querySelectorAll('[data-choix]')].find(b => b.dataset.choix === id)?.focus({ preventScroll: true }); }
    else if (e.target === boite || q('[data-fermer]')) boite.close();
  });
  boite.addEventListener('close', () => { // Ouverte par un clic : on revient à la liste. Ouverte par un lien direct : il n'y a rien derrière.
    if (!location.hash.includes('/')) return;
    if (history.state === 'fiche') history.back(); else history.replaceState(null, '', location.hash.split('/')[0]);
  });
  boite.addEventListener('input', e => {
    if (e.target.id === 'f-achat') { $('achat').value = e.target.value; $('achat').dispatchEvent(new Event('input')); }
    else if (e.target.id === 'f-n') { if (!(+e.target.value >= 1)) return; ouvert.n = Math.min(9999, Math.floor(+e.target.value)); } else return;
    $('f-detail').innerHTML = detailCraft(ouvert.m, ouvert.f);
  });
  $('plus').onclick = () => { vus += PAS; rendu(); };
  $('form').addEventListener('submit', e => e.preventDefault());
  $('retour').onclick = e => { e.preventDefault(); location.hash = ''; };
  souvenir('flips', champs.filter(i => !['q', 'ref'].includes(i)), change);
  for (const i of ['q', 'ref']) $(i).addEventListener('input', change);
  addEventListener('hashchange', () => ouvrir(true));
  ouvrir(false);
  // Relevé de l'hôtel des ventes refait chaque heure par GitHub : remplace celui du site s'il est plus récent.
  enLigne('hdv.js').then(h => { if (h?.p && h.t > H.t) { H = window.HDV = h; if (h.e?.t > election.t) election = h.e; rendu(); } });
  Prix.suivre(() => {
    // Un relevé toutes les 6 heures, cinq au plus : c'est tout l'historique disponible.
    if (Prix.direct && Prix.t - (releves.at(-1)?.t || 0) > 6 * 3600e3) { releves.push({ t: Prix.t, p: Calc.milieux(Prix.p) }); while (releves.length > 5) releves.shift(); memoire.ecrire('flips.releves', releves); }
    rendu();
  });
}
