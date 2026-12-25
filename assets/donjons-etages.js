// Page « Donjons », parties « Coffres » et « Étages », et choix de la partie. Calculs : assets/coffres.js. Butins : data/coffres.js. Fiches : data/etages.js.
{
  const K = window.COMPOS, fini = Number.isFinite, COFFRES = window.COFFRES, NOMS = { Wood: 'Bois', Gold: 'Or', Diamond: 'Diamant', Emerald: 'Émeraude', Obsidian: 'Obsidienne', Bedrock: 'Bedrock' };
  const PARTIES = { stuff: 'Stuff', coffres: 'Coffres', etages: 'Étages' }, WIKI = 'https://hypixelskyblock.minecraft.wiki/w/', ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const dansUrl = () => Object.hasOwn(PARTIES, location.hash.slice(1)) ? location.hash.slice(1) : null;
  let partie = dansUrl() || memoire.lire('donjons-partie', 'stuff'), ouverts = new Set();
  if (!PARTIES[partie]) partie = 'stuff';
  const etage = () => K.etages.find(e => e.id === $('etage').value), essence = i => i.startsWith('ESSENCE_');

  // Coffres proposés selon le score (wiki). L'étage 7 terminé donne aussi Émeraude et Obsidienne ; M7 donne tout.
  const SCORE = { Emerald: 230, Obsidian: 270, Bedrock: 300 };
  const proposes = (id, score) => COFFRES.filter(c => c.e === id && (id === 'M7' || (id === 'F7' && c.t !== 'Bedrock') || score >= (SCORE[c.t] || 0)));
  const tirage = new Map();
  function contenu(c, splus) {
    const k = c.e + c.t + splus;
    if (!tirage.has(k)) { const t = Coffres.tirages(c.l, c.t === 'Bedrock' ? c.q : Coffres.qualite(c.q, splus)); tirage.set(k, { t, ch: Coffres.chances(c.l, t) }); }
    return tirage.get(k);
  }
  const reglages = () => ({ score: +$('score').value, vente: $('vente').value, duree: lireMontant($('duree').value.trim() || 'x'), cle: $('cle').checked });
  const net = (id, r) => Calc.revendre({ P: Prix.p, H: window.HDV.p }, id, { vente: r.vente, taxe: 1.25 });
  // Au bazar, mais personne n'en achète en ce moment : vaut 0, ce n'est pas un prix inconnu.
  const invendable = id => !!Prix.p[id];
  const valeur = r => x => (net(x[0], r)?.net || 0) * x[4];
  function bilan(id, r) {
    const l = proposes(id, r.score).map(c => { const { t, ch } = contenu(c, r.score >= 300), g = Coffres.gains(c.l, c.b, t, valeur(r)); return { c, ch, g, moy: Coffres.moyenne(g), ok: Coffres.rentable(g) }; });
    const cle = Prix.p.DUNGEON_CHEST_KEY?.[0], m = Coffres.meilleurs(l.map(x => x.g), fini(cle) ? cle : Infinity);
    return { l, m, cle, gain: m.un + (r.cle ? m.deux : 0) };
  }
  const pct = p => p >= .1 ? `${nf.format(Math.round(p * 100))} %` : `${new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 2 }).format(p * 100)} %`;
  const nomButin = i => joli(i) + (/^\w+;[0-5]$/.test(i) && !/\(/.test(joli(i)) ? ` (${['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'][+i.slice(-1)]})` : '');
  const signe = v => (v < 0 ? '−' : '+') + ' ' + coins(Math.abs(v));

  function vueCoffres() {
    const e = etage(), r = reglages(), jeu = K.etages.filter(x => COFFRES.some(c => c.e === x.id)), cherche = $('butin').value;
    if (e.id === 'E') return "<p>Pas de coffre relevé pour l'entrée. Choisis un étage de 1 à 7, normal ou Master.</p>";
    const tous = jeu.map(x => [x, bilan(x.id, r)]), b = tous.find(([x]) => x.id === e.id)[1], max = Math.max(...tous.map(([, x]) => x.gain), 1);
    const inconnus = new Set(b.l.flatMap(x => x.c.l).filter(x => !net(x[0], r) && !invendable(x[0])).map(x => nomButin(x[0])));
    const carte = (x, k) => {
      const lignes = x.c.l.map((o, i) => ({ o, p: x.ch[i], v: net(o[0], r) })).filter(y => y.p > 0 && !(essence(y.o[0]) && y.o[4] === 1)).sort((a, c) => c.o[1] - a.o[1] || a.p - c.p);
      return `<article class="d-ligne"><header><h3>${NOMS[x.c.t]}</h3><b class="${x.moy < 0 ? 'perte' : ''}">${signe(x.moy)}</b></header>
        <dl class="c-faits"><div><dt>Ouverture</dt><dd>${x.c.b ? 'dès ' + coins(x.c.b) : 'gratuite'}</dd></div><div><dt>Rentable</dt><dd>${pct(x.ok)} des fois</dd></div><div><dt>Le meilleur du run</dt><dd>${pct(b.m.choix[k])} des fois</dd></div></dl>
        <details data-d="${x.c.t}"${ouverts.has(x.c.t) ? ' open' : ''}><summary>Butins et chances (${lignes.length})</summary><ul class="c-butins">${lignes.map(({ o, p, v }) => `<li><a href="${lieu(o[0])}"><b class="r-${rang(o[0])}">${esc(nomButin(o[0]))}</b>${o[4] > 1 ? ` x${o[4]}` : ''}</a><span>${o[2] === 0 ? 'Toujours' : pct(p)}</span><small>${v ? `Revente ${coins(v.net * o[4])}` : invendable(o[0]) ? 'Aucun acheteur au bazar' : 'Prix inconnu'}${o[1] ? `, coffre à ${coins(x.c.b + o[1])}` : ''}${v?.ou === 'hdv' && v.stock < 3 ? ', peu d’annonces' : ''}</small></li>`).join('')}</ul></details></article>`;
    };
    return `<h2>${e.nom} : ce que rapportent les coffres</h2>
      <div class="tuiles"><div><span>Gain moyen par run</span><b>${coins(b.gain)}</b></div>${fini(r.duree) && r.duree > 0 ? `<div><span>Gain par heure</span><b>${coins(b.gain * 60 / r.duree)}</b></div>` : ''}<div><span>Run typique</span><b>${coins(b.m.typique)}</b></div></div>
      <p>À chaque run, tu ouvres le coffre qui rapporte le plus une fois son prix payé. La moyenne compte les objets très rares ; un run sur deux rapporte moins que le « run typique ».${r.cle ? fini(b.cle) ? ` Avec une Dungeon Chest Key à ${coins(b.cle)}, un deuxième coffre ajoute ${coins(b.m.deux)} par run en moyenne, clé payée.` : " Le prix de la Dungeon Chest Key est inconnu : le deuxième coffre n'est pas compté." : ''}</p>
      ${inconnus.size ? `<p class="d-note">Prix inconnu, compté à 0 : ${esc([...inconnus].join(', '))}. Le vrai gain est donc plus haut.</p>` : ''}
      <div class="d-lignes">${b.l.map(carte).reverse().join('')}</div>
      <h2>Tous les étages</h2><p>Gain moyen par run, avec le même score. Les étages hauts durent aussi plus longtemps.</p>
      <ul class="c-etages">${tous.map(([x, y]) => `<li><button type="button" data-etage="${x.id}"${x.id === e.id ? ' aria-current="true"' : ''}><b>${x.id}</b><span>${x.boss}</span><i style="--l:${Math.max(0, y.gain / max * 100).toFixed(1)}%"></i><b>${coins(y.gain)}</b></button></li>`).join('')}</ul>
      <h2 id="c-cherche">Chances d'obtenir un objet</h2>${vueButin(cherche, r)}
      <h2>Comment c'est calculé</h2><ul class="origines">
      <li><b>Chances :</b> tableaux du wiki pour ${COFFRES.length} coffres, relevés le 25 décembre 2026. Notre calcul du tirage retrouve les chances moyennes publiées par le wiki.</li>
      <li><b>Prix d'ouverture :</b> le prix de base du coffre, plus un supplément pour chaque objet rare qu'il contient.</li>
      <li><b>Revente :</b> au bazar, taxe de 1,25 % retirée, ou à l'annonce nue la moins chère de l'hôtel des ventes, frais retirés. À l'hôtel des ventes, vendre peut prendre du temps.</li>
      <li><b>Compté :</b> le bonus de 5 % d'un score S+ et l'essence.</li>
      <li><b>Pas compté :</b> Treasure Talisman, Boss Luck, Kismet Feather, teintures, disques, objets déjà étoilés ou recombobulés, butins des secrets et des monstres. Avec eux, tu gagnes un peu plus.</li>
      <li><b>Aucun acheteur :</b> un objet que personne n'achète au bazar est compté à 0. Essaie « Ordre de vente » pour le prix demandé.</li>
      <li><b>Sources :</b> <a href="${WIKI}Dungeon_Reward_Chest">wiki, règles des coffres</a>, <a href="${WIKI}The_Catacombs_-_Floor_${ROM[e.id[1]]}/${e.id[0] === 'M' ? 'Master_Mode_Loot' : 'Loot'}">butins de cet étage</a>.</li></ul>`;
  }
  function vueButin(id, r) {
    if (!id) return "<p>Choisis un objet dans « Objet recherché », plus haut : la page te dira où il tombe et combien de runs il faut en moyenne.</p>";
    const m = Moyens.meilleur(id), l = K.etages.flatMap(e => {
      const cs = proposes(e.id, r.score).map(c => { const i = c.l.findIndex(x => x[0] === id); return i < 0 ? null : { c, p: contenu(c, r.score >= 300).ch[i], prix: c.b + c.l[i][1] }; }).filter(x => x?.p > 0);
      return cs.length ? [{ e, cs, p: 1 - cs.reduce((a, x) => a * (1 - x.p), 1) }] : [];
    }).sort((a, b) => b.p - a.p);
    if (!l.length) return `<p>Avec ce score, <b>${esc(nomButin(id))}</b> ne peut pas tomber. Essaie avec un score S+.</p>`;
    return `<p><a href="${lieu(id)}"><b>${esc(nomButin(id))}</b></a> : ${m ? `<b>${plein(m.c)}</b> si tu l'achètes directement` : "pas de prix d'achat connu"}.</p>
      <ul class="d-autres">${l.map(({ e, cs, p }) => `<li><div><b>${e.nom}, ${e.boss}</b><small>${cs.map(x => `${NOMS[x.c.t]} : ${pct(x.p)}, coffre à ${coins(x.prix)} ou plus`).join('<br>')}</small><small>9 chances sur 10 de le voir en ${nf.format(Math.max(1, Math.ceil(Math.log(.1) / Math.log(1 - Math.min(p, .9999)))))} runs.</small></div><b>${nf.format(Math.max(1, Math.round(1 / p)))} run${Math.round(1 / p) > 1 ? 's' : ''} en moyenne</b></li>`).join('')}</ul>
      <p class="d-note">« Voir » l'objet veut dire qu'il est dans un coffre proposé. Tu dois encore payer l'ouverture, et ce coffre est ton seul choix du run sans Dungeon Chest Key.</p>`;
  }

  function vueEtage() {
    const e = etage();
    if (e.id === 'E') return '<h2>Entrée</h2><p>Il faut Combat 15. La terminer te donne tes premiers niveaux de Catacombs et ouvre le premier étage dès Catacombs 1.</p>';
    const f = window.ETAGES[e.id[1]], maitre = e.id[0] === 'M', n = +e.id[1], v = maitre ? f.vm : f.v, liste = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const pages = [...f.w, ...(maitre && f.wm || [])];
    return `<h2>${e.nom} : ${n === 7 ? 'les Wither Lords' : f.b}</h2><p>${esc(f.r)}</p>
      <dl class="d-stats"><div><dt>Pour entrer</dt><dd>Catacombs ${e.cata}</dd></div>${n > 1 || maitre ? `<div><dt>À terminer avant</dt><dd>${maitre ? n === 1 ? 'Étage 7' : 'Master ' + (n - 1) : 'Étage ' + (n - 1)}</dd></div>` : ''}${e.conseil > e.cata ? `<div><dt>Niveau conseillé</dt><dd>Catacombs ${e.conseil}</dd></div>` : ''}${v ? `<div><dt>Vie du boss</dt><dd>${v}</dd></div>` : ''}</dl>
      ${maitre ? `<h3>Ce qui change en Master Mode</h3>${liste(f.m)}` : ''}
      <h3>Le combat</h3><ol class="e-phases">${f.p.map(([a, t]) => `<li><b>${esc(a)}</b><p>${esc(t)}</p></li>`).join('')}</ol>
      <h3>Ce qui tue</h3>${liste(f.x)}
      <h3>Selon ta classe</h3><dl class="d-reglages">${Object.entries(f.c).map(([k, t]) => `<div><dt>${k === 'tous' ? 'Tout le monde' : K.classes[k].nom}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
      ${maitre ? '' : `<h3>Nouveau à cet étage</h3>${liste(f.n)}`}
      <p class="e-suite"><button type="button" class="bouton" data-partie="stuff">Mon stuff pour cet étage</button> <button type="button" class="bouton" data-partie="coffres">Ses coffres</button></p>
      <p class="d-note">D'après : ${pages.map(p => `<a href="${WIKI}${p}">wiki, ${p.replace(/_/g, ' ')}</a>`).join(', ')}, <a href="https://skyblockopedia.com/guides/${maitre ? 'master-mode-guide' : 'dungeon-floor-' + n}.html">Skyblockopedia</a>. Lu le 25 décembre 2026, pas encore relu par un joueur.${f.v ? '' : ' La vie du boss manque : le wiki ne la donne pas clairement par mode.'}</p>`;
  }

  function rendu() {
    document.querySelectorAll('#parties [data-partie]').forEach(b => b.setAttribute('aria-pressed', b.dataset.partie === partie));
    $('p-stuff').hidden = partie !== 'stuff'; $('p-autres').hidden = partie === 'stuff'; $('c-champs').hidden = partie !== 'coffres';
    document.querySelectorAll('[data-pour="stuff"]').forEach(x => { x.hidden = partie !== 'stuff'; });
    document.dispatchEvent(new Event('partie'));
    if (partie !== 'stuff') $('p-autres').innerHTML = partie === 'coffres' ? vueCoffres() : vueEtage();
  }
  function aller(p) { partie = p; memoire.ecrire('donjons-partie', p); history.replaceState(null, '', '#' + p); rendu(); }

  // Objets rares proposés dans la recherche : tout sauf l'essence.
  $('butin').innerHTML = '<option value="">Aucun</option>' + [...new Set(COFFRES.flatMap(c => c.l.map(x => x[0])).filter(i => !essence(i)))].map(i => [i, nomButin(i)]).sort((a, b) => a[1].localeCompare(b[1])).map(([i, n]) => `<option value="${esc(i)}">${esc(n)}</option>`).join('');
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
