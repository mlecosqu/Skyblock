// Barre de recherche commune (accueil, objet, joueur) : objets par nom, sinon joueur par pseudo.
// Les noms d'objets pèsent lourd : ils ne sont chargés qu'au premier clic dans la barre, si la page ne les a pas déjà.
const Recherche = (() => {
  const PSEUDO = /^[A-Za-z0-9_]{2,16}$/;
  let tous = null, attente = null;
  const script = u => new Promise((ok, non) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = non; document.head.append(s); });
  const charger = () => attente ||= (async () => {
    try {
      for (const [k, u] of [['JEU', 'data/jeu.js'], ['FLIPS', 'data/flips.js'], ['PRIX', 'data/prix.js'], ['HDV', 'data/hdv.js']]) if (!window[k]) await script(u);
      if (typeof dessin === 'undefined') await script('assets/objets.js');
      tous = [...new Set([...Object.keys(window.PRIX.p), ...Object.keys(window.HDV.p)])].map(i => [i, joli(i), joli(i).toLowerCase()]);
    } catch { tous = null; attente = null; }
  })();
  const adresse = p => 'joueur.html#' + encodeURIComponent(p);

  function brancher() {
    const champ = $('cherche'), liste = $('trouves');
    const montrer = () => {
      const q = champ.value.trim(), b = q.toLowerCase();
      liste.hidden = q.length < 2;
      if (liste.hidden) { liste.innerHTML = ''; return; }
      const l = (tous || []).filter(x => x[2].includes(b)).sort((x, y) => y[2].startsWith(b) - x[2].startsWith(b) || x[1].length - y[1].length).slice(0, 7);
      liste.innerHTML = l.map(([i, n]) => `<li><a href="${lieu(i)}">${dessin(i)}<span>${esc(n)}</span></a></li>`).join('')
        + (PSEUDO.test(q) ? `<li><a class="joueur" href="${adresse(q)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2h6v5H5zM3 14V9h10v5"/></svg><span>Joueur ${esc(q)}<small>Ses annonces en cours et ses profils</small></span></a></li>` : '')
        || (tous ? '<li>Aucun objet ni pseudo de ce nom.</li>' : '<li>Chargement des objets…</li>');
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
