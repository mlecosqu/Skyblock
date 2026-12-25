// Page « Gagner des coins » : gain par heure de chaque tâche, réglages du joueur, détail et sessions notées.
{
  const T = window.TACHES, B = window.BUTINS.b, F = window.FLIPS, H = window.HDV, compact = Calc.compacter(F.recettes);
  const CHAMPS = { ferme: 'Farming Fortune', blocs: 'Blocs récoltés par seconde', vitesse: 'Mining Speed', fortune: 'Mining Fortune totale', pristine: 'Pristine', magie: 'Magic Find', part: 'Temps passé à miner' };
  // Image de chaque activité : ce qu'elle rapporte, ou la créature à battre.
  const VUES = { rubis: 'FINE_RUBY_GEM', ambre: 'FINE_AMBER_GEM', amethyste: 'FINE_AMETHYST_GEM', jade: 'FINE_JADE_GEM', saphir: 'FINE_SAPPHIRE_GEM', topaze: 'FINE_TOPAZ_GEM', jaspe: 'FINE_JASPER_GEM', aigue: 'FINE_AQUAMARINE_GEM', citrine: 'FINE_CITRINE_GEM', onyx: 'FINE_ONYX_GEM', peridot: 'FINE_PERIDOT_GEM', 'mithril-bleu': 'MITHRIL_ORE', 'mithril-gris': 'MITHRIL_ORE', titane: 'TITANIUM_ORE', umber: 'UMBER', tungstene: 'TUNGSTEN', glacite: 'GLACITE', mineshaft: 'PACKED_ICE', fossile: 'BONE', charbon: 'COAL_BLOCK', fer: 'IRON_BLOCK', or: 'GOLD_BLOCK', diamant: 'DIAMOND_BLOCK', lapis: 'LAPIS_BLOCK', redstone: 'REDSTONE_BLOCK', emeraude: 'EMERALD_BLOCK', hardstone: 'HARD_STONE', poudre: 'CHEST', obsidienne: 'OBSIDIAN', endstone: 'ENDER_STONE', nodes: 'ENDER_PEARL', soufre: 'GLOWSTONE_DUST', quartz: 'QUARTZ_BLOCK', mycelium: 'MYCEL', sablerouge: 'SAND:1', sable: 'SAND', gravier: 'FLINT',
    automaton: 'IRON_GOLEM;4', gobelin: 'GOBLIN;4', walker: 'SHARD_ICE', duke: 'PIGMAN;4', bladesoul: 'WITHER_SKELETON;4', outlaw: 'WITCH;4', ashfang: 'BLAZE;4', magmaboss: 'MAGMA_CUBE;4', vanquisher: 'WITHER_SKELETON;4', corleone: 'ZOMBIE;4', keyguardian: 'GOLEM;4', broodmother: 'SPIDER;4', dragon: 'ENDER_DRAGON;4', extremist: 'ENDERMAN;4', bruiser: 'ENDERMAN;4', 'peche-eau': 'RAW_FISH', 'peche-bayou': 'WATER_LILY', 'peche-bayou-hotspot': 'WATER_LILY', 'peche-lave': 'LAVA_BUCKET', 'peche-lave-hotspot': 'LAVA_BUCKET', 'peche-galatea': 'PRISMARINE_CRYSTALS', 'peche-hollows': 'SCATHA;4', 'peche-hiver': 'ICE', 'peche-atoll': 'RAW_FISH:2', 'peche-torrhus': 'RAW_FISH:3', 'bois-fig': 'LOG:3', 'bois-mangrove': 'LOG_2', 'bois-helix': 'LOG:2', 'bois-chene': 'LOG', 'bois-sapin': 'LOG:1', 'bois-bouleau': 'LOG:2', 'bois-jungle': 'LOG:3', 'bois-acacia': 'LOG_2', 'bois-noir': 'LOG_2:1', visiteurs: 'WHEAT', diana: 'GRIFFIN;4', experimentation: 'EXP_BOTTLE', 'quetes-crimson': 'BLAZE_ROD' };
  const BOSS = { zombie: 'ZOMBIE;4', araignee: 'TARANTULA;4', loup: 'WOLF;4', enderman: 'ENDERMAN;4', blaze: 'BLAZE;4' };
  const icone = t => dessin(VUES[t.id] || BOSS[t.id.split('-')[0]] || (/^[fm]\d$/.test(t.id) ? 'WITHER_SKELETON;4' : /^kuudra/.test(t.id) ? 'KUUDRA;4' : t.c?.[0]?.[0]) || 'SHARD_' + t.nom.replace(/^(Éclat|Pest :) /, '').toUpperCase().replace(/ /g, '_'));
  const rythmes = memoire.lire('rythmes', {}), mesures = memoire.lire('mesures', {}), boite = $('fiche');
  const chrono = memoire.lire('chrono', null) || {};
  const cats = [...new Set(T.map(t => t.cat))], UNITE = t => t.d || t.cat === 'Kuudra' ? 'run' : t.id === 'diana' ? 'terrier' : t.c || t.b ? 'bloc' : t.t ? 'boss' : t.k ? t.cat === 'Boss' ? 'boss' : 'créature' : t.o?.startsWith('SHARD_') ? 'éclat' : 'objet';
  const VIA = { bazar: 'vente immédiate au bazar', ordre: 'ordre de vente au bazar', pnj: 'vente à un PNJ', hdv: "annonce à l'hôtel des ventes" };
  const nombre = x => x < 0.01 ? '< 0,01' : x < 10 ? nf2.format(x) : nf.format(x);
  let r = null, ouverte = null;

  const M = () => ({ P: Prix.p, H: H.p, pnj: F.pnj, compact });
  function reglages() {
    const v = {};
    $('err').textContent = '';
    for (const i in CHAMPS) {
      const e = $(i), n = e.valueAsNumber, ok = n >= +e.min && n <= +e.max;
      e.setAttribute('aria-invalid', !ok);
      if (!ok) { $('reglages').open = true; $('err').textContent = `${CHAMPS[i]} : entre un nombre de ${nf1.format(+e.min)} à ${nf.format(+e.max)}.`; return null; }
      v[i] = n;
    }
    return { ...v, part: v.part / 100, taxe: 0.0125, ordre: $('vente').value === 'ordre', score: +$('score').value };
  }
  // Donjon : à chaque run, le coffre le plus rentable. Même calcul que la page Donjons.
  function gainDonjon(t) {
    const net = x => Calc.revendre(M(), x[0], { vente: r.ordre ? 'ordre' : 'direct', taxe: 1.25 })?.net || 0, m = Coffres.bilan(window.COFFRES, t.d, r.score, x => net(x) * x[4], Infinity).m;
    const parHeure = rythmes[t.id] || t.h;
    return { lignes: [], sans: [], unite: m.un, typique: m.typique, parHeure, suppose: !rythmes[t.id], trop: 0, heure: m.un * parHeure, rare: 0 };
  }
  function calculer(t) {
    const g = t.d ? gainDonjon(t) : Calc.gainTache(M(), t, r, B, rythmes[t.id]), m = mesures[t.id];
    if (m) return { g, heure: Calc.gainMesure(M(), m, r).heure, source: 'Ta mesure' };
    return { g, heure: g?.heure ?? null, source: !g || g.heure === null ? 'À compléter' : t.c || t.b ? 'Calculé' : g.suppose ? 'Rythme supposé' : 'Ton rythme' };
  }

  function rendu() {
    const x = reglages();
    if (!x) return;
    r = x;
    const q = $('q').value.trim().toLowerCase(), c = $('cat').value, vus = T.filter(t => (!c || t.cat === c) && `${t.nom} ${t.ile} ${t.cat}`.toLowerCase().includes(q)).map(t => ({ t, ...calculer(t) }));
    const tri = (a, b) => (b.heure ?? -Infinity) - (a.heure ?? -Infinity) || (b.g?.unite ?? -Infinity) - (a.g?.unite ?? -Infinity);
    const actif = document.activeElement?.dataset?.t;
    // Les catégories suivent leur meilleure tâche.
    const l = cats.map(n => [n, vus.filter(v => v.t.cat === n).sort((a, b) => a.heure === null && b.heure === null ? tri(a, b) : tri(a, b))]).filter(x => x[1].length).sort((a, b) => (b[1][0].heure ?? -Infinity) - (a[1][0].heure ?? -Infinity));
    $('cats').innerHTML = l.map(([n, v]) => `<button type="button" data-cat="${n}">${n} (${v.length})</button>`).join('');
    $('res').innerHTML = l.map(([n, v]) => `<h2 id="c-${cats.indexOf(n)}" tabindex="-1">${n}</h2><table class="stack gains"><thead><tr><th>Tâche</th><th>Coins par heure</th><th>Par unité</th><th>Île</th></tr></thead><tbody>${v.map(({ t, g, heure, source }) => `<tr><td><button type="button" class="lien" data-t="${t.id}" aria-haspopup="dialog"><i class="mini-ic">${icone(t)}</i>${esc(t.nom)}</button></td><td>${heure === null ? '' : `<b class="${heure < 0 ? 'baisse' : 'gain'}">${coins(heure)}</b> `}<small>${source}</small></td><td>${g && g.unite !== null ? `${coins(g.unite)} <small>par ${UNITE(t)}</small>` : '<small>inconnu</small>'}</td><td>${esc(t.ile)}</td></tr>`).join('')}</tbody></table>`).join('') || '<p>Aucune tâche ne correspond à ta recherche.</p>';
    if (actif) document.querySelector(`[data-t="${CSS.escape(actif)}"]`)?.focus({ preventScroll: true });
  }

  const temps = () => { const s = Math.floor((Date.now() - chrono.debut) / 1000); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
  const noms = new Map([...Object.keys(Prix.p), ...Object.keys(H.p)].map(i => [joli(i).toLowerCase(), i]));
  const rangee = (i = '', q = '') => `<div class="rang-objet"><label>Objet<input class="m-objet" list="objets" autocomplete="off" value="${i ? esc(joli(i)) : ''}"></label><label>Quantité<input class="m-q" inputmode="decimal" value="${q}"></label></div>`;
  function detail(id) {
    const t = T.find(x => x.id === id), { g, heure, source } = calculer(t), m = mesures[id], u = UNITE(t);
    ouverte = id;
    const pluriel = u === 'boss' ? 'boss' : u + 's', libre = g && !t.c && !t.b && !t.i;
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${esc(t.nom)}</h2><button type="button" class="petit" data-fermer>Fermer</button></div>
      <div class="tuiles"><div class="${heure < 0 ? 'perte' : ''}"><span>Par heure</span><b>${heure === null ? 'À compléter' : coins(heure)}</b><small>${source}</small></div>${g && g.unite !== null ? `<div class="${g.unite < 0 ? 'perte' : ''}"><span>Par ${u}</span><b>${coins(g.unite)}</b></div>` : ''}${t.d ? `<div class="neutre"><span>Run typique</span><b>${coins(g.typique)}</b></div>` : ''}<div class="neutre"><span>Île</span><b>${esc(t.ile)}</b></div></div>
      ${libre ? `<form id="f-rythme"><label>Combien de ${pluriel} par heure ?<input id="rythme" inputmode="numeric" value="${rythmes[id] || t.h || ''}"></label><button type="submit">Calculer</button>${rythmes[id] ? '<button type="button" data-rythme-non>Effacer mon rythme</button>' : ''}</form>${g.suppose ? '<p class="releve">Ce nombre est notre estimation. Remplace-le par le tien.</p>' : ''}` : ''}
      ${t.d ? `<p>À chaque run, tu ouvres le coffre qui rapporte le plus. Quelques objets très rares font une grande part de la moyenne : un run sur deux rapporte moins que le « run typique ». <a href="donjons.html?etage=${t.d}#coffres">Voir les coffres de cet étage</a></p>` : ''}
      ${t.x ? `<p class="releve">${esc(t.x)}</p>` : ''}
      ${g?.parHeure && !libre ? `<p>${nf.format(g.parHeure)} blocs par heure avec tes réglages.</p>` : ''}
      ${g?.lignes.length ? `<h3>Butin moyen par ${u}</h3><table class="stack"><thead><tr><th>Objet</th><th>Quantité</th><th>Valeur</th><th>Meilleure vente</th></tr></thead><tbody>${g.lignes.slice(0, 15).map(l => `<tr><td><a href="${lieu(l.id)}"><i class="mini-ic">${dessin(l.id)}</i>${esc(joli(l.id))}</a></td><td>${l.chance !== undefined && l.chance < 100 ? `${nf2.format(l.n)} <small>à ${l.chance < 0.01 ? 'moins de 0,01' : nf2.format(l.chance)} %${l.fixe ? '' : ' sans Magic Find'}</small>` : nombre(l.q)}</td><td>${coins(l.gain)}</td><td>${VIA[l.via]}${l.forme !== l.id ? `, en ${esc(joli(l.forme))}` : ''}</td></tr>`).join('')}</tbody></table>${g.lignes.length > 15 ? `<p class="releve">Et ${g.lignes.length - 15} autres butins, comptés aussi.</p>` : ''}${t.v ? `<p>S'y ajoutent ${nf.format(t.v)} coins reçus directement, en moyenne.</p>` : ''}${t.n && g.frais ? `<p>Le prix de la ${t.a ? 'clé' : 'quête'}, ${nf.format(Math.round(g.frais))} coins${g.achats?.length ? ` avec ${g.achats.map(a => `${a.q} ${esc(joli(a.id))}`).join(' et ')}` : ''}, est retiré.</p>` : ''}${g.trop > 0 ? `<p class="releve">Gain par heure réduit de ${coins(g.trop)} : tu ne vendrais pas autant d'exemplaires à l'hôtel des ventes.</p>` : ''}${g.rare >= 0.05 ? `<p class="releve">${pct(g.rare)} de cette valeur vient de butins à moins de 1 % : sur une seule session, tu peux gagner bien moins, ou bien plus.</p>` : ''}` : ''}
      ${g?.sans.length ? `<p class="releve">Non compté, prix ou probabilité inconnus : ${[...new Set(g.sans)].map(i => esc(joli(i))).join(', ')}.</p>` : ''}
      <h3>Noter une session</h3><p>Joue, puis indique la durée et ce que tu as récolté. Le gain suit ensuite les prix du moment.</p>
      <p><button type="button" data-chrono>${chrono.id === id ? 'Arrêter le chrono' : 'Lancer le chrono'}</button> <span id="temps" role="timer">${chrono.id === id ? temps() : ''}</span></p>
      <form id="f-mesure"><div class="rang-objet"><label>Durée en minutes<input id="m-min" inputmode="decimal" value="${m?.min || ''}"></label><label>Coins reçus directement<input id="m-coins" inputmode="decimal" value="${m?.coins || ''}"></label></div><div id="m-objets">${(m?.objets.length ? m.objets : [['', '']]).map(x => rangee(...x)).join('')}</div>
      <p><button type="button" data-ajout>Ajouter un objet</button></p><p id="m-err" class="alerte" role="alert"></p><p><button type="submit">Enregistrer ma session</button>${m ? ' <button type="button" data-oublier>Effacer ma session</button>' : ''}</p></form>
      <p class="releve">Ta session reste sur cet appareil. Elle n'est envoyée à personne.</p>`;
    if (!$('objets')) document.body.insertAdjacentHTML('beforeend', `<datalist id="objets">${[...noms.values()].map(i => `<option value="${esc(joli(i))}">`).join('')}</datalist>`);
    if (!boite.open) { boite.showModal(); boite.scrollTop = 0; }
  }
  const garder = () => { memoire.ecrire('rythmes', rythmes); memoire.ecrire('mesures', mesures); memoire.ecrire('chrono', chrono); rendu(); if (ouverte) detail(ouverte); };

  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'f-rythme') {
      const n = lireMontant($('rythme').value), ok = n > 0;
      $('rythme').setAttribute('aria-invalid', !ok);
      if (ok) { rythmes[ouverte] = n; garder(); $('rythme').focus(); }
    } else if (e.target.id === 'f-mesure') {
      const min = lireMontant($('m-min').value), c = $('m-coins').value.trim() ? lireMontant($('m-coins').value) : 0, objets = [];
      let mal = !(min > 0) ? 'Indique une durée en minutes.' : c === null ? 'Coins non compris. Écris par exemple 1,5M.' : '';
      for (const d of $('m-objets').children) {
        const n = d.querySelector('.m-objet').value.trim(), q = lireMontant(d.querySelector('.m-q').value);
        if (!n) continue;
        const i = noms.get(n.toLowerCase());
        if (!i) mal ||= `Objet inconnu : ${n}. Choisis un nom dans la liste.`; else if (!(q > 0)) mal ||= `Indique la quantité de ${n}.`; else objets.push([i, q]);
      }
      if (!mal && !c && !objets.length) mal = 'Ajoute au moins un objet ou des coins.';
      $('m-err').textContent = mal;
      if (!mal) { mesures[ouverte] = { min, coins: c, objets }; garder(); boite.scrollTop = 0; $('f-titre').focus(); }
    }
  });
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s);
    let b;
    if (b = q('[data-t]')) detail(b.dataset.t);
    else if (b = q('[data-cat]')) { const h = $('c-' + cats.indexOf(b.dataset.cat)); h.scrollIntoView(); h.focus({ preventScroll: true }); }
    else if (e.target === boite || q('[data-fermer]')) boite.close();
    else if (q('[data-rythme-non]')) { delete rythmes[ouverte]; garder(); }
    else if (q('[data-oublier]')) { delete mesures[ouverte]; garder(); }
    else if (q('[data-ajout]')) { $('m-objets').insertAdjacentHTML('beforeend', rangee()); $('m-objets').lastElementChild.querySelector('input').focus(); }
    else if (b = q('[data-chrono]')) {
      if (chrono.id === ouverte) { $('m-min').value = Math.max(0.1, (Date.now() - chrono.debut) / 60e3).toFixed(1).replace('.', ','); chrono.id = chrono.debut = null; $('temps').textContent = 'Durée reportée ci-dessous.'; b.textContent = 'Lancer le chrono'; }
      else { chrono.id = ouverte; chrono.debut = Date.now(); $('temps').textContent = temps(); b.textContent = 'Arrêter le chrono'; }
      memoire.ecrire('chrono', chrono);
    }
  });
  setInterval(() => { if (boite.open && chrono.id === ouverte && $('temps')) $('temps').textContent = temps(); }, 1000);
  boite.addEventListener('close', () => { const i = ouverte; ouverte = null; document.querySelector(`[data-t="${i}"]`)?.focus(); });
  $('cat').insertAdjacentHTML('beforeend', cats.map(c => `<option>${c}</option>`).join(''));
  souvenir('argent', ['vente', 'score', ...Object.keys(CHAMPS)], rendu);
  $('q').addEventListener('input', rendu); $('cat').addEventListener('change', rendu);
  $('form').addEventListener('submit', e => e.preventDefault());
  Prix.suivre(rendu);
}
