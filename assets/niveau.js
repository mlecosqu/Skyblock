// Page « SkyBlock Level » : total, XP à acheter, premières fois à portée et avancement par source. Calculs : assets/niveau-calc.js.
(() => {
  const D = { NIVEAU: window.NIVEAU, COLLECTIONS: window.COLLECTIONS, PALIERS: window.PALIERS, CHAPITRES: window.CHAPITRES, QUETES: window.QUETES, SLAYERS: window.SLAYERS.l, J: Minions.completer(window.JEU, window.MINIONS.xii) }, N = D.NIVEAU, A = window.ACCESSOIRES, K = CollectionsCalc;
  const ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], fam = A.familles.map(l => l.map(id => ({ id, mp: A.mp[id] }))), fini = Number.isFinite;
  const garde = memoire.lire('profil', null), r = garde?.r || null, sb = r?.sb || null, collections = memoire.lire('collections', []), minions = memoire.lire('minions-faits', {});
  const acquis = Niveau.acquis(r, { collections, minions, quetes: memoire.lire('quetes', []), objets: memoire.lire('collections-objets', {}) }, D), total = sb?.xp ?? (r?.niveauSb != null ? r.niveauSb * 100 : null), trouve = Object.values(acquis).reduce((a, x) => a + x.a, 0);
  const pc = x => `${nf1.format(x * 100)}${L(' %', '%')}`, XP = 'SkyBlock XP', bourse = r ? (r.bourse || 0) + (r.banque || 0) : 0;

  // --- En-tête ---
  const tuile = (t, b, s = '') => `<div class="neutre"><span>${t}</span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  $('tete').innerHTML = total === null
    ? `<p>${L(`Il faut 100 SkyBlock XP par niveau. La version ${N.version} du jeu permet d’atteindre le niveau ${nf1.format(N.max / 100)}.`, `Each level takes 100 SkyBlock XP. Version ${N.version} of the game lets you reach level ${nf1.format(N.max / 100)}.`)}</p>${SERVEUR ? `<p><a class="bouton fort" href="parcours.html">${L('Lire mon profil', 'Read my profile')}</a></p>` : ''}<p class="d-note">${L('Sans profil, la page compte seulement ce que tu as coché sur ce site.', 'Without a profile, the page only counts what you checked on this site.')}</p>`
    : `<div class="tuiles">${tuile('SkyBlock Level', nf.format(Math.floor(total / 100)), `${nf.format(total)} XP`)}${tuile(L('Niveau suivant', 'Next level'), L(`Encore ${100 - total % 100} XP`, `${100 - total % 100} XP left`))}${tuile(L('Du maximum', 'Of the maximum'), pc(total / N.max), L(`niveau ${nf1.format(N.max / 100)}, version ${N.version}`, `level ${nf1.format(N.max / 100)}, version ${N.version}`))}</div>${sb ? '' : `<p class="d-note">${L('Ton profil a été lu avant cette page : ouvre <a href="parcours.html">Mon parcours</a> et clique sur « Actualiser » pour tout voir.', 'Your profile was read before this page existed: open <a href="parcours.html">My path</a> and click “Refresh” to see everything.')}</p>`}`;

  // --- Premières fois ---
  const NOM = { etages: x => [x.n ? `Floor ${ROMAIN[x.n]}` : 'Entrance', 'donjons.html#etages'], maitre: x => [`Master Mode ${ROMAIN[x.n]}`, 'donjons.html#etages'], boss: x => [`${x.nom} ${ROMAIN[x.n]}`, 'quetes.html#slayers/' + x.k], kuudra: x => [`Kuudra ${x.nom}`], dragons: x => [`${x.nom} Dragon`], arachne: x => [`Arachne ${ROMAIN[x.n]}`], banque: x => [L(`Banque ${x.nom}`, `${x.nom} bank`)] };
  const portee = Niveau.portee(r, D), une = x => { const [n, h] = NOM[x.g](x); return `<li><span>${h ? `<a href="${h}">${esc(n)}</a>` : esc(n)}</span><b>+${x.xp} XP</b></li>`; }, VUS = 8;
  $('portee').innerHTML = portee.length ? `<h2>${L('À faire une seule fois', 'One-time goals')}</h2><p>${L('Ton profil ne les montre pas encore, et tu as le niveau pour essayer.', 'Your profile does not show these yet, and you have the level to try them.')}</p><ul class="nv-l">${portee.slice(0, VUS).map(une).join('')}</ul>${portee.length > VUS ? `<details class="mod"><summary>${L(`Voir les ${portee.length - VUS} autres`, `See the other ${portee.length - VUS}`)}</summary><ul class="nv-l">${portee.slice(VUS).map(une).join('')}</ul></details>` : ''}<p class="d-note">${L('Hypixel ne donne pas tout : si tu en as déjà fait un, passe au suivant. Avoir le niveau demandé ne veut pas dire que le combat est facile.', 'Hypixel does not give everything: if you already did one, go to the next. Having the required level does not mean the fight is easy.')}</p>` : '';

  // --- Avancement par source : le plus d'XP restant d'abord ---
  const ligne = ([id, , n, max, comment, h]) => { const x = acquis[id], a = x?.a; return `<li><div class="nv-n"><b>${h ? `<a href="${h}">${n}</a>` : n}</b><span>${x ? `${x.min && a < max ? L('au moins ', 'at least ') : ''}${nf.format(a)} ${L('sur', 'of')} ${nf.format(max)}` : L(`Non lu, ${nf.format(max)} au plus`, `Not read, ${nf.format(max)} at most`)}</span></div>${x ? `<progress class="mx-barre" max="${max}" value="${a}" aria-label="${esc(n)}"></progress>` : ''}<small>${comment}</small></li>`; };
  $('sources').innerHTML = `<h2>${L('D’où vient ton XP', 'Where your XP comes from')}</h2>${total !== null ? `<p>${L(`Le site retrouve <b>${nf.format(trouve)}</b> de tes ${nf.format(total)} XP. Le reste vient de sources que ton profil ne nous laisse pas lire.`, `The site can trace <b>${nf.format(trouve)}</b> of your ${nf.format(total)} XP. The rest comes from sources your profile does not let us read.`)}</p>` : ''}
    ${Object.entries(N.groupes).map(([g, n], i) => { const l = N.l.filter(x => x[1] === g), max = l.reduce((a, x) => a + x[3], 0), a = l.reduce((s, x) => s + (acquis[x[0]]?.a || 0), 0); return `<details class="mod nv-g"${i ? '' : ' open'}><summary>${n} <small>${l.some(x => acquis[x[0]]) ? `${nf.format(a)} ${L('sur', 'of')} ${nf.format(max)}` : L(`Non lu, ${nf.format(max)} au plus`, `Not read, ${nf.format(max)} at most`)}</small></summary><ul class="nv-s">${[...l].sort((x, y) => !acquis[x[0]] - !acquis[y[0]] || (y[3] - (acquis[y[0]]?.a || 0)) - (x[3] - (acquis[x[0]]?.a || 0))).map(ligne).join('')}</ul></details>`; }).join('')}
    <p class="releve">${L(`D’après le <a href="${N.wiki}">wiki</a>, version ${N.version}, relevé le 27 décembre 2026. Nos ${N.l.length} sources font ${nf.format(N.l.reduce((a, x) => a + x[3], 0))} XP sur les ${nf.format(N.max)} annoncés : le détail du reste manque. Rien n’a été vérifié en jeu : le menu SkyBlock Leveling fait foi.`, `Based on the <a href="${N.wiki}">wiki</a>, version ${N.version}, read on December 27, 2026. Our ${N.l.length} sources add up to ${nf.format(N.l.reduce((a, x) => a + x[3], 0))} XP of the ${nf.format(N.max)} it announces: details for the rest are missing. Nothing was checked in game: the SkyBlock Leveling menu has the final word.`)}</p>`;

  // --- Acheter du SkyBlock XP ---
  let prix = null, chaines, passer, tout = false;
  const sansSac = r && r.manque.some(x => x === "sac d'accessoires" || x === 'inventaire'), sansMinions = r && r.manque.includes('minions fabriqués');
  function preparer() {
    if (prix === Prix.p) return; prix = Prix.p; Moyens.vider(); passer = Moyens.passeur(fam);
    const cout = c => { const t = Object.keys(D.J.minions[c].t).map(Number); return Calc.minion({ P: Prix.p, J: D.J, mode: 'direct', craft: true }, c, Math.min(...t) - 1, Math.max(...t), 1).niveaux.map(n => ({ t: n.t, cout: n.complet ? n.cout : null })); };
    const x = Minions.restants(D.J, minions, cout, null, (c, t) => Acces.recette(`${c}_GENERATOR_${t}`).length > 0); chaines = [];
    for (const [c, l] of Object.entries(x.chaines)) { const bas = Math.max(x.niveau[c] + 1, Math.min(...Object.keys(D.J.minions[c].t))), pas = l.map((v, i) => ({ c: v, g: Niveau.MINION(bas + i) })); Niveau.morceaux(pas).forEach((m, i) => chaines.push({ ...m, suite: 'min:' + c, rang: i, i: `${c}_GENERATOR_${bas + m.a}`, n: esc(D.J.minions[c].nom), du: ROMAIN[bas + m.de], au: ROMAIN[bas + m.a], h: 'minions.html#cout/' + c, s: 'minions' })); }
  }
  function acheter() {
    preparer();
    const s = $('budget').value.trim(), v = s ? lireMontant(s) : bourse || 1e6; $('budget').setAttribute('aria-invalid', v === null);
    if (v === null) { $('achats').innerHTML = `<p class="erreur" role="alert">${L('Montant non compris. Exemples : 500k, 20M, 1,5Md.', "Can't read the budget. Examples: 500k, 20M, 1.5B.")}</p>`; return; }
    const veut = k => $('q-' + k).checked, l = [];
    if (veut('minions') && !sansMinions) l.push(...chaines);
    if (veut('accessoires') && !sansSac) {
      const f = new Set(collections), e = Object.fromEntries(fam.map((x, i) => [i, x.findLastIndex(y => f.has('a:' + y.id))]));
      const non = id => Acces.accessoire(A.cond[id], collections);
      for (const x of K.plan(fam, e, v, (i, de, k) => non(fam[i][k].id) ? null : passer(i, de, k)?.c ?? null).pas) l.push({ suite: 'acc:' + x.f, rang: x.k, c: x.c, g: x.g, i: x.id, n: esc(joli(x.id)), d: x.de >= 0 ? L(`à partir de ${esc(joli(fam[x.f][x.de].id))}`, `from ${esc(joli(fam[x.f][x.de].id))}`) : 'Accessory', h: lieu(x.id), s: 'accessoires' });
    }
    if (veut('musee')) {
      const C = window.COLLECTIONS, fait = new Set(); for (const k of collections) if (k.startsWith('m:')) for (let i = k.slice(2), n = 0; i && n < 20; i = C.suite[i], n++) fait.add(i);
      const miens = new Set(Plan.dons(C, collections, garde?.ids || [], Object.values(garde?.s?.tenue || {}).map(x => x.id), i => Moyens.meilleur(i)?.c, garde?.dons || []).l.map(x => x.id)), dons = [];
      for (const [cat, x] of Object.entries(C.musee)) if (cat !== 'special') for (const id of x) if (!fait.has(id) && C.xp[id]) { const p = (C.sets[id] || [id]), c = miens.has(id) ? 0 : p.map(i => Moyens.meilleur(i)?.c).reduce((a, y) => a === null || !fini(y) ? null : a + y, 0), avec = []; for (let i = C.suite[id], n = 0; i && n < 20; i = C.suite[i], n++) avec.push(i); dons.push({ id, c, g: C.xp[id], avec, p }); }
      for (const x of K.panier(dons, v).pris) l.push({ c: x.c, g: x.g, i: x.p[0], n: esc(x.p.length > 1 ? L(`${joli(x.p[0])} et le reste du set`, `${joli(x.p[0])} and the rest of the set`) : joli(x.id)), d: miens.has(x.id) ? L('Musée, tu l’as déjà', 'Museum, you already have it') : L('Musée', 'Museum'), h: 'collections.html#musee/' + encodeURIComponent(x.id), s: 'musee' });
    }
    const p = Niveau.panier(l, v), vus = Niveau.lignes(p.pris), VUS = 8, li = x => `<li>${dessin(x.i)}<div><b><a href="${x.h}">${x.n}</a></b><small>${x.du ? L('Niveau ', 'Tier ') + (x.du === x.au ? x.du : x.du + L(' à ', ' to ') + x.au) : x.d} · +${x.g} XP${x.c ? L(`, à ${coins(x.c / x.g)} l’XP`, `, at ${coins(x.c / x.g)} per XP`) : ''}</small></div><b>${x.c ? coins(x.c) : L('Gratuit', 'Free')}</b></li>`;
    $('achats').innerHTML = p.pris.length ? `<div class="tuiles"><div><span>${L('Tu gagnes', 'You gain')}</span><b>+${nf.format(p.g)} XP</b><small>${L(`soit ${nf1.format(p.g / 100)} niveau${p.g >= 200 ? 'x' : ''}`, `or ${nf1.format(p.g / 100)} level${p.g === 100 ? '' : 's'}`)}</small></div>${tuile(L('Pour', 'For'), `${coins(p.c)} coins`, L(`en ${vus.length} achat${vus.length > 1 ? 's' : ''}`, `in ${vus.length} purchase${vus.length > 1 ? 's' : ''}`))}${p.c ? tuile(L('Prix moyen', 'Average price'), coins(p.c / p.g), L('coins par XP', 'coins per XP')) : ''}</div>
      <ol class="mx-suite">${vus.slice(0, tout ? 1 / 0 : VUS).map(li).join('')}</ol>${vus.length > VUS && !tout ? `<p><button type="button" id="b-tout">${L(`Voir les ${vus.length - VUS} autres`, `See the other ${vus.length - VUS}`)}</button></p>` : ''}` : `<p>${L('Rien ne rentre dans ce budget parmi ce qui a un prix connu.', 'Nothing with a known price fits this budget.')}</p>`;
    if (sansSac || sansMinions) $('achats').insertAdjacentHTML('beforeend', `<p class="alerte">${L('Hypixel n’a pas donné', 'Hypixel did not give')} ${[sansSac && L('ton sac d’accessoires', 'your accessory bag'), sansMinions && L('tes minions fabriqués', 'your crafted minions')].filter(Boolean).join(L(' ni ', ' or '))}${L(' : ils ne sont pas proposés, pour ne pas te faire racheter ce que tu as.', ': they are not suggested, so you do not buy what you already have.')}</p>`);
    if ($('b-tout')) $('b-tout').onclick = () => { tout = true; acheter(); $('achats').querySelectorAll('.mx-suite a')[VUS]?.focus(); };
  }
  $('budget').placeholder = coins(bourse || 1e6); $('b-aide').textContent = bourse ? L('Vide : ta bourse et ta banque.', 'Empty: your purse and bank.') : L('Vide : 1 M.', 'Empty: 1M.');
  $('budget').value = memoire.lire('niveau-budget', '');
  $('form').onsubmit = e => e.preventDefault();
  $('form').onchange = () => { memoire.ecrire('niveau-budget', $('budget').value.trim()); tout = false; acheter(); };
  // Avant le premier affichage, le plus long est préparé par petits morceaux : la page ne se fige pas.
  const file = [preparer, ...Object.entries(window.COLLECTIONS.musee).filter(([c]) => c !== 'special').flatMap(([, x]) => x).flatMap(id => (window.COLLECTIONS.sets[id] || [id]).map(i => () => Moyens.meilleur(i)))];
  const suite = () => { const t = performance.now(); while (file.length && performance.now() - t < 12) file.shift()(); if (file.length) return setTimeout(suite);
    Prix.suivre(() => { if (!$('achats').contains(document.activeElement) || !$('achats').innerHTML) acheter(); }); };
  setTimeout(suite);
})();
