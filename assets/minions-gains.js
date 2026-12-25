// Page « Minions », parties « Gains » et « Emplacements », et choix de la partie. Calculs : assets/minions-calc.js. Récoltes : data/recoltes.js.
{
  const J = window.JEU, R = window.RECOLTES, A = window.AMELIORATIONS, F = window.FLIPS, compact = Calc.compacter(F.recettes), boite = $('fiche');
  const nom = i => J.noms[i] || F.noms?.[i] || i, court = c => J.minions[c].nom.replace(/ Minion$/, ''), fini = Number.isFinite, codes = Object.keys(J.minions), ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  for (const k in A) A[k].id = k;
  const opt = (v, t) => `<option value="${v}">${esc(t)}</option>`;
  const duree = h => !h ? 'illimité' : h < 24 ? `${h} h` : `${nf1.format(h / 24)} j`;
  $('g-niveau').innerHTML = ROMAIN.slice(1).map((r, i) => opt(i + 1, i === 11 ? 'XII, sinon XI' : r)).join(''); $('g-niveau').value = 11;
  $('g-carburant').innerHTML = opt('', 'Aucun') + window.CARBURANTS.map(c => opt(c.id, `${c.nom}, ${c.x > 1 ? 'objets x' + c.x : '+ ' + c.v + ' %'}, ${duree(c.h)}`)).join(''); $('g-carburant').value = 'ENCHANTED_LAVA_BUCKET';
  for (const i of ['g-am1', 'g-am2']) $(i).innerHTML = opt('', 'Aucune') + Object.values(A).map(a => opt(a.id, a.nom + (a.v ? `, + ${a.v} %` : ''))).join('');
  $('g-am1').value = 'SUPER_COMPACTOR_3000'; $('g-am2').value = 'DIAMOND_SPREADING';
  $('g-cat').insertAdjacentHTML('beforeend', [...new Set(codes.map(c => R[c][0]))].map(c => opt(c, c)).join(''));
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
    for (const [i, n] of [['g-nb', 'Nombre de minions'], ['g-autre', 'Autre bonus']]) {
      const e = $(i), v = e.valueAsNumber, ok = v >= +e.min && v <= +e.max && Number.isInteger(v);
      e.setAttribute('aria-invalid', !ok);
      if (!ok) { if (i === 'g-autre') e.closest('details').open = true; $('g-err').textContent = `${n} : entre un nombre entier de ${e.min} à ${e.max}.`; return null; }
    }
    const am = [A[$('g-am1').value], A[$('g-am2').value]];
    if (am[0] && am[0] === am[1] && am[0].u) { $('g-err').textContent = `${am[0].nom} ne se met qu'une fois par minion : la seconde n'est pas comptée.`; am[1] = null; }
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
  const jours = x => x === null ? 'Jamais' : x < 1 ? 'Moins d’un jour' : `${nf.format(Math.ceil(x))} jour${Math.ceil(x) > 1 ? 's' : ''}`, partiel = x => x.sansNiveau.length || x.manque1 || x.b.sans.length;

  function gains() {
    const r = reglages();
    if (!r) return;
    const cat = $('g-cat').value, parJours = $('g-tri').value === 'jours', l = codes.filter(c => !cat || R[c][0] === cat).map(c => calculer(c, r)).filter(x => x?.p.connu);
    l.sort((a, b) => parJours ? (a.b.jours ?? Infinity) - (b.b.jours ?? Infinity) : b.b.net - a.b.net);
    const vides = codes.filter(c => (!cat || R[c][0] === cat) && !l.some(x => x.code === c)), actif = document.activeElement?.dataset?.m;
    $('g-res').innerHTML = `<table class="stack gains"><thead><tr><th>Minion</th><th>Gain par jour${r.nb > 1 ? ` pour ${r.nb}` : ''}</th><th>Remboursé en</th><th>Mise de départ</th></tr></thead><tbody>${l.map(x => `<tr><td><button type="button" class="lien" data-m="${x.code}" aria-haspopup="dialog"><i class="mini-ic">${dessin(x.code + '_GENERATOR_1')}</i>${esc(court(x.code))} ${ROMAIN[x.n]}</button></td><td><b class="${x.b.net < 0 ? 'baisse' : 'gain'}">${coins(x.b.net * r.nb)}</b></td><td><span class="t-lib">Remboursé : </span>${jours(x.b.jours)}${partiel(x) && x.b.jours !== null ? ' <small>au moins</small>' : ''}</td><td><span class="t-lib">Mise : </span>${coins(x.b.mise * r.nb)}${partiel(x) ? ' <small>partiel</small>' : ''}</td></tr>`).join('')}</tbody></table>${vides.length ? `<p class="releve">Sans prix de vente connu : ${vides.map(c => esc(court(c))).join(', ')}.</p>` : ''}`;
    if (actif) document.querySelector(`[data-m="${actif}"]`)?.focus({ preventScroll: true });
  }
  function detail(code) {
    const r = reglages(), x = r && calculer(code, r);
    if (!x) return;
    const { p, b } = x, sans = [...x.sansNiveau.map(t => `le niveau ${ROMAIN[t]}`), ...(x.manque1 ? ['le niveau I, qui ne se fabrique pas'] : []), ...b.sans.map(i => esc(nom(i)))], note = R[code][2]?.x;
    const plein = p.plein === null ? null : p.plein * 24;
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${dessin(code + '_GENERATOR_1')}${esc(J.minions[code].nom)} ${ROMAIN[x.n]}</h2><button type="button" class="petit" data-fermer>Fermer</button></div>
      <div class="tuiles"><div class="${b.net < 0 ? 'perte' : ''}"><span>Gain par jour</span><b>${coins(b.net)}</b><small>pour un minion</small></div><div class="neutre"><span>Remboursé en</span><b>${jours(b.jours)}</b></div><div class="neutre"><span>Mise de départ</span><b>${coins(b.mise)}</b></div></div>
      <p>Une action toutes les ${nf1.format(p.action)} secondes, soit ${nf.format(p.recoltes)} récoltes par jour.${plein ? ` Stock interne plein en ${plein < 1 ? 'moins d’une heure' : plein < 48 ? `${nf.format(plein)} heures` : `${nf.format(plein / 24)} jours`} environ${r.am.some(a => a?.c) ? ', avec le compacteur' : ''}.` : ''}</p>
      ${note ? `<p class="releve">${esc(note)}</p>` : ''}
      <h3>Production par jour</h3><table class="stack"><thead><tr><th>Objet</th><th>Quantité</th><th>Valeur</th><th>Vendu</th></tr></thead><tbody>${p.lignes.map(l => `<tr><td><a href="${lieu(l.id)}"><i class="mini-ic">${dessin(l.id)}</i>${esc(nom(l.id))}</a></td><td>${l.q < 10 ? nf2.format(l.q) : nf.format(l.q)}</td><td>${l.v ? coins(l.gain) : 'Inconnue'}</td><td>${l.v ? `${l.v.via === 'pnj' ? 'à un PNJ' : 'au bazar'}${l.v.forme !== l.id ? `, en ${esc(nom(l.v.forme))}` : ''}` : 'Personne n’achète au bazar'}</td></tr>`).join('')}</tbody></table>
      ${b.parJour ? `<p>Le carburant coûte ${coins(b.parJour)} coins par jour. Il est retiré du gain.</p>` : ''}${sans.length ? `<p class="alerte">Prix inconnu, donc non compté dans la mise : ${sans.join(', ')}.</p>` : ''}
      <p><button type="button" data-cout="${code}">Voir le coût de fabrication</button></p>`;
    if (!boite.open) { boite.showModal(); boite.scrollTop = 0; }
  }

  // Emplacements
  const faits = memoire.lire('minions-faits', {}), bas = c => Math.min(...Object.keys(J.minions[c].t)), haut = c => Math.max(...Object.keys(J.minions[c].t)), limite = c => $('e-xii').checked || !window.MINIONS.xii[c] ? haut(c) : 11;
  // Un niveau I qui ne se fabrique pas (Snow, Flower) n'est pas compté ; sans lui, la suite n'est pas proposée.
  const niveauDe = c => { const v = faits[c]; return Number.isInteger(v) && v >= Math.max(1, bas(c) - 1) && v <= haut(c) ? v : 0; }, compte = () => codes.reduce((a, c) => a + (niveauDe(c) ? niveauDe(c) - bas(c) + 1 : 0), 0);
  let plan = null;
  function places() {
    const n = compte(), p = Minions.prochain(n), chaines = {};
    let reste = 0;
    for (const c of codes) { chaines[c] = bas(c) > 1 && !niveauDe(c) ? [] : chaine(c).filter(x => x.t > niveauDe(c) && x.t <= limite(c)).map(x => x.cout); reste += chaines[c].length; }
    plan = p === null ? null : Minions.moinsCher(chaines, p - n);
    $('e-res').innerHTML = `<div class="tuiles"><div class="neutre"><span>Minions différents</span><b>${n}</b></div><div class="neutre"><span>Emplacements</span><b>${Minions.emplacements(n)}</b><small>sans les bonus d'Elizabeth</small></div>${p === null ? '' : `<div class="neutre"><span>Prochain emplacement</span><b>${p - n} à fabriquer</b><small>au total de ${p}</small></div>${plan ? `<div><span>Coût le plus bas</span><b>${coins(plan.total)}</b></div>` : ''}`}</div>
      ${p === null ? '<p>Tu as tous les emplacements gagnés par fabrication.</p>' : !plan ? `<p>Il ne reste pas assez de niveaux avec un prix connu (${reste} niveaux restants).</p>` : `<h2>À fabriquer ensuite</h2><table class="stack"><thead><tr><th>Minion</th><th>Niveaux</th><th>Coût</th><th>Il te faut</th></tr></thead><tbody>${plan.l.map(x => { const de = Math.max(niveauDe(x.code), bas(x.code) - 1), req = de ? '' : J.req[`${x.code}_GENERATOR_1`]; return `<tr><td><button type="button" class="lien" data-cout="${x.code}" data-de="${de}" data-a="${de + x.n}">${esc(court(x.code))}</button></td><td>${ROMAIN[de + 1]}${x.n > 1 ? ' à ' + ROMAIN[de + x.n] : ''}</td><td>${coins(x.cout)}</td><td>${de ? `ton ${esc(court(x.code))} ${ROMAIN[de]}` : req ? esc(req) : 'rien de particulier'}</td></tr>`; }).join('')}</tbody></table>
      <p><button type="button" class="fort" data-fait>C'est fait, passer au suivant</button></p>
      <p class="releve">Les conditions pour débloquer une recette (collection ou slayer) ne sont pas vérifiées. Le calcul suppose que tu as encore ton minion du niveau précédent : sinon, il faut le refaire. Elizabeth, au Hub, offre jusqu'à 5 emplacements de plus.</p>`}`;
  }
  function liste() {
    const q = $('e-q').value.trim().toLowerCase();
    $('e-liste').innerHTML = codes.filter(c => court(c).toLowerCase().includes(q)).map(c => `<label>${esc(court(c))}<select data-n="${c}">${opt(0, 'Aucun')}${bas(c) > 1 ? opt(1, 'I, obtenu') : ''}${Object.keys(J.minions[c].t).map(t => opt(t, ROMAIN[t])).join('')}</select></label>`).join('') || '<p>Aucun minion ne porte ce nom.</p>';
    for (const e of $('e-liste').querySelectorAll('select')) e.value = niveauDe(e.dataset.n);
  }
  $('e-tous').insertAdjacentHTML('beforeend', opt(0, 'Aucun') + ROMAIN.slice(1, 12).map((x, i) => opt(i + 1, x)).join(''));
  const garder = () => { memoire.ecrire('minions-faits', faits); places(); };

  function rendu() { if (partie === 'gains') gains(); else if (partie === 'places') { places(); liste(); } }
  function aller(p, ecrire = true) {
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
