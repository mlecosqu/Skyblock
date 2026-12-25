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
  const pos = n => { const p = window.PNJ[n]; return p ? ` <small>X ${p[0]}, Y ${p[1]}, Z ${p[2]} (${esc(p[3])})</small>` : ''; };
  const pnjNom = n => esc(n.replace(/ \((Rift|visiteur)\)$/, ''));
  $('dom').innerHTML = Object.keys(DOM).map(d => `<option value="${d}"></option>`).join('');

  const duCamp = q => !q.branche || !$('camp').value || q.branche === $('camp').value;
  const cles = d => [...journal.filter(q => (!d || q.d === d) && duCamp(q)).map(q => q.k), ...groupes.filter(g => !d || g.d === d).flatMap(g => g.t.map(t => t.k))];
  const compte = d => { const l = cles(d); return `${l.filter(k => fait.has(k)).length}/${l.length}`; };
  const prete = q => !q.avant || fait.has('j:' + q.avant);

  function objets(q) {
    const l = Object.entries(q.items).map(([i, n]) => ({ i, n, c: Calc.acheter(Prix.p, i, n, 'direct')?.cout ?? null })), sans = l.filter(x => x.c === null);
    return `${l.map(x => `${nf.format(x.n)} ${esc(J.noms[x.i])}`).join(', ')}<small>${sans.length === l.length ? 'Prix inconnu au bazar' : `Environ ${coins(l.reduce((a, x) => a + (x.c || 0), 0))} coins au bazar${sans.length ? `, sans compter : ${sans.map(x => esc(J.noms[x.i])).join(', ')}` : ''}`}</small>`;
  }
  function quete(q) {
    const f = fait.has(q.k), av = q.avant && journal.find(x => x.id === q.avant), ligne = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : '';
    return `<div class="quete" id="${q.id}"><label><input type="checkbox" data-k="${q.k}" aria-label="${esc(q.nom)} terminée"${f ? ' checked' : ''}></label><details data-o="${q.id}"${ouverts.has(q.id) ? ' open' : ''}><summary><span class="${f ? 'fait' : ''}">${esc(q.nom)}</span><small>${esc(q.ou)}${q.branche ? `, camp ${q.branche}` : ''}</small></summary><div class="corps">
${q.vieux ? "<p class=\"alerte\">Le wiki signale les quêtes de minage comme dépassées depuis la refonte des mines : certains lieux ou étapes ont pu changer.</p>" : ''}${q.flou ? '<p class="alerte">Le wiki manque de détails sur cette quête : certaines étapes ou récompenses sont incomplètes.</p>' : ''}
<ol>${q.etapes.map(e => `<li>${esc(e)}</li>`).join('')}</ol><dl>${ligne('À apporter', q.items && objets(q))}${ligne('PNJ', q.pnj?.map(n => pnjNom(n) + pos(n)).join('<br>'))}${ligne('Avant', av && `<a href="#${av.id}">${esc(av.nom)}</a>`)}${ligne('Condition', q.cond && esc(q.cond))}${ligne('Récompenses', q.gain && esc(q.gain))}${ligne('Outil', q.lien && `<a href="${q.lien[0]}">${esc(q.lien[1])}</a>`)}</dl></div></details></div>`;
  }
  function groupe(g, t, ouvrir) {
    return `<details class="chap" id="${g.id}" data-o="${g.id}"${ouvrir || ouverts.has(g.id) ? ' open' : ''}><summary>${esc(g.nom)}<small>${g.t.filter(x => fait.has(x.k)).length}/${g.t.length} faits${g.gain ? `. Récompense : ${esc(g.gain)}` : ''}</small></summary><ul class="taches">${t.map(x => `<li><label><input type="checkbox" data-k="${esc(x.k)}"${fait.has(x.k) ? ' checked' : ''}><span><span class="${fait.has(x.k) ? 'fait' : ''}">${esc(x.nom)}</span><small>${esc(x.aide)}</small>${x.pnj ? pos(x.pnj) && `<small>${pnjNom(x.pnj)} :</small>${pos(x.pnj)}` : ''}</span></label></li>`).join('')}</ul></details>`;
  }
  function rendu() {
    const d = $('dom').value, q = sansAccent($('q').value.trim()), cache = $('cache').checked, montre = k => !cache || !fait.has(k);
    [...$('dom').options].forEach(o => { o.textContent = `${DOM[o.value]} (${compte(o.value)})`; });
    $('l-camp').style.display = d === 'factions' ? '' : 'none';
    $('c-dom').textContent = compte(d); $('n-dom').textContent = 'dans ce domaine'; $('c-tot').textContent = compte();
    const jd = journal.filter(x => x.d === d && duCamp(x)), s = jd.find(x => !fait.has(x.k) && prete(x)), gs = groupes.find(g => g.d === d && g.t.some(t => !fait.has(t.k))), ts = gs?.t.find(t => !fait.has(t.k));
    $('suiv').innerHTML = s ? `À faire maintenant<b class="co">${esc(s.nom)}</b>${esc(s.ou)}<div class="actions"><a class="bouton" href="#${s.id}">Voir les étapes</a></div>` : ts ? `À faire maintenant<b class="co">${esc(ts.nom)}</b>${esc(gs.nom)}<div class="actions"><a class="bouton" href="#${gs.id}">Voir la tâche</a></div>` : 'Domaine terminé.';
    const cherche = x => sansAccent(JSON.stringify(x)).includes(q);
    const jl = (q ? journal.filter(x => cherche([x.nom, x.ou, x.pnj, x.etapes, x.gain, Object.keys(x.items || {}).map(i => J.noms[i])])) : jd).filter(x => montre(x.k));
    let h = jl.length ? `<h2>${q ? 'Journal de quêtes' : d === 'factions' ? 'Histoire de la Crimson Isle' : 'Journal de quêtes'}</h2>${jl.map(quete).join('')}` : '', titre = '';
    for (const g of groupes) {
      if (!q && g.d !== d) continue;
      const t = g.t.filter(x => montre(x.k) && (!q || cherche([x.nom, x.aide, x.pnj, g.nom])));
      if (!t.length) continue;
      if (g.titre !== titre) { titre = g.titre; h += `<h2>${g.d === 'rift' ? '' : 'Chapters : '}${esc(titre)}</h2>${g.sous ? `<p>${esc(g.sous)} Guide : ${esc(g.guide)}${pos(g.guide)}</p>` : ''}`; }
      h += groupe(g, t, !!q || g === gs);
    }
    $('res').innerHTML = h || (q ? '<p>Rien ne correspond à cette recherche.</p>' : '<p>Tout est fait ici.</p>');
  }
  $('res').addEventListener('change', e => {
    const k = e.target.dataset.k; if (!k) return;
    e.target.checked ? fait.add(k) : fait.delete(k); memoire.ecrire('quetes', [...fait]);
    rendu(); document.querySelector(`#res [data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  });
  $('res').addEventListener('toggle', e => { const o = e.target.dataset?.o; if (o) ouverts[e.target.open ? 'add' : 'delete'](o); }, true);
  // Un lien comme quetes.html#into-the-woods ouvre directement la quête.
  function viser() {
    const id = location.hash.slice(1), x = journal.find(q => q.id === id) || groupes.find(g => g.id === id);
    if (!x) return;
    $('q').value = ''; $('dom').value = x.d; ouverts.add(id);
    if (x.branche && $('camp').value && $('camp').value !== x.branche) $('camp').value = '';
    if (x.k && fait.has(x.k)) $('cache').checked = false;
    rendu(); $(id)?.scrollIntoView();
  }
  $('source').innerHTML = `Étapes et récompenses résumées d'après le <a href="${Q.wiki}Quests">Hypixel SkyBlock Wiki</a> (pages <a href="${Q.wiki}Quests">Quests</a>, <a href="${Q.wiki}Chapters">Chapters</a> et <a href="${Q.wiki}Rift_Guide">Rift Guide</a>), consulté le ${Q.consulte.split('-').reverse().join('/')}. Les coordonnées viennent de NotEnoughUpdates-REPO. Aucune étape n'a encore été vérifiée en jeu.`;
  souvenir('quetes.vue', ['dom', 'camp', 'cache'], rendu);
  $('q').addEventListener('input', rendu);
  Prix.suivre(rendu, false);
  viser();
  addEventListener('hashchange', viser);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) viser(); });
}
