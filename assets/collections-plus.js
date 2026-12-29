// Onglets « Collections du jeu » et « Accessoires », et panier selon le budget. Appelé par collections.js, qui prête ses outils.
// Clés de carnet.collections : a:<id> accessoire possédé (un seul par famille). Quantités récoltées : carnet.collections-objets.
window.CollectionsPlus = ({ fait, garder, tuile, sansAccent, adresse }) => {
  const A = window.ACCESSOIRES, P = window.PALIERS, F = window.FLIPS, K = CollectionsCalc, { moyens, meilleur, options, recettes, quetes } = Moyens, fini = Number.isFinite;
  const CAT = { FARMING: 'Farming', MINING: 'Mining', COMBAT: 'Combat', FORAGING: 'Foraging', FISHING: 'Fishing', RIFT: 'Rift' };

  // --- Collections du jeu ---
  const cols = Object.entries(P.col).flatMap(([cat, l]) => l.map(([id, n, p]) => ({ id, cat, n, p }))), parCol = new Map(cols.map(c => [c.id, c])), quantites = memoire.lire('collections-objets', {});
  const { francais } = Moyens;
  const etat = c => K.paliers(c.p, quantites[c.id]);
  const icone = c => dessin(c.id.replace(':', '-'));
  function objets(q) {
    const cat = $('o-cat').value, tri = $('o-tri').value, l = cols.map(c => ({ c, e: etat(c) })), xp = l.reduce((s, x) => s + x.e.xp, 0);
    $('c-intro').innerHTML = L('<p>Écris combien tu as récolté, comme dans le menu Collections du jeu. Ce que toute ta coopérative a récolté s\'additionne ; acheter n\'avance pas une collection. Tu peux aussi chercher une recette pour savoir quelle collection la débloque.</p>',
      '<p>Enter how much you have gathered, as shown in the in-game Collections menu. Everything your co-op has gathered adds up; buying does not advance a collection. You can also search for a recipe to see which collection unlocks it.</p>');
    $('c-tuiles').innerHTML = tuile(L('Paliers atteints', 'Tiers reached'), `${nf.format(l.reduce((s, x) => s + x.e.atteint, 0))} ${L('sur', 'of')} ${nf.format(cols.reduce((s, c) => s + c.p.length, 0))}`) + tuile('SkyBlock XP', `${nf.format(xp)} ${L('sur', 'of')} ${nf.format(l.reduce((s, x) => s + x.e.xpMax, 0))}`, L('+4 par palier', '+4 per tier')) + tuile(L('Collections finies', 'Collections finished'), `${l.filter(x => !x.e.suivant).length} ${L('sur', 'of')} ${cols.length}`);
    const vus = l.filter(({ c, e }) => (!cat || c.cat === cat) && (!$('c-cache').checked || e.suivant)).map(x => {
      const k = q && !sansAccent(x.c.n).includes(q) ? x.c.p.findIndex(p => p[1].some(u => sansAccent(u).includes(q))) : -1;
      return { ...x, k, ok: !q || k >= 0 || sansAccent(x.c.n).includes(q) };
    }).filter(x => x.ok);
    const part = x => x.e.suivant ? x.e.manque / x.e.suivant[0] : 2;
    if (tri === 'proche') vus.sort((a, b) => part(a) - part(b) || a.e.manque - b.e.manque);
    if (tri === 'nom') vus.sort((a, b) => a.c.n.localeCompare(b.c.n));
    return vus.map(({ c, e, k }) => () => {
      const s = e.suivant, vise = k >= 0 && c.p[k], u = vise ? vise[1].find(x => sansAccent(x).includes(q)) : s?.[1].map(francais).join(', ');
      return `<li class="recolte${s ? '' : ' ok'}"><a href="${adresse(c.id)}">${icone(c)}<span><b>${esc(c.n)}</b><small>${CAT[c.cat]} · ${L('palier', 'tier')} ${e.atteint} ${L('sur', 'of')} ${c.p.length}</small></span></a>
        <label class="o-n"><span class="invisible">${esc(c.n)}${L(' : quantité récoltée', ': amount gathered')}</span><input data-o="${esc(c.id)}" inputmode="decimal" autocomplete="off" placeholder="${L('Récolté', 'Gathered')}" value="${quantites[c.id] ? nf.format(quantites[c.id]) : ''}"></label>
        <p>${vise ? `<b>${esc(francais(u))}</b> ${L('au palier', 'at tier')} ${k + 1} (${nf.format(vise[0])})` : s ? L(`Encore <b>${nf.format(e.manque)}</b> pour le palier ${e.atteint + 1}`, `<b>${nf.format(e.manque)}</b> more for tier ${e.atteint + 1}`) + (u ? `${L(' :', ':')} ${esc(u)}` : '') : L('Collection finie', 'Collection finished')}</p></li>`;
    });
  }
  function ficheObjet(id) {
    const c = parCol.get(id), e = etat(c);
    return { nom: L(`Collection ${c.n}`, `${c.n} collection`), icone: icone(c), html: `<div class="tuiles"><div class="neutre"><span>${L('Palier atteint', 'Tier reached')}</span><b>${e.atteint} ${L('sur', 'of')} ${c.p.length}</b></div><div class="neutre"><span>${L('Encore, pour tout finir', 'Left to finish everything')}</span><b>${nf.format(e.max)}</b></div></div>
      <ol class="o-paliers">${c.p.map(([n, u, x], k) => `<li class="${k < e.atteint ? 'ok' : k === e.atteint ? 'visee' : ''}"><b>${nf.format(n)}</b><span>${u.map(y => { const o = objetDe(y); return o ? `${L('Recette :', 'Recipe:')} <a href="${lieu(o)}">${esc(y.replace(/ Recipes?$/, ''))}</a>` : esc(francais(y)); }).join('<br>') || L('Rien de plus', 'Nothing else')}<small>+${x} SkyBlock XP${k < e.atteint ? L(', atteint', ', reached') : ''}</small></span></li>`).join('')}</ol>
      <p class="actions"><a class="bouton" href="ressources.html#${encodeURIComponent(id)}">${L('Meilleure façon de la farmer', 'Best way to farm it')}</a><a class="bouton" href="minions.html#gains">${L('Voir les minions', 'See the minions')}</a></p>` };
  }
  let parNom = null;
  const objetDe = u => { const m = u.match(/^(.+) Recipe$/); if (!m) return null; parNom ||= new Map(Object.keys(F.recettes).map(i => [joli(i), i])); return parNom.get(m[1]) || null; };

  // --- Accessoires ---
  const fam = A.familles.map(l => l.map(id => ({ id, mp: A.mp[id] }))), rangDe = new Map(fam.flatMap((f, i) => f.map((x, k) => [x.id, [i, k]])));
  const possede = i => { for (let k = fam[i].length; k--;) if (fait.has('a:' + fam[i][k].id)) return k; return -1; };
  const nomFamille = i => { const m = fam[i].map(x => joli(x.id).split(' ')); if (m.length === 1) return joli(fam[i][0].id); let k = 0; while (m.every(x => x[k] && x[k] === m[0][k])) k++; return k && !/^(of|the)$/i.test(m[0][k - 1]) ? m[0].slice(0, k).join(' ').replace(/ -$/, '') : joli(fam[i].at(-1).id); };
  const noms = fam.map((_, i) => nomFamille(i));
  let passer = Moyens.passeur(fam);
  const cout = (i, de, k) => passer(i, de, k)?.c ?? null;
  const BOSS = { zombie: 'Zombie', spider: 'Spider', wolf: 'Wolf', enderman: 'Enderman', blaze: 'Blaze', vampire: 'Vampire' };
  const condition = id => (A.cond[id] || []).map(c => c.type === 'SLAYER' ? L(`slayer ${BOSS[c.slayer_boss_type] || c.slayer_boss_type} ${c.level}`, `${BOSS[c.slayer_boss_type] || c.slayer_boss_type} Slayer ${c.level}`) : c.type === 'HEART_OF_THE_MOUNTAIN' ? `Heart of the Mountain ${c.tier}` : '').filter(Boolean).join(', ');
  const anglais = t => A.en[t] || t.replace(/^Fabrication, recette de la collection (.+)\.$/, 'Crafting, recipe from the $1 collection.');
  const dire = id => A.obtenir[id] ? L(A.obtenir[id], anglais(A.obtenir[id])) : /^ABICASE_/.test(id) ? L('Variante de l\'Abicase, vendue au Bits Shop.', 'Abicase variant, sold at the Bits Shop.') : '';
  // Versions données par une quête, par famille : [[rang, [quêtes]]…]. Sert au filtre « Donnés par une quête ».
  const parQuete = fam.map(f => f.flatMap((x, k) => { const l = quetes(x.id); return l.length ? [[k, l]] : []; }));
  const etats = () => Object.fromEntries(fam.map((_, i) => [i, possede(i)]));
  const puissance = e => fam.reduce((s, f, i) => s + (e[i] < 0 ? 0 : f[e[i]].mp || 0), 0);
  const choix = (f, i, de) => f.length === 1 ? `<label class="coche"><input type="checkbox" data-c="a:${esc(f[0].id)}"${de === 0 ? ' checked' : ''}>${L("Je l'ai", 'I have it')}</label>` : `<label class="a-v"><span>${L('Ta version', 'Your version')}</span><select data-a="${i}" aria-label="${esc(noms[i])}${L(' : ta version', ': your version')}"><option value="-1">${L('Aucune', 'None')}</option>${f.map((y, k) => `<option value="${k}"${k === de ? ' selected' : ''}>${esc(joli(y.id))}</option>`).join('')}</select></label>`;
  // Ligne du filtre « Donnés par une quête » : la prochaine version qu'une quête donne, et toutes les quêtes de la famille.
  function ligneQuete(f, i, de) {
    const l = parQuete[i], [k] = l.find(([n]) => n > de) || l.at(-1), ok = de >= l.at(-1)[0], par = new Map();
    for (const [n, qs] of l) for (const x of qs) par.set(x.n, [...(par.get(x.n) || []), n]);
    const versions = n => n.length < 2 && par.size < 2 ? '' : n.length > 3 ? L(` (${n.length} versions)`, ` (${n.length} versions)`) : ` (${n.map(y => joli(f[y].id)).join(', ')})`;
    const gain = Math.max(0, (f[k].mp || 0) - (de < 0 ? 0 : f[de].mp || 0));
    return `<li class="acc${ok ? ' ok' : ''}"><a href="${adresse(f[k].id)}">${dessin(f[k].id)}<span><b class="r-${rang(f[k].id)}">${esc(joli(f[k].id))}</b><small>${[...par].map(([n, v]) => esc(n + versions(v))).join('<br>')}</small></span></a>
        <span class="col-prix"><b>${ok ? L('Fait', 'Done') : L('Récompense', 'Reward')}</b><small>${ok ? `${f[de].mp || 0} points` : f[k].mp ? `+${gain} points` : L('Points inconnus', 'Unknown points')}</small></span>
        ${choix(f, i, de)}</li>`;
  }
  function accessoires(q) {
    const e = etats(), ap = puissance(e), max = fam.reduce((s, f) => s + (f.at(-1).mp || 0), 0), n = Object.values(e).filter(k => k >= 0).length, rec = meilleur('RECOMBOBULATOR_3000')?.c, tri = $('a-tri').value, pas = K.etapes(fam, e, cout);
    $('c-intro').innerHTML = `<p>${L("L'Accessory Power (l'ancien Magical Power) renforce le pouvoir choisi chez Maxwell, et chaque point donne 1 SkyBlock XP. Choisis la version que tu as pour chaque accessoire : le site montre l'achat suivant qui revient le moins cher par point.", 'Accessory Power (formerly Magical Power) strengthens the power you chose at Maxwell, and each point gives 1 SkyBlock XP. Choose the version you have for each accessory: the site shows the next purchase that costs the least per point.')} <a href="wiki.html#regle/accessoires">${L('Comparer les 33 pouvoirs', 'Compare the 33 powers')}</a>.</p>
      <details><summary>${L("Ce qui n'est pas compté", 'What is not counted')}</summary><p>${L('Les recombobulations', 'Recombobulations')}${fini(rec) ? L(` : un Recombobulator 3000 (${coins(rec)} coins) ajoute 2 points sur un accessoire Common, 3 sur Uncommon, 4 sur Rare ou Epic et 6 sur Legendary, soit ${coins(rec / 6)} à ${coins(rec / 2)} coins par point`, `: a Recombobulator 3000 (${coins(rec)} coins) adds 2 points on a Common accessory, 3 on Uncommon, 4 on Rare or Epic and 6 on Legendary, so ${coins(rec / 6)} to ${coins(rec / 2)} coins per point`) : L(' : +2 à +6 points selon la rareté', ': +2 to +6 points depending on rarity')}. ${L("Les contacts Abiphone de l'Abicase (1 point pour 2 contacts). Les accessoires dont la rareté monte avec ta progression, comme Pandora's Box, comptent ici à leur rareté de départ.", "Abicase Abiphone contacts (1 point per 2 contacts). Accessories whose rarity rises with your progress, like Pandora's Box, count here at their starting rarity.")}</p>
      <p>${L("Une seule version par famille est comptée. Le site regroupe les versions d'après la liste d'améliorations de NotEnoughUpdates.", 'Only one version per family is counted. The site groups versions based on the NotEnoughUpdates upgrade list.')}</p></details>
      <details><summary>${L("Agrandir l'Accessory Bag", 'Expanding the Accessory Bag')}</summary><p>${L('Collection Redstone Dust : +6 emplacements par palier, du II au IX. Jacobus, au Hub : +2 à chaque achat, de 100 k à 10 M coins. Elizabeth vend aussi des emplacements contre des Gems ou des Bits.', 'Redstone Dust collection: +6 slots per tier, from II to IX. Jacobus, in the Hub: +2 with each purchase, from 100k to 10M coins. Elizabeth also sells slots for Gems or Bits.')} <span class="releve">${L("D'après le", 'Source:')} <a href="https://hypixelskyblock.minecraft.wiki/w/Accessory_Bag">wiki</a>, ${L('décembre 2026', 'December 2026')}.</span></p></details>`;
    $('c-tuiles').innerHTML = tuile('Accessory Power', `${nf.format(ap)} ${L('sur', 'of')} ${nf.format(max)}`, L('Sans recombobulation', 'Without recombobulation')) + tuile(L('Force de ton pouvoir', 'Strength of your power'), `x ${nf1.format(K.force(ap))}`, L('Multiplie les stats du pouvoir', "Multiplies the power's stats")) + tuile(L('Emplacements utilisés', 'Slots used'), nf.format(n), L('Un par famille', 'One per family'));
    const filtre = $('a-quete').checked, finie = x => x.de >= (filtre ? parQuete[x.i].at(-1)[0] : x.f.length - 1);
    const l = fam.map((f, i) => ({ f, i, de: e[i], m: pas[i] })).filter(x => (!filtre || parQuete[x.i].length) && (!q || sansAccent([noms[x.i], ...x.f.map(y => joli(y.id)), ...parQuete[x.i].flatMap(([, l]) => l.map(y => y.n))].join(' ')).includes(q)) && (!$('c-cache').checked || !finie(x)));
    const v = x => x.de === x.f.length - 1 ? Infinity : !x.m ? 1e300 : tri === 'prix' ? x.m.c : x.m.c / x.m.g;
    l.sort((a, b) => tri === 'nom' ? noms[a.i].localeCompare(noms[b.i]) : tri === 'points' ? (b.m?.g || 0) - (a.m?.g || 0) || v(a) - v(b) : v(a) < v(b) ? -1 : v(a) > v(b) ? 1 : noms[a.i].localeCompare(noms[b.i]));
    return l.map(({ f, i, de, m }) => () => {
      if (filtre) return ligneQuete(f, i, de);
      const vise = m ? f[m.k].id : f[Math.min(de + 1, f.length - 1)].id, fini1 = de === f.length - 1, montre = fini1 ? f[de].id : vise, c = condition(montre);
      return `<li class="acc${fini1 ? ' ok' : ''}"><a href="${adresse(montre)}">${dessin(montre)}<span><b class="r-${rang(montre)}">${esc(joli(montre))}</b><small>${fini1 ? L('Meilleure version', 'Best version') : m ? [passer(i, m.de, m.k).n, c].filter(Boolean).map(esc).join(' · ') : esc([dire(vise), c].filter(Boolean).join(' · ') || L('Moyen inconnu', 'Unknown method'))}</small></span></a>
        <span class="col-prix"><b>${fini1 ? L('Fait', 'Done') : m ? plein(m.c) : L('Sans prix', 'No price')}</b><small>${fini1 ? `${f[de].mp || 0} points` : m ? `+${m.g} points, ${coins(m.c / m.g)} ${L('par point', 'per point')}` : f[de + 1].mp ? `+${Math.max(0, f[de + 1].mp - (de < 0 ? 0 : f[de].mp || 0))} points` : L('Points inconnus', 'Unknown points')}</small></span>
        ${choix(f, i, de)}</li>`;
    });
  }
  const choisir = (i, k) => { for (const x of fam[i]) fait.delete('a:' + x.id); if (k >= 0) fait.add('a:' + fam[i][k].id); garder(); };
  function ficheAccessoire(id, moyensHtml) {
    const [i, k] = rangDe.get(id), f = fam[i], c = condition(id);
    return { nom: joli(id), html: `<div class="tuiles"><div class="neutre"><span>Accessory Power</span><b>${f[k].mp ?? L('Non indiqué', 'Not given')}</b></div><div class="neutre"><span>${L('Au moins cher', 'Cheapest')}</span><b>${fini(meilleur(id)?.c) ? plein(meilleur(id).c) : L('Prix inconnu', 'Unknown price')}</b></div></div>
      ${quetes(id).map(x => `<p><b>${x.q ? `<a href="quetes.html#${x.q}">${esc(x.n)}</a>` : esc(x.n)}</b></p>`).join('')}${dire(id) ? `<p>${esc(dire(id))}</p>` : ''}${c ? `<p>${L('Demande :', 'Requires:')} <b>${esc(c)}</b></p>` : ''}${f.length > 1 ? `<h3>${L('Ses versions', 'Its versions')}</h3><ul class="panier">${f.map(x => `<li><a href="${adresse(x.id)}"${x.id === id ? ' aria-current="true"' : ''}>${dessin(x.id)}<span><b class="r-${rang(x.id)}">${esc(joli(x.id))}</b><small>${x.mp ? `${x.mp} points` : L('Points inconnus', 'Unknown points')}</small></span></a><b>${fini(meilleur(x.id)?.c) ? `${coins(meilleur(x.id).c)} coins` : L('Sans prix', 'No price')}</b></li>`).join('')}</ul>` : ''}<h3>${L("Comment l'obtenir", 'How to get it')}</h3>${moyensHtml}` };
  }

  // --- Panier selon le budget (musée et accessoires) ---
  function panier(onglet, dons) {
    const s = $('c-budget').value.trim(), b = s ? lireMontant(s) : null;
    $('c-budget').setAttribute('aria-invalid', !!s && b === null);
    if (!s) return '';
    if (b === null) return `<p class="erreur">${L('Montant non compris. Exemples : 500k, 20M, 1,5Md.', "Can't read the budget. Examples: 500k, 20M, 1.5B.")}</p>`;
    const r = onglet === 'accessoires' ? K.plan(fam, etats(), b, cout) : K.panier(dons(), b), unite = onglet === 'accessoires' ? L("points d'Accessory Power", 'Accessory Power points') : 'SkyBlock XP';
    if (!r.pris.length) return L('<p>Rien ne rentre dans ce budget parmi ce qui a un prix connu.</p>', '<p>Nothing with a known price fits this budget.</p>');
    const ligne = x => `<li><a href="${adresse(x.id)}">${dessin(x.icone || x.id)}<span><b class="r-${rang(x.icone || x.id)}">${esc(x.nom || joli(x.id))}</b><small>+${x.g} ${onglet === 'accessoires' ? 'points' : 'SkyBlock XP'}${x.de >= 0 ? `, ${L('à partir de', 'from')} ${esc(joli(fam[x.f][x.de].id))}` : ''}${L(', à ', ', at ')}${coins(x.c / x.g)} ${L('le point', 'per point')}</small></span></a><b>${plein(x.c)}</b></li>`;
    return `<h3>${L('Avec ce budget', 'With this budget')}</h3><p><b>+${nf.format(r.gain)} ${unite}</b> ${L(`pour ${plein(r.cout)}, en ${r.pris.length} achat${r.pris.length > 1 ? 's' : ''}. Le site prend d'abord ce qui coûte le moins par point, sans vérifier que tu remplis les conditions.`, `for ${plein(r.cout)}, in ${r.pris.length} purchase${r.pris.length > 1 ? 's' : ''}. The site takes what costs the least per point first, without checking that you meet the requirements.`)}</p>
      <ul class="panier">${r.pris.slice(0, 8).map(ligne).join('')}</ul>${r.pris.length > 8 ? `<details><summary>${L(`Voir les ${r.pris.length - 8} autres achats`, `See the ${r.pris.length - 8} other purchases`)}</summary><ul class="panier">${r.pris.slice(8).map(ligne).join('')}</ul></details>` : ''}`;
  }
  $('o-cat').innerHTML = `<option value="">${L('Toutes', 'All')}</option>` + Object.entries(CAT).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  return {
    objets, accessoires, ficheObjet, ficheAccessoire, panier, choisir, vider: () => { passer = Moyens.passeur(fam); },
    noterObjet(id, s) { const n = s.trim() ? lireMontant(s) : 0; if (n === null) return false; if (n) quantites[id] = Math.floor(n); else delete quantites[id]; memoire.ecrire('collections-objets', quantites); return true; },
    connait: (o, id) => o === 'objets' ? parCol.has(id) : o === 'accessoires' && rangDe.has(id),
    paliersFaits: () => cols.reduce((s, c) => s + etat(c).atteint, 0), paliersTotal: cols.reduce((s, c) => s + c.p.length, 0),
    famillesFaites: () => fam.filter((_, i) => possede(i) >= 0).length, familles: fam.length,
  };
};
