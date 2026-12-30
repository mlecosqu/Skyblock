// Page « Minions », parties « Gains », « Emplacements » et « Que poser ? », et choix de la partie. Calculs : assets/minions-calc.js. Récoltes : data/recoltes.js.
{
  const J = window.JEU, R = window.RECOLTES, A = window.AMELIORATIONS, F = window.FLIPS, compact = Calc.compacter(F.recettes), boite = $('fiche');
  const nom = i => J.noms[i] || F.noms?.[i] || i, court = c => J.minions[c].nom.replace(/ Minion$/, ''), fini = Number.isFinite, codes = Object.keys(J.minions), ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  // Catégories : la clé française reste enregistrée.
  const CATS = EN ? { Ferme: 'Farming', Mine: 'Mining', Bois: 'Foraging', 'Pêche': 'Fishing' } : {};
  for (const k in A) A[k].id = k;
  const opt = (v, t) => `<option value="${v}">${esc(t)}</option>`;
  const duree = h => !h ? L('illimité', 'unlimited') : h < 24 ? `${h} h` : `${nf1.format(h / 24)} ${L('j', 'd')}`;
  $('g-niveau').innerHTML = ROMAIN.slice(1).map((r, i) => opt(i + 1, i === 11 ? L('XII, sinon XI', 'XII, or XI') : r)).join(''); $('g-niveau').value = 11;
  $('g-carburant').innerHTML = opt('', L('Aucun', 'None')) + window.CARBURANTS.map(c => opt(c.id, `${c.nom}, ${c.x > 1 ? L('objets x', 'items x') + c.x : L(`+ ${c.v} %`, `+${c.v}%`)}, ${duree(c.h)}`)).join(''); $('g-carburant').value = 'ENCHANTED_LAVA_BUCKET';
  for (const i of ['g-am1', 'g-am2']) $(i).innerHTML = opt('', L('Aucune', 'None')) + Object.values(A).map(a => opt(a.id, a.nom + (a.v ? L(`, + ${a.v} %`, `, +${a.v}%`) : ''))).join('');
  $('g-am1').value = 'SUPER_COMPACTOR_3000'; $('g-am2').value = 'DIAMOND_SPREADING';
  $('g-cat').insertAdjacentHTML('beforeend', [...new Set(codes.map(c => R[c][0]))].map(c => opt(c, CATS[c] || c)).join(''));
  const CRISTAL = ['Ferme', 'Mine', 'Bois'];
  let partie = 'cout', couts = new Map(), pour = null;

  // Coût de chaque niveau, gardé tant que les prix ne changent pas.
  function chaine(code) {
    if (pour !== Prix.p) { couts = new Map(); pour = Prix.p; }
    if (!couts.has(code)) couts.set(code, Calc.minion({ P: Prix.p, J, mode: 'direct', craft: true }, code, Math.min(...Object.keys(J.minions[code].t)) - 1, Math.max(...Object.keys(J.minions[code].t)), 1).niveaux.map(n => ({ t: n.t, cout: n.complet ? n.cout : null })));
    return couts.get(code);
  }
  // Bonus de vitesse cochés dans « Gains », et meilleure revente d'un objet.
  const vitesse = () => ($('g-infusion').checked ? 10 : 0) + ($('g-libre').checked ? 10 : 0) + ($('g-carte').checked ? 5 : 0) + +$('g-beacon').value + +$('g-autre').value;
  const cristal = code => $('g-cristal').checked && CRISTAL.includes(R[code][0]) ? 10 : 0;
  function revente(taxe) {
    const o = { ordre: $('g-vente').value === 'ordre', taxe }, M = { P: Prix.p, H: {}, pnj: F.pnj, compact }, vus = new Map();
    return id => { if (!vus.has(id)) vus.set(id, Calc.valeur(M, id, o)); return vus.get(id); };
  }
  function reglages() {
    $('g-err').textContent = '';
    for (const [i, n] of [['g-nb', L('Nombre de minions', 'Number of minions')], ['g-autre', L('Autre bonus', 'Other bonus')]]) {
      const e = $(i), v = e.valueAsNumber, ok = v >= +e.min && v <= +e.max && Number.isInteger(v);
      e.setAttribute('aria-invalid', !ok);
      if (!ok) { if (i === 'g-autre') e.closest('details').open = true; $('g-err').textContent = L(`${n} : entre un nombre entier de ${e.min} à ${e.max}.`, `${n}: enter a whole number from ${e.min} to ${e.max}.`); return null; }
    }
    const am = [A[$('g-am1').value], A[$('g-am2').value]];
    if (am[0] && am[0] === am[1] && am[0].u) { $('g-err').textContent = L(`${am[0].nom} ne se met qu'une fois par minion : la seconde n'est pas comptée.`, `${am[0].nom} can only be used once per minion: the second one is not counted.`); am[1] = null; }
    return { am, niveau: +$('g-niveau').value, nb: +$('g-nb').value, carburant: window.CARBURANTS.find(c => c.id === $('g-carburant').value),
      bonus: vitesse(), valeur: revente(0.0125) };
  }
  const achat = id => Calc.obtenir({ P: Prix.p, J, mode: 'direct', craft: true }, id, 1).cout;
  function calculer(code, r) {
    const t = J.minions[code].t, n = Math.min(r.niveau, Math.max(...Object.keys(t))), stats = t[n];
    if (!stats?.[0]) return null;
    const o = { carburant: r.carburant, ameliorations: r.am, bonus: r.bonus + cristal(code), valeur: r.valeur };
    const niv = chaine(code).filter(x => x.t <= n), sansNiveau = niv.filter(x => !fini(x.cout)).map(x => x.t), p = Minions.produire(R[code], stats, o);
    return { code, n, p, b: Minions.bilan(p, o, niv.reduce((a, x) => a + (x.cout || 0), 0), achat), sansNiveau, manque1: !t[1] };
  }
  const jours = x => x === null ? L('Jamais', 'Never') : x < 1 ? L('Moins d’un jour', 'Less than a day') : `${nf.format(Math.ceil(x))} ${L('jour', 'day')}${Math.ceil(x) > 1 ? 's' : ''}`, partiel = x => x.sansNiveau.length || x.manque1 || x.b.sans.length;

  function gains() {
    const r = reglages();
    if (!r) return;
    const cat = $('g-cat').value, parJours = $('g-tri').value === 'jours', l = codes.filter(c => !cat || R[c][0] === cat).map(c => calculer(c, r)).filter(x => x?.p.connu);
    l.sort((a, b) => parJours ? (a.b.jours ?? Infinity) - (b.b.jours ?? Infinity) : b.b.net - a.b.net);
    const vides = codes.filter(c => (!cat || R[c][0] === cat) && !l.some(x => x.code === c)), actif = document.activeElement?.dataset?.m;
    $('g-res').innerHTML = `<table class="stack gains"><thead><tr><th>Minion</th><th>${L('Gain par jour', 'Profit per day')}${r.nb > 1 ? ` ${L('pour', 'for')} ${r.nb}` : ''}</th><th>${L('Remboursé en', 'Paid back in')}</th><th>${L('Mise de départ', 'Starting cost')}</th></tr></thead><tbody>${l.map(x => `<tr><td><button type="button" class="lien" data-m="${x.code}" aria-haspopup="dialog"><i class="mini-ic">${dessin(x.code + '_GENERATOR_1')}</i>${esc(court(x.code))} ${ROMAIN[x.n]}</button></td><td><b class="${x.b.net < 0 ? 'baisse' : 'gain'}">${coins(x.b.net * r.nb)}</b></td><td><span class="t-lib">${L('Remboursé : ', 'Paid back: ')}</span>${jours(x.b.jours)}${partiel(x) && x.b.jours !== null ? ` <small>${L('au moins', 'at least')}</small>` : ''}</td><td><span class="t-lib">${L('Mise : ', 'Cost: ')}</span>${coins(x.b.mise * r.nb)}${partiel(x) ? ` <small>${L('partiel', 'partial')}</small>` : ''}</td></tr>`).join('')}</tbody></table>${vides.length ? `<p class="releve">${L('Sans prix de vente connu :', 'No known sell price:')} ${vides.map(c => esc(court(c))).join(', ')}.</p>` : ''}`;
    if (actif) document.querySelector(`[data-m="${actif}"]`)?.focus({ preventScroll: true });
  }
  function detail(code) {
    const r = reglages(), x = r && calculer(code, r);
    if (!x) return;
    const { p, b } = x, sans = [...x.sansNiveau.map(t => `${L('le niveau', 'level')} ${ROMAIN[t]}`), ...(x.manque1 ? [L('le niveau I, qui ne se fabrique pas', 'level I, which cannot be crafted')] : []), ...b.sans.map(i => esc(nom(i)))], note = R[code][2]?.x;
    const plein = p.plein === null ? null : p.plein * 24;
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${dessin(code + '_GENERATOR_1')}${esc(J.minions[code].nom)} ${ROMAIN[x.n]}</h2><button type="button" class="petit" data-fermer>${L('Fermer', 'Close')}</button></div>
      <div class="tuiles"><div class="${b.net < 0 ? 'perte' : ''}"><span>${L('Gain par jour', 'Profit per day')}</span><b>${coins(b.net)}</b><small>${L('pour un minion', 'for one minion')}</small></div><div class="neutre"><span>${L('Remboursé en', 'Paid back in')}</span><b>${jours(b.jours)}</b></div><div class="neutre"><span>${L('Mise de départ', 'Starting cost')}</span><b>${coins(b.mise)}</b></div></div>
      <p>${L(`Une action toutes les ${nf1.format(p.action)} secondes, soit ${nf.format(p.recoltes)} récoltes par jour.`, `One action every ${nf1.format(p.action)} seconds, or ${nf.format(p.recoltes)} harvests per day.`)}${plein ? ` ${L('Stock interne plein en', 'Internal storage full in about')} ${plein < 1 ? L('moins d’une heure', 'less than an hour') : plein < 48 ? `${nf.format(plein)} ${L('heures', 'hours')}` : `${nf.format(plein / 24)} ${L('jours', 'days')}`}${L(' environ', '')}${r.am.some(a => a?.c) ? L(', avec le compacteur', ', with the compactor') : ''}.` : ''}</p>
      ${note ? `<p class="releve">${esc(note)}</p>` : ''}
      <h3>${L('Production par jour', 'Production per day')}</h3><table class="stack"><thead><tr><th>${L('Objet', 'Item')}</th><th>${L('Quantité', 'Amount')}</th><th>${L('Valeur', 'Value')}</th><th>${L('Vendu', 'Sold')}</th></tr></thead><tbody>${p.lignes.map(l => `<tr><td><a href="${lieu(l.id)}"><i class="mini-ic">${dessin(l.id)}</i>${esc(nom(l.id))}</a></td><td>${l.q < 10 ? nf2.format(l.q) : nf.format(l.q)}</td><td>${l.v ? coins(l.gain) : L('Inconnue', 'Unknown')}</td><td>${l.v ? `${l.v.via === 'pnj' ? L('à un PNJ', 'to an NPC') : L('au bazar', 'at the Bazaar')}${l.v.forme !== l.id ? `${L(', en', ', as')} ${esc(nom(l.v.forme))}` : ''}` : L('Personne n’achète au bazar', 'No buyers at the Bazaar')}</td></tr>`).join('')}</tbody></table>
      ${b.parJour ? `<p>${L(`Le carburant coûte ${coins(b.parJour)} coins par jour. Il est retiré du gain.`, `Fuel costs ${coins(b.parJour)} coins per day. It is deducted from the profit.`)}</p>` : ''}${sans.length ? `<p class="alerte">${L('Prix inconnu, donc non compté dans la mise :', 'Unknown price, so not counted in the starting cost:')} ${sans.join(', ')}.</p>` : ''}
      <p><button type="button" data-cout="${code}">${L('Voir le coût de fabrication', 'See the crafting cost')}</button></p>`;
    if (!boite.open) { boite.showModal(); boite.scrollTop = 0; }
  }

  // Emplacements
  const faits = memoire.lire('minions-faits', {}), bas = c => Math.min(...Object.keys(J.minions[c].t)), haut = c => Math.max(...Object.keys(J.minions[c].t)), limite = c => $('e-xii').checked || !window.MINIONS.xii[c] ? haut(c) : 11;
  // Un niveau I qui ne se fabrique pas (Snow, Flower) n'est pas compté ; sans lui, la suite n'est pas proposée.
  const niveauDe = c => { const v = faits[c]; return Number.isInteger(v) && v >= Math.max(1, bas(c) - 1) && v <= haut(c) ? v : 0; };
  let plan = null;
  function places() {
    const { n, chaines, bloques } = Minions.restants(J, faits, chaine, limite, (c, t) => Acces.recette(`${c}_GENERATOR_${t}`).length > 0), p = Minions.prochain(n), reste = Object.values(chaines).reduce((a, l) => a + l.length, 0);
    plan = p === null ? null : Minions.moinsCher(chaines, p - n);
    $('e-res').innerHTML = `<div class="tuiles"><div class="neutre"><span>${L('Minions différents', 'Unique minions')}</span><b>${n}</b></div><div class="neutre"><span>${L('Emplacements', 'Slots')}</span><b>${Minions.emplacements(n)}</b><small>${L("sans les bonus d'Elizabeth", "without Elizabeth's bonuses")}</small></div>${p === null ? '' : `<div class="neutre"><span>${L('Prochain emplacement', 'Next slot')}</span><b>${L(`${p - n} à fabriquer`, `${p - n} to craft`)}</b><small>${L(`au total de ${p}`, `at ${p} in total`)}</small></div>${plan ? `<div><span>${L('Coût le plus bas', 'Lowest cost')}</span><b>${coins(plan.total)}</b></div>` : ''}`}</div>
      ${p === null ? L('<p>Tu as tous les emplacements gagnés par fabrication.</p>', '<p>You have every slot earned by crafting.</p>') : !plan ? L(`<p>Il ne reste pas assez de niveaux avec un prix connu (${reste} niveaux restants).</p>`, `<p>There are not enough levels left with a known price (${reste} levels left).</p>`) : `<h2>${L('À fabriquer ensuite', 'Craft next')}</h2><table class="stack"><thead><tr><th>Minion</th><th>${L('Niveaux', 'Levels')}</th><th>${L('Coût', 'Cost')}</th><th>${L('Il te faut', 'You need')}</th></tr></thead><tbody>${plan.l.map(x => { const de = Math.max(niveauDe(x.code), bas(x.code) - 1), req = de ? '' : J.req[`${x.code}_GENERATOR_1`]; return `<tr><td><button type="button" class="lien" data-cout="${x.code}" data-de="${de}" data-a="${de + x.n}">${esc(court(x.code))}</button></td><td>${ROMAIN[de + 1]}${x.n > 1 ? L(' à ', ' to ') + ROMAIN[de + x.n] : ''}</td><td>${coins(x.cout)}</td><td>${de ? `${L('ton', 'your')} ${esc(court(x.code))} ${ROMAIN[de]}` : req ? esc(req) : L('rien de particulier', 'nothing special')}</td></tr>`; }).join('')}</tbody></table>
      <p class="d-note"><b>${L('Pourquoi ces niveaux ?', 'Why these levels?')}</b> ${L(`Chaque niveau jamais fabriqué compte pour un. Parmi les ${reste} qu'il te reste avec un prix connu, ceux-ci forment le total le moins cher pour atteindre ${p}.`, `Every level you never crafted counts as one. Among the ${reste} left with a known price, these make the cheapest total to reach ${p}.`)}</p>
      <p><button type="button" class="fort" data-fait>${L("C'est fait, passer au suivant", 'Done, go to the next one')}</button></p>
      ${bloques.length ? `<details class="mod"><summary>${L(`Laissés de côté : ${bloques.length} minion${bloques.length > 1 ? 's' : ''} dont la recette n’est pas débloquée`, `Left out: ${bloques.length} minion${bloques.length > 1 ? 's' : ''} whose recipe is not unlocked`)}</summary><ul>${bloques.map(([c, t]) => `<li>${esc(court(c))} ${ROMAIN[t]} : ${esc((J.req[`${c}_GENERATOR_${t}`] || '').split(' & ').map(x => x + Acces.dire(x)).join(' & '))}</li>`).join('')}</ul></details>` : ''}
      <p class="releve">${L("Les conditions des recettes (collection, slayer, HotM, réputation) sont vérifiées seulement si ton profil a été lu dans Mon parcours. Le calcul suppose que tu as encore ton minion du niveau précédent : sinon, il faut le refaire. Elizabeth, au Hub, offre jusqu'à 5 emplacements de plus. Le jeu annonce 33 emplacements au maximum ; nos sources en expliquent 32.", 'Recipe requirements (collection, Slayer, HotM, reputation) are only checked if your profile was read in My path. The calculation assumes you still have the minion of the previous level: if not, you must craft it again. Elizabeth, in the Hub, offers up to 5 more slots. The game says 33 slots at most; our sources account for 32.')}</p>`}`;
  }
  function liste() {
    const q = $('e-q').value.trim().toLowerCase();
    $('e-liste').innerHTML = codes.filter(c => court(c).toLowerCase().includes(q)).map(c => `<label>${esc(court(c))}<select data-n="${c}">${opt(0, L('Aucun', 'None'))}${bas(c) > 1 ? opt(1, L('I, obtenu', 'I, obtained')) : ''}${Object.keys(J.minions[c].t).map(t => opt(t, ROMAIN[t])).join('')}</select></label>`).join('') || L('<p>Aucun minion ne porte ce nom.</p>', '<p>No minion has this name.</p>');
    for (const e of $('e-liste').querySelectorAll('select')) e.value = niveauDe(e.dataset.n);
  }
  $('e-tous').insertAdjacentHTML('beforeend', opt(0, L('Aucun', 'None')) + ROMAIN.slice(1, 12).map((x, i) => opt(i + 1, x)).join(''));
  const garder = () => { memoire.ecrire('minions-faits', faits); places(); };

  // Que poser ? Chaque champ se remplit à la main ou d'après ce qui est déjà enregistré (« auto » : le champ suit alors le profil).
  const ARGENT = ['m-bourse', 'm-banque', 'm-autre', 'm-plafond'], CHAMPS = ['m-total', 'm-pris', 'm-carburant', 'm-taxe', ...ARGENT];
  const garde = { v: {}, auto: {}, reserve: [], ...memoire.lire('minions-choix', {}) }, noterChoix = () => memoire.ecrire('minions-choix', garde);
  garde.reserve = (Array.isArray(garde.reserve) ? garde.reserve : []).filter(x => J.minions[x?.code]);
  for (const i of CHAMPS) if (garde.v[i] !== undefined) $(i).value = garde.v[i];
  function remplir(tout) {
    const g = memoire.lire('profil', null), r = g?.r, n = Minions.restants(J, faits, () => []).n, lu = { 'm-bourse': r?.bourse, 'm-banque': r?.banque, 'm-total': n ? Math.min(Minions.MAXIMUM, Minions.emplacements(n)) : null };
    for (const [i, x] of Object.entries(lu)) if (fini(x) && (tout || garde.auto[i] || !(i in garde.v))) { $(i).value = i === 'm-total' ? x : nf.format(Math.floor(x)); garde.v[i] = $(i).value; garde.auto[i] = 1; }
    noterChoix();
    const jour = g?.t ? new Date(g.t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '', l = [], a = i => garde.auto[i] && fini(lu[i]);
    const argent = [a('m-bourse') && L('argent sur toi', 'coins in your purse'), a('m-banque') && L('argent en banque', 'coins in the bank')].filter(Boolean);
    if (argent.length) l.push(L(`Repris de ton profil, lu le ${jour} : ${argent.join(', ')}.`, `Taken from your profile, read on ${jour}: ${argent.join(', ')}.`));
    if (a('m-total')) l.push(L("Total d'emplacements : d'après les minions de l'onglet Emplacements, sans ceux d'Elizabeth.", "Total slots: from the minions in the Slots tab, without Elizabeth's."));
    if (!r) l.push(L('Ton argent : aucun profil lu.', 'Your coins: no profile read.') + (SERVEUR ? ` <a href="parcours.html">${L('Lire mon profil', 'Read my profile')}</a>` : ''));
    else if (!fini(r.bourse) || !fini(r.banque)) l.push(L(`Absent de ton profil : ${[!fini(r.bourse) && 'argent sur toi', !fini(r.banque) && 'banque'].filter(Boolean).join(', ')}.`, `Missing from your profile: ${[!fini(r.bourse) && 'purse', !fini(r.banque) && 'bank'].filter(Boolean).join(', ')}.`));
    if (!n) l.push(L("Total d'emplacements : aucun minion noté dans l'onglet Emplacements.", 'Total slots: no minion noted in the Slots tab.'));
    l.push(L("À saisir toi-même : les emplacements occupés et les minions en réserve, ton profil ne les donne pas.", 'Fill in yourself: slots in use and minions you own, your profile does not give them.'));
    $('m-source').innerHTML = l.join(' '); $('m-auto').disabled = !Object.values(lu).some(fini);
  }
  function reserve() {
    $('m-reserve').innerHTML = garde.reserve.map((x, i) => { const o = (v, t, c) => `<option value="${v}"${v === c ? ' selected' : ''}>${esc(t)}</option>`; return `<div class="mc-r"><label>Minion<select data-r="${i}" data-k="code">${codes.map(c => o(c, court(c), x.code)).join('')}</select></label><label>${L('Niveau', 'Level')}<select data-r="${i}" data-k="t">${Array.from({ length: haut(x.code) }, (_, k) => o(k + 1, ROMAIN[k + 1], x.t)).join('')}</select></label><label>${L('Nombre', 'Amount')}<input data-r="${i}" data-k="nb" type="number" inputmode="numeric" min="1" max="33" value="${esc(x.nb)}" aria-describedby="m-err"></label><button type="button" class="petit" data-oter="${i}">${L('Retirer', 'Remove')}</button></div>`; }).join('');
  }
  const CHOIX = {
    max: [L('Coût maximal', 'Highest cost'), L('Le plus gros gain par jour, sans regarder la dépense.', 'The highest profit per day, whatever it costs.')],
    min: [L('Coût minimal', 'Lowest cost'), L('Le moins cher pour remplir tous tes emplacements avec des minions qui rapportent.', 'The cheapest way to fill every slot with minions that earn coins.')],
    equilibre: [L('Équilibré', 'Balanced'), L('On dépense plus seulement si chaque coin ajouté est remboursé en 7 jours au plus.', 'Spends more only if each extra coin pays for itself within 7 days.')],
    budget: [L('Selon ton budget', 'For your budget'), L('Le plus gros gain trouvé sans dépasser ton budget.', 'The highest profit found without going over your budget.')],
  };
  function saisie() {
    const e = [], dire = (i, t) => { e.push(t); $(i).setAttribute('aria-invalid', true); }; for (const i of CHAMPS) $(i).removeAttribute('aria-invalid');
    const brut = i => $(i).validity.badInput ? 'x' : $(i).value, p = Minions.libres(brut('m-total'), brut('m-pris')), taxe = $('m-taxe').valueAsNumber, m = {};
    const vide = p.err === 'total' && brut('m-total') === '';
    if (vide) e.push(L("Indique ton nombre total d'emplacements : en jeu, il est écrit dans le menu des minions fabriqués.", 'Enter your total number of slots: in game, it is written in the crafted minions menu.'));
    else if (p.err === 'total') dire('m-total', L(`Emplacements au total : un nombre entier de 1 à ${Minions.MAXIMUM}.`, `Total slots: a whole number from 1 to ${Minions.MAXIMUM}.`));
    if (p.err === 'pris') dire('m-pris', L('Emplacements occupés : un nombre entier, pas plus que le total.', 'Slots in use: a whole number, no more than the total.'));
    if (p.err === 'plein') dire('m-pris', L("Tous tes emplacements sont occupés : rien à poser. L'onglet Emplacements dit comment en gagner un.", 'All your slots are in use: nothing to place. The Slots tab shows how to earn one.'));
    if (!(taxe >= 0 && taxe <= 10)) dire('m-taxe', L('Taxe : un nombre de 0 à 10.', 'Tax: a number from 0 to 10.'));
    for (const i of ARGENT) { m[i] = $(i).value.trim() ? lireMontant($(i).value) : 0; if (m[i] === null) dire(i, L(`Montant illisible : « ${$(i).value} ». Écris par exemple 1,5M ou 200k.`, `Unreadable amount: "${$(i).value}". Write for example 1.5M or 200k.`)); }
    const total = garde.reserve.reduce((a, x) => a + (Number.isInteger(+x.nb) && +x.nb > 0 ? +x.nb : NaN), 0);
    if (!(total <= Minions.MAXIMUM)) e.push(L(`Minions en réserve : des nombres entiers, ${Minions.MAXIMUM} au plus en tout.`, `Minions you own: whole numbers, ${Minions.MAXIMUM} at most in total.`));
    $('m-err').textContent = e.join(' ');
    return e.length ? null : { places: p.n, taxe: taxe / 100, budget: m['m-plafond'] || m['m-bourse'] + m['m-banque'] + m['m-autre'] };
  }
  const nomNiveau = ([c, t]) => `${esc(court(c))} ${ROMAIN[t]}`;
  function carteChoix(k, x, s, r, copie) {
    const [titre, regle] = CHOIX[k], tete = `<h3>${titre}</h3><p class="mc-d">${regle}</p>`;
    if (!x) return `<section class="mc vide">${tete}<p>${L("Saisis ton argent ou un budget maximum pour voir ce choix.", 'Enter your coins or a maximum budget to see this choice.')}</p></section>`;
    const court2 = k === 'budget' && r.manque > 0 ? `<p class="alerte">${L(`Il te manque ${coins(r.manque)} coins pour remplir tes ${s.places} emplacements, même au moins cher.`, `You are ${coins(r.manque)} coins short of filling your ${s.places} slots, even at the lowest cost.`)} ${x.groupes.length ? L(`Voici de quoi en remplir ${x.groupes.reduce((a, g) => a + g.n, 0)}.`, `Here is what fills ${x.groupes.reduce((a, g) => a + g.n, 0)}.`) : L("Ton budget ne suffit pour aucun minion.", 'Your budget is not enough for any minion.')}</p>` : '';
    if (!x.groupes.length) return `<section class="mc">${tete}${court2}</section>`;
    const sat = Minions.satures(x.lignes, Prix.p, s.taxe), mince = x.achats.filter(a => !a.profond).map(a => esc(nom(a.id)));
    const groupe = g => {
      const req = [...new Set(Array.from({ length: g.t - g.de }, (_, i) => J.req[`${g.code}_GENERATOR_${g.de + i + 1}`]).filter(Boolean).flatMap(y => y.split(' & ')))], neuf = g.de < bas(g.code), n = `${esc(court(g.code))} ${ROMAIN[g.t]}`, xii = g.t === 12 && g.de < 12 && window.MINIONS.xii[g.code];
      return `<li><i class="mini-ic">${dessin(g.code + '_GENERATOR_1')}</i><div><b>${g.n} × ${g.t > g.de ? `<button type="button" class="lien" data-cout="${g.code}" data-de="${g.de}" data-a="${g.t}" data-nb="${g.n}">${n}</button>` : n}</b>
        <small>${neuf ? '' : g.t > g.de ? L(`À monter depuis ton niveau ${ROMAIN[g.de]}. `, `Upgrade from your level ${ROMAIN[g.de]}. `) : L('Déjà à toi. ', 'You already own it. ')}${coins(g.p.brut - (g.c?.h ? achat(g.c.id) * 24 / g.c.h : 0))} ${L('par jour chacun', 'per day each')}</small>
        <small><b>${L('Carburant', 'Fuel')}</b> ${g.c ? esc(g.c.nom) + (g.c.h ? ` (${duree(g.c.h)})` : '') : L('aucun', 'none')}</small><small><b>${L('Améliorations', 'Upgrades')}</b> ${g.am.length ? g.am.map(a => esc(a.nom)).join(' + ') : L('aucune', 'none')}</small>${req.length ? `<small><b>${L('Il te faut', 'You need')}</b> ${req.map(y => esc(y) + Acces.dire(y)).join(', ')}</small>` : ''}${xii ? `<small>${L('Niveau XII chez', 'Level XII from')} ${esc(xii.pnj.join(L(' ou ', ' or ')))}</small>` : ''}</div></li>`;
    };
    return `<section class="mc">${tete}${court2}<dl><div><dt>${L('Coût total', 'Total cost')}</dt><dd>${coins(x.cout)}</dd></div><div><dt>${L('Gain par jour', 'Profit per day')}</dt><dd class="gain">${coins(x.net)}</dd></div><div><dt>${L('Remboursé en', 'Paid back in')}</dt><dd>${x.cout ? jours(x.jours) : L('Rien à payer', 'Nothing to pay')}</dd></div></dl>
      ${copie ? `<p><b>${L(`Même résultat que « ${CHOIX[copie][0]} ».`, `Same result as "${CHOIX[copie][0]}".`)}</b></p>` : ''}<ul class="mc-l">${x.groupes.map(groupe).join('')}</ul>
      ${x.jour ? `<p class="releve">${L(`Carburant à renouveler : ${coins(x.jour)} par jour, déjà retiré du gain. En plus du coût total.`, `Fuel to refill: ${coins(x.jour)} per day, already deducted from the profit. On top of the total cost.`)}</p>` : ''}
      ${sat.length ? `<p class="alerte">${L('Tu vendrais plus de 20 % de ce que le bazar échange par jour, le prix risque de baisser :', 'You would sell over 20% of what the Bazaar trades per day, so the price may drop:')} ${sat.map(i => esc(nom(i))).join(', ')}.</p>` : ''}${mince.length ? `<p class="alerte">${L("Pas assez d'offres visibles au bazar, le vrai coût sera plus haut :", 'Not enough visible Bazaar offers, the real cost will be higher:')} ${mince.join(', ')}.</p>` : ''}
      <details data-d="${k}-achats"><summary>${L("Liste d'achats", 'Shopping list')}</summary>${x.achats.length ? `<ul class="mc-a">${x.achats.map(a => `<li><span>${nf.format(a.q)} × ${esc(nom(a.id))}${a.via === 'craft' ? ` <small>${L('à fabriquer', 'to craft')}</small>` : a.via === 'pnj' && a.id !== 'SKYBLOCK_COIN' ? ` <small>${L('chez un PNJ', 'from an NPC')}</small>` : ''}</span><b>${coins(a.cout)}</b></li>`).join('')}</ul>` : `<p>${L('Rien à acheter.', 'Nothing to buy.')}</p>`}</details>
      <details data-d="${k}-gain"><summary>${L("D'où vient le gain", 'Where the profit comes from')}</summary><ul class="mc-a">${x.lignes.map(y => `<li><span>${esc(nom(y.id))} <small>${y.v.via === 'pnj' ? L('vendu à un PNJ', 'sold to an NPC') : L('vendu au bazar', 'sold at the Bazaar')}${y.v.forme !== y.id ? `${L(', en', ', as')} ${esc(nom(y.v.forme))}` : ''}</small></span><b>${coins(y.gain)}</b></li>`).join('')}</ul></details></section>`;
  }
  function choix() {
    const s = saisie(); if (!s) { $('m-res').innerHTML = ''; return; }
    const C = { P: Prix.p, J, mode: 'direct', craft: true }, bonus = vitesse(), r = Minions.quoiPoser({ J, R, carburants: window.CARBURANTS.filter(c => !c.h || $('m-carburant').value === 'tous'), ameliorations: Object.values(A), bonus: c => bonus + cristal(c), valeur: revente(s.taxe), places: s.places, budget: s.budget, reserve: garde.reserve.map(x => ({ ...x, nb: +x.nb })),
      minion: (c, de, a, n) => Calc.minion(C, c, de, a, n), obtenir: (id, q) => Calc.obtenir(C, id, q), bloque: (c, t) => Acces.recette(`${c}_GENERATOR_${t}`).length > 0 });
    const ouverts = [...document.querySelectorAll('#m-res details[open]')].map(d => d.dataset.d), signe = x => x && JSON.stringify(x.groupes.map(g => [g.n, g.code, g.de, g.t, g.c?.id, g.am.map(a => a.id)])), ordre = ['max', 'min', 'equilibre', 'budget'], x = r.exclus;
    const cotes = [[x.niveaux.length, L("Prix d'achat inconnu, donc pas proposés :", 'Unknown buy price, so not suggested:'), () => x.niveaux.map(nomNiveau)], [x.objets.length, L('Carburants ou améliorations sans prix connu :', 'Fuels or upgrades with no known price:'), () => x.objets.map(i => esc([...window.CARBURANTS, ...Object.values(A)].find(c => c.id === i)?.nom || nom(i)))],
      [x.vente.length, L('Prix de vente inconnu :', 'Unknown sell price:'), () => x.vente.map(c => esc(court(c)))], [x.depart.length, L('Niveau I impossible à fabriquer, à ajouter toi-même si tu les as :', 'Level I cannot be crafted, add them yourself if you own them:'), () => x.depart.map(c => esc(court(c)))],
      [x.bloques.length, L("Recette pas débloquée d'après ton profil :", 'Recipe not unlocked according to your profile:'), () => x.bloques.map(nomNiveau)], [x.reserve.length, L('Tes minions en réserve sans prix connu :', 'Minions you own with no known price:'), () => [...new Set(x.reserve)].map(c => esc(court(c)))]].filter(y => y[0]);
    $('m-res').innerHTML = `<p class="mc-t">${L(`<b>${s.places} emplacement${s.places > 1 ? 's' : ''}</b> à remplir`, `<b>${s.places} slot${s.places > 1 ? 's' : ''}</b> to fill`)}${s.budget > 0 ? L(`, budget de <b>${coins(s.budget)}</b>`, `, with a budget of <b>${coins(s.budget)}</b>`) : ''}. ${$('g-vente').value === 'ordre' ? L('Récoltes vendues par offre de vente', 'Harvests sold with sell orders') : L('Récoltes vendues tout de suite', 'Harvests sold instantly')}${bonus ? L(`, vitesse + ${bonus} %`, `, +${bonus}% speed`) : ''}${$('g-cristal').checked ? L(', cristaux compris', ', crystals included') : ''}.</p>
      ${r.max ? `<div class="mc-4">${ordre.map((k, i) => carteChoix(k, r[k], s, r, ordre.slice(0, i).find(y => r[k]?.groupes.length && signe(r[y]) === signe(r[k])))).join('')}</div>` : `<p class="alerte">${L('Aucun minion avec un prix connu : rien à proposer pour le moment.', 'No minion with a known price: nothing to suggest right now.')}</p>`}
      ${cotes.length ? `<details class="mod" data-d="cotes"><summary>${L('Laissés de côté', 'Left out')}</summary><ul>${cotes.map(([, t, f]) => `<li>${t} ${f().join(', ')}.</li>`).join('')}</ul></details>` : ''}`;
    for (const d of document.querySelectorAll('#m-res details')) d.open = ouverts.includes(d.dataset.d);
  }
  let attente; const bientot = () => { noterChoix(); clearTimeout(attente); attente = setTimeout(choix, 250); };
  for (const i of CHAMPS) $(i).addEventListener('input', () => { garde.v[i] = $(i).value; delete garde.auto[i]; bientot(); });
  $('m-auto').addEventListener('click', () => { remplir(true); choix(); });
  $('m-ajout').addEventListener('click', () => { garde.reserve.push({ code: 'WHEAT', t: 1, nb: 1 }); reserve(); bientot(); $('m-reserve').lastElementChild.querySelector('select').focus(); });
  $('m-reserve').addEventListener('input', e => { const { r: i, k } = e.target.dataset, x = garde.reserve[i]; if (!x) return; x[k] = k === 't' ? +e.target.value : e.target.value; if (k === 'code') { x.t = Math.min(x.t, haut(x.code)); reserve(); $('m-reserve').children[i].querySelector('select').focus(); } bientot(); });
  $('m-reserve').addEventListener('click', e => { const b = e.target.closest('[data-oter]'); if (b) { garde.reserve.splice(+b.dataset.oter, 1); reserve(); bientot(); $('m-ajout').focus(); } });
  if (garde.reserve.length) $('m-stock').open = true;
  reserve();
  function rendu() { if (partie === 'gains') gains(); else if (partie === 'places') { places(); liste(); } else if (partie === 'choix') choix(); }
  // #cout/SNOW ouvre le coût d'un minion (liens des pages guides/).
  function aller(p, ecrire = true) {
    const [q, code] = p.split('/'); p = q;
    if (window.JEU.minions[code] && $('mi').value !== code) { $('mi').value = code; $('mi').dispatchEvent(new Event('input', { bubbles: true })); }
    partie = ['cout', 'gains', 'places', 'choix'].includes(p) ? p : 'cout';
    for (const x of ['cout', 'gains', 'places', 'choix']) $('p-' + x).hidden = x !== partie;
    document.querySelectorAll('#parties [data-partie]').forEach(b => b.setAttribute('aria-pressed', b.dataset.partie === partie));
    if (ecrire) { memoire.ecrire('minions-partie', partie); history.replaceState(null, '', '#' + partie); }
    if (partie === 'choix') remplir(false);
    document.dispatchEvent(new Event('partie')); rendu();
  }
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s);
    let b;
    if (b = q('#parties [data-partie]')) aller(b.dataset.partie);
    else if (b = q('[data-m]')) detail(b.dataset.m);
    else if (e.target === boite || q('[data-fermer]')) boite.close();
    else if (b = q('[data-cout]')) {
      if (boite.open) boite.close();
      const c = b.dataset.cout, mettre = (i, v) => { $(i).value = v; $(i).dispatchEvent(new Event('input', { bubbles: true })); };
      aller('cout'); mettre('mi', c); mettre('de', b.dataset.de ?? bas(c) - 1); mettre('a', b.dataset.a ?? Math.min(+$('g-niveau').value, haut(c))); if (b.dataset.nb) mettre('nb', b.dataset.nb);
      $('mi').focus(); scrollTo(0, 0);
    } else if (q('[data-fait]') && plan) { for (const x of plan.l) faits[x.code] = Math.max(niveauDe(x.code), bas(x.code) - 1) + x.n; garder(); liste(); scrollTo(0, 0); }
  });
  $('e-liste').addEventListener('change', e => { if (e.target.dataset.n) { faits[e.target.dataset.n] = +e.target.value; garder(); } });
  $('e-tous').addEventListener('change', () => { const v = $('e-tous').value; if (v === '') return; for (const c of codes) faits[c] = Math.min(+v, haut(c)); $('e-tous').value = ''; garder(); liste(); });
  $('e-q').addEventListener('input', liste);
  for (const f of ['g-form', 'e-form', 'm-form']) $(f).addEventListener('submit', e => e.preventDefault());

  souvenir('minions-gains', ['g-niveau', 'g-carburant', 'g-am1', 'g-am2', 'g-vente', 'g-tri', 'g-cat', 'g-nb', 'g-infusion', 'g-libre', 'g-carte', 'g-cristal', 'g-beacon', 'g-autre', 'e-xii'], rendu);
  document.addEventListener('prix', rendu);
  addEventListener('hashchange', () => aller(location.hash.slice(1), false));
  aller(location.hash.slice(1) || memoire.lire('minions-partie', 'cout'), false);
}
