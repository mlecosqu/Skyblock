// Page « Métiers » : stuff calculé et montée de niveau. Pièces, niveaux : data/metiers.js (API). Conseils : data/metiers-textes.js.
// Réglages : carnet.metiers. Pièces déjà possédées : carnet.metiers-pieces.
{
  const D = window.METIERS, T = window.METIERS_TEXTES, C = MetiersCalc, { meilleur, vider } = Moyens, fini = Number.isFinite;
  const NOMS = { farming: 'Farming', mining: 'Mining', fishing: 'Fishing', foraging: 'Foraging', autres: 'Autres' }, AUTRES = Object.keys(T.autres);
  const PLACES = { outil: 'Outil', casque: 'Casque', plastron: 'Plastron', jambieres: 'Jambières', bottes: 'Bottes', collier: 'Collier', cape: 'Cape', ceinture: 'Ceinture', gants: 'Gants', familier: 'Familier' };
  const CARTES = [['Outil', ['outil']], ['Armure', ['casque', 'plastron', 'jambieres', 'bottes']], ['Équipement', ['collier', 'cape', 'ceinture', 'gants']], ['Familier', ['familier']]];
  const possede = new Set(memoire.lire('metiers-pieces', [])), reg = memoire.lire('metiers', {});
  let metier = 'farming', mode = 'stuff', autre = 'ENCHANTING', calcule = null;

  // Champs : [clé, libellé, valeur de départ, maximum ou 'coins', texte d'aide]. Les derniers sont rangés sous « Précisions ».
  const CHAMPS = {
    farming: [['garden', 'Niveau du Garden', '', 15, 'Non précisé']], mining: [['hotm', 'Heart of the Mountain', '2', 10]], fishing: [], foraging: [],
  };
  const PLUS = {
    farming: [['fort', 'Farming Fortune en plus', '', 5000, '0']],
    mining: [['vit', 'Mining Speed en plus', '', 100000, '0'], ['fort', 'Mining Fortune en plus', '', 5000, '0']],
    fishing: [['vit', 'Fishing Speed en plus', '', 1000, '0'], ['scc', 'Sea Creature Chance en plus', '', 200, '0'], ['nmining', 'Niveau de Mining', '', 60, 'Pour Ammonite'], ['hotm', 'Heart of the Mountain', '', 10, 'Pour Ammonite']],
    foraging: [['sweep', 'Sweep en plus', '', 3000, '0'], ['fort', 'Foraging Fortune en plus', '', 5000, '0']],
  };
  const LIEU = { mining: 'Ce que tu mines', fishing: 'Où tu pêches', foraging: 'Ce que tu coupes' }, DEPART = { mining: 'mithril', fishing: 'eau', foraging: 'fig' };
  const cle = () => metier === 'autres' ? autre : metier, skill = () => metier === 'autres' ? autre : T[metier].skill, N = () => D.niveaux[skill()];
  const val = (k, d) => reg[cle()]?.[k] ?? d;

  function formulaire() {
    const champ = ([k, l, d, m, aide]) => `<label>${l}<input data-k="${k}" inputmode="${m === 'coins' ? 'decimal' : 'numeric'}" autocomplete="off" value="${esc(val(k, d))}"${aide ? ` placeholder="${aide}"` : ''} aria-describedby="err"></label>`;
    const niv = ['niveau', `Niveau de ${N().n}`, '15', N().x.length];
    $('m-form').innerHTML = mode === 'niveau' || metier === 'autres'
      ? [niv, ['but', 'Niveau visé', String(Math.min(N().x.length, 25)), N().x.length], ['deja', 'XP déjà faite dans ce niveau', '', 'coins', '0'], ['sagesse', `${N().n} Wisdom`, '', 1000, '0']].map(champ).join('')
      : champ(niv) + champ(['budget', 'Budget', '', 'coins', 'Sans limite']) + (T[metier].cibles ? `<label>${LIEU[metier]}<select data-k="cible">${T[metier].cibles.map(c => `<option value="${c[0]}"${c[0] === val('cible', DEPART[metier]) ? ' selected' : ''}>${c[1]}</option>`).join('')}</select></label>` : '') + CHAMPS[metier].map(champ).join('')
        + `<details class="large"${PLUS[metier].some(c => val(c[0], '')) ? ' open' : ''}><summary>Bonus que tu as déjà</summary><p class="d-note">Perks, accessoires, enchantements et reforges. Ces champs changent beaucoup le résultat : le calcul ne les devine pas.</p><div class="champs">${PLUS[metier].map(champ).join('')}</div></details>`;
  }
  // Lit le formulaire : nombres, null si vide, message si une valeur est impossible.
  function lire() {
    const j = { err: '' }, defs = Object.fromEntries([...(CHAMPS[metier] || []), ...(PLUS[metier] || [])].map(c => [c[0], c]));
    for (const e of $('m-form').querySelectorAll('[data-k]')) {
      const k = e.dataset.k, s = e.value.trim(); let bon = true;
      if (k === 'cible') { j.cible = T[metier].cibles.find(c => c[0] === s); continue; }
      if (k === 'budget' || k === 'deja') { j[k] = s ? lireMontant(s) : null; if (s && j[k] === null) { j.err ||= 'Montant non compris. Exemples : 500k, 20M, 1,5Md.'; bon = false; } }
      else { const max = k === 'niveau' || k === 'but' ? N().x.length : defs[k]?.[3] ?? 1000, n = Number(s.replace(',', '.')); j[k] = s ? n : null; if (s && !(n >= 0 && n <= max && (Number.isInteger(n) || /vit|fort|scc|sweep|sagesse/.test(k)))) { bon = false; j.err ||= `« ${e.closest('label').firstChild.textContent} » doit être un nombre entre 0 et ${nf.format(max)}.`; } }
      e.setAttribute('aria-invalid', !bon);
    }
    j.niveau ??= 0;
    return j;
  }

  const SKILLS = Object.fromEntries(Object.entries(D.niveaux).map(([k, v]) => [k, v.n]));
  // Conditions d'une pièce : [texte, vrai, faux ou null si la page ne sait pas].
  const conditions = (id, j) => (D.pieces[id]?.c || []).map(([t, a, b]) => t === 'skill' ? [`${SKILLS[a] || a} ${b}`, a === skill() ? j.niveau >= b : a === 'MINING' && j.nmining != null ? j.nmining >= b : null]
    : t === 'hotm' ? [`Heart of the Mountain ${a}`, j.hotm == null ? null : j.hotm >= a] : t === 'garden' ? [`Garden ${a}`, j.garden == null ? null : j.garden >= a] : t === 'collection' ? [`collection ${joli(a)} ${b}`, null] : t === 'lapin' ? [`le lapin ${String(a)[0].toUpperCase()}${String(a).slice(1).toLowerCase()} de Hoppity`, null] : ['une condition à lire en jeu', null]);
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
    const m = T[metier], c = j.cible, l = Object.fromEntries(Object.keys(PLACES).map(p => [p, []])), sans = [];
    const utiles = { farming: ['ff'], mining: ['ms', 'mf', c?.[5]], fishing: ['fs', 'sc'], foraging: ['fo', 'sw'] }[metier];
    const mettre = (place, id, s) => {
      const p = D.pieces[id], cond = conditions(id, j);
      if (!utiles.some(k => s[k] > 0) || (!possede.has(id) && cond.some(x => x[1] === false))) return;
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
    return { l, ens, sans };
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
  const titre = o => n(o.id).replace(/\((\w+)\)$/, (x, r) => RARETE[r] || x);
  const UNITES = { ff: 'Farming Fortune', ms: 'Mining Speed', mf: 'Mining Fortune', gf: 'Gemstone Fortune', of: 'Ore Fortune', bf: 'Block Fortune', bp: 'Breaking Power', fs: 'Fishing Speed', sc: 'Sea Creature Chance', fo: 'Foraging Fortune', sw: 'Sweep' };
  const VOIR = { farming: ['ff'], mining: ['bp', 'ms', 'mf', 'gf', 'of', 'bf'], fishing: ['fs', 'sc'], foraging: ['sw', 'fo'] };
  const stats = o => VOIR[metier].filter(k => o.s[k]).map(k => k === 'bp' ? `Breaking Power ${o.s.bp}` : `+${nf1.format(o.s[k])}${k === 'sc' ? ' %' : ''} ${UNITES[k]}`).join(', ');
  const sources = s => s.split(' ').map(k => `<a href="${T.sources[k][1]}">${esc(T.sources[k][0])}</a>`).join(', ');
  const ligne = o => `<li><label class="coche"><input type="checkbox" data-p="${esc(o.id)}"${o.a ? ' checked' : ''} aria-label="J'ai déjà ${esc(titre(o))}"></label><a href="${lieu(o.id)}">${dessin(o.id)}<span><b class="r-${rang(o.id) === 'COMMON' ? o.r : rang(o.id)}">${esc(titre(o))}</b></span></a><span class="col-prix"><b>${o.a ? 'Déjà à toi' : o.c === null ? 'À gagner en jeu' : plein(o.c)}</b></span><small class="d-note">${esc([stats(o), !o.a && o.m?.n, o.verif.length ? `à vérifier : ${o.verif.join(', ')}` : ''].filter(Boolean).join('. '))}</small></li>`;
  const reglages = m => `<h2>Pour aller plus loin</h2><dl class="d-reglages">${m.reglages.map(([a, b, s]) => `<div><dt>${esc(a)}</dt><dd>${phrase(b)}<small>D'après : ${sources(s)}</small></dd></div>`).join('')}</dl><h2>Erreurs fréquentes</h2><ul class="origines">${m.erreurs.map(e => `<li>${phrase(e)}</li>`).join('')}</ul><p class="d-note">D'après : ${sources(m.erreursS)}</p>`;

  function tuiles(t, r, j) {
    const c = j.cible, x = metier === 'farming' ? [['Farming Fortune', nf.format(t.ff)], ['Récoltes', '× ' + nf2.format(r.note)]]
      : metier === 'mining' ? [['Mining Speed', nf.format(t.ms)], ['Mining Fortune', nf.format(t.fort)], ['Temps par bloc', nf2.format(C.ticksBloc(c[3], t.ms, c[4]) / 20) + ' s']]
      : metier === 'fishing' ? [['Fishing Speed', `${nf.format(t.fs)} sur ${c[2]}`], ['Sea Creature Chance', nf1.format(t.sc) + ' %'], ['Créatures par heure, au mieux', nf.format(r.note)]]
      : [['Sweep', nf.format(t.sw)], ['Foraging Fortune', nf.format(t.fo)], ['Bûches par coup', nf1.format(r.note)], ...(c[2] ? [['Temps par coup', nf2.format(C.casse(c[2], t.sw)) + ' s']] : [])];
    return [['À acheter', plein(r.cout)], ...x].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  }
  function stuff(j) {
    const m = T[metier], { l, ens, sans } = options(j), noter = x => note(x, j), r = C.choisir(l, ens, j.budget, noter);
    calcule = { cout: r.cout, note: r.note };
    if (!r.note) return `<p>${metier === 'mining' ? `Aucun outil à ton niveau et dans ce budget n'a la Breaking Power ${j.cible[2]} demandée. Choisis un autre bloc, monte le Heart of the Mountain ou augmente le budget.` : 'Aucun outil à ton niveau ne rentre dans ce budget avec un prix connu.'}</p>${reglages(m)}`;
    const t = total(r.choix, j), pct = g => `+ ${nf1.format(g / r.note * 100)} %`, bloque = j.cible && metier !== 'mining' && j.niveau < j.cible[4] ? `<ul class="d-avis"><li>Ce lieu demande ${m.nom} ${j.cible[4]}.</li></ul>` : '';
    const suite = C.suivants(l, ens, r, noter).slice(0, 5);
    // Pièces sans prix connu qui amélioreraient le résultat, une par emplacement.
    const gagner = new Map(); for (const o of sans) { const g = noter({ ...r.choix, [o.place]: o }) - r.note; if (g > 1e-9 && !(gagner.get(o.place)?.g >= g)) gagner.set(o.place, { o, g }); }
    const carte = ([nom, ps]) => {
      if (nom === 'Outil' && m.sansOutil) return `<article class="d-ligne"><header><h3>${nom}</h3></header><p class="d-titre">${m.sansOutil[0]}</p><p>${phrase(m.sansOutil[1])}</p><p class="d-note">Prix en Brass, donc non compté dans le total. D'après : ${sources(m.sansOutil[2])}</p></article>`;
      const o = ps.map(p => r.choix[p]).filter(Boolean), rien = ps.filter(p => !r.choix[p]).map(p => PLACES[p].toLowerCase());
      return `<article class="d-ligne"><header><h3>${nom}</h3><b>${o.length ? plein(o.reduce((s, x) => s + x.c, 0)) : ''}</b></header>${o.length ? `<ul class="col-liste">${o.map(ligne).join('')}</ul>` : ''}${nom === 'Armure' && t.set ? `<p class="d-note">Bonus du set complet compté : +${nf.format(t.set.b.ff ?? t.set.b.msNiveau * j.niveau)} ${t.set.b.ff ? 'Farming Fortune' : 'Mining Speed'}.</p>` : ''}${rien.length ? `<p class="d-note">${o.length ? `Rien d'utile à acheter pour : ${rien.join(', ')}.` : "Rien d'utile à acheter à ce niveau et dans ce budget."}</p>` : ''}${nom === 'Familier' && o.length ? '<p class="d-note">Stats comptées au niveau 100. Le prix est celui du familier le moins cher, souvent à bas niveau.</p>' : ''}</article>`;
    };
    const nomCoup = x => { const o = Object.values(x); return o.length > 1 ? `Set complet ${n(o[0].id).replace(/ (Helmet|Hat|Cap)$/, '')}` : titre(o[0]); };
    return `${bloque}<p>${phrase(m.but)}</p><div class="tuiles">${tuiles(t, r, j)}</div>
      <div class="d-lignes">${CARTES.map(carte).join('')}</div>
      ${suite.length ? `<h2>À viser ensuite</h2><p>Un achat à la fois, du plus rentable au moins rentable pour tes coins.</p><ul class="d-autres" id="suite">${suite.map(({ x, g, d }) => `<li><div><b>${esc(nomCoup(x))}</b><small>${pct(g)} de résultat</small></div><b>+ ${plein(d)}</b></li>`).join('')}</ul>` : ''}
      ${gagner.size ? `<h2>À gagner en jeu</h2><p>Aucun prix connu pour ces pièces, donc hors du calcul. Coche-les si tu les as.</p><ul class="col-liste m-gagner">${[...gagner.values()].sort((a, b) => b.g - a.g).slice(0, 6).map(({ o }) => ligne(o)).join('')}</ul>` : ''}
      ${reglages(m)}
      <h2>À savoir</h2><ul class="origines"><li><b>Ce qui est calculé :</b> les stats nues des pièces, relevées dans l'API d'Hypixel le ${D.date.split('-').reverse().join('/')}, ton niveau et les bonus que tu saisis. Reforges, enchantements, gemmes et perks ne sont pas devinés : leur liste complète est dans <a href="#${metier}/maxer">Tout maxer</a>.</li>
      <li><b>Pièces choisies :</b> le site prend à chaque fois l'achat qui rapporte le plus par coin. C'est notre méthode, pas une règle du jeu.</li>
      ${metier === 'mining' ? '<li><b>Vitesse :</b> le résultat change beaucoup si tu saisis ta vraie Mining Speed, surtout avec Efficiency. Les bonus propres à une zone ou à une gemme ne sont pas comptés. La Pickonimbus 2000 n’est pas proposée : elle casse après 2 000 utilisations.</li>' : ''}${metier === 'fishing' ? '<li><b>Créatures par heure :</b> attente moyenne sans Lure, plus 2,5 secondes avant de remonter. Le temps pour tuer les créatures n’est pas compté : tu en feras moins. Les cannes de combat ne sont pas proposées.</li>' : ''}${metier === 'foraging' ? '<li><b>Bûches par coup :</b> le wiki donne trois points par arbre. Entre deux, le site trace une ligne droite. Le bonus du Frog compte seulement pendant les 20 secondes après un saut.</li>' : ''}${metier === 'farming' ? '<li><b>Set complet :</b> le bonus d’armure est l’écart entre deux tableaux du wiki. Il est compté avec les quatre pièces seulement.</li>' : ''}
      <li><b>Conseils à vérifier :</b> ils viennent de guides lus le 25 décembre 2026. Aucun joueur ne les a relus pour ce site.</li></ul>`;
  }

  const FR = [[/^Access to (.+)$/, 'Accès à $1'], [/^(.+) Reforge$/, 'Reforge $1'], [/^(.+) Sea Creatures?$/, 'Créature de pêche $1'], [/^(.+) Enchantment$/, 'Enchantement $1'], [/^(.+) Furniture Recipe$/, 'Meuble $1'], [/^(.+) Recipe$/, 'Recette $1'], [/^(.+) Training Session at Fann$/, 'Entraînement $1 chez Fann']];
  const enFr = s => { for (const [a, b] of FR) if (a.test(s)) return s.replace(a, b); return s; };
  function niveau(j) {
    const m = metier === 'autres' ? null : T[metier], x = N(), but = Math.max(j.but ?? x.x.length, 1), xp = C.manque(x.x, j.niveau, but, j.deja || 0), seul = T.autres[autre];
    if (j.niveau >= but) return `<p>${j.niveau >= x.x.length ? `Tu es au niveau maximum de ${x.n}.` : 'Choisis un niveau visé plus haut que ton niveau actuel.'}</p>`;
    const meth = m ? m.methodes : T.autresMethodes[autre] || [], ouvre = Object.entries(x.o).filter(([k]) => +k > j.niveau).slice(0, 6), src = [...new Set(meth.map(a => a[3]))].join(' ');
    return `<div class="tuiles"><div><span>XP qu'il te manque</span><b>${plein(xp).replace(/ coins?$/, '')}</b></div><div><span>Niveau maximum</span><b>${x.x.length}</b></div></div>
      <h2>Comment monter</h2>${m ? `<ol class="m-phases">${m.phases.map(([a, b, t, s]) => `<li${j.niveau >= a && j.niveau <= b ? ' aria-current="step"' : ''}><b>${m.nom} ${a} à ${b}${j.niveau >= a && j.niveau <= b ? ' : tu es ici' : ''}</b><p>${phrase(t)}</p><small>D'après : ${sources(s)}</small></li>`).join('')}</ol>` : `<ul class="origines">${seul.slice(0, -1).map(t => `<li>${phrase(t)}</li>`).join('')}</ul><p class="d-note">D'après : ${sources(seul.at(-1))}</p>`}
      ${meth.length ? `<h2>Combien il en faut</h2><p>Pour passer de ${j.niveau} à ${but}${j.sagesse ? ` avec ${nf1.format(j.sagesse)} de Wisdom` : ''}, avec une seule activité.</p><table class="stack"><thead><tr><th>Activité</th><th>XP par action</th><th>À faire</th></tr></thead><tbody>${meth.map(([a, u, q]) => `<tr><td>${esc(a)}</td><td>${nf1.format(u * (1 + (j.sagesse || 0) / 100))}</td><td>${nf.format(C.actions(xp, u, j.sagesse || 0))} ${q}</td></tr>`).join('')}</tbody></table><p class="d-note">D'après : ${sources(src)}</p>` : ''}
      ${m ? `<h2>Gagner plus d'XP</h2><p>${phrase(m.sagesse)} 1 de Wisdom donne 1 % d'XP en plus.</p>` : ''}
      ${ouvre.length ? `<h2>Prochains déblocages</h2><dl class="d-reglages">${ouvre.map(([k, l]) => `<div><dt>${x.n} ${k}</dt><dd>${esc(l.map(enFr).join(', '))}</dd></div>`).join('')}</dl><p class="d-note">D'après l'API d'Hypixel. Les bonus de stats et de coins de chaque niveau ne sont pas listés.</p>` : ''}
      <p class="d-note">Les conseils viennent du wiki et n'ont pas été vérifiés en jeu.</p>`;
  }

  function rendu() {
    const j = lire(); $('err').textContent = j.err; if (j.err) { $('res').innerHTML = ''; return; }
    const ouvert = document.activeElement?.dataset?.p;
    $('res').innerHTML = mode === 'maxer' && metier !== 'autres' ? Maxer.html(metier) : mode === 'niveau' || metier === 'autres' ? niveau(j) : stuff(j);
    if (ouvert) $('res').querySelector(`[data-p="${CSS.escape(ouvert)}"]`)?.focus({ preventScroll: true });
  }
  function page() {
    const [a, b] = location.hash.slice(1).split('/');
    metier = NOMS[a] ? a : 'farming'; if (metier === 'autres') { if (T.autres[b?.toUpperCase()]) autre = b.toUpperCase(); } else mode = b === 'niveau' || b === 'maxer' ? b : 'stuff';
    $('metiers').innerHTML = Object.entries(NOMS).map(([k, v]) => `<button type="button" data-metier="${k}" aria-pressed="${k === metier}">${v}</button>`).join('');
    $('modes').hidden = metier === 'autres'; for (const e of $('modes').children) e.setAttribute('aria-pressed', e.dataset.mode === mode);
    $('autres').hidden = metier !== 'autres'; $('autres').innerHTML = AUTRES.map(k => `<button type="button" data-autre="${k}" aria-pressed="${k === autre}">${D.niveaux[k].n}</button>`).join('');
    $('releve').hidden = metier === 'autres' || mode === 'niveau';
    $('m-form').hidden = mode === 'maxer' && metier !== 'autres'; formulaire(); rendu();
  }
  const aller = h => { history.replaceState(null, '', '#' + h); page(); };
  $('metiers').addEventListener('click', e => { const k = e.target.dataset.metier; if (k) { aller(k + (k !== 'autres' && mode !== 'stuff' ? '/' + mode : '')); $('metiers').querySelector(`[data-metier="${k}"]`).focus(); } });
  $('modes').addEventListener('click', e => { const k = e.target.dataset.mode; if (k) aller(metier + (k === 'stuff' ? '' : '/' + k)); });
  $('autres').addEventListener('click', e => { const k = e.target.dataset.autre; if (k) { aller('autres/' + k.toLowerCase()); $('autres').querySelector(`[data-autre="${k}"]`).focus(); } });
  $('m-form').addEventListener('submit', e => e.preventDefault());
  $('m-form').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; (reg[cle()] ||= {})[k] = e.target.value; memoire.ecrire('metiers', reg); rendu(); });
  $('res').addEventListener('change', e => { const p = e.target.dataset.p; if (!p) return; possede[e.target.checked ? 'add' : 'delete'](p); memoire.ecrire('metiers-pieces', [...possede]); rendu(); });
  Maxer.brancher($('res'), rendu);
  addEventListener('hashchange', page);
  page();
  Prix.suivre(() => { vider(); if (document.activeElement?.matches('.mx-niv input')) return; if (mode !== 'niveau' && metier !== 'autres') rendu(); });
}
