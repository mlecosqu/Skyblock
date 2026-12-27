// Page « Minions », parties « Gains » et « Emplacements », et choix de la partie. Calculs : assets/minions-calc.js. Récoltes : data/recoltes.js.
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
  function reglages() {
    $('g-err').textContent = '';
    for (const [i, n] of [['g-nb', L('Nombre de minions', 'Number of minions')], ['g-autre', L('Autre bonus', 'Other bonus')]]) {
      const e = $(i), v = e.valueAsNumber, ok = v >= +e.min && v <= +e.max && Number.isInteger(v);
      e.setAttribute('aria-invalid', !ok);
      if (!ok) { if (i === 'g-autre') e.closest('details').open = true; $('g-err').textContent = L(`${n} : entre un nombre entier de ${e.min} à ${e.max}.`, `${n}: enter a whole number from ${e.min} to ${e.max}.`); return null; }
    }
    const am = [A[$('g-am1').value], A[$('g-am2').value]];
    if (am[0] && am[0] === am[1] && am[0].u) { $('g-err').textContent = L(`${am[0].nom} ne se met qu'une fois par minion : la seconde n'est pas comptée.`, `${am[0].nom} can only be used once per minion: the second one is not counted.`); am[1] = null; }
    const o = { ordre: $('g-vente').value === 'ordre', taxe: 0.0125 }, M = { P: Prix.p, H: {}, pnj: F.pnj, compact }, vus = new Map();
    return { am, niveau: +$('g-niveau').value, nb: +$('g-nb').value, carburant: window.CARBURANTS.find(c => c.id === $('g-carburant').value),
      bonus: ($('g-infusion').checked ? 10 : 0) + ($('g-libre').checked ? 10 : 0) + ($('g-carte').checked ? 5 : 0) + +$('g-beacon').value + +$('g-autre').value,
      valeur: id => { if (!vus.has(id)) vus.set(id, Calc.valeur(M, id, o)); return vus.get(id); } };
  }
  const achat = id => Calc.obtenir({ P: Prix.p, J, mode: 'direct', craft: true }, id, 1).cout;
  function calculer(code, r) {
    const t = J.minions[code].t, n = Math.min(r.niveau, Math.max(...Object.keys(t))), stats = t[n];
    if (!stats?.[0]) return null;
    const o = { carburant: r.carburant, ameliorations: r.am, bonus: r.bonus + ($('g-cristal').checked && CRISTAL.includes(R[code][0]) ? 10 : 0), valeur: r.valeur };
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

  function rendu() { if (partie === 'gains') gains(); else if (partie === 'places') { places(); liste(); } }
  // #cout/SNOW ouvre le coût d'un minion (liens des pages guides/).
  function aller(p, ecrire = true) {
    const [q, code] = p.split('/'); p = q;
    if (window.JEU.minions[code] && $('mi').value !== code) { $('mi').value = code; $('mi').dispatchEvent(new Event('input', { bubbles: true })); }
    partie = ['cout', 'gains', 'places'].includes(p) ? p : 'cout';
    for (const x of ['cout', 'gains', 'places']) $('p-' + x).hidden = x !== partie;
    document.querySelectorAll('#parties [data-partie]').forEach(b => b.setAttribute('aria-pressed', b.dataset.partie === partie));
    if (ecrire) { memoire.ecrire('minions-partie', partie); history.replaceState(null, '', '#' + partie); }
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
      aller('cout'); mettre('mi', c); mettre('de', b.dataset.de ?? bas(c) - 1); mettre('a', b.dataset.a ?? Math.min(+$('g-niveau').value, haut(c)));
      $('mi').focus(); scrollTo(0, 0);
    } else if (q('[data-fait]') && plan) { for (const x of plan.l) faits[x.code] = Math.max(niveauDe(x.code), bas(x.code) - 1) + x.n; garder(); liste(); scrollTo(0, 0); }
  });
  $('e-liste').addEventListener('change', e => { if (e.target.dataset.n) { faits[e.target.dataset.n] = +e.target.value; garder(); } });
  $('e-tous').addEventListener('change', () => { const v = $('e-tous').value; if (v === '') return; for (const c of codes) faits[c] = Math.min(+v, haut(c)); $('e-tous').value = ''; garder(); liste(); });
  $('e-q').addEventListener('input', liste);
  for (const f of ['g-form', 'e-form']) $(f).addEventListener('submit', e => e.preventDefault());

  souvenir('minions-gains', ['g-niveau', 'g-carburant', 'g-am1', 'g-am2', 'g-vente', 'g-tri', 'g-cat', 'g-nb', 'g-infusion', 'g-libre', 'g-carte', 'g-cristal', 'g-beacon', 'g-autre', 'e-xii'], rendu);
  document.addEventListener('prix', rendu);
  addEventListener('hashchange', () => aller(location.hash.slice(1), false));
  aller(location.hash.slice(1) || memoire.lire('minions-partie', 'cout'), false);
}
