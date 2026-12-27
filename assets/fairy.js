{
  const F = window.FAIRY, iles = F.iles, hors = window.FAIRY_HORS.flatMap(g => g[1]), surCarte = iles.reduce((a, i) => a + i.souls.length, 0), total = surCarte + hors.length, trouvees = new Set(memoire.lire('fairy', []));
  iles.forEach(i => Object.assign(i, POINTS[i.id]));
  const cle = (i, s) => i.id + ':' + s.join(','), ordre = {}, NS = 'http://www.w3.org/2000/svg';
  let choix = null, long = false, pas = -1, repere = null; // repere : lieu demandé par l'adresse, { ile, p, n }
  // Chemin affiché : depuis le warp le plus proche, ou depuis le warp principal si « long ».
  // Avec « mes warps », un warp non débloqué laisse la place au warp principal.
  const voyage = w => window.VOYAGES.find(v => '/warp ' + v.w === ALIAS(w)), ALIAS = w => w === '/warp spring' ? '/warp springs' : w;
  const acquis = () => new Set(memoire.lire('collections', []));
  const possede = w => { const v = voyage(w); return v ? acquis().has('v:' + v.id) : w !== '/warp carnival'; };
  const route = (i, s) => { const c = s && CHEMINS[cle(i, s)]; return c && c[c[1] && long !== ($('miens').checked && !possede(c[0][0])) ? 1 : 0]; };
  $('ile').innerHTML = iles.map(i => `<option value="${esc(i.id)}"></option>`).join('');
  const ile = () => iles.find(i => i.id === $('ile').value) || iles[0];
  const tour = i => ordre[i.id] ??= (MARCHES[i.id].o || Calc.tourneeAPied(MARCHES[i.id], i.souls.map((_, k) => k)).l.map(x => x.j)).map(j => i.souls[j]); // calculé d'avance (scripts/tours.js), sauf fichier resté en mémoire du navigateur
  // Warps utilisables : tous, ou seulement ceux du joueur s'il l'a demandé.
  const utilisable = w => !$('miens').checked || possede(w), marche = (i, l) => Calc.suivreTournee(MARCHES[i.id], l.map(s => i.souls.indexOf(s)), utilisable);
  const NOTES = window.FAIRY_NOTES, LETTRES = { N: L("Pas accessible seulement en marchant, d'après le wiki", 'Cannot be reached just by walking, according to the wiki'), S: L('Demande un saut à réussir (parkour)', 'Requires a jump (parkour)'), P: L('Demande une Ender Pearl, un Grappling Hook ou un parkour', 'Requires an Ender Pearl, a Grappling Hook or a parkour'), T: L('Demande de la TNT', 'Requires TNT'), L: L('Il faut passer par la lave', 'You have to go through lava'), M: L('Entrer coûte 1 000 000 coins', 'Entering costs 1,000,000 coins'), G: L('Il faut placer trois gemmes', 'You have to place three gemstones'), A: L('Position donnée par NotEnoughUpdates et SkyHanni, mais pas par le wiki', 'Position given by NotEnoughUpdates and SkyHanni, but not by the wiki') };
  const trouve = () => iles.reduce((a, x) => a + nb(x), 0) + hors.filter(x => trouvees.has(x[0])).length;
  const nb = i => i.souls.filter(s => trouvees.has(cle(i, s))).length;
  function bascule(k) { trouvees.has(k) ? trouvees.delete(k) : trouvees.add(k); memoire.ecrire('fairy', [...trouvees]); rendu(); }
  // Noms générés en français : départ d'un chemin et portails qui mènent à deux îles.
  const nomme = n => EN ? n.replace("Arrivée sur l'île", 'the arrival point').replace(' et ', ' and ') : n;
  // Vidéos (data/fairy-videos.js) : simples liens, ouverts dans un autre onglet pour garder la carte en place.
  const lienVideo = (u, texte, classe = '') => `<a${classe} href="https://www.youtube.com/${u}" target="_blank" rel="noopener">${texte}</a>`;
  function video(i, s) {
    const V = window.FAIRY_VIDEOS[i.id], b = ' class="bouton"', voir = L('Voir le vrai endroit en vidéo', 'Watch the real place on video');
    if (!V) return `${lienVideo('results?search_query=' + encodeURIComponent(`Hypixel SkyBlock ${i.nom} fairy souls`), L('Chercher sur YouTube', 'Search on YouTube'), b)}<small>${L(`Nous n'avons pas trouvé de vidéo sûre pour ${esc(i.nom)}.`, `We found no reliable video for ${esc(i.nom)}.`)}</small>`;
    const c = s && s.join(','), z = V.zones?.find(z => z.s.includes(c)), t = V.t?.[c] ?? V.debut, n = i.souls.length, par = L(`YouTube, par ${esc(V.a)}${V.d ? `, ${V.d}` : ''}.`, `YouTube, by ${esc(V.a)}${V.d ? `, ${V.d}` : ''}.`);
    const dit = z ? L(`Vidéo de la zone ${esc(z.nom)} : ${z.n} fairy souls, à toi de repérer celle-ci.`, `Video of the ${esc(z.nom)} area: ${z.n} fairy souls, look for this one.`)
      : V.t?.[c] !== undefined ? L("La vidéo s'ouvre vers le bon moment.", 'The video opens around the right moment.')
      : V.p ? L(`Playlist : une vidéo par zone du ${esc(i.nom)}.`, `Playlist: one video per area of the ${esc(i.nom)}.`)
      : L("Vidéo de toute l'île.", 'Video of the whole island.');
    const manque = V.n && V.n < n && !z ? ` ${L(`Elle en montre ${V.n} sur ${n}.`, `It shows ${V.n} of ${n}.`)}` : '';
    return `${lienVideo(z ? 'watch?v=' + z.v : V.p ? 'playlist?list=' + V.p : `watch?v=${V.v}${t ? `&amp;t=${t}s` : ''}`, voir, b)}<small>${dit}${manque} ${par}${V.note && !z ? ' ' + V.note : ''}</small>`;
  }
  // Repères du mod Skyblocker : seulement les fairy souls qui manquent, sauf si l'île est finie. Mêmes numéros que la liste.
  const aCopier = i => { const l = tour(i).map((s, k) => ({ n: k + 1, pos: s, note: NOTES[cle(i, s)]?.[0] })), m = l.filter(x => !trouvees.has(cle(i, x.pos))); return m.length ? m : l; };
  $('b-mod').onclick = e => { const i = ile(); copier(e.target, Skyblocker.texte(i.id, i.nom, aCopier(i))); };
  const co = s => `X ${s[0]}, Y ${s[1]}, Z ${s[2]}`;
  function rendu() {
    const i = ile(), t = tour(i), cache = $('cache').checked;
    // Une fiche a besoin de l'île entière (grottes, hauteurs) : on la termine avant.
    if (relief && (choix || repere) && chargee.split('|')[0] !== i.id) { if (Carte3D.enCours() === i.id) Carte3D.finir(true); else Carte3D.charger(i); chargee = i.id; }
    iles.forEach((x, k) => { $('ile').options[k].textContent = `${x.nom} (${nb(x)}/${x.souls.length})`; });
    $('c-ile').textContent = `${nb(i)}/${t.length}`; $('c-tot').textContent = `${trouve()}/${total}`; memoire.resumer({ fairy: [trouve(), total] });
    const s = t.find(x => cle(i, x) === choix) || t.find(x => !trouvees.has(cle(i, x)));
    const m = aCopier(i), p = m.reduce((a, x) => a + Skyblocker.passages(x.note || '').length, 0);
    $('mod-dit').textContent = L(`${i.nom} : ${m.length} fairy soul${m.length > 1 ? 's' : ''} en rose${p ? `, ${p} passage${p > 1 ? 's' : ''} en jaune (entrée, échelle, mur à exploser)` : ', aucun passage connu'}.${nb(i) && nb(i) < t.length ? ' Celles que tu as cochées ne sont pas copiées.' : ''}`, `${i.nom}: ${m.length} fairy soul${m.length > 1 ? 's' : ''} in pink${p ? `, ${p} waypoint${p > 1 ? 's' : ''} in yellow for the way in (entrance, ladder, wall to blow up)` : ', no known way in'}.${nb(i) && nb(i) < t.length ? ' The ones you checked are not copied.' : ''}`);
    $('video').hidden = !!choix; if (!choix) $('video').innerHTML = `<b>${L('Voir les vrais endroits', 'See the real places')}</b>${video(i)}`;
    if (s && !choix) { $('suiv').innerHTML = `${L('Prochaine : fairy soul n°', 'Next: fairy soul')} ${t.indexOf(s) + 1}<b class="co">${co(s)}</b><div class="actions"><button type="button" class="fort" id="b-voir">${L('Voir sa fiche', 'See its card')}</button></div>`; $('b-voir').onclick = () => choisir(cle(i, s)); }
    else if (!s) $('suiv').textContent = L('Île terminée : tu as trouvé toutes les fairy souls recensées ici.', 'Island complete: you have found every fairy soul listed here.');
    $('suiv').hidden = !!choix; if (repere?.ile !== i.id || choix) repere = null; ficher(i, t, choix && s); if (repere) ficherLieu(i);
    $('liste').innerHTML = t.map((x, n) => { const k = cle(i, x), f = trouvees.has(k); return cache && f ? '' : `<li class="soul-l"><label class="coche"><input type="checkbox" data-k="${esc(k)}"${f ? ' checked' : ''}><span class="${f ? 'fait' : ''}">${n + 1}. ${co(x)}${ZONES[k] || NOTES[k]?.[0] ? `<small>${esc([ZONES[k], NOTES[k]?.[0]].filter(Boolean).join(L(' : ', ': ')))}</small>` : ''}</span></label><button type="button" data-voir="${esc(k)}" aria-label="${L('Voir la fiche de la fairy soul', 'See the card of fairy soul')} ${n + 1}">${L('Voir', 'See')}</button></li>`; }).join('');
    $('tout').textContent = nb(i) === t.length ? L("Tout décocher sur cette île", 'Uncheck this whole island') : L(`J'ai déjà tout sur cette île (${t.length})`, `I already have them all here (${t.length})`);
    iles.forEach((x, k) => { const b = vignettes[k]; b.setAttribute('aria-pressed', x === i); b.lastChild.textContent = nb(x) === x.souls.length ? L('Terminée', 'Complete') : `${nb(x)} ${L('sur', 'of')} ${x.souls.length}`; });
    suivi(); dessiner(i, t, s, cache);
  }
  // Tournées, récompenses et fairy souls hors de la carte.
  let toutes = false;
  function suivi() {
    const v = Math.min(1000, Math.max(1, parseInt($('speed').value, 10) || 100)) / 100 * 5.612, n = trouve();
    const l = iles.map(i => ({ i, r: tour(i).filter(s => !trouvees.has(cle(i, s))) })).filter(x => x.r.length).map(x => ({ ...x, m: marche(x.i, x.r) })).sort((a, b) => a.m.blocs / a.r.length - b.m.blocs / b.r.length);
    const temps = b => { const s = b / v; return s < 60 ? `${Math.max(1, Math.round(s))} s` : `${Math.round(s / 60)} min`; }, durs = x => x.r.filter(s => /[NSPTLMG]/.test(NOTES[cle(x.i, s)]?.[1] || '')).length;
    $('tournees').innerHTML = l.length ? (toutes ? l : l.slice(0, 5)).map(x => { const d = durs(x); return `<li><div><b>${esc(x.i.nom)}</b><span>${x.r.length} ${L('à prendre', 'to get')}, ${nf.format(x.m.blocs)} ${L('blocs, environ', 'blocks, about')} ${temps(x.m.blocs)}</span>${d ? `<small>${L(`dont ${d} avec un saut, un objet ou une condition`, `${d} of them with a jump, an item or a requirement`)}</small>` : ''}</div><button type="button" data-tour="${esc(x.i.id)}">${L('Commencer', 'Start')}</button></li>`; }).join('') + (l.length > 5 && !toutes ? `<li><button type="button" data-tour="">${L(`Voir les ${l.length - 5} autres îles`, `See the other ${l.length - 5} islands`)}</button></li>` : '') : `<li>${L('Tu as trouvé toutes les fairy souls de nos cartes.', 'You have found every fairy soul on our maps.')}</li>`;
    const T = window.TIA, faits = Math.min(Math.floor(total / T.lot), Math.max(0, parseInt($('echanges').value, 10) || 0)), possibles = Math.floor(n / T.lot), prets = Math.max(0, possibles - faits), sac = T.sacs.find(k => k > Math.max(faits, possibles)), manque = (Math.max(faits, possibles) + 1) * T.lot - n, carre = (a, b, c = '') => `<div><span>${a}</span><b>${b}</b>${c ? `<small>${c}</small>` : ''}</div>`;
    const gagnes = T.sacs.filter(k => k > faits && k <= possibles).length;
    $('tia').innerHTML = carre(L('À échanger maintenant', 'To trade now'), prets ? `${prets} ${L('échange', 'trade')}${prets > 1 ? 's' : ''}` : L('Rien', 'Nothing'), prets ? `+${prets * T.xp} SkyBlock XP${gagnes ? L(`, +${gagnes} emplacement${gagnes > 1 ? 's' : ''} de Backpack`, `, +${gagnes} Backpack slot${gagnes > 1 ? 's' : ''}`) : ''}` : '') + (n < total ? carre(L('Prochain échange', 'Next trade'), `${manque} fairy soul${manque > 1 ? 's' : ''}`, L('à trouver encore', 'left to find')) : '') + carre(L('Prochain Backpack', 'Next Backpack'), sac ? `${sac * T.lot - n} fairy soul${sac * T.lot - n > 1 ? 's' : ''}` : L('Tous gagnés', 'All earned'), sac ? L(`à l'échange ${sac}, soit ${sac * T.lot} en tout`, `at trade ${sac}, or ${sac * T.lot} in total`) : '') + carre(L('SkyBlock XP reçu', 'SkyBlock XP earned'), `${faits * T.xp} ${L('sur', 'of')} ${Math.floor(total / T.lot) * T.xp}`);
    for (const b of document.querySelectorAll('#hors input')) b.checked = trouvees.has(b.dataset.x);
    iles.forEach((x, k) => { const b = $('finies').querySelectorAll('input')[k]; b.checked = nb(x) === x.souls.length; });
  }
  $('tia-ou').textContent = window.TIA.ou;
  $('douteuses').textContent = `${L("NotEnoughUpdates et SkyHanni donnent les mêmes 81 positions au Hub. Le wiki en compte 81 aussi, mais cinq sont ailleurs. Si l'une des nôtres n'y est pas, essaie :", 'NotEnoughUpdates and SkyHanni give the same 81 positions in the Hub. The wiki also counts 81, but five are elsewhere. If one of ours is not there, try:')} ${window.FAIRY_WIKI_HUB.map(x => `${x[0]} (${x[1]})`).join(L(' ; ', '; '))}.`;
  $('hors').innerHTML = window.FAIRY_HORS.map(([g, l]) => `<h3>${g}</h3>${l.map(x => `<label class="coche large"><input type="checkbox" data-x="${x[0]}"><span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></label>`).join('')}`).join('');
  $('hors').addEventListener('change', e => bascule(e.target.dataset.x));
  $('finies').innerHTML = iles.map(i => `<label class="coche"><input type="checkbox" data-f="${esc(i.id)}">${esc(i.nom)}</label>`).join('');
  $('tournees').addEventListener('click', e => { const k = e.target.closest('button')?.dataset.tour; if (k === undefined) return; if (!k) { toutes = true; suivi(); return; } const i = iles.find(x => x.id === k); $('ile').value = k; $('ile').dispatchEvent(new Event('input', { bubbles: true })); choisir(cle(i, tour(i).find(s => !trouvees.has(cle(i, s))))); montrer(); });
  // Saisie rapide : la dernière action s'annule.
  let avantSaisie = null;
  function enBloc(l, ajouter, dit) {
    const change = l.filter(k => trouvees.has(k) !== ajouter); avantSaisie = [...trouvees];
    for (const k of change) trouvees[ajouter ? 'add' : 'delete'](k);
    memoire.ecrire('fairy', [...trouvees]); $('annuler').hidden = !change.length; $('rapide-dit').textContent = dit(change.length); rendu();
  }
  function numeros(ajouter) {
    const i = ile(), t = tour(i), s = $('numeros').value.trim(), l = new Set(), hors = new Set();
    const ok = s && s.split(/[,;\s]+/).filter(Boolean).every(m => { const r = m.match(/^(\d+)(?:-(\d+))?$/); if (!r) return false; const a = +r[1], b = +(r[2] ?? r[1]); if (b < a || b > 999) return false; for (let k = a; k <= b; k++) (t[k - 1] ? l : hors).add(k); return true; });
    $('numeros').setAttribute('aria-invalid', !ok || hors.size > 0);
    if (!ok || hors.size) { $('rapide-dit').textContent = ok ? L(`Cette île s'arrête au numéro ${t.length}.`, `This island ends at number ${t.length}.`) : L('Écris des numéros, par exemple 1-12, 15, 20.', 'Write numbers, for example 1-12, 15, 20.'); return; }
    enBloc([...l].map(k => cle(i, t[k - 1])), ajouter, n => L(`${n} fairy soul${n > 1 ? 's' : ''} ${ajouter ? 'cochée' : 'décochée'}${n > 1 ? 's' : ''} sur ${i.nom}.`, `${n} fairy soul${n > 1 ? 's' : ''} ${ajouter ? 'checked' : 'unchecked'} on ${i.nom}.`)); $('numeros').value = '';
  }
  $('rapide').addEventListener('submit', e => { e.preventDefault(); numeros(true); });
  $('retirer').onclick = () => numeros(false);
  $('annuler').onclick = () => { trouvees.clear(); avantSaisie.forEach(k => trouvees.add(k)); memoire.ecrire('fairy', avantSaisie); $('annuler').hidden = true; $('rapide-dit').textContent = L('Annulé.', 'Undone.'); rendu(); $('tout').focus(); };
  $('finies').addEventListener('change', e => { const i = iles.find(x => x.id === e.target.dataset.f), oui = e.target.checked; enBloc(i.souls.map(s => cle(i, s)), oui, n => L(`${i.nom} : ${n} ${oui ? 'cochée' : 'décochée'}${n > 1 ? 's' : ''}.`, `${i.nom}: ${n} ${oui ? 'checked' : 'unchecked'}.`)); });
  function choisir(k) { choix = k; repere = null; long = false; pas = -1; rendu(); if (relief) { if (Carte3D.etat().dist < Carte3D.etat().loin * .8) suivre(); } }
  const liberer = () => { choix = repere = null; pas = -1; rendu(); $('defile').focus({ preventScroll: true }); };
  $('tous').onclick = liberer;
  // Fiche de la fairy soul choisie : coordonnées, image rapprochée et chemin.
  let photoDe = '', vuePhoto = null;
  function ficher(i, t, s) {
    const f = $('fiche'); f.hidden = !s; if (!s) { photoDe = ''; return; }
    const k = cle(i, s), c = CHEMINS[k], [dep, l] = route(i, s), e = Calc.etapes(l), fait = trouvees.has(k), foyer = f.contains(document.activeElement) && document.activeElement.id, d = e.reduce((a, x) => a + x.long, 0), nouvelle = photoDe !== k || !f.querySelector('canvas');
    const n0 = t.indexOf(s), apres = [...t.slice(n0 + 1), ...t.slice(0, n0)].find(x => !trouvees.has(cle(i, x)) && !($('cache').checked && x === s));
    const note = NOTES[k] || [''], suite = apres && marche(i, [s, apres]).l[1];
    const image = nouvelle ? document.createElement('canvas') : f.querySelector('canvas'), cachee = possible && relief && !Carte3D.grotte() && passage(i, s);
    f.innerHTML = `<div>${relief ? `<button type="button" class="photo" id="b-photo" aria-label="${L('Aller à cet endroit sur la carte', 'Go to this place on the map')}"><span id="p-texte">${L('Image en préparation', 'Preparing the image')}</span></button>` : `<p class="releve">${L("Passe en Relief 3D pour voir une image de l'endroit.", 'Switch to 3D view to see an image of the place.')}</p>`}<div class="video">${relief ? `<small>${L("Cette image est notre reconstruction : le décor du jeu est différent.", 'This image is our reconstruction: the scenery in the game is different.')}</small>` : ''}${video(i, s)}</div></div>
      <div><h2>${L('Fairy soul n°', 'Fairy soul')} ${t.indexOf(s) + 1}</h2><b class="co">${co(s)}</b>${ZONES[k] ? `<div>${L('Zone :', 'Area:')} ${esc(ZONES[k])}</div>` : ''}${cachee ? `<div>${L('Cachée sous la surface', 'Hidden below the surface')}</div>` : ''}${note[0] ? `<p class="ou">${esc(note[0])}.</p>` : ''}${note[1] ? `<ul class="faut">${[...note[1]].map(x => `<li>${LETTRES[x]}.</li>`).join('')}</ul>` : ''}<div class="actions"><button type="button" class="fort" id="b-ok">${fait ? L('Pas encore trouvée', 'Not found yet') : L('Trouvée', 'Found')}</button>${apres ? `<button type="button" id="b-suite">${L('Suivante', 'Next')}</button>` : ''}<button type="button" id="b-co">${L('Copier', 'Copy')}</button><button type="button" id="b-x">${L('Fermer', 'Close')}</button></div>${apres ? `<p class="releve">${suite.w ? L(`Suivante : depuis ${esc(suite.w)}, ${suite.d} blocs.`, `Next: from ${esc(nomme(suite.w))}, ${suite.d} blocks.`) : L(`Suivante : ${suite.d} blocs à pied.`, `Next: ${suite.d} blocks on foot.`)}</p>` : ''}</div>
      <div class="route"><h3>${L(`Chemin depuis ${esc(dep)} : environ ${d} blocs`, `Path from ${esc(nomme(dep))}: about ${d} blocks`)}</h3>${c[1] ? `<button type="button" id="b-dep">${dep === c[1][0] ? L(`Partir de ${esc(c[0][0])}, plus près`, `Start from ${esc(nomme(c[0][0]))}, closer`) : L(`Je n'ai pas ce warp : partir de ${esc(c[1][0])}`, `I don't have this warp: start from ${esc(nomme(c[1][0]))}`)}</button>` : ''}${ligneWarp(dep)}<button type="button" id="b-trajet">${L('Copier ce trajet pour Skyblocker', 'Copy this path for Skyblocker')}</button><ol>${e.map((x, n) => `<li><button type="button" data-pas="${n}" id="pas-${n}" aria-pressed="${n === pas}"><b>${n + 1}</b><span>${x.texte}${x.zone ? `${L(", jusqu'à", ', to')} ${esc(x.zone)}` : ''}<small>${co(l[x.b])}</small></span></button></li>`).join('')}</ol></div>`;
    if (relief) { if (nouvelle) { image.width = 640; image.height = 400; } $('b-photo').prepend(image); $('b-photo').onclick = () => { if (vuePhoto) { Carte3D.placer(vuePhoto); bouger(); montrer(); } }; }
    if (apres) $('b-suite').onclick = () => choisir(cle(i, apres));
    $('b-ok').onclick = () => bascule(k); $('b-co').onclick = x => copier(x.target, s.join(' ')); $('b-x').onclick = liberer;
    $('b-trajet').onclick = x => copier(x.target, Skyblocker.trajet(i.id, i.nom, n0 + 1, nomme(dep), l, note[0]));
    if (c[1]) $('b-dep').onclick = () => { long = !long; pas = -1; photoDe = ''; rendu(); };
    f.querySelector('ol').onclick = x => { const n = +(x.target.closest('button')?.dataset.pas ?? -1); if (n < 0) return; pas = n; const p = l[e[n].a], q = l[e[n].b]; if (relief) Carte3D.placer({ t: q.slice(0, 3), dist: Math.min(Carte3D.etat().loin, 55 + 1.3 * Math.hypot(q[0] - p[0], q[2] - p[2])), pitch: .8 }); rendu(); montrer(); };
    if (foyer) $(foyer)?.focus({ preventScroll: true });
    if (relief && !nouvelle) $('p-texte').textContent = L('Voir sur la carte', 'See on the map'); else if (relief) { photoDe = k; clearTimeout(ficher.t); ficher.t = setTimeout(() => {
      if (photoDe !== k || !relief || chargee.split('|')[0] !== i.id) return; const p = Carte3D.photo(s, image, $('chemin').checked ? l : []); vuePhoto = p && p.vue;
      if ($('p-texte')) $('p-texte').textContent = !p ? L('Image indisponible', 'Image unavailable') : p.visible ? L('Voir sur la carte', 'See on the map') : L('Cachée dans le décor, ouvert ici : voir sur la carte', 'Hidden in the scenery, opened here: see on the map'); Carte3D.dessiner(); }, 40); }
  }
  // Lieu demandé depuis la recherche : personnage, zone ou créature. Les fairy souls sont masquées, les warps restent.
  function ficherLieu(i) {
    const { p, n } = repere, f = $('fiche'), w = i.warps.filter(x => utilisable(x[3]) && x[3] !== '/warp carnival').map(x => [Math.hypot(x[0] - p[0], x[2] - p[2]), x]).sort((a, b) => a[0] - b[0]), l = [w[0], w.find(x => !voyage(x[1][3]))].filter((x, k, t) => x && t.indexOf(x) === k), dit = p[1] === null ? `X ${p[0]}, Z ${p[2]}` : co(p); f.hidden = false; $('video').hidden = true;
    f.innerHTML = `<div class="lieu"><h2>${esc(n)}</h2><b class="co">${dit}</b><div>${esc(i.nom)}</div>${p[1] === null ? `<p>${L('Position approximative, hauteur inconnue.', 'Approximate position, unknown height.')}</p>` : ''}${l.map((x, k) => `<p>${k ? L('Warp sans Travel Scroll', 'Warp with no Travel Scroll') : L('Warp le plus proche', 'Closest warp')}${L(' :', ':')} <b>${esc(x[1][3])}</b>, ${L(`à ${Math.round(x[0])} blocs à vol d'oiseau.`, `${Math.round(x[0])} blocks away in a straight line.`)}</p>${ligneWarp(x[1][3])}`).join('')}<div class="actions"><button type="button" class="fort" id="l-co">${L('Copier', 'Copy')}</button><a class="bouton" href="index.html#${encodeURIComponent(n.replace(/ \(.*\)$/, ''))}">${L('En savoir plus', 'Learn more')}</a><button type="button" id="l-x">${L('Fermer', 'Close')}</button></div></div>`;
    $('l-co').onclick = e => copier(e.target, p.filter(v => v !== null).join(' ')); $('l-x').onclick = liberer;
  }
  // Warps : ce qu'il faut pour les débloquer. Prix et recettes ne sont chargés que si on en demande un.
  let prets = null, warp = null;
  const chargerPrix = () => prets ||= (async () => {
    try {
      for (const [k, u] of [['JEU', 'jeu'], ['FLIPS', 'flips'], ['PRIX', 'prix'], ['HDV', 'hdv'], ['COLLECTIONS', 'collections'], ['PNJ', 'pnj']]) if (!window[k]) await injecter(`data/${u}.js`);
      Object.assign(Prix, { p: window.PRIX.p, t: window.PRIX.t });
      for (const u of ['objets', 'moyens']) await injecter(`assets/${u}.js`);
      const [h] = await Promise.all([enLigne('hdv.js'), Prix.charger()]); if (h?.p && h.t > window.HDV.t) window.HDV = h;
      return true;
    } catch { prets = null; return false; }
  })();
  const ligneWarp = w => { const v = voyage(w); return `<p class="releve">${v ? possede(w) ? L(`Tu as débloqué ${esc(w)}.`, `You have unlocked ${esc(w)}.`) : `${esc(w)} ${L('demande un Travel Scroll. Sinon, rejoins ce point à pied.', 'requires a Travel Scroll. Otherwise, walk to this point.')} <button type="button" class="lien" data-warp="${esc(w)}">${L("Comment l'obtenir", 'How to get it')}</button>` : w === '/warp carnival' ? L('Ce warp ne marche que pendant le Carnival.', 'This warp only works during the Carnival.') : ''}</p>`; };
  async function ouvrirWarp(w, foyer) {
    const v = voyage(w), b = $('warp'), d = window.WARPS_LIBRES[w.slice(6)]; warp = w; b.hidden = false;
    const cadre = corps => { b.innerHTML = `<h2 tabindex="-1">${esc(v ? v.n : w)}</h2>${v ? `<p><b>${esc(w)}</b>${L(', avec un Travel Scroll', ', with a Travel Scroll')}${v.mvp ? L(' et le rang MVP+', ' and the MVP+ rank') : ''}${v.cond ? ` (${esc(v.cond)})` : ''}.</p>${possede(w) ? '' : `<p class="alerte">${L('Regarde ton menu Fast Travel avant d’acheter : tu l’as peut-être déjà.', 'Check your Fast Travel menu before you buy: you may already have it.')}</p>`}${corps}<label class="coche"><input type="checkbox" data-acquis="v:${v.id}"${possede(w) ? ' checked' : ''}>${L("J'ai débloqué ce warp", 'I have unlocked this warp')}</label>` : `<p>${d === undefined ? L('Condition inconnue.', 'Unknown requirement.') : `${L('Sans parchemin', 'No scroll needed')}${d ? `${L(' :', ':')} ${esc(d)}` : ''}.`}</p>`}<div class="actions">${v ? `<a class="bouton" href="collections.html#voyages/${v.id}">${L('Recette et détails', 'Recipe and details')}</a>` : ''}<button type="button" data-ferme>${L('Fermer', 'Close')}</button></div>`; };
    cadre(`<p class="releve">${L('Chargement des prix…', 'Loading prices…')}</p>`); if (foyer) { b.querySelector('h2').focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); }
    if (!v) return;
    const ok = await chargerPrix(); if (warp !== w) return;
    const actif = b.contains(document.activeElement) && document.activeElement.tagName === 'H2';
    cadre(ok ? `<ul class="moyens">${Moyens.moyens(v.id).map(x => `<li${x === Moyens.meilleur(v.id) ? ' class="top"' : ''}><div><b>${x.u ? `<a href="${x.u}">${esc(x.n)}</a>` : esc(x.n)}</b>${x.d || x.b ? `<small>${esc(x.d || x.b.slice(0, 4).map(([n, c]) => n + (c ? `${L(' :', ':')} ${c}` : '')).join(', '))}</small>` : ''}</div>${Number.isFinite(x.c) ? `<b>${plein(x.c)}</b>` : ''}</li>`).join('')}</ul>` : `<p class="alerte">${L('Les prix ne se chargent pas. Ouvre la fiche complète.', 'Prices are not loading. Open the full card.')}</p>`);
    if (actif) b.querySelector('h2').focus({ preventScroll: true });
  }
  $('warp').addEventListener('click', e => { if (e.target.closest('[data-ferme]')) { warp = null; $('warp').hidden = true; $('defile').focus({ preventScroll: true }); } });
  $('warp').addEventListener('change', e => { const k = e.target.dataset.acquis; if (!k) return; const l = acquis(); e.target.checked ? l.add(k) : l.delete(k); memoire.ecrire('collections', [...l]); photoDe = ''; rendu(); });
  $('fiche').addEventListener('click', e => { const w = e.target.closest('[data-warp]')?.dataset.warp; if (w) ouvrirWarp(w, true); });
  const montrer = () => { const y = document.querySelector('.cadre').getBoundingClientRect(); if (y.top < 60 || y.top > innerHeight * .4) document.querySelector('.cadre').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  // Points du chemin qui passent sous la surface, tous les 2 blocs ; null s'il n'y en a pas.
  function passage(i, s) {
    const l = route(i, s)?.[1], r = []; if (!l || !RELIEF[i.id].y) return null; const cour = passage.o ??= {}, R = RELIEF[i.id], y = cour[i.id] ??= Uint8Array.from(atob(R.y), c => c.charCodeAt(0));
    const h = (x, z) => { const a = Math.floor((x - R.x0) / R.c), b = Math.floor((z - R.z0) / R.c); return a < 0 || b < 0 || a >= R.w || b >= R.h ? -1 : y[b * R.w + a]; };
    l.forEach((p, k) => { const q = l[k + 1] || p, n = q[3] === -1 ? 1 : Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2)); for (let j = 0; j < n; j++) { const v = [0, 1, 2].map(m => p[m] + (q[m] - p[m]) * j / n); if (h(v[0], v[2]) > v[1] + 3.5) r.push(v); } });
    return r.length ? r : null;
  }
  // Cadre commun à la carte et aux vignettes : centre l'île et garde de la place pour la falaise.
  function vue(i, W, H, m, bas) {
    const [x0, x1, z0, z1] = Terrain.cadre(i), e = Math.min((W - 2 * m) / (x1 - x0), (H - 2 * m - bas) / (z1 - z0));
    return { e, ox: W / 2 - (x0 + x1) / 2 * e, oy: (H - bas) / 2 - (z0 + z1) / 2 * e };
  }
  let peinte = '', zoom = 1, chargee = '', dernier = null, attente = false, mouvement = 0, lent = 0, avant = 0, fini;
  // Deux vues : plan 2D ou relief 3D. Sans WebGL 2, seul le plan est proposé.
  const possible = Carte3D.ouvrir($('trois')); let relief = possible && memoire.lire('fairy.relief', true);
  // Pendant un mouvement, le rendu s'allège si l'appareil ne suit pas, puis redevient fin à l'arrêt.
  const bouger = () => { mouvement = 1; clearTimeout(fini); fini = setTimeout(() => { mouvement = 0; avant = 0; if (dernier) dessiner(...dernier); }, 160); if (!attente) { attente = true; requestAnimationFrame(t => { attente = false; if (avant && t - avant < 400) lent = lent * .8 + (t - avant) * .2; avant = t; if (dernier) dessiner(...dernier); }); } };
  function dessiner(i, t, s, cache) {
    const svg = $('carte'), W = svg.clientWidth, H = svg.clientHeight, petit = $('defile').clientWidth < 600, px = petit ? 2 : 3;
    dernier = [i, t, s, cache]; if (!W) return;
    const { e, ox, oy } = vue(i, W, H, petit ? 14 : 26, petit ? 18 : 30), k0 = [i.id, W, H].join(), grotte = relief && $('coupe').checked;
    if (relief) {
      const tr = choix && s && $('ouvrir').checked && !RELIEF[i.id].sols ? passage(i, s) : null, k = tr ? `${i.id}|${choix}|${route(i, s)[0]}` : i.id; 
      if (chargee !== k) {
        // Changement d'île : elle se construit par morceaux, sans figer la page. Une fiche ou un lieu demandé l'attend.
        if (!choix && !repere && chargee.split('|')[0] !== i.id) {
          if (Carte3D.enCours() !== k) { $('trois').style.visibility = 'hidden'; $('l-coupe').hidden = $('etages').hidden = true; Carte3D.doucement(i, k, () => { chargee = k; if (relief) dessiner(...dernier); }); }
          svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = `<text class="zone" x="${W / 2}" y="${H / 2}" text-anchor="middle">${L('La carte se dessine…', 'Drawing the map…')}</text>`; return;
        }
        if (Carte3D.enCours() === k) Carte3D.finir(true); else Carte3D.charger(i, tr); chargee = k;
      }
      $('trois').style.visibility = '';
      const l = Carte3D.etages(); $('etages').hidden = !l.length; $('etages').innerHTML = L('Étages, de haut en bas : ', 'Levels, from top to bottom: ') + l.map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join(''); $('l-coupe').hidden = !Carte3D.grotte(); Carte3D.couper(Carte3D.grotte() && grotte && s ? s[1] + 4 : 1e4); Carte3D.isoler(choix ? s : null); Carte3D.dessiner(mouvement && lent > 45);
    } else $('l-coupe').hidden = $('etages').hidden = true;
    // Place un point du jeu à l'écran ; hors du champ, il est ignoré.
    const P = (x, y, z) => relief ? Carte3D.projeter(x, y, z) || [-999, -999] : [x * e + ox, z * e + oy], sol = (x, z) => relief ? (Carte3D.hauteur(x, z) ?? 70) + 6 : 0;
    if (!relief && peinte !== k0) { Terrain.peindre($('decor'), i, Math.ceil(W / px), Math.ceil(H / px), ox / px, oy / px, e / px); peinte = k0; }
    const vis = repere ? [] : choix && s ? [s] : t.filter(x => (!cache || !trouvees.has(cle(i, x))) && (!relief || !Carte3D.grotte() || !grotte || !s || x[1] <= s[1] + 4)), points = choix && s ? [P(...s)] : vis.map(x => P(...x)), prises = [];
    let g = '', noms = '';
    const rt = choix && $('chemin').checked && route(i, s), et = rt ? Calc.etapes(rt[1]) : [];
    if (rt) {
      const d = rt[1].map((p, k) => { const q = P(p[0] + .5, p[1] + .5, p[2] + .5); return (k && rt[1][k][3] !== -1 ? 'L' : 'M') + q.join(' '); }).join(''), [x, y] = P(...rt[1][0]); g += `<path class="sentier b" d="${d}"/><path class="sentier j" d="${d}"/>`;
      let px = x, py = y; et.forEach((e, n) => { const [a, b] = P(...rt[1][e.a]); if (n && n !== pas && Math.hypot(a - px, b - py) < 24) return; px = a; py = b; g += `<g class="pas"><circle cx="${a}" cy="${b}" r="9"/><text x="${a}" y="${b + 4}">${n + 1}</text></g>`; });
    }
    if ($('trajet').checked && !choix && !repere) g += `<path class="trajet" d="M${points.map(p => p.join(' ')).join('L')}"/>`;
    // Un nom se décale pour éviter les fairy souls, et disparaît s'il chevauche un autre nom.
    const nommer = (px, py, n, cl, essais) => {
      const l = n.length * (cl === 'zone' ? petit ? 7.6 : 8.8 : 7.4) + 6; let mieux = null;
      for (const [dx, dy, cout] of essais) {
        const x = Math.max(4, Math.min(W - l - 4, px + (dx > 0 ? dx : dx < 0 ? dx - l : -l / 2))), y = py + dy, b = [x, y - 9, x + l, y + 9];
        if (b[1] < 0 || b[3] > H || px < 0 || px > W || prises.some(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1])) continue;
        const c = cout + points.filter(p => p[0] > b[0] - 5 && p[0] < b[2] + 5 && p[1] > b[1] - 5 && p[1] < b[3] + 5).length * 10;
        if (!mieux || c < mieux[0]) mieux = [c, x, y, b];
      }
      if (!mieux || mieux[0] >= 30) return;
      prises.push(mieux[3]); noms += `<text class="${cl}" x="${mieux[1]}" y="${mieux[2] + 5}">${esc(n)}</text>`;
    };
    const cote = [[11, 0, 0], [0, -18, 1], [0, 19, 2], [-11, 0, 3]], autour = petit && zoom === 1 ? [[0, 0, 0], [0, -11, 1], [0, 11, 1]] : [[0, 0, 0], [0, -16, 1], [0, 16, 1], [0, -30, 3], [0, 30, 3]];
    const portails = choix ? [] : i.portails, warps = choix ? i.warps.filter(w => rt && w[3] === rt[0]) : i.warps; $('tous').hidden = !choix && !repere;
    for (const p of portails) { const [x, y] = P(...p); prises.push([x - 7, y - 8, x + 7, y + 6]); g += `<path class="portail" d="M${x - 6} ${y + 5}v-12h12v12z"/>`; }
    for (const p of portails) { const [x, y] = P(...p); nommer(x, y, L('Vers ', 'To ') + nomme(p[3]), 'dest', cote); }
    for (const [x, z, n] of Terrain.noms(i)) { const [a, b] = P(x, sol(x, z), z); nommer(a, b, n, 'zone', autour); }
    if (relief) { $('nord').firstChild.style.transform = `rotate(${Carte3D.etat().yaw}rad)`; }
    for (const w of warps) { const [x, y] = P(...w); g += `<g class="vers" data-w="${esc(w[3])}" tabindex="0" role="button" aria-label="${esc(w[3])}, ${L('comment le débloquer', 'how to unlock it')}"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/><path class="warp${possede(w[3]) ? '' : ' ferme'}" d="M${x} ${y - 6}l6 6l-6 6l-6-6z"/></g>`; if (!petit || zoom > 1 || choix) nommer(x, y, w[3], 'dest', cote); }
    let souls = '';
    for (const x of [...vis.filter(x => x !== s), ...vis.filter(x => x === s)]) {
      const k = cle(i, x), f = trouvees.has(k), a = x === s, [cx, cy] = P(...x), dessus = relief && !Carte3D.grotte() && (Carte3D.hauteur(x[0], x[2]) ?? -99) > x[1] + 4, r = a ? 10 : petit && zoom === 1 ? 5 : 6.5;
      souls += `<g class="soul${f ? ' prise' : ''}${a ? ' active' : ''}${dessus ? ' enfouie' : ''}" data-s="${esc(k)}" tabindex="0" role="button" aria-label="Fairy soul ${t.indexOf(x) + 1}, ${co(x)}${f ? L(', trouvée', ', found') : ''}${dessus ? L(', sous la surface', ', below the surface') : ''}"><circle cx="${cx}" cy="${cy}" r="15" fill="transparent"/>${a ? `<path class="ailes" d="M${cx} ${cy + 2}C${cx - 12} ${cy - 20} ${cx - 27} ${cy - 13} ${cx - 21} ${cy - 1}C${cx - 25} ${cy + 9} ${cx - 10} ${cy + 13} ${cx} ${cy + 2}C${cx + 12} ${cy - 20} ${cx + 27} ${cy - 13} ${cx + 21} ${cy - 1}C${cx + 25} ${cy + 9} ${cx + 10} ${cy + 13} ${cx} ${cy + 2}Z"/>` : ''}<circle class="corps" cx="${cx}" cy="${cy}" r="${r}"/><circle cx="${cx - r * .3}" cy="${cy - r * .35}" r="${r * .28}" fill="#fff"/></g>`;
    }
    if (relief && s && !repere && !Carte3D.grotte()) { const y = Carte3D.hauteur(s[0], s[2]); if (y !== null && Math.abs(y - s[1]) > 4) { const a = P(...s), b = P(s[0], y, s[2]); g += `<path class="aplomb" d="M${a.join(' ')}L${b.join(' ')}"/>`; } }
    if (choix && s) { const [a, b] = P(...s), l = co(s).length * 7.4 + 18, x = Math.max(4, Math.min(W - l - 4, a - l / 2)), y = b > 70 ? b - 54 : b + 24; if (a > 0 && a < W && b > 0 && b < H) souls += `<g class="bulle"><rect x="${x}" y="${y}" width="${l}" height="27" rx="4"/><text x="${x + l / 2}" y="${y + 18}">${co(s)}</text></g>`; }
    if (repere) {
      const [x, , z] = repere.p, y = repere.p[1] ?? (relief ? Carte3D.hauteur(x, z) ?? 70 : 0), [a, b] = P(x, y, z), n = repere.n, l = n.length * 8 + 18, u = Math.max(4, Math.min(W - l - 4, a - l / 2)), v = b > 84 ? b - 72 : b + 14, h = relief && !Carte3D.grotte() ? Carte3D.hauteur(x, z) : null;
      if (h !== null && h !== undefined && Math.abs(h - y) > 4) g += `<path class="aplomb" d="M${a} ${b}L${P(x, h, z).join(' ')}"/>`;
      if (a > 0 && a < W && b > 0 && b < H) souls += `<g class="repere"><path d="M${a} ${b}c-5-9-13-14-13-23a13 13 0 0 1 26 0c0 9-8 14-13 23z"/><circle cx="${a}" cy="${b - 23}" r="5"/></g><g class="bulle"><rect x="${u}" y="${v}" width="${l}" height="27" rx="4"/><text x="${u + l / 2}" y="${v + 18}">${esc(n)}</text></g>`;
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g + noms + souls;
  }
  function suivre() { if (relief) { if (dernier[2]) Carte3D.viser(dernier[2]); bouger(); return; } const d = $('defile'), a = document.querySelector('.soul.active .corps'); if (a) d.scrollTo(a.getAttribute('cx') - d.clientWidth / 2, a.getAttribute('cy') - d.clientHeight / 2); }
  // Agrandit la carte en gardant au centre la fairy soul en cours, sinon le milieu de la vue.
  function zoomer(z) {
    const d = $('defile'), mx = (d.scrollLeft + d.clientWidth / 2) / d.scrollWidth, my = (d.scrollTop + d.clientHeight / 2) / d.scrollHeight;
    zoom = Math.max(1, Math.min(4, z)); $('toile').style.width = $('toile').style.height = zoom * 100 + '%';
    $('moins').disabled = zoom === 1; $('plus').disabled = zoom === 4; rendu();
    d.scrollTo(mx * d.scrollWidth - d.clientWidth / 2, my * d.scrollHeight - d.clientHeight / 2); suivre();
  }
  const pres = k => { if (relief) { Carte3D.approcher(k); if (k < 1 && dernier[2]) Carte3D.viser(dernier[2]); bouger(); } else zoomer(zoom + (k < 1 ? 1 : -1)); };
  $('plus').onclick = () => pres(.7); $('moins').onclick = () => pres(1 / .7);
  $('nord').onclick = () => { Carte3D.nord(); bouger(); }; $('gauche').onclick = () => { Carte3D.tourner(.4, 0); bouger(); }; $('pencher').onclick = () => { const p = Carte3D.etat().pitch; Carte3D.tourner(0, p < .6 ? .3 : p < 1.1 ? .6 : -2 + .4); bouger(); };
  function afficher(v) {
    relief = v && possible; memoire.ecrire('fairy.relief', relief); zoom = 1; $('toile').style.width = $('toile').style.height = '100%'; $('plus').disabled = false; $('moins').disabled = !relief;
    $('trois').hidden = !relief; $('decor').hidden = relief; $('defile').classList.toggle('relief', relief); $('v3').setAttribute('aria-pressed', relief); $('v2').setAttribute('aria-pressed', !relief); $('nord').hidden = $('gauche').hidden = $('pencher').hidden = !relief; $('a3').hidden = !relief; $('v3').disabled = !possible; peinte = ''; rendu();
  }
  $('v3').onclick = () => afficher(true); $('v2').onclick = () => afficher(false); $('coupe').addEventListener('input', () => rendu());
  $('trois').addEventListener('webglcontextlost', () => afficher(false));
  // Relief : un doigt ou la souris fait tourner, deux doigts ou le bouton droit déplacent, pincer ou Ctrl + molette zoome.
  const doigts = new Map();
  $('defile').addEventListener('pointerdown', e => { if (relief) { if (!doigts.size) glisse = false; doigts.set(e.pointerId, [e.clientX, e.clientY]); } });
  addEventListener('pointermove', e => {
    const a = doigts.get(e.pointerId); if (!a || !relief) return;
    const dx = e.clientX - a[0], dy = e.clientY - a[1], autre = [...doigts].find(([k]) => k !== e.pointerId)?.[1]; if (!glisse && Math.hypot(dx, dy) < 5) return; glisse = true;
    if (autre) { const d = p => Math.hypot(p[0] - autre[0], p[1] - autre[1]); Carte3D.approcher(d(a) / Math.max(1, d([e.clientX, e.clientY]))); Carte3D.glisser(dx / 2, dy / 2); }
    else if (e.buttons & 2 || e.shiftKey) Carte3D.glisser(dx, dy); else Carte3D.tourner(-dx * .008, e.pointerType === 'mouse' ? dy * .006 : 0);
    doigts.set(e.pointerId, [e.clientX, e.clientY]); bouger();
  });
  // À deux doigts, la page ne défile pas. L'écoute est posée sur l'élément touché, car il peut être redessiné en route.
  $('defile').addEventListener('touchstart', e => e.target.addEventListener('touchmove', m => { if (relief && m.touches.length > 1 && m.cancelable) m.preventDefault(); }, { passive: false }), { passive: true });
  for (const f of ['pointerup', 'pointercancel']) addEventListener(f, e => doigts.delete(e.pointerId));
  $('defile').addEventListener('contextmenu', e => { if (relief) e.preventDefault(); });
  $('defile').addEventListener('wheel', e => { if (relief && e.ctrlKey) { e.preventDefault(); Carte3D.approcher(Math.exp(e.deltaY * .002)); bouger(); } }, { passive: false });
  // À la souris, on déplace la carte agrandie en la faisant glisser.
  let prise = null, glisse = false;
  $('defile').addEventListener('pointerdown', e => { glisse = false; if (!relief && e.pointerType === 'mouse' && zoom > 1) prise = [e.clientX, e.clientY, $('defile').scrollLeft, $('defile').scrollTop]; });
  addEventListener('pointermove', e => { if (!prise) return; const x = e.clientX - prise[0], y = e.clientY - prise[1]; if (Math.hypot(x, y) > 5) glisse = true; $('defile').scrollTo(prise[2] - x, prise[3] - y); });
  addEventListener('pointerup', () => { prise = null; });
  $('iles').innerHTML = iles.map(i => `<button type="button" data-i="${esc(i.id)}"><canvas aria-hidden="true"></canvas><b>${esc(i.nom)}</b><span></span></button>`).join('');
  // Les vignettes sont peintes une par une, quand elles approchent de l'écran.
  const vignettes = [...document.querySelectorAll('#iles button')];
  const peindreVignette = n => { const { e, ox, oy } = vue(iles[n], 160, 112, 6, 6); Terrain.peindre(vignettes[n].firstChild, iles[n], 160, 112, ox, oy, e); };
  function peindreVignettes() {
    const file = [], o = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { o.unobserve(x.target); if (file.push(vignettes.indexOf(x.target)) === 1) setTimeout(suite); } }, { rootMargin: '300px' }), suite = () => { peindreVignette(file[0]); file.shift(); if (file.length) setTimeout(suite); };
    vignettes.forEach(b => o.observe(b));
  }
  $('iles').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (!relief) zoomer(1); $('ile').value = b.dataset.i; $('ile').dispatchEvent(new Event('input', { bubbles: true })); $('haut').scrollIntoView(); });
  const viser = e => { if (glisse && e.type === 'click') return; const k = e.target.closest?.('[data-s]')?.dataset.s, w = e.target.closest?.('[data-w]')?.dataset.w; if (k) choisir(k); else if (w) ouvrirWarp(w, true); };
  $('carte').addEventListener('click', viser);
  $('carte').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viser(e); } });
  $('liste').addEventListener('change', e => { const k = e.target.dataset.k; bascule(k); document.querySelector(`#liste [data-k="${CSS.escape(k)}"]`)?.focus(); });
  $('liste').addEventListener('click', e => { const k = e.target.dataset.voir; if (k) { choisir(k); $('haut').scrollIntoView(); montrer(); } });
  $('tout').onclick = () => { const i = ile(), plein = nb(i) === i.souls.length; choix = null; enBloc(i.souls.map(s => cle(i, s)), !plein, n => L(`${i.nom} : ${n} ${plein ? 'décochée' : 'cochée'}${n > 1 ? 's' : ''}.`, `${i.nom}: ${n} ${plein ? 'unchecked' : 'checked'}.`)); };
  $('compte').textContent = L(`Oui, d'après nos sources : ${surCarte} sur nos cartes et ${hors.length} ailleurs font les ${F.annonce} fairy souls du jeu. Pour savoir où il t'en manque, regarde le détail par île dans le Quest Log du menu SkyBlock.`, `Yes, according to our sources: ${surCarte} on our maps and ${hors.length} elsewhere make the game's ${F.annonce} fairy souls. To see where you are missing some, check the list by island in the Quest Log of the SkyBlock Menu.`);
  souvenir('fairy.vue', ['ile', 'cache', 'trajet', 'coupe', 'chemin', 'ouvrir', 'miens', 'speed', 'echanges'], e => { if (e === 'speed' || e === 'echanges') { suivi(); return; } if (e === 'ile') { $('numeros').value = ''; $('rapide-dit').textContent = ''; } if (!['miens', 'chemin', 'ouvrir', 'trajet', 'coupe'].includes(e)) { choix = null; pas = -1; } photoDe = ''; rendu(); });
  afficher(relief);
  // fairy-souls.html#foraging_2/10 ouvre la dixième fairy soul de l'île (lien donné par les réponses de l'accueil).
  // fairy-souls.html#crimson_isle/@-283,108,-1031/Smoldering%20Tomb montre un lieu (assets/lieux-calc.js).
  const situer = r => {
    $('ile').value = r.ile; $('ile').dispatchEvent(new Event('input', { bubbles: true })); choix = null; repere = r; zoom = 1; rendu();
    if (relief) { Carte3D.nord(); Carte3D.placer({ t: [r.p[0], r.p[1] ?? Carte3D.hauteur(r.p[0], r.p[2]) ?? 70, r.p[2]], dist: Math.min(Carte3D.etat().loin * .55, 260), pitch: .9 }); bouger(); }
    $('haut').scrollIntoView(); montrer();
  };
  const parAdresse = () => { const r = Lieux.lire(location.hash); if (r && iles.some(x => x.id === r.ile)) return situer(r); const [id, n] = location.hash.slice(1).split('/'), i = iles.find(x => x.id === id); if (!i) return; $('ile').value = id; $('ile').dispatchEvent(new Event('change', { bubbles: true })); const s = tour(i)[n - 1]; if (s) { choisir(cle(i, s)); $('haut').scrollIntoView(); } };
  addEventListener('hashchange', parAdresse); parAdresse();
  const ro = new ResizeObserver(() => rendu()); ro.observe($('carte'));
  setTimeout(peindreVignettes, 30);
}
