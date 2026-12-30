// Page arbres.html : optimiseur du Heart of the Mountain et du Heart of the Forest. Calculs : assets/arbres-calc.js. Réglages et arbre du joueur : clé carnet.arbres.
{
  const W = window.ARBRES, C = ArbresCalc, garde = memoire.lire('arbres', {}), objet = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, sauver = () => memoire.ecrire('arbres', garde);
  let quel = 'hotm', plan = null, vue = 'plan', minuteur = 0, jeton = 0;
  const etat = () => { const e = garde[quel] = objet(garde[quel]); for (const k of ['budget', 'base', 'options', 'garder', 'moi']) e[k] = objet(e[k]); if (!Array.isArray(e.eviter)) e.eviter = []; return e; };
  const A = () => W[quel], perk = i => A().perks.find(p => p[0] === i), n0 = x => nf.format(x), pc = x => nf1.format(x * 100) + L(' %', '%');
  const valeurDe = (p, k, n) => nf2.format(C.effet(p, k, n)), texte = (p, n) => p[9].replace(/\{(\w+)\}/g, (_, k) => valeurDe(p, k, n));
  const dessin = p => Icones.image(p[8]), monnaie = m => A().monnaies[m][0];
  const palier = () => Math.max(1, Math.min(A().paliers.length, Math.floor(+etat().palier) || 7));
  const depense = m => Object.entries(etat().moi).reduce((s, [i, n]) => { const p = perk(i); return p && p[5] === m ? s + C.total(p, n) : s; }, 0);
  // Réglages du calcul. La réserve vide veut dire « sans limite » ; sinon la poudre déjà dans l'arbre s'ajoute, puisqu'une réinitialisation la rend.
  function conf(plus = {}) {
    const e = etat(), b = {}; for (const m in A().monnaies) { const x = lireMontant(e.budget[m] ?? ''); b[m] = x === null ? null : x + depense(m); }
    return { palier: palier(), coeur: e.coeur ?? 1, but: e.but, budget: b, base: e.base, options: e.options, garder: e.garder, eviter: e.eviter, ...plus };
  }
  const NOMS = { vit: ['Mining Speed', ''], hb: [L('Vitesse grâce aux capacités, en moyenne', 'Speed from abilities, on average'), '%'], for: ['Mining Fortune', ''], pri: ['Pristine', ''], sps: ['Gemstone Spread', ''], sp: ['Mining Spread', ''], trouve: [L('Mineshafts trouvés', 'Mineshafts found'), '%'], corps: [L('Frozen Corpse de plus', 'Extra Frozen Corpse'), '%'], butin: [L('Objet de plus par Corpse', 'Extra item per Corpse'), '%'], vang: ['Vanguard Corpse', '%'], ferraille: ['Suspicious Scrap', '%'],
    po: [L('Poudre', 'Powder'), '%'], ch: [L('Coffres trouvés', 'Chests found'), '%'], sa: ['Wisdom', ''], swe: ['Sweep', ''], ffo: ['Foraging Fortune', ''], cad: [L('Butin des Tree Gifts', 'Tree Gift loot'), '%'], star: [L('Points de concours', 'Contest points'), '%'], hf: ['Hunter Fortune', ''], combat: [L('Stats de combat', 'Combat stats'), '%'], temps: [L('Objets forgés dans le même temps', 'Items forged in the same time'), '%'] };

  function formulaire() {
    const e = etat(), a = A(), b = C.but(a, e);
    const nombres = (n, v, d = 1) => Array.from({ length: n - d + 1 }, (_, i) => `<option${i + d === v ? ' selected' : ''}>${i + d}</option>`).join('');
    const choix = l => l.map(x => `<option value="${x[0]}"${x === b ? ' selected' : ''}>${x[1]}</option>`).join('');
    $('form').innerHTML = `<label class="large">${L('Ton but', 'Your goal')}<select data-k="but">${choix(a.buts.filter(x => !x[5]))}${a.buts.some(x => x[5]) ? `<optgroup label="${L('Spécialisations', 'Specializations')}">${choix(a.buts.filter(x => x[5]))}</optgroup>` : ''}</select><small>${b[4]}</small></label>
      <label>${L(`Palier ${a.court}`, `${a.court} tier`)}<select data-k="palier">${nombres(a.paliers.length, palier())}</select></label>
      <label>${quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'}<select data-k="coeur"${palier() < 5 ? ' disabled' : ''}>${palier() < 5 ? `<option>${L('Dès le palier 5', 'From tier 5')}</option>` : nombres(a.coeurs.jetons.length - 1, C.coeur(a, conf()))}</select></label>
      ${Object.entries(a.monnaies).map(([m, [n]]) => `<label class="large">${n}${L(' en réserve', ' in reserve')}<input data-m="${m}" autocomplete="off" placeholder="${L('Vide : sans limite', 'Empty: no limit')}" value="${esc(e.budget[m] ?? '')}">${depense(m) ? `<small>${L(`Plus ${n0(depense(m))} déjà dans ton arbre.`, `Plus ${n0(depense(m))} already in your tree.`)}</small>` : ''}<small class="alerte" data-err="${m}"></small></label>`).join('')}
      ${a.options.map(([k, n]) => `<label class="coche large"><input type="checkbox" data-o="${k}"${e.options[k] ? ' checked' : ''}>${n}</label>`).join('')}
      <details class="large" id="stats"><summary>${L('Mes stats sans cet arbre', 'My stats without this tree')}</summary><p class="d-note">${L("Elles servent à équilibrer les perks entre eux. Vide, la page prend le chiffre en gris, notre supposition.", 'They balance the perks against each other. If empty, the page uses the gray number, our assumption.')}</p><div class="champs">${a.reglages.map(([k, n, d, max]) => `<label>${n}<input type="number" inputmode="decimal" min="0" max="${max}" step="any" data-b="${k}" placeholder="${d}" value="${esc(e.base[k] ?? '')}"></label>`).join('')}</div></details>`;
    erreurs();
  }
  const erreurs = () => { for (const x of document.querySelectorAll('[data-err]')) { const v = etat().budget[x.dataset.err]; x.textContent = v && lireMontant(v) === null ? L('Montant illisible, écris par exemple 1,5M. Compté sans limite.', 'Unreadable amount, write 1.5M for example. Counted as no limit.') : ''; } };

  function grille() {
    const a = A(), e = etat(), niv = vue === 'plan' ? plan.niv : e.moi, pal = palier(), cases = C.cases(a), coeurOk = pal >= 5, la = n => n.p ? !!niv[n.id] : coeurOk && n.v.some(j => cases[j].p && niv[cases[j].id]);
    const l = [];
    for (let y = a.paliers.length; y; y--) {
      l.push(`<span class="ar-pal${y > pal ? ' ferme' : ''}" aria-hidden="true">${y}</span>`);
      for (let x = 0; x < 7; x++) {
        const n = cases.find(c => c.x === x && c.y === y); if (!n) { l.push('<i></i>'); continue; }
        const ici = la(n), lien = (dx, dy) => ici && n.v.some(j => cases[j].x === x + dx && cases[j].y === y + dy && la(cases[j])), cl = `${ici ? ' pris' : ''}${y > pal ? ' ferme' : ''}${lien(1, 0) ? ' a-droite' : ''}${lien(0, -1) ? ' a-bas' : ''}`;
        if (!n.p) { const c = C.coeur(a, conf()); l.push(`<button type="button" class="ar-case coeur${cl}" data-p="${n.id}" aria-label="${quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'}, ${L('niveau', 'level')} ${c}">${Icones.image('coeur,ff5a5a')}<b>${c}</b></button>`); continue; }
        const v = niv[n.id] || 0, utile = vue === 'plan' && ici && sert(n.id), change = vue === 'plan' && Object.keys(e.moi).length && v !== (e.moi[n.id] || 0) && v;
        const dit = `${n.p[1]}, ${v ? L(`niveau ${v} sur ${n.p[4]}`, `level ${v} of ${n.p[4]}`) : y > pal ? L(`palier ${y}`, `tier ${y}`) : L('pas pris', 'not taken')}${vue === 'plan' && v && !utile ? L(', passage', ', passage') : ''}${e.garder[n.id] ? L(', toujours pris', ', always taken') : ''}${e.eviter.includes(n.id) ? L(', jamais pris', ', never taken') : ''}`;
        l.push(`<button type="button" class="ar-case${cl}${v >= n.p[4] ? ' max' : ''}${vue === 'plan' && ici && !utile ? ' passage' : ''}" data-p="${n.id}" aria-label="${esc(dit)}" title="${esc(n.p[1])}">${dessin(n.p)}${v ? `<b>${v}</b>` : ''}${change ? `<em aria-hidden="true"></em>` : ''}${e.garder[n.id] ? '<u aria-hidden="true">+</u>' : e.eviter.includes(n.id) ? '<u aria-hidden="true">×</u>' : ''}</button>`);
      }
    }
    return `<div class="ar-grille">${l.join('')}</div>`;
  }
  // Raison d'un perk conseillé : ce qu'il ajoute, ce qu'il ouvre, ou ton choix.
  const noms3 = l => { const u = l.filter(i => sert(i)), v = (u.length ? u : l).map(i => perk(i)[1]); return esc(v.slice(0, 3).join(', ')) + (v.length > 3 ? L(` et ${v.length - 3} autre${v.length > 4 ? 's' : ''}`, ` and ${v.length - 3} more`) : ''); };
  function raison(i, c = conf(), niv = plan.niv) {
    const a = A(), g = C.apport(a, c, niv, i), o = i === a.perks[0][0] ? [] : C.ouvre(a, c, niv, i), l = [];
    if (g > .0005) l.push(L(`${pc(g)} de résultat en plus`, `${pc(g)} more output`)); if (C.but(a, c)[3].includes(i)) l.push(L('perk clé de ce but', 'key perk for this goal')); if (etat().garder[i]) l.push(L('tu l’as demandé', 'you asked for it')); if (o.length) l.push(L(`ouvre ${noms3(o)}`, `opens ${noms3(o)}`)); if (i === a.perks[0][0]) l.push(L('point de départ de l’arbre', 'starting point of the tree'));
    return l.join(L(' ; ', '; ')) || L('sert de passage', 'used as a passage');
  }
  // Raison d'un perk laissé de côté : on refait le calcul en l'imposant.
  function pasPris(p) {
    const e = etat(), c = conf(); if (e.eviter.includes(p[0])) return L('Tu as demandé de ne jamais le prendre.', 'You asked never to take it.'); if (p[3] > palier()) return L(`Il demande le palier ${p[3]}, tu es au ${palier()}.`, `It needs tier ${p[3]}, you are at ${palier()}.`);
    const r = C.optimiser(A(), { ...c, garder: { ...c.garder, [p[0]]: 1 } }); if (r.manque.includes(p[0])) return L('Tu n’as pas assez de tokens pour l’atteindre.', 'You do not have enough tokens to reach it.');
    const g = 1 - Math.exp(r.note - plan.note); return g > .0005 ? L(`Le prendre ferait perdre ${pc(g)} de résultat : ses tokens servent mieux ailleurs.`, `Taking it would cost ${pc(g)} of your output: its tokens are better used elsewhere.`) : L('Il n’aide pas ce but, mais tu peux l’imposer sans rien perdre.', 'It does not help this goal, but you can force it without losing anything.');
  }
  const pourquoiNiveau = (p, n) => { const c = conf(); if (!n || n >= p[4]) return ''; if (!sert(p[0])) return L(' Le niveau 1 suffit : monter plus n’aide pas ce but.', ' Level 1 is enough: going higher does not help this goal.'); return c.budget[p[5]] === null ? '' : L(` Il s’arrête au niveau ${n} : le suivant coûte ${coins(C.cout(p, n + 1))}, et ta réserve rapporte plus ailleurs ou ne suffit plus.`, ` It stops at level ${n}: the next one costs ${coins(C.cout(p, n + 1))}, and your reserve is better spent elsewhere or runs out.`); };
  // Spécialisation : pourquoi ces perks, d'où vient le conseil, ce qui reste à vérifier.
  function special(b) {
    const s = b[5]; if (!s) return ''; const liste = l => `<ul class="ar-ecart">${l.map(x => `<li>${x}</li>`).join('')}</ul>`, loin = b[3].map(perk).filter(p => p[3] > palier());
    return `${loin.map(p => `<p class="alerte">${L(`${esc(p[1])} s’ouvre au palier ${p[3]}, tu es au ${palier()} : tu ne peux pas encore le prendre.`, `${esc(p[1])} opens at tier ${p[3]}, you are at ${palier()}: you cannot take it yet.`)}</p>`).join('')}
      <h2>${L('Pourquoi ces perks', 'Why these perks')}</h2>${liste(s.pour)}${s.flou.length ? `<h2>${L('À vérifier en jeu', 'To check in game')}</h2>${liste(s.flou)}` : ''}
      <p class="d-note">${L('Sources, lues le', 'Sources, read on')} ${new Date(s.lu + 'T12:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })}${L(' :', ':')} ${s.src.map(([n, u]) => `<a href="${u}" rel="noopener">${esc(n)}</a>`).join(', ')}.</p>`;
  }
  let utiles = new Set(); const sert = i => utiles.has(i);
  function resultat() {
    const a = A(), c = conf(), e = etat(), b = C.but(a, c), fact = C.facteurs(a, c, plan.niv), aMoi = Object.keys(e.moi).length, note = i => C.score(a, c, i);
    const nom = (d, k) => NOMS[typeof d === 'string' ? d : k[0]], tuiles = b[2].map(([d, k], i) => [nom(d, k), fact[i]]).filter(x => x[1] > .005);
    const gain = aMoi ? Math.exp(plan.note - note(e.moi)) - 1 : null, x = aMoi ? C.ecart(a, e.moi, plan.niv) : null, limite = Object.values(c.budget).some(v => v !== null);
    const noms = l => l.map(i => `<b>${esc(perk(i)[1])}</b>`).join(', ');
    $('res').innerHTML = `<div class="d-modes ar-vues" role="group" aria-label="${L('Arbre affiché', 'Tree shown')}"><button type="button" data-vue="plan" aria-pressed="${vue === 'plan'}">${L('Arbre conseillé', 'Best tree')}</button><button type="button" data-vue="moi" aria-pressed="${vue === 'moi'}">${L('Mon arbre', 'My tree')}</button></div>
      ${vue === 'moi' ? `<p>${aMoi ? L(`${Object.keys(e.moi).length} perks notés. Touche une case pour changer un niveau.`, `${Object.keys(e.moi).length} perks saved. Tap a square to change a level.`) : L('Touche chaque perk que tu as déjà et donne son niveau. La page dira ensuite quoi changer.', 'Tap each perk you already have and enter its level. The page will then tell you what to change.')}${SERVEUR ? ` <a href="parcours.html">${L('Remplir depuis mon profil Hypixel', 'Fill in from my Hypixel profile')}</a>` : ''}</p>${e.inconnus?.length ? `<p class="alerte">${L('Perks de ton profil que la page ne reconnaît pas :', 'Perks from your profile this page does not know:')} ${e.inconnus.map(esc).join(', ')}.</p>` : ''}` : ''}
      ${grille()}
      ${vue === 'plan' ? `<p class="ar-legende"><span><i class="l1"></i>${L('utile à ton but', 'useful for your goal')}</span><span><i class="l2"></i>${L('passage, niveau 1 suffit', 'passage, level 1 is enough')}</span>${aMoi ? `<span><i class="l3"></i>${L('différent de ton arbre', 'different from your tree')}</span>` : ''}</p>` : aMoi ? `<p><button type="button" id="vider">${L('Effacer mon arbre', 'Clear my tree')}</button></p>` : ''}
      ${plan.manque.length ? `<p class="alerte">${L('Impossible à ce palier ou avec tes tokens :', 'Not possible at this tier or with your tokens:')} ${noms(plan.manque)}.</p>` : ''}
      ${vue === 'plan' ? special(b) : ''}
      <h2>${L('Ce que donne l’arbre conseillé', 'What the best tree gives')}</h2>
      <div class="tuiles">${tuiles.map(([[n, u], v]) => `<div><span>${n}</span><b>+${nf1.format(v)}${u ? L(' ', '') + u : ''}</b></div>`).join('')}<div class="neutre"><span>Tokens</span><b>${plan.pris} / ${plan.jetons}</b></div>${gain !== null ? `<div><span>${L('Par rapport à ton arbre', 'Compared with your tree')}</span><b>${gain > .0005 ? '+' + pc(gain) : L('Déjà le meilleur', 'Already the best')}</b></div>` : ''}</div>
      ${plan.jetons > plan.pris ? `<p>${L(`Il te reste ${plan.jetons - plan.pris} token${plan.jetons - plan.pris > 1 ? 's' : ''} : rien d'autre n'aide ce but avec tes réglages. Touche un perk qui te plaît et choisis « Toujours le prendre ».`, `You have ${plan.jetons - plan.pris} token${plan.jetons - plan.pris > 1 ? 's' : ''} left: nothing else helps this goal with your settings. Tap a perk you like and choose “Always take it”.`)}</p>` : ''}
      ${x && (x.retirer.length || x.ajouter.length || x.monter.length || x.baisser.length) ? `<h2>${L('Ce qui change', 'What changes')}</h2><ul class="ar-ecart">${[[L('À retirer', 'Remove'), x.retirer], [L('À ajouter', 'Add'), x.ajouter], [L('À monter', 'Level up'), x.monter], [L('À laisser plus bas', 'Keep lower'), x.baisser]].filter(y => y[1].length).map(([t, l]) => `<li>${t}${L(' :', ':')} ${noms(l)}</li>`).join('')}</ul>${x.retirer.length || x.baisser.length ? `<p class="d-note">${L(`Il faut réinitialiser l'arbre. C'est gratuit et tu récupères tes tokens et ta poudre, sauf celle mise dans le ${quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'}.`, `You need to reset the tree. It is free and gives back your tokens and ${quel === 'hotm' ? 'powder' : 'Whispers'}, except what you put in the ${quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'}.`)}</p>` : ''}` : ''}
      ${b[5] && x?.ajouter.length ? `<p class="d-note">${L('« À ajouter » veut dire : absent des niveaux notés ici. Si tu as déjà ce perk en jeu, fie-toi au jeu.', '“Add” means: not in the levels saved here. If you already have the perk in game, trust the game.')}</p>` : ''}
      <h2>${L('Dans quel ordre', 'In what order')}</h2><ol class="mx-suite ar-ordre">${plan.ordre.map((i, k) => { const p = perk(i), n = plan.niv[i], t = C.total(p, n), u = sert(i) || e.garder[i] || b[3].includes(i); return `<li>${dessin(p)}<div><button type="button" class="lien" data-p="${i}">${k + 1}. ${esc(p[1])}</button>${u ? `<small>${esc(texte(p, n))}</small>` : ''}<small><b>${L('Pourquoi ?', 'Why?')}</b> ${raison(i)}.</small></div><div class="ar-niv"><b>${p[4] > 1 ? `${n} / ${p[4]}` : ''}</b>${t ? `<small>${coins(t)} ${monnaie(p[5]).split(' ')[0]}</small>` : ''}</div></li>`; }).join('')}</ol>
      <h2>${L('Ce que ça coûte', 'What it costs')}</h2><ul class="ar-ecart">${Object.keys(a.monnaies).map(m => `<li>${monnaie(m)}${L(' :', ':')} <b>${n0(plan.depense[m])}</b>${c.budget[m] !== null ? L(`, il t'en reste ${n0(plan.reste[m])}`, `, ${n0(plan.reste[m])} left`) : ''}</li>`).join('')}</ul>
      <div id="suite"></div>`;
    if (limite) { const l = C.suivants(a, c, plan.niv); if (l.length) $('suite').innerHTML = `<h2>${L('Et ensuite', 'What next')}</h2><ol class="mx-suite">${l.map(y => `<li>${dessin(perk(y.id))}<div><b>${esc(perk(y.id)[1])}, ${L('niveau', 'level')} ${y.n}</b><small>${esc(texte(perk(y.id), y.n))}</small></div><div class="ar-niv"><b>${coins(y.cout)}</b><small>${monnaie(perk(y.id)[5])}</small></div></li>`).join('')}</ol>`; }
    // Un palier de plus, ou un niveau de cœur de plus : deux calculs entiers, faits après l'affichage.
    const moi = ++jeton, p = palier(), k = C.coeur(a, c), l = [], plus = n => Math.exp(n - plan.note) - 1, dire = (t, g) => l.push(`<li>${t}${L(' :', ':')} <b>${g > .0005 ? '+' + pc(g) : L('rien de plus pour ce but', 'nothing more for this goal')}</b></li>`);
    const faire = [
      () => { if (b[0] === 'forge' && p < 7) { const g = plus(C.optimiser(a, conf({ palier: p + 1 })).note); l.push(`<li>${L(`Au palier ${p + 1} (${n0(a.xp[p] - a.xp[p - 1])} XP de plus) :`, `At tier ${p + 1} (${n0(a.xp[p] - a.xp[p - 1])} more XP):`)} <b>${p < 2 ? L('la Forge s’ouvre, avec 2 emplacements', 'the Forge opens, with 2 slots') : L('un emplacement de forge de plus', 'one more forge slot')}${g > .0005 ? L(` et +${pc(g)} d’objets forgés`, ` and +${pc(g)} items forged`) : ''}</b></li>`); }
        else if (p < a.paliers.length) dire(L(`Au palier ${p + 1} (${n0(a.xp[p] - a.xp[p - 1])} XP de plus)`, `At tier ${p + 1} (${n0(a.xp[p] - a.xp[p - 1])} more XP)`), plus(C.optimiser(a, conf({ palier: p + 1 })).note)); },
      () => { if (k && k < a.coeurs.jetons.length - 1) dire(`${quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'} ${k + 1} (${n0(a.coeurs.couts[k][1])} ${monnaie(a.coeurs.couts[k][0])}, ${a.coeurs.dit[k].replace(/\.$/, '')})`, plus(C.optimiser(a, conf({ coeur: k + 1 })).note)); },
      () => { if (l.length) $('suite').insertAdjacentHTML('beforeend', `<h2>${L('Ce que t’apporterait la suite', 'What the next steps would bring')}</h2><ul class="ar-ecart">${l.join('')}</ul>`); },
    ], suivant = () => { if (moi !== jeton || !$('suite')) return; faire.shift()(); if (faire.length) setTimeout(suivant); };
    setTimeout(suivant, 60);
  }
  // Haut de la partie HotM : la poudre qu'il reste à gagner et le plus court pour y arriver. Rien n'est gardé, sauf le dernier calcul.
  let fini = null, cle = '';
  function finir() {
    const z = $('finir'); z.hidden = quel !== 'hotm'; if (z.hidden) { z.innerHTML = ''; return; }
    const a = A(), e = etat(), c = conf(), neuf = JSON.stringify([c.palier, c.coeur, c.but, c.base, c.options, c.garder, c.eviter, e.moi]); if (neuf !== cle) { fini = C.finir(a, c, e.moi); cle = neuf; }
    const { fin, manque, tout, arbre, achats } = fini, b = C.but(a, c), k = C.coeur(a, c), p = palier(), P10 = a.paliers.length, K = a.coeurs.couts.length, cf = { ...c, palier: P10, coeur: K, budget: {} }, aMoi = Object.keys(e.moi).length, inconnu = L('Inconnu', 'Unknown'), ouverts = new Set([...z.querySelectorAll('details[open]')].map(x => x.dataset.d));
    const plis = (d, titre, corps) => `<details class="mod" data-d="${d}"${ouverts.has(d) ? ' open' : ''}><summary>${titre}</summary>${corps}</details>`, lien = i => `<button type="button" class="lien" data-p="${i}">${esc(perk(i)[1])}</button>`;
    const reserve = m => lireMontant(e.budget[m] ?? ''), aGagner = m => manque[m].reste === null ? null : Math.max(0, manque[m].reste - (reserve(m) || 0)), termine = Object.keys(a.monnaies).every(m => aGagner(m) === 0);
    const tuile = m => {
      const x = manque[m], g = aGagner(m), t = tout[m].reste, r = reserve(m);
      return `<div><span>${monnaie(m)}</span><b>${g === null ? inconnu : g ? n0(g) : L('Terminé', 'Done')}</b>${x.total === null ? `<small>${L('Coût inconnu :', 'Unknown cost:')} ${x.inconnus.map(i => esc(perk(i)[1])).join(', ')}.</small>` : `<progress max="${x.total}" value="${Math.min(x.total, x.fait + (r || 0))}" aria-label="${L(`${monnaie(m)} déjà gagnée`, `${monnaie(m)} already earned`)}"></progress><small>${L(`${n0(Math.min(x.total, x.fait + (r || 0)))} sur ${n0(x.total)}${r ? ', réserve comprise' : ''}`, `${n0(Math.min(x.total, x.fait + (r || 0)))} of ${n0(x.total)}${r ? ', reserve included' : ''}`)}</small>`}<small>${L('Les 45 perks et le Core :', 'All 45 perks and the Core:')} ${t === null ? inconnu : n0(Math.max(0, t - (r || 0)))}</small></div>`;
    };
    const etapes = [], memes = b[0] === 'poudre', cher = Object.entries(achats).filter(x => x[1].length), buff = arbre?.niv.powder_buff, xpBuff = perk('powder_buff')[3];
    if (arbre) etapes.push(`<b>${L(`Prends l’arbre « Poudre », au palier ${p}.`, `Take the “Powder” tree, at tier ${p}.`)}</b> ${buff ? L(`Pourquoi ? Powder Buff monte jusqu’à +${n0(C.effet(perk('powder_buff'), 'po', buff))} % de poudre, quelle que soit la source.`, `Why? Powder Buff goes up to +${n0(C.effet(perk('powder_buff'), 'po', buff))}% powder from any source.`) : p < xpBuff ? L(`Pourquoi ? Il aide à farmer la poudre. Vise vite le palier ${xpBuff} : Powder Buff s’y ouvre et donne jusqu’à +50 % de poudre.`, `Why? It helps you farm powder. Aim for tier ${xpBuff} early: Powder Buff opens there and gives up to +50% powder.`) : L('Pourquoi ? Il aide à farmer la poudre.', 'Why? It helps you farm powder.')} ${memes ? '' : L('Cette poudre n’est pas perdue : une réinitialisation gratuite te la rend.', 'This powder is not lost: a free reset gives it back.')}
      ${cher.length ? `<p>${L('Monte ces perks dans cet ordre, le plus rentable par poudre d’abord :', 'Level these perks in this order, best value per powder first:')}</p><ul class="ar-ecart">${cher.map(([m, l]) => `<li><b>${monnaie(m)}</b><ol>${l.map(x => `<li>${lien(x.id)}, ${L('niveau', 'level')} ${x.n} (${coins(x.cout)})${L('\u00a0:', ':')} ${esc(texte(perk(x.id), x.n).replace(/^./, y => y.toLowerCase()))}</li>`).join('')}</ol></li>`).join('')}</ul>` : `<p>${L('Tes niveaux suffisent déjà : rien à acheter pour cette étape.', 'Your levels are already enough: nothing to buy for this step.')}</p>`}
      ${plis('chemin', L('Les perks à prendre, dans l’ordre', 'Perks to take, in order'), `<p>${arbre.ordre.map(lien).join(', ')}.</p>`)}`);
    if (k < K) { const [m, n] = a.coeurs.couts[k]; etapes.push(`<b>${p < 5 ? L('Au palier 5, monte le Core of the Mountain.', 'At tier 5, level up the Core of the Mountain.') : L(`Monte le Core of the Mountain au niveau ${k + 1}${n ? ` : ${n0(n)} ${monnaie(m)}` : ''}.`, `Raise the Core of the Mountain to level ${k + 1}${n ? `: ${n0(n)} ${monnaie(m)}` : ''}.`)}</b> ${p < 5 ? '' : L('Pourquoi ? Ce niveau donne ceci : ', 'Why? This level gives: ') + a.coeurs.dit[k].replace(/^./, x => x.toLowerCase())} ${L('Les niveaux 4, 6 et 9 font gagner plus de poudre par bloc. Ce que tu y mets n’est jamais rendu.', 'Levels 4, 6 and 9 give more powder per block. What you put in is never given back.')} <button type="button" class="lien" data-p="${a.coeur}">${L('Voir ses 10 niveaux', 'See its 10 levels')}</button>`); }
    if (p < P10) etapes.push(`<b>${L(`Monte au palier ${P10} : ${n0(a.xp[P10 - 1] - a.xp[p - 1])} XP au plus.`, `Reach tier ${P10}: ${n0(a.xp[P10 - 1] - a.xp[p - 1])} XP at most.`)}</b> ${L('Pourquoi ? Chaque palier donne des tokens et ouvre une ligne de perks.', 'Why? Each tier gives tokens and opens a row of perks.')}`);
    etapes.push(`<b>${memes ? L('Finis cet arbre.', 'Finish this tree.') : L(`Quand tu as assez de poudre, réinitialise l’arbre et place celui de « ${b[1]} ».`, `Once you have enough powder, reset the tree and set up the one for “${b[1]}”.`)}</b> ${memes ? '' : L('Pourquoi ? Tu récupères tes tokens et la poudre des perks, et tu la mets là où elle sert à ton but.', 'Why? You get back your tokens and the powder from your perks, and put it where it helps your goal.')}
      ${plis('fin', L(`Les ${fin.pris} perks de l’arbre fini, dans l’ordre`, `The ${fin.pris} perks of the finished tree, in order`), `<ol class="ar-fin">${fin.ordre.map(i => { const q = perk(i), n = fin.niv[i], v = e.moi[i] || 0; return `<li>${lien(i)}, ${L('niveau', 'level')} ${n} / ${q[4]}${L(' :', ':')} <b>${v >= n ? L('terminé', 'done') : n < 2 ? '1 token' : C.coutConnu(q) ? n0(C.total(q, n) - C.total(q, v)) + ' ' + monnaie(q[5]) : inconnu}</b><small>${L('Pourquoi ?', 'Why?')} ${raison(i, cf, fin.niv)}.</small></li>`; }).join('')}</ol>`)}`);
    z.innerHTML = `<h2>${L('Maxer ton HotM : la poudre à gagner', 'Max your HotM: powder left to earn')}</h2>
      <p>${L(`Pour finir l’arbre du but « ${b[1]} » au palier ${P10}, et le Core of the Mountain au niveau ${K}.`, `To finish the tree for the “${b[1]}” goal at tier ${P10}, and the Core of the Mountain at level ${K}.`)} <button type="button" class="lien" data-but>${L('Changer de but', 'Change goal')}</button><br>${aMoi ? L('Tes niveaux notés sont déduits.', 'Your saved levels are taken off.') : `<b>${L('Compté depuis zéro : ton arbre n’est pas renseigné.', 'Counted from zero: your tree is not filled in.')}</b> <button type="button" class="lien" data-vue="moi">${L('Donner mes niveaux', 'Enter my levels')}</button>${SERVEUR ? L(' ou ', ' or ') + `<a href="parcours.html">${L('lire mon profil Hypixel', 'read my Hypixel profile')}</a>` : ''}.`}${e.palier ? '' : ' ' + L(`Palier ${p} supposé : règle le tien plus bas.`, `Tier ${p} assumed: set yours below.`)}</p>
      <div class="tuiles ar-poudres">${Object.keys(a.monnaies).map(tuile).join('')}</div>
      ${e.inconnus?.length ? `<p class="alerte">${L(`${e.inconnus.length} perk${e.inconnus.length > 1 ? 's' : ''} de ton profil non reconnu${e.inconnus.length > 1 ? 's' : ''} : leur poudre n’est pas comptée.`, `${e.inconnus.length} perk${e.inconnus.length > 1 ? 's' : ''} from your profile not recognized: their powder is not counted.`)}</p>` : ''}
      <p class="d-note">${L(`Le jeu donne ${fin.jetons} tokens au plus pour ${a.perks.length} perks : tu ne peux pas tous les avoir en même temps.`, `The game gives ${fin.jetons} tokens at most for ${a.perks.length} perks: you cannot have them all at once.`)}</p>
      ${termine ? '' : `<h3>${L('Comment y arriver le plus vite', 'The fastest way there')}</h3><ol class="ar-etapes">${etapes.map(x => `<li>${x}</li>`).join('')}</ol>`}
      ${plis('ou', L('Où gagner de la poudre', 'Where to earn powder'), `<ul class="ar-ecart"><li>${L('Une <a href="wiki.html#regle/commissions">commission</a> donne 500 Mithril Powder dans les Dwarven Mines, 1 000 Gemstone Powder dans les Crystal Hollows, 1 500 Glacite Powder dans les Glacite Tunnels.', 'One <a href="wiki.html#regle/commissions">commission</a> gives 500 Mithril Powder in the Dwarven Mines, 1,000 Gemstone Powder in the Crystal Hollows, 1,500 Glacite Powder in the Glacite Tunnels.')}</li><li>${lien('daily_powder')}${L(' :', ':')} ${esc(texte(perk('daily_powder'), 1))}</li><li>${lien('daily_grind')}${L(' :', ':')} ${esc(texte(perk('daily_grind'), 1))}</li><li>${L('Quelle activité en rapporte le plus par heure : à compléter, nous n’avons pas de source.', 'Which activity earns the most per hour: to be completed, we have no source.')}</li></ul>`)}
      ${plis('tous', L('Les 45 perks, un par un', 'All 45 perks, one by one'), `<div class="scroll"><table><thead><tr><th>Perk</th><th>${L('Mon niveau', 'My level')}</th><th class="n">${L('Reste à payer', 'Left to pay')}</th></tr></thead><tbody>${a.perks.map(q => { const v = e.moi[q[0]] || 0; return `<tr><td>${lien(q[0])}</td><td>${aMoi ? v : '?'} / ${q[4]}</td><td class="n">${v >= q[4] ? L('Terminé', 'Done') : !C.coutConnu(q) ? inconnu : q[4] < 2 ? '1 token' : n0(C.total(q, q[4]) - C.total(q, v)) + ' ' + monnaie(q[5])}</td></tr>`; }).join('')}</tbody></table></div>`)}`;
  }
  function calculer() { const c = conf(); plan = C.optimiser(A(), c); utiles = new Set(Object.keys(plan.niv).filter(i => C.utile(A(), c, plan.niv, i))); finir(); resultat(); }
  const refaire = () => { clearTimeout(minuteur); jeton++; minuteur = setTimeout(calculer, 250); };

  function ouvrir(id) {
    const e = etat(), a = A(), p = perk(id), f = $('fiche');
    if (!p) {
      const k = C.coeur(a, conf()); f.innerHTML = `<div class="ar-fiche"><h2>${quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'}</h2><p>${L('Il s’ouvre au palier 5, son premier niveau est gratuit, et il ne prend pas de token. Ce que tu y mets n’est pas rendu par une réinitialisation.', 'It opens at tier 5, its first level is free, and it does not take a token. What you put in is not given back by a reset.')}</p><ol class="ar-coeur">${a.coeurs.couts.map(([m, n], i) => `<li${i < k ? ' class="ok"' : ''}><b>${n ? `${n0(n)} ${monnaie(m)}` : L('Gratuit', 'Free')}</b><br>${a.coeurs.dit[i]}</li>`).join('')}</ol><p class="actions"><button type="button" data-fermer>${L('Fermer', 'Close')}</button></p></div>`; f.showModal(); return;
    }
    const o = p[10] || {}, n = plan?.niv[id] || 0, moi = e.moi[id] || 0, cases = C.cases(a), c = cases.find(x => x.id === id), voisins = c.v.map(j => cases[j].p ? cases[j].p[1] : quel === 'hotm' ? 'Core of the Mountain' : 'Center of the Forest'), choix = e.garder[id] ? 'oui' : e.eviter.includes(id) ? 'non' : '';
    const paliers = [...new Set([1, n, Math.round(p[4] / 2), p[4]])].filter(x => x > 0).sort((x, y) => x - y);
    f.innerHTML = `<div class="ar-fiche" data-id="${id}"><h2>${dessin(p)}${esc(p[1])}</h2><p>${esc(texte(p, n || p[4]))}</p>${o.a ? `<p class="d-note">${L('Une seule capacité peut être choisie à la fois.', 'Only one ability can be selected at a time.')}</p>` : ''}${o.n ? `<p class="d-note">${esc(o.n)}</p>` : ''}
      ${plan ? `<p class="pq-dit"><b>${n ? L('Pourquoi ?', 'Why?') : L('Pourquoi pas pris ?', 'Why not taken?')}</b> ${n ? raison(id).replace(/^./, x => x.toUpperCase()) + '.' + pourquoiNiveau(p, n) : pasPris(p)}</p>` : ''}
      ${p[4] > 1 ? `<div class="scroll"><table><thead><tr><th>${L('Niveau', 'Level')}</th>${Object.keys(p[7]).length ? `<th>${L('Effet', 'Effect')}</th>` : ''}<th class="n">${L('Coût en tout', 'Total cost')}</th></tr></thead><tbody>${paliers.map(x => `<tr><td>${x}${x === n ? L(' (conseillé)', ' (best)') : ''}</td>${Object.keys(p[7]).length ? `<td>${Object.keys(p[7]).map(k => valeurDe(p, k, x)).join(' / ')}</td>` : ''}<td class="n">${n0(C.total(p, x))}</td></tr>`).join('')}</tbody></table></div><p class="d-note">${L('En', 'In')} ${monnaie(p[5])}.</p>` : ''}
      <p>${L(`Palier ${p[3]}. S'ouvre depuis : `, `Tier ${p[3]}. Opens from: `)}${voisins.map(esc).join(', ')}.</p>
      <div class="champs"><label>${L('Mon niveau actuel', 'My current level')}<input type="number" inputmode="numeric" min="0" max="${p[4]}" id="f-moi" value="${moi || ''}" placeholder="0"></label>
      <label>${L('Dans l’arbre conseillé', 'In the best tree')}<select id="f-choix"><option value="">${L('Laisser choisir', 'Let the page choose')}</option><option value="oui"${choix === 'oui' ? ' selected' : ''}>${L('Toujours le prendre', 'Always take it')}</option><option value="non"${choix === 'non' ? ' selected' : ''}>${L('Jamais', 'Never')}</option></select></label>
      ${p[4] > 1 ? `<label class="large" id="f-l"${choix === 'oui' ? '' : ' hidden'}>${L('À quel niveau au moins', 'At least at level')}<input type="number" inputmode="numeric" min="1" max="${p[4]}" id="f-niv" value="${e.garder[id] || p[4]}"></label>` : ''}</div>
      <p class="actions"><button type="button" class="fort" id="f-ok">${L('Valider', 'Save')}</button><button type="button" data-fermer>${L('Annuler', 'Cancel')}</button></p></div>`;
    f.showModal();
  }
  function valider() {
    const id = document.querySelector('.ar-fiche').dataset.id, p = perk(id), e = etat(), n = Math.max(0, Math.min(p[4], Math.round(+$('f-moi').value) || 0)), ch = $('f-choix').value; if (n) e.moi[id] = n; else delete e.moi[id];
    delete e.garder[id]; e.eviter = e.eviter.filter(i => i !== id); if (ch === 'oui') e.garder[id] = p[4] > 1 ? Math.max(1, Math.min(p[4], Math.round(+$('f-niv').value) || p[4])) : 1; if (ch === 'non' && id !== A().perks[0][0]) e.eviter.push(id);
    sauver(); $('fiche').close(); formulaire(); calculer(); $('res').querySelector(`.ar-case[data-p="${id}"]`)?.focus({ preventScroll: true });
  }

  function aller() {
    const [h, b] = location.hash.slice(1).split('/'); quel = Object.hasOwn(W, h) ? h : 'hotm'; const e = etat(); if (b && A().buts.some(x => x[0] === b)) { e.but = b; sauver(); }
    for (const x of $('parties').children) x.setAttribute('aria-pressed', x.dataset.partie === quel); vue = 'plan'; formulaire(); calculer();
  }
  $('parties').onclick = e => { const p = e.target.dataset.partie; if (p) location.hash = p; };
  $('form').onsubmit = e => e.preventDefault();
  $('form').addEventListener('input', x => {
    const t = x.target, d = t.dataset, e = etat();
    if (d.k) { e[d.k] = d.k === 'but' ? t.value : +t.value; sauver(); const f = $('stats').open; formulaire(); $('stats').open = f; $('form').querySelector(`[data-k="${d.k}"]`).focus({ preventScroll: true }); if (d.k === 'but' && location.hash.includes('/')) history.replaceState(null, '', '#' + quel); calculer(); return; }
    if (d.m) { e.budget[d.m] = t.value.trim(); erreurs(); } else if (d.o) e.options[d.o] = t.checked; else if (d.b) { if (t.value === '') delete e.base[d.b]; else e.base[d.b] = +t.value; } else return;
    sauver(); refaire();
  });
  $('res').addEventListener('click', e => {
    const v = e.target.closest('[data-vue]'), p = e.target.closest('[data-p]');
    if (v) { vue = v.dataset.vue; resultat(); $('res').querySelector(`[data-vue="${vue}"]`).focus({ preventScroll: true }); } else if (p) ouvrir(p.dataset.p);
    else if (e.target.id === 'vider' && confirm(L('Effacer les niveaux notés pour cet arbre ?', 'Clear the levels saved for this tree?'))) { const x = etat(); x.moi = {}; delete x.inconnus; sauver(); formulaire(); calculer(); }
  });
  $('finir').addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (p) ouvrir(p.dataset.p); else if (e.target.closest('[data-but]')) $('form').querySelector('[data-k=but]').focus(); else if (e.target.closest('[data-vue]')) { vue = 'moi'; resultat(); $('res').scrollIntoView({ block: 'start' }); $('res').querySelector('[data-vue="moi"]').focus({ preventScroll: true }); }
  });
  $('fiche').addEventListener('click', e => { if (e.target === $('fiche') || e.target.closest('[data-fermer]')) $('fiche').close(); else if (e.target.id === 'f-ok') valider(); });
  $('fiche').addEventListener('change', e => { if (e.target.id === 'f-choix' && $('f-l')) $('f-l').hidden = e.target.value !== 'oui'; });
  $('fiche').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); valider(); } });
  addEventListener('hashchange', aller); aller();
}
