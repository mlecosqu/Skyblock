{
  const J = window.JEU, F = window.FLIPS, PAS = innerWidth > 600 ? 30 : 10, recettes = { ...J, recettes: F.recettes }, API = 'https://api.hypixel.net/v2/';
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
  // Prépare les fusions sans figer la page, puis redessine. Vrai quand elles sont prêtes.
  let etapes = null;
  function fusionsPretes() {
    if (fusions || etapes) return !!fusions;
    etapes = Calc.etapesFusions(F.eclats, F.fusions);
    const suite = () => { const t = performance.now(); let x; do x = etapes.next(); while (!x.done && performance.now() - t < 12); if (x.done) { fusions ||= x.value; etapes = null; rendu(); } else setTimeout(suite); };
    setTimeout(suite); return false;
  }
  const PLAFOND = { bazar: L('Gain possible/h', 'Possible profit/h'), craft: L('Gain possible/h', 'Possible profit/h'), livres: L('Gain possible/h', 'Possible profit/h'), fusion: L('Gain possible/h', 'Possible profit/h'), avance: L('Gain estimé/h', 'Estimated profit/h'), forge: L('Gain possible/h', 'Possible profit/h'), pnj: L('Gain possible/jour', 'Possible profit/day'), inverse: L('Gain possible/jour', 'Possible profit/day') };
  const COUT = { bazar: L("Ordre d'achat", 'Buy order'), avance: L("Ordre d'achat", 'Buy order'), recents: L('Payé', 'Paid'), kat: L('Coût total', 'Total cost'), amelioration: L('Coût total', 'Total cost'), pnj: L("Prix d'achat", 'Buy price'), inverse: L("Prix d'achat", 'Buy price') };
  const VENTE = { inverse: L('Prix PNJ', 'NPC price'), recents: L('Moins chère en vente', 'Cheapest listing') };

  const OU = { bazar: L('Bazar', 'Bazaar'), pnj: L('PNJ', 'NPC'), hdv: L('Hôtel des ventes', 'Auction House'), coins: '' };
  const conditions = f => conditionsRecettes([f.id, ...(f.etages || []).map(e => e[0])]);
  let affiches = [], caches = 0;
  // Fiabilité : ce que disent le bazar, les ventes conclues et le relevé d'il y a environ un jour.
  const veille = () => { const e = r => Math.abs(Prix.t - r.t - 864e5); return reference().sort((a, b) => e(a) - e(b))[0]; };
  const contexte = () => ({ P: Prix.p, H: H.p, V: window.VENTES, avant: veille()?.p });
  const NIVEAUX = { bon: L('Fiable', 'Reliable'), moyen: L('À surveiller', 'Watch out'), risque: L('Risqué', 'Risky'), null: L('Ventes peu connues', 'Few known sales') };
  const RAISONS = {
    marge: v => L(`Marge de ${pct(v)} : un des prix est sans doute faux ou manipulé.`, `${pct(v)} margin: one of the prices is probably wrong or manipulated.`), demande: () => L("Le prix de revente est celui d'un seul vendeur, aucune vente ne le confirme.", 'The resale price is what one seller asks, and no sale confirms it.'),
    ventes: v => L(`Les ventes conclues tournent autour de ${plein(v)}, moins que la revente affichée.`, `Completed sales are around ${plein(v)}, less than the resale price shown.`), lent: v => L(`${v < 0.1 ? 'Moins de 0,1' : 'Environ ' + nf1.format(v)} vente par jour.`, `${v < 0.1 ? 'Under 0.1' : 'About ' + nf1.format(v)} sales per day.`),
    vendu: v => L(`La vente la plus haute que nous ayons vue : ${plein(v)}, bien moins que la revente affichée.`, `The highest sale we have seen: ${plein(v)}, far below the resale price shown.`), aucune: v => L(`Aucune vente vue en ${duree(v * 60)} d'observation.`, `No sale seen in ${duree(v * 60)} of tracking.`),
    stock: v => L(`${nf.format(v)} exemplaire${v > 1 ? 's' : ''} seulement en vente : le prix change vite.`, `Only ${nf.format(v)} for sale: the price changes fast.`), volume: v => v < 1 ? L("Moins d'un échange par heure.", 'Less than one trade per hour.') : L(`Peu d'échanges : ${nf1.format(v)} par heure.`, `Few trades: ${nf1.format(v)} per hour.`),
    prix: v => L(`Prix ${v > 0 ? 'en hausse' : 'en baisse'} de ${pct(Math.abs(v))} en ${duree((Prix.t - veille().t) / 1000)}.`, `Price ${v > 0 ? 'up' : 'down'} ${pct(Math.abs(v))} in ${duree((Prix.t - veille().t) / 1000)}.`),
    fourchette: v => v ? L(`Acheter tout de suite coûte ${nf1.format(v)} fois le prix de vente immédiate : l'écart peut se refermer.`, `Instant buy costs ${nf1.format(v)} times the instant sell price: the gap may close.`) : L('Aucun acheteur en ce moment au bazar.', 'No buyers at the Bazaar right now.'), offres: v => L(`Les offres en place couvrent déjà ${nf1.format(v)} jours d'achats.`, `Current offers already cover ${nf1.format(v)} days of buying.`),
  };
  const badge = s => `<span class="badge fiab ${s.niveau || 'inconnu'}">${NIVEAUX[s.niveau]}</span>`;
  const raisons = s => s.l.map(x => RAISONS[x[1]](x[2]));

  // Une carte : titre, étiquettes, lignes [libellé, valeur, classe], null = trait de séparation.
  function carte(id, k, lignes, plus = {}) {
    // Sur téléphone, les lignes « long » sont cachées : la fenêtre ouverte au clic les donne toutes.
    const fin = k === null ? -1 : lignes.findIndex(x => x && /^(gain|baisse)$/.test(x[2])), long = l => fin >= 0 && lignes.indexOf(l) > fin + 1;
    const dl = l => l.length ? `<dl${l.every(long) ? ' class="long"' : ''}>${l.map(x => { const [a, b, c] = x, t = [c, long(x) && 'long'].filter(Boolean).join(' '); return `<dt${long(x) ? ' class="long"' : ''}>${a}</dt><dd${t ? ` class="${t}"` : ''}>${b}</dd>`; }).join('')}</dl>` : '', groupes = [[]];
    for (const l of lignes) if (l) groupes.at(-1).push(l); else if (l === null) groupes.push([]);
    const titre = `${dessin(id)}<span class="r-${rang(id)}">${esc(joli(id))}</span>`;
    return `<li class="objet">${Favoris.bouton(plus.fav || (k === null || actif?.id === 'recents' ? 'objet/' : actif.id + '/') + id, joli(id))}<h2>${k === null ? `<a href="${plus.lien || lieu(id)}"${plus.n ? ` data-prevu="${plus.n}"` : ''}>${titre}</a>` : `<button type="button" data-k="${k}" aria-haspopup="dialog">${titre}</button>`}</h2>${plus.badge || plus.s ? `<p>${plus.badge ? `<span class="badge">${plus.badge}</span> ` : ''}${plus.s ? badge(plus.s) : ''}${plus.s?.l.length ? `<small class="raison${k === null ? '' : ' long'}">${esc(raisons(plus.s)[0])}</small>` : ''}</p>` : ''}${groupes.map(dl).join('')}${plus.pied || ''}</li>`;
  }
  const prixUn = x => `${x < 100 ? nf2.format(x) : nf.format(x)} coins`;
  const grille = l => `<ul class="fiches" data-col="${val('col')}">${l.join('')}</ul>`;
  const unite = n => L(n > 1 ? 'unités' : 'unité', n > 1 ? 'items' : 'item');
  const echanges = f => f.volume === null || f.volume === undefined ? [L('En vente', 'For sale'), nf.format(f.stock || 1)] : ['Volume', (f.volume < 10 ? nf1.format(f.volume) : nf.format(f.volume)) + L(' par heure', ' per hour')];

  // Kat : ce qui saute l'attente, son coût pour ce familier et ce qu'il reste du gain.
  const inconnu = () => L('Inconnu', 'Unknown'), signe = x => (x < 0 ? '−' : '') + plein(x);
  const lignesSaut = f => { const s = FlipsCalc.sauterKat(f, contexte()); return [[L("Sauter l'attente", 'Skip the wait'), s.cout === null ? inconnu() : `${plein(s.cout)}<small>${s.l.map(x => `${nf.format(x.n)} × ${esc(joli(x.id))}`).join(' + ')}</small>`], [L('Gain restant', 'Profit left'), s.reste === null ? inconnu() : signe(s.reste), s.reste === null ? '' : s.reste > 0 ? 'gain' : 'baisse']]; };
  function sautsKat() {
    const cx = contexte(), W = 'https://hypixelskyblock.minecraft.wiki/w/';
    const une = ([id, j]) => {
      const c = FlipsCalc.prixSaut(id, 1, cx), v = FlipsCalc.ventes(cx.V, id), b = !!cx.P[id];
      return `<tr><td><a href="${lieu(id)}">${esc(joli(id))}</a></td><td class="n">${L(j > 1 ? `${j} jours` : '1 jour', j > 1 ? `${j} days` : '1 day')}</td><td class="n"><b>${c === null ? inconnu() : plein(c)}</b><small>${b ? OU.bazar : OU.hdv}, ${quand(b ? Prix.t : H.t)}</small></td><td class="n">${b ? '' : v.n < 4 ? badge({ niveau: null }) : `${plein(v.med)}<small>${L(`médiane de ${v.n} ventes`, `median of ${v.n} sales`)}</small>`}</td></tr>`;
    };
    return `<section class="panneau" id="k-saut"><h2>${L("Peut-on sauter l'attente ?", 'Can you skip the wait?')}</h2><p>${L("Oui : donne l'un de ces objets à Kat pendant l'amélioration. Ouvre une carte pour voir ce que coûte de tout sauter, et le gain qu'il reste.", 'Yes: give Kat one of these items during the upgrade. Open a card to see what skipping it all costs, and the profit left.')}</p>
      <table class="stack"><thead><tr><th>${L('Objet', 'Item')}</th><th class="n">${L('Attente sautée', 'Wait skipped')}</th><th class="n">${L('Prix demandé', 'Asking price')}</th><th class="n">${L('Ventes conclues', 'Completed sales')}</th></tr></thead><tbody>${Object.entries(FlipsCalc.SAUTS).map(une).join('')}</tbody></table>
      <details class="mod"><summary>${L('Détail du calcul et sources', 'How we calculate, and sources')}</summary>
      <p>${L("Nous prenons le mélange le moins cher, au prix de l'annonce la moins chère. Le prix peut monter si tu en achètes plusieurs. Pas assez d'annonces pour tout sauter : coût inconnu.", 'We take the cheapest mix, at the price of the cheapest listing. The price can rise if you buy several. Not enough listings to skip it all: unknown cost.')}</p>
      <p>${L("Un jour entamé compte une Kat Flower entière, et un Kat Bouquet n'est compté que s'il reste cinq jours pleins. Nos sources ne disent pas ce que devient le temps en trop.", 'A started day counts as a full Kat Flower, and a Kat Bouquet only counts when five full days are left. Our sources do not say what happens to the extra time.')}</p>
      <p>${L("La Kat Flower s'achète aussi 500 Bits chez Elizabeth. L'attribut Kat's Favorite (Kiwi Shard) raccourcit l'attente de 1 à 10 % : il n'est pas compté ici.", "The Kat Flower also costs 500 Bits from Elizabeth. The Kat's Favorite attribute (Kiwi Shard) shortens the wait by 1 to 10%: it is not counted here.")}</p>
      <p class="releve">${L('Sources, lues le 29 décembre 2026 :', 'Sources, read on December 29, 2026:')} <a href="${W}Kat" rel="noopener">wiki, Kat</a>, <a href="${W}Kat_Flower" rel="noopener">wiki, Kat Flower</a>, <a href="https://hypixel.net/threads/5577656" rel="noopener">${L("annonce d'Hypixel sur le Kat Bouquet (0.19.10)", 'Hypixel post on the Kat Bouquet (0.19.10)')}</a>.</p></details></section>`;
  }

  function fiche(m, f, k) {
    const fin = [[L('Revente', 'Resale'), plein(f.vente)], [L('Gain', 'Profit'), plein(f.gain), 'gain'], [L('Marge', 'Margin'), pct(f.marge)]], p = PLAFOND[m];
    if (m === 'kat') {
      const [pet, ...reste] = f.ing, mat = reste.filter(i => i.via !== 'coins'), prix = mat.reduce((a, i) => a + i.q * i.pu, 0);
      return carte(f.id, k, [[L('Achat', 'Purchase'), plein(pet.pu)], [L('Amélioration', 'Upgrade'), plein(f.cout - pet.pu)], ...fin, null, echanges(f), [L('Rareté visée', 'Target rarity'), NOMS_RANGS[rang(f.id)], 'r-' + rang(f.id)], [L('Durée', 'Time'), duree(f.duree)], null, ...lignesSaut(f), null,
        [L('Matériaux', 'Materials'), mat.length ? plein(prix) : L('Aucun', 'None')], ...mat.slice(0, 3).map((i, n) => [n ? '' : L('Liste', 'List'), `${nf.format(i.q)} × ${esc(joli(i.id))}`])], { s: f.s });
    }
    if (VENTE[m]) fin[0][0] = VENTE[m];
    const total = p && [p, `${plein(f.plafond)}<small>${nf.format(f.unites)} ${unite(f.unites)}</small>`];
    return carte(f.id, k, [[COUT[m] || L('Coût du craft', 'Craft cost'), plein(f.cout)], ...fin, echanges(f), f.pnj && [L('Vendeur', 'Seller'), esc(f.pnj) + (presence(f.pnj) ? ` <small class="alerte">${esc(presence(f.pnj).bref)}</small>` : '')], f.duree && [L('Durée', 'Time'), duree(f.duree)],
      m === 'avance' && [L('Cycle', 'Cycle'), `${duree((f.tAchat + f.tVente) * 3600)}${L(' pour ', ' for ')}${nf.format(f.unites)} ${unite(f.unites)}`], m === 'recents' && [L('Vendu le', 'Sold on'), quand(f.t)], f.plus && [L('Avec', 'With'), esc(HDVLecture.ajouts(f.plus))],
      f.etapes && [L('À ajouter', 'To add'), esc(f.etapes.slice(0, 2).map(e => e[0]).join(', ')) + (f.etapes.length > 2 ? L(`, et ${f.etapes.length - 2} autre${f.etapes.length > 3 ? 's' : ''}`, `, and ${f.etapes.length - 2} more`) : '')], ...(total && f.volume !== null ? [null, total] : [])], {
      badge: f.etages?.length && L('Multi-étapes', 'Multi-step'), s: f.s,
      pied: (m === 'craft' || m === 'forge' ? `<p class="req">${conditions(f).slice(0, 3).map(r => `${L('Demande :', 'Requires:')} <b>${esc(r)}</b>`).join('<br>') || L('Aucune condition connue', 'No known requirement')}</p>` : '') + '',
    });
  }

  // Détail d'une carte, dans une fenêtre. Pour un craft : quantité, recette, liste d'achats et étapes, avec le choix d'acheter ou de fabriquer.
  const dl = l => `<dl>${l.filter(Boolean).map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>`;
  const PRESSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3H3v11h10V3h-2M5 1.5h6v3H5z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const copie = (x, quoi, visible) => `<button type="button" class="mini" data-u="${esc(x)}" aria-label="${L('Copier', 'Copy')} ${esc(quoi)}">${PRESSE}<span data-t>${visible}</span></button>`;
  let ouvert = null;
  // Une ligne d'objet : icône, nom (vers sa page), quantité, coût à comparer, boutons de copie.
  function article(x, niveau, plus = '') {
    const n = x.n, prix = x.via === 'coins' ? '' : `<button type="button" class="prix" data-c="${esc(x.id)}" data-n="${n}" aria-expanded="false">${plein(x.c)} · ${L('Comparer', 'Compare')}</button>`;
    return `<li style="--niv:${niveau}"><div class="article">${x.via === 'coins' ? `<b>${plein(n)}</b> ${L('à payer', 'to pay')}` : `${dessin(x.id)}<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <span>(${nf.format(n)}x)</span>${prix}${plus}${copie(nom(x.id), L('le nom', 'the name'), '')}${n > 1 ? copie(String(n), L('la quantité', 'the quantity'), nf.format(n)) : ''}`}</div>${x.mince ? L('<small class="alerte">Plus que le carnet visible au bazar : le vrai coût sera plus haut.</small>', '<small class="alerte">More than the visible Bazaar order book: the real cost will be higher.</small>') : ''}</li>`;
  }
  const lignesArbre = (l, niveau) => l.map(d => article(d, niveau,
    d.craft !== null && d.achat !== null ? `<button type="button" class="choix" data-choix="${esc(d.id)}" data-v="${d.fils ? 'achat' : 'craft'}">${d.fils ? L('Acheter :', 'Buy:') : L('Fabriquer :', 'Craft:')} ${plein(d.fils ? d.achat : d.craft)}</button>` : '') + (d.fils ? lignesArbre(d.fils, niveau + 1) : '')).join('');
  function detailCraft(m, f) {
    const s = ouvert, r = Calc.arbre(Prix.p, recettes, f.id, s.n, { ...options(), forge: m === 'forge', choix: s.choix, defaut: $('etages').checked ? null : 'achat' });
    if (!r) return L('<p class="alerte">Impossible de réunir cette quantité avec les prix actuels. Essaie un nombre plus petit.</p>', `<p class="alerte">This quantity can't be gathered at current prices. Try a smaller number.</p>`);
    const c = conditions({ id: f.id, etages: r.etages });
    return `<h3>${L('Recette', 'Recipe')}</h3>${grilleRecette(r.d.r, f.id, r.vente ? plein(r.vente / r.n * r.d.r.q) : L('Prix inconnu', 'Unknown price'))}
      <div class="tuiles"><div><span>${L('Coût des achats', 'Purchase cost')}</span><b>${plein(r.cout)}</b></div><div${r.gain > 0 ? '' : ' class="perte"'}><span>${L('Gain potentiel, après taxes', 'Possible profit, after taxes')}</span><b>${r.vente ? plein(r.gain) : L('Inconnu', 'Unknown')}</b></div></div>
      ${r.n !== s.n ? `<p class="releve">${L(`Cette recette donne ${nf.format(r.d.r.q)} exemplaires à la fois : calcul pour ${nf.format(r.n)}.`, `This recipe makes ${nf.format(r.d.r.q)} at a time: calculated for ${nf.format(r.n)}.`)}</p>` : ''}
      ${c.length ? `<p>${L('Demande :', 'Requires:')} <b>${c.map(esc).join(', ')}</b></p>` : ''}${f.duree ? `<p>${L('Durée de forge :', 'Forge time:')} <b>${duree(f.duree)}</b> ${L('par exemplaire et par emplacement', 'per item and per slot')}</p>` : ''}
      <h3>${L("Liste d'achats", 'Shopping list')}</h3><p class="releve">${L('Les ingrédients identiques sont additionnés pour tout acheter en une fois.', 'Identical ingredients are added up so you can buy everything at once.')}</p><ul class="articles">${[...r.liste].sort((a, b) => b.c - a.c).map(x => article(x, 0)).join('')}</ul>
      <h3>${L('Étapes de la recette', 'Recipe steps')}</h3><p class="releve">${L("Chaque ingrédient est fabriqué si c'est au moins 1 % moins cher. Le bouton bleu change ce choix.", 'Each ingredient is crafted when that is at least 1% cheaper. The blue button changes this choice.')}</p><ul class="articles">${lignesArbre(r.d.fils, 0)}</ul>
      <h3>${L('Calcul', 'Calculation')}</h3>${dl([[L('Revente', 'Resale'), r.vente ? plein(r.vente) : L('Inconnue', 'Unknown')], r.vente && [L('Taxes et frais', 'Taxes and fees'), '−' + plein(r.frais)], [L('Coût', 'Cost'), '−' + plein(r.cout)], r.vente && [L('Gain', 'Profit'), plein(r.gain), r.gain > 0 ? 'gain' : 'baisse'], r.vente && [L('Marge', 'Margin'), pct(r.gain / r.cout)], ['Revendu', OU[r.ou] || L('Nulle part', 'Nowhere')], echanges(f)])}`;
  }
  function detailSimple(m, f) {
    const lot = f.parCraft || 1, net = f.gain + f.cout, x = Prix.p[f.id], fois = parLots(m, f) ? Math.ceil(ouvert.n / lot) : 1, total = fois * lot;
    // Achat immédiat : le carnet est parcouru pour toute la quantité.
    const liste = f.ing?.filter(i => i.q).map(i => { const b = i.via === 'bazar' && fini(Prix.p[i.id][0]) && val('achat') === 'direct' && Calc.acheter(Prix.p, i.id, i.q * fois, 'direct'); return { id: i.id, n: i.q * fois, c: b ? b.cout : i.pu * i.q * fois, via: i.via, mince: b && !b.profond }; }), mise = liste?.reduce((s, i) => s + i.c, 0), gagne = liste && net * total - mise;
    return `${f.pnj ? `<p>${L('À acheter chez', 'Buy from')} <b>${esc(f.pnj)}</b>.</p>${presence(f.pnj) ? `<p class="alerte">${esc(presence(f.pnj).dit)}</p>` : ''}${exigence(f.pnj, f.id) ? `<p class="alerte">${L('Demande :', 'Requires:')} ${esc(exigence(f.pnj, f.id))}</p>` : ''}` : ''}
      <div class="tuiles"><div><span>${COUT[m] || L('Coût', 'Cost')}</span><b>${plein(f.cout)}</b></div><div><span>${L('Gain potentiel, après taxes', 'Possible profit, after taxes')}</span><b>${plein(f.gain)}</b></div></div>
      ${liste ? `<h3>${L("Liste d'achats", 'Shopping list')}${total > 1 ? L(` pour ${nf.format(total)} exemplaires`, ` for ${nf.format(total)} items`) : ''}</h3><ul class="articles">${liste.map(i => article(i, 0)).join('')}</ul>${total > 1 ? dl([[L('Coût total', 'Total cost'), plein(mise)], [L('Gain total', 'Total profit'), plein(gagne), gagne > 0 ? 'gain' : 'baisse']]) : ''}` : ''}
      ${f.etapes ? `<h3>${L('À faire', 'To do')}</h3>${dl([[L("Acheter l'objet nu", 'Buy the clean item'), plein(f.base)], ...f.etapes.map(([n, c]) => [esc(n), plein(c)])])}` : ''}
      <h3>${L('Calcul', 'Calculation')}${lot > 1 ? L(' pour un exemplaire', ' for one item') : ''}</h3>${dl([[VENTE[m] || L('Revente', 'Resale'), plein(f.vente)], f.vente - net > 0.005 && [L('Taxes et frais', 'Taxes and fees'), '−' + plein(f.vente - net)], [L('Coût', 'Cost'), '−' + plein(f.cout)], [L('Gain', 'Profit'), plein(f.gain), 'gain'], [L('Marge', 'Margin'), pct(f.marge)], echanges(f), f.duree && [L('Durée', 'Time'), duree(f.duree)], PLAFOND[m] && f.volume !== null && [PLAFOND[m], `${plein(f.plafond)}${L(', avec', ', with')} ${nf.format(f.unites)} ${unite(f.unites)}`]])}
      ${m === 'kat' ? `<h3>${L("Sauter toute l'attente", 'Skip the whole wait')}</h3>${dl(lignesSaut(f))}<p class="releve">${L(`Prix du ${quand(H.t)}.`, `Prices from ${quand(H.t)}.`)}</p>` : ''}
      ${m === 'avance' ? `<h3>${L('Durée du cycle', 'Cycle time')}</h3>${dl([[L('Pour acheter', 'To buy'), duree(f.tAchat * 3600)], [L('Pour vendre', 'To sell'), duree(f.tVente * 3600)], [L('Gain du cycle', 'Profit per cycle'), plein(f.total)], f.stockJours !== null && [L('Offres en place', 'Offers in line'), L(`${nf1.format(f.stockJours)} jours d'achats, ${nf.format(f.offres)} vendeurs`, `${nf1.format(f.stockJours)} days of buying, ${nf.format(f.offres)} sellers`), f.stockJours > 3 && 'alerte']])}` : ''}
      ${x && f.ou !== 'hdv' ? `<h3>${L('Au bazar en ce moment', 'At the Bazaar right now')}</h3>${dl([[L('Achat immédiat', 'Instant buy'), fini(x[0]) ? plein(x[0]) : L('Aucune offre', 'No offers')], [L('Vente immédiate', 'Instant sell'), fini(x[1]) ? plein(x[1]) : L('Aucun ordre', 'No orders')]])}` : ''}`;
  }
  const estCraft = m => m === 'craft' || m === 'forge';
  const parLots = (m, f) => f.ing && m !== 'kat' && !estCraft(m);
  function detail() {
    const { m, f } = ouvert, s = FlipsCalc.fiabilite(f, contexte());
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${dessin(f.id)}<a class="r-${rang(f.id)}" href="${lieu(f.id)}">${esc(joli(f.id))}</a></h2>${Favoris.bouton((m === 'recents' ? 'objet' : m) + '/' + f.id, joli(f.id))}<button type="button" class="petit" data-fermer>${L('Fermer', 'Close')}</button></div>
      ${estCraft(m) ? `<div class="ligne"><label>${L('Quantité', 'Quantity')}<input id="f-n" type="number" inputmode="numeric" min="1" max="9999" value="${ouvert.n}"></label><label>${L('Acheter', 'Buy')}<select id="f-achat">${$('achat').innerHTML}</select></label></div>` : parLots(m, f) ? `<div class="ligne"><label>${L('Quantité', 'Quantity')}<input id="f-n" type="number" inputmode="numeric" min="1" max="9999" value="${ouvert.n}"></label></div>` : ''}
      <div id="f-detail">${estCraft(m) ? detailCraft(m, f) : detailSimple(m, f)}</div>
      ${m === 'recents' ? '' : `<h3>${L('Fiabilité', 'Reliability')}</h3><p>${badge(s)}</p>${s.l.length ? `<ul class="signaux">${raisons(s).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${s.niveau ? L("Aucun signal d'alerte dans nos relevés. Vérifie quand même les prix en jeu.", 'No warning sign in our records. Still check the prices in game.') : L("Moins de quatre ventes connues : impossible de confirmer le prix de revente.", "Fewer than four known sales: the resale price can't be confirmed.")}</p>`}<p id="f-histo" class="releve"></p>`}
      <div class="actions"><a class="bouton" href="${lieu(f.id)}">${L("Voir l'évolution du prix", 'See the price history')}</a></div>`;
    if ($('f-achat')) $('f-achat').value = $('achat').value;
    if (m !== 'recents') Histo.charger(Calc.tranche(f.id)).then(async () => {
      await Histo.actualiser(Calc.tranche(f.id));
      if (ouvert?.f !== f || !$('f-histo')) return;
      const l = Histo.milieux(f.id).filter(p => p[0] > Date.now() - 7 * 864e5), med = l.length >= 8 && l.at(-1)[0] - l[0][0] >= 864e5 ? Calc.mediane(l.map(p => p[1])) : null, e = med && l.at(-1)[1] / med - 1;
      $('f-histo').textContent = med ? L(`Sur nos relevés des sept derniers jours, le prix actuel est ${Math.abs(e) < 0.02 ? 'proche de la médiane' : `${pct(Math.abs(e))} ${e > 0 ? 'au-dessus' : 'en dessous'} de la médiane`} (${plein(med)}).`, `In our records of the last seven days, the current price is ${Math.abs(e) < 0.02 ? 'close to the median' : `${pct(Math.abs(e))} ${e > 0 ? 'above' : 'below'} the median`} (${plein(med)}).`) : L("Pas encore un jour complet de relevés pour cet objet : impossible de comparer avec son prix habituel.", "Not yet a full day of records for this item: it can't be compared with its usual price.");
    });
  }
  function comparaison(b) {
    const li = b.closest('li'), vieux = li.querySelector('.compare'), id = b.dataset.c, n = +b.dataset.n;
    b.setAttribute('aria-expanded', !vieux);
    if (vieux) return vieux.remove();
    const l = Calc.comparer(Prix.p, recettes, id, n, options());
    li.insertAdjacentHTML('beforeend', `<div class="compare">${dl(l.map(([t, c, mince], k) => [nomFacon(t), plein(c) + (mince ? L('<small class="alerte">au moins : carnet visible épuisé</small>', '<small class="alerte">at least: visible order book used up</small>') : ''), !k && l.length > 1 && 'gain']))}</div>`);
  }

  // Réglages du joueur, communs aux listes et au détail.
  const options = () => ({ budget: Infinity, H: H.p, etages: $('etages').checked, taxe: nombre('taxe', 0, 100), achat: val('achat'), vente: val('vente'), niveau: nombre('niveau', 1, 100), slots: nombre('slots', 1, 7), rapide: nombre('rapide', 0, 90), part: nombre('part', 1, 100), duree: nombre('duree', 1, 1e4) });
  // Méthodes à liste : mêmes filtres et mêmes cartes.
  function liste(m) {
    const q = val('q').trim().toLowerCase(), a = k => m.c.includes(k), montant = (i, vide) => val(i).trim() ? lireMontant(val(i)) : vide;
    const budget = a('budget') ? montant('budget', Infinity) : Infinity, gmin = montant('gmin', 0);
    $('err').textContent = budget && gmin !== null ? '' : L(`${budget ? 'Gain minimum' : 'Budget'} illisible. Exemples : 500k, 10M, 1,5M.`, `Can't read the ${budget ? 'minimum profit' : 'budget'}. Examples: 500k, 10M, 1.5M.`);
    if (!budget || gmin === null) return null;
    const vol = a('vol') ? +val('vol') : 0, stock = a('stock') ? +val('stock') : 1;
    const o = { ...options(), budget, vol };
    const cx = contexte(), fi = m.id === 'recents' ? '' : val('fiab'); caches = 0;
    const tri = a('tri') ? val('tri') : m.id === 'recents' ? 't' : 'gain';
    return CALCUL[m.id](o).filter(f => f.unites > 0 && f.gain >= gmin && (f.volume === null ? (f.stock || 1) >= stock : f.volume >= vol) && ($('sus').checked || !f.suspect)
      && (!a('ou') || !val('ou') || f.ou === val('ou')) && (!a('skins') || $('skins').checked || !/SKIN|^DYE_|_RUNE;/.test(f.id) && !/ Skin$/.test(nom(f.id))) && (!q || joli(f.id).toLowerCase().includes(q)))
      .filter(f => { if (m.id !== 'recents') f.s = FlipsCalc.fiabilite(f, cx); const cache = fi === 'r' && f.s.niveau === 'risque' || fi === 'b' && f.s.niveau !== 'bon'; caches += cache; return !cache; })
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
    if (!r) return L("<p>Aucun relevé assez ancien pour comparer. Reviens dans quelques heures : celui d'aujourd'hui est gardé sur ton appareil.</p>", "<p>No record old enough to compare. Come back in a few hours: today's is kept on your device.</p>");
    const q = val('q').trim().toLowerCase(), sens = val('sens');
    const v = Calc.mouvements(Prix.p, r.p).filter(x => x.volume >= +val('vol') && Math.abs(x.pct) >= 0.005 && (!sens || (sens === 'h') === x.pct > 0) && (!q || joli(x.id).toLowerCase().includes(q))).sort((a, b) => Math.abs(Math.log1p(b.pct)) - Math.abs(Math.log1p(a.pct)));
    $('plus').hidden = v.length <= vus;
    return `<p>${L('Sur', 'Over')} ${duree((Prix.t - r.t) / 1000)}.</p>` + (v.length ? grille(v.slice(0, vus).map(x => carte(x.id, null, [[L('Avant', 'Before'), plein(x.avant)], [L('Maintenant', 'Now'), plein(x.prix)], [L('Variation', 'Change'), `${x.pct > 0 ? '+' : '−'}${pct(Math.abs(x.pct))}`, x.pct > 0 ? 'gain' : 'baisse'], ['Volume', nf.format(x.volume) + L(' par heure', ' per hour')]]))) : L('<p>Aucune variation avec ces réglages. Baisse le volume minimum.</p>', '<p>No change with these settings. Lower the minimum volume.</p>'));
  }

  function composteur() {
    const r = Calc.composteur(Prix.p, F, { vitesse: nombre('vitesse', 0, 25), multi: nombre('multi', 0, 25), reduction: nombre('reduction', 0, 25), achat: val('achat'), vente: val('vente'), taxe: nombre('taxe', 0, 100) });
    if (!r) return L('<p>Prix insuffisants pour ce calcul en ce moment.</p>', '<p>Not enough prices for this calculation right now.</p>');
    const t = (titre, l, besoin, pris) => `<h2>${titre}</h2><table class="stack"><thead><tr><th>${L('Objet', 'Item')}</th><th class="n">${L("Prix à l'unité", 'Price per item')}</th><th class="n">${L('Quantité par compost', 'Quantity per Compost')}</th><th class="n">${L('Coût par compost', 'Cost per Compost')}</th></tr></thead><tbody>${l.slice(0, 6).map(x => `<tr><td><b>${esc(joli(x.id))}</b>${x.id === pris ? L('<small>Retenu pour le calcul</small>', '<small>Used in the calculation</small>') : ''}</td><td class="n">${coins(x.parUnite * x.n)}</td><td class="n">${nf2.format(besoin / x.n)}</td><td class="n">${coins(x.parUnite * besoin)}</td></tr>`).join('')}</tbody></table>`;
    return `<div class="chiffres"><div><b class="${r.gainHeure > 0 ? 'gain' : 'baisse'}">${coins(r.gainHeure)}</b>${L('de gain par heure', 'profit per hour')}</div><div><b>${nf1.format(r.parHeure)}</b>${L('Compost par heure', 'Compost per hour')}</div><div><b>${coins(r.gainHeure * 24)}</b>${L('par jour sans interruption', 'per day without a break')}</div></div>
      <p>${L('Chaque heure :', 'Every hour:')} ${nf.format(r.qM)} ${esc(joli(r.m.id))} ${L('et', 'and')} ${nf1.format(r.qC)} ${esc(joli(r.c.id))}. ${L('Le Compost se revend', 'Compost sells for')} ${coins(r.vente)}.</p>${t(L('Matière organique', 'Organic matter'), r.matiere, r.besoinM, r.m.id)}${t(L('Carburant', 'Fuel'), r.carburant, r.besoinC, r.c.id)}`;
  }

  function plumes() {
    const r = Calc.ananke(marche(), F.rng, { vente: val('vente'), taxe: nombre('taxe', 0, 100) }), q = val('q').trim().toLowerCase();
    if (!r) return L("<p>Aucune Ananke Feather en vente dans ce relevé : impossible de comparer.</p>", '<p>No Ananke Feather for sale in this record: nothing to compare.</p>');
    const l = r.liste.filter(x => !q || joli(x.id).toLowerCase().includes(q));
    $('plus').hidden = l.length <= vus;
    return `<div class="chiffres"><div><b>${coins(r.plume)}</b>${L('la plume la moins chère', 'cheapest feather')}</div></div>${grille(l.slice(0, vus).map(x => carte(x.id, null, [[L('Plumes', 'Feathers'), nf2.format(x.plumes)], [L('Coût des plumes', 'Feather cost'), plein(x.cout)], [L('Revente', 'Resale'), plein(x.vente)], [L('Gain', 'Profit'), plein(x.gain), x.gain > 0 ? 'gain' : 'baisse'], echanges(x), null, [L('Par plume', 'Per feather'), plein(x.valeur)]])))}`;
  }

  // Selon ton budget : toutes les méthodes chiffrées de la même façon, sur un seul cycle.
  const PARMI = ['bazar', 'craft', 'forge', 'kat', 'pnj', 'inverse', 'livres', 'fusion'], titreDe = m => METHODES.find(x => x.id === m).t;
  $('parmi').insertAdjacentHTML('beforeend', PARMI.map(m => `<label class="coche"><input type="checkbox" data-parmi="${m}"${memoire.lire('flips.sans', []).includes(m) ? '' : ' checked'}>${titreDe(m)}</label>`).join(''));
  $('parmi').addEventListener('change', () => { memoire.ecrire('flips.sans', [...document.querySelectorAll('[data-parmi]:not(:checked)')].map(x => x.dataset.parmi)); change(); });
  let faites = {}, etape;
  function selonBudget() {
    const vide = !val('budget').trim(), budget = vide ? 1e7 : lireMontant(val('budget'));
    if (!budget) { $('err').textContent = L('Budget illisible. Exemples : 500k, 10M, 1,5M.', "Can't read the budget. Examples: 500k, 10M, 1.5M."); return ''; }
    const l = [...document.querySelectorAll('[data-parmi]:checked')].map(x => x.dataset.parmi), base = options();
    if (!l.length) return L('<p>Coche au moins une méthode.</p>', '<p>Check at least one method.</p>');
    const o = { ...base, budget, heures: +val('horizon'), part: base.part / 100 };
    // Une méthode à la fois, pour ne pas figer la page ; le budget et la durée ne changent pas ces listes.
    const cle = JSON.stringify(base); if (faites.p !== Prix.p || faites.h !== H || faites.cle !== cle) faites = { p: Prix.p, h: H, cle, l: {} };
    const m0 = l.find(m => !faites.l[m]);
    if (m0 === 'fusion' && !fusionsPretes()) return null;
    if (m0) { clearTimeout(etape); etape = setTimeout(() => { if (actif?.id !== 'budget') return; if (faites.p === Prix.p && faites.h === H) faites.l[m0] = CALCUL[m0](base); rendu(); }); return null; }
    const r = FlipsCalc.classer(Object.fromEntries(l.map(m => [m, faites.l[m]])), o, contexte()), p = r.plan;
    if (!r.l.length) return L('<p>Aucun flip assez sûr avec ces réglages. Augmente le budget ou la durée, ou coche plus de méthodes.</p>', '<p>No flip is safe enough with these settings. Raise the budget or the time, or check more methods.</p>');
    $('plus').hidden = r.l.length <= vus;
    const temps = h => h < 0.02 ? L('Tout de suite', 'Right away') : L('Environ ', 'About ') + duree(h * 3600), unites = x => `${nf.format(x.n)} ${L(x.n > 1 ? 'exemplaires' : 'exemplaire', x.n > 1 ? 'items' : 'item')}`;
    const une = x => carte(x.id, null, [[L('Méthode', 'Method'), titreDe(x.m)], [L('Quantité', 'Quantity'), unites(x)], [L('Mise', 'Spent'), plein(x.mise)], [L('Revente comptée', 'Resale counted'), plein(x.vente)], [L('Gain', 'Profit'), plein(x.gain), 'gain'], [L('Marge', 'Margin'), pct(x.marge)], [L('Durée', 'Time'), temps(x.heures)]], { s: x.s, lien: `#${x.m}/${encodeURIComponent(x.id)}`, fav: `${x.m}/${x.id}`, n: x.n });
    return `${vide ? L('<p>Exemple avec 10 M : indique ton budget pour un résultat à ta mesure.</p>', '<p>Example with 10M: enter your budget to get your own result.</p>') : ''}
      ${p?.l.length ? `<h2>${L('Notre répartition', 'Our split')}</h2><div class="tuiles"><div><span>${L('Gain estimé', 'Estimated profit')}</span><b>${plein(p.gain)}</b></div><div><span>${L('Mise', 'Spent')}</span><b>${plein(p.mise)}</b><small>${pct(p.mise / budget)} ${L('du budget', 'of the budget')}</small></div><div><span>${L('Durée', 'Time')}</span><b>${temps(p.heures)}</b></div></div>
      <ol class="plan">${p.l.map(x => `<li><a href="#${x.m}/${encodeURIComponent(x.id)}" data-prevu="${x.n}">${dessin(x.id)}<span><b>${esc(joli(x.id))}</b><small>${titreDe(x.m)}, ${unites(x)}</small><small><b>${L('Pourquoi ?', 'Why?')}</b> ${pct(x.marge)} ${L('de marge', 'margin')}, ${temps(x.heures).replace(/^./, y => y.toLowerCase())}, ${(s => s?.l.length ? esc(raisons(s)[0].replace(/^./, y => y.toLowerCase()).replace(/\.$/, '')) : s?.niveau ? L('aucun signal d’alerte', 'no warning sign') : L('ventes peu connues', 'few known sales'))(r.l.find(y => y.id === x.id)?.s)}.</small></span></a><span class="n"><b class="gain">+${coins(x.gain)}</b><small>${L(`${coins(x.mise)} de mise`, `${coins(x.mise)} spent`)}</small></span></li>`).join('')}</ol><p class="d-note"><b>${L('Pourquoi cette répartition ?', 'Why this split?')}</b> ${L('Nous comparons deux façons de choisir, par gain et par marge, et gardons celle qui rapporte le plus. Cinq flips au plus, 40 % du budget au plus sur un seul, et jamais deux fois le même ingrédient, pour ne pas tout perdre si un prix bouge.', 'We compare two ways of choosing, by profit and by margin, and keep the one that earns the most. Five flips at most, no more than 40% of the budget on one, and never the same ingredient twice, so one price move does not cost you everything.')}</p>` : ''}
      <h2>${L('Tous les flips, si tu mises tout sur un seul', 'All flips, if you put everything on one')}</h2><p class="releve">${L(`${nf.format(r.l.length)} flips tiennent dans ton budget et ta durée. ${nf.format(r.ecartes)} jugés risqués sont écartés. C'est une estimation : les prix bougent, et d'autres joueurs visent les mêmes objets.`, `${nf.format(r.l.length)} flips fit your budget and your time. ${nf.format(r.ecartes)} rated risky are left out. This is an estimate: prices move, and other players want the same items.`)}</p>${grille(r.l.slice(0, vus).map(une))}`;
  }
  // Top des ventes : ressources à farmer les plus vendues par tous les joueurs, et vente immédiate de la quantité du joueur.
  let familles = null, sansListe = false, archive = null, heureVoulue = null;
  function heures() {
    const s = $('v-heure'), l = archive ? archive.l.map((x, i) => [x, i]).reverse().slice(0, 24) : [];
    const h = t => new Date(t).toLocaleString(LOCALE, { hour: '2-digit', minute: '2-digit' });
    s.innerHTML = `<option value="">${L('Moyenne des 7 derniers jours', 'Average of the last 7 days')}</option>` + l.map(([[a, b]]) => `<option value="${b}">${h(a)} ${L('à', 'to')} ${h(b)}, ${new Date(a).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })}</option>`).join('');
    // Sans choix du joueur : la dernière heure comptée, si elle est récente ; sinon la moyenne.
    const [a] = l[0] || [], defaut = a && Date.now() - a[1] < 3 * 36e5 ? String(a[1]) : '';
    s.value = heureVoulue !== null && (!heureVoulue || l.some(([x]) => String(x[1]) === heureVoulue)) ? heureVoulue : defaut;
  }
  function topDesVentes() {
    if (!window.RESSOURCES) { if (sansListe) return `<p class="alerte">${L('La liste des ressources n’a pas pu être chargée. Recharge la page.', 'The resource list could not be loaded. Reload the page.')}</p>`; injecter('data/ressources.js').catch(() => { sansListe = true; }).then(() => { if (actif?.id === 'ventes') rendu(); }); return null; }
    familles ||= FlipsCalc.farmables(window.RESSOURCES, F.recettes, Prix.p);
    const lu = lireMontant(val('v-lot')), n = lu === null ? null : Math.floor(lu), ok = n >= 1 && n <= 1e9, taxe = nombre('taxe', 0, 100), q = val('q').trim().toLowerCase(), cx = contexte(), fi = val('fiab');
    if (!ok) $('err').textContent = L('Quantité illisible. Écris un nombre entre 1 et 1 000 000 000, par exemple 71 680 ou 10k.', "Can't read the quantity. Enter a number between 1 and 1,000,000,000, for example 71,680 or 10k.");
    const k = archive ? archive.l.findIndex(x => String(x[1]) === val('v-heure')) : -1, col = o => Object.fromEntries(Object.entries(o).map(([i, l]) => [i, l[k] ?? null])), heure = k < 0 ? null : { v: col(archive.v), p: col(archive.p) };
    let caches = 0;
    const l = FlipsCalc.topVentes(Prix.p, familles, { q: ok ? n : null, taxe, tri: val('v-tri'), heure }).map((x, i) => ({ ...x, no: i + 1, s: FlipsCalc.fiabiliteVente(x.id, cx) }))
      .filter(x => !q || joli(x.id).toLowerCase().includes(q)).filter(x => { const c = fi === 'r' && x.s.niveau === 'risque' || fi === 'b' && x.s.niveau !== 'bon'; caches += c; return !c; });
    $('plus').hidden = l.length <= vus;
    const lot = x => !ok ? '' : !x.lot ? inconnu() : !x.lot.profond ? `<span class="alerte">${L('Carnet insuffisant pour cette quantité', 'Order book too short for this quantity')}</span><small>${L(`${nf.format(x.lot.visible)} vendables aux prix visibles`, `${nf.format(x.lot.visible)} can be sold at the visible prices`)}</small>`
      : `<b class="gain">${plein(x.lot.net)}</b><small>${L(`${prixUn(x.lot.moyen)} pièce avant taxe`, `${prixUn(x.lot.moyen)} each before tax`)}, ${x.lot.baisse < 0.0005 ? L('le prix ne baisse pas', 'the price does not drop') : L(`${pct(x.lot.baisse)} sous le meilleur prix`, `${pct(x.lot.baisse)} below the best price`)}</small>`;
    const une = x => `<tr><td><div class="v-nom"><b>${x.no}.</b>${dessin(x.id)}<div><a class="r-${rang(x.id)}" href="${lieu(x.id)}"><b>${esc(joli(x.id))}</b></a><small><a href="ressources.html#${encodeURIComponent(x.res)}">${L('Comment la farmer', 'How to farm it')}</a></small>${x.s.niveau === 'bon' ? '' : badge(x.s) + (x.s.l.length ? `<small>${esc(raisons(x.s)[0])}</small>` : '')}</div></div></td><td class="n">${x.n === null ? inconnu() : x.n < 100 ? nf1.format(x.n) : nf.format(x.n)}</td><td class="n">${x.coins === null ? inconnu() : `<b>${coins(x.coins)}</b>`}</td><td class="n">${lot(x)}</td></tr>`;
    return `<p><b>${L('Les coins par heure sont le total vendu par tous les joueurs, pas ce que tu peux gagner seul.', 'Coins per hour is the total sold by all players, not what you can earn alone.')}</b> ${heure ? L('Ventes immédiates comptées pendant l’heure choisie, au prix relevé à la fin de cette heure et avant taxe.', 'Instant sells counted during the chosen hour, at the price recorded when it ended and before tax.') : L('Ventes immédiates, en moyenne sur les sept derniers jours, au prix du moment et avant taxe.', 'Instant sells, averaged over the last seven days, at the current price and before tax.')}</p>
      ${archive?.l.length ? '' : `<p class="releve">${L('Le classement heure par heure arrivera ici dès que nos premiers relevés seront enregistrés.', 'The hour-by-hour ranking will show up here once our first records are saved.')}</p>`}
      ${l.length ? `<table class="stack v-top"><thead><tr><th>${L('Ressource', 'Resource')}</th><th class="n">${heure ? L('Vendues cette heure', 'Sold this hour') : L('Vendues par heure', 'Sold per hour')}</th><th class="n">${heure ? L('Coins cette heure, tous joueurs', 'Coins this hour, all players') : L('Coins par heure, tous joueurs', 'Coins per hour, all players')}</th><th class="n">${ok ? L(`Vendre ${nf.format(n)} d’un coup, après taxe`, `Sell ${nf.format(n)} at once, after tax`) : L('Ta vente', 'Your sale')}</th></tr></thead><tbody>${l.slice(0, vus).map(une).join('')}</tbody></table>` : `<p>${L('Aucune ressource ne correspond.', 'No resource matches.')}</p>`}
      ${caches ? `<p class="releve">${L(`${nf.format(caches)} ressource${caches > 1 ? 's' : ''} cachée${caches > 1 ? 's' : ''} par le réglage « Fiabilité ».`, `${nf.format(caches)} resource${caches > 1 ? 's' : ''} hidden by the "Reliability" setting.`)}</p>` : ''}`;
  }
  // Favoris, en haut de la grille des méthodes.
  function favoris() {
    const l = Favoris.liste(), cx = contexte(), o = options(), faits = {};
    $('favoris').hidden = !l.length;
    const cartes = l.map(k => {
      const [m, ...reste] = k.split('/'), id = reste.join('/');
      if (m === 'objet') {
        const x = Prix.p[id], h = H.p[id];
        return carte(id, null, x ? [[L('Achat immédiat', 'Instant buy'), fini(x[0]) ? plein(x[0]) : L('Aucune offre', 'No offers')], [L('Vente immédiate', 'Instant sell'), fini(x[1]) ? plein(x[1]) : L('Aucun ordre', 'No orders')]] : h ? [[L('Annonce la moins chère', 'Cheapest auction'), plein(h[0])], [L('En vente', 'For sale'), nf.format(h[2])]] : [[L('Prix', 'Price'), L('Inconnu en ce moment', 'Unknown right now')]], { fav: k });
      }
      if (!Object.hasOwn(CALCUL, m)) return '';
      const f = (faits[m] ||= CALCUL[m](o)).find(x => x.id === id);
      return f ? carte(id, null, [[L('Méthode', 'Method'), titreDe(m)], [COUT[m] || L('Coût du craft', 'Craft cost'), plein(f.cout)], [L('Gain', 'Profit'), plein(f.gain), 'gain'], [L('Marge', 'Margin'), pct(f.marge)]], { fav: k, lien: '#' + m + '/' + encodeURIComponent(id), s: FlipsCalc.fiabilite(f, cx) })
        : carte(id, null, [[L('Méthode', 'Method'), titreDe(m)], [L('Gain', 'Profit'), L('Pas rentable en ce moment', 'Not profitable right now')]], { fav: k });
    }).join('');
    $('favoris').innerHTML = l.length ? `<h2>${L('Tes favoris', 'Your favorites')}</h2><ul class="fiches">${cartes}</ul><h2>${L('Toutes les méthodes', 'All methods')}</h2>` : '';
  }
  document.addEventListener('favoris', () => { if (!actif) { favoris(); $('favoris').querySelector('.etoile')?.focus({ preventScroll: true }); } });

  const maire = () => Maires.rendu(election, { carte, grille });

  const LIBRES = { budget: selonBudget, ventes: topDesVentes, hdv: () => '', variations, composteur, ananke: plumes, maire, guides: () => GUIDES };
  function etatHdv() {
    const age = (Date.now() - H.t) / 1000;
    $('hdv').textContent = L(`Hôtel des ventes : ${direct ? 'lu en direct' : 'relevé enregistré'} le ${quand(H.t)}, il y a ${duree(age)}.`, `Auction House: ${direct ? 'read live' : 'saved record from'} ${quand(H.t)}, ${duree(age)} ago.`);
    $('hdv').className = age > 900 && actif?.id === 'recents' ? 'alerte' : '';
  }
  // Méthode dont le résultat est à l'écran : pendant un nouveau calcul, l'ancien reste affiché.
  let methode = null; const CALCULE = `<p class="calcul">${L('Calcul en cours…', 'Working it out…')}</p>`;
  function rendu() {
    if (!actif) { methode = null; return favoris(); }
    $('plus').hidden = true; $('err').textContent = ''; etatHdv();
    const m = actif;
    if (LIBRES[m.id] && !$('f-filtres').open) $('f-filtres').open = true;
    if (LIBRES[m.id]) { const h = LIBRES[m.id](); if (h !== null) $('res').innerHTML = h; else if (methode !== m.id) $('res').innerHTML = CALCULE; methode = m.id; return; }
    methode = m.id;
    if (m.id === 'fusion' && !fusionsPretes()) { $('res').innerHTML = CALCULE; return; }
    const l = liste(m);
    if (!l) return;
    $('plus').hidden = l.length <= vus;
    $('res').innerHTML = (m.id === 'kat' ? sautsKat() : '') + (l.length ? grille((affiches = l.slice(0, vus)).map((f, k) => fiche(m.id, f, k))) : `<p>${L('Aucun flip ne correspond.', 'No flip matches.')} ${m.id === 'recents' ? L('Laisse la page ouverte : les ventes arrivent chaque minute.', 'Leave the page open: sales come in every minute.') : L('Baisse le volume ou le nombre en vente, ou augmente le budget.', 'Lower the volume or the number for sale, or raise the budget.')}</p>`);
    $('consigne').textContent = L('Clique sur une carte pour voir le détail.', 'Click a card to see the details.') + (caches ? L(` ${nf.format(caches)} flip${caches > 1 ? 's' : ''} ${val('fiab') === 'b' ? 'moins sûr' : 'risqué'}${caches > 1 ? 's' : ''} caché${caches > 1 ? 's' : ''} : change « Fiabilité » pour ${caches > 1 ? 'les' : 'le'} voir.`, ` ${nf.format(caches)} ${val('fiab') === 'b' ? 'less safe' : 'risky'} flip${caches > 1 ? 's' : ''} hidden: change "Reliability" to see ${caches > 1 ? 'them' : 'it'}.`) : '');
  }
  const change = () => { vus = PAS; rendu(); };

  // Une adresse par méthode (flips.html#kat) : le bouton retour du navigateur ramène à la grille.
  const boite = $('fiche'), cleDe = f => f.id + (f.t ? '@' + f.t : '');
  // flips.html#craft/OBJET ouvre la fenêtre de cet objet : le bouton retour y ramène depuis la page d'un ingrédient.
  function montrer(cle) {
    if (!cle) { if (boite.open) boite.close(); return; }
    if (actif.id === 'guides') { const g = $('g-' + cle); g?.scrollIntoView(); g?.focus({ preventScroll: true }); return; }
    const k = decodeURIComponent(cle), est = f => cleDe(f) === k, f = affiches.find(est) || (CALCUL[actif.id] && CALCUL[actif.id](options()).find(est));
    if (!f) return history.replaceState(null, '', '#' + actif.id);
    if (ouvert?.cle !== k || ouvert.m !== actif.id) ouvert = { cle: k, m: actif.id, n: prevu || f.parCraft || 1, choix: {} };
    prevu = 0;
    ouvert.f = f; detail();
    if (!boite.open) { boite.showModal(); boite.scrollTop = 0; }
  }
  let prevu = 0, hauteur = 0;
  function ouvrir(deplacer) {
    const avant = actif, [mid, cle] = location.hash.slice(1).split('/');
    actif = METHODES.find(m => m.id === mid) || null;
    if (deplacer && actif && avant === actif) return montrer(cle);
    if (boite.open) boite.close();
    $('accueil').hidden = !!actif; $('outil').hidden = !actif;
    document.title = actif ? L(`${actif.t} : Flips SkyBlock`, `${actif.t}: SkyBlock flips`) : L('Flips Hypixel SkyBlock : toutes les méthodes, prix en direct', 'Hypixel SkyBlock flips: every method, live prices');
    clearInterval(suivi);
    $('ah').hidden = actif?.id !== 'hdv'; Encheres[actif?.id === 'hdv' ? 'ouvrir' : 'fermer']();
    if (actif) {
      const m = actif;
      $('titre').textContent = m.t; $('aide').textContent = m.aide; $('b-hdv').hidden = !m.h; $('releve').hidden = ['guides', 'hdv'].includes(m.id);
      const reg = [...m.c, ...(m.c.includes('q') && m.id !== 'ventes' ? ['col'] : []), ...(CALCUL[m.id] ? ['gmin', ...(m.id === 'recents' ? [] : ['fiab'])] : [])];
      $('parmi').hidden = m.id !== 'budget'; $('v-lots').hidden = m.id !== 'ventes';
      $('reglages').hidden = !champs.some(i => reg.includes(i) && $(i).closest('#reglages')); $('consigne').hidden = !CALCUL[m.id];
      for (const i of champs) $(i).closest('label').hidden = !reg.includes(i);
      $('form').hidden = !m.c.length;
      $('questions').innerHTML = `<details class="aide"><summary>${L('Comment ça marche ?', 'How does it work?')}</summary>${[...m.notes, ...(CALCUL[m.id] ? COMMUNES : [])].map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</details>`;
      change();
      if (m.id === 'recents') { const lire = async () => { try { const n = await HDVLecture.ventes(), v = new Map([...n, ...H.v].map(x => [x.join(), x])); H.v = [...v.values()].slice(0, 5000); if (actif === m) rendu(); } catch { /* API absente : on garde le relevé */ } }; lire(); suivi = setInterval(() => { if (!document.hidden) lire(); }, 60000); }
      if (m.id === 'maire') { lireElection(); Maires.charger(() => { if (actif?.id === 'maire') rendu(); }); }
    }
    else rendu();
    // Venu d'un favori ou de « Selon ton budget » : fermer la fenêtre y ramène.
    if (actif && cle && deplacer && (!avant || avant.id === 'budget') && actif.id !== 'guides') { history.replaceState('fiche', ''); montrer(cle); }
    else if (actif && cle) montrer(cle);
    else if (deplacer && hauteur && (!actif || actif.id === 'budget')) { scrollTo(0, hauteur); hauteur = 0; }
    else if (deplacer) { scrollTo(0, 0); if (actif) $('titre').focus({ preventScroll: true }); else if (avant) document.querySelector(`#cartes a[href="#${avant.id}"]`)?.focus(); }
  }
  async function lireElection() {
    try {
      election = HDVLecture.election(await (await fetch(API + 'resources/skyblock/election')).json());
      rendu();
    } catch { /* on garde le relevé daté */ }
  }

  $('conseils').innerHTML = HUB_CONSEILS;
  $('cartes').innerHTML = METHODES.map(m => `<article class="methode"><h2>${icone(m.id)}${esc(m.t)}</h2><div class="corps"><p>${esc(m.d)}</p><a class="bouton fort" href="#${m.id}">${esc(m.b)}</a></div></article>`).join('');
  $('relire').onclick = async () => {
    const b = $('relire'), t = b.textContent;
    b.disabled = true;
    try {
      H = window.HDV = { ...await HDVLecture.lire((n, k) => { b.textContent = L(`Lecture : page ${n} sur ${k}`, `Reading: page ${n} of ${k}`); }) }; direct = true; rendu();
    } catch { etatHdv(); $('hdv').textContent += L(" La lecture en direct a échoué : l'API d'Hypixel n'est pas joignable depuis cette page.", " Live reading failed: the Hypixel API can't be reached from this page."); $('hdv').className = 'alerte'; }
    b.disabled = false; b.textContent = t;
  };
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s), u = q('[data-u]'), k = q('[data-k]'), c = q('[data-c]'), x = q('[data-choix]');
    const p = q('a[href^="#"]');
    if (p && p.closest('.objet, .plan')) { prevu = +p.dataset.prevu || 0; hauteur = scrollY; }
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
    $('f-detail').innerHTML = (estCraft(ouvert.m) ? detailCraft : detailSimple)(ouvert.m, ouvert.f);
  });
  $('plus').onclick = () => { vus += PAS; rendu(); };
  $('v-lots').onclick = e => { const b = e.target.closest('[data-lot]'); if (b) { $('v-lot').value = b.dataset.lot; $('v-lot').dispatchEvent(new Event('input')); } };
  $('form').addEventListener('submit', e => e.preventDefault());
  $('retour').onclick = e => { e.preventDefault(); location.hash = ''; };
  souvenir('flips', champs.filter(i => !['q', 'ref', 'v-heure'].includes(i)), change);
  for (const i of ['q', 'ref', 'v-heure']) $(i).addEventListener('input', change);
  addEventListener('hashchange', () => ouvrir(true));
  ouvrir(false);
  // Relevé de l'hôtel des ventes refait chaque heure par GitHub : remplace celui du site s'il est plus récent.
  enLigne('hdv.js').then(h => { if (h?.p && h.t > H.t) { H = window.HDV = h; if (h.e?.t > election.t) election = h.e; rendu(); } });
  // Ventes conclues les plus récentes : elles servent à juger la fiabilité.
  enLigne('ventes.js').then(v => { if (v?.s && (v.o?.at(-1) || 0) > (window.VENTES?.o?.at(-1) || 0)) { window.VENTES = v; rendu(); } });
  // Ventes heure par heure, comptées par GitHub (scripts/ventes-heure.js) : absentes tant que rien n'est archivé. Relues toutes les dix minutes.
  const lireArchive = () => enLigne('ventes-heure.js').then(v => { if (!v?.l?.length || !v.v || !v.p || v.l.at(-1)[1] === archive?.l.at(-1)[1]) return; archive = v; heures(); if (actif?.id === 'ventes') rendu(); });
  $('v-heure').addEventListener('input', e => { heureVoulue = e.target.value; }, true);
  lireArchive(); setInterval(() => { if (!document.hidden && actif?.id === 'ventes') lireArchive(); }, 6e5);
  Prix.suivre(() => {
    // Un relevé toutes les 6 heures, cinq au plus : c'est tout l'historique disponible.
    if (Prix.direct && Prix.t - (releves.at(-1)?.t || 0) > 6 * 3600e3) { releves.push({ t: Prix.t, p: Calc.milieux(Prix.p) }); while (releves.length > 5) releves.shift(); memoire.ecrire('flips.releves', releves); }
    rendu();
  });
}
