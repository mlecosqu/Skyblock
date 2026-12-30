{
  const J = window.JEU, Q = window.QUETES, DOM = { debuts: L('Débuts et Hub', 'Early game and Hub'), minage: L('Minage', 'Mining'), agriculture: L('Agriculture', 'Farming'), peche: L('Pêche', 'Fishing'), foraging: 'Foraging', combat: 'Combat', factions: 'Factions (Crimson Isle)', rift: 'Rift' };
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Tout est ramené à une liste de groupes ; k est la clé de progression.
  const journal = Q.journal.map(q => ({ ...q, k: 'j:' + q.id }));
  const groupes = [
    ...window.CHAPITRES.flatMap(c => c.ch.map((x, n) => ({ id: `${c.id}-${n + 1}`, ile: c.id, n: n + 1, d: c.d, titre: c.nom, sous: n ? '' : c.but, guide: c.guide, src: c.src, lu: c.lu, nom: `${c.nom}, ${L('chapitre', 'chapter')} ${n + 1}`, gain: x.gain, t: x.t.map(([nom, aide]) => ({ nom, aide, k: `c:${c.id}:${n + 1}:${slug(nom)}` })) }))),
    ...window.RIFT.map(z => ({ id: 'rift-' + z.id, d: 'rift', titre: L('Guide du Rift', 'Rift Guide'), nom: z.nom, t: z.t.map(([nom, aide, pnj, tc]) => ({ nom, aide: aide + (tc ? L(' Mène à un timecharm.', ' Leads to a timecharm.') : ''), pnj, k: `r:${z.id}:${slug(nom)}` })) })),
  ];
  const fait = new Set(memoire.lire('quetes', [])), ouverts = new Set();
  const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const O = window.OBJETS, R = window.REPERES, nomObj = i => esc(O[i]?.n || J.noms[i] || i), duree = s => s < 60 ? `${s} s` : s < 3600 ? `${s / 60} min` : `${s / 3600} h`;
  const lieu = n => window.LIEUX[n] || window.PNJ[n], nomPnj = n => n.replace(/ \((Rift|visiteur)\)$/, '').replace('Colosseum du Rift', L('Colosseum du Rift', 'Rift Colosseum')).replace('(arrivée)', L('(arrivée)', '(arrival)')), pnjNom = n => esc(nomPnj(n));
  const leJour = d => EN ? new Date(d + 'T12:00').toLocaleDateString('en-US', { dateStyle: 'long' }) : d.split('-').reverse().join('/');
  // Une ligne « où aller » : nom, île et coordonnées.
  function ou(n) {
    const [nom, p] = Array.isArray(n) ? [n[0], n.slice(1)] : [n, lieu(n)];
    return `<li><b>${pnjNom(nom)}</b>${!p ? `<small>${L('Coordonnées inconnues', 'Unknown coordinates')}</small>` : typeof p === 'string' ? `<small>${esc(p[0].toUpperCase() + p.slice(1))}</small>` : `<small>${esc(p[3])}</small>${Lieux.lien(p[3], p.slice(0, 3), nom, `X ${Math.floor(p[0])}, Y ${Math.floor(p[1])}, Z ${Math.floor(p[2])}`)}`}</li>`;
  }
  const lieux = (l, titre = L('Où aller', 'Where to go')) => l.length ? `<div class="bloc"><h3>${titre}</h3><ul>${[...new Set(l)].map(ou).join('')}</ul></div>` : '';

  // Recettes et vendeurs des objets de quête, ajoutés à ceux des autres pages pour estimer un coût.
  const jeu = { recettes: { ...J.recettes }, pnj: { ...J.pnj } };
  for (const [i, o] of Object.entries(O)) {
    if (o.r) jeu.recettes[i] ??= o.r;
    for (const [, c, n] of o.v || []) if (Object.keys(c).join() === 'SKYBLOCK_COIN') jeu.pnj[i] = Math.min(jeu.pnj[i] ?? Infinity, c.SKYBLOCK_COIN / n);
  }
  const coute = (i, q) => i === 'SKYBLOCK_COIN' ? q : Calc.obtenir({ P: Prix.p, J: jeu, mode: 'direct', craft: true }, i, q).cout;
  const quantites = c => Object.entries(c).map(([i, q]) => `${nf.format(q)} ${nomObj(i)}`).join(', ');
  function estime(c) {
    const l = Object.entries(c).map(([i, q]) => [i, coute(i, q)]), connus = l.filter(x => x[1] !== null), sans = l.filter(x => x[1] === null);
    if (!connus.length || (l.length === 1 && c.SKYBLOCK_COIN)) return '';
    return `${L(', soit environ', ', about')} ${coins(connus.reduce((a, x) => a + x[1], 0))} coins${sans.length ? ` ${L('sans compter :', 'not counting:')} ${sans.map(x => nomObj(x[0])).join(', ')}` : ''}`;
  }
  function sources(i, ici) {
    const o = O[i] || {}, h = [], parPrix = new Map();
    let v = o.v || [];
    if (v.some(x => ici.includes(x[0]))) v = v.filter(x => ici.includes(x[0]));
    for (const [n, c, q] of v) { const k = `${quantites(c)}${q > 1 ? L(` les ${q}`, ` for ${q}`) : ''}${estime(c)}`; parPrix.set(k, [...(parPrix.get(k) || []), n]); }
    for (const [k, n] of parPrix) h.push(`<p>${L('Prix chez', 'Price at')} ${n.map(pnjNom).join(', ')}${L(' :', ':')} <b>${k}</b></p>${n.filter(x => !ici.includes(x)).length ? `<ul>${n.filter(x => !ici.includes(x)).map(ou).join('')}</ul>` : ''}`);
    if (o.k) h.push(`<p>${L('Chez Kat, à partir de', 'At Kat, from')} ${nomObj(o.k[0])}${L(' :', ':')} <b>${quantites({ ...(o.k[1] ? { SKYBLOCK_COIN: o.k[1] } : {}), ...o.k[3] })}</b>, ${duree(o.k[2])} ${L("d'attente", 'of waiting')}</p>`);
    for (const r of (o.r || []).slice(0, 2)) h.push(`<p>${r.f ? `${L('À forger', 'Forge it')} (${duree(r.f)})` : L('À fabriquer', 'Craft it')}${L(' :', ':')} <b>${quantites(r.i)}</b>${estime(r.i)}${o.req ? `. ${L('Demande :', 'Requires:')} ${esc(o.req)}` : ''}</p>`);
    const b = Calc.acheter(Prix.p, i, 1, 'direct');
    if (b) h.push(`<p>${L('Au bazar :', 'On the Bazaar:')} <b>${L('environ', 'about')} ${coins(b.cout)} coins</b></p>`);
    return h.join('') || `<p>${L('Ni prix ni recette dans nos sources.', 'No price or recipe in our sources.')}</p>`;
  }
  function equipement(r, ici) {
    if (!r.i?.length) return '';
    const g = new Map();
    for (const i of r.i) { const s = sources(i, ici); g.set(s, [...(g.get(s) || []), i]); }
    const c = r.i.map(i => coute(i, 1)), total = !r.ou && r.i.length > 3 && c.every(x => x !== null) ? `<p>${L('Le tout :', 'All of it:')} <b>${L('environ', 'about')} ${coins(c.reduce((a, x) => a + x, 0))} coins</b></p>` : '';
    return `<div class="bloc"><h3>${r.ou ? L('Un seul suffit', 'Only one is needed') : r.i.length > 1 ? L('Objets utiles', 'Useful items') : L('Objet utile', 'Useful item')}</h3>${[...g].map(([s, l]) => `<div class="objet"><b class="nom">${l.map(nomObj).join(', ')}${l.length > 1 ? L(' (prix pour un)', ' (price for one)') : ''}</b>${s}</div>`).join('')}${total}</div>`;
  }
  const reperes = (r, l, q) => r || l.length ? `${r?.n ? `<p>${q?.carte ? Lieux.lier(esc(r.n), q.nom, q.carte) : esc(r.n)}</p>` : ''}${lieux([...l, ...(r?.l || [])])}${r?.c ? `<div class="bloc"><h3>${L('Le chemin à pied', 'The way on foot')}</h3></div><ol>${r.c.slice(1).map(e => `<li>${Lieux.lier(esc(e), r.c[0], r.c[0])}</li>`).join('')}</ol>` : ''}${equipement(r || {}, [...l, ...(r?.l || [])])}` : '';
  $('dom').innerHTML = Object.keys(DOM).map(d => `<option value="${d}">${DOM[d]}</option>`).join('');
  // Personnage et mini-carte d'une quête ouverte.
  function illustrer(d) {
    const q = d.dataset.o && journal.find(x => x.id === d.dataset.o), c = q && d.querySelector('.corps'); if (!c || c.querySelector('.vu')) return;
    // Le premier endroit connu : un personnage de la quête, sinon un lieu.
    const pnj = q.pnj || [], l = [...pnj, ...(R['q:' + q.id]?.l || [])].filter(x => typeof x === 'string'), n = l.find(x => pnj.includes(x) && lieu(x)) || l.find(x => window.PNJ[x]) || l.find(lieu) || pnj[0]; if (!n) return;
    const qui = pnj.includes(n) || window.PNJ[n], z = lieu(n), ile = z && Lieux.CARTES[z[3]], nu = pnjNom(n);
    const h = Perso.cadre(qui ? Perso.pnj(n.replace(/ \(.*\)$/, '')) : '', qui && (window.PNJ[n] ? `<a href="wiki.html#pnj/${encodeURIComponent(n)}">${nu}</a>` : nu), ile ? [ile, z.slice(0, 3), nomPnj(n)] : null); if (h) c.insertAdjacentHTML('afterbegin', h); Perso.cartes(c);
  }

  const actives = journal.filter(q => !q.retiree), duCamp = q => !q.branche || !$('camp').value || q.branche === $('camp').value;
  const cles = d => [...actives.filter(q => (!d || q.d === d) && duCamp(q)).map(q => q.k), ...groupes.filter(g => !d || g.d === d).flatMap(g => g.t.map(t => t.k))];
  const compte = d => { const l = cles(d); return `${l.filter(k => fait.has(k)).length}/${l.length}`; };
  const DESSINS = { debuts: 'BOOK', minage: 'DIAMOND_PICKAXE', agriculture: 'WHEAT', peche: 'FISHING_ROD', foraging: 'IRON_AXE', combat: 'IRON_SWORD', factions: 'BLAZE_ROD', rift: 'ENDER_PEARL' }, domaines = Perso.choisir($('dom-img'), $('dom'), d => Icones.objet(DESSINS[d]), compte, o => DOM[o.value]);
  const prete = q => !q.avant || fait.has('j:' + q.avant);

  function objets(q) {
    const l = Object.entries(q.items).map(([i, n]) => ({ i, n, c: coute(i, n) })), sans = l.filter(x => x.c === null);
    return `${l.map(x => `${nf.format(x.n)} ${esc(J.noms[x.i])}`).join(', ')}<small>${sans.length === l.length ? L('Prix inconnu', 'Unknown price') : `${L('Environ', 'About')} ${coins(l.reduce((a, x) => a + (x.c || 0), 0))} coins${sans.length ? `${L(', sans compter :', ', not counting:')} ${sans.map(x => esc(J.noms[x.i])).join(', ')}` : ''}`}</small>`;
  }
  const suite = (q, l) => `<ol>${l.map(e => `<li>${Lieux.lier(esc(e), q.nom, q.carte)}</li>`).join('')}</ol>`;
  const pagesLues = q => `<p><small>${L('Sources : wiki, pages', 'Sources: wiki, pages')} ${q.src.map(p => `<a href="${Q.wiki}${encodeURIComponent(p)}">${esc(p.replace(/_/g, ' '))}</a>`).join(', ')}${L(', lues le', ', read on')} ${leJour(q.lu)}.</small></p>`;
  function quete(q) {
    const f = fait.has(q.k), av = q.avant && journal.find(x => x.id === q.avant), ligne = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : '';
    return `<div class="quete" id="${q.id}"><label><input type="checkbox" data-k="${q.k}" aria-label="${esc(q.nom)} ${L('terminée', 'done')}"${f ? ' checked' : ''}></label><details data-o="${q.id}"${ouverts.has(q.id) ? ' open' : ''}><summary><span class="${f ? 'fait' : ''}">${esc(q.nom)}</span><small>${esc(q.ou)}${q.branche ? L(`, camp ${q.branche}`, `, ${q.branche} side`) : ''}</small></summary><div class="corps">
${q.retiree ? `<p class="alerte">${esc(q.retiree)}</p>` : ''}${q.vieux ? `<p class="alerte">${L('Le wiki signale les quêtes de minage comme dépassées depuis la refonte des mines : certains lieux ou étapes ont pu changer.', 'The wiki flags the mining quests as outdated since the mines were reworked: some places or steps may have changed.')}</p>` : ''}${q.flou ? `<p class="alerte">${L('Le wiki manque de détails sur cette quête : certaines étapes ou récompenses sont incomplètes.', 'The wiki lacks details about this quest: some steps or rewards are incomplete.')}</p>` : ''}
${q.alias ? `<p>${L('Objectif affiché en jeu :', 'Objective shown in game:')} <b>${esc(q.alias[0])}</b></p>` : ''}${suite(q, q.etapes)}${(q.trajets || []).map((x, i) => { const s = `${suite(q, x.l)}<p><small>${esc(x.n)}</small></p>`, o = `${q.id}/${i}`; return x.l.length > 8 ? `<details class="mod" data-o="${o}"${ouverts.has(o) ? ' open' : ''}><summary>${esc(x.t)}</summary>${s}</details>` : `<div class="bloc"><h3>${esc(x.t)}</h3></div>${s}`; }).join('')}${reperes(R['q:' + q.id], q.pnj || [], q)}<dl>${ligne(L('À apporter', 'To bring'), q.items && objets(q))}${ligne(L('Avant', 'Before'), av && `<a href="#${av.id}">${esc(av.nom)}</a>`)}${ligne(L('Condition', 'Requirement'), q.cond && esc(q.cond))}${ligne(L('Récompenses', 'Rewards'), q.gain && esc(q.gain))}${ligne(L('Outil', 'Tool'), q.lien && `<a href="${q.lien[0]}">${esc(q.lien[1])}</a>`)}</dl>${q.src ? pagesLues(q) : ''}</div></details></div>`;
  }
  function groupe(g, t, ouvrir) {
    return `<details class="chap" id="${g.id}" data-o="${g.id}"${ouvrir || ouverts.has(g.id) ? ' open' : ''}><summary>${esc(g.nom)}<small>${g.t.filter(x => fait.has(x.k)).length}/${g.t.length} ${L('faits', 'done')}${g.gain ? `. ${L('Récompense :', 'Reward:')} ${esc(g.gain)}` : ''}</small></summary><ul class="taches">${t.map(x => `<li><label><input type="checkbox" data-k="${esc(x.k)}"${fait.has(x.k) ? ' checked' : ''}>${window.PNJ[x.pnj] ? `<i class="tete-pnj">${Icones.tete(Figures.personne(x.pnj))}</i>` : ''}<span class="${fait.has(x.k) ? 'fait' : ''}">${esc(x.nom)}</span></label><div class="corps"><p>${Lieux.lier(esc(x.aide), x.nom, g.titre)}</p>${fait.has(x.k) ? '' : reperes(R[x.nom], x.pnj ? [x.pnj] : [])}</div></li>`).join('')}</ul>${g.src ? pagesLues(g) : ''}</details>`;
  }
  // Chapitres déjà finis : un clic coche ce chapitre et ceux d'avant, car le jeu les demande dans l'ordre (wiki, page Chapters). Annulable.
  let dernier = null; // { ile, n, cles } : cases ajoutées par le dernier clic
  const annuler = () => `<p class="finis" role="status">${dernier.n > 1 ? L(`Chapitres 1 à ${dernier.n} cochés.`, `Chapters 1 to ${dernier.n} checked.`) : L('Chapitre 1 coché.', 'Chapter 1 checked.')} <button type="button" data-annuler>${L('Annuler', 'Undo')}</button></p>`;
  function finis(ile) {
    const l = groupes.filter(g => g.ile === ile && g.t.some(t => !fait.has(t.k)));
    return (dernier?.ile === ile ? annuler() : '') + (l.length ? `<div class="finis" role="group" aria-label="${L('Chapitres déjà finis', 'Chapters already done')}"><span>${L('Déjà fini jusqu’au chapitre', 'Already done up to chapter')}</span>${l.map(g => `<button type="button" data-fini="${g.id}" aria-label="${L(`Cocher jusqu’au chapitre ${g.n}`, `Check up to chapter ${g.n}`)}">${g.n}</button>`).join('')}</div>` : '');
  }
  let visee = null;
  const ligne = k => document.querySelector(`#res [data-k="${CSS.escape(k)}"]`)?.closest('li');
  function rendu() {
    const d = $('dom').value, q = sansAccent($('q').value.trim()), cache = $('cache').checked, montre = k => !cache || !fait.has(k);
    [...$('dom').options].forEach(o => { o.textContent = `${DOM[o.value]} (${compte(o.value)})`; }); domaines();
    $('l-camp').style.display = d === 'factions' ? '' : 'none';
    $('c-dom').textContent = compte(d); $('n-dom').textContent = L('dans ce domaine', 'in this area'); $('c-tot').textContent = compte(); memoire.resumer({ quetes: compte().split('/').map(Number) });
    const jd = actives.filter(x => x.d === d && duCamp(x)), s = jd.find(x => !fait.has(x.k) && prete(x)), gs = groupes.find(g => g.d === d && g.t.some(t => !fait.has(t.k))), ts = gs?.t.find(t => !fait.has(t.k));
    $('suiv').innerHTML = s ? `${L('À faire maintenant', 'Do this now')}<b class="co">${esc(s.nom)}</b>${esc(s.ou)}<div class="actions"><a class="bouton" href="#${s.id}">${L('Voir les étapes', 'See the steps')}</a></div>` : ts ? `${L('À faire maintenant', 'Do this now')}<b class="co">${esc(ts.nom)}</b>${esc(gs.nom)}<div class="actions"><a class="bouton" href="#${gs.id}">${L('Voir la tâche', 'See the task')}</a></div>` : L('Domaine terminé.', 'Area complete.');
    const cherche = x => sansAccent(JSON.stringify(x)).includes(q);
    const jl = (q ? journal.filter(x => cherche([x.nom, x.alias, x.ou, x.pnj, x.etapes, x.gain, Object.keys(x.items || {}).map(i => J.noms[i])])) : jd).filter(x => montre(x.k));
    const parties = jl.filter(x => x.retiree), vives = jl.filter(x => !x.retiree), vieilles = q ? parties : journal.filter(x => x.d === d && x.retiree);
    let h = vives.length ? `<h2>${!q && d === 'factions' ? L('Histoire de la Crimson Isle', 'Crimson Isle story') : L('Journal de quêtes', 'Quest log')}</h2>${vives.map(quete).join('')}` : '', titre = '', dit = false;
    for (const g of groupes) {
      if (!q && g.d !== d) continue;
      const t = g.t.filter(x => montre(x.k) && (!q || cherche([x.nom, x.aide, x.pnj, g.nom, R[x.nom]?.l, (R[x.nom]?.i || []).map(nomObj)])));
      if (!t.length) continue;
      if (g.titre !== titre) { titre = g.titre; h += `<h2>${g.d === 'rift' ? '' : L('Chapters : ', 'Chapters: ')}${esc(titre)}</h2>${g.sous ? `<p>${esc(g.sous)}</p>${lieux([g.guide], L('Ton guide', 'Your guide'))}` : ''}${g.ile && !q ? finis(g.ile) : ''}`; if (g.ile === dernier?.ile && !q) dit = true; }
      h += groupe(g, t, !!q || g === gs);
    }
    if (vieilles.length) h += `<details class="chap" data-o="retirees"${q || ouverts.has('retirees') ? ' open' : ''}><summary>${L('Quêtes retirées du jeu', 'Quests removed from the game')}<small>${L('Elles ne comptent plus dans ta progression', 'They no longer count toward your progress')}</small></summary>${vieilles.map(quete).join('')}</details>`;
    if (dernier && !dit) h = annuler() + h; // île entièrement finie et masquée
    $('res').innerHTML = h || (q ? `<p>${L('Rien ne correspond à cette recherche.', 'Nothing matches this search.')}</p>` : `<p>${L('Tout est fait ici.', 'Everything is done here.')}</p>`);
    document.querySelectorAll('#res .quete details[open]').forEach(illustrer);
    if (visee) ligne(visee)?.classList.add('visee');
  }
  $('res').addEventListener('change', e => {
    const k = e.target.dataset.k; if (!k) return;
    e.target.checked ? fait.add(k) : fait.delete(k); dernier = null; memoire.ecrire('quetes', [...fait]);
    rendu(); document.querySelector(`#res [data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  });
  $('res').addEventListener('click', e => {
    const b = e.target.closest('[data-fini]');
    if (b) { const v = groupes.find(g => g.id === b.dataset.fini), cles = groupes.filter(g => g.ile === v.ile && g.n <= v.n).flatMap(g => g.t.map(t => t.k)).filter(k => !fait.has(k)); dernier = { ile: v.ile, n: v.n, cles }; cles.forEach(k => fait.add(k)); }
    else if (e.target.closest('[data-annuler]')) { dernier.cles.forEach(k => fait.delete(k)); dernier = null; } else return;
    memoire.ecrire('quetes', [...fait]); rendu(); $('res').querySelector('[data-annuler], [data-fini]')?.focus({ preventScroll: true });
  });
  $('res').addEventListener('toggle', e => { const o = e.target.dataset?.o; if (o) ouverts[e.target.open ? 'add' : 'delete'](o); if (e.target.open && e.target.closest('.quete')) illustrer(e.target); }, true);
  // Un lien comme quetes.html#rift-wyld-woods/2 vise une tâche précise, surlignée ; quetes.html#into-the-woods ouvre directement la quête.
  function viser() {
    const [id, n] = location.hash.slice(1).split('/'), x = $('p-quetes').hidden ? null : journal.find(q => q.id === id) || groupes.find(g => g.id === id);
    visee = x?.t?.[n - 1]?.k || null;
    if (!x) return;
    $('q').value = ''; $('dom').value = x.d; ouverts.add(id); if (x.retiree) ouverts.add('retirees');
    if (x.branche && $('camp').value && $('camp').value !== x.branche) $('camp').value = '';
    if (x.k && fait.has(x.k)) $('cache').checked = false;
    const t = x.t?.[n - 1];
    if (t && fait.has(t.k)) $('cache').checked = false;
    rendu();
    const li = visee && ligne(visee);
    if (li) { li.scrollIntoView({ block: 'center' }); } else $(id)?.scrollIntoView();
  }
  $('source').innerHTML = `${L("Étapes et récompenses résumées d'après le", 'Steps and rewards summarized from the')} <a href="${Q.wiki}Quests">Hypixel SkyBlock Wiki</a> (pages <a href="${Q.wiki}Quests">Quests</a>, <a href="${Q.wiki}Chapters">Chapters</a> ${L('et', 'and')} <a href="${Q.wiki}Rift_Guide">Rift Guide</a>), ${L('consulté le', 'read on')} ${leJour(Q.consulte)}. ${L("Les coordonnées, vendeurs et recettes viennent de NotEnoughUpdates-REPO et du wiki. Aucune étape n'a encore été vérifiée en jeu.", 'Coordinates, sellers and recipes come from NotEnoughUpdates-REPO and the wiki. No step has been checked in game yet.')}`;
  // D'où viennent les cases : le profil lu dans Mon parcours, ou l'invitation à le lire.
  if (SERVEUR) { const g = memoire.lire('profil', null), n = g?.r?.quetes, lien = t => `<a href="parcours.html">${t}</a>`; $('du-profil').innerHTML = n ? `${L(`${nf.format(n.n)} cases reconnues dans ton profil, lu le`, `${nf.format(n.n)} boxes recognized in your profile, read on`)} ${new Date(g.t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' })}. ${L("Hypixel ne donne pas tout : coche le reste à la main.", 'Hypixel does not give everything: check the rest by hand.')} ${lien(L('Actualiser', 'Refresh'))}` : `${lien(L('Lis ton profil', 'Read your profile'))} ${L('pour cocher les quêtes déjà faites.', 'to check the quests you have done.')}`; $('du-profil').hidden = false; }
  souvenir('quetes.vue', ['dom', 'camp', 'cache'], () => { dernier = null; rendu(); });
  $('q').addEventListener('input', rendu);
  Prix.suivre(() => { rendu(); dispatchEvent(new Event('prix')); }, false);
  window.Guide = { ou, lieux, coute, nomObj, quantites, sources };
  document.dispatchEvent(new Event('guide'));
  viser();
  addEventListener('partie', viser);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) viser(); });
}
