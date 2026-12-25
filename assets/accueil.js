for (const e of document.querySelectorAll('[data-ic]')) e.innerHTML = Icones.image(e.dataset.ic);
// Accueil : avancement du joueur, d'après ce que chaque page a noté.
{
  const r = memoire.lire('resume', {}), l = [['quetes', 'Quêtes', 'quetes.html'], ['fairy', 'Fairy souls', 'fairy-souls.html'], ...Object.keys(r).filter(k => /^c-[a-z]+$/.test(k)).map(k => [k, r[k]?.[2], 'collections.html#' + k.slice(2)])].filter(([k]) => r[k]?.[0] > 0 && r[k][1] > 0), f = Favoris.liste().length;
  $('suivi-l').innerHTML = l.map(([k, n, u]) => `<a href="${u}"><b>${esc(n)}</b><span>${nf.format(r[k][0])} sur ${nf.format(r[k][1])}</span><progress max="${+r[k][1]}" value="${+r[k][0]}" aria-hidden="true"></progress></a>`).join('') + (f ? `<a href="flips.html"><b>Favoris</b><span>${f} flip${f > 1 ? 's' : ''} ou objet${f > 1 ? 's' : ''} : voir les prix du moment</span></a>` : '');
  $('suivi').hidden = !l.length && !f;
}
// Meilleurs flips fiables, calculés par le relevé automatique. Cachés au-delà d'un jour : un vieux flip n'aide personne.
{
  const METHODES = { bazar: 'Bazar', craft: 'Craft', forge: 'Forge', kat: 'Kat', pnj: 'Vendeurs PNJ', inverse: 'Revente aux PNJ', livres: 'Livres enchantés', fusion: "Fusion d'éclats" };
  let m = window.MEILLEURS, b = '10000000';
  const rendu = () => {
    const l = m?.l?.[b];
    $('moment').hidden = !m || Date.now() - m.t > 864e5 || !Object.values(m.l).some(x => x.length);
    if ($('moment').hidden) return;
    $('budgets').innerHTML = Object.keys(m.l).map(k => `<button type="button" data-b="${esc(k)}" aria-pressed="${k === b}">${coins(+k)}</button>`).join('');
    $('moment-l').innerHTML = l?.length ? l.filter(x => Object.hasOwn(METHODES, x[2])).map(([id, nom, me, gain, mise, n, ic]) => `<li><a href="flips.html#${me}/${encodeURIComponent(id)}">${/^[a-z0-9:,]+$/.test(ic || "?") ? Icones.image(ic) : ''}<span class="m"><b>${esc(nom)}</b><small>${METHODES[me]}, ${nf.format(n)} exemplaire${n > 1 ? 's' : ''}</small></span></a><span class="n"><b class="gain">+${coins(gain)}</b><small>${coins(mise)} de mise</small></span></li>`).join('') : '<li>Aucun flip assez fiable pour ce budget en ce moment.</li>';
    $('moment-t').textContent = `Calculés le ${new Date(m.t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}, coins bloqués un jour au plus, en misant sur un seul flip. C'est une estimation : vérifie les prix en jeu.`;
  };
  $('budgets').addEventListener('click', e => { const k = e.target.dataset.b; if (k) { b = k; rendu(); document.querySelector(`[data-b="${k}"]`).focus(); } });
  rendu();
  enLigne('accueil.js').then(x => { if (x?.l && x.t > (m?.t || 0)) { m = x; rendu(); } });
}
// Ventes flash (« Fire Sales ») en cours ou à venir, lues en direct. La section reste cachée s'il n'y en a pas.
(async () => {
  try {
    const j = await (await fetch('https://api.hypixel.net/v2/skyblock/firesales', { signal: AbortSignal.timeout(15000) })).json(), t = Date.now();
    const l = (j.sales || []).filter(x => x.end > t), date = x => new Date(x).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const mots = s => s.replace(/^PET_SKIN_/, '').toLowerCase().split('_').map(m => m[0]?.toUpperCase() + m.slice(1)).join(' ');
    if (!l.length) return;
    $('flash').innerHTML = l.map(x => `<li><b>${esc(mots(x.item_id))}</b>${/^PET_SKIN_/.test(x.item_id) ? ' <span class="badge">Skin de familier</span>' : ''}<small>${nf.format(x.price)} gems, ${nf.format(x.amount)} exemplaires<br>${x.start > t ? 'Dès le ' + date(x.start) : "Jusqu'au " + date(x.end)}</small></li>`).join('');
    $('flash-bloc').hidden = false;
  } catch { /* API injoignable : section cachée */ }
})();
