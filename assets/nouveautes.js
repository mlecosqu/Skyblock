// Page « Nouveautés du site » : tout data/nouveautes.js, par jour, avec un filtre.
{
  const G = { ajout: L('Nouveau', 'New'), mieux: L('Amélioré', 'Improved'), corrige: L('Corrigé', 'Fixed') }, N = window.NOUVEAUTES; PAR_JOUR = 6, ouverts = new Set(); let choix = '';
  const jour = d => new Date(d + 'T12:00:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  const rendu = () => {
    const nb = g => N.reduce((a, x) => a + x.l.filter(y => !g || y[0] === g).length, 0);
    $('n-genres').innerHTML = [['', L('Tout', 'All')], ...Object.entries(G)].map(([g, n]) => `<button type="button" data-g="${g}" aria-pressed="${g === choix}">${n} (${nb(g)})</button>`).join('');
    $('n-liste').innerHTML = N.map(x => { const l = x.l.filter(y => !choix || y[0] === choix); const long = !choix && !ouverts.has(x.d) && l.length > PAR_JOUR + 1; return l.length ? `<h2><time datetime="${x.d}">${jour(x.d)}</time></h2><ul class="journal">${(long ? l.slice(0, PAR_JOUR) : l).map(([g, t, d, u]) => `<li><span class="genre ${g}">${G[g]}</span><div><b>${u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ul>${long ? `<p><button type="button" data-jour="${x.d}">${L(`Voir les ${l.length - PAR_JOUR} autres`, `See the ${l.length - PAR_JOUR} others`)}</button></p>` : ''}` : ''; }).join('');
  };
  $('n-genres').addEventListener('click', e => { const g = e.target.closest('button')?.dataset.g; if (g === undefined) return; choix = g; rendu(); document.querySelector(`[data-g="${g}"]`).focus(); });
  $('n-liste').addEventListener('click', e => { const d = e.target.dataset.jour; if (!d) return; ouverts.add(d); rendu(); const li = document.querySelector(`time[datetime="${d}"]`).closest('h2').nextElementSibling.children[PAR_JOUR]; li.tabIndex = -1; li.focus({ preventScroll: true }); });
  rendu();
}
