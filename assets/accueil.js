for (const e of document.querySelectorAll('[data-ic]')) e.innerHTML = Icones.image(e.dataset.ic);
// Dernières nouveautés : les trois premiers ajouts de data/nouveautes.js.
$('neuf').innerHTML = window.NOUVEAUTES.flatMap(x => x.l).filter(([g, , , u]) => g === 'ajout' && u !== 'nouveautes.html').slice(0, 3).map(([, t, , u]) => `<li>${u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t)}</li>`).join('');
// Compte : proposé seulement si aucun n'est ouvert sur cet appareil (commun.js cache alors le bandeau).
$('c-boutons').innerHTML = INSCRIPTIONS ? `<a class="bouton fort" href="parcours.html#creer">${L('Créer mon compte', 'Create my account')}</a><a class="bouton" href="parcours.html">${L("J'ai déjà un compte", 'I already have an account')}</a>` : `<a class="bouton fort" href="parcours.html">${L('Se connecter', 'Log in')}</a><a class="bouton" href="parcours.html#creer">${L('Inscriptions : bientôt', 'Sign-ups: soon')}</a>`;
// Accueil : avancement du joueur, d'après ce que chaque page a noté.
{
  const COLS = { musee: 'Museum', poissons: 'Coral\'s fish', trophees: 'Trophy Fish', grenouilles: 'Trophy Frogs', timecharms: 'Timecharms', voyages: 'Travel Scrolls', objets: 'Collections', accessoires: 'Accessories' };
  const r = memoire.lire('resume', {}), l = [['quetes', L('Quêtes', 'Quests'), 'quetes.html'], ['fairy', 'Fairy souls', 'fairy-souls.html'], ...Object.keys(r).filter(k => /^c-[a-z]+$/.test(k)).map(k => [k, EN ? COLS[k.slice(2)] || k.slice(2) : r[k]?.[2], 'collections.html#' + k.slice(2)])].filter(([k]) => r[k]?.[0] > 0 && r[k][1] > 0), f = Favoris.liste().length;
  $('suivi-l').innerHTML = l.map(([k, n, u]) => `<a href="${u}"><b>${esc(n)}</b><span>${nf.format(r[k][0])} ${L('sur', 'of')} ${nf.format(r[k][1])}</span><progress max="${+r[k][1]}" value="${+r[k][0]}" aria-hidden="true"></progress></a>`).join('') + (f ? `<a href="flips.html"><b>${L('Favoris', 'Favorites')}</b><span>${L(`${f} flip${f > 1 ? 's' : ''} ou objet${f > 1 ? 's' : ''} : voir les prix du moment`, `${f} flip${f > 1 ? 's' : ''} or item${f > 1 ? 's' : ''}: see current prices`)}</span></a>` : '');
  $('suivi').hidden = !l.length && !f;
}
// Meilleurs flips fiables, calculés par le relevé automatique. Cachés au-delà d'un jour : un vieux flip n'aide personne.
{
  const METHODES = { bazar: L('Bazar', 'Bazaar'), craft: 'Craft', forge: 'Forge', kat: 'Kat', pnj: L('Vendeurs PNJ', 'NPC shops'), inverse: L('Revente aux PNJ', 'Sell to NPCs'), livres: L('Livres enchantés', 'Enchanted books'), fusion: L("Fusion d'éclats", 'Shard fusion') };
  let m = window.MEILLEURS, b = '10000000';
  const rendu = () => {
    const l = m?.l?.[b];
    $('moment').hidden = !m || Date.now() - m.t > 864e5 || !Object.values(m.l).some(x => x.length);
    if ($('moment').hidden) return;
    $('budgets').innerHTML = Object.keys(m.l).map(k => `<button type="button" data-b="${esc(k)}" aria-pressed="${k === b}">${coins(+k)}</button>`).join('');
    $('moment-l').innerHTML = l?.length ? l.filter(x => Object.hasOwn(METHODES, x[2])).slice(0, 3).map(([id, nom, me, gain, mise, n, ic]) => `<li><a href="flips.html#${me}/${encodeURIComponent(id)}">${/^[a-z0-9:,]+$/.test(ic || "?") ? Icones.image(ic) : ''}<span class="m"><b>${esc(EN ? nom.replace(/^Éclat de (.+)$/, '$1 Shard') : nom)}</b><small>${METHODES[me]}, ${nf.format(n)} ${L(`exemplaire${n > 1 ? 's' : ''}`, `item${n > 1 ? 's' : ''}`)}</small></span></a><span class="n"><b class="gain">+${coins(gain)}</b><small>${coins(mise)} ${L('de mise', 'invested')}</small></span></li>`).join('') : `<li>${L('Aucun flip assez fiable pour ce budget en ce moment.', 'No flip is reliable enough for this budget right now.')}</li>`;
    const le = new Date(m.t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    $('moment-t').textContent = L(`Calculés le ${le}, coins bloqués un jour au plus, en misant sur un seul flip. C'est une estimation : vérifie les prix en jeu.`, `Calculated on ${le}, with coins tied up for a day at most and everything on a single flip. This is an estimate: check prices in game.`);
  };
  $('budgets').addEventListener('click', e => { const k = e.target.dataset.b; if (k) { b = k; rendu(); document.querySelector(`[data-b="${k}"]`).focus(); } });
  rendu();
  enLigne('accueil.js').then(x => { if (x?.l && x.t > (m?.t || 0)) { m = x; rendu(); } });
}
// Ventes flash (« Fire Sales ») en cours ou à venir, lues en direct. La section reste cachée s'il n'y en a pas.
(async () => {
  try {
    const j = await (await fetch('https://api.hypixel.net/v2/skyblock/firesales', { signal: AbortSignal.timeout(15000) })).json(), t = Date.now();
    const l = (j.sales || []).filter(x => x.end > t), date = x => new Date(x).toLocaleString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const mots = s => s.replace(/^PET_SKIN_/, '').toLowerCase().split('_').map(m => m[0]?.toUpperCase() + m.slice(1)).join(' ');
    if (!l.length) return;
    $('flash').innerHTML = l.map(x => `<li><b>${esc(mots(x.item_id))}</b>${/^PET_SKIN_/.test(x.item_id) ? ` <span class="badge">${L('Skin de familier', 'Pet skin')}</span>` : ''}<small>${nf.format(x.price)} gems, ${nf.format(x.amount)} ${L('exemplaires', 'available')}<br>${x.start > t ? L('Dès le ', 'From ') + date(x.start) : L("Jusqu'au ", 'Until ') + date(x.end)}</small></li>`).join('');
    $('flash-bloc').hidden = false;
  } catch { /* API injoignable : section cachée */ }
})();
// Questions posées dans la barre : la réponse s'affiche dessous. Les données (environ 4 Mo, moins d'1 Mo compressées) ne sont chargées qu'à la première question.
{
  const EXEMPLES = L(['À quoi sert le Soulflow Pile ?', 'Où est le Millennia-Aged Blaze ?', "Combien d'XP pour Combat 24 ?", 'Comment maxer ma Speed ?'], ['What does the Soulflow Pile do?', 'Where is the Millennia-Aged Blaze?', 'How much XP for Combat 24?', 'How do I max my Speed?']);
  const FICHIERS = [...'jeu prix flips hdv collections accessoires provenances obtentions descriptions paliers voyages pnj quetes chapitres rift reperes repetables slayers etages metiers fairy fairy-notes marches zones iles reperes creatures lexique icones sources patchs recoltes ressources spots'.split(' ').map(x => `data/${x}.js`), ...'calc icones objets moyens stat-calc lieux-calc minions-calc ressources-calc ressources-dit spots-calc spots-dit questions-calc patchs questions'.split(' ').map(x => `assets/${x}.js`)];
  $('exemples').innerHTML = EXEMPLES.map(q => `<a href="#${encodeURIComponent(q)}">${esc(q)}</a>`).join('');
  let pret = false;
  const repondre = async () => {
    if (pret || location.hash.length < 2) return;
    $('s-reponse').hidden = false; document.body.classList.add('repondu'); $('reponse').innerHTML = `<p>${L('Je cherche la réponse…', 'Looking for the answer…')}</p>`; scrollTo(0, 0);
    try { await Promise.all(FICHIERS.map(injecter)); pret = true; } catch { $('reponse').innerHTML = `<p class="alerte" role="alert">${L("Les données n'ont pas pu être chargées. Vérifie ta connexion, puis pose à nouveau ta question.", 'The data could not be loaded. Check your connection, then ask again.')}</p>`; }
  };
  addEventListener('hashchange', repondre); repondre();
}
