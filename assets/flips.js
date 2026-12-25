{
  const J = window.JEU, F = window.FLIPS, PAS = 30, recettes = { ...J, recettes: F.recettes }, API = 'https://api.hypixel.net/v2/';
  let H = window.HDV, direct = false, actif = null, vus = PAS, fusions = null, election = H.e, suivi = 0;
  const releves = memoire.lire('flips.releves', []);
  const nom = i => J.noms[i] || F.noms[i] || H.p[i]?.[4] || i.replace(/_/g, ' ').toLowerCase();
  const joli = i => nom(i).replace(/^[^\x20-\x7e]+ +/, '').replace(/^Shard (.+)$/, 'Éclat de $1').trim();
  const duree = s => s >= 172800 ? nf1.format(s / 86400) + ' j' : s >= 3600 ? nf1.format(s / 3600) + ' h' : s >= 60 ? nf.format(s / 60) + ' min' : nf.format(s) + ' s';
  const pct = x => nf1.format(x * 100) + ' %', quand = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const val = i => $(i).value, nombre = (i, min, max) => Math.min(max, Math.max(min, +val(i) || 0));
  const marche = () => ({ P: Prix.p, H: H.p, pnj: J.pnj });
  const champs = [...document.querySelectorAll('#form input, #form select, .coche input')].map(e => e.id);

  const CALCUL = {
    kat: o => Calc.flipsKat(marche(), F.kat, o), craft: o => Calc.flipsCraft(Prix.p, recettes, o), forge: o => Calc.flipsForge(Prix.p, recettes, o),
    hdv: o => Calc.flipsHdv(H.f, o), recents: o => Calc.flipsRecents(H.v, H.p, o), bazar: o => Calc.flipsBazar(Prix.p, o), avance: o => Calc.flipsAvance(Prix.p, o),
    pnj: o => Calc.flipsPnj(marche(), F.boutiques, o), inverse: o => Calc.flipsPnjInverse(marche(), F.pnj, o), livres: o => Calc.flipsLivres(Prix.p, F.livres, o),
    fusion: o => Calc.flipsFusion(Prix.p, fusions ||= Calc.preparerFusions(F.eclats, F.fusions), o), amelioration: o => Calc.flipsAmelioration(marche(), H.a, F.livres, o),
  };
  const PLAFOND = { bazar: 'Gain possible/h', craft: 'Gain possible/h', livres: 'Gain possible/h', fusion: 'Gain possible/h', avance: 'Gain estimé/h', forge: 'Gain possible/h', pnj: 'Gain possible/jour', inverse: 'Gain possible/jour' };
  const COUT = { bazar: "Ordre d'achat", avance: "Ordre d'achat", hdv: 'Annonce', recents: 'Payé', kat: 'Coût total', amelioration: 'Coût total', pnj: "Prix d'achat", inverse: "Prix d'achat" };
  const VENTE = { inverse: 'Prix PNJ', recents: 'Moins chère en vente' };

  // Rareté (couleur du nom) et icône de chaque objet.
  const inverse = d => Object.fromEntries(Object.entries(d).flatMap(([k, l]) => l.split(',').map(i => [i, k])));
  const RANGS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE'], NOMS_RANGS = { COMMON: 'Common', UNCOMMON: 'Uncommon', RARE: 'Rare', EPIC: 'Epic', LEGENDARY: 'Legendary', MYTHIC: 'Mythic', DIVINE: 'Divine' };
  const rangs = inverse(F.rangs), cats = inverse(F.cats);
  for (const e of F.eclats) { rangs[e.b] = RANGS['CUREL'.indexOf(e.id[0])]; cats[e.b] = 'gemme'; }
  const rang = i => /;\d$/.test(i) && !/_RUNE;/.test(i) ? RANGS[+i.at(-1)] || 'COMMON' : rangs[i] || 'COMMON';
  const dessin = i => `<span class="r-${rang(i)}">${pixels(OBJETS[cats[i] || (/^ENCHANTMENT_/.test(i) ? 'livre' : /_RUNE;|_GEM$/.test(i) ? 'gemme' : /;\d$/.test(i) ? 'patte' : 'cube')])}</span>`;
  // Montant en toutes lettres sur les cartes : 2 000 000 coins.
  const plein = x => `${Math.abs(x) < 100 ? nf1.format(x) : nf.format(x)} coins`;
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
    return `<li class="objet"><h2>${k === null ? titre : `<button type="button" data-k="${k}" aria-haspopup="dialog">${titre}</button>`}</h2>${plus.badge ? `<p><span class="badge">${plus.badge}</span></p>` : ''}${groupes.map(dl).join('')}${plus.pied || ''}</li>`;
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
      pied: (m === 'craft' || m === 'forge' ? `<p class="req">${conditions(f).slice(0, 3).map(r => `Demande : <b>${esc(r)}</b>`).join('<br>') || 'Aucune condition connue'}</p>` : '') + (f.uuid ? `<button type="button" class="petit" data-u="/viewauction ${esc(f.uuid)}">Copier la commande</button>` : ''),
    });
  }

  // Détail d'une carte : tout ce qu'il faut acheter, dans quel ordre fabriquer, et le calcul du gain.
  function detail(m, f) {
    const t = (tetes, l) => `<table class="stack"><thead><tr>${tetes.map((x, i) => `<th${i ? ' class="n"' : ''}>${x}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => `<td${i ? ' class="n"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const lot = f.parCraft || 1, net = f.gain + f.cout, x = Prix.p[f.id], cmd = f.uuid ? '/viewauction ' + f.uuid : x && !/^(ENCHANTMENT|SHARD)_/.test(f.id) ? '/bz ' + nom(f.id) : '';
    const dl = l => `<dl>${l.filter(Boolean).map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>`;
    return `<div class="f-tete"><h2 id="f-titre">${dessin(f.id)}<span class="r-${rang(f.id)}">${esc(joli(f.id))}</span></h2><button type="button" class="petit" data-fermer>Fermer</button></div>
      ${f.suspect ? '<p class="alerte">Marge inhabituelle : vérifie les prix en jeu avant d\'acheter.</p>' : ''}
      ${f.pnj ? `<p>À acheter chez <b>${esc(f.pnj)}</b>.</p>` : ''}
      ${f.ing ? `<h3>À acheter${lot > 1 ? ` pour ${nf.format(lot)} exemplaires` : ''}</h3>${t(['Objet', 'Prix à l\'unité', 'Total', 'Où'], f.ing.filter(i => i.q).map(i => i.via === 'coins' ? ['<b>Coins</b>', '', plein(i.q), ''] : [`<b>${nf.format(i.q)} × ${esc(joli(i.id))}</b>`, plein(i.pu), plein(i.pu * i.q), OU[i.via]]))}` : ''}
      ${f.etages?.length ? `<h3>À fabriquer, dans l'ordre</h3><ol>${[...f.etages, [f.id, lot]].map(([i, n]) => `<li>${nf.format(n)} × ${esc(joli(i))}${F.req[i] ? ` <small>demande ${esc(F.req[i])}</small>` : ''}</li>`).join('')}</ol>` : conditions(f).length ? `<p>Demande : <b>${conditions(f).map(esc).join(', ')}</b></p>` : ''}
      ${f.etapes ? `<h3>À faire</h3>${t(['Étape', 'Coût'], [['<b>Acheter l\'objet nu</b>', plein(f.base)], ...f.etapes.map(([n, c]) => [`<b>${esc(n)}</b>`, plein(c)])])}` : ''}
      <h3>Calcul${lot > 1 ? ' pour un exemplaire' : ''}</h3>${dl([['Coût', plein(f.cout)], [VENTE[m] || 'Revente', plein(f.vente)], f.vente - net > 0.005 && ['Taxes et frais', '−' + plein(f.vente - net)], ['Gain', plein(f.gain), 'gain'], ['Marge', pct(f.marge)], echanges(f), f.duree && ['Durée', duree(f.duree)], PLAFOND[m] && f.volume !== null && [PLAFOND[m], `${plein(f.plafond)}, avec ${nf.format(f.unites)} ${f.unites > 1 ? 'unités' : 'unité'}`]])}
      ${m === 'avance' ? `<h3>Durée du cycle</h3>${dl([['Pour acheter', duree(f.tAchat * 3600)], ['Pour vendre', duree(f.tVente * 3600)], ['Gain du cycle', plein(f.total)], f.stockJours !== null && ['Offres en place', `${nf1.format(f.stockJours)} jours d'achats, ${nf.format(f.offres)} vendeurs`, f.stockJours > 3 && 'alerte']])}` : ''}
      ${x && f.ou !== 'hdv' ? `<h3>Au bazar en ce moment</h3>${dl([['Achat immédiat', fini(x[0]) ? plein(x[0]) : 'Aucune offre'], ['Vente immédiate', fini(x[1]) ? plein(x[1]) : 'Aucun ordre']])}` : ''}
      ${cmd ? `<div class="actions"><button type="button" data-u="${esc(cmd)}">Copier ${esc(cmd.length > 40 ? '/viewauction' : cmd)}</button></div>` : ''}`;
  }
  const fini = Number.isFinite;

  // Méthodes à liste : mêmes filtres et mêmes cartes.
  function liste(m) {
    const q = val('q').trim().toLowerCase(), a = k => m.c.includes(k), montant = (i, vide) => val(i).trim() ? lireMontant(val(i)) : vide;
    const budget = a('budget') ? montant('budget', Infinity) : Infinity, gmin = montant('gmin', 0);
    $('err').textContent = budget && gmin !== null ? '' : `${budget ? 'Gain minimum' : 'Budget'} illisible. Exemples : 500k, 10M, 1,5M.`;
    if (!budget || gmin === null) return null;
    const vol = a('vol') ? +val('vol') : 0, stock = a('stock') ? +val('stock') : 1;
    const o = { budget, H: H.p, vol, etages: $('etages').checked, taxe: nombre('taxe', 0, 100), achat: val('achat'), vente: val('vente'), niveau: nombre('niveau', 1, 100), slots: nombre('slots', 1, 7), rapide: nombre('rapide', 0, 90), part: nombre('part', 1, 100), duree: nombre('duree', 1, 1e4) };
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

  const LIBRES = { variations, composteur, ananke: plumes, maire, guides: () => GUIDES };
  function etatHdv() {
    const age = (Date.now() - H.t) / 1000;
    $('hdv').textContent = `Hôtel des ventes : ${direct ? 'lu en direct' : 'relevé enregistré'} le ${quand(H.t)}, il y a ${duree(age)}.`;
    $('hdv').className = age > 900 && ['hdv', 'recents'].includes(actif?.id) ? 'alerte' : '';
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
  function ouvrir(deplacer) {
    const avant = actif;
    actif = METHODES.find(m => '#' + m.id === location.hash) || null;
    $('accueil').hidden = !!actif; $('outil').hidden = !actif;
    document.title = (actif ? actif.t + ' : ' : '') + 'Flips SkyBlock' + (actif ? '' : ' : toutes les méthodes');
    clearInterval(suivi);
    if (actif) {
      const m = actif;
      $('titre').textContent = m.t; $('aide').textContent = m.aide; $('b-hdv').hidden = !m.h; $('releve').hidden = m.id === 'guides';
      const reg = [...m.c, ...(m.c.includes('q') ? ['col'] : []), ...(CALCUL[m.id] ? ['gmin'] : [])];
      $('reglages').hidden = !champs.some(i => reg.includes(i) && $(i).closest('#reglages')); $('consigne').hidden = !CALCUL[m.id];
      for (const i of champs) $(i).closest('label').hidden = !reg.includes(i);
      $('form').hidden = !m.c.length;
      $('questions').innerHTML = [...m.notes, ...(CALCUL[m.id] ? COMMUNES : [])].map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('');
      change();
      if (m.id === 'recents') { const lire = async () => { try { const n = await HDVLecture.ventes(), v = new Map([...n, ...H.v].map(x => [x.join(), x])); H.v = [...v.values()].slice(0, 5000); if (actif === m) rendu(); } catch { /* API absente : on garde le relevé */ } }; lire(); suivi = setInterval(() => { if (!document.hidden) lire(); }, 60000); }
      if (m.id === 'maire') lireElection();
    }
    if (deplacer) { scrollTo(0, 0); if (actif) $('titre').focus({ preventScroll: true }); else if (avant) document.querySelector(`#cartes a[href="#${avant.id}"]`)?.focus(); }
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
      H = { ...await HDVLecture.lire((n, k) => { b.textContent = `Lecture : page ${n} sur ${k}`; }) }; direct = true; rendu();
    } catch { etatHdv(); $('hdv').textContent += " La lecture en direct a échoué : l'API d'Hypixel n'est pas joignable depuis cette page."; $('hdv').className = 'alerte'; }
    b.disabled = false; b.textContent = t;
  };
  const boite = $('fiche');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-u]'), k = e.target.closest('[data-k]');
    if (b) copier(b, b.dataset.u);
    else if (k) { $('f-corps').innerHTML = detail(actif.id, affiches[k.dataset.k]); boite.showModal(); boite.scrollTop = 0; }
    else if (e.target === boite || e.target.closest('[data-fermer]')) boite.close();
  });
  addEventListener('hashchange', () => boite.close());
  $('plus').onclick = () => { vus += PAS; rendu(); };
  $('form').addEventListener('submit', e => e.preventDefault());
  $('retour').onclick = e => { e.preventDefault(); location.hash = ''; };
  souvenir('flips', champs.filter(i => !['q', 'ref'].includes(i)), change);
  for (const i of ['q', 'ref']) $(i).addEventListener('input', change);
  addEventListener('hashchange', () => ouvrir(true));
  ouvrir(false);
  Prix.suivre(() => {
    // Un relevé toutes les 6 heures, cinq au plus : c'est tout l'historique disponible.
    if (Prix.direct && Prix.t - (releves.at(-1)?.t || 0) > 6 * 3600e3) { releves.push({ t: Prix.t, p: Calc.milieux(Prix.p) }); while (releves.length > 5) releves.shift(); memoire.ecrire('flips.releves', releves); }
    rendu();
  });
}
