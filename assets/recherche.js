// Barre de recherche commune (accueil, objet, joueur) : objets, quêtes, lieux, personnages et créatures par nom, sinon joueur par pseudo.
// Les noms d'objets pèsent lourd : ils ne sont chargés qu'au premier clic dans la barre, si la page ne les a pas déjà.
const Recherche = (() => {
  const PSEUDO = /^[A-Za-z0-9_]{2,16}$/;
  let tous = null, attente = null;
  // Les pages de guides/ sont un dossier plus bas que les outils.
  const haut = document.body.dataset.page.startsWith('guides/') ? '../' : '';
  const charger = () => attente ||= (async () => {
    try {
      for (const [k, u] of [['JEU', 'data/jeu.js'], ['FLIPS', 'data/flips.js'], ['PRIX', 'data/prix.js'], ['HDV', 'data/hdv.js'], ['QUETES', 'data/quetes.js'], ['CHAPITRES', 'data/chapitres.js'], ['RIFT', 'data/rift.js'], ['SLAYERS', 'data/slayers.js'], ['ECHANGES', 'data/repetables.js'], ['VOYAGES', 'data/voyages.js'], ['PALIERS', 'data/paliers.js'], ['ACCESSOIRES', 'data/accessoires.js'], ['PNJ', 'data/pnj.js'], ['FAIRY', 'data/fairy.js'], ['ZONES', 'data/zones.js'], ['ILES', 'data/iles.js'], ['LIEUX', 'data/reperes.js'], ['BETES', 'data/creatures.js']]) if (!window[k]) await injecter(u);
      if (!window.APPARENCES) await injecter('data/icones.js');
      if (typeof Icones === 'undefined') await injecter('assets/icones.js');
      if (typeof dessin === 'undefined') await injecter('assets/objets.js');
      if (typeof Lieux === 'undefined') await injecter('assets/lieux-calc.js');
      const X = Lieux.preparer(window), demande = (g, n) => `wiki.html#${g}/${encodeURIComponent(n)}`;
      const fiche = (type, u, n, sous, icone) => ({ type, u, n, sous, icone, b: simple(n) });
      tous = [...[...new Set([...Object.keys(window.PRIX.p), ...Object.keys(window.HDV.p)])].filter(i => !window.VOYAGES.some(v => v.id === i)).map(i => fiche('objet', lieu(i), joli(i), window.FLIPS.recettes[i] ? L('Fabrication et prix', 'Recipe and price') : L('Prix et façons de l’obtenir', 'Price and ways to get it'), i)),
        ...window.VOYAGES.map(v => ({ ...fiche('objet', `collections.html#voyages/${v.id}`, `Travel Scroll to ${v.n}`, `${L('Voyage rapide', 'Fast travel')}, ${v.ile}, /warp ${v.w}`, v.id), b: simple(`${v.n} travel scroll to ${v.n} /warp ${v.w}`) })),
        ...Object.entries(window.ACCESSOIRES.noms).filter(([i]) => !window.PRIX.p[i] && !window.HDV.p[i]).map(([i, n]) => fiche('objet', `collections.html#accessoires/${i}`, n, L('Accessoire', 'Accessory'), i)),
        ...Object.values(window.PALIERS.col).flat().map(([i, n, p]) => ({ ...fiche('quete', `collections.html#objets/${encodeURIComponent(i)}`, n, `Collection, ${p.length} ${L('paliers', 'tiers')}`), b: simple(`${n} collection`) })),
        ...window.QUETES.journal.filter(q => !q.retiree).map(q => fiche('quete', `quetes.html#${q.id}`, q.nom, L(`Quête, ${q.ou}`, `Quest, ${q.ou}`))),
        ...window.CHAPITRES.flatMap(c => c.ch.flatMap((x, k) => x.t.map((t, j) => fiche('quete', `quetes.html#${c.id}-${k + 1}/${j + 1}`, t[0], `${c.nom}, ${L('chapitre', 'chapter')} ${k + 1}`)))),
        ...window.RIFT.flatMap(z => z.t.map((t, j) => fiche('quete', `quetes.html#rift-${z.id}/${j + 1}`, t[0], `Rift, ${z.nom}`))),
        ...window.SLAYERS.l.map(s => ({ ...fiche('quete', `quetes.html#slayers/${s.id}`, s.nom, s.type), b: simple(`${s.nom} ${s.type}`) })),
        ...window.ECHANGES.contacts.map(c => ({ ...fiche('quete', `quetes.html#echanges/${c.id}`, c.nom, `${L('Contact Abiphone', 'Abiphone contact')}, ${c.ile}`), b: simple(`${c.nom} contact abiphone contact`) })),
        // Lieux, personnages et créatures : droit sur la carte s'il n'y a qu'un endroit, sinon la réponse de l'accueil les liste.
        ...X.l.map(p => fiche('lieu', Lieux.adresse(p.ile, p.p, p.n), p.n, `${L('Lieu', 'Place')}, ${X.nomDe.get(p.ile)}`)),
        ...Object.entries(window.PNJ).map(([n, p]) => fiche('lieu', X.idDe.has(p[3]) ? Lieux.adresse(X.idDe.get(p[3]), p.slice(0, 3), n) : demande('pnj', n), n, `${L('Personnage', 'NPC')}, ${p[3]}`)),
        ...X.betes.map(x => ({ ...fiche('lieu', x.z.length === 1 ? Lieux.adresse(x.z[0].ile, x.z[0].p, `${x.n} (${x.z[0].n})`) : demande('creature', x.n), x.n, `${L('Créature', 'Mob')}, ${x.z.length === 1 ? x.z[0].n + ', ' : ''}${x.nomIle}`), b: simple([x.n, ...x.autres].join(' ')) }))];
      // Fabricable mais pas en vente en ce moment : la page de l'objet montre la recette.
      const deja = new Set(tous.filter(x => x.type === 'objet').map(x => x.b));
      for (const i in window.FLIPS.recettes) { const n = joli(i), b = simple(n); if (!deja.has(b)) { deja.add(b); tous.push(fiche('objet', lieu(i), n, L('Fabrication', 'Recipe'), i)); } }
    } catch { tous = null; attente = null; }
  })();
  // Les lieux gardent leur nom du jeu ; seuls les mots de liaison changent.
  const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const QUETE = '<svg class="trait" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h10v12H3zM5.5 5.5h5M5.5 8h5M5.5 10.5h3"/></svg>';
  const REPERE = '<svg class="trait" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14.5S3 9.6 3 6.5a5 5 0 0 1 10 0c0 3.1-5 8-5 8zM8 5v3"/></svg>';
  const QUESTION = '<svg class="trait" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.5h12V11H8l-3.5 3v-3H2zM6.2 5.5a1.8 1.8 0 1 1 2.5 1.6c-.5.2-.7.5-.7 1M8 9.2v.3"/></svg>';
  // Du plus proche au plus lointain : nom exact, début du nom, début d'un mot, ailleurs.
  const proche = (x, b) => x.b === b ? 0 : x.b.startsWith(b) ? 1 : x.b.includes(' ' + b) ? 2 : 3;
  // Une phrase plutôt qu'un nom : l'accueil y répond sous la barre (assets/questions.js).
  const question = q => /\?\s*$/.test(q) || q.split(/\s+/).length > 2 && /^(comment|combien|o[uù] |quel|pourquoi|quand|qu'|que |c'est quoi|[aà] quoi|il faut|how|what|where|which|why|when|can |do |does |is )/i.test(q);
  const adresse = p => 'joueur.html#' + encodeURIComponent(p);

  function brancher() {
    const champ = $('cherche'), liste = $('trouves'), ici = document.body.dataset.page === 'index.html';
    const montrer = () => {
      const q = champ.value.trim(), b = simple(q);
      liste.hidden = q.length < 2;
      if (liste.hidden) { liste.innerHTML = ''; return; }
      const tri = (x, y) => proche(x, b) - proche(y, b) || x.n.length - y.n.length, trouves = (tous || []).filter(x => x.b.includes(b)).sort(tri);
      const l = [...trouves.filter(x => x.type === 'objet').slice(0, 5), ...trouves.filter(x => x.type === 'quete').slice(0, 4), ...trouves.filter(x => x.type === 'lieu').slice(0, 4)].sort((x, y) => proche(x, b) - proche(y, b));
      const demander = `<li><a data-type="question" href="${ici ? '' : haut + 'index.html'}#${encodeURIComponent(q)}">${QUESTION}<span>${esc(q)}<small>${L('Poser la question', 'Ask this question')}</small></span></a></li>`, phrase = question(q);
      liste.innerHTML = (phrase ? demander : '') + l.map(x => `<li><a data-type="${x.type}" href="${haut}${x.u}">${x.icone ? dessin(x.icone) : x.type === 'lieu' ? REPERE : QUETE}<span>${esc(x.n)}${x.sous ? `<small>${esc(x.sous)}</small>` : ''}</span></a></li>`).join('')
        + (PSEUDO.test(q) ? `<li><a class="joueur" href="${haut}${adresse(q)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2h6v5H5zM3 14V9h10v5"/></svg><span>${L('Joueur', 'Player')} ${esc(q)}<small>${L('Ses annonces en cours et ses profils', 'Current auctions and profiles')}</small></span></a></li>` : '')
        + (!phrase && (/\s/.test(q) || l.length) ? demander : '')
        || (tous ? `<li>${L('Aucun objet, lieu, quête ou pseudo de ce nom.', 'No item, place, quest or player with that name.')}</li>` : `<li>${L('Chargement des objets…', 'Loading items…')}</li>`);
    };
    champ.addEventListener('focus', () => charger().then(montrer), { once: true });
    champ.oninput = () => { montrer(); if (!tous) charger().then(montrer); };
    champ.onkeydown = async e => {
      if (e.key === 'Escape') liste.hidden = true;
      if (e.key === 'ArrowDown') { e.preventDefault(); liste.querySelector('a')?.focus(); }
      if (e.key === 'Enter') { e.preventDefault(); await charger(); montrer(); liste.querySelector('a')?.click(); }
    };
    liste.onkeydown = e => {
      const l = [...liste.querySelectorAll('a')], k = l.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); l[Math.min(k + 1, l.length - 1)].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (k > 0 ? l[k - 1] : champ).focus(); }
      if (e.key === 'Escape') { liste.hidden = true; champ.focus(); }
    };
    liste.onclick = e => { if (e.target.closest('a')) { champ.value = ''; liste.hidden = true; } };
    document.addEventListener('click', e => { if (!e.target.closest('.chercher')) liste.hidden = true; });
  }
  return { brancher, PSEUDO };
})();
Recherche.brancher();
