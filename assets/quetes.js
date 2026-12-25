{
  const J = window.JEU, Q = window.QUETES, DOM = { debuts: 'Débuts et Hub', minage: 'Minage', agriculture: 'Agriculture', peche: 'Pêche', foraging: 'Foraging', combat: 'Combat', factions: 'Factions (Crimson Isle)', rift: 'Rift' };
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Tout est ramené à une liste de groupes ; k est la clé de progression.
  const journal = Q.journal.map(q => ({ ...q, k: 'j:' + q.id }));
  const groupes = [
    ...window.CHAPITRES.flatMap(c => c.ch.map((x, n) => ({ id: `${c.id}-${n + 1}`, d: c.d, titre: c.nom, sous: n ? '' : c.but, guide: c.guide, nom: `${c.nom}, chapitre ${n + 1}`, gain: x.gain, t: x.t.map(([nom, aide]) => ({ nom, aide, k: `c:${c.id}:${n + 1}:${slug(nom)}` })) }))),
    ...window.RIFT.map(z => ({ id: 'rift-' + z.id, d: 'rift', titre: 'Guide du Rift', nom: z.nom, t: z.t.map(([nom, aide, pnj, tc]) => ({ nom, aide: aide + (tc ? ' Mène à un timecharm.' : ''), pnj, k: `r:${z.id}:${slug(nom)}` })) })),
  ];
  const fait = new Set(memoire.lire('quetes', [])), ouverts = new Set();
  const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const O = window.OBJETS, R = window.REPERES, nomObj = i => esc(O[i]?.n || J.noms[i] || i), duree = s => s < 60 ? `${s} s` : s < 3600 ? `${s / 60} min` : `${s / 3600} h`;
  const lieu = n => window.LIEUX[n] || window.PNJ[n], pnjNom = n => esc(n.replace(/ \((Rift|visiteur)\)$/, ''));
  // Une ligne « où aller » : nom, île et coordonnées.
  function ou(n) {
    const [nom, p] = Array.isArray(n) ? [n[0], n.slice(1)] : [n, lieu(n)];
    return `<li><b>${pnjNom(nom)}</b>${!p ? '<small>Coordonnées inconnues</small>' : typeof p === 'string' ? `<small>${esc(p[0].toUpperCase() + p.slice(1))}</small>` : `<small>${esc(p[3])}</small><span class="xyz">X ${Math.floor(p[0])}, Y ${Math.floor(p[1])}, Z ${Math.floor(p[2])}</span>`}</li>`;
  }
  const lieux = (l, titre = 'Où aller') => l.length ? `<div class="bloc"><h3>${titre}</h3><ul>${[...new Set(l)].map(ou).join('')}</ul></div>` : '';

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
    return `, soit environ ${coins(connus.reduce((a, x) => a + x[1], 0))} coins${sans.length ? ` sans compter : ${sans.map(x => nomObj(x[0])).join(', ')}` : ''}`;
  }
  function sources(i, ici) {
    const o = O[i] || {}, h = [], parPrix = new Map();
    let v = o.v || [];
    if (v.some(x => ici.includes(x[0]))) v = v.filter(x => ici.includes(x[0]));
    for (const [n, c, q] of v) { const k = `${quantites(c)}${q > 1 ? ` les ${q}` : ''}${estime(c)}`; parPrix.set(k, [...(parPrix.get(k) || []), n]); }
    for (const [k, n] of parPrix) h.push(`<p>Prix chez ${n.map(pnjNom).join(', ')} : <b>${k}</b></p>${n.filter(x => !ici.includes(x)).length ? `<ul>${n.filter(x => !ici.includes(x)).map(ou).join('')}</ul>` : ''}`);
    if (o.k) h.push(`<p>Chez Kat, à partir de ${nomObj(o.k[0])} : <b>${quantites({ ...(o.k[1] ? { SKYBLOCK_COIN: o.k[1] } : {}), ...o.k[3] })}</b>, ${duree(o.k[2])} d'attente</p>`);
    for (const r of (o.r || []).slice(0, 2)) h.push(`<p>${r.f ? `À forger (${duree(r.f)})` : 'À fabriquer'} : <b>${quantites(r.i)}</b>${estime(r.i)}${o.req ? `. Demande : ${esc(o.req)}` : ''}</p>`);
    const b = Calc.acheter(Prix.p, i, 1, 'direct');
    if (b) h.push(`<p>Au bazar : <b>environ ${coins(b.cout)} coins</b></p>`);
    return h.join('') || "<p>Ni prix ni recette dans nos sources.</p>";
  }
  function equipement(r, ici) {
    if (!r.i?.length) return '';
    const g = new Map();
    for (const i of r.i) { const s = sources(i, ici); g.set(s, [...(g.get(s) || []), i]); }
    const c = r.i.map(i => coute(i, 1)), total = !r.ou && r.i.length > 3 && c.every(x => x !== null) ? `<p>Le tout : <b>environ ${coins(c.reduce((a, x) => a + x, 0))} coins</b></p>` : '';
    return `<div class="bloc"><h3>${r.ou ? 'Un seul suffit' : r.i.length > 1 ? 'Objets utiles' : 'Objet utile'}</h3>${[...g].map(([s, l]) => `<div class="objet"><b class="nom">${l.map(nomObj).join(', ')}${l.length > 1 ? ' (prix pour un)' : ''}</b>${s}</div>`).join('')}${total}</div>`;
  }
  const reperes = (r, l) => r || l.length ? `${r?.n ? `<p>${esc(r.n)}</p>` : ''}${lieux([...l, ...(r?.l || [])])}${equipement(r || {}, [...l, ...(r?.l || [])])}` : '';
  $('dom').innerHTML = Object.keys(DOM).map(d => `<option value="${d}"></option>`).join('');

  const actives = journal.filter(q => !q.retiree), duCamp = q => !q.branche || !$('camp').value || q.branche === $('camp').value;
  const cles = d => [...actives.filter(q => (!d || q.d === d) && duCamp(q)).map(q => q.k), ...groupes.filter(g => !d || g.d === d).flatMap(g => g.t.map(t => t.k))];
  const compte = d => { const l = cles(d); return `${l.filter(k => fait.has(k)).length}/${l.length}`; };
  const prete = q => !q.avant || fait.has('j:' + q.avant);

  function objets(q) {
    const l = Object.entries(q.items).map(([i, n]) => ({ i, n, c: coute(i, n) })), sans = l.filter(x => x.c === null);
    return `${l.map(x => `${nf.format(x.n)} ${esc(J.noms[x.i])}`).join(', ')}<small>${sans.length === l.length ? 'Prix inconnu' : `Environ ${coins(l.reduce((a, x) => a + (x.c || 0), 0))} coins${sans.length ? `, sans compter : ${sans.map(x => esc(J.noms[x.i])).join(', ')}` : ''}`}</small>`;
  }
  function quete(q) {
    const f = fait.has(q.k), av = q.avant && journal.find(x => x.id === q.avant), ligne = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : '';
    return `<div class="quete" id="${q.id}"><label><input type="checkbox" data-k="${q.k}" aria-label="${esc(q.nom)} terminée"${f ? ' checked' : ''}></label><details data-o="${q.id}"${ouverts.has(q.id) ? ' open' : ''}><summary><span class="${f ? 'fait' : ''}">${esc(q.nom)}</span><small>${esc(q.ou)}${q.branche ? `, camp ${q.branche}` : ''}</small></summary><div class="corps">
${q.retiree ? `<p class="alerte">${esc(q.retiree)}</p>` : ''}${q.vieux ? "<p class=\"alerte\">Le wiki signale les quêtes de minage comme dépassées depuis la refonte des mines : certains lieux ou étapes ont pu changer.</p>" : ''}${q.flou ? '<p class="alerte">Le wiki manque de détails sur cette quête : certaines étapes ou récompenses sont incomplètes.</p>' : ''}
<ol>${q.etapes.map(e => `<li>${esc(e)}</li>`).join('')}</ol>${reperes(R['q:' + q.id], q.pnj || [])}<dl>${ligne('À apporter', q.items && objets(q))}${ligne('Avant', av && `<a href="#${av.id}">${esc(av.nom)}</a>`)}${ligne('Condition', q.cond && esc(q.cond))}${ligne('Récompenses', q.gain && esc(q.gain))}${ligne('Outil', q.lien && `<a href="${q.lien[0]}">${esc(q.lien[1])}</a>`)}</dl></div></details></div>`;
  }
  function groupe(g, t, ouvrir) {
    return `<details class="chap" id="${g.id}" data-o="${g.id}"${ouvrir || ouverts.has(g.id) ? ' open' : ''}><summary>${esc(g.nom)}<small>${g.t.filter(x => fait.has(x.k)).length}/${g.t.length} faits${g.gain ? `. Récompense : ${esc(g.gain)}` : ''}</small></summary><ul class="taches">${t.map(x => `<li><label><input type="checkbox" data-k="${esc(x.k)}"${fait.has(x.k) ? ' checked' : ''}><span class="${fait.has(x.k) ? 'fait' : ''}">${esc(x.nom)}</span></label><div class="corps"><p>${esc(x.aide)}</p>${fait.has(x.k) ? '' : reperes(R[x.nom], x.pnj ? [x.pnj] : [])}</div></li>`).join('')}</ul></details>`;
  }
  let visee = null;
  const ligne = k => document.querySelector(`#res [data-k="${CSS.escape(k)}"]`)?.closest('li');
  function rendu() {
    const d = $('dom').value, q = sansAccent($('q').value.trim()), cache = $('cache').checked, montre = k => !cache || !fait.has(k);
    [...$('dom').options].forEach(o => { o.textContent = `${DOM[o.value]} (${compte(o.value)})`; });
    $('l-camp').style.display = d === 'factions' ? '' : 'none';
    $('c-dom').textContent = compte(d); $('n-dom').textContent = 'dans ce domaine'; $('c-tot').textContent = compte(); memoire.resumer({ quetes: compte().split('/').map(Number) });
    const jd = actives.filter(x => x.d === d && duCamp(x)), s = jd.find(x => !fait.has(x.k) && prete(x)), gs = groupes.find(g => g.d === d && g.t.some(t => !fait.has(t.k))), ts = gs?.t.find(t => !fait.has(t.k));
    $('suiv').innerHTML = s ? `À faire maintenant<b class="co">${esc(s.nom)}</b>${esc(s.ou)}<div class="actions"><a class="bouton" href="#${s.id}">Voir les étapes</a></div>` : ts ? `À faire maintenant<b class="co">${esc(ts.nom)}</b>${esc(gs.nom)}<div class="actions"><a class="bouton" href="#${gs.id}">Voir la tâche</a></div>` : 'Domaine terminé.';
    const cherche = x => sansAccent(JSON.stringify(x)).includes(q);
    const jl = (q ? journal.filter(x => cherche([x.nom, x.ou, x.pnj, x.etapes, x.gain, Object.keys(x.items || {}).map(i => J.noms[i])])) : jd).filter(x => montre(x.k));
    const parties = jl.filter(x => x.retiree), vives = jl.filter(x => !x.retiree), vieilles = q ? parties : journal.filter(x => x.d === d && x.retiree);
    let h = vives.length ? `<h2>${q ? 'Journal de quêtes' : d === 'factions' ? 'Histoire de la Crimson Isle' : 'Journal de quêtes'}</h2>${vives.map(quete).join('')}` : '', titre = '';
    for (const g of groupes) {
      if (!q && g.d !== d) continue;
      const t = g.t.filter(x => montre(x.k) && (!q || cherche([x.nom, x.aide, x.pnj, g.nom, R[x.nom]?.l, (R[x.nom]?.i || []).map(nomObj)])));
      if (!t.length) continue;
      if (g.titre !== titre) { titre = g.titre; h += `<h2>${g.d === 'rift' ? '' : 'Chapters : '}${esc(titre)}</h2>${g.sous ? `<p>${esc(g.sous)}</p>${lieux([g.guide], 'Ton guide')}` : ''}`; }
      h += groupe(g, t, !!q || g === gs);
    }
    if (vieilles.length) h += `<details class="chap" data-o="retirees"${q || ouverts.has('retirees') ? ' open' : ''}><summary>Quêtes retirées du jeu<small>Elles ne comptent plus dans ta progression</small></summary>${vieilles.map(quete).join('')}</details>`;
    $('res').innerHTML = h || (q ? '<p>Rien ne correspond à cette recherche.</p>' : '<p>Tout est fait ici.</p>');
    if (visee) ligne(visee)?.classList.add('visee');
  }
  $('res').addEventListener('change', e => {
    const k = e.target.dataset.k; if (!k) return;
    e.target.checked ? fait.add(k) : fait.delete(k); memoire.ecrire('quetes', [...fait]);
    rendu(); document.querySelector(`#res [data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  });
  $('res').addEventListener('toggle', e => { const o = e.target.dataset?.o; if (o) ouverts[e.target.open ? 'add' : 'delete'](o); }, true);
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
  $('source').innerHTML = `Étapes et récompenses résumées d'après le <a href="${Q.wiki}Quests">Hypixel SkyBlock Wiki</a> (pages <a href="${Q.wiki}Quests">Quests</a>, <a href="${Q.wiki}Chapters">Chapters</a> et <a href="${Q.wiki}Rift_Guide">Rift Guide</a>), consulté le ${Q.consulte.split('-').reverse().join('/')}. Les coordonnées, vendeurs et recettes viennent de NotEnoughUpdates-REPO et du wiki. Aucune étape n'a encore été vérifiée en jeu.`;
  souvenir('quetes.vue', ['dom', 'camp', 'cache'], rendu);
  $('q').addEventListener('input', rendu);
  Prix.suivre(() => { rendu(); dispatchEvent(new Event('prix')); }, false);
  window.Guide = { ou, lieux, coute, nomObj, quantites, sources };
  document.dispatchEvent(new Event('guide'));
  viser();
  addEventListener('partie', viser);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) viser(); });
}
