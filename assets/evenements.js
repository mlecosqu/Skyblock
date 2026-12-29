// Compte à rebours des évènements : page evenements.html (tout) et accueil (les prochains). Calculs dans assets/evenements-calc.js.
{
  const page = !!$('ev'), E = window.EVENEMENTS;
  let avantages = null, suivis = memoire.lire('evenements', []); if (!Array.isArray(suivis)) suivis = [];
  const memeJour = t => new Date(t).toDateString() === new Date().toDateString(), heure = t => new Date(t).toLocaleString(LOCALE, { ...(memeJour(t) ? {} : { weekday: 'long', day: 'numeric', month: 'long' }), hour: '2-digit', minute: '2-digit' });
  const reste = t => `<b class="ev-t" data-t="${t}">${Evenements.duree(t - Date.now())}</b>`;
  const tete = ({ e, p, encours }) => `<i>${Icones.image(e.ic)}</i><span class="m"><b>${esc(e.n)}</b><small>${encours ? (memeJour(p[0][1]) ? L('Jusqu’à ', 'Until ') : L('Jusqu’au ', 'Until ')) : ''}${heure(p[0][encours ? 1 : 0])}</small></span><span class="n">${reste(p[0][encours ? 1 : 0])}<small>${encours ? L('restantes', 'left') : L("d'attente", 'to go')}</small></span>`;
  const detail = ({ e, p, encours }) => {
    const l = p.slice(1), long = p[0][1] - p[0][0];
    return `<div class="ev-d"><p>${esc(e.f)}</p>${e.r ? `<p><b>${L('À savoir', 'Good to know')}</b>${L(' : ', ': ')}${esc(e.r)}</p>` : ''}${e.maire ? `<p>${L('Lié au maire en place : il revient si cet avantage est élu à nouveau.', 'Tied to the current mayor: it comes back if this perk is elected again.')}</p>` : ''}${e.ou ? `<p>${esc(e.ou[2])}, ${esc(e.ou[0])}${L(' : ', ': ')}${Lieux.lien(e.ou[0], e.ou[1], e.ou[2], `X ${e.ou[1][0]}, Y ${e.ou[1][1]}, Z ${e.ou[1][2]}`)}</p>` : ''}
      ${e.instant || encours ? '' : `<p>${L('Durée : ', 'Length: ')}${Evenements.duree(long)}</p>`}${l.length ? `<p>${L('Ensuite : ', 'Then: ')}${l.map(x => heure(x[0])).join(L(' ; ', '; '))}</p>` : ''}
      <p class="actions"><button type="button" data-suivre="${e.id}" aria-pressed="${suivis.includes(e.id)}">${suivis.includes(e.id) ? L('Ne plus suivre', 'Unfollow') : L('Suivre', 'Follow')}</button>${e.lien ? `<a class="bouton" href="${e.lien[0]}">${esc(e.lien[1])}</a>` : ''}<a class="bouton" href="wiki.html#evenement/${e.id}">${L('Sa fiche', 'Its page')}</a></p></div>`;
  };
  function rendu() {
    const t = Date.now(), { encours, avenir } = Evenements.liste(E, t, avantages, suivis);
    if (!page && !$('ev-l')) return; // wiki.html : seulement le maire
    if (!page) {
      // Accueil : trois évènements, ceux que le joueur suit d'abord. Les très longs (plusieurs mois du jeu) n'y prennent pas de place.
      const l = [...encours.filter(x => x.p[0][1] - x.p[0][0] < 864e5), ...avenir], s = x => suivis.includes(x.e.id) ? 0 : 1;
      const [une, ...apres] = l.sort((a, b) => s(a) - s(b)).slice(0, 3), quand = x => x.p[0][x.encours ? 1 : 0], dit = x => (x.encours ? L('Jusqu’à ', 'Until ') : '') + heure(quand(x)); if (!une) return;
      $('ev-l').innerHTML = `<a class="w-image${une.encours ? ' encours' : ''}" href="evenements.html#${une.e.id}">${Icones.image(une.e.ic)}<b>${esc(une.e.n)}</b><span>${une.encours ? L('Encore ', 'Ends in ') : L('Dans ', 'In ')}${reste(quand(une))}</span><small>${dit(une)}</small></a>${apres.length ? `<h3 class="w-inter">${L('À suivre', 'Coming up')}</h3><ul>${apres.map(x => `<li${x.encours ? ' class="encours"' : ''}><a href="evenements.html#${x.e.id}"><span>${esc(x.e.n)}<small>${dit(x)}</small></span>${reste(quand(x))}</a></li>`).join('')}</ul>` : ''}`; return;
    }
    const ouverts = new Set([...document.querySelectorAll('#ev details[open]')].map(d => d.id)), foyer = document.activeElement?.closest?.('#ev details')?.id, bouton = document.activeElement?.dataset?.suivre;
    const bloc = (titre, l) => l.length ? `<h2>${titre}</h2><ul class="ev">${l.map(x => `<li${x.encours ? ' class="encours"' : ''}><details id="${x.e.id}"${ouverts.has(x.e.id) ? ' open' : ''}><summary>${tete(x)}</summary>${detail(x)}</details></li>`).join('')}</ul>` : '';
    const une = encours[0] || avenir[0]; $('ev').innerHTML = (une ? `<details id="${une.e.id}" class="ev-gros"${ouverts.has(une.e.id) ? ' open' : ''}><summary class="ev-une${une.encours ? ' encours' : ''}"><i>${Icones.image(une.e.ic)}</i><span><small>${une.encours ? L('En ce moment', 'Right now') : L('Le prochain', 'Next up')}</small><b>${esc(une.e.n)}</b><small>${une.encours ? L('Jusqu’à ', 'Until ') : ''}${heure(une.p[0][une.encours ? 1 : 0])}</small></span>${reste(une.p[0][une.encours ? 1 : 0])}</summary>${detail(une)}</details>` : '') + bloc(L('Aussi en ce moment', 'Also right now'), encours.slice(1)) + bloc(L('À venir', 'Coming up'), encours.length ? avenir : avenir.slice(1));
    if (foyer && $(foyer)) (bouton ? $(foyer).querySelector('[data-suivre]') : $(foyer).querySelector('summary')).focus({ preventScroll: true });
    dater();
  }
  function dater() { const d = Evenements.date(Date.now()), h = EN ? `${d.h % 12 || 12} ${d.h < 12 ? 'am' : 'pm'}` : `${d.h} h`; $('ev-date').textContent = L(`Dans le jeu : ${d.jour} ${d.nom}, année ${d.annee}, vers ${h}.`, `In game: ${d.nom} ${d.jour}, Year ${d.annee}, around ${h}.`); }
  const ouvrir = () => { const d = page && location.hash.length > 1 && $(location.hash.slice(1)); if (d?.matches?.('details')) { d.open = true; d.scrollIntoView({ block: 'center' }); } };
  rendu(); ouvrir(); addEventListener('hashchange', ouvrir);
  // Une fois par seconde, seulement si l'onglet est visible. La liste n'est redessinée que quand un évènement commence ou finit.
  setInterval(() => {
    if (document.hidden) return;
    let fini = false; for (const b of document.querySelectorAll('.ev-t')) { const r = b.dataset.t - Date.now(); if (r <= 0) fini = true; else { const x = Evenements.duree(r); if (b.textContent !== x) b.textContent = x; } }
    if (fini) rendu(); else if (page) dater();
  }, 1000);
  if (page) $('ev').addEventListener('click', e => { const i = e.target.dataset.suivre; if (!i) return; suivis = suivis.includes(i) ? suivis.filter(x => x !== i) : [...suivis, i]; memoire.ecrire('evenements', suivis); rendu(); });
  // Avantages en place : ceux du maire, et celui de son ministre. Sans réponse, les évènements de maire ne sont pas montrés.
  fetch('https://api.hypixel.net/v2/resources/skyblock/election', { signal: AbortSignal.timeout(15000) }).then(r => r.json()).then(j => { avantages = [...(j.mayor?.perks || []).map(x => x.name), j.mayor?.minister?.perk?.name].filter(x => typeof x === 'string'); window.MAIRE = { n: j.mayor?.name, perks: (j.mayor?.perks || []).map(x => x.name), ministre: j.mayor?.minister && [j.mayor.minister.name, j.mayor.minister.perk?.name] }; dispatchEvent(new Event('maire')); rendu(); }).catch(() => { if (page) $('ev').insertAdjacentHTML('beforeend', `<p class="alerte">${L("Hypixel ne répond pas : les évènements liés au maire ne sont pas affichés.", 'Hypixel is not responding: mayor events are not shown.')}</p>`); });
}
