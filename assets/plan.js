// « Tes prochaines actions », en tête de Mon parcours : réunit les candidats (assets/plan-calc.js et calculs des autres pages) et les explique.
// Clé carnet.plan : { action mise de côté: date de retour }.
window.PlanVue = (() => {
  const A = window.ACCESSOIRES, C = window.COLLECTIONS, K = CollectionsCalc, fini = Number.isFinite, ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const AMES = 295, J = Minions.completer(window.JEU, window.MINIONS.xii), fam = A.familles.map(l => l.map(id => ({ id, mp: A.mp[id] })));
  const s = (n, f, e = f) => EN ? e + (n === 1 ? '' : 's') : f + (n > 1 ? 's' : ''), pc = x => `${nf.format(Math.floor(x * 100))}${L(' %', '%')}`;
  let prix = null, passer, couts;
  // Les coûts ne sont refaits que si les prix ont changé.
  function rafraichir() { if (prix === Prix.p) return; prix = Prix.p; passer = Moyens.passeur(fam); couts = new Map(); }
  const chaine = c => { if (!couts.has(c)) { const t = Object.keys(J.minions[c].t).map(Number); couts.set(c, Calc.minion({ P: Prix.p, J, mode: 'direct', craft: true }, c, Math.min(...t) - 1, Math.max(...t), 1).niveaux.map(n => ({ t: n.t, cout: n.complet ? n.cout : null }))); } return couts.get(c); };
  const liste = l => `<ul class="pl-l">${l.map(([n, c]) => `<li><span>${n}</span>${c ? `<b>${c}</b>` : ''}</li>`).join('')}</ul>`;

  // --- Accès ---
  const ACCES = () => ({
    communaute: ['Community Shop', L('les améliorations de compte et la boutique de Bits', 'account upgrades and the Bits shop'), 'collections.html#accessoires'],
    garden: ['The Garden', L('ta ferme à toi, avec ses visiteurs', 'your own farm, with its visitors'), 'metiers.html#farming'],
    bazar: [L('Bazar', 'Bazaar'), L("l'achat et la vente directs des ressources, base de la plupart des flips", 'instant buying and selling of resources, the base of most flips'), 'flips.html'],
    rift: ['The Rift', L('une dimension entière, avec ses quêtes et ses timecharms', 'a whole dimension, with its quests and timecharms'), 'quetes.html'],
    dwarven: ['Dwarven Mines', L("le mithril, les commissions et le Heart of the Mountain. Il faut aussi la quête de Rhys, dans les Deep Caverns", "mithril, commissions and the Heart of the Mountain. You also need Rhys's quest, in the Deep Caverns"), 'metiers.html#mining/niveau'],
    crimson: ['Crimson Isle', L('les factions, Kuudra et un meilleur stuff', 'factions, Kuudra and better gear'), 'metiers.html#autres/combat'],
  });
  function acces(r) {
    return Plan.acces(r).map(x => {
      const f = /^F(\d)$/.exec(x.id)?.[1], [n, quoi, lien] = f ? [`Floor ${ROMAIN[f]}`, L("de nouveaux coffres. Il faut aussi avoir fini l'étage d'avant", 'new chests. You also need to have finished the floor before it'), 'donjons.html#etages'] : ACCES()[x.id], de = x.k === 'sb' ? 'SkyBlock Level' : x.k === 'cata' ? 'Catacombs' : window.METIERS.niveaux[x.k].n;
      return { k: 'acces:' + x.id, d: 'acces', g: 'acces', i: f ? 'BONZO_MASK' : 'ENDER_PEARL', n: L(`Ouvre ${n}`, `Unlock ${n}`), t: L(`Encore ${x.reste} ${s(x.reste, 'niveau').replace('niveaus', 'niveaux')} : ${de} ${x.n}, tu es à ${x.a}.`, `${x.reste} more ${s(x.reste, '', 'level')}: ${de} ${x.n}, you are at ${x.a}.`), p: L(`Ce niveau ouvre ${quoi}.`, `This level opens ${quoi}.`), lien, l: L('Voir comment', 'See how') };
    });
  }
  // --- Musée ---
  function musee(garde, faits) {
    if (garde.r.dons == null) return [];
    const { l, autres } = Plan.dons(C, faits, garde.ids || [], Object.values(garde.s?.tenue || {}).map(x => x.id), i => Moyens.meilleur(i)?.c, garde.dons || []); if (!l.length) return [];
    const xp = l.reduce((a, x) => a + x.xp, 0), nom = x => x.pieces.length > 1 ? L(`${joli(x.pieces[0])} et ${x.pieces.length - 1} ${s(x.pieces.length - 1, 'autre pièce').replace('autre pièces', 'autres pièces')}`, `${joli(x.pieces[0])} and ${x.pieces.length - 1} more ${s(x.pieces.length - 1, '', 'piece')}`) : joli(x.id);
    return [{ k: 'musee', d: 'musee', g: 'trajet', i: l[0].pieces[0], n: L(`Donne ${l.length} ${s(l.length, 'objet')} au musée`, `Donate ${l.length} ${s(l.length, '', 'item')} to the Museum`), t: `+${nf.format(xp)} SkyBlock XP`,
      p: L("Tu les as déjà, et ton profil dit qu'ils n'ont jamais été donnés.", 'You already have them, and your profile says they were never donated.'),
      x: liste(l.slice(0, 6).map(x => [`${esc(nom(x))} <small>+${x.xp} XP</small>`, L(`vaut ${coins(x.c)}`, `worth ${coins(x.c)}`)])) + (l.length > 6 ? `<p>${L(`Et ${l.length - 6} de plus.`, `And ${l.length - 6} more.`)}</p>` : '') + (autres ? `<p>${L(`Non compté : ${autres} ${s(autres, 'don')} possible${autres > 1 ? 's' : ''} mais sans prix connu ou de plus de ${coins(Plan.CHER)} coins par XP. À toi de voir.`, `Not counted: ${autres} possible ${s(autres, '', 'donation')} with no known price or worth more than ${coins(Plan.CHER)} coins per XP. Your call.`)}</p>` : '') + `<p>${L('La page du musée montre tout ce que tu peux donner, avec l’endroit où se trouve chaque objet, y compris les pièces que tu portes et les objets spéciaux.', 'The Museum page shows everything you can donate and where each item is, including the pieces you wear and the special items.')}</p>`,
      a: L("Un objet donné reste lié à ta coopérative : tu ne pourras plus le vendre. Garde ceux dont tu te sers ou qui valent cher.", 'A donated item becomes bound to your co-op: you can no longer sell it. Keep the ones you use or that are worth a lot.'), lien: 'collections.html#musee', l: L('Voir la liste', 'See the list') }];
  }
  // --- Achats. part : le plus qu'une action peut coûter. ---
  function accessoires(garde, faits, part, plusTard) {
    const r = garde.r, f = new Set(faits); if (r.manque.includes("sac d'accessoires") || r.manque.includes('inventaire')) return [];
    const e = Object.fromEntries(fam.map((l, i) => [i, l.findLastIndex(x => f.has('a:' + x.id))]));
    const interdit = id => Acces.accessoire(A.cond[id], faits, garde);
    const cout = (i, de, k) => interdit(fam[i][k].id) ? null : passer(i, de, k)?.c ?? null, pris = K.plan(fam, e, part, cout).pris.sort((a, b) => a.c / a.g - b.c / b.g).slice(0, 5);
    if (!pris.length) { const m = K.etapes(fam, e, cout).filter(Boolean).sort((a, b) => a.c - b.c)[0]; if (m) plusTard.push([joli(m.id), m.c]); return []; }
    const c = pris.reduce((a, x) => a + x.c, 0), g = pris.reduce((a, x) => a + x.g, 0);
    return [{ k: 'accessoires', d: 'accessoires', g: 'achat', c, i: pris[0].id, n: L(`Ajoute ${pris.length} ${s(pris.length, 'accessoire')}`, `Add ${pris.length} ${s(pris.length, '', 'accessory').replace('accessorys', 'accessories')}`), t: `+${g} Accessory Power, +${g} SkyBlock XP`,
      p: L(`Ce sont tes points d'Accessory Power les moins chers : ${coins(c / g)} le point. Ils renforcent toutes tes tenues.`, `They are your cheapest Accessory Power points: ${coins(c / g)} per point. They strengthen every outfit.`),
      x: liste(pris.map(x => [`<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <small>+${x.g}${x.de >= 0 ? L(`, à partir de ${esc(joli(fam[x.f][x.de].id))}`, `, from ${esc(joli(fam[x.f][x.de].id))}`) : ''}</small>`, coins(x.c)])),
      a: L("Vérifie en jeu que tu ne les as pas déjà et que tu remplis les conditions : le profil ne dit pas tout.", 'Check in game that you do not already have them and that you meet the requirements: the profile does not tell everything.'), lien: 'collections.html#accessoires', l: L('Voir les accessoires', 'See the accessories') }];
  }
  function minions(garde, part, plusTard) {
    if (garde.r.manque.includes('minions fabriqués')) return [];
    const { n, chaines, niveau } = Minions.restants(J, memoire.lire('minions-faits', {}), chaine, null, (c, t) => Acces.recette(`${c}_GENERATOR_${t}`).length > 0), p = Minions.prochain(n), m = p && Minions.moinsCher(chaines, p - n); if (!m) return [];
    if (m.total > part) { plusTard.push([L('Emplacement de minion', 'Minion slot'), m.total]); return []; }
    const bas = c => Math.min(...Object.keys(J.minions[c].t));
    return [{ k: 'minions', d: 'minions', g: 'achat', c: m.total, i: m.l[0].code + '_GENERATOR_1', n: L('Gagne un emplacement de minion', 'Earn a minion slot'), t: L(`${p - n} ${s(p - n, 'minion')} à fabriquer, pour arriver à ${p}.`, `${p - n} ${s(p - n, '', 'minion')} to craft, to reach ${p}.`),
      p: L(`Un minion de plus produit jour et nuit, même hors ligne. Parmi tous les niveaux que tu n'as jamais fabriqués, ceux-ci coûtent le moins.`, 'One more minion works day and night, even while you are offline. Of all the levels you never crafted, these cost the least.'),
      x: liste(m.l.slice(0, 6).map(x => { const de = Math.max(niveau[x.code], bas(x.code) - 1) + 1; return [`${esc(J.minions[x.code].nom)} <small>${ROMAIN[de]}${x.n > 1 ? L(' à ', ' to ') + ROMAIN[de + x.n - 1] : ''}</small>`, coins(x.cout)]; })) + (m.l.length > 6 ? `<p>${L(`Et ${m.l.length - 6} de plus sur la page Minions.`, `And ${m.l.length - 6} more on the Minions page.`)}</p>` : ''),
      a: L("Le coût suppose que tu as encore le minion du niveau d'avant. Une recette peut demander une collection.", 'The cost assumes you still have the minion of the level before. A recipe may need a collection.'), lien: 'minions.html#places', l: L('Voir la liste', 'See the list') }];
  }
  // metiers : [{ m: page, titre, nom: stat, u: unité, moiT, tous: achats du moins cher au plus cher par point, permis(x), objet(x) }], calculés par parcours.js.
  function metiers(l, part, plusTard) {
    // Un bonus que le profil ne donne pas n'est jamais proposé ici : le joueur l'a peut-être déjà.
    const r = l.filter(x => x.moiT > 0).map(x => { const p = x.tous.filter(y => x.permis(y) && !(MaxerCalc.NON_LUS.has(y.l[0]) && !x.etat(y.l))), o = p.find(y => y.c <= part && y.g / x.moiT >= .01); if (!o && p[0]?.c > part) plusTard.push([p[0].l[2], p[0].c]); return o && { x, o, v: o.g / x.moiT }; }).filter(Boolean).sort((a, b) => !b.o.c - !a.o.c || b.v - a.v); // Déjà payé (shards à absorber) d'abord, puis le plus gros gain.
    return r.map(({ x, o, v }) => ({ k: 'metier:' + x.m, d: 'metier', g: o.c ? 'achat' : 'trajet', c: o.c, i: x.objet(o) || 'IRON_PICKAXE', n: o.c ? esc(o.l[2]) : L(`Absorbe tes shards : ${esc(o.l[2])}`, `Syphon your shards: ${esc(o.l[2])}`), t: `+${nf1.format(o.g)}${x.u} ${L('de ', '')}${x.nom} (${x.titre})`,
      p: L(`Ton total passe de ${nf1.format(x.moiT)} à ${nf1.format(x.moiT + o.g)}, soit ${nf1.format(v * 100)} % de plus. ${o.c ? "C'est le plus gros gain parmi les meilleurs achats de tes quatre métiers." : 'Tu as déjà assez de shards dans ta Hunting Box pour finir cet attribut.'}`, `Your total goes from ${nf1.format(x.moiT)} to ${nf1.format(x.moiT + o.g)}, or ${nf1.format(v * 100)}% more. ${o.c ? 'It is the biggest gain among the best purchases of your four Skills.' : 'You already have enough shards in your Hunting Box to finish this attribute.'}`), lien: `metiers.html#${x.m}/maxer`, l: L('Voir ce métier', 'See this Skill') }));
  }
  // --- En jouant ---
  const slayers = r => Plan.slayers(window.SLAYERS.l, r, Calc.slayer).map(x => ({ k: 'slayer:' + x.s.id, d: 'slayer', g: 'jeu', part: x.part, i: (x.s.id === 'spider' ? 'TARANTULA' : x.s.id.toUpperCase()) + ';4', n: L(`Passe ${x.s.type} niveau ${x.n}`, `Reach ${x.s.type} level ${x.n}`), t: L(`Encore ${nf.format(x.but[0] - x.xp)} XP, +${x.but[3]} SkyBlock XP.`, `${nf.format(x.but[0] - x.xp)} more XP, +${x.but[3]} SkyBlock XP.`),
    p: L(`C'est ton slayer le plus proche du niveau suivant, avec ${pc(x.part)} de l'XP. Ce niveau donne ${esc(x.but[1].replace(/^\+ /, '+'))}.`, `It is your slayer closest to the next level, with ${pc(x.part)} of the XP. This level gives ${esc(x.but[1].replace(/^\+ /, '+'))}.`),
    x: `<p>${L(`Par exemple ${nf.format(x.boss)} boss de niveau ${ROMAIN[x.t]}, soit ${coins(x.c)} coins de quêtes. C'est le plus haut que ton Combat permet : prends un niveau plus bas s'il est trop dur.`, `For example ${nf.format(x.boss)} tier ${ROMAIN[x.t]} ${s(x.boss, '', 'boss').replace('bosss', 'bosses')}, or ${coins(x.c)} coins of quests. It is the highest your Combat level allows: take a lower tier if it is too hard.`)}</p>`, lien: 'quetes.html#slayers/' + x.s.id, l: L('Voir ce boss', 'See this boss') }));
  const collections = () => Plan.collections(window.PALIERS.col, memoire.lire('collections-objets', {})).slice(0, 8).map(x => ({ k: 'collection:' + x.id, d: 'collection', g: 'jeu', part: x.part, i: x.id.replace(':', '-'), n: L(`Collection ${esc(x.n)}, palier ${x.k}`, `${esc(x.n)} collection, tier ${x.k}`), t: L(`Encore ${nf.format(Math.ceil(x.manque))} à récolter, +${x.xp} SkyBlock XP.`, `${nf.format(Math.ceil(x.manque))} more to gather, +${x.xp} SkyBlock XP.`),
    p: L(`C'est ta collection la plus proche du palier suivant, à ${pc(x.part)}.`, `It is your collection closest to the next tier, at ${pc(x.part)}.`) + (x.u.length ? ` ${L('Il donne :', 'It gives:')} ${esc(x.u.map(Moyens.francais).join(', '))}.` : ''), a: L("Tout ce que ta coopérative a récolté compte. Acheter n'avance pas une collection.", 'Everything your co-op has gathered counts. Buying does not advance a collection.'), lien: 'ressources.html#' + encodeURIComponent(x.id), l: L('Comment la farmer', 'How to farm it') }));
  const chapitres = () => Plan.chapitres(window.CHAPITRES, memoire.lire('quetes', [])).map(x => ({ k: 'chapitre:' + x.id, d: 'quete', g: 'jeu', part: x.part, i: 'BOOK', n: L(`${esc(x.c.nom)}, chapitre ${x.i}`, `${esc(x.c.nom)}, chapter ${x.i}`), t: L(`${x.reste} ${s(x.reste, 'tâche')} sur ${x.sur} pas encore ${s(x.reste, 'cochée')}.`, `${x.reste} of ${x.sur} ${s(x.sur, '', 'task')} not checked yet.`),
    p: (x.part ? L("C'est le chapitre que tu as le plus avancé.", 'It is the chapter you are furthest into.') : L("C'est le premier chapitre pas commencé.", 'It is the first chapter you have not started.')) + (x.gain ? ` ${L('Il donne :', 'It gives:')} ${esc(x.gain)}.` : ''), a: L("Hypixel ne dit pas tout sur les quêtes : si tu l'as déjà fini, coche-le sur la page Quêtes.", 'Hypixel does not tell everything about quests: if you already finished it, check it on the Quests page.'), lien: 'quetes.html#' + x.id, l: L('Voir les étapes', 'See the steps') }));
  // Fairy souls ramassées mais pas encore échangées : à prendre avant d'en chercher d'autres.
  function echange(r) {
    const n = Math.floor((r.amesPoche || 0) / 5); if (!n) return [];
    return [{ k: 'tia', d: 'ames', g: 'trajet', i: 'FAIRY_SOUL', n: L(`Échange ${n * 5} fairy souls chez Tia`, `Exchange ${n * 5} fairy souls with Tia`), t: `+${n * 10} SkyBlock XP`, p: L(`Ton profil dit que tu en as ${r.amesPoche} en poche, pas encore échangées.`, `Your profile says you hold ${r.amesPoche} that are not exchanged yet.`), lien: 'fairy-souls.html#hub', l: L('Ouvrir la carte', 'Open the map') }];
  }
  function ames(r) {
    const x = Plan.ames(r.ames, AMES); if (!x) return [];
    const coches = memoire.lire('fairy', []).length;
    return [{ k: 'ames', d: 'ames', g: 'jeu', part: r.ames / AMES, i: 'FAIRY_SOUL', n: L(`Trouve ${x.manque} ${s(x.manque, 'fairy soul')}`, `Find ${x.manque} ${s(x.manque, '', 'fairy soul')}`), t: L(`Tu en as ${x.n} sur ${x.total}. +10 SkyBlock XP au prochain échange.`, `You have ${x.n} of ${x.total}. +10 SkyBlock XP at the next exchange.`), p: L(`Tia les échange par lots de 5, sans rien dépenser. Les premiers lots ouvrent aussi des emplacements de Backpack.`, 'Tia trades them in groups of 5, at no cost. The first groups also open Backpack slots.'),
      a: coches < r.ames ? L(`Ton profil donne leur nombre, pas lesquelles. Tu en as coché ${coches} sur la carte : coche les autres pour ne pas refaire le trajet.`, `Your profile gives how many, not which ones. You checked ${coches} on the map: check the others so you do not make the trip twice.`) : '', lien: 'fairy-souls.html', l: L('Ouvrir la carte', 'Open the map') }];
  }

  // Un palier du Bestiary : parmi les moins longs hors évènement, donjon et Kuudra, le plus avancé.
  function bestiaire(r) {
    if (!r.kills) return []; const B = window.BESTIAIRE, C = BestiaireCalc, x = C.proches(C.bilan(B, r.kills).l.filter(y => y.n > 0 && !C.enEvenement(B, y.f) && !C.enGroupe(B, y.f)))[0]; if (!x) return [];
    return [{ k: 'bestiaire:' + x.id, d: 'bestiaire', g: 'jeu', part: x.n / x.but, i: 'IRON_SWORD', n: L(`Bestiary : ${esc(x.f[0])}`, `Bestiary: ${esc(x.f[0])}`), t: L(`Encore ${nf.format(x.manque)} ${s(x.manque, 'kill')}, +1 SkyBlock XP.`, `${nf.format(x.manque)} more ${s(x.manque, '', 'kill')}, +1 SkyBlock XP.`), p: L('Parmi les créatures que tu as déjà combattues, c’est le palier le plus rapide à finir d’après le barème du jeu.', 'Among the mobs you already fought, this is the quickest tier to finish on the game’s own scale.') + (x.f[2][0] === 'c' || B.z[x.f[1]][0] === 'garden' ? '' : ` ${L('Il ajoute aussi 3 de Strength et de Magic Find contre elle.', 'It also adds 3 Strength and Magic Find against it.')}`), lien: 'bestiaire.html#' + x.id, l: L('Voir où aller', 'See where to go') }];
  }

  const caches = () => { const t = Date.now(); return Object.fromEntries(Object.entries(memoire.lire('plan', {})).filter(([, v]) => v > t)); };
  function html(garde, budget, l) {
    rafraichir();
    const r = garde.r, faits = memoire.lire('collections', []), part = budget * Plan.PART, plusTard = [];
    const c = [...acces(r), ...echange(r), ...musee(garde, faits), ...accessoires(garde, faits, part, plusTard), ...minions(garde, part, plusTard), ...(r.manque.includes('inventaire') ? [] : metiers(l, part, plusTard)), ...slayers(r), ...collections(), ...chapitres(), ...ames(r), ...bestiaire(r)], p = Plan.composer(c, caches());
    const carte = x => `<li><i class="pl-i">${dessin(x.i)}</i><div><h3>${x.n}</h3><p class="pl-t"><b>${x.t}</b></p><p><b>${L('Pourquoi ?', 'Why?')}</b> ${x.p}</p>${x.x || x.a ? `<details><summary>${L('Détail', 'Details')}</summary>${x.x || ''}${x.a ? `<p class="d-note">${x.a}</p>` : ''}</details>` : ''}<p class="actions"><a class="bouton" href="${x.lien}">${x.l}</a><button type="button" class="petit" data-plan="${esc(x.k)}">${L('Pas maintenant', 'Not now')}</button></p></div><b class="pl-c">${x.g === 'achat' ? `${coins(x.c)} coins` : x.g === 'trajet' ? L('Gratuit', 'Free') : L('En jouant', 'By playing')}</b></li>`;
    plusTard.sort((a, b) => a[1] - b[1]);
    return `<h2 id="plan-t" tabindex="-1">${L('Tes prochaines actions', 'Your next actions')}</h2>${p.l.length ? `<ol class="plan">${p.l.map(carte).join('')}</ol>` : `<p>${L('Rien à proposer pour le moment.', 'Nothing to suggest right now.')}</p>`}
      ${p.caches ? `<p><button type="button" class="petit" data-plan="">${L(`Remontrer ce que tu as mis de côté (${p.caches})`, `Show what you set aside again (${p.caches})`)}</button></p>` : ''}
      <details class="mod" id="plan-aide"><summary>${L('Comment ce plan est choisi', 'How this plan is chosen')}</summary><ul>
        <li>${L("Une action par domaine, cinq au plus : d'abord ce qui ouvre une partie du jeu et qui est toute proche, puis ce que tu peux faire tout de suite, puis un achat et une chose à faire en jouant, à tour de rôle.", 'One action per area, five at most: first what opens a part of the game and is very close, then what you can do right now, then a purchase and something to do by playing, in turn.')}</li>
        <li>${L(`Un achat ne prend jamais plus du quart de ton budget, soit ${coins(part)}. C'est notre choix : change le budget plus bas.`, `A purchase never takes more than a quarter of your budget, which is ${coins(part)}. That is our choice: change the budget below.`)}</li>
        ${plusTard.length ? `<li>${L('Trop cher pour cette limite :', 'Too expensive for this limit:')} ${plusTard.slice(0, 4).map(([n, v]) => `${esc(n)} (${coins(v)})`).join(', ')}.</li>` : ''}
        ${p.reste.length ? `<li>${L('Aussi possible :', 'Also possible:')} ${p.reste.map(x => `<a href="${x.lien}">${x.n}</a>`).join(', ')}.</li>` : ''}
        <li>${L("Pas encore compté : le stuff de donjon, les familiers, les arbres HotM et HotF et le temps que prend chaque action.", 'Not counted yet: dungeon gear, pets, the HotM and HotF trees and the time each action takes.')}</li>
        <li>${L(`« Pas maintenant » met une action de côté ${Plan.JOURS} jours.`, `“Not now” sets an action aside for ${Plan.JOURS} days.`)}</li></ul></details>`;
  }
  // k vide : tout remontrer.
  const cacher = k => memoire.ecrire('plan', k ? { ...caches(), [k]: Date.now() + Plan.JOURS * 864e5 } : {});
  return { html, cacher };
})();
