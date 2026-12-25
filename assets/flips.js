{
  const J = window.JEU, F = window.FLIPS, PAS = 30, recettes = { ...J, recettes: F.recettes }, API = 'https://api.hypixel.net/v2/';
  let H = window.HDV, direct = false, actif = null, vus = PAS, fusions = null, election = H.e, suivi = 0;
  const releves = memoire.lire('flips.releves', []);
  const nom = i => J.noms[i] || F.noms[i] || H.p[i]?.[4] || i.replace(/_/g, ' ').toLowerCase();
  const joli = i => nom(i).replace(/^Shard (.+)$/, 'Éclat de $1').trim();
  const duree = s => s >= 172800 ? nf1.format(s / 86400) + ' j' : s >= 3600 ? nf1.format(s / 3600) + ' h' : s >= 60 ? nf.format(s / 60) + ' min' : nf.format(s) + ' s';
  const pct = x => nf1.format(x * 100) + ' %', quand = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const val = i => $(i).value, nombre = (i, min, max) => Math.min(max, Math.max(min, +val(i) || 0));
  const marche = () => ({ P: Prix.p, H: H.p, pnj: J.pnj });
  const champs = [...document.querySelectorAll('#form input, #form select, .coche input')].map(e => e.id);

  const CALCUL = {
    kat: o => Calc.flipsKat(marche(), F.kat, o), craft: o => Calc.flipsCraft(Prix.p, recettes, o), forge: o => Calc.flipsForge(Prix.p, recettes, o),
    hdv: o => Calc.flipsHdv(H.f, o), recents: o => Calc.flipsRecents(H.v, H.p, { ...o, budget: 1e12 }), bazar: o => Calc.flipsBazar(Prix.p, o), avance: o => Calc.flipsAvance(Prix.p, o),
    pnj: o => Calc.flipsPnj(marche(), F.boutiques, o), inverse: o => Calc.flipsPnjInverse(marche(), F.pnj, o), livres: o => Calc.flipsLivres(Prix.p, F.livres, o),
    fusion: o => Calc.flipsFusion(Prix.p, fusions ||= Calc.preparerFusions(F.eclats, F.fusions), o), amelioration: o => Calc.flipsAmelioration(marche(), H.a, F.livres, o),
  };
  const PLAFOND = { bazar: 'Gain possible/h', craft: 'Gain possible/h', livres: 'Gain possible/h', fusion: 'Gain possible/h', avance: 'Gain estimé/h', forge: 'Gain possible/h', pnj: 'Gain possible/jour', inverse: 'Gain possible/jour' };
  const COUT = { bazar: "Ordre d'achat", avance: "Ordre d'achat", hdv: 'Annonce', recents: 'Payé', kat: 'Coût total', amelioration: 'Coût total', pnj: "Prix d'achat", inverse: "Prix d'achat" };
  const VENTE = { inverse: 'Prix PNJ', recents: 'Moins chère en vente' };

  const VIA = { pnj: ' (PNJ)', hdv: ' (hôtel des ventes)' };
  const details = (f, m) => [
    f.suspect && '<small class="alerte">Marge inhabituelle, vérifie en jeu</small>',
    f.ing && `<small>${f.ing.filter(i => i.q).map(i => i.via === 'coins' ? `${coins(i.q)} de coins` : `${nf.format(i.q)} ${esc(joli(i.id))} à ${coins(i.pu)}${VIA[i.via] || ''}`).join(' + ')}${f.parCraft > 1 ? `, donne ${f.parCraft}` : ''}</small>`,
    f.pnj && `<small>Chez ${esc(f.pnj)}</small>`,
    f.req && `<small>Demande ${esc(f.req.replace(/^Requires:? /, ''))}</small>`,
    f.duree && `<small>Durée : ${duree(f.duree)}</small>`,
    f.plus && `<small>Avec ${esc(f.plus)}</small>`,
    f.etapes && `<small>Objet nu à ${coins(f.base)}, puis ${f.etapes.map(([n, c]) => `${esc(n)} (${coins(c)})`).join(', ')}</small>`,
    m === 'recents' && `<small>Vendu le ${quand(f.t)}</small>`,
    m === 'avance' && `<small>${nf.format(f.unites)} unités : ${duree(f.tAchat * 3600)} pour acheter, ${duree(f.tVente * 3600)} pour vendre, ${coins(f.total)} en tout</small>${f.stockJours === null ? '' : `<small${f.stockJours > 3 ? ' class="alerte"' : ''}>Offres en place : ${nf1.format(f.stockJours)} j d'achats, ${nf.format(f.offres)} vendeurs</small>`}`,
    f.uuid && `<button type="button" class="petit" data-u="${esc(f.uuid)}">Copier la commande</button>`,
  ].filter(Boolean).join('');

  function tableau(m, l) {
    const p = PLAFOND[m];
    return `<table class="stack"><thead><tr><th>Objet</th><th class="n">${COUT[m] || 'Coût'}</th><th class="n">${VENTE[m] || 'Revente'}</th><th class="n">Gain net</th><th class="n">Marché</th>${p ? `<th class="n">${p}</th>` : ''}</tr></thead><tbody>${l.map(f =>
      `<tr><td><b>${esc(joli(f.id))}</b>${details(f, m)}</td><td class="n">${coins(f.cout)}</td><td class="n">${coins(f.vente)}${f.ou === 'hdv' && m !== 'inverse' && m !== 'recents' ? '<small>hôtel des ventes</small>' : ''}</td><td class="n gain">${coins(f.gain)}<small>${pct(f.marge)}</small></td><td class="n">${f.volume === null ? `${nf.format(f.stock || 1)}<small>en vente</small>` : `${nf.format(f.volume)}<small>par heure</small>`}</td>${p ? `<td class="n">${coins(f.plafond)}<small>${nf.format(f.unites)} ${f.unites > 1 ? 'unités' : 'unité'}</small></td>` : ''}</tr>`).join('')}</tbody></table>`;
  }

  // Méthodes à liste : mêmes filtres et même tableau.
  function liste(m) {
    const budget = m.c.includes('budget') ? lireMontant(val('budget')) : 1e12, q = val('q').trim().toLowerCase(), a = k => m.c.includes(k);
    $('err').textContent = budget ? '' : 'Budget illisible. Exemples : 500k, 10M, 1,5M.';
    if (!budget) return null;
    const vol = a('vol') ? +val('vol') : 0, stock = a('stock') ? +val('stock') : 1;
    const o = { budget, H: H.p, vol, taxe: nombre('taxe', 0, 100), achat: val('achat'), vente: val('vente'), niveau: nombre('niveau', 1, 100), slots: nombre('slots', 1, 7), rapide: nombre('rapide', 0, 90), part: nombre('part', 1, 100), duree: nombre('duree', 1, 1e4) };
    const tri = a('tri') ? val('tri') : m.id === 'recents' ? 't' : 'gain';
    return CALCUL[m.id](o).filter(f => f.unites > 0 && (f.volume === null ? (f.stock || 1) >= stock : f.volume >= vol) && ($('sus').checked || !f.suspect)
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
    return `<p>Sur ${duree((Prix.t - r.t) / 1000)}.</p>` + (v.length ? `<table class="stack"><thead><tr><th>Objet</th><th class="n">Avant</th><th class="n">Maintenant</th><th class="n">Variation</th><th class="n">Volume/h</th></tr></thead><tbody>${v.slice(0, vus).map(x => `<tr><td><b>${esc(joli(x.id))}</b></td><td class="n">${coins(x.avant)}</td><td class="n">${coins(x.prix)}</td><td class="n ${x.pct > 0 ? 'gain' : 'baisse'}">${x.pct > 0 ? '+' : '−'}${pct(Math.abs(x.pct))}</td><td class="n">${nf.format(x.volume)}</td></tr>`).join('')}</tbody></table>` : '<p>Aucune variation avec ces réglages. Baisse le volume minimum.</p>');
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
    return `<div class="chiffres"><div><b>${coins(r.plume)}</b>la plume la moins chère</div></div><table class="stack"><thead><tr><th>Récompense</th><th class="n">Plumes</th><th class="n">Coût des plumes</th><th class="n">Revente</th><th class="n">Rapport par plume</th><th class="n">Gain net</th></tr></thead><tbody>${l.slice(0, vus).map(x => `<tr><td><b>${esc(joli(x.id))}</b>${x.volume === null ? `<small>${nf.format(x.stock)} en vente à l'hôtel des ventes</small>` : `<small>${nf1.format(x.volume)} vendus par heure</small>`}</td><td class="n">${nf2.format(x.plumes)}</td><td class="n">${coins(x.cout)}</td><td class="n">${coins(x.vente)}</td><td class="n">${coins(x.valeur)}</td><td class="n ${x.gain > 0 ? 'gain' : 'baisse'}">${coins(x.gain)}</td></tr>`).join('')}</tbody></table>`;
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
    $('res').innerHTML = l.length ? tableau(m.id, l.slice(0, vus)) : `<p>Aucun flip ne correspond. ${m.id === 'recents' ? 'Laisse la page ouverte : les ventes arrivent chaque minute.' : 'Baisse le volume ou le nombre en vente, ou augmente le budget.'}</p>`;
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
      for (const i of champs) $(i).closest('label').hidden = !m.c.includes(i);
      $('form').hidden = !m.c.length;
      $('notes').innerHTML = m.notes.length ? `<h2>Bon à savoir</h2><ul>${m.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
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
  $('res').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) copier(b, '/viewauction ' + b.dataset.u); });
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
