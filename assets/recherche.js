// Barre de recherche commune (accueil, objet, joueur) : objets et quêtes par nom, sinon joueur par pseudo.
// Les noms d'objets pèsent lourd : ils ne sont chargés qu'au premier clic dans la barre, si la page ne les a pas déjà.
const Recherche = (() => {
  const PSEUDO = /^[A-Za-z0-9_]{2,16}$/;
  let tous = null, attente = null;
  const charger = () => attente ||= (async () => {
    try {
      for (const [k, u] of [['JEU', 'data/jeu.js'], ['FLIPS', 'data/flips.js'], ['PRIX', 'data/prix.js'], ['HDV', 'data/hdv.js'], ['QUETES', 'data/quetes.js'], ['CHAPITRES', 'data/chapitres.js'], ['RIFT', 'data/rift.js'], ['SLAYERS', 'data/slayers.js'], ['ECHANGES', 'data/repetables.js'], ['VOYAGES', 'data/voyages.js'], ['PALIERS', 'data/paliers.js'], ['ACCESSOIRES', 'data/accessoires.js']]) if (!window[k]) await injecter(u);
      if (!window.APPARENCES) await injecter('data/icones.js');
      if (typeof Icones === 'undefined') await injecter('assets/icones.js');
      if (typeof dessin === 'undefined') await injecter('assets/objets.js');
      const fiche = (type, u, n, sous, icone) => ({ type, u, n, sous, icone, b: simple(n) });
      tous = [...[...new Set([...Object.keys(window.PRIX.p), ...Object.keys(window.HDV.p)])].filter(i => !window.VOYAGES.some(v => v.id === i)).map(i => fiche('objet', lieu(i), joli(i), '', i)),
        ...window.VOYAGES.map(v => ({ ...fiche('objet', `collections.html#voyages/${v.id}`, `Travel Scroll to ${v.n}`, `Voyage rapide, ${v.ile}, /warp ${v.w}`, v.id), b: simple(`${v.n} travel scroll to ${v.n} /warp ${v.w}`) })),
        ...Object.entries(window.ACCESSOIRES.noms).filter(([i]) => !window.PRIX.p[i] && !window.HDV.p[i]).map(([i, n]) => fiche('objet', `collections.html#accessoires/${i}`, n, 'Accessoire', i)),
        ...Object.values(window.PALIERS.col).flat().map(([i, n, p]) => ({ ...fiche('quete', `collections.html#objets/${encodeURIComponent(i)}`, n, `Collection, ${p.length} paliers`), b: simple(`${n} collection`) })),
        ...window.QUETES.journal.filter(q => !q.retiree).map(q => fiche('quete', `quetes.html#${q.id}`, q.nom, `Quête, ${q.ou}`)),
        ...window.CHAPITRES.flatMap(c => c.ch.flatMap((x, k) => x.t.map((t, j) => fiche('quete', `quetes.html#${c.id}-${k + 1}/${j + 1}`, t[0], `${c.nom}, chapitre ${k + 1}`)))),
        ...window.RIFT.flatMap(z => z.t.map((t, j) => fiche('quete', `quetes.html#rift-${z.id}/${j + 1}`, t[0], `Rift, ${z.nom}`))),
        ...window.SLAYERS.l.map(s => ({ ...fiche('quete', `quetes.html#slayers/${s.id}`, s.nom, s.type), b: simple(`${s.nom} ${s.type}`) })),
        ...window.ECHANGES.contacts.map(c => ({ ...fiche('quete', `quetes.html#echanges/${c.id}`, c.nom, `Contact Abiphone, ${c.ile}`), b: simple(`${c.nom} contact abiphone`) }))];
    } catch { tous = null; attente = null; }
  })();
  const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const QUETE = '<svg class="trait" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h10v12H3zM5.5 5.5h5M5.5 8h5M5.5 10.5h3"/></svg>';
  // Du plus proche au plus lointain : nom exact, début du nom, début d'un mot, ailleurs.
  const proche = (x, b) => x.b === b ? 0 : x.b.startsWith(b) ? 1 : x.b.includes(' ' + b) ? 2 : 3;
  const adresse = p => 'joueur.html#' + encodeURIComponent(p);

  function brancher() {
    const champ = $('cherche'), liste = $('trouves');
    const montrer = () => {
      const q = champ.value.trim(), b = simple(q);
      liste.hidden = q.length < 2;
      if (liste.hidden) { liste.innerHTML = ''; return; }
      const tri = (x, y) => proche(x, b) - proche(y, b) || x.n.length - y.n.length, trouves = (tous || []).filter(x => x.b.includes(b)).sort(tri);
      const l = [...trouves.filter(x => x.type === 'objet').slice(0, 5), ...trouves.filter(x => x.type === 'quete').slice(0, 4)].sort((x, y) => proche(x, b) - proche(y, b));
      liste.innerHTML = l.map(x => `<li><a data-type="${x.type}" href="${x.u}">${x.icone ? dessin(x.icone) : QUETE}<span>${esc(x.n)}${x.sous ? `<small>${esc(x.sous)}</small>` : ''}</span></a></li>`).join('')
        + (PSEUDO.test(q) ? `<li><a class="joueur" href="${adresse(q)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2h6v5H5zM3 14V9h10v5"/></svg><span>Joueur ${esc(q)}<small>Ses annonces en cours et ses profils</small></span></a></li>` : '')
        || (tous ? '<li>Aucun objet, quête ou pseudo de ce nom.</li>' : '<li>Chargement des objets…</li>');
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
