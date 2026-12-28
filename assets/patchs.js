// Mises à jour du jeu : page patchs.html, et « mises à jour récentes » dans les réponses de l'accueil. Données : data/patchs.js.
{
  const P = window.PATCHS;
  const THEMES = L({ minage: 'Minage', combat: 'Combat', peche: 'Pêche', ferme: 'Ferme et Garden', foret: 'Foraging', chasse: 'Chasse', donjons: 'Donjons', familiers: 'Familiers', objets: 'Objets', eco: 'Coins', monde: 'Tout le jeu', chocolat: 'Chocolate Factory' }, { minage: 'Mining', combat: 'Combat', peche: 'Fishing', ferme: 'Farming and Garden', foret: 'Foraging', chasse: 'Hunting', donjons: 'Dungeons', familiers: 'Pets', objets: 'Items', eco: 'Coins', monde: 'Whole game', chocolat: 'Chocolate Factory' });
  const GENRES = L({ neuf: 'Nouveau', plus: 'Mieux', moins: 'Moins bien', change: 'Changé' }, { neuf: 'New', plus: 'Better', moins: 'Worse', change: 'Changed' });
  const officiel = u => `https://hypixel.net/threads/${u}/`, nomme = p => /^\d/.test(p.v) ? `${p.v}, ${p.t}` : p.t;
  // Lignes qui citent un nom exact (« Midas Staff »), les plus récentes d'abord. Un nom d'un seul mot est trop courant pour être sûr.
  const pour = nom => { if (!/ /.test(nom)) return []; const e = new RegExp(`(^|[^\\p{L}\\d])${nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]")}s?(?![\\p{L}\\d])`, 'iu'); return P.flatMap(p => p.l.filter(x => e.test(x[2])).map(x => ({ p, x }))); };
  // Annonces de l'API plus récentes que notre dernier résumé. Dates du jeu : « 8th December 2026 ».
  const nouvelles = items => { const d = P[0].d; return (Array.isArray(items) ? items : []).map(x => ({ t: String(x.title || ''), u: String(x.link || ''), d: Date.parse(String(x.text || '').replace(/(\d)(st|nd|rd|th)/, '$1') + ' 12:00 UTC') })).filter(x => /^https:\/\/hypixel\.net\/threads\//.test(x.u) && x.d > Date.parse(d + 'T23:59:59Z')); };
  window.Patchs = { THEMES, GENRES, pour, nouvelles, officiel, nomme };

  if (typeof document !== 'undefined' && document.getElementById('p-liste')) {
    const IC = { minage: 'pioche,62dcd2,8a5f34', combat: 'epee,c8d0d8,8a5f34', peche: 'canne,8a5f34,46b0e8', ferme: 'ble,e2b93c', foret: 'hache,c8d0d8,8a5f34', chasse: 'arc,8a5f34', donjons: 'tete:crane,e8e4d8', familiers: 'tete:bete,d8d4cc', objets: 'coffre,a5713a,6b4726', eco: 'pepite,f2c234', monde: 'boussole,c8ced6,d23b32', chocolat: 'biscuit,8a5a30' };
    let theme = '', genre = '', tout5 = false;
    const jour = d => new Date(d + 'T12:00:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }), garde = x => (!theme || x[0] === theme) && (!genre || x[1] === genre);
    const boutons = (id, o, choix, nb) => { $(id).innerHTML = [['', L('Tout', 'All')], ...Object.entries(o)].filter(([k]) => !k || nb(k)).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === choix}">${IC[k] ? `<i>${Icones.image(IC[k])}</i>` : ''}${n} (${nb(k)})</button>`).join(''); };
    const ligne = ([t, g, d, u]) => `<li><span class="genre ${g}">${GENRES[g]}</span><div>${theme ? '' : `<b>${THEMES[t]}</b>`}<p>${esc(d)}${u ? ` <a href="${esc(encodeURI(u))}">${L('Voir sur le site', 'See on this site')}</a>` : ''}</p></div></li>`;
    const rendu = () => {
      const tout = P.flatMap(p => p.l);
      boutons('p-themes', THEMES, theme, k => tout.filter(x => (!k || x[0] === k) && (!genre || x[1] === genre)).length); boutons('p-genres', GENRES, genre, k => tout.filter(x => (!k || x[1] === k) && (!theme || x[0] === theme)).length);
      const cible = decodeURIComponent(location.hash.slice(1)), filtre = theme || genre;
      const vieux = cible && P.findIndex(p => p.v === cible) > 4; if (vieux) tout5 = true;
      $('p-liste').innerHTML = (filtre || tout5 ? P : P.slice(0, 5)).map((p, i) => { const l = p.l.filter(garde); return !l.length ? '' : `<article class="patch" id="${p.v}"><h2>${esc(nomme(p))}</h2><p class="releve"><time datetime="${p.d}">${jour(p.d)}</time></p>${filtre ? '' : `<ul>${p.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${p.f.length ? `<h3>${L('Ce que tu peux faire', 'What you can do')}</h3><ul>${p.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`}
        <details${filtre || cible === p.v || !cible && !i ? ' open' : ''}><summary>${filtre ? L(`${l.length} changement${l.length > 1 ? 's' : ''}`, `${l.length} change${l.length > 1 ? 's' : ''}`) : L(`Le détail (${l.length})`, `Details (${l.length})`)}</summary><ul class="journal">${l.map(ligne).join('')}</ul></details>
        <p><a href="${officiel(p.u)}" target="_blank" rel="noopener">${L('Annonce officielle complète, en anglais', 'Full official announcement')}</a></p></article>`; }).join('') || `<p>${L('Aucun changement de ce type. Choisis un autre filtre.', 'No change of this kind. Pick another filter.')}</p>`;
      if (!filtre && !tout5) $('p-liste').insertAdjacentHTML('beforeend', `<p class="actions"><button type="button" id="p-plus">${L(`Voir les ${P.length - 5} annonces plus anciennes`, `See ${P.length - 5} older announcements`)}</button></p>`);
    };
    $('p-liste').addEventListener('click', e => { if (e.target.id !== 'p-plus') return; tout5 = true; rendu(); const s = $('p-liste').children[5].querySelector('h2'); s.tabIndex = -1; s.focus(); });
    const suivre = () => { const v = decodeURIComponent(location.hash.slice(1)); if (!tout5 && P.some(p => p.v === v) && !document.getElementById(v)) rendu(); const e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e?.classList.contains('patch')) { e.querySelector('details').open = true; e.scrollIntoView(); } };
    for (const [id, poser] of [['p-themes', k => theme = k], ['p-genres', k => genre = k]]) $(id).addEventListener('click', e => { const k = e.target.closest('button')?.dataset.k; if (k === undefined) return; poser(k); rendu(); $(id).querySelector(`[data-k="${k}"]`)?.focus(); });
    $('p-depuis').textContent = L(`Résumés du ${jour(P.at(-1).d)} au ${jour(P[0].d)}.`, `Summaries from ${jour(P.at(-1).d)} to ${jour(P[0].d)}.`);
    rendu(); suivre(); addEventListener('hashchange', suivre);
    // Annonce sortie depuis notre dernier résumé : on la signale, sans la résumer à la place d'un lecteur.
    fetch('https://api.hypixel.net/v2/skyblock/news').then(r => r.json()).then(j => { const l = nouvelles(j.items); if (l.length) $('p-neuf').innerHTML = `<p class="alerte">${L('Hypixel a publié une annonce que nous n’avons pas encore résumée', 'Hypixel posted news we have not summarized yet')}${L(' :', ':')} ${l.map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`).join(', ')}.</p>`; }).catch(() => {});
  }
}
