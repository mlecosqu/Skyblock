// « Tout maxer » : partie de la page « Métiers ». Lignes : data/maxer.js. Calculs : assets/maxer-calc.js.
// Avancement : carnet.metiers-maxer { « métier/identifiant » : niveau }. Choix d'affichage : carnet.metiers-maxer-vue.
const Maxer = (() => {
  const D = window.MAXER, T = window.METIERS_TEXTES, C = MaxerCalc, faits = memoire.lire('metiers-maxer', {}), vue = memoire.lire('metiers-maxer-vue', {});
  const ICONE = { 'Heart of the Forest': 'FIG_LOG', 'Heart of the Mountain': 'MITHRIL_ORE', Progression: 'EXP_BOTTLE', 'The Garden': 'WHEAT', Accessoires: 'FARMING_TALISMAN' };
  const nb = (v, s) => `${nf1.format(v)}${/^(sc|dh)/.test(s) || /p$/.test(s) ? ' %' : ''}`, prix = id => Moyens.meilleur(id)?.c ?? null;
  let metier = 'foraging', ouverts = new Set();

  const etat = l => Math.min(l[4], faits[`${metier}/${l[0]}`] || 0), reg = () => vue[metier] ||= {};
  function choix() { const d = D[metier], r = reg(); return { d, stat: (d.stats.find(s => s[0] === r.stat) || d.stats[0]), cible: (d.cibles.find(c => c[0] === r.cible) || d.cibles[0])[0] }; }
  // Objet qui donne son icône à la ligne.
  const icone = (l, cible) => { const a = C.achats(l, 0, cible), id = a && Object.keys(a)[0]; return dessin(id || ICONE[l[1]] || 'PAPER'); };

  function ligne(l, stat, cible) {
    const n = etat(l), o = l[7] || {}, unite = l[4] > 1, plein1 = C.valeur(l, l[4], stat, cible), pct = plein1 ? '' : 'p', v = plein1 || C.valeur(l, l[4], stat + 'p', cible);
    const a = C.achats(l, n, cible), c = C.cout(a, prix), id = a && Object.keys(a).length === 1 ? Object.keys(a)[0] : null, nom = esc(l[2]);
    const quoi = a && Object.entries(a).filter(([i]) => i !== 'SKYBLOCK_COIN').map(([i, q]) => `<a href="${lieu(i)}">${esc(joli(i))}</a>${q > 1 ? ' x' + nf.format(q) : ''}`).join(', ');
    return `<li class="mx${n >= l[4] ? ' fait' : ''}">${unite ? `<label class="mx-niv"><input type="number" inputmode="numeric" min="0" max="${l[4]}" value="${n}" data-mx="${l[0]}" aria-label="${nom}, niveau"><small>sur ${l[4]}</small></label>` : `<label class="coche"><input type="checkbox" data-mx="${l[0]}"${n ? ' checked' : ''} aria-label="J'ai ${nom}"></label>`}
      <span class="mx-nom">${icone(l, cible)}<b>${nom}</b></span><span class="mx-val"><b>${v < 0 ? '' : '+'}${nb(v, stat + pct)}</b><small>${n >= l[4] ? 'Fini' : c === null ? (a ? 'Prix inconnu' : 'À gagner en jeu') : coins(c) + ' coins'}</small></span>
      <small class="mx-dit">${[o.t ? '<b>Temporaire.</b>' : '', esc(l[6]), o.e ? 'Le jeu ne le montre pas dans ton menu de stats.' : '', n < l[4] && quoi ? `À acheter : ${quoi}.` : ''].filter(Boolean).join(' ')}</small></li>`;
  }
  function html(m) {
    metier = m; const { d, stat: [stat, nomStat], cible } = choix(), base = d.base?.[stat] || 0, r = reg(), tout = () => true, dur = o => !o.t, max = l => l[4];
    const utiles = d.lignes.filter(l => C.visible(l, cible) && (C.valeur(l, l[4], stat, cible) || C.valeur(l, l[4], stat + 'p', cible)));
    const garder = r.temp ? tout : dur, moi = C.total(d.lignes, etat, stat, cible, garder, base), perm = C.total(d.lignes, max, stat, cible, dur, base), haut = C.total(d.lignes, max, stat, cible, tout, base);
    const suite = C.suivants(d.lignes, etat, stat, cible, prix, garder, base), lim = d.plafond?.[stat], plaf = lim?.[cible] ?? lim, borne = v => plaf && v > plaf ? `${nb(plaf, stat)}, le plafond utile` : nb(v, stat);
    const groupes = [...new Set(utiles.map(l => l[1]))];
    return `<p>Coche ce que tu as : la page te dit combien il te reste à gagner, et l'achat qui rapporte le plus par coin.</p>
      ${d.stats.length > 1 ? `<div class="d-parties mx-stats" role="group" aria-label="Statistique">${d.stats.map(([k, n]) => `<button type="button" data-mxs="${k}" aria-pressed="${k === stat}">${n}</button>`).join('')}</div>` : ''}
      <div class="champs filtre"><label>${d.cible}<select data-mxc>${d.cibles.map(([k, n]) => `<option value="${k}"${k === cible ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <div class="mx-options"><label class="coche"><input type="checkbox" data-mxo="temp"${r.temp ? ' checked' : ''}><span>Compter les bonus temporaires</span></label><label class="coche"><input type="checkbox" data-mxo="cache"${r.cache ? ' checked' : ''}><span>Cacher ce que j'ai fini</span></label></div>
      <div class="tuiles"><div><span>Ton total${r.temp ? ', temporaires compris' : ''}</span><b>${borne(moi)}</b></div><div><span>Maximum permanent</span><b>${borne(perm)}</b></div><div><span>Avec les bonus temporaires</span><b>${borne(haut)}</b></div></div>
      <progress class="mx-barre" max="100" value="${Math.min(100, moi / (Math.min(plaf || Infinity, r.temp ? haut : perm) || 1) * 100)}" aria-label="Avancement"></progress>
      <h2>Tes prochains achats</h2>${plaf && moi >= plaf ? `<p>Tu es au plafond de ${nb(plaf, stat)} : inutile d'acheter plus pour ${nomStat}.</p>` : suite.length ? `<p>Du moins cher au plus cher par point de ${nomStat}. Chaque ligne va jusqu'à son maximum.</p><ol class="mx-suite">${suite.slice(0, 6).map(({ l, g, c }) => `<li>${icone(l, cible)}<div><b>${esc(l[2])}</b><small>+${nb(g, stat)}, soit ${coins(c / g)} coins le point</small></div><b>${coins(c)}</b></li>`).join('')}</ol>` : '<p>Plus rien à acheter avec un prix connu. Le reste se gagne en jeu.</p>'}
      <h2>Toutes les sources</h2>${groupes.map((g, i) => { const l = utiles.filter(x => x[1] === g), f = l.filter(x => etat(x) >= x[4]).length, v = r.cache ? l.filter(x => etat(x) < x[4]) : l; return `<details class="mx-groupe" data-mxg="${esc(g)}"${ouverts.has(`${metier}/${g}`) || (!i && !ouverts.has(metier)) ? ' open' : ''}><summary><b>${g}</b><small>${f} sur ${l.length}</small></summary>${v.length ? `<ul class="mx-liste">${v.map(x => ligne(x, stat, cible)).join('')}</ul>` : '<p>Tout est fini ici.</p>'}</details>`; }).join('')}
      <h2>À savoir</h2><ul class="origines">${d.savoir.map(s => `<li>${esc(s)}</li>`).join('')}<li>Quand deux pièces vont au même endroit, seule la meilleure compte dans les totaux.</li><li>Un objet recombobulé gagne une rareté, donc un peu plus avec ses reforges et ses gemmes. Ce n'est pas compté.</li><li>Stats relevées dans les données du jeu le 25 décembre 2026. Aucun joueur n'a relu cette liste pour ce site : signale une erreur si tu en vois une.</li></ul>
      <p class="d-note">D'après : ${d.sources.split(' ').map(k => `<a href="${T.sources[k][1]}">${esc(T.sources[k][0])}</a>`).join(', ')}</p>`;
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
