// Page « Donjons », parties « Coffres » et « Étages », et choix de la partie. Calculs : assets/coffres.js. Butins : data/coffres.js. Fiches : data/etages.js.
{
  const K = window.COMPOS, fini = Number.isFinite, COFFRES = window.COFFRES, NOMS = EN ? { Wood: 'Wood', Gold: 'Gold', Diamond: 'Diamond', Emerald: 'Emerald', Obsidian: 'Obsidian', Bedrock: 'Bedrock' } : { Wood: 'Bois', Gold: 'Or', Diamond: 'Diamant', Emerald: 'Émeraude', Obsidian: 'Obsidienne', Bedrock: 'Bedrock' };
  const PARTIES = { stuff: 'Stuff', coffres: 'Coffres', etages: 'Étages' }, WIKI = 'https://hypixelskyblock.minecraft.wiki/w/', ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const dansUrl = () => Object.hasOwn(PARTIES, location.hash.slice(1)) ? location.hash.slice(1) : null;
  let partie = dansUrl() || memoire.lire('donjons-partie', 'stuff'), ouverts = new Set();
  if (!PARTIES[partie]) partie = 'stuff';
  const etage = () => K.etages.find(e => e.id === $('etage').value), essence = i => i.startsWith('ESSENCE_');

  const proposes = (id, score) => Coffres.proposes(COFFRES, id, score), contenu = Coffres.contenu;
  const reglages = () => ({ score: +$('score').value, vente: $('vente').value, duree: lireMontant($('duree').value.trim() || 'x'), cle: $('cle').checked });
  const net = (id, r) => Calc.revendre({ P: Prix.p, H: window.HDV.p }, id, { vente: r.vente, taxe: 1.25 });
  // Au bazar, mais personne n'en achète en ce moment : vaut 0, ce n'est pas un prix inconnu.
  const invendable = id => !!Prix.p[id];
  function bilan(id, r) {
    const cle = Prix.p.DUNGEON_CHEST_KEY?.[0], b = Coffres.bilan(COFFRES, id, r.score, x => (net(x[0], r)?.net || 0) * x[4], fini(cle) ? cle : Infinity);
    return { ...b, cle, gain: b.m.un + (r.cle ? b.m.deux : 0) };
  }
  // Une chance presque nulle s'écrirait avec dix zéros ; en dessous de 1e-12, c'est un reste d'arrondi du calcul.
  const pct = p => Math.abs(p) < 1e-12 ? L('0 %', '0%') : p < 1e-5 ? L('moins de 0,001 %', 'under 0.001%') : p >= .1 ? `${nf.format(Math.round(p * 100))}${L(' %', '%')}` : `${new Intl.NumberFormat(LOCALE, { maximumSignificantDigits: 2 }).format(p * 100)}${L(' %', '%')}`;
  const nomButin = i => joli(i) + (/^\w+;[0-5]$/.test(i) && !/\(/.test(joli(i)) ? ` (${['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'][+i.slice(-1)]})` : '');
  const signe = v => (v < 0 ? '−' : '+') + L(' ', '') + coins(Math.abs(v));

  function vueCoffres() {
    const e = etage(), r = reglages(), jeu = K.etages.filter(x => COFFRES.some(c => c.e === x.id)), cherche = $('butin').value;
    if (e.id === 'E') return L("<p>Pas de coffre relevé pour l'entrée. Choisis un étage de 1 à 7, normal ou Master.</p>", '<p>No chest data for the entrance. Choose a floor from 1 to 7, normal or Master.</p>');
    const tous = jeu.map(x => [x, bilan(x.id, r)]), b = tous.find(([x]) => x.id === e.id)[1], max = Math.max(...tous.map(([, x]) => x.gain), 1);
    const inconnus = new Set(b.l.flatMap(x => x.c.l).filter(x => !net(x[0], r) && !invendable(x[0])).map(x => nomButin(x[0])));
    const carte = (x, k) => {
      const lignes = x.c.l.map((o, i) => ({ o, p: x.ch[i], v: net(o[0], r) })).filter(y => y.p > 0 && !(essence(y.o[0]) && y.o[4] === 1)).sort((a, c) => c.o[1] - a.o[1] || a.p - c.p);
      return `<article class="d-ligne"><header><h3>${NOMS[x.c.t]}</h3><b class="${x.moy < 0 ? 'perte' : ''}">${signe(x.moy)}</b></header>
        <dl class="c-faits"><div><dt>${L('Ouverture', 'Opening')}</dt><dd>${x.c.b ? L('dès ', 'from ') + coins(x.c.b) : L('gratuite', 'free')}</dd></div><div><dt>${L('Rentable', 'Profitable')}</dt><dd>${pct(x.ok)} ${L('des fois', 'of the time')}</dd></div><div><dt>${L('Le meilleur du run', 'Best of the run')}</dt><dd>${pct(b.m.choix[k])} ${L('des fois', 'of the time')}</dd></div></dl>
        <details data-d="${x.c.t}"${ouverts.has(x.c.t) ? ' open' : ''}><summary>${L('Butins et chances', 'Drops and chances')} (${lignes.length})</summary><ul class="c-butins">${lignes.map(({ o, p, v }) => `<li><a href="${lieu(o[0])}"><i class="mini-ic">${dessin(o[0])}</i><b class="r-${rang(o[0])}">${esc(nomButin(o[0]))}</b>${o[4] > 1 ? ` x${o[4]}` : ''}</a><span>${o[2] === 0 ? L('Toujours', 'Always') : pct(p)}</span><small>${v ? `${L('Revente', 'Resale')} ${coins(v.net * o[4])}` : invendable(o[0]) ? L('Aucun acheteur au bazar', 'No buyers at the Bazaar') : L('Prix inconnu', 'Unknown price')}${o[1] ? L(`, coffre à ${coins(x.c.b + o[1])}`, `, chest at ${coins(x.c.b + o[1])}`) : ''}${v?.ou === 'hdv' && v.stock < 3 ? L(', peu d’annonces', ', few listings') : ''}</small></li>`).join('')}</ul></details></article>`;
    };
    return `<h2>${e.nom}${L(' : ce que rapportent les coffres', ': what the chests earn')}</h2>
      <div class="tuiles"><div><span>${L('Gain moyen par run', 'Average profit per run')}</span><b>${coins(b.gain)}</b></div>${fini(r.duree) && r.duree > 0 ? `<div><span>${L('Gain par heure', 'Profit per hour')}</span><b>${coins(b.gain * 60 / r.duree)}</b></div>` : ''}<div><span>${L('Run typique', 'Typical run')}</span><b>${coins(b.m.typique)}</b></div></div>
      <p>${L('À chaque run, tu ouvres le coffre qui rapporte le plus une fois son prix payé. La moyenne compte les objets très rares ; un run sur deux rapporte moins que le « run typique ».', 'On each run, you open the chest that earns the most once its price is paid. The average includes very rare items; half of all runs earn less than the "typical run".')}${r.cle ? fini(b.cle) ? L(` Avec une Dungeon Chest Key à ${coins(b.cle)}, un deuxième coffre ajoute ${coins(b.m.deux)} par run en moyenne, clé payée.`, ` With a Dungeon Chest Key at ${coins(b.cle)}, a second chest adds ${coins(b.m.deux)} per run on average, key paid.`) : L(" Le prix de la Dungeon Chest Key est inconnu : le deuxième coffre n'est pas compté.", ' The Dungeon Chest Key price is unknown: the second chest is not counted.') : ''}</p>
      ${inconnus.size ? `<p class="d-note">${L(`Prix inconnu, compté à 0 : ${esc([...inconnus].join(', '))}. Le vrai gain est donc plus haut.`, `Unknown price, counted as 0: ${esc([...inconnus].join(', '))}. The real profit is therefore higher.`)}</p>` : ''}
      <div class="d-lignes">${b.l.map(carte).reverse().join('')}</div>
      <h2>${L('Tous les étages', 'All floors')}</h2><p>${L('Gain moyen par run, avec le même score. Les étages hauts durent aussi plus longtemps.', 'Average profit per run, with the same score. Higher floors also take longer.')}</p>
      <ul class="c-etages">${tous.map(([x, y]) => `<li><button type="button" data-etage="${x.id}"${x.id === e.id ? ' aria-current="true"' : ''}><b>${x.id}</b><span>${x.boss}</span><i style="--l:${Math.max(0, y.gain / max * 100).toFixed(1)}%"></i><b>${coins(y.gain)}</b></button></li>`).join('')}</ul>
      <h2 id="c-cherche">${L("Chances d'obtenir un objet", 'Chances of getting an item')}</h2>${vueButin(cherche, r)}
      <h2>${L("Comment c'est calculé", 'How it is calculated')}</h2><ul class="origines">
      <li>${L(`<b>Chances :</b> tableaux du wiki pour ${COFFRES.length} coffres, relevés le 25 décembre 2026. Notre calcul du tirage retrouve les chances moyennes publiées par le wiki.`, `<b>Chances:</b> wiki tables for ${COFFRES.length} chests, read on December 25, 2026. Our calculation of the roll matches the average chances published by the wiki.`)}</li>
      <li>${L("<b>Prix d'ouverture :</b> le prix de base du coffre, plus un supplément pour chaque objet rare qu'il contient.", "<b>Opening price:</b> the chest's base price, plus an extra for each rare item it contains.")}</li>
      <li>${L("<b>Revente :</b> au bazar, taxe de 1,25 % retirée, ou à l'annonce nue la moins chère de l'hôtel des ventes, frais retirés. À l'hôtel des ventes, vendre peut prendre du temps.", "<b>Resale:</b> at the Bazaar, minus the 1.25% tax, or at the cheapest bare listing in the Auction House, minus fees. Selling at the Auction House can take time.")}</li>
      <li>${L("<b>Compté :</b> le bonus de 5 % d'un score S+ et l'essence.", "<b>Counted:</b> the 5% bonus of an S+ score, and essence.")}</li>
      <li>${L("<b>Pas compté :</b> Treasure Talisman, Boss Luck, Kismet Feather, teintures, disques, objets déjà étoilés ou recombobulés, butins des secrets et des monstres. Avec eux, tu gagnes un peu plus.", "<b>Not counted:</b> Treasure Talisman, Boss Luck, Kismet Feather, dyes, music discs, items already starred or recombobulated, drops from secrets and monsters. With them, you earn a bit more.")}</li>
      <li>${L("<b>Aucun acheteur :</b> un objet que personne n'achète au bazar est compté à 0. Essaie « Ordre de vente » pour le prix demandé.", "<b>No buyer:</b> an item nobody buys at the Bazaar is counted as 0. Try \"Sell order\" for the asking price.")}</li>
      <li><b>${L('Sources :', 'Sources:')}</b> <a href="${WIKI}Dungeon_Reward_Chest">${L('wiki, règles des coffres', 'wiki, chest rules')}</a>, <a href="${WIKI}The_Catacombs_-_Floor_${ROM[e.id[1]]}/${e.id[0] === 'M' ? 'Master_Mode_Loot' : 'Loot'}">${L('butins de cet étage', 'drops on this floor')}</a>.</li></ul>`;
  }
  function vueButin(id, r) {
    if (!id) return L('<p>Choisis un objet dans « Objet recherché », plus haut : la page te dira où il tombe et combien de runs il faut en moyenne.</p>', '<p>Choose an item in "Item you want" above: the page will tell you where it drops and how many runs it takes on average.</p>');
    const m = Moyens.meilleur(id), l = K.etages.flatMap(e => {
      const cs = proposes(e.id, r.score).map(c => { const i = c.l.findIndex(x => x[0] === id); return i < 0 ? null : { c, p: contenu(c, r.score >= 300).ch[i], prix: c.b + c.l[i][1] }; }).filter(x => x?.p > 0);
      return cs.length ? [{ e, cs, p: 1 - cs.reduce((a, x) => a * (1 - x.p), 1) }] : [];
    }).sort((a, b) => b.p - a.p);
    if (!l.length) return L(`<p>Avec ce score, <b>${esc(nomButin(id))}</b> ne peut pas tomber. Essaie avec un score S+.</p>`, `<p>With this score, <b>${esc(nomButin(id))}</b> cannot drop. Try with an S+ score.</p>`);
    return `<p><a href="${lieu(id)}"><b>${esc(nomButin(id))}</b></a>${L(' :', ':')} ${m ? `<b>${plein(m.c)}</b> ${L("si tu l'achètes directement", 'if you buy it directly')}` : L("pas de prix d'achat connu", 'no known buying price')}.</p>
      <ul class="d-autres">${l.map(({ e, cs, p }) => `<li><div><b>${e.nom}, ${e.boss}</b><small>${cs.map(x => L(`${NOMS[x.c.t]} : ${pct(x.p)}, coffre à ${coins(x.prix)} ou plus`, `${NOMS[x.c.t]}: ${pct(x.p)}, chest at ${coins(x.prix)} or more`)).join('<br>')}</small><small>${L('9 chances sur 10 de le voir en', '9 in 10 chance to see it within')} ${nf.format(Math.max(1, Math.ceil(Math.log(.1) / Math.log(1 - Math.min(p, .9999)))))} runs.</small></div><b>${nf.format(Math.max(1, Math.round(1 / p)))} run${Math.round(1 / p) > 1 ? 's' : ''} ${L('en moyenne', 'on average')}</b></li>`).join('')}</ul>
      <p class="d-note">${L("« Voir » l'objet veut dire qu'il est dans un coffre proposé. Tu dois encore payer l'ouverture, et ce coffre est ton seul choix du run sans Dungeon Chest Key.", "\"Seeing\" the item means it is in an offered chest. You still have to pay to open it, and without a Dungeon Chest Key that chest is your only pick of the run.")}</p>`;
  }

  // Un bouton par étage, avec le dessin de son boss ; le Master Mode sur une deuxième rangée.
  const tuiles = e => `<div class="s-choix e-tuiles" role="group" aria-label="${L('Étage', 'Floor')}">${K.etages.map(x => `<button type="button" data-etage="${x.id}" aria-pressed="${x === e}"><i>${x.id === 'E' ? dessin('IRON_DOOR') : Perso.tete(window.ETAGES[x.id[1]].b) || Icones.image('tete:crane,e8e4d8')}</i><b>${x.id}</b><small>${esc(x.id === 'E' ? L('Entrée', 'Entrance') : window.ETAGES[x.id[1]].b)}</small></button>`).join('')}</div>`;
  function vueEtage() {
    const e = etage();
    if (e.id === 'E') return tuiles(e) + L('<h2>Entrée</h2><p>Il faut Combat 15. La terminer te donne tes premiers niveaux de Catacombs et ouvre le premier étage dès Catacombs 1.</p>', '<h2>Entrance</h2><p>You need Combat 15. Finishing it gives your first Catacombs levels and opens floor 1 from Catacombs 1.</p>');
    const f = window.ETAGES[e.id[1]], maitre = e.id[0] === 'M', n = +e.id[1], v = maitre ? f.vm : f.v, liste = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const pages = [...f.w, ...(maitre && f.wm || [])];
    return `${tuiles(e)}<aside class="w-info"><p class="w-nom">${esc(f.b)}</p><div class="w-image">${Perso.bete(f.b)}<small>${L('Dessin du site', 'Drawn by this site')}</small></div>
      <dl><div><dt>${L('Pour entrer', 'To enter')}</dt><dd>Catacombs ${e.cata}</dd></div>${n > 1 || maitre ? `<div><dt>${L('À terminer avant', 'Finish first')}</dt><dd>${maitre ? n === 1 ? L('Étage 7', 'Floor 7') : 'Master ' + (n - 1) : L('Étage ', 'Floor ') + (n - 1)}</dd></div>` : ''}${e.conseil > e.cata ? `<div><dt>${L('Niveau conseillé', 'Recommended level')}</dt><dd>Catacombs ${e.conseil}</dd></div>` : ''}${v ? `<div><dt>${L('Vie du boss', 'Boss health')}</dt><dd>${v}</dd></div>` : ''}</dl></aside>
      <h2>${e.nom}${L(' :', ':')} ${n === 7 ? L('les Wither Lords', 'the Wither Lords') : f.b}</h2><p>${esc(f.r)}</p>
      ${maitre ? `<h3>${L('Ce qui change en Master Mode', 'What changes in Master Mode')}</h3>${liste(f.m)}` : ''}
      <h3>${L('Le combat', 'The fight')}</h3><ol class="e-phases">${f.p.map(([a, t]) => `<li><b>${esc(a)}</b><p>${esc(t)}</p></li>`).join('')}</ol>
      <h3>${L('Ce qui tue', 'What kills you')}</h3>${liste(f.x)}
      <h3>${L('Selon ta classe', 'By class')}</h3><dl class="d-reglages">${Object.entries(f.c).map(([k, t]) => `<div><dt>${k === 'tous' ? L('Tout le monde', 'Everyone') : K.classes[k].nom}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
      ${maitre ? '' : `<h3>${L('Nouveau à cet étage', 'New on this floor')}</h3>${liste(f.n)}`}
      <p class="e-suite"><button type="button" class="bouton" data-partie="stuff">${L('Mon stuff pour cet étage', 'My gear for this floor')}</button> <button type="button" class="bouton" data-partie="coffres">${L('Ses coffres', 'Its chests')}</button></p>
      <p class="d-note">${L("D'après : ", 'Sources: ')}${pages.map(p => `<a href="${WIKI}${p}">wiki, ${p.replace(/_/g, ' ')}</a>`).join(', ')}, <a href="https://skyblockopedia.com/guides/${maitre ? 'master-mode-guide' : 'dungeon-floor-' + n}.html">Skyblockopedia</a>. ${L('Lu le 25 décembre 2026, pas encore relu par un joueur.', 'Read on December 25, 2026, not yet reviewed by a player.')}${f.v ? '' : L(' La vie du boss manque : le wiki ne la donne pas clairement par mode.', " The boss's health is missing: the wiki does not give it clearly for each mode.")}</p>`;
  }

  function rendu() {
    document.querySelectorAll('#parties [data-partie]').forEach(b => b.setAttribute('aria-pressed', b.dataset.partie === partie));
    $('p-stuff').hidden = partie !== 'stuff'; $('p-autres').hidden = partie === 'stuff'; $('c-champs').hidden = partie !== 'coffres'; $('etage').closest('label').classList.toggle('cachee', partie === 'etages'); // les étages ont leurs boutons
   
    document.querySelectorAll('[data-pour="stuff"]').forEach(x => { x.hidden = partie !== 'stuff'; });
    document.dispatchEvent(new Event('partie'));
    if (partie !== 'stuff') $('p-autres').innerHTML = partie === 'coffres' ? vueCoffres() : vueEtage();
  }
  function aller(p) { partie = p; memoire.ecrire('donjons-partie', p); history.replaceState(null, '', '#' + p); rendu(); }

  // Objets rares proposés dans la recherche : tout sauf l'essence.
  $('butin').innerHTML = `<option value="">${L('Aucun', 'None')}</option>` + [...new Set(COFFRES.flatMap(c => c.l.map(x => x[0])).filter(i => !essence(i)))].map(i => [i, nomButin(i)]).sort((a, b) => a[1].localeCompare(b[1])).map(([i, n]) => `<option value="${esc(i)}">${esc(n)}</option>`).join('');
  $('parties').addEventListener('click', ev => { const b = ev.target.closest('[data-partie]'); if (b) aller(b.dataset.partie); });
  $('p-autres').addEventListener('click', ev => {
    const b = ev.target.closest('[data-partie]'), x = ev.target.closest('[data-etage]');
    if (b) { aller(b.dataset.partie); $('parties').querySelector(`[data-partie="${partie}"]`).focus(); }
    if (x) { $('etage').value = x.dataset.etage; $('etage').dispatchEvent(new Event('change', { bubbles: true })); $('p-autres').querySelector(`[data-etage="${x.dataset.etage}"]`).focus({ preventScroll: true }); }
  });
  $('p-autres').addEventListener('toggle', ev => { const k = ev.target.dataset?.d; if (k) ouverts[ev.target.open ? 'add' : 'delete'](k); }, true);
  $('etage').addEventListener('change', rendu);
  $('c-champs').addEventListener('submit', ev => ev.preventDefault());
  window.addEventListener('hashchange', () => { const p = dansUrl(); if (p) { partie = p; memoire.ecrire('donjons-partie', p); rendu(); } });
  souvenir('donjons-coffres', ['score', 'vente', 'duree', 'cle', 'butin'], rendu);
  document.addEventListener('prix', rendu);
  rendu();
}
