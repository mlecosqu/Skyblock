// « Tout maxer » : partie de la page « Métiers ». Lignes : data/maxer.js. Calculs : assets/maxer-calc.js.
// Avancement : carnet.metiers-maxer { « métier/identifiant » : niveau }. Choix d'affichage : carnet.metiers-maxer-vue.
const Maxer = (() => {
  const D = window.MAXER, T = window.METIERS_TEXTES, C = MaxerCalc, faits = memoire.lire('metiers-maxer', {}), vue = memoire.lire('metiers-maxer-vue', {});
  const ICONE = { 'Heart of the Forest': 'FIG_LOG', 'Heart of the Mountain': 'MITHRIL_ORE', Progression: 'EXP_BOTTLE', 'The Garden': 'WHEAT', [L('Accessoires', 'Accessories')]: 'FARMING_TALISMAN' };
  const nb = (v, s) => `${nf1.format(v)}${/^(sc|dh)/.test(s) || /p$/.test(s) ? L(' %', '%') : ''}`, prixSeul = id => Moyens.meilleur(id)?.c ?? null;
  const lus = memoire.lire('profil', null)?.r?.shards?.l; // shards lues dans le profil : { SHARD_ID: [absorbées, Hunting Box] }
  let possede = new Set(), prix = prixSeul;
  let metier = 'foraging', ouverts = new Set();

  const etat = l => Math.min(l[4], faits[`${metier}/${l[0]}`] || 0), reg = () => vue[metier] ||= {};
  function choix() { const d = D[metier], r = reg(); return { d, stat: (d.stats.find(s => s[0] === r.stat) || d.stats[0]), cible: (d.cibles.find(c => c[0] === r.cible) || d.cibles[0])[0] }; }
  // Objet qui donne son icône à la ligne.
  const icone = (l, cible) => { const a = C.achats(l, 0, cible), id = a && Object.keys(a)[0]; return dessin(id || ICONE[l[1]] || 'PAPER'); };

  // Ce que le profil dit des shards d'une ligne, quand la page en tient compte.
  function mesShards(l, n) {
    const [r, id] = /^~/.test(l[5]) ? l[5].slice(1).split(':') : [], x = lus?.[id]; if (!x || n >= l[4]) return '';
    const s = C.shardsRestantes(r, n, x); if (!s.plus && !s.boite) return '';
    const t = [s.plus && L(`${s.plus} shard${s.plus > 1 ? 's' : ''} déjà absorbée${s.plus > 1 ? 's' : ''} vers le niveau ${n + 1}`, `${s.plus} shard${s.plus > 1 ? 's' : ''} already syphoned toward level ${n + 1}`), s.boite && L(`${nf.format(s.boite)} dans ta Hunting Box`, `${nf.format(s.boite)} in your Hunting Box`)].filter(Boolean).join(L(' et ', ' and '));
    return `<b>${L(`Tu as ${t}.`, `You have ${t}.`)}</b> ${s.q ? L('C’est déduit du prix.', 'This is taken off the price.') : L('C’est assez pour finir : absorbe-les, rien à acheter.', 'That is enough to finish: syphon them, nothing to buy.')}`;
  }
  function ligne(l, stat, cible) {
    const n = etat(l), o = l[7] || {}, unite = l[4] > 1, plein1 = C.valeur(l, l[4], stat, cible), pct = plein1 ? '' : 'p', v = plein1 || C.valeur(l, l[4], stat + 'p', cible);
    const a = C.achats(l, n, cible, lus), c = C.cout(a, prix), id = a && Object.keys(a).length === 1 ? Object.keys(a)[0] : null, nom = esc(l[2]);
    const quoi = a && Object.entries(a).filter(([i, q]) => q && i !== 'SKYBLOCK_COIN' && !(o.q && possede.has(i))).map(([i, q]) => `<a href="${lieu(i)}">${esc(joli(i))}</a>${q > 1 ? ' x' + nf.format(q) : ''}`).join(', ');
    return `<li class="mx${n >= l[4] ? ' fait' : ''}">${unite ? `<label class="mx-niv"><input type="number" inputmode="numeric" min="0" max="${l[4]}" value="${n}" data-mx="${l[0]}" aria-label="${nom}, ${L('niveau', 'level')}"><small>${L('sur', 'of')} ${l[4]}</small></label>` : `<label class="coche"><input type="checkbox" data-mx="${l[0]}"${n ? ' checked' : ''} aria-label="${L("J'ai", 'I have')} ${nom}"></label>`}
      <span class="mx-nom">${icone(l, cible)}<b>${nom}</b></span><span class="mx-val"><b>${v < 0 ? '' : '+'}${n > 0 && n < 1 ? `${nb(v * n, stat + pct)} ${L('sur', 'of')} ` : ''}${nb(v, stat + pct)}</b><small>${n >= l[4] ? L('Fini', 'Done') : c === null ? (a ? L('Prix inconnu', 'Unknown price') : L('À gagner en jeu', 'Earned in game')) : coins(c) + ' coins'}</small></span>
      <small class="mx-dit">${[n > 0 && n < 1 && o.q ? L(`<b>Tu as ${Math.round(n * o.q)} pièce${n * o.q > 1 ? 's' : ''} sur ${o.q}.</b>`, `<b>You have ${Math.round(n * o.q)} of ${o.q} pieces.</b>`) : n > 0 && n < 1 ? L(`<b>Le tien est au niveau ${Math.round(n * 100)}.</b>`, `<b>Yours is level ${Math.round(n * 100)}.</b>`) : '', o.t ? L('<b>Temporaire.</b>', '<b>Temporary.</b>') : '', mesShards(l, n), esc(l[6]), o.e ? L('Le jeu ne le montre pas dans ton menu de stats.', 'The game does not show it in your stats menu.') : '', n < l[4] && quoi ? L(`À acheter : ${quoi}.`, `To buy: ${quoi}.`) : ''].filter(Boolean).join(' ')}</small></li>`;
  }
  function html(m) {
    metier = m; const { d, stat: [stat, nomStat], cible } = choix(), base = d.base?.[stat] || 0, r = reg(), tout = () => true, dur = o => !o.t, max = l => l[4];
    possede = new Set(memoire.lire('metiers-pieces', [])); prix = C.prixRestant(d.lignes, possede, prixSeul);
    const utiles = d.lignes.filter(l => C.visible(l, cible) && (C.valeur(l, l[4], stat, cible) || C.valeur(l, l[4], stat + 'p', cible)));
    const garder = r.temp ? tout : dur, moi = C.total(d.lignes, etat, stat, cible, garder, base), perm = C.total(d.lignes, max, stat, cible, dur, base), haut = C.total(d.lignes, max, stat, cible, tout, base);
    const suite = C.suivants(d.lignes, etat, stat, cible, prix, garder, base, lus), menu = C.total(d.lignes, etat, stat, cible, o => garder(o) && !o.e, base), lim = d.plafond?.[stat], plaf = lim?.[cible] ?? lim, borne = v => plaf && v > plaf ? `${nb(plaf, stat)}${L(', le plafond utile', ', the useful cap')}` : nb(v, stat);
    const detail = [[stat, false], [stat, true], [stat + 'p', false], [stat + 'p', true]].map(([k, cache]) => [k, cache, C.parts(d.lignes, etat, k, cible, o => garder(o) && !!o.e === cache).sort((a, b) => b[1] - a[1])]).filter(x => x[2].length);
    const groupes = [...new Set(utiles.map(l => l[1]))];
    return `<p>${L("Coche ce que tu as : la page te dit combien il te reste à gagner, et l'achat qui rapporte le plus par coin.", 'Check what you have: the page tells you how much you can still gain, and which purchase gives the most per coin.')}</p>
      ${d.stats.length > 1 ? `<div class="d-parties mx-stats" role="group" aria-label="${L('Statistique', 'Stat')}">${d.stats.map(([k, n]) => `<button type="button" data-mxs="${k}" aria-pressed="${k === stat}">${n}</button>`).join('')}</div>` : ''}
      <div class="champs filtre"><label>${d.cible}<select data-mxc>${d.cibles.map(([k, n]) => `<option value="${k}"${k === cible ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <div class="mx-options"><label class="coche"><input type="checkbox" data-mxo="temp"${r.temp ? ' checked' : ''}><span>${L('Compter les bonus temporaires', 'Count temporary bonuses')}</span></label><label class="coche"><input type="checkbox" data-mxo="cache"${r.cache ? ' checked' : ''}><span>${L("Cacher ce que j'ai fini", 'Hide what I finished')}</span></label></div>
      <div class="tuiles"><div><span>${L('Ton total', 'Your total')}${r.temp ? L(', temporaires compris', ', temporary included') : ''}</span><b>${borne(moi)}</b>${moi - menu > .05 ? `<small>${L(`dont ${nb(menu, stat)} dans le menu du jeu, outil en main`, `${nb(menu, stat)} of it in the game menu, tool in hand`)}</small>` : ''}</div><div><span>${L('Maximum permanent', 'Permanent maximum')}</span><b>${borne(perm)}</b></div><div><span>${L('Avec les bonus temporaires', 'With temporary bonuses')}</span><b>${borne(haut)}</b></div></div>
      <progress class="mx-barre" max="100" value="${Math.min(100, moi / (Math.min(plaf || Infinity, r.temp ? haut : perm) || 1) * 100)}" aria-label="${L('Avancement', 'Progress')}"></progress>
      ${detail.length ? `<details class="mod" data-mxg="detail"${ouverts.has(`${metier}/detail`) ? ' open' : ''}><summary>${L('D’où vient ce total ?', 'Where does this total come from?')}</summary>${base ? `<p>${L('Valeur de départ :', 'Starting value:')} ${nb(base, stat)}.</p>` : ''}${detail.map(([k, cache, l]) => `${cache ? `<p>${L('Le menu du jeu ne montre pas :', 'The game menu does not show:')}</p>` : ''}<ul class="mx-detail">${l.map(([x, v]) => `<li><span>${esc(x[2])}${/^Heart of/.test(x[1]) ? `, ${x[1]}` : ''}</span><b>${v < 0 ? '' : '+'}${nb(v, k)}</b></li>`).join('')}</ul>`).join('')}<p class="d-note">${L('Compare avec le détail de cette stat dans le menu du jeu. Une ligne fausse se corrige plus bas, dans « Toutes les sources ».', 'Compare with the breakdown of this stat in the game menu. Fix a wrong line below, under “All sources”.')}</p></details>` : ''}
      <h2>${L('Tes prochains achats', 'Your next purchases')}</h2>${plaf && moi >= plaf ? L(`<p>Tu es au plafond de ${nb(plaf, stat)} : inutile d'acheter plus pour ${nomStat}.</p>`, `<p>You are at the cap of ${nb(plaf, stat)}: no need to buy more for ${nomStat}.</p>`) : suite.length ? `<p>${L(`Du moins cher au plus cher par point de ${nomStat}. Chaque ligne va jusqu'à son maximum.`, `From cheapest to most expensive per point of ${nomStat}. Each line goes up to its maximum.`)}</p><ol class="mx-suite">${suite.slice(0, 6).map(({ l, g, c }, i) => `<li>${icone(l, cible)}<div><b>${esc(l[2])}</b><small>+${nb(g, stat)}${L(`, soit ${coins(c / g)} coins le point`, `, ${coins(c / g)} coins per point`)}</small>${!i && suite[1] ? `<small><b>${L('Pourquoi en premier ?', 'Why first?')}</b> ${L(`Le point coûte ${coins(c / g)} ici, contre ${coins(suite[1].c / suite[1].g)} pour le suivant.`, `A point costs ${coins(c / g)} here, versus ${coins(suite[1].c / suite[1].g)} for the next one.`)}</small>` : ''}${mesShards(l, etat(l)) ? `<small>${mesShards(l, etat(l))}</small>` : ''}${l[6] ? `<small>${esc(l[6])}</small>` : ''}${C.NON_LUS.has(l[0]) && !etat(l) ? `<small><b>${L('Pas lu dans ton profil :', 'Not read from your profile:')}</b> ${L('vérifie en jeu si tu l’as déjà fait.', 'check in game whether you already did it.')}</small>` : ''}</div><b>${coins(c)}</b></li>`).join('')}</ol>` : L('<p>Plus rien à acheter avec un prix connu. Le reste se gagne en jeu.</p>', '<p>Nothing left to buy with a known price. The rest is earned in game.</p>')}
      <h2>${L('Toutes les sources', 'All sources')}</h2>${groupes.map((g, i) => { const l = utiles.filter(x => x[1] === g), f = l.filter(x => etat(x) >= x[4]).length, v = r.cache ? l.filter(x => etat(x) < x[4]) : l; return `<details class="mx-groupe" data-mxg="${esc(g)}"${ouverts.has(`${metier}/${g}`) || (!i && !ouverts.has(metier)) ? ' open' : ''}><summary><b>${g}</b><small>${f} ${L('sur', 'of')} ${l.length}</small></summary>${v.length ? `<ul class="mx-liste">${v.map(x => ligne(x, stat, cible)).join('')}</ul>` : L('<p>Tout est fini ici.</p>', '<p>All done here.</p>')}</details>`; }).join('')}
      <h2>${L('À savoir', 'Good to know')}</h2><ul class="origines">${d.savoir.map(s => `<li>${esc(s)}</li>`).join('')}<li>${L('Quand deux pièces vont au même endroit, seule la meilleure compte dans les totaux.', 'When two pieces go in the same slot, only the best one counts in the totals.')}</li><li>${L("Un objet recombobulé gagne une rareté, donc un peu plus avec ses reforges et ses gemmes. Ce n'est pas compté.", 'A recombobulated item gains one rarity, so a bit more from its reforges and gemstones. That is not counted.')}</li><li>${L("Stats relevées dans les données du jeu le 25 décembre 2026. Aucun joueur n'a relu cette liste pour ce site : signale une erreur si tu en vois une.", 'Stats read from the game data on December 25, 2026. No player has reviewed this list for this site: report a mistake if you see one.')}</li></ul>
      <p class="d-note">${L("D'après : ", 'Sources: ')}${d.sources.split(' ').map(k => `<a href="${T.sources[k][1]}">${esc(T.sources[k][0])}</a>`).join(', ')}</p>`;
  }
  // Branche les évènements sur la zone d'affichage ; refaire() redessine.
  function brancher(zone, refaire) {
    const garderVue = () => memoire.ecrire('metiers-maxer-vue', vue), cible = s => zone.querySelector(s)?.focus({ preventScroll: true });
    zone.addEventListener('click', e => { const k = e.target.dataset.mxs; if (!k) return; reg().stat = k; garderVue(); refaire(); cible(`[data-mxs="${k}"]`); });
    zone.addEventListener('toggle', e => { const g = e.target.dataset?.mxg; if (!g) return; ouverts.add(metier); ouverts[e.target.open ? 'add' : 'delete'](`${metier}/${g}`); }, true);
    zone.addEventListener('change', e => {
      const x = e.target, k = x.dataset.mx;
      if (k) {
        const l = D[metier].lignes.find(y => y[0] === k), n = x.type === 'checkbox' ? +x.checked : Math.max(0, Math.min(l[4], Math.round(Number(x.value) || 0)));
        if (n) faits[`${metier}/${k}`] = n; else delete faits[`${metier}/${k}`];
        memoire.ecrire('metiers-maxer', faits); refaire(); cible(`[data-mx="${k}"]`);
      } else if (x.matches('[data-mxc]')) { reg().cible = x.value; garderVue(); refaire(); cible('[data-mxc]'); }
      else if (x.dataset.mxo) { reg()[x.dataset.mxo] = x.checked; garderVue(); refaire(); cible(`[data-mxo="${x.dataset.mxo}"]`); }
    });
  }
  return { html, brancher };
})();
