// Page « Donjons » : stuff par classe, étage, niveaux et budget. Compos : data/compos.js (avis cités). Pièces : data/donjons.js (API).
// Réglages : carnet.donjons. Pièces cochées : carnet.donjons-pieces.
{
  const D = window.DONJONS.pieces, K = window.COMPOS, { meilleur, vider } = Moyens, fini = Number.isFinite;
  const RANG = Object.fromEntries(K.etages.map((e, i) => [e.id, i])), BOSS = { Bonzo: 'BONZO', Scarf: 'SCARF', 'The Professor': 'PROFESSOR', Thorn: 'THORN', Livid: 'LIVID', Sadan: 'SADAN', Necron: 'NECRON' };
  const PRIORITE = ['arme', 'armure', 'familier', 'soin', 'collier', 'cape', 'ceinture', 'gants'];
  const SLAYER = { zombie: 'Zombie', enderman: 'Enderman', spider: 'Spider', wolf: 'Wolf', blaze: 'Blaze', vampire: 'Vampire' }, SKILL = { COMBAT: 'Combat', FISHING: 'Fishing' };
  const possede = new Set(memoire.lire('donjons-pieces', []));
  let classe = memoire.lire('donjons-classe', 'berserk'), ouverts = new Set();
  if (!K.classes[classe]) classe = 'berserk';
  let mode = memoire.lire('donjons-mode', 'guides') === 'calcul' ? 'calcul' : 'guides', but = memoire.lire('donjons-but', 'equilibre');
  const T = window.STATS, PLACES = ['casque', 'plastron', 'jambieres', 'bottes', 'collier', 'cape', 'ceinture', 'gants'];
  const BUTS = { degats: [L('Dégâts', 'Damage'), .9], equilibre: [L('Équilibré', 'Balanced'), .5], survie: [L('Survie', 'Survival'), .1] };
  if (!BUTS[but]) but = 'equilibre';

  $('etage').innerHTML = K.etages.map(e => `<option value="${e.id}">${e.nom}${e.boss ? L(' : ', ': ') + e.boss : ''}</option>`).join('');
  $('etage').value = 'F1';
  const lireNiveau = (i, max) => { const s = $(i).value.trim(); return s === '' ? null : /^\d+$/.test(s) && +s <= max ? +s : NaN; };

  // État du joueur, ou un message d'erreur.
  function joueur() {
    const e = K.etages[RANG[$('etage').value]], b = $('budget').value.trim();
    const j = { e, n: RANG[e.id], fini: $('fini').checked, cata: lireNiveau('cata', 200), combat: lireNiveau('combat', 60), zombie: lireNiveau('zombie', 9), enderman: lireNiveau('enderman', 9), budget: b ? lireMontant(b) : null, etoiles: +$('etoiles').value, nclasse: lireNiveau('nclasse', 50), ap: lireNiveau('ap', 3000), mining: lireNiveau('mining', 60), nfam: lireNiveau('nfam', 200), banque: $('banque').value.trim() ? lireMontant($('banque').value.trim()) : 0 };
    j.err = b && j.budget === null ? L('Budget non compris. Exemples : 500k, 20M, 1,5Md.', "Can't read the budget. Examples: 500k, 20M, 1.5B.") : j.banque === null ? L('Coins en banque non compris. Exemples : 500k, 20M, 1,5Md.', "Can't read the coins in the bank. Examples: 500k, 20M, 1.5B.") : ['cata', 'combat', 'zombie', 'enderman', 'nclasse', 'ap', 'nfam', 'mining'].some(k => Number.isNaN(j[k])) ? L('Un niveau doit être un nombre entier possible en jeu.', 'A level must be a whole number that exists in the game.') : '';
    j.cataSaisi = j.cata !== null;
    j.cata ??= e.cata;
    return j;
  }
  // Conditions d'une pièce : [texte, true si remplie, false si non, null si le joueur ne l'a pas précisé].
  function conditions(id, j) {
    const p = D[id], l = [], test = (v, n) => v === null || v === undefined ? null : v >= n;
    for (const [t, a, b] of p?.c || []) {
      if (t === 'cata') l.push([`Catacombs ${a}`, test(j.cata, a)]);
      else if (t === 'etage') l.push([`${K.etages[RANG[a]].nom} ${L('terminé', 'completed')}`, RANG[a] < j.n || (RANG[a] === j.n && j.fini)]);
      else if (t === 'skill') l.push([`${SKILL[a] || a} ${b}`, a === 'COMBAT' ? test(j.combat, b) : null]);
      else if (t === 'slayer') l.push([`${SLAYER[a] || a} Slayer ${b}`, test(j[a], b)]);
      else l.push([L('une condition à lire en jeu', 'a requirement to read in game'), null]);
    }
    // Avant ce niveau, l'objet marche en donjon mais ne profite pas du bonus des Catacombs : admis jusqu'à l'étage 3.
    for (const [t, a] of p?.cd || []) if (t === 'cata') l.push([`Catacombs ${a} ${L('pour en faire un objet de donjon', 'to turn it into a dungeon item')}`, j.cata >= a ? true : j.n <= RANG.F3 ? null : false]);
    return l;
  }
  const essence = l => l.reduce((s, [i, q]) => { const u = i === 'SKYBLOCK_COIN' ? 1 : Prix.p[i]?.[0] ?? meilleur(i)?.c; return s + (fini(u) ? u * q : NaN); }, 0);
  // Prix d'une pièce à acheter : objet, passage en objet de donjon et étoiles demandées. c = null si le prix est inconnu.
  function piece(id, op, j) {
    if (possede.has(id)) return { id, c: 0, a: true };
    const sans = op.sans?.[id] || (/^GOLD_.*_HEAD$/.test(id) ? L('À gagner en battant ce boss de nombreuses fois.', 'Earned by beating this boss many times.') : null), m = sans ? null : meilleur(id), p = D[id], x = { id, c: m ? m.c : null, m, sans };
    if (p?.d && !p.cd?.some(([, a]) => j.cata < a)) x.d = essence([[`ESSENCE_${p.d[0]}`, p.d[1]]]);
    if (j.etoiles && p?.u && (!p.d || x.d !== undefined)) x.u = essence(p.u.slice(0, j.etoiles).flat());
    x.plus = (x.d || 0) + (x.u || 0);
    if (!fini(x.plus)) { x.plus = 0; x.trou = true; }
    return x;
  }
  function choix(op, j) {
    const ids = op.p.map(i => i.replace('@', BOSS[j.e.boss])), pieces = ids.map(i => piece(i, op, j)), cond = new Map(ids.flatMap(i => possede.has(i) ? [] : conditions(i, j)).map(x => [x[0], x[1]]));
    if (op.min) cond.set(`Catacombs ${op.min}`, j.cata >= op.min);
    return { op, pieces, cond: [...cond], bloque: [...cond].filter(x => x[1] === false).map(x => x[0]), c: pieces.reduce((s, x) => s + (x.c || 0) + (x.plus || 0), 0), trou: pieces.some(x => x.c === null || x.trou) };
  }
  const nomPiece = i => joli(i) + (i.startsWith('STARRED_') ? L(' (avec fragments)', ' (with fragments)') : '');
  // Nom d'un choix : « Necron's + Maxor's Boots ».
  function titre(c) {
    if (!c.pieces.length) return c.op.n;
    if (c.pieces.length === 1) return nomPiece(c.pieces[0].id);
    const f = new Map();
    for (const { id } of c.pieces) { const n = joli(id), k = n.replace(/ (Helmet|Chestplate|Leggings|Boots)\b.*$/, ''); f.set(k, [...(f.get(k) || []), n]); }
    const [base, ...autres] = [...f].sort((a, b) => b[1].length - a[1].length);
    return [base[0].replace(/'s$/, '') + (/12$/.test(c.pieces[0].id) ? ' XII' : ''), ...autres.flatMap(x => x[1])].join(' + ');
  }

  // Premier choix de chaque ligne : ne rien acheter. Le budget n'est donc jamais dépassé.
  const GARDER = { op: { p: [], n: L('Garde ce que tu as', 'Keep what you have'), t: L("Rien à acheter pour l'instant avec ce budget et ces niveaux. Regarde « À viser ensuite ».", 'Nothing to buy for now with this budget and these levels. See "What to aim for next".'), s: [] }, pieces: [], cond: [], bloque: [], c: 0, trou: false };
  const sources = s => s.map(k => `<a href="${K.sources[k][1]}">${esc(K.sources[k][0])}</a>`).join(', ');
  const montant = c => c.pieces.length === 0 ? L('Rien à acheter', 'Nothing to buy') : c.pieces.every(x => x.a) ? L('Déjà à toi', 'Already yours') : c.pieces.every(x => x.c === null) ? L('Prix inconnu', 'Unknown price') : (c.trou ? L('Au moins ', 'At least ') : '') + plein(c.c);
  function lignePiece(x) {
    const d = [x.sans, x.m && x.m.n, x.d ? L(`transformation en objet de donjon : ${coins(x.d)}`, `conversion to a dungeon item: ${coins(x.d)}`) : '', x.u ? L(`étoiles : ${coins(x.u)}`, `stars: ${coins(x.u)}`) : '', x.trou ? L("prix d'une amélioration inconnu", 'unknown price for one upgrade') : ''].filter(Boolean).join(', ');
    const craft = x.m?.t === 'craft' && window.FLIPS.recettes[x.id]?.some(r => !r.f);
    return `<li><label class="coche"><input type="checkbox" data-p="${esc(x.id)}"${x.a ? ' checked' : ''} aria-label="${L("J'ai déjà", 'I already have')} ${esc(nomPiece(x.id))}"></label><a href="${lieu(x.id)}">${dessin(x.id)}<span><b class="r-${D[x.id]?.r || rang(x.id)}">${esc(nomPiece(x.id))}</b></span></a><span class="col-prix"><b>${x.a ? L('Déjà à toi', 'Already yours') : x.c === null ? L('Prix inconnu', 'Unknown price') : plein(x.c + x.plus)}</b></span>${x.a ? '' : `<small class="d-note">${esc(d || L("À gagner en jeu : aucun moyen de l'acheter connu", 'Earned in game: no known way to buy it'))}${craft ? `. <a href="flips.html#craft/${encodeURIComponent(x.id)}">${L('Voir la recette', 'See the recipe')}</a>` : ''}</small>`}</li>`;
  }

  // --- Sets calculés : toutes les pièces permises et chiffrées, avec leurs reforges, leur familier et leur pouvoir.
  const ARMES = { archer: (p, a) => a?.f, mage: (p, a, j) => j.jeu === 'gauche' ? p.a !== 'BOW' && p.s.DAMAGE : a?.b && a.t <= 1 }, epee = p => (p.a === 'SWORD' || p.a === 'LONGSWORD') && p.s.DAMAGE;
  const TYPES = { casque: ['ARMOR', 'HELMET'], plastron: ['ARMOR', 'CHESTPLATE'], jambieres: ['ARMOR'], bottes: ['ARMOR'], collier: ['EQUIPMENT'], cape: ['EQUIPMENT', 'CLOAK'], ceinture: ['EQUIPMENT', 'BELT'], gants: ['EQUIPMENT'] };
  // Écarte aussi ce qui demande une autre compétence que le Combat ou une condition que la page ne sait pas lire.
  const permis = (id, j) => possede.has(id) || !((D[id]?.c || []).some(([t, a]) => t === 'skill' ? a !== 'COMBAT' : !['cata', 'etage', 'slayer'].includes(t)) || conditions(id, { ...j, combat: j.combat ?? 20 }).some(x => x[1] === false));
  const DEP = ['HYPERION', 'VALKYRIE', 'ASTRAEA', 'SCYLLA'], PARCHEMINS = ['IMPLOSION_SCROLL', 'WITHER_SHIELD_SCROLL', 'SHADOW_WARP_SCROLL'];
  function options(j) {
    const s = { classe, cata: j.cata, combat: j.combat ?? 20, etoiles: j.etoiles, boss: BOSS[j.e.boss], niveauClasse: j.nclasse ?? Math.min(j.cata, 50), familier: j.nfam ?? 100, banque: j.banque, jeu: $('jeu').value };
    const RIEN = { id: null, c: 0, v: Sets.vec() }, l = Object.fromEntries([...PLACES, 'arme', 'familier', 'pouvoir'].map(p => [p, [RIEN]])), ecartees = Object.fromEntries(Object.keys(l).map(p => [p, []]));
    const pierre = Object.fromEntries(Object.entries(T.reforges).map(([n, r]) => [n, r.i ? Prix.p[r.i]?.[0] ?? null : 0]));
    const ajouter = (place, id, p, types, plus, extra = 0) => {
      if (!Object.keys(p.s).length) return;
      // Pièce bloquée ou sans prix : hors du calcul, mais gardée pour expliquer pourquoi elle n'est pas proposée.
      const x = piece(id, { sans: {} }, j), pb = !permis(id, j) ? 'refus' : x.c === null || x.trou ? 'prix' : '', ici = pb ? ecartees[place] : l[place];
      const b = Sets.piece(id, p, s), o = { ...b, ...plus, id, x, c: x.c + (x.plus || 0) + extra, ens: Sets.ensemble(id), ...(pb && { pb }) };
      ici.push(o);
      for (const [n, r] of Object.entries(T.reforges)) {
        const f = types.includes(r.e) && pierre[n] !== null && !(j.mining !== null && r.m > j.mining) && Sets.reforge(n, r, p.r, s); if (!f) continue;
        ici.push({ ...o, ...f, v: o.v.map((v, i) => v + f.v[i]), r: n, cr: pierre[n] + (r.k?.[p.r] || 0), c: o.c + pierre[n] + (r.k?.[p.r] || 0) });
      }
    };
    for (const [id, p] of Object.entries(D)) {
      if (PLACES.includes(p.e)) ajouter(p.e, id, p, TYPES[p.e], {});
      else if (p.e === 'arme') {
        const a = T.armes[id], types = [p.a === 'BOW' ? 'BOW' : 'SWORD'];
        if ((ARMES[classe] || epee)(p, a, s)) ajouter('arme', id, p, types, { arme: a || {} });
        // Avec les trois parchemins, ces épées lancent Wither Impact (wiki : 10 000 dégâts, 300 de mana, part d'Intelligence 0,3).
        if (classe === 'mage' && s.jeu !== 'gauche' && DEP.includes(id)) {
          const prix = PARCHEMINS.map(q => Prix.p[q]?.[0]); if (!prix.every(fini)) continue;
          ajouter('arme', id, { ...p, s: { ...p.s, WEAPON_ABILITY_DAMAGE: 10000 } }, types, { arme: { x: .3, m: 300, t: .15 }, parch: prix.reduce((a, b) => a + b) }, prix.reduce((a, b) => a + b));
        }
      }
    }
    if (l.arme.length > 1) l.arme.shift();
    for (const [k, f] of Object.entries(T.familiers)) { const id = k + ';4', m = possede.has(id) ? { c: 0 } : meilleur(id); if (m) l.familier.push({ ...Sets.familier(k, f, s), id, x: { id, c: m.c, m, a: possede.has(id), plus: 0 }, c: m.c }); }
    for (const [n, p] of Object.entries(T.pouvoirs)) {
      const u = p.i ? Prix.p[p.i]?.[0] : 0; if (!fini(u) || (j.combat ?? 20) < p.c) continue;
      l.pouvoir.push({ id: n, v: Sets.pouvoir(p, j.ap ?? 250), c: u * 9, p });
    }
    return { l, s, ecartees };
  }
  const STATS = [['pv', L('Vie', 'Health')], ['def', L('Défense', 'Defense')], ['force', L('Force', 'Strength')], ['cc', L('Chance critique', 'Crit Chance'), '%'], ['dc', L('Dégâts critiques', 'Crit Damage'), '%'], ['int', 'Intelligence'], ['dcap', L('Dégâts des capacités', 'Ability Damage'), '%'], ['va', L("Vitesse d'attaque", 'Attack Speed'), '%'], ['fero', 'Ferocity']];
  const ecart = (a, b) => { const p = Math.round((a / b - 1) * 100); return `${p >= 0 ? '+' : '−'}${nf.format(Math.abs(p))}${L(' %', '%')}`; };
  let garde = {}, minuteur;
  const cleCalcul = j => JSON.stringify([classe, j, $('jeu').value, [...possede]]), pret = j => garde.cle === cleCalcul(j) && garde.prix === Prix.p;
  // Calcul par étapes, pour ne pas figer la page ; fin() quand tout est prêt.
  function calcul(j, retenus, fin) {
    const cle = cleCalcul(j), prix = Prix.p, { l, s, ecartees } = options(j), r = {}, guide = {}, ranger = x => { garde = { cle, prix, r: x }; fin(); };
    if (!l.arme[0]?.id) return ranger(null);
    // Même calcul avec les seules pièces des guides, pour comparer à budget égal.
    const g = new Set(retenus.flatMap(c => c.pieces.map(x => x.id))), lg = Object.fromEntries(Object.entries(l).map(([k, o]) => [k, k === 'pouvoir' ? o : o.filter(x => !x.id || g.has(x.id))]));
    const comparable = lg.arme.some(x => x.id) && PLACES.slice(0, 4).every(p => lg[p].length > 1), buts = Object.entries(BUTS);
    const etape = i => {
      const [k, [, p]] = buts[i];
      r[k] = Sets.chercher(l, j.budget, p, s);
      if (comparable) guide[k] = Sets.chercher(lg, j.budget, p, s);
      if (i + 1 < buts.length) minuteur = setTimeout(() => etape(i + 1), 0); else ranger({ r, guide, s, l, ecartees, dits: {} });
    };
    etape(0);
  }
  // Personnage qui porte les pièces retenues, à côté du total.
  const porte = l => Perso.cadre(Perso.porte(l), L('Ton armure, dessinée par le site', 'Your armor, drawn by this site'));
  const habille = (l, h, avant) => { const i = h.indexOf(avant); return i < 0 ? h + '</div></div>' : h.slice(0, i) + `</div>${porte(l)}</div>` + h.slice(i); };
  function vueCalcul(j, retenus) {
    const x = garde.r;
    if (!x || !x.r[but]) return `<p>${L('Aucune arme de ta classe ne rentre dans ce budget avec un prix connu. Augmente le budget, ou regarde le stuff des guides.', 'No weapon for your class fits this budget with a known price. Raise the budget, or look at the guide gear.')}</p>`;
    const { r, guide, s } = x, t = r[but], g = guide[but], droit = classe === 'mage' && s.jeu !== 'gauche';
    const unite = droit ? L(`Dégâts en ${Sets.DUREE} secondes`, `Damage in ${Sets.DUREE} seconds`) : L('Dégâts par seconde', 'Damage per second');
    // Pourquoi chaque pièce : dégâts et vie effective avec et sans elle, puis face aux autres pièces.
    const q = BUTS[but][1], reste = j.budget === null ? Infinity : j.budget - t.cout, note = c => { const b = Sets.evaluer(c, s); return q * Math.log(b.degats + 1) + (1 - q) * Math.log(b.survie + 1); };
    const effet = (a, b) => { const x = Sets.evaluer(a, s), y = Sets.evaluer(b, s), e = [[y.degats, x.degats, L('de dégâts', 'damage')], [y.survie, x.survie, L('de vie effective', 'effective health')]].filter(([m, n]) => n > 0 && Math.abs(m / n - 1) >= .005).map(([m, n, u]) => `${ecart(m, n)} ${u}`); return e.join(', ') || L('un écart très faible', 'a very small difference'); };
    const VIDE = { id: null, c: 0, v: Sets.vec() }, manque = o => conditions(o.id, { ...j, combat: j.combat ?? 20 }).filter(c => c[1] !== true).map(c => c[0]).join(', ') || L('une condition à lire en jeu', 'a requirement to read in game');
    const pq = p => x.dits[but + p] ??= (() => {
      const o = t.choix[p], nu = o?.r && x.l[p].find(y => y.id === o.id && !y.r && !y.parch === !o.parch), nom = y => (p === 'pouvoir' ? y.id : nomPiece(y.id)) + (y.r ? ` (${y.r})` : '');
      return Pourquoi.raisons(`${classe}-${p}`, Pourquoi.comparer({ place: p, choix: t.choix, options: x.l[p], ecartees: x.ecartees[p], noter: note, reste, vide: VIDE }),
        { choix: t.choix, place: p, nom, effet, manque, reste, arme: p === 'arme', plus: nu ? [`<b>Reforge ${esc(o.r)}${L(' :', ':')}</b> ${effet({ ...t.choix, [p]: nu }, t.choix)}.`] : [] });
    })();
    const ligne = (p, nom) => {
      const o = t.choix[p]; if (!o?.id) return `<li class="d-vide"><span>${nom}</span><b>${L('Rien dans ce budget', 'Nothing in this budget')}</b></li><li class="pq-li">${pq(p)}</li>`;
      return lignePiece(o.x) + (o.r || o.parch ? `<li class="d-ref">${o.r ? `<span>${L('Reforge', 'Reforge:')} <b>${esc(o.r)}</b>${T.reforges[o.r].i ? ` ${L('avec', 'with')} ${esc(joli(T.reforges[o.r].i))}${T.reforges[o.r].m ? ` (Mining ${T.reforges[o.r].m})` : ''}` : L(' chez le Blacksmith', ' at the Blacksmith')}</span>${o.cr ? `<b>${plein(o.cr)}</b>` : ''}` : ''}${o.parch ? `<span>${L('Trois parchemins, pour Wither Impact', 'Three scrolls, for Wither Impact')}</span><b>${plein(o.parch)}</b>` : ''}</li>` : '') + `<li class="pq-li">${pq(p)}</li>`;
    };
    const bloc = (nom, ps) => `<article class="d-ligne"><header><h3>${nom}</h3><b>${plein(ps.reduce((a, [p]) => a + (t.choix[p]?.c || 0), 0))}</b></header><ul class="col-liste">${ps.map(([p, n]) => ligne(p, n)).join('')}</ul></article>`;
    const pw = t.choix.pouvoir, verif = [...new Set(Object.values(t.choix).flatMap(o => o.x && !o.x.a && D[o.id] ? conditions(o.id, { ...j, combat: j.combat ?? 20 }).filter(c => c[1] === null).map(c => c[0]) : []))];
    return `<div class="d-buts" role="group" aria-label="${L('But du set', 'Set goal')}">${Object.entries(BUTS).map(([k, [n]]) => `<button type="button" data-but="${k}" aria-pressed="${k === but}"><b>${n}</b>${r[k] ? `<span>${coins(r[k].degats)} ${L('de dégâts', 'damage')}</span><span>${coins(r[k].survie)} ${L('de vie effective', 'effective health')}</span>` : ''}</button>`).join('')}</div>
      <div class="tuiles"><div><span>${L('À acheter', 'To buy')}</span><b>${plein(t.cout)}</b></div><div><span>${unite}</span><b>${coins(t.degats)}</b></div><div><span>${L('Vie effective', 'Effective health')}</span><b>${coins(t.survie)}</b></div></div>
      ${g ? `<p class="d-ecart">${L('Face aux pièces des guides, au même budget et avec les mêmes reforges possibles :', 'Compared with the guide pieces, with the same budget and the same reforges available:')} <b>${ecart(t.degats, g.degats)}</b> ${L('de dégâts', 'damage')}, <b>${ecart(t.survie, g.survie)}</b> ${L('de vie effective', 'effective health')}.</p>` : `<p class="d-note">${L("Pas de comparaison avec les guides ici : leur arme ou leur armure n'a pas de prix connu dans ce budget, ou ne se calcule pas ici.", 'No comparison with the guides here: their weapon or armor has no known price within this budget, or cannot be calculated here.')}</p>`}
      ${verif.length ? `<p class="d-note">${L('À vérifier de ton côté :', 'Check on your side:')} ${esc(verif.join(', '))}.</p>` : ''}
      <div class="d-lignes">${bloc(K.noms.arme, [['arme', K.noms.arme]])}${bloc(K.noms.armure, [['casque', L('Casque', 'Helmet')], ['plastron', L('Plastron', 'Chestplate')], ['jambieres', L('Jambières', 'Leggings')], ['bottes', L('Bottes', 'Boots')]])}${bloc(L('Équipement', 'Equipment'), ['collier', 'cape', 'ceinture', 'gants'].map(k => [k, K.noms[k]]))}${bloc(K.noms.familier, [['familier', K.noms.familier]])}
      <article class="d-ligne"><header><h3>${L('Pouvoir de Maxwell', 'Maxwell power')}</h3><b>${pw.c ? plein(pw.c) : L('Gratuit', 'Free')}</b></header><p class="d-titre">${pw.id ? esc(pw.id) : L('Aucun', 'None')}</p>${pw.id ? `<p>${pw.p.i ? L(`Se débloque avec 9 ${esc(joli(pw.p.i))} chez le Thaumaturgist, dans le Hub.`, `Unlocked with 9 ${esc(joli(pw.p.i))} at the Thaumaturgist, in the Hub.`) : L('Disponible sans pierre.', 'Available without a stone.')} ${L("Calculé pour", 'Calculated for')} ${nf.format(j.ap ?? 250)} ${L("d'Accessory Power", 'Accessory Power')}. <a href="wiki.html#regle/accessoires">${L('Comparer les 33 pouvoirs', 'Compare the 33 powers')}</a>.</p>` : ''}${pq('pouvoir')}</article></div>
      <h2>${L('Stats en donjon', 'Stats in dungeons')}</h2><dl class="d-stats">${STATS.map(([k, n, u]) => `<div><dt>${n}</dt><dd>${nf.format(Math.round(t.s[k]))}${u ? L(' ', '') + u : ''}</dd></div>`).join('')}</dl>
      <h2>${L("Comment c'est calculé", 'How it is calculated')}</h2><ul class="origines">
      <li>${L("<b>À quoi ça sert :</b> comparer des tenues entre elles. En jeu, tes chiffres seront différents : tes compétences, talismans, réglages, gemmes et potions ne sont pas comptés.", "<b>What it is for:</b> comparing setups with each other. In game, your numbers will differ: your skills, talismans, tunings, gemstones and potions are not counted.")}</li>
      <li>${L(`<b>Compté :</b> stats de l'API, bonus des Catacombs (+${nf.format(Math.round(Sets.bonusCata(j.cata) * 100))} % au niveau ${j.cata}) et des étoiles, passifs de classe au niveau ${s.niveauClasse}, Combat ${s.combat}${j.combat === null ? ' (supposé, précise le tien)' : ''}, familier Legendary niveau ${s.familier}, et des enchantements courants de niveau V : ${classe === 'archer' ? 'Power' : 'Sharpness, Critical'}, Growth et Protection.`, `<b>Counted:</b> API stats, Catacombs bonus (+${nf.format(Math.round(Sets.bonusCata(j.cata) * 100))}% at level ${j.cata}) and star bonus, class passives at level ${s.niveauClasse}, Combat ${s.combat}${j.combat === null ? ' (assumed, enter yours)' : ''}, a level ${s.familier} Legendary pet, and common level V enchantments: ${classe === 'archer' ? 'Power' : 'Sharpness, Critical'}, Growth and Protection.`)}</li>
      <li><b>${L('Dégâts :', 'Damage:')}</b> ${droit ? L(`total de ${Sets.DUREE} secondes de sorts en partant d'une barre de mana pleine, sur une cible sans défense. Cette durée est notre choix, comme la limite de cinq clics par seconde : dans un combat plus court, le coût en mana compte moins. La mana qui remonte n'est pas comptée. Seules les armes utilisables au moins une fois par seconde sont comparées.`, `total of ${Sets.DUREE} seconds of spells starting with a full mana bar, on a target without defense. This duration is our choice, like the limit of five clicks per second: in a shorter fight, mana cost matters less. Mana regeneration is not counted. Only weapons usable at least once per second are compared.`) : L("moyenne par seconde sur une seule cible sans défense, coups critiques et vitesse d'attaque compris.", 'average per second on a single target without defense, crits and attack speed included.')}</li>
      <li>${L("<b>Pas compté :</b> les effets qui dépendent d'une situation (dans le dos, après une téléportation, par monstre tué, plusieurs cibles, contre les Withers), les soins et le confort de jeu.", "<b>Not counted:</b> effects that depend on a situation (from behind, after a teleport, per monster killed, several targets, against Withers), healing and ease of play.")} ${classe === 'berserk' ? L('Le Terminator joué en Berserk non plus.', 'Neither is the Terminator played as Berserk.') : classe === 'archer' ? L('Seuls les arcs courts sont comparés.', 'Only shortbows are compared.') : classe === 'healer' ? L("Le calcul ne voit donc pas l'intérêt d'une tenue de soin.", 'So the calculation does not see the value of a healing setup.') : ''}</li>
      <li>${L("<b>Absent :</b> les pièces dont les stats dépendent de l'exemplaire (Skeleton Master, Heavy, Rotten…), les pièces sans prix connu, sauf si tu les coches dans le stuff des guides, celles qui demandent une autre compétence que le Combat, et les frais du Blacksmith.", "<b>Missing:</b> pieces whose stats depend on the copy (Skeleton Master, Heavy, Rotten…), pieces with no known price unless you check them in the guide gear, those that require a skill other than Combat, and Blacksmith fees.")}</li>
      <li>${L(`<b>Prix des familiers :</b> l'annonce la moins chère, souvent un familier de bas niveau. Le monter au niveau ${s.familier} reste à ta charge.`, `<b>Pet prices:</b> the cheapest listing, often a low-level pet. Leveling it to ${s.familier} is up to you.`)}</li>
      <li><b>${L('Règles de calcul :', 'Calculation rules:')}</b> ${L('relevées sur le wiki', 'taken from the wiki')} (<a href="https://hypixelskyblock.minecraft.wiki/w/Damage_Calculation">${L('dégâts', 'damage')}</a>, <a href="https://hypixelskyblock.minecraft.wiki/w/Stats">stats</a>, <a href="https://hypixelskyblock.minecraft.wiki/w/Powers">${L('pouvoirs', 'powers')}</a>, <a href="https://hypixelskyblock.minecraft.wiki/w/Classes">classes</a>) ${L("le 25 décembre 2026. Le wiki signale que sa page sur les dégâts date un peu. Résultats non vérifiés en jeu.", "on December 25, 2026. The wiki notes that its damage page is a bit old. Results not checked in game.")}</li></ul>`;
  }

  const rendu = () => Pourquoi.garder($('res'), dessiner);
  const pli = (k, t) => `<details class="mod" data-d="${k}"${ouverts.has(k) ? ' open' : ''}><summary>${t}</summary>`;
  function dessiner() {
    if ($('p-stuff').hidden) return;
    const j = joueur(), C = K.classes[classe], e = j.e;
    $('err').textContent = j.err;
    $('classes').innerHTML = Object.entries(K.classes).map(([k, c]) => `<button type="button" data-classe="${k}" aria-pressed="${k === classe}">${dessin({ archer: 'BOW', berserk: 'DIAMOND_SWORD', mage: 'BLAZE_ROD', tank: 'IRON_CHESTPLATE', healer: 'POTION' }[k])}<span>${c.nom}</span></button>`).join('');
    $('d-classe').textContent = C.d + (C.note ? ' ' + C.note : '');
    $('cata').placeholder = e.cata ? L(`${e.cata}, le minimum`, `${e.cata}, the minimum`) : L('Non précisé', 'Not specified');
    $('modes').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $('d-calcul').hidden = mode !== 'calcul'; $('l-jeu').hidden = classe !== 'mage';
    if (j.err) { $('res').innerHTML = ''; return; }
    const noms = PRIORITE.filter(k => C.lignes[k]);
    const tout = noms.map(k => C.lignes[k].filter(o => RANG[o.de] <= j.n && j.n <= RANG[o.a]).map(o => choix(o, j)));
    const libres = tout.map(l => { const x = l.filter(c => !c.bloque.length); return x[0] && !x[0].pieces.length ? x : [GARDER, ...x]; }), pris = Calc.stuff(libres.map(l => l.map(c => c.c)), j.budget, noms.map(k => k === 'armure' ? 4 : 1));
    const retenus = pris.map((i, k) => libres[k][i]), cout = retenus.reduce((s, c) => s + (c?.c || 0), 0), trous = retenus.flatMap(c => c ? c.pieces.filter(x => x.c === null || x.trou) : []);
    const avis = [];
    if (e.cata && j.cata < e.cata) avis.push(L(`${e.nom} demande Catacombs ${e.cata}. Tu es à ${j.cata}.`, `${e.nom} requires Catacombs ${e.cata}. You are at ${j.cata}.`));
    if (e.conseil > j.cata) avis.push(L(`Le jeu te laisse entrer dès Catacombs ${e.cata}, mais le wiki conseille le niveau ${e.conseil} pour une première victoire.`, `The game lets you in from Catacombs ${e.cata}, but the wiki recommends level ${e.conseil} for a first win.`));
    if (e.id === 'E') avis.push(L("L'entrée demande Combat 15.", 'The entrance requires Combat 15.'));
    if (e.id === 'M6' || e.id === 'M7') avis.push(L("Les guides détaillent peu cet étage : ce stuff reprend celui des étages d'avant.", 'The guides give few details on this floor: this gear is taken from the previous floors.'));
    clearTimeout(minuteur);
    if (mode === 'calcul') {
      // Le calcul prend un instant : la page affiche d'abord un message.
      if (!pret(j)) { $('res').innerHTML = L('<p role="status">Calcul des sets en cours…</p>', '<p role="status">Calculating sets…</p>'); minuteur = setTimeout(() => calcul(j, retenus, rendu), 120); return; }
      $('res').innerHTML = `${avis.length ? `<ul class="d-avis">${avis.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}<div class="avec-vu"><div><h2>${C.nom}, ${e.nom.toLowerCase()}</h2>${habille(garde.r?.r[but] ? Object.values(garde.r.r[but].choix).map(o => o?.id) : [], vueCalcul(j, retenus), '<div class="d-lignes">')}`; return;
    }
    // Prochains achats : pour chaque ligne, le choix suivant au-dessus de celui retenu.
    const suite = tout.flatMap((l, k) => {
      const r = retenus[k], s = l.slice(l.indexOf(r) + 1)[0];
      return s ? [{ k: noms[k], s, r, plus: s.c - (r?.c || 0) }] : [];
    }).sort((a, b) => a.s.bloque.length - b.s.bloque.length || a.plus - b.plus);
    const utiles = K.utiles.filter(([, de, cl, , , sur]) => (sur ? sur.split(' ').includes(e.id) : RANG[de] <= j.n) && (!cl || cl.includes(classe)) && !(j.n >= RANG.F5 && RANG[de] === 0));
    const bloc = (k, i) => {
      const c = retenus[i], autres = tout[i].filter(x => x !== c).reverse();
      if (!tout[i].length) return '';
      const verif = c ? c.cond.filter(x => x[1] === null).map(x => x[0]) : [];
      // Pourquoi pas le choix d'au-dessus : trop cher, ou condition non remplie.
      const haut = tout[i].slice(tout[i].indexOf(c) + 1), libre = haut.find(x => !x.bloque.length), ferme = haut.find(x => x.bloque.length), dispo = j.budget === null ? Infinity : j.budget - cout, d = libre ? libre.c - (c?.c || 0) : 0, dits = [];
      if (libre) dits.push(d > dispo ? L(`<b>${esc(titre(libre))}</b> est au-dessus, mais coûte ${coins(d)} de plus${libre.trou ? ' au moins' : ''}, et il te reste ${coins(dispo)}.`, `<b>${esc(titre(libre))}</b> is the next step up, but costs ${libre.trou ? 'at least ' : ''}${coins(d)} more, and you have ${coins(dispo)} left.`) : L(`<b>${esc(titre(libre))}</b> est au-dessus : ${esc(libre.op.t)}`, `<b>${esc(titre(libre))}</b> is the next step up: ${esc(libre.op.t)}`));
      if (ferme) dits.push(L(`<b>${esc(titre(ferme))}</b> est plus haut dans les guides, mais il te manque : ${esc(ferme.bloque.join(', '))}.`, `<b>${esc(titre(ferme))}</b> ranks higher in the guides, but you are missing: ${esc(ferme.bloque.join(', '))}.`));
      if (!haut.length) dits.push(L('C’est le meilleur choix cité par nos guides pour cet étage.', 'It is the best choice our guides mention for this floor.'));
      if (c?.op.s.length) dits.push(L(`Choix cité par ${c.op.s.length > 1 ? `${c.op.s.length} guides` : 'un guide'} : `, `Choice named by ${c.op.s.length > 1 ? `${c.op.s.length} guides` : 'one guide'}: `) + sources(c.op.s));
      const raison = c ? Pourquoi.html(`${classe}-guide-${k}`, haut.length ? L('Ce qui te sépare du choix au-dessus', 'What separates you from the next step up') : L('Le meilleur choix de nos guides ici', 'The best choice in our guides here'), dits) : '';
      return `<article class="d-ligne" data-ligne="${k}"><header><h3>${K.noms[k]}</h3><b>${c ? montant(c) : ''}</b></header>
        ${c ? `<p class="d-titre">${esc(titre(c))}</p><p>${esc(c.op.t)}</p>${c.pieces.length ? `<ul class="col-liste">${c.pieces.map(lignePiece).join('')}</ul>` : ''}${verif.length ? `<p class="d-note">${L('À vérifier de ton côté :', 'Check on your side:')} ${esc(verif.join(', '))}.</p>` : ''}${raison}` : ''}
        ${autres.length ? `<details data-d="${k}"${ouverts.has(k) ? ' open' : ''}><summary>${L('Autres choix', 'Other choices')} (${autres.length})</summary><ul class="d-autres">${autres.map(x => `<li><div><b>${esc(titre(x))}</b><small>${esc(x.op.t)}</small>${x.bloque.length ? `<small class="d-bloque">${L('Il te manque :', 'You are missing:')} ${esc(x.bloque.join(', '))}</small>` : ''}<small>${L("D'après : ", 'Sources: ')}${sources(x.op.s)}</small></div><b>${montant(x)}</b></li>`).join('')}</ul></details>` : ''}</article>`;
    };
    $('res').innerHTML = `${avis.length ? `<ul class="d-avis">${avis.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
      <div class="avec-vu"><div><h2>${C.nom}, ${e.nom.toLowerCase()}</h2>
      <div class="tuiles"><div><span>${L('À acheter', 'To buy')}</span><b>${trous.length ? L('Au moins ', 'At least ') : ''}${plein(cout)}</b></div>${j.budget !== null && cout <= j.budget ? `<div><span>${L('Reste du budget', 'Budget left')}</span><b>${plein(j.budget - cout)}</b></div>` : ''}${trous.length ? `<div><span>${L('Sans prix', 'No price')}</span><b>${trous.length} ${L('pièce', 'piece')}${trous.length > 1 ? 's' : ''}</b></div>` : ''}</div>
      ${trous.length ? `<p class="d-note">${L('Non compté dans le total :', 'Not counted in the total:')} ${esc([...new Set(trous.map(x => nomPiece(x.id)))].join(', '))}.</p>` : ''}</div>${porte(retenus.flatMap(c => c ? c.pieces.map(x => x.id) : []))}</div>
      <div class="d-lignes">${noms.map(bloc).join('')}</div>
      ${suite.length ? `<h2>${L('À viser ensuite', 'What to aim for next')}</h2><ul class="d-autres">${suite.map(({ k, s, plus }) => `<li><div><b>${esc(titre(s))}</b><small>${K.noms[k]}${s.bloque.length ? `. ${L('Il te manque :', 'You are missing:')} ${esc(s.bloque.join(', '))}` : ''}</small><small>${esc(s.op.t)}</small></div><b>${s.pieces.every(x => x.c === null) ? L('Prix inconnu', 'Unknown price') : s.trou ? L('Au moins ', 'At least ') + plein(s.c) : plus > 0 ? L('+ ', '+') + plein(plus) : plein(s.c)}</b></li>`).join('')}</ul>` : ''}
      <p class="d-note">${L('Conseils tirés de guides, pas encore relus par un joueur.', 'Tips taken from guides, not reviewed by a player yet.')}</p>
      ${pli('reglages', L('Reforges et réglages', 'Reforges and tunings'))}<dl class="d-reglages">${C.reglages.map(([a, b, s]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}<small>${L("D'après : ", 'Sources: ')}${sources(s.split(' '))}</small></dd></div>`).join('')}</dl></details>
      ${pli('garder', L('À garder dans ton inventaire', 'To keep in your inventory'))}<ul class="d-autres">${utiles.map(([i, , , t, s]) => { const m = meilleur(i), l = conditions(i, j).filter(x => x[1] !== true).map(x => x[0]); return `<li><div><a href="${lieu(i)}"><b>${esc(joli(i))}</b></a><small>${esc(t)}${l.length ? ` ${L('Demande :', 'Requires:')} ${esc(l.join(', '))}.` : ''}</small><small>${L("D'après : ", 'Sources: ')}${sources(s.split(' '))}</small></div><b>${m ? plein(m.c) : L('Prix inconnu', 'Unknown price')}</b></li>`; }).join('')}</ul></details>
      ${pli('savoir', L('À savoir', 'Good to know'))}<ul class="origines"><li>${L("<b>Conseils à vérifier :</b> ces stuffs viennent de guides lus le 25 décembre 2026. Aucun joueur ne les a encore relus pour ce site. Quand les guides se contredisent, la fiche le dit.", "<b>Tips to check:</b> this gear comes from guides read on December 25, 2026. No player has reviewed it for this site yet. When guides disagree, the entry says so.")}</li>
      <li>${L("<b>Budget :</b> la page part du stuff le plus simple, puis achète à chaque fois l'amélioration la moins chère par pièce. Cette règle est notre choix : garde tes coins si tu vises une pièce précise.", "<b>Budget:</b> the page starts from the simplest gear, then buys the cheapest upgrade per piece each time. This rule is our choice: save your coins if you are aiming for a specific piece.")}</li>
      <li>${L("<b>Prix :</b> objet nu, au moyen le moins cher, craft compris. Enchantements, livres, gemmes et reforges ne sont pas comptés.", "<b>Prices:</b> bare item, by the cheapest method, crafting included. Enchantments, books, gemstones and reforges are not counted.")}</li>
      <li>${L(`<b>Conditions :</b> elles viennent de l'API d'Hypixel, relevée le ${window.DONJONS.date.split('-').reverse().join('/')}. Laisse un niveau vide si tu ne le connais pas : la page te dira quoi vérifier.`, `<b>Requirements:</b> they come from the Hypixel API, read on ${new Date(window.DONJONS.date + 'T12:00').toLocaleDateString('en-US', { dateStyle: 'long' })}. Leave a level empty if you do not know it: the page will tell you what to check.`)}</li>
      <li><b>${L('Sources :', 'Sources:')}</b><ul>${Object.values(K.sources).map(s => `<li><a href="${s[1]}">${esc(s[0])}</a>, ${s[2]}</li>`).join('')}</ul></li></ul></details>`;
  }

  $('classes').addEventListener('click', ev => { const b = ev.target.closest('[data-classe]'); if (!b) return; classe = b.dataset.classe; memoire.ecrire('donjons-classe', classe); rendu(); $('classes').querySelector(`[data-classe="${classe}"]`).focus(); });
  $('modes').addEventListener('click', ev => { const b = ev.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; memoire.ecrire('donjons-mode', mode); rendu(); });
  $('res').addEventListener('click', ev => { const b = ev.target.closest('[data-but]'); if (!b) return; but = b.dataset.but; memoire.ecrire('donjons-but', but); rendu(); $('res').querySelector(`[data-but="${but}"]`).focus({ preventScroll: true }); });
  $('res').addEventListener('change', ev => {
    const p = ev.target.dataset.p; if (!p) return;
    if (ev.target.checked) possede.add(p); else possede.delete(p);
    memoire.ecrire('donjons-pieces', [...possede]); rendu();
    $('res').querySelector(`[data-p="${CSS.escape(p)}"]`)?.focus({ preventScroll: true });
  });
  $('res').addEventListener('toggle', ev => { const k = ev.target.dataset?.d; if (k) ouverts[ev.target.open ? 'add' : 'delete'](k); }, true);
  $('d-form').addEventListener('submit', ev => ev.preventDefault());
  // Lien direct vers un étage : donjons.html?etage=F7#coffres
  const vise = new URLSearchParams(location.search).get('etage');
  souvenir('donjons', ['etage', 'budget', 'cata', 'combat', 'fini', 'zombie', 'enderman', 'etoiles', 'nclasse', 'ap', 'nfam', 'mining', 'banque', 'jeu'], rendu);
  if (Object.hasOwn(RANG, vise || '')) { $('etage').value = vise; $('etage').dispatchEvent(new Event('input')); history.replaceState(null, '', location.pathname + location.hash); }
  let cachee = false;
  document.addEventListener('partie', () => { const c = $('p-stuff').hidden; if (cachee && !c) rendu(); cachee = c; });
  Prix.suivre(() => { vider(); rendu(); document.dispatchEvent(new Event('prix')); });
}
