// Page « Gagner des coins » : gain par heure de chaque tâche, réglages du joueur, détail et sessions notées.
{
  const T = window.TACHES, B = window.BUTINS.b, F = window.FLIPS, H = window.HDV, compact = Calc.compacter(F.recettes);
  const CHAMPS = { ferme: 'Farming Fortune', blocs: L('Blocs récoltés par seconde', 'Blocks broken per second'), vitesse: 'Mining Speed', fortune: L('Mining Fortune totale', 'Total Mining Fortune'), pristine: 'Pristine', magie: 'Magic Find', part: L('Temps passé à miner', 'Time spent mining') };
  // Image de chaque activité : ce qu'elle rapporte, ou la créature à battre.
  const VUES = { rubis: 'FINE_RUBY_GEM', ambre: 'FINE_AMBER_GEM', amethyste: 'FINE_AMETHYST_GEM', jade: 'FINE_JADE_GEM', saphir: 'FINE_SAPPHIRE_GEM', topaze: 'FINE_TOPAZ_GEM', jaspe: 'FINE_JASPER_GEM', aigue: 'FINE_AQUAMARINE_GEM', citrine: 'FINE_CITRINE_GEM', onyx: 'FINE_ONYX_GEM', peridot: 'FINE_PERIDOT_GEM', 'mithril-bleu': 'MITHRIL_ORE', 'mithril-gris': 'MITHRIL_ORE', titane: 'TITANIUM_ORE', umber: 'UMBER', tungstene: 'TUNGSTEN', glacite: 'GLACITE', mineshaft: 'PACKED_ICE', fossile: 'BONE', charbon: 'COAL_BLOCK', fer: 'IRON_BLOCK', or: 'GOLD_BLOCK', diamant: 'DIAMOND_BLOCK', lapis: 'LAPIS_BLOCK', redstone: 'REDSTONE_BLOCK', emeraude: 'EMERALD_BLOCK', hardstone: 'HARD_STONE', poudre: 'CHEST', obsidienne: 'OBSIDIAN', endstone: 'ENDER_STONE', nodes: 'ENDER_PEARL', soufre: 'GLOWSTONE_DUST', quartz: 'QUARTZ_BLOCK', mycelium: 'MYCEL', sablerouge: 'SAND:1', sable: 'SAND', gravier: 'FLINT',
    automaton: 'IRON_GOLEM;4', gobelin: 'GOBLIN;4', walker: 'SHARD_ICE', duke: 'PIGMAN;4', bladesoul: 'WITHER_SKELETON;4', outlaw: 'WITCH;4', ashfang: 'BLAZE;4', magmaboss: 'MAGMA_CUBE;4', vanquisher: 'WITHER_SKELETON;4', corleone: 'ZOMBIE;4', keyguardian: 'GOLEM;4', broodmother: 'SPIDER;4', dragon: 'ENDER_DRAGON;4', extremist: 'ENDERMAN;4', bruiser: 'ENDERMAN;4', 'peche-eau': 'RAW_FISH', 'peche-bayou': 'WATER_LILY', 'peche-bayou-hotspot': 'WATER_LILY', 'peche-lave': 'LAVA_BUCKET', 'peche-lave-hotspot': 'LAVA_BUCKET', 'peche-galatea': 'PRISMARINE_CRYSTALS', 'peche-hollows': 'SCATHA;4', 'peche-hiver': 'ICE', 'peche-atoll': 'RAW_FISH:2', 'peche-torrhus': 'RAW_FISH:3', 'bois-fig': 'LOG:3', 'bois-mangrove': 'LOG_2', 'bois-helix': 'LOG:2', 'bois-chene': 'LOG', 'bois-sapin': 'LOG:1', 'bois-bouleau': 'LOG:2', 'bois-jungle': 'LOG:3', 'bois-acacia': 'LOG_2', 'bois-noir': 'LOG_2:1', visiteurs: 'WHEAT', diana: 'GRIFFIN;4', experimentation: 'EXP_BOTTLE', 'quetes-crimson': 'BLAZE_ROD' };
  const BOSS = { zombie: 'ZOMBIE;4', araignee: 'TARANTULA;4', loup: 'WOLF;4', enderman: 'ENDERMAN;4', blaze: 'BLAZE;4' };
  const icone = t => dessin(VUES[t.id] || BOSS[t.id.split('-')[0]] || (/^[fm]\d$/.test(t.id) ? 'WITHER_SKELETON;4' : /^kuudra/.test(t.id) ? 'KUUDRA;4' : t.c?.[0]?.[0]) || (t.o?.startsWith('SHARD_') ? t.o : '') || 'SHARD_' + t.nom.replace(/^Pest ?: /, '').toUpperCase().replace(/ /g, '_'));
  const rythmes = memoire.lire('rythmes', {}), mesures = memoire.lire('mesures', {}), boite = $('fiche');
  const chrono = memoire.lire('chrono', null) || {};
  // Une icône fixe par catégorie : celle de la tâche du moment n'aurait rien dit.
  const IC_CATS = { [L('Boss', 'Bosses')]: 'tete:crane,3a3a44', [L('Donjons', 'Dungeons')]: 'cle,e2b93c', [L('Ferme', 'Farming')]: 'ble,e2b93c', [L('Minage', 'Mining')]: 'pioche,62dcd2,8a5f34', [L('Autres', 'Other')]: 'coffre,a5713a,6b4726', [L('Créatures', 'Mobs')]: 'epee,c8d0d8,8a5f34', Kuudra: 'tete:crane,8a3434', Slayer: 'tete:humain,4a8a4a', [L('Pêche', 'Fishing')]: 'canne,8a5f34,46b0e8', [L('Chasse', 'Hunting')]: 'arc,8a5f34', [L('Bûcheronnage', 'Foraging')]: 'hache,c8d0d8,8a5f34', [L('Jardin', 'Garden')]: 'fleur,d86aa0' };
  const cats = [...new Set(T.map(t => t.cat))], UNITE = t => t.d || t.cat === 'Kuudra' ? 'run' : t.id === 'diana' ? L('terrier', 'burrow') : t.c || t.b ? L('bloc', 'block') : t.t ? 'boss' : t.k ? t.cat === L('Boss', 'Bosses') ? 'boss' : L('créature', 'creature') : t.o?.startsWith('SHARD_') ? L('éclat', 'shard') : L('objet', 'item');
  const VIA = { bazar: L('vente immédiate au bazar', 'instant sell at the Bazaar'), ordre: L('ordre de vente au bazar', 'sell order at the Bazaar'), pnj: L('vente à un PNJ', 'sold to an NPC'), hdv: L("annonce à l'hôtel des ventes", 'listed at the Auction House') };
  const nombre = x => x < 0.01 ? L('< 0,01', '< 0.01') : x < 10 ? nf2.format(x) : nf.format(x);
  let r = null, ouverte = null;
  const ouvertes = new Set();

  const M = () => ({ P: Prix.p, H: H.p, pnj: F.pnj, compact });
  function reglages() {
    const v = {};
    $('err').textContent = '';
    for (const i in CHAMPS) {
      const e = $(i), n = e.valueAsNumber, ok = n >= +e.min && n <= +e.max;
      e.setAttribute('aria-invalid', !ok);
      if (!ok) { $('reglages').open = true; $('err').textContent = L(`${CHAMPS[i]} : entre un nombre de ${nf1.format(+e.min)} à ${nf.format(+e.max)}.`, `${CHAMPS[i]}: enter a number from ${nf1.format(+e.min)} to ${nf.format(+e.max)}.`); return null; }
      v[i] = n;
    }
    return { ...v, part: v.part / 100, taxe: 0.0125, ordre: $('vente').value === 'ordre', score: +$('score').value };
  }
  // Donjon : à chaque run, le coffre le plus rentable. Même calcul que la page Donjons.
  // Gardé tant que les prix et les réglages ne changent pas : taper dans la recherche ne refait pas les tirages.
  let bilans = new Map(), pour = null;
  function gainDonjon(t) {
    const net = x => Calc.revendre(M(), x[0], { vente: r.ordre ? 'ordre' : 'direct', taxe: 1.25 })?.net || 0, cle = `${t.d}/${r.score}/${r.ordre}`;
    if (pour !== Prix.p) { pour = Prix.p; bilans = new Map(); }
    if (!bilans.has(cle)) bilans.set(cle, Coffres.bilan(window.COFFRES, t.d, r.score, x => net(x) * x[4], Infinity).m);
    const m = bilans.get(cle);
    const parHeure = rythmes[t.id] || t.h;
    return { lignes: [], sans: [], unite: m.un, typique: m.typique, parHeure, suppose: !rythmes[t.id], trop: 0, heure: m.un * parHeure, rare: 0 };
  }
  function calculer(t) {
    const g = t.d ? gainDonjon(t) : Calc.gainTache(M(), t, r, B, rythmes[t.id]), m = mesures[t.id];
    if (m) return { g, heure: Calc.gainMesure(M(), m, r).heure, source: L('Ta mesure', 'Your record') };
    return { g, heure: g?.heure ?? null, source: !g || g.heure === null ? L('À compléter', 'To fill in') : t.c || t.b ? L('Calculé', 'Calculated') : g.suppose ? L('Rythme supposé', 'Assumed pace') : L('Ton rythme', 'Your pace') };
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
    const court = (n, v) => v.length > 4 && !ouvertes.has(n) && !$('q').value.trim() && !$('cat').value;
    $('cats').innerHTML = l.map(([n, v]) => `<button type="button" data-cat="${n}"><i>${Icones.image(IC_CATS[n])}</i><span>${n}<small>${v.length} ${L(v.length > 1 ? 'tâches' : 'tâche', v.length > 1 ? 'tasks' : 'task')}</small></span></button>`).join('');
    const tetes = l.flatMap(x => x[1]).filter(v => v.heure > 0).sort((a, b) => b.heure - a.heure).slice(0, 3);
    const podium = !q && !c && tetes.length === 3 ? `<h2>${L('Les trois meilleures en ce moment', 'Top three right now')}</h2><div class="podium">${tetes.map((v, k) => `<button type="button" data-t="${v.t.id}" aria-haspopup="dialog"><em>${k + 1}</em><i>${icone(v.t)}</i><b>${esc(v.t.nom)}</b><span class="gain">${coins(v.heure)} ${L('par heure', 'per hour')}</span><small>${v.source}, ${esc(v.t.ile)}</small></button>`).join('')}</div>` : '';
    $('res').innerHTML = podium + l.map(([n, v]) => `<h2 id="c-${cats.indexOf(n)}" tabindex="-1">${n}</h2><table class="stack gains"><thead><tr><th>${L('Tâche', 'Task')}</th><th>${L('Coins par heure', 'Coins per hour')}</th><th>${L('Par unité', 'Per unit')}</th><th>${L('Île', 'Island')}</th></tr></thead><tbody>${(court(n, v) ? v.slice(0, 3) : v).map(({ t, g, heure, source }) => `<tr><td><button type="button" class="lien" data-t="${t.id}" aria-haspopup="dialog"><i class="mini-ic">${icone(t)}</i>${esc(t.nom)}</button></td><td>${heure === null ? '' : `<b class="${heure < 0 ? 'baisse' : 'gain'}">${coins(heure)}</b> `}<small>${source}</small></td><td>${g && g.unite !== null ? `${coins(g.unite)} <small>${L('par', 'per')} ${UNITE(t)}</small>` : L('<small>inconnu</small>', '<small>unknown</small>')}</td><td>${esc(t.ile)}</td></tr>`).join('')}</tbody></table>${court(n, v) ? `<p><button type="button" data-plus="${esc(n)}">${L(`Voir les ${v.length} tâches`, `See all ${v.length} tasks`)}</button></p>` : ''}`).join('') || L('<p>Aucune tâche ne correspond à ta recherche.</p>', '<p>No task matches your search.</p>');
    if (actif) document.querySelector(`[data-t="${CSS.escape(actif)}"]`)?.focus({ preventScroll: true });
  }

  const temps = () => { const s = Math.floor((Date.now() - chrono.debut) / 1000); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
  const noms = new Map([...Object.keys(Prix.p), ...Object.keys(H.p)].map(i => [joli(i).toLowerCase(), i]));
  const rangee = (i = '', q = '') => `<div class="rang-objet"><label>${L('Objet', 'Item')}<input class="m-objet" list="objets" autocomplete="off" value="${i ? esc(joli(i)) : ''}"></label><label>${L('Quantité', 'Quantity')}<input class="m-q" inputmode="decimal" value="${q}"></label></div>`;
  function detail(id) {
    const t = T.find(x => x.id === id), { g, heure, source } = calculer(t), m = mesures[id], u = UNITE(t);
    ouverte = id;
    const pluriel = u === 'boss' ? L('boss', 'bosses') : u + 's', libre = g && !t.c && !t.b && !t.i;
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${esc(t.nom)}</h2><button type="button" class="petit" data-fermer>${L('Fermer', 'Close')}</button></div>
      <div class="tuiles"><div class="${heure < 0 ? 'perte' : ''}"><span>${L('Par heure', 'Per hour')}</span><b>${heure === null ? L('À compléter', 'To fill in') : coins(heure)}</b><small>${source}</small></div>${g && g.unite !== null ? `<div class="${g.unite < 0 ? 'perte' : ''}"><span>${L('Par', 'Per')} ${u}</span><b>${coins(g.unite)}</b></div>` : ''}${t.d ? `<div class="neutre"><span>${L('Run typique', 'Typical run')}</span><b>${coins(g.typique)}</b></div>` : ''}<div class="neutre"><span>${L('Île', 'Island')}</span><b>${esc(t.ile)}</b></div></div>
      ${libre ? `<form id="f-rythme"><label>${L(`Combien de ${pluriel} par heure ?`, `How many ${pluriel} per hour?`)}<input id="rythme" inputmode="numeric" value="${rythmes[id] || t.h || ''}"></label><button type="submit">${L('Calculer', 'Calculate')}</button>${rythmes[id] ? L('<button type="button" data-rythme-non>Effacer mon rythme</button>', '<button type="button" data-rythme-non>Clear my pace</button>') : ''}</form>${g.suppose ? L('<p class="releve">Ce nombre est notre estimation. Remplace-le par le tien.</p>', '<p class="releve">This number is our estimate. Replace it with yours.</p>') : ''}` : ''}
      ${t.d ? `<p>${L('À chaque run, tu ouvres le coffre qui rapporte le plus. Quelques objets très rares font une grande part de la moyenne : un run sur deux rapporte moins que le « run typique ».', 'On every run, you open the chest that pays the most. A few very rare items make up a large part of the average: half of all runs earn less than the "typical run".')} <a href="donjons.html?etage=${t.d}#coffres">${L('Voir les coffres de cet étage', "See this floor's chests")}</a></p>` : ''}
      ${t.x ? `<p class="releve">${esc(t.x)}</p>` : ''}
      ${g?.parHeure && !libre ? `<p>${nf.format(g.parHeure)} ${L('blocs par heure avec tes réglages.', 'blocks per hour with your settings.')}</p>` : ''}
      ${g?.lignes.length ? `<h3>${L('Butin moyen par', 'Average loot per')} ${u}</h3><table class="stack"><thead><tr><th>${L('Objet', 'Item')}</th><th>${L('Quantité', 'Quantity')}</th><th>${L('Valeur', 'Value')}</th><th>${L('Meilleure vente', 'Best way to sell')}</th></tr></thead><tbody>${g.lignes.slice(0, 15).map(l => `<tr><td><a href="${lieu(l.id)}"><i class="mini-ic">${dessin(l.id)}</i>${esc(joli(l.id))}</a></td><td>${l.chance !== undefined && l.chance < 100 ? `${nf2.format(l.n)} <small>${L('à', 'at')} ${l.chance < 0.01 ? L('moins de 0,01', 'under 0.01') : nf2.format(l.chance)}${L(' %', '%')}${l.fixe ? '' : L(' sans Magic Find', ' without Magic Find')}</small>` : nombre(l.q)}</td><td>${coins(l.gain)}</td><td>${VIA[l.via]}${l.forme !== l.id ? `${L(', en', ', as')} ${esc(joli(l.forme))}` : ''}</td></tr>`).join('')}</tbody></table>${g.lignes.length > 15 ? `<p class="releve">${L(`Et ${g.lignes.length - 15} autres butins, comptés aussi.`, `And ${g.lignes.length - 15} more drops, also counted.`)}</p>` : ''}${t.v ? `<p>${L(`S'y ajoutent ${nf.format(t.v)} coins reçus directement, en moyenne.`, `Plus ${nf.format(t.v)} coins received directly, on average.`)}</p>` : ''}${t.n && g.frais ? `<p>${L(`Le prix de la ${t.a ? 'clé' : 'quête'}`, `The price of the ${t.a ? 'key' : 'quest'}`)}, ${nf.format(Math.round(g.frais))} coins${g.achats?.length ? ` ${L('avec', 'with')} ${g.achats.map(a => `${a.q} ${esc(joli(a.id))}`).join(L(' et ', ' and '))}` : ''}${L(', est retiré.', ', is taken off.')}</p>` : ''}${g.trop > 0 ? `<p class="releve">${L(`Gain par heure réduit de ${coins(g.trop)} : tu ne vendrais pas autant d'exemplaires à l'hôtel des ventes.`, `Profit per hour lowered by ${coins(g.trop)}: you would not sell that many copies at the Auction House.`)}</p>` : ''}${g.rare >= 0.05 ? `<p class="releve">${L(`${pct(g.rare)} de cette valeur vient de butins à moins de 1 % : sur une seule session, tu peux gagner bien moins, ou bien plus.`, `${pct(g.rare)} of this value comes from drops under 1%: in a single session, you can earn far less, or far more.`)}</p>` : ''}` : ''}
      ${g?.sans.length ? `<p class="releve">${L('Non compté, prix ou probabilité inconnus :', 'Not counted, unknown price or odds:')} ${[...new Set(g.sans)].map(i => esc(joli(i))).join(', ')}.</p>` : ''}
      <h3>${L('Noter une session', 'Record a session')}</h3><p>${L('Joue, puis indique la durée et ce que tu as récolté. Le gain suit ensuite les prix du moment.', 'Play, then enter how long it took and what you got. The profit then follows current prices.')}</p>
      <p><button type="button" data-chrono>${chrono.id === id ? L('Arrêter le chrono', 'Stop the timer') : L('Lancer le chrono', 'Start the timer')}</button> <span id="temps" role="timer">${chrono.id === id ? temps() : ''}</span></p>
      <form id="f-mesure"><div class="rang-objet"><label>${L('Durée en minutes', 'Time in minutes')}<input id="m-min" inputmode="decimal" value="${m?.min || ''}"></label><label>${L('Coins reçus directement', 'Coins received directly')}<input id="m-coins" inputmode="decimal" value="${m?.coins || ''}"></label></div><div id="m-objets">${(m?.objets.length ? m.objets : [['', '']]).map(x => rangee(...x)).join('')}</div>
      <p><button type="button" data-ajout>${L('Ajouter un objet', 'Add an item')}</button></p><p id="m-err" class="alerte" role="alert"></p><p><button type="submit">${L('Enregistrer ma session', 'Save my session')}</button>${m ? L(' <button type="button" data-oublier>Effacer ma session</button>', ' <button type="button" data-oublier>Delete my session</button>') : ''}</p></form>
      <p class="releve">${L("Ta session reste sur cet appareil. Elle n'est envoyée à personne.", 'Your session stays on this device. It is not sent to anyone.')}</p>`;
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
      let mal = !(min > 0) ? L('Indique une durée en minutes.', 'Enter a duration in minutes.') : c === null ? L('Coins non compris. Écris par exemple 1,5M.', "Can't read the coins. Write 1.5M, for example.") : '';
      for (const d of $('m-objets').children) {
        const n = d.querySelector('.m-objet').value.trim(), q = lireMontant(d.querySelector('.m-q').value);
        if (!n) continue;
        const i = noms.get(n.toLowerCase());
        if (!i) mal ||= L(`Objet inconnu : ${n}. Choisis un nom dans la liste.`, `Unknown item: ${n}. Pick a name from the list.`); else if (!(q > 0)) mal ||= L(`Indique la quantité de ${n}.`, `Enter the quantity of ${n}.`); else objets.push([i, q]);
      }
      if (!mal && !c && !objets.length) mal = L('Ajoute au moins un objet ou des coins.', 'Add at least one item or some coins.');
      $('m-err').textContent = mal;
      if (!mal) { mesures[ouverte] = { min, coins: c, objets }; garder(); boite.scrollTop = 0; $('f-titre').focus(); }
    }
  });
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s);
    let b;
    if (b = q('[data-t]')) detail(b.dataset.t);
    else if (b = q('[data-plus]')) { const n = b.dataset.plus, i = cats.indexOf(n); ouvertes.add(n); rendu(); $('c-' + i).nextElementSibling.querySelectorAll('[data-t]')[3].focus(); }
    else if (b = q('[data-cat]')) { const h = $('c-' + cats.indexOf(b.dataset.cat)); h.scrollIntoView(); h.focus({ preventScroll: true }); }
    else if (e.target === boite || q('[data-fermer]')) boite.close();
    else if (q('[data-rythme-non]')) { delete rythmes[ouverte]; garder(); }
    else if (q('[data-oublier]')) { delete mesures[ouverte]; garder(); }
    else if (q('[data-ajout]')) { $('m-objets').insertAdjacentHTML('beforeend', rangee()); $('m-objets').lastElementChild.querySelector('input').focus(); }
    else if (b = q('[data-chrono]')) {
      if (chrono.id === ouverte) { $('m-min').value = Math.max(0.1, (Date.now() - chrono.debut) / 60e3).toFixed(1).replace('.', L(',', '.')); chrono.id = chrono.debut = null; $('temps').textContent = L('Durée reportée ci-dessous.', 'Time copied below.'); b.textContent = L('Lancer le chrono', 'Start the timer'); }
      else { chrono.id = ouverte; chrono.debut = Date.now(); $('temps').textContent = temps(); b.textContent = L('Arrêter le chrono', 'Stop the timer'); }
      memoire.ecrire('chrono', chrono);
    }
  });
  setInterval(() => { if (boite.open && chrono.id === ouverte && $('temps')) $('temps').textContent = temps(); }, 1000);
  boite.addEventListener('close', () => { const i = ouverte; ouverte = null; document.querySelector(`[data-t="${i}"]`)?.focus(); });
  $('cat').insertAdjacentHTML('beforeend', cats.map(c => `<option>${c}</option>`).join(''));
  souvenir('argent', ['vente', 'score', ...Object.keys(CHAMPS)], rendu);
  $('q').addEventListener('input', rendu); $('cat').addEventListener('change', rendu);
  $('form').addEventListener('submit', e => e.preventDefault());
  // Les tirages des coffres sont longs à calculer : faits un par un avant le premier affichage, sans figer la page.
  {
    const score = +$('score').value, file = T.filter(t => t.d).flatMap(t => Coffres.proposes(window.COFFRES, t.d, score).map(c => () => Coffres.contenu(c, score >= 300)));
    file.push(...T.filter(t => t.d).map(t => () => { r = reglages(); if (r) gainDonjon(t); }));
    const suite = () => { const t = performance.now(); while (file.length && performance.now() - t < 10) file.shift()(); setTimeout(file.length ? suite : () => Prix.suivre(rendu)); }; setTimeout(suite);
  }
}
