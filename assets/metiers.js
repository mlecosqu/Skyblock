// Page « Métiers » : stuff calculé et montée de niveau. Pièces, niveaux : data/metiers.js (API). Conseils : data/metiers-textes.js.
// Réglages : carnet.metiers. Pièces déjà possédées : carnet.metiers-pieces.
{
  const D = window.METIERS, T = window.METIERS_TEXTES, C = MetiersCalc, { meilleur, vider } = Moyens, fini = Number.isFinite;
  const NOMS = { farming: 'Farming', mining: 'Mining', fishing: 'Fishing', foraging: 'Foraging', autres: L('Autres', 'Other') }, AUTRES = Object.keys(T.autres);
  const PLACES = EN ? { outil: 'Tool', casque: 'Helmet', plastron: 'Chestplate', jambieres: 'Leggings', bottes: 'Boots', collier: 'Necklace', cape: 'Cloak', ceinture: 'Belt', gants: 'Gloves', familier: 'Pet' }
    : { outil: 'Outil', casque: 'Casque', plastron: 'Plastron', jambieres: 'Jambières', bottes: 'Bottes', collier: 'Collier', cape: 'Cape', ceinture: 'Ceinture', gants: 'Gants', familier: 'Familier' };
  const CARTES = [[L('Outil', 'Tool'), ['outil']], [L('Armure', 'Armor'), ['casque', 'plastron', 'jambieres', 'bottes']], [L('Équipement', 'Equipment'), ['collier', 'cape', 'ceinture', 'gants']], [L('Familier', 'Pet'), ['familier']]];
  const possede = new Set(memoire.lire('metiers-pieces', [])), reg = memoire.lire('metiers', {});
  let metier = 'farming', mode = 'stuff', autre = 'ENCHANTING', calcule = null;

  // Champs : [clé, libellé, valeur de départ, maximum ou 'coins', texte d'aide]. Les derniers sont rangés sous « Précisions ».
  const CHAMPS = {
    farming: [['garden', L('Niveau du Garden', 'Garden level'), '', 15, L('Non précisé', 'Not specified')]], mining: [['hotm', 'Heart of the Mountain', '2', 10]], fishing: [], foraging: [],
  };
  const PLUS = {
    farming: [['fort', L('Farming Fortune en plus', 'Extra Farming Fortune'), '', 5000, '0']],
    mining: [['vit', L('Mining Speed en plus', 'Extra Mining Speed'), '', 100000, '0'], ['fort', L('Mining Fortune en plus', 'Extra Mining Fortune'), '', 5000, '0']],
    fishing: [['vit', L('Fishing Speed en plus', 'Extra Fishing Speed'), '', 1000, '0'], ['scc', L('Sea Creature Chance en plus', 'Extra Sea Creature Chance'), '', 200, '0'], ['nmining', L('Niveau de Mining', 'Mining level'), '', 60, L('Pour Ammonite', 'For Ammonite')], ['hotm', 'Heart of the Mountain', '', 10, L('Pour Ammonite', 'For Ammonite')]],
    foraging: [['sweep', L('Sweep en plus', 'Extra Sweep'), '', 3000, '0'], ['fort', L('Foraging Fortune en plus', 'Extra Foraging Fortune'), '', 5000, '0']],
  };
  const LIEU = { mining: L('Ce que tu mines', 'What you mine'), fishing: L('Où tu pêches', 'Where you fish'), foraging: L('Ce que tu coupes', 'What you cut') }, DEPART = { mining: 'mithril', fishing: 'eau', foraging: 'fig' };
  const cle = () => metier === 'autres' ? autre : metier, skill = () => metier === 'autres' ? autre : T[metier].skill, N = () => D.niveaux[skill()];
  const val = (k, d) => reg[cle()]?.[k] ?? d;

  function formulaire() {
    const champ = ([k, l, d, m, aide]) => `<label>${l}<input data-k="${k}" inputmode="${m === 'coins' ? 'decimal' : 'numeric'}" autocomplete="off" value="${esc(val(k, d))}"${aide ? ` placeholder="${aide}"` : ''} aria-describedby="err"></label>`;
    const niv = ['niveau', L(`Niveau de ${N().n}`, `${N().n} level`), '15', N().x.length];
    $('m-form').innerHTML = mode === 'niveau' || metier === 'autres'
      ? [niv, ['but', L('Niveau visé', 'Target level'), String(Math.min(N().x.length, 25)), N().x.length], ['deja', L('XP déjà faite dans ce niveau', 'XP already earned in this level'), '', 'coins', '0'], ['sagesse', `${N().n} Wisdom`, '', 1000, '0']].map(champ).join('')
      : champ(niv) + champ(['budget', 'Budget', '', 'coins', L('Sans limite', 'No limit')]) + (T[metier].cibles ? `<label>${LIEU[metier]}<select data-k="cible">${T[metier].cibles.map(c => `<option value="${c[0]}"${c[0] === val('cible', DEPART[metier]) ? ' selected' : ''}>${c[1]}</option>`).join('')}</select></label>` : '') + CHAMPS[metier].map(champ).join('')
        + `<details class="large"${PLUS[metier].some(c => val(c[0], '')) ? ' open' : ''}><summary>${L('Bonus que tu as déjà', 'Bonuses you already have')}</summary><p class="d-note">${L('Perks, accessoires, enchantements et reforges. Ces champs changent beaucoup le résultat : le calcul ne les devine pas.', 'Perks, accessories, enchantments and reforges. These fields change the result a lot: the calculation does not guess them.')}</p><div class="champs">${PLUS[metier].map(champ).join('')}</div></details>`;
  }
  // Lit le formulaire : nombres, null si vide, message si une valeur est impossible.
  function lire() {
    const j = { err: '' }, defs = Object.fromEntries([...(CHAMPS[metier] || []), ...(PLUS[metier] || [])].map(c => [c[0], c]));
    for (const e of $('m-form').querySelectorAll('[data-k]')) {
      const k = e.dataset.k, s = e.value.trim(); let bon = true;
      if (k === 'cible') { j.cible = T[metier].cibles.find(c => c[0] === s); continue; }
      if (k === 'budget' || k === 'deja') { j[k] = s ? lireMontant(s) : null; if (s && j[k] === null) { j.err ||= L('Montant non compris. Exemples : 500k, 20M, 1,5Md.', "Can't read the amount. Examples: 500k, 20M, 1.5B."); bon = false; } }
      else { const max = k === 'niveau' || k === 'but' ? N().x.length : defs[k]?.[3] ?? 1000, n = Number(s.replace(',', '.')); j[k] = s ? n : null; if (s && !(n >= 0 && n <= max && (Number.isInteger(n) || /vit|fort|scc|sweep|sagesse/.test(k)))) { bon = false; j.err ||= L(`« ${e.closest('label').firstChild.textContent} » doit être un nombre entre 0 et ${nf.format(max)}.`, `"${e.closest('label').firstChild.textContent}" must be a number between 0 and ${nf.format(max)}.`); } }
      e.setAttribute('aria-invalid', !bon);
    }
    j.niveau ??= 0;
    return j;
  }

  const SKILLS = Object.fromEntries(Object.entries(D.niveaux).map(([k, v]) => [k, v.n]));
  // Conditions d'une pièce : [texte, vrai, faux ou null si la page ne sait pas].
  const conditions = (id, j) => (D.pieces[id]?.c || []).map(([t, a, b]) => t === 'skill' ? [`${SKILLS[a] || a} ${b}`, a === skill() ? j.niveau >= b : a === 'MINING' && j.nmining != null ? j.nmining >= b : null]
    : t === 'hotm' ? [`Heart of the Mountain ${a}`, j.hotm == null ? null : j.hotm >= a] : t === 'garden' ? [`Garden ${a}`, j.garden == null ? null : j.garden >= a] : t === 'collection' ? [`collection ${joli(a)} ${b}`, null] : t === 'lapin' ? [L('le lapin ', "Hoppity's rabbit ") + String(a)[0].toUpperCase() + String(a).slice(1).toLowerCase() + L(' de Hoppity', ''), null] : [L('une condition à lire en jeu', 'a requirement to read in game'), null]);
  // Effets d'un familier au niveau maximum, en plus de ses stats : seulement ceux qui marchent dans la situation choisie.
  function familier(f, o, j) {
    const c = j.cible;
    if (metier === 'farming') return f === 'ELEPHANT' ? { ff: o[2] || 0 } : {};
    if (metier === 'mining') return f === 'SILVERFISH' ? { ms: o[2] || 0 } : f === 'MITHRIL_GOLEM' && /^mithril/.test(c[0]) ? { ms: o[0] } : f === 'GOBLIN' && c[5] === 'of' ? { ms: o[0] } : f === 'SCATHA' && c[5] === 'gf' ? { gf: o[1] || 0 } : {};
    if (metier === 'fishing') return f === 'FLYING_FISH' ? { fs: o[0] } : f === 'DOLPHIN' ? { sc: o[1] || 0 } : f === 'AMMONITE' ? { sc: o[0] * (j.hotm || 0), fs: o[2] * (j.niveau + (j.nmining || 0)) } : {};
    return f === 'MONKEY' ? { fo: o[0], sw: c[0] === 'parc' ? o[2] || 0 : 0 } : f === 'FROG' ? { fo: o[0] } : {};
  }
  const ajouter = (t, s) => { for (const k in s) t[k] = (t[k] || 0) + s[k]; return t; };
  function options(j) {
    const m = T[metier], c = j.cible, l = Object.fromEntries(Object.keys(PLACES).map(p => [p, []])), sans = [], refus = [];
    const utiles = { farming: ['ff'], mining: ['ms', 'mf', c?.[5]], fishing: ['fs', 'sc'], foraging: ['fo', 'sw'] }[metier];
    const mettre = (place, id, s) => {
      const p = D.pieces[id], cond = conditions(id, j);
      if (!utiles.some(k => s[k] > 0)) return;
      if (!possede.has(id) && cond.some(x => x[1] === false)) { refus.push({ id, place, s, c: 0, pb: 'refus', manque: cond.filter(x => x[1] === false).map(x => x[0]).join(', ') }); return; }
      const mm = possede.has(id) ? { c: 0 } : meilleur(id), o = { id, place, s, c: mm?.c ?? null, m: mm, a: possede.has(id), r: p?.r || rang(id), verif: possede.has(id) ? [] : cond.filter(x => x[1] === null).map(x => x[0]) };
      if (o.c === null) sans.push(o); else l[place].push(o);
    };
    for (const [id, p] of Object.entries(D.pieces)) {
      if (p.e === 'outil' && (metier === 'farming' || (metier === 'mining' && (!p.s.bp || id === 'PICKONIMBUS')) || (metier === 'foraging' && !p.s.sw) || (metier === 'fishing' && !m[c[3] ? 'lave' : 'eau'].includes(id)))) continue;
      const s = { ...p.s };
      if (metier === 'farming' && (id === 'FARMER_BOOTS' || id === 'RANCHERS_BOOTS')) s.ff = j.niveau;
      if (metier === 'foraging' && id === 'TREECAPITATOR_AXE' && c[0] === 'parc') s.fo = (s.fo || 0) + 100;
      mettre(p.e, id, s);
    }
    for (const f of m.familiers) for (let r = 0; r < 6; r++) { const id = `${f};${r}`, x = D.familiers[id]; if (x) mettre('familier', id, ajouter({ ...x.s }, familier(f, x.o, j))); }
    // Sets complets, achetés d'un bloc : leur bonus ne se voit pas pièce par pièce.
    const ens = m.ensembles.map(e => Object.fromEntries(Object.entries(e.p).map(([p, id]) => [p, l[p].find(o => o.id === id)]))).filter(e => Object.values(e).every(Boolean));
    return { l, ens, sans, refus };
  }
  // Stats totales, bonus de set compris.
  function total(choix, j) {
    const t = {}, m = T[metier];
    for (const o of Object.values(choix)) if (o) ajouter(t, o.s);
    for (const e of m.ensembles) if (Object.entries(e.p).every(([p, id]) => choix[p]?.id === id)) { t.set = e; for (const k in e.b) if (k === 'msNiveau') t.ms = (t.ms || 0) + e.b[k] * j.niveau; else t[k] = (t[k] || 0) + e.b[k]; }
    if (metier === 'farming') t.ff = (t.ff || 0) + 4 * j.niveau + (j.fort || 0);
    if (metier === 'mining') { t.ms = (t.ms || 0) + (j.vit || 0); t.fort = (t.mf || 0) + 4 * j.niveau + (j.fort || 0) + (j.cible[5] ? t[j.cible[5]] || 0 : 0); }
    if (metier === 'fishing') { t.fs = (t.fs || 0) + j.niveau + (j.vit || 0); t.sc = (t.sc || 0) + 20 + (j.scc || 0); }
    if (metier === 'foraging') { t.fo = (t.fo || 0) + 4 * j.niveau + (j.fort || 0); t.sw = (t.sw || 0) + (j.sweep || 0); }
    return t;
  }
  function note(choix, j) {
    const t = total(choix, j), c = j.cible;
    if (metier === 'farming') return C.mult(t.ff);
    if (!choix.outil) return 0;
    if (metier === 'mining') return (choix.outil.s.bp || 0) < c[2] ? 0 : 1200 / C.ticksBloc(c[3], t.ms, c[4]) * C.mult(t.fort);
    if (metier === 'fishing') return 3600 / C.attente(t.fs, c[2]) * Math.min(1, t.sc / 100);
    return (c[3] ? C.buches(c[3], t.sw) : Math.min(36, Math.max(1, t.sw))) * C.mult(t.fo);
  }

  const phrase = s => esc(s).replace(/(\d) (?=\d{3}|M\b|XP|%|par )/g, '$1\u00a0');
  const n = i => D.pieces[i]?.n || joli(i), RARETE = { Common: 'commun', Uncommon: 'peu commun', Rare: 'rare', Epic: 'épique', Legendary: 'légendaire', Mythic: 'mythique' };
  const titre = o => n(o.id).replace(/\((\w+)\)$/, (x, r) => EN ? r : RARETE[r] || x);
  const UNITES = { ff: 'Farming Fortune', ms: 'Mining Speed', mf: 'Mining Fortune', gf: 'Gemstone Fortune', of: 'Ore Fortune', bf: 'Block Fortune', bp: 'Breaking Power', fs: 'Fishing Speed', sc: 'Sea Creature Chance', fo: 'Foraging Fortune', sw: 'Sweep' };
  const VOIR = { farming: ['ff'], mining: ['bp', 'ms', 'mf', 'gf', 'of', 'bf'], fishing: ['fs', 'sc'], foraging: ['sw', 'fo'] };
  const stats = o => VOIR[metier].filter(k => o.s[k]).map(k => k === 'bp' ? `Breaking Power ${o.s.bp}` : `+${nf1.format(o.s[k])}${k === 'sc' ? L(' %', '%') : ''} ${UNITES[k]}`).join(', ');
  const sources = s => s.split(' ').map(k => `<a href="${T.sources[k][1]}">${esc(T.sources[k][0])}</a>`).join(', ');
  const ligne = o => `<li><label class="coche"><input type="checkbox" data-p="${esc(o.id)}"${o.a ? ' checked' : ''} aria-label="${L("J'ai déjà", 'I already have')} ${esc(titre(o))}"></label><a href="${lieu(o.id)}">${dessin(o.id)}<span><b class="r-${rang(o.id) === 'COMMON' ? o.r : rang(o.id)}">${esc(titre(o))}</b></span></a><span class="col-prix"><b>${o.a ? L('Déjà à toi', 'Already yours') : o.c === null ? L('À gagner en jeu', 'Earned in game') : plein(o.c)}</b></span><small class="d-note">${esc([stats(o), !o.a && o.m?.n, o.verif.length ? `${L('à vérifier :', 'to check:')} ${o.verif.join(', ')}` : ''].filter(Boolean).join('. '))}</small></li>`;
  // Shards conseillées : choix dans data/metiers-textes.js, valeurs dans data/attributs.js, prix du bazar (achat immédiat, carnet parcouru).
  function shards() {
    const g = C.shards(T.shards[cle()], { attributs: window.ATTRIBUTS, eclats: window.FLIPS.eclats, pas: MaxerCalc.ECLATS, ecarts: T.shardsEcarts, prix: (id, q) => Calc.acheter(Prix.p || {}, id, q, 'direct') });
    const titre = `<h2>${L('Shards conseillées', 'Recommended shards')}</h2>`, inconnu = L('Inconnu', 'Unknown'), t = [L('Niveau 1', 'Level 1'), L('Niveau 10', 'Level 10'), L('Prix d’une shard', 'Price of one shard'), L('Prix jusqu’au niveau 10', 'Price up to level 10')];
    if (!g.length) return `<section id="shards">${titre}<p>${L('Aucune shard connue pour ce métier.', 'No known shard for this skill.')}</p></section>`;
    const rang1 = s => `<tr><td><a href="wiki.html#objet/${encodeURIComponent(s.objet)}">${dessin(s.objet)}<b class="r-${rang(s.objet)}">${esc(s.nom)}</b></a></td><td data-l="${L('Effet', 'Effect')}">${esc(s.t)}${s.note ? `<small>${esc(s.note)}</small>` : ''}</td>${s.b === null ? `<td data-l="${t[0]}">${L('Voir l’effet', 'See effect')}</td><td data-l="${t[1]}">${L('Voir l’effet', 'See effect')}</td>` : `<td data-l="${t[0]}">${esc(s.a)}</td><td data-l="${t[1]}"><b>${esc(s.b)}</b></td>`}<td data-l="${t[2]}">${s.un === null ? inconnu : plein(s.un)}</td><td data-l="${t[3]}">${s.tout === null ? inconnu : (s.profond ? '' : L('Au moins ', 'At least ')) + plein(s.tout)}<small>${s.q} shards</small></td></tr>`;
    const table = x => `<table class="stack sh"><thead><tr><th>Shard</th><th>${L('Effet', 'Effect')}</th>${t.map(y => `<th>${y}</th>`).join('')}</tr></thead>${x.toujours.length ? `<tbody>${x.toujours.map(rang1).join('')}</tbody>` : ''}${x.cas.length ? `<tbody>${x.replie ? '' : `<tr class="sh-cas"><th colspan="6">${L('Seulement dans certains cas', 'Only in some cases')}</th></tr>`}${x.cas.map(rang1).join('')}</tbody>` : ''}</table>`;
    const date = Prix.t ? new Date(Prix.t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null;
    return `<section id="shards">${titre}<p>${L('Une shard donne un bonus permanent, du niveau 1 au niveau 10. Les plus fortes sont en haut de chaque liste.', 'A shard gives a permanent bonus, from level 1 to level 10. The strongest are at the top of each list.')}${date ? ` ${L(`Prix du bazar relevés le ${date}, en achat immédiat.`, `Bazaar instant-buy prices, read on ${date}.`)}` : ''}</p>
      ${g.map(x => x.replie ? `<details class="mod" data-pq="shards-utiles"><summary>${esc(x.titre)}</summary>${table(x)}</details>` : `<h3>${esc(x.titre)}</h3>${table(x)}`).join('')}
      <details class="mod" data-pq="shards-sources"><summary>${L('D’où viennent ces chiffres', 'Where these numbers come from')}</summary><ul class="origines"><li>${L('Effets et valeurs : <a href="https://hypixelskyblock.minecraft.wiki/w/Attributes">wiki, page Attributes</a>, lue le 30 décembre 2026. Il ne donne pas les valeurs des niveaux 2 à 9.', 'Effects and values: <a href="https://hypixelskyblock.minecraft.wiki/w/Attributes">wiki, Attributes page</a>, read on December 30, 2026. It does not give the values of levels 2 to 9.')}</li><li>${L('L’ordre des listes et le choix des shards sont les nôtres. Le prix n’entre pas dans l’ordre, et un effet limité à certains cas n’est ajouté à aucun total.', 'The order of the lists and the choice of shards are ours. Price does not affect the order, and an effect limited to some cases is not added to any total.')}</li><li>${L('La liste ne tient pas compte des shards que tu as déjà. Le prix jusqu’au niveau 10 part de zéro.', 'The list does not account for shards you already have. The price up to level 10 starts from zero.')}</li><li>${L('Selon le wiki, la plupart des shards demandent un niveau de Hunting : 5 pour une Uncommon, 10 pour une Rare, 15 pour une Epic, 20 pour une Legendary. Les plus anciennes n’en demandent pas.', 'According to the wiki, most shards require a Hunting level: 5 for Uncommon, 10 for Rare, 15 for Epic, 20 for Legendary. The oldest ones have no requirement.')}</li></ul></details>
      <p><a href="wiki.html#regle/attributs">${L('Voir tous les attributs des shards', 'See every shard attribute')}</a></p></section>`;
  }
  const reglages = m => `<h2>${L('Pour aller plus loin', 'Going further')}</h2><dl class="d-reglages">${m.reglages.map(([a, b, s]) => `<div><dt>${esc(a)}</dt><dd>${phrase(b)}<small>${L("D'après : ", 'Sources: ')}${sources(s)}</small></dd></div>`).join('')}</dl><h2>${L('Erreurs fréquentes', 'Common mistakes')}</h2><ul class="origines">${m.erreurs.map(e => `<li>${phrase(e)}</li>`).join('')}</ul><p class="d-note">${L("D'après : ", 'Sources: ')}${sources(m.erreursS)}</p>`;

  function tuiles(t, r, j) {
    const c = j.cible, x = metier === 'farming' ? [['Farming Fortune', nf.format(t.ff)], [L('Récoltes', 'Harvests'), '× ' + nf2.format(r.note)]]
      : metier === 'mining' ? [['Mining Speed', nf.format(t.ms)], ['Mining Fortune', nf.format(t.fort)], [L('Temps par bloc', 'Time per block'), nf2.format(C.ticksBloc(c[3], t.ms, c[4]) / 20) + ' s']]
      : metier === 'fishing' ? [['Fishing Speed', `${nf.format(t.fs)} ${L('sur', 'of')} ${c[2]}`], ['Sea Creature Chance', nf1.format(t.sc) + L(' %', '%')], [L('Créatures par heure, au mieux', 'Creatures per hour, at best'), nf.format(r.note)]]
      : [['Sweep', nf.format(t.sw)], ['Foraging Fortune', nf.format(t.fo)], [L('Bûches par coup', 'Logs per hit'), nf1.format(r.note)], ...(c[2] ? [[L('Temps par coup', 'Time per hit'), nf2.format(C.casse(c[2], t.sw)) + ' s']] : [])];
    return [[L('À acheter', 'To buy'), plein(r.cout)], ...x].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  }
  function stuff(j) {
    const m = T[metier], { l, ens, sans, refus } = options(j), noter = x => note(x, j), r = C.choisir(l, ens, j.budget, noter);
    calcule = { cout: r.cout, note: r.note };
    if (!r.note) return `<p>${metier === 'mining' ? L(`Aucun outil à ton niveau et dans ce budget n'a la Breaking Power ${j.cible[2]} demandée. Choisis un autre bloc, monte le Heart of the Mountain ou augmente le budget.`, `No tool at your level and within this budget has the required Breaking Power ${j.cible[2]}. Pick another block, level up the Heart of the Mountain or raise the budget.`) : L('Aucun outil à ton niveau ne rentre dans ce budget avec un prix connu.', 'No tool at your level fits this budget with a known price.')}</p>${shards()}${reglages(m)}`;
    const t = total(r.choix, j), pct = g => `+${L(' ', '')}${nf1.format(g / r.note * 100)}${L(' %', '%')}`, bloque = j.cible && metier !== 'mining' && j.niveau < j.cible[4] ? `<ul class="d-avis"><li>${L('Ce lieu demande', 'This location requires')} ${m.nom} ${j.cible[4]}.</li></ul>` : '';
    const suite = C.suivants(l, ens, r, noter).slice(0, 5), reste = j.budget === null ? Infinity : j.budget - r.cout, ecartees = [...refus, ...sans.map(o => ({ ...o, c: 0, pb: 'prix' }))];
    // Raisons de chaque choix : le résultat avec et sans la pièce, puis face aux autres.
    const effet = (a, b) => { const x = noter(a), y = noter(b); return x > 0 && y > 0 ? `${y >= x ? '+' : '−'}${nf1.format(Math.abs(y / x - 1) * 100)}${L(' % de résultat', '% output')}` : L('indispensable', 'required'); };
    const pq = p => Pourquoi.raisons(`${metier}-${p}`, Pourquoi.comparer({ place: p, choix: r.choix, options: l[p], ecartees: ecartees.filter(o => o.place === p), noter: x => { const n = noter(x); return n > 0 ? Math.log(n) : -1e3; }, reste }),
      { choix: r.choix, place: p, nom: titre, effet, manque: o => o.manque, reste, arme: p === 'outil' && metier !== 'farming', plus: t.set && t.set.p[p] ? [L('Elle fait partie d’un set complet, dont le bonus est compté.', 'It is part of a full set, and the set bonus is counted.')] : [] });
    // Pièces sans prix connu qui amélioreraient le résultat, une par emplacement.
    const gagner = new Map(); for (const o of sans) { const g = noter({ ...r.choix, [o.place]: o }) - r.note; if (g > 1e-9 && !(gagner.get(o.place)?.g >= g)) gagner.set(o.place, { o, g }); }
    const carte = ([nom, ps]) => {
      if (ps[0] === 'outil' && m.sansOutil) return `<article class="d-ligne"><header><h3>${nom}</h3></header><p class="d-titre">${m.sansOutil[0]}</p><p>${phrase(m.sansOutil[1])}</p><p class="d-note">${L('Prix en Brass, donc non compté dans le total.', 'Priced in Brass, so not counted in the total.')} ${L("D'après : ", 'Sources: ')}${sources(m.sansOutil[2])}</p></article>`;
      const o = ps.map(p => r.choix[p]).filter(Boolean), rien = ps.filter(p => !r.choix[p]).map(p => PLACES[p].toLowerCase());
      return `<article class="d-ligne"><header><h3>${nom}</h3><b>${o.length ? plein(o.reduce((s, x) => s + x.c, 0)) : ''}</b></header>${o.length ? `<ul class="col-liste">${o.map(x => ligne(x) + `<li class="pq-li">${pq(x.place)}</li>`).join('')}</ul>` : ''}${ps[0] === 'casque' && t.set ? `<p class="d-note">${L('Bonus du set complet compté :', 'Full set bonus counted:')} +${nf.format(t.set.b.ff ?? t.set.b.msNiveau * j.niveau)} ${t.set.b.ff ? 'Farming Fortune' : 'Mining Speed'}.</p>` : ''}${rien.length ? `<p class="d-note">${o.length ? `${L("Rien d'utile à acheter pour :", 'Nothing useful to buy for:')} ${rien.join(', ')}.` : L("Rien d'utile à acheter à ce niveau et dans ce budget.", 'Nothing useful to buy at this level and within this budget.')}</p>${o.length ? '' : ps.map(p => pq(p) && (ps.length > 1 ? `<p class="pq-nom">${PLACES[p]}</p>` : '') + pq(p)).join('')}` : ''}${ps[0] === 'familier' && o.length ? `<p class="d-note">${L('Stats comptées au niveau 100. Le prix est celui du familier le moins cher, souvent à bas niveau.', 'Stats counted at level 100. The price is for the cheapest pet, often at a low level.')}</p>` : ''}</article>`;
    };
    const nomCoup = x => { const o = Object.values(x); return o.length > 1 ? L('Set complet ', 'Full set: ') + n(o[0].id).replace(/ (Helmet|Hat|Cap)$/, '') : titre(o[0]); };
    return `<p><button type="button" class="lien" data-shards>${L('Voir les shards conseillées', 'See the recommended shards')}</button></p>${bloque}<div class="avec-vu"><div><p>${phrase(m.but)}</p><div class="tuiles">${tuiles(t, r, j)}</div></div>${Perso.cadre(Perso.porte(Object.values(r.choix).map(x => x?.id)), L('Ton armure, dessinée par le site', 'Your armor, drawn by this site'))}</div>
      <div class="d-lignes">${CARTES.map(carte).join('')}</div>
      ${suite.length ? `<h2>${L('À viser ensuite', 'What to aim for next')}</h2><p>${L('Un achat à la fois, du plus rentable au moins rentable pour tes coins.', 'One purchase at a time, from best to worst value for your coins.')}</p><ul class="d-autres" id="suite">${suite.map(({ x, g, d }) => `<li><div><b>${esc(nomCoup(x))}</b><small>${pct(g)} ${L('de résultat', 'output')}, ${L('soit', 'or')} ${coins(d / (g / r.note * 100))} ${L('coins pour 1 %', 'coins per 1%')}</small></div><b>+${L(' ', '')}${plein(d)}</b></li>`).join('')}</ul>` : ''}
      ${gagner.size ? `<h2>${L('À gagner en jeu', 'Earned in game')}</h2><p>${L('Aucun prix connu pour ces pièces, donc hors du calcul. Coche-les si tu les as.', 'No known price for these pieces, so they are left out of the calculation. Check them if you have them.')}</p><ul class="col-liste m-gagner">${[...gagner.values()].sort((a, b) => b.g - a.g).slice(0, 6).map(({ o }) => ligne(o)).join('')}</ul>` : ''}
      ${shards()}
      ${reglages(m)}
      <h2>${L('À savoir', 'Good to know')}</h2><ul class="origines"><li>${L(`<b>Ce qui est calculé :</b> les stats nues des pièces, relevées dans l'API d'Hypixel le ${D.date.split('-').reverse().join('/')}, ton niveau et les bonus que tu saisis. Reforges, enchantements, gemmes et perks ne sont pas devinés : leur liste complète est dans <a href="#${metier}/maxer">Tout maxer</a>.`, `<b>What is calculated:</b> the base stats of the pieces, read from the Hypixel API on ${new Date(D.date + 'T12:00').toLocaleDateString('en-US', { dateStyle: 'long' })}, your level and the bonuses you enter. Reforges, enchantments, gemstones and perks are not guessed: the full list is in <a href="#${metier}/maxer">Max everything</a>.`)}</li>
      <li>${L("<b>Pièces choisies :</b> le site prend à chaque fois l'achat qui rapporte le plus par coin. C'est notre méthode, pas une règle du jeu.", "<b>Chosen pieces:</b> each time, the site takes the purchase that gives the most per coin. It is our method, not a game rule.")}</li>
      ${metier === 'mining' ? L('<li><b>Vitesse :</b> le résultat change beaucoup si tu saisis ta vraie Mining Speed, surtout avec Efficiency. Les bonus propres à une zone ou à une gemme ne sont pas comptés. La Pickonimbus 2000 n’est pas proposée : elle casse après 2 000 utilisations.</li>', '<li><b>Speed:</b> the result changes a lot if you enter your real Mining Speed, especially with Efficiency. Bonuses tied to one area or one gemstone are not counted. The Pickonimbus 2000 is not suggested: it breaks after 2,000 uses.</li>') : ''}${metier === 'fishing' ? L('<li><b>Créatures par heure :</b> attente moyenne sans Lure, plus 2,5 secondes avant de remonter. Le temps pour tuer les créatures n’est pas compté : tu en feras moins. Les cannes de combat ne sont pas proposées.</li>', '<li><b>Creatures per hour:</b> average wait without Lure, plus 2.5 seconds before reeling in. The time to kill the creatures is not counted: you will get fewer. Combat rods are not suggested.</li>') : ''}${metier === 'foraging' ? L('<li><b>Bûches par coup :</b> le wiki donne trois points par arbre. Entre deux, le site trace une ligne droite. Le bonus du Frog compte seulement pendant les 20 secondes après un saut.</li>', '<li><b>Logs per hit:</b> the wiki gives three points per tree. Between two points, the site draws a straight line. The Frog bonus only counts for 20 seconds after a jump.</li>') : ''}${metier === 'farming' ? L('<li><b>Set complet :</b> le bonus d’armure est l’écart entre deux tableaux du wiki. Il est compté avec les quatre pièces seulement.</li>', '<li><b>Full set:</b> the armor bonus is the difference between two tables on the wiki. It is only counted with all four pieces.</li>') : ''}
      <li>${L("<b>Conseils à vérifier :</b> ils viennent de guides lus le 25 décembre 2026. Aucun joueur ne les a relus pour ce site.", "<b>Tips to check:</b> they come from guides read on December 25, 2026. No player has reviewed them for this site.")}</li></ul>`;
  }

  const FR = [[/^Access to (.+)$/, 'Accès à $1'], [/^(.+) Reforge$/, 'Reforge $1'], [/^(.+) Sea Creatures?$/, 'Créature de pêche $1'], [/^(.+) Enchantment$/, 'Enchantement $1'], [/^(.+) Furniture Recipe$/, 'Meuble $1'], [/^(.+) Recipe$/, 'Recette $1'], [/^(.+) Training Session at Fann$/, 'Entraînement $1 chez Fann']];
  const enFr = s => { if (EN) return s; for (const [a, b] of FR) if (a.test(s)) return s.replace(a, b); return s; };
  function niveau(j) {
    const m = metier === 'autres' ? null : T[metier], x = N(), but = Math.max(j.but ?? x.x.length, 1), xp = C.manque(x.x, j.niveau, but, j.deja || 0), seul = T.autres[autre];
    if (j.niveau >= but) return `<p>${j.niveau >= x.x.length ? L(`Tu es au niveau maximum de ${x.n}.`, `You are at the maximum ${x.n} level.`) : L('Choisis un niveau visé plus haut que ton niveau actuel.', 'Pick a target level above your current one.')}</p>${m ? '' : shards()}`;
    const meth = m ? m.methodes : T.autresMethodes[autre] || [], ouvre = Object.entries(x.o).filter(([k]) => +k > j.niveau).slice(0, 6), src = [...new Set(meth.map(a => a[3]))].join(' ');
    return `<div class="tuiles"><div><span>${L("XP qu'il te manque", 'XP you need')}</span><b>${plein(xp).replace(/ coins?$/, '')}</b></div><div><span>${L('Niveau maximum', 'Maximum level')}</span><b>${x.x.length}</b></div></div>
      <h2>${L('Comment monter', 'How to level up')}</h2>${m ? `<ol class="m-phases">${m.phases.map(([a, b, t, s]) => `<li${j.niveau >= a && j.niveau <= b ? ' aria-current="step"' : ''}><b>${m.nom} ${a} ${L('à', 'to')} ${b}${j.niveau >= a && j.niveau <= b ? L(' : tu es ici', ': you are here') : ''}</b><p>${phrase(t)}</p><small>${L("D'après : ", 'Sources: ')}${sources(s)}</small></li>`).join('')}</ol>` : `<ul class="origines">${seul.slice(0, -1).map(t => `<li>${phrase(t)}</li>`).join('')}</ul><p class="d-note">${L("D'après : ", 'Sources: ')}${sources(seul.at(-1))}</p>`}
      ${meth.length ? `<h2>${L('Combien il en faut', 'How many you need')}</h2><p>${L('Pour passer de', 'To go from')} ${j.niveau} ${L('à', 'to')} ${but}${j.sagesse ? L(` avec ${nf1.format(j.sagesse)} de Wisdom`, ` with ${nf1.format(j.sagesse)} Wisdom`) : ''}${L(', avec une seule activité.', ', with a single activity.')}</p><table class="stack"><thead><tr><th>${L('Activité', 'Activity')}</th><th>${L('XP par action', 'XP per action')}</th><th>${L('À faire', 'To do')}</th></tr></thead><tbody>${meth.map(([a, u, q]) => `<tr><td>${esc(a)}</td><td>${nf1.format(u * (1 + (j.sagesse || 0) / 100))}</td><td>${nf.format(C.actions(xp, u, j.sagesse || 0))} ${q}</td></tr>`).join('')}</tbody></table><p class="d-note">${L("D'après : ", 'Sources: ')}${sources(src)}</p>` : ''}
      ${m ? `<h2>${L("Gagner plus d'XP", 'Earn more XP')}</h2><p>${phrase(m.sagesse)} ${L("1 de Wisdom donne 1 % d'XP en plus.", '1 Wisdom gives 1% more XP.')}</p>` : ''}
      ${ouvre.length ? `<h2>${L('Prochains déblocages', 'Next unlocks')}</h2><dl class="d-reglages">${ouvre.map(([k, l]) => `<div><dt>${x.n} ${k}</dt><dd>${esc(l.map(enFr).join(', '))}</dd></div>`).join('')}</dl><p class="d-note">${L("D'après l'API d'Hypixel. Les bonus de stats et de coins de chaque niveau ne sont pas listés.", 'From the Hypixel API. The stat and coin bonuses of each level are not listed.')}</p>` : ''}
      ${m ? '' : shards()}
      <p class="d-note">${L("Les conseils viennent du wiki et n'ont pas été vérifiés en jeu.", 'The tips come from the wiki and have not been checked in game.')}</p>`;
  }

  const rendu = () => Pourquoi.garder($('res'), dessiner);
  function dessiner() {
    const j = lire(); $('err').textContent = j.err; if (j.err) { $('res').innerHTML = ''; return; }
    const ouvert = document.activeElement?.dataset?.p;
    // Double Hook Chance n'a pas de guide : moins de 12 sources (scripts/guides.js).
    const guides = () => `<p class="f-liens">${window.MAXER[metier].stats.filter(x => x[0] !== 'dh').map(([, n]) => `<a href="guides/max-${n.toLowerCase().replace(/ /g, '-')}.html">${L(`Guide : comment maxer ${n}`, `Guide: how to max ${n}`)}</a>`).join('<br>')}</p>`;
    $('res').innerHTML = (mode === 'maxer' && metier !== 'autres' ? Maxer.html(metier) + guides() : mode === 'niveau' || metier === 'autres' ? niveau(j) : stuff(j)) + (metier === 'mining' || metier === 'foraging' ? `<p><a href="arbres.html#${metier === 'mining' ? 'hotm' : 'hotf'}">${L(`Trouver le meilleur arbre Heart of the ${metier === 'mining' ? 'Mountain' : 'Forest'}`, `Find the best Heart of the ${metier === 'mining' ? 'Mountain' : 'Forest'} tree`)}</a></p>` : '');
    if (ouvert) $('res').querySelector(`[data-p="${CSS.escape(ouvert)}"]`)?.focus({ preventScroll: true });
  }
  const IC = { farming: 'GOLD_HOE', mining: 'DIAMOND_PICKAXE', fishing: 'FISHING_ROD', foraging: 'IRON_AXE', autres: 'ENCHANTED_BOOK', COMBAT: 'IRON_SWORD', ENCHANTING: 'ENCHANTED_BOOK', ALCHEMY: 'POTION', CARPENTRY: 'WORKBENCH', TAMING: 'WOLF;4', HUNTING: 'LEASH', RUNECRAFTING: 'MAGMA_CREAM', SOCIAL: 'CAKE' };
  function page() {
    const [a, b] = location.hash.slice(1).split('/');
    metier = NOMS[a] ? a : 'farming'; if (metier === 'autres') { if (T.autres[b?.toUpperCase()]) autre = b.toUpperCase(); } else mode = b === 'niveau' || b === 'maxer' ? b : 'stuff';
    $('metiers').innerHTML = Object.entries(NOMS).map(([k, v]) => `<button type="button" data-metier="${k}" aria-pressed="${k === metier}"><i>${dessin(IC[k])}</i><span>${v}</span></button>`).join('');
    $('modes').hidden = metier === 'autres'; for (const e of $('modes').children) e.setAttribute('aria-pressed', e.dataset.mode === mode);
    $('autres').hidden = metier !== 'autres'; $('autres').innerHTML = AUTRES.map(k => `<button type="button" data-autre="${k}" aria-pressed="${k === autre}"><i>${dessin(IC[k] || 'BOOK')}</i><span>${D.niveaux[k].n}</span></button>`).join('');
    $('releve').hidden = metier === 'autres' || mode === 'niveau';
    $('m-form').hidden = mode === 'maxer' && metier !== 'autres'; formulaire(); rendu();
  }
  const aller = h => { history.replaceState(null, '', '#' + h); page(); };
  $('metiers').addEventListener('click', e => { const k = e.target.closest('[data-metier]')?.dataset.metier; if (k) { aller(k + (k !== 'autres' && mode !== 'stuff' ? '/' + mode : '')); $('metiers').querySelector(`[data-metier="${k}"]`).focus(); } });
  $('modes').addEventListener('click', e => { const k = e.target.dataset.mode; if (k) aller(metier + (k === 'stuff' ? '' : '/' + k)); });
  $('autres').addEventListener('click', e => { const k = e.target.closest('[data-autre]')?.dataset.autre; if (k) { aller('autres/' + k.toLowerCase()); $('autres').querySelector(`[data-autre="${k}"]`).focus(); } });
  $('m-form').addEventListener('submit', e => e.preventDefault());
  $('m-form').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; (reg[cle()] ||= {})[k] = e.target.value; memoire.ecrire('metiers', reg); rendu(); });
  $('res').addEventListener('change', e => { const p = e.target.dataset.p; if (!p) return; possede[e.target.checked ? 'add' : 'delete'](p); memoire.ecrire('metiers-pieces', [...possede]); rendu(); });
  $('res').addEventListener('click', e => { if (e.target.closest('[data-shards]')) { const h = $('shards').querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView(); } });
  Maxer.brancher($('res'), rendu);
  addEventListener('hashchange', page);
  page();
  Prix.suivre(() => { vider(); if (document.activeElement?.matches('.mx-niv input')) return; if (mode !== 'niveau' || metier === 'autres') rendu(); });
}
