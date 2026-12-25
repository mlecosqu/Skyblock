// Page « Donjons » : stuff par classe, étage, niveaux et budget. Compos : data/compos.js (avis cités). Pièces : data/donjons.js (API).
// Réglages : carnet.donjons. Pièces cochées : carnet.donjons-pieces.
{
  const D = window.DONJONS.pieces, K = window.COMPOS, { meilleur, vider } = Moyens, fini = Number.isFinite;
  const RANG = Object.fromEntries(K.etages.map((e, i) => [e.id, i])), BOSS = { Bonzo: 'BONZO', Scarf: 'SCARF', 'The Professor': 'PROFESSOR', Thorn: 'THORN', Livid: 'LIVID', Sadan: 'SADAN', Necron: 'NECRON' };
  const PRIORITE = ['arme', 'armure', 'familier', 'soin', 'collier', 'cape', 'ceinture', 'gants'];
  const SLAYER = { zombie: 'Zombie', enderman: 'Enderman', spider: 'Spider', wolf: 'Wolf', blaze: 'Blaze', vampire: 'Vampire' }, SKILL = { COMBAT: 'Combat' };
  const possede = new Set(memoire.lire('donjons-pieces', []));
  let classe = memoire.lire('donjons-classe', 'berserk'), ouverts = new Set();
  if (!K.classes[classe]) classe = 'berserk';

  $('etage').innerHTML = K.etages.map(e => `<option value="${e.id}">${e.nom}${e.boss ? ' : ' + e.boss : ''}</option>`).join('');
  $('etage').value = 'F1';
  const lireNiveau = (i, max) => { const s = $(i).value.trim(); return s === '' ? null : /^\d+$/.test(s) && +s <= max ? +s : NaN; };

  // État du joueur, ou un message d'erreur.
  function joueur() {
    const e = K.etages[RANG[$('etage').value]], b = $('budget').value.trim();
    const j = { e, n: RANG[e.id], fini: $('fini').checked, cata: lireNiveau('cata', 200), combat: lireNiveau('combat', 60), zombie: lireNiveau('zombie', 9), enderman: lireNiveau('enderman', 9), budget: b ? lireMontant(b) : null, etoiles: +$('etoiles').value };
    j.err = b && j.budget === null ? 'Budget non compris. Exemples : 500k, 20M, 1,5Md.' : ['cata', 'combat', 'zombie', 'enderman'].some(k => Number.isNaN(j[k])) ? 'Un niveau doit être un nombre entier possible en jeu.' : '';
    j.cataSaisi = j.cata !== null;
    j.cata ??= e.cata;
    return j;
  }
  // Conditions d'une pièce : [texte, true si remplie, false si non, null si le joueur ne l'a pas précisé].
  function conditions(id, j) {
    const p = D[id], l = [], test = (v, n) => v === null || v === undefined ? null : v >= n;
    for (const [t, a, b] of p?.c || []) {
      if (t === 'cata') l.push([`Catacombs ${a}`, test(j.cata, a)]);
      else if (t === 'etage') l.push([`${K.etages[RANG[a]].nom} terminé`, RANG[a] < j.n || (RANG[a] === j.n && j.fini)]);
      else if (t === 'skill') l.push([`${SKILL[a] || a} ${b}`, a === 'COMBAT' ? test(j.combat, b) : null]);
      else if (t === 'slayer') l.push([`${SLAYER[a] || a} Slayer ${b}`, test(j[a], b)]);
      else l.push(['une condition à lire en jeu', null]);
    }
    // Avant ce niveau, l'objet marche en donjon mais ne profite pas du bonus des Catacombs : admis jusqu'à l'étage 3.
    for (const [t, a] of p?.cd || []) if (t === 'cata') l.push([`Catacombs ${a} pour en faire un objet de donjon`, j.cata >= a ? true : j.n <= RANG.F3 ? null : false]);
    return l;
  }
  const essence = l => l.reduce((s, [i, q]) => { const u = i === 'SKYBLOCK_COIN' ? 1 : Prix.p[i]?.[0] ?? meilleur(i)?.c; return s + (fini(u) ? u * q : NaN); }, 0);
  // Prix d'une pièce à acheter : objet, passage en objet de donjon et étoiles demandées. c = null si le prix est inconnu.
  function piece(id, op, j) {
    if (possede.has(id)) return { id, c: 0, a: true };
    const sans = op.sans?.[id] || (/^GOLD_.*_HEAD$/.test(id) ? 'À gagner en battant ce boss de nombreuses fois.' : null), m = sans ? null : meilleur(id), p = D[id], x = { id, c: m ? m.c : null, m, sans };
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
  const nomPiece = i => joli(i) + (i.startsWith('STARRED_') ? ' (avec fragments)' : '');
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
  const GARDER = { op: { p: [], n: 'Garde ce que tu as', t: "Rien à acheter pour l'instant avec ce budget et ces niveaux. Regarde « À viser ensuite ».", s: [] }, pieces: [], cond: [], bloque: [], c: 0, trou: false };
  const sources = s => s.map(k => `<a href="${K.sources[k][1]}">${esc(K.sources[k][0])}</a>`).join(', ');
  const montant = c => c.pieces.length === 0 ? 'Rien à acheter' : c.pieces.every(x => x.a) ? 'Déjà à toi' : c.pieces.every(x => x.c === null) ? 'Prix inconnu' : (c.trou ? 'Au moins ' : '') + plein(c.c);
  function lignePiece(x) {
    const d = [x.sans, x.m && x.m.n, x.d ? `transformation en objet de donjon : ${coins(x.d)}` : '', x.u ? `étoiles : ${coins(x.u)}` : '', x.trou ? "prix d'une amélioration inconnu" : ''].filter(Boolean).join(', ');
    const craft = x.m?.t === 'craft' && window.FLIPS.recettes[x.id]?.some(r => !r.f);
    return `<li><label class="coche"><input type="checkbox" data-p="${esc(x.id)}"${x.a ? ' checked' : ''} aria-label="J'ai déjà ${esc(nomPiece(x.id))}"></label><a href="${lieu(x.id)}">${dessin(x.id)}<span><b class="r-${D[x.id]?.r || rang(x.id)}">${esc(nomPiece(x.id))}</b></span></a><span class="col-prix"><b>${x.a ? 'Déjà à toi' : x.c === null ? 'Prix inconnu' : plein(x.c + x.plus)}</b></span>${x.a ? '' : `<small class="d-note">${esc(d || 'À gagner en jeu : aucun moyen de l\'acheter connu')}${craft ? `. <a href="flips.html#craft/${encodeURIComponent(x.id)}">Voir la recette</a>` : ''}</small>`}</li>`;
  }

  function rendu() {
    const j = joueur(), C = K.classes[classe], e = j.e;
    $('err').textContent = j.err;
    $('classes').innerHTML = Object.entries(K.classes).map(([k, c]) => `<button type="button" data-classe="${k}" aria-pressed="${k === classe}">${c.nom}</button>`).join('');
    $('d-classe').textContent = C.d + (C.note ? ' ' + C.note : '');
    $('cata').placeholder = e.cata ? `${e.cata}, le minimum` : 'Non précisé';
    if (j.err) { $('res').innerHTML = ''; return; }
    const noms = PRIORITE.filter(k => C.lignes[k]);
    const tout = noms.map(k => C.lignes[k].filter(o => RANG[o.de] <= j.n && j.n <= RANG[o.a]).map(o => choix(o, j)));
    const libres = tout.map(l => { const x = l.filter(c => !c.bloque.length); return x[0] && !x[0].pieces.length ? x : [GARDER, ...x]; }), pris = Calc.stuff(libres.map(l => l.map(c => c.c)), j.budget, noms.map(k => k === 'armure' ? 4 : 1));
    const retenus = pris.map((i, k) => libres[k][i]), cout = retenus.reduce((s, c) => s + (c?.c || 0), 0), trous = retenus.flatMap(c => c ? c.pieces.filter(x => x.c === null || x.trou) : []);
    const avis = [];
    if (e.cata && j.cata < e.cata) avis.push(`${e.nom} demande Catacombs ${e.cata}. Tu es à ${j.cata}.`);
    if (e.conseil > j.cata) avis.push(`Le jeu te laisse entrer dès Catacombs ${e.cata}, mais le wiki conseille le niveau ${e.conseil} pour une première victoire.`);
    if (e.id === 'E') avis.push("L'entrée demande Combat 15.");
    if (e.id === 'M6' || e.id === 'M7') avis.push("Les guides détaillent peu cet étage : ce stuff reprend celui des étages d'avant.");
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
      return `<article class="d-ligne" data-ligne="${k}"><header><h3>${K.noms[k]}</h3><b>${c ? montant(c) : ''}</b></header>
        ${c ? `<p class="d-titre">${esc(titre(c))}</p><p>${esc(c.op.t)}</p>${c.pieces.length ? `<ul class="col-liste">${c.pieces.map(lignePiece).join('')}</ul>` : ''}${verif.length ? `<p class="d-note">À vérifier de ton côté : ${esc(verif.join(', '))}.</p>` : ''}${c.op.s.length ? `<p class="d-note">D'après : ${sources(c.op.s)}</p>` : ''}` : ''}
        ${autres.length ? `<details data-d="${k}"${ouverts.has(k) ? ' open' : ''}><summary>Autres choix (${autres.length})</summary><ul class="d-autres">${autres.map(x => `<li><div><b>${esc(titre(x))}</b><small>${esc(x.op.t)}</small>${x.bloque.length ? `<small class="d-bloque">Il te manque : ${esc(x.bloque.join(', '))}</small>` : ''}<small>D'après : ${sources(x.op.s)}</small></div><b>${montant(x)}</b></li>`).join('')}</ul></details>` : ''}</article>`;
    };
    $('res').innerHTML = `${avis.length ? `<ul class="d-avis">${avis.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
      <h2>${C.nom}, ${e.nom.toLowerCase()}</h2>
      <div class="tuiles"><div><span>À acheter</span><b>${trous.length ? 'Au moins ' : ''}${plein(cout)}</b></div>${j.budget !== null && cout <= j.budget ? `<div><span>Reste du budget</span><b>${plein(j.budget - cout)}</b></div>` : ''}${trous.length ? `<div><span>Sans prix</span><b>${trous.length} pièce${trous.length > 1 ? 's' : ''}</b></div>` : ''}</div>
      ${trous.length ? `<p class="d-note">Non compté dans le total : ${esc([...new Set(trous.map(x => nomPiece(x.id)))].join(', '))}.</p>` : ''}
      <div class="d-lignes">${noms.map(bloc).join('')}</div>
      ${suite.length ? `<h2>À viser ensuite</h2><ul class="d-autres">${suite.map(({ k, s, plus }) => `<li><div><b>${esc(titre(s))}</b><small>${K.noms[k]}${s.bloque.length ? `. Il te manque : ${esc(s.bloque.join(', '))}` : ''}</small></div><b>${s.pieces.every(x => x.c === null) ? 'Prix inconnu' : s.trou ? 'Au moins ' + plein(s.c) : plus > 0 ? '+ ' + plein(plus) : plein(s.c)}</b></li>`).join('')}</ul>` : ''}
      <h2>Reforges et réglages</h2><dl class="d-reglages">${C.reglages.map(([a, b, s]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}<small>D'après : ${sources(s.split(' '))}</small></dd></div>`).join('')}</dl>
      <h2>À garder dans ton inventaire</h2><ul class="d-autres">${utiles.map(([i, , , t, s]) => { const m = meilleur(i), l = conditions(i, j).filter(x => x[1] !== true).map(x => x[0]); return `<li><div><a href="${lieu(i)}"><b>${esc(joli(i))}</b></a><small>${esc(t)}${l.length ? ` Demande : ${esc(l.join(', '))}.` : ''}</small><small>D'après : ${sources(s.split(' '))}</small></div><b>${m ? plein(m.c) : 'Prix inconnu'}</b></li>`; }).join('')}</ul>
      <h2>À savoir</h2><ul class="origines"><li><b>Conseils à vérifier :</b> ces stuffs viennent de guides lus le 25 décembre 2026. Aucun joueur ne les a encore relus pour ce site. Quand les guides se contredisent, la fiche le dit.</li>
      <li><b>Budget :</b> la page part du stuff le plus simple, puis achète à chaque fois l'amélioration la moins chère par pièce. Cette règle est notre choix : garde tes coins si tu vises une pièce précise.</li>
      <li><b>Prix :</b> objet nu, au moyen le moins cher, craft compris. Enchantements, livres, gemmes et reforges ne sont pas comptés.</li>
      <li><b>Conditions :</b> elles viennent de l'API d'Hypixel, relevée le ${window.DONJONS.date.split('-').reverse().join('/')}. Laisse un niveau vide si tu ne le connais pas : la page te dira quoi vérifier.</li>
      <li><b>Sources :</b><ul>${Object.values(K.sources).map(s => `<li><a href="${s[1]}">${esc(s[0])}</a>, ${s[2]}</li>`).join('')}</ul></li></ul>`;
  }

  $('classes').addEventListener('click', ev => { const b = ev.target.closest('[data-classe]'); if (!b) return; classe = b.dataset.classe; memoire.ecrire('donjons-classe', classe); rendu(); $('classes').querySelector(`[data-classe="${classe}"]`).focus(); });
  $('res').addEventListener('change', ev => {
    const p = ev.target.dataset.p; if (!p) return;
    if (ev.target.checked) possede.add(p); else possede.delete(p);
    memoire.ecrire('donjons-pieces', [...possede]); rendu();
    $('res').querySelector(`[data-p="${CSS.escape(p)}"]`)?.focus({ preventScroll: true });
  });
  $('res').addEventListener('toggle', ev => { const k = ev.target.dataset?.d; if (k) ouverts[ev.target.open ? 'add' : 'delete'](k); }, true);
  $('d-form').addEventListener('submit', ev => ev.preventDefault());
  souvenir('donjons', ['etage', 'budget', 'cata', 'combat', 'fini', 'zombie', 'enderman', 'etoiles'], rendu);
  Prix.suivre(() => { vider(); rendu(); });
}
