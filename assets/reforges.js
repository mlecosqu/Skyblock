// Page « Reforges ». Adresse : #ID d'un objet, ou #genre. Calculs : assets/reforges-calc.js.
(() => {
  const R = window.REFORGES, C = ReforgesCalc, H = window.HDV.p, P2 = EN ? ':' : ' :', fini = Number.isFinite;
  const GENRES = { epee: L('Épée', 'Sword'), arc: L('Arc', 'Bow'), casque: L('Casque', 'Helmet'), plastron: L('Plastron', 'Chestplate'), jambieres: L('Jambières', 'Leggings'), bottes: L('Bottes', 'Boots'), collier: L('Collier', 'Necklace'), cape: L('Cape', 'Cloak'), ceinture: L('Ceinture', 'Belt'), gants: L('Gants ou bracelet', 'Gloves or bracelet'), pioche: L('Pioche ou foreuse', 'Pickaxe or drill'), hache: L('Hache', 'Axe'), ferme: L('Outil de ferme', 'Farming tool'), canne: L('Canne à pêche', 'Fishing rod'), aspirateur: L('Aspirateur', 'Vacuum'), filet: L('Filet', 'Fishing net') };
  const BUTS = { degats: L('Dégâts', 'Damage'), sorts: L('Dégâts de sorts', 'Ability damage'), survie: L('Survie', 'Survival') }, DEPART = { pioche: 'Mining Fortune', hache: 'Foraging Fortune', ferme: 'Farming Fortune', canne: 'Sea Creature Chance', aspirateur: 'Farming Fortune', filet: 'Pull' };
  const RAR = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Divine'], EXEMPLE = { Damage: 200, Strength: 300, 'Crit Chance': 70, 'Crit Damage': 200, 'Attack Speed': 0, Ferocity: 0, Intelligence: 500, 'Ability Damage': 0, Health: 1500, Defense: 500 };
  const POURCENT = new Set(['Crit Chance', 'Crit Damage', 'Attack Speed', 'Ability Damage', 'Sea Creature Chance', 'Treasure Chance', 'Trophy Chance']);
  const garde = memoire.lire('profil', null), jeu = memoire.lire('stats-jeu', {}), lues = garde?.s?.s || null, cataLu = garde?.r?.cata ?? null, notees = memoire.lire('reforges-stats', {});
  const lue = k => fini(jeu?.[k]) ? jeu[k] : lues?.[k] ? Math.round(lues[k].reduce((a, x) => a + x[1], 0) * 10) / 10 : lues && k !== 'Damage' ? 0 : null;
  let etat = { g: 'plastron', id: null, r: 4, but: null, mien: null }, tout = false;
  const prix = i => { const l = [Prix.p[i]?.[0], H[i]?.[0]].filter(x => x > 0); return l.length ? Math.min(...l) : null; };
  // Pièces du joueur, avec leur reforge : la rareté monte d'un cran avec un Recombobulator.
  const miens = (garde?.refs || []).map(e => { const o = C.objet(R, e.id); return o && { ...o, r: Math.min(6, o.r + (e.u ? 1 : 0)), x: C.reconnaitre(R, o.g, e.id, e.r), brut: e.r, porte: e.p }; }).filter(Boolean);

  const val = (k, v) => `${v > 0 ? '+' : ''}${nf1.format(v)}${POURCENT.has(k) ? L(' %', '%') : ''} ${esc(k)}`, gain = v => BUTS[etat.but] ? `+${nf1.format(v)}${L(' %', '%')}` : `+${nf1.format(v)}${POURCENT.has(etat.but) ? L(' %', '%') : ''}`;
  const exemple = k => !fini(notees[k]) && lue(k) === null;
  const base = () => Object.fromEntries(Object.keys(EXEMPLE).map(k => [k, fini(notees[k]) ? notees[k] : lue(k) ?? EXEMPLE[k]])), cata = () => fini(notees.cata) ? notees.cata : cataLu ?? 0;
  const paye = y => !y.x.i ? L(`environ ${nf.format(y.c)} coins`, `about ${nf.format(y.c)} coins`) : y.c === null ? L('prix inconnu', 'unknown price') : `${coins(y.c)} coins`;

  const sansNom = m => m.brut ? `${L('reforge inconnue du site :', 'reforge unknown to the site:')} ${esc(m.brut)}` : L('sans reforge', 'no reforge');
  function pourquoi(t) {
    const b = t.base, h = t.haut, deux = t.l[1], l = [];
    if (deux) l.push(BUTS[etat.but] ? L(`${esc(h.x.n)} donne ${gain(h.v)}, contre ${gain(deux.v)} pour ${esc(deux.x.n)}, la suivante.`, `${esc(h.x.n)} gives ${gain(h.v)}, against ${gain(deux.v)} for ${esc(deux.x.n)}, the next one.`) : L(`${esc(h.x.n)} donne ${gain(h.v)} ${esc(etat.but)}, contre ${gain(deux.v)} pour ${esc(deux.x.n)}, la suivante.`, `${esc(h.x.n)} gives ${gain(h.v)} ${esc(etat.but)}, against ${gain(deux.v)} for ${esc(deux.x.n)}, the next one.`));
    if (etat.but === 'degats') { const c = b['Crit Chance']; l.push(c >= 100 ? L('Ton Crit Chance atteint déjà 100 % : celui des reforges ne compte plus.', 'Your Crit Chance is already at 100%: any more from a reforge does nothing.') : L(`${t.moi ? 'Sans la reforge actuelle, ton' : 'Ton'} Crit Chance est à ${nf1.format(c)} % : en gagner compte encore, jusqu’à 100 %.`, `${t.moi ? 'Without the current reforge, your' : 'Your'} Crit Chance is ${nf1.format(c)}%: more of it still helps, up to 100%.`)); if (b.Strength || b['Crit Damage']) l.push(b.Strength > b['Crit Damage'] ? L('Tu as plus de Strength que de Crit Damage : à points égaux, le Crit Damage rapporte plus.', 'You have more Strength than Crit Damage: point for point, Crit Damage gives more.') : L('Tu as plus de Crit Damage que de Strength : à points égaux, la Strength rapporte plus.', 'You have more Crit Damage than Strength: point for point, Strength gives more.')); if (c < 60 && b.Strength > b['Crit Damage']) l.pop(); }
    const moins = Object.entries(h.s).filter(x => x[1] < 0); if (moins.length) l.push(L(`Attention, elle enlève : ${moins.map(x => val(...x)).join(', ')}.`, `Careful, it takes away: ${moins.map(x => val(...x)).join(', ')}.`));
    return l.join(' ');
  }
  function ligne(y) {
    const p = y.x.i;
    return `<li>${p ? dessin(p) : dessin('ANVIL')}<div><b>${esc(y.x.n)}</b><small>${Object.entries(y.s).map(x => val(...x)).join(', ')}</small>${y.x.a ? `<small><b>${C.COMPTES.includes(y.x.n) && BUTS[etat.but] ? L('Effet compté', 'Effect counted') : L('Effet non compté', 'Effect not counted')}${P2}</b> <span lang="en">${esc(y.x.a)}</span></small>` : ''}<small>${p ? `<a href="${lieu(p)}">${esc(joli(p))}</a>${y.pierre !== null ? ` ${coins(y.pierre)}` : ''}${L(`, pose ${coins(y.pose)}`, `, ${coins(y.pose)} to apply`)}${y.x.q ? `, Mining ${y.x.q}` : ''}` : L(`Au forgeron, au hasard : 1 chance sur ${y.essais} à chaque essai`, `At the Blacksmith, random: 1 in ${y.essais} each try`)}</small></div><b>${gain(y.v)}<small>${paye(y)}</small></b></li>`;
  }
  function calculer() {
    const mien = etat.mien, t = C.classer(R, { ...etat, base: base(), cata: cata(), prix, actuelle: mien?.porte && BUTS[etat.but] ? mien.x : null }), VUS = 6, moi = mien?.x && t.l.find(y => y.x === mien.x), calc = !!BUTS[etat.but];
    const tuile = (n, y, s) => `<div><span>${n}</span><b>${esc(y.x.n)}</b><small>${gain(y.v)}, ${paye(y)}${s ? `. ${s}` : ''}</small></div>`;
    $('res').innerHTML = !t.haut ? `<p>${L('Aucune reforge ne sert ce but sur cet objet.', 'No reforge serves this goal on this item.')}</p>` : `<div class="tuiles">${tuile(L('La plus forte', 'The strongest'), t.haut)}${t.malin ? tuile(L('Presque aussi bien, moins cher', 'Almost as good, cheaper'), t.malin) : ''}${t.sans && t.sans !== t.haut && t.sans !== t.malin ? tuile(L('Sans pierre', 'Without a stone'), t.sans) : ''}</div>
      ${mien ? `<p class="d-note">${mien.x ? moi === t.haut ? L(`Tu as déjà ${esc(mien.x.n)}, la plus forte pour ce but.`, `You already have ${esc(mien.x.n)}, the strongest for this goal.`) : L(`Tu as ${esc(mien.x.n)} (${moi ? gain(moi.v) : L('rien pour ce but', 'nothing for this goal')}).`, `You have ${esc(mien.x.n)} (${moi ? gain(moi.v) : 'nothing for this goal'}).`) : mien.brut ? L(`Ta reforge actuelle (${esc(mien.brut)}) n’est pas dans nos données : elle n’est pas comparée.`, `Your current reforge (${esc(mien.brut)}) is not in our data: it is not compared.`) : L('Ton profil ne montre pas de reforge sur cet objet.', 'Your profile shows no reforge on this item.')}</p>` : ''}
      <p><b>${L('Pourquoi ?', 'Why?')}</b> ${pourquoi(t)}</p>
      <ol class="mx-suite rf-l">${t.l.slice(0, tout ? 1 / 0 : VUS).map(ligne).join('')}</ol>${t.l.length > VUS && !tout ? `<p><button type="button" id="b-tout">${L(`Voir les ${t.l.length - VUS} autres`, `See the other ${t.l.length - VUS}`)}</button></p>` : ''}
      ${calc ? `<p class="d-note">${L('Gain par rapport au même objet sans reforge.', 'Gain compared to the same item without a reforge.')} ${etat.but === 'survie' ? L('Survie = Health et Defense ensemble.', 'Survival = Health and Defense together.') : ''}</p>` : ''}`;
    const ex = calc ? C.CLES[etat.but].filter(k => exemple(k) && (k !== 'Damage' || C.possibles(R, etat.g, etat.id).some(x => x.s.Damage))) : []; if (ex.length) $('res').insertAdjacentHTML('afterbegin', `<p class="alerte">${L(`Calculé avec des valeurs d’exemple (${ex.join(', ')}). Ouvre « Tes stats » pour mettre les tiennes.`, `Computed with example values (${ex.join(', ')}). Open “Your stats” to enter yours.`)}</p>`);
    $('stats').hidden = !calc; if ($('b-tout')) $('b-tout').onclick = () => { tout = true; calculer(); };
  }
  function dessiner() {
    const { g, id, r } = etat, l = C.butsDe(R, g, id, r), arme = /^(epee|arc|canne)$/.test(g), but = etat.but, possibles = [...(DEPART[g] && g !== 'canne' ? [] : ['degats', 'sorts', 'survie']), ...l];
    etat.but = possibles.includes(but) ? but : possibles.includes(DEPART[g]) ? DEPART[g] : possibles[0];
    $('genre').innerHTML = Object.entries(GENRES).map(([k, n]) => `<option value="${k}"${k === g ? ' selected' : ''}>${n}</option>`).join('');
    $('rarete').innerHTML = RAR.map((n, i) => `<option value="${i}"${i === r ? ' selected' : ''}>${n}</option>`).join('');
    $('but').innerHTML = (possibles[0] === 'degats' ? `<optgroup label="${L('Calculé avec tes stats', 'Computed with your stats')}">${possibles.slice(0, 3).map(k => `<option value="${k}"${k === etat.but ? ' selected' : ''}>${BUTS[k]}</option>`).join('')}</optgroup>` : '') + `<optgroup label="${L('Une seule stat', 'A single stat')}">${l.map(k => `<option${k === etat.but ? ' selected' : ''}>${esc(k)}</option>`).join('')}</optgroup>`;
    $('objet').value = id ? joli(id) : ''; $('objet').setAttribute('aria-invalid', 'false'); $('o-dit').textContent = '';
    $('miens').innerHTML = miens.length ? `<p><b>${L('Tes pièces', 'Your pieces')}</b></p><div class="rf-m">${miens.map((m, i) => `<button type="button" data-mien="${i}" aria-pressed="${etat.mien === m}">${dessin(m.id)}<span>${esc(joli(m.id))}<small>${m.x ? esc(m.x.n) : sansNom(m)}</small></span></button>`).join('')}</div>` : '';
    champs(); tout = false; calculer();
  }
  function champs() {
    const k = C.CLES[etat.but]; if (!k) return; const b = base();
    $('stats-c').innerHTML = [...k, 'cata'].map(x => `<label>${x === 'cata' ? L('Niveau de Catacombs', 'Catacombs level') : x === 'Damage' ? L("Damage de l'arme", 'Weapon Damage') : x}<input data-s="${x}" inputmode="decimal" autocomplete="off" value="${x === 'cata' ? cata() : b[x]}"></label>`).join('');
    const ex = k.filter(exemple); $('stats-d').textContent = ex.length ? L(`Valeurs d’exemple, à remplacer par les tiennes : ${ex.join(', ')}.`, `Example values, replace them with yours: ${ex.join(', ')}.`) : L('Lues dans ton profil ou écrites par toi. Corrige-les si le jeu affiche autre chose.', 'Read from your profile or typed by you. Correct them if the game shows something else.');
  }
  const choisir = o => { etat = { ...etat, id: o.id, g: o.g, but: R.sorts.includes(o.id) ? 'sorts' : etat.but === 'sorts' ? null : etat.but, r: o.r, mien: o.porte !== undefined || 'x' in o ? o : miens.find(m => m.id === o.id) || null }; if (etat.mien) etat.r = etat.mien.r; };
  function lireAdresse() { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* adresse abîmée */ } const o = GENRES[h] ? { id: null, g: h, r: etat.r } : h && C.objet(R, h); if (o) choisir(o); dessiner(); if (h && !o) $('o-dit').textContent = L('Cet objet ne se reforge pas, ou le site ne le connaît pas.', 'This item cannot be reforged, or the site does not know it.'); }
  const aller = h => { history.replaceState(null, '', '#' + encodeURIComponent(h)); };

  let noms = null; const lister = () => { if (noms) return; noms = new Map(); for (const g in R.o) for (const x of R.o[g].split(',')) { const id = x.slice(0, -2), n = joli(id); if (!noms.has(n.toLowerCase())) noms.set(n.toLowerCase(), id); } $('noms').innerHTML = [...noms.values()].map(i => `<option value="${esc(joli(i))}">`).join(''); };
  $('objet').onfocus = lister;
  $('objet').onchange = () => { lister(); const v = $('objet').value.trim(); if (!v) { etat.id = null; etat.mien = null; aller(etat.g); return dessiner(); } const id = noms.get(v.toLowerCase()); if (!id) { $('objet').setAttribute('aria-invalid', 'true'); $('o-dit').textContent = L('Objet introuvable : choisis-le dans la liste, ou choisis seulement son type.', 'Item not found: pick it from the list, or just pick its type.'); return; } choisir(C.objet(R, id)); aller(id); dessiner(); };
  $('genre').onchange = e => { etat = { ...etat, g: e.target.value, id: null, mien: null }; aller(etat.g); dessiner(); };
  $('rarete').onchange = e => { etat.r = +e.target.value; dessiner(); };
  $('but').onchange = e => { etat.but = e.target.value; champs(); tout = false; calculer(); };
  $('miens').onclick = e => { const b = e.target.closest('[data-mien]'); if (!b) return; const m = miens[+b.dataset.mien]; choisir(m); aller(m.id); dessiner(); $('miens').querySelector(`[data-mien="${b.dataset.mien}"]`).focus(); };
  $('stats-c').onchange = e => { const k = e.target.dataset.s, t = e.target.value.trim().replace(/[\s%\u202f\u00a0]/g, ''), n = parseFloat(EN ? t.replace(/,/g, '') : t.replace(',', '.')); if (!t) delete notees[k]; else if (!fini(n) || n < 0 || n > 1e6) { e.target.setAttribute('aria-invalid', 'true'); return; } else notees[k] = n; e.target.setAttribute('aria-invalid', 'false'); memoire.ecrire('reforges-stats', notees); if (!t) champs(); calculer(); };
  addEventListener('hashchange', lireAdresse); $('f-rf').onsubmit = e => e.preventDefault();
  lireAdresse(); Prix.suivre(() => calculer());
})();
