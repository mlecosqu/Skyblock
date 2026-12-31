// Écrit les pages « Guides » que Google peut lire : une par île (fairy souls), par stat et par minion, plus leur liste, dans guides/ et fr/guides/.
// À relancer après tout changement des données : node scripts/guides.js. Met aussi à jour la partie « guides » de sitemap.xml.
// Pas de prix dans ces pages : ils seraient vite faux. Elles renvoient aux outils en direct.
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), SITE = 'https://skymentor.app/', langue = process.argv[2];
if (!langue) {
  // Les textes du site se fixent au chargement : un passage par langue.
  for (const d of ['guides', 'fr/guides']) { fs.rmSync(path.join(R, d), { recursive: true, force: true }); fs.mkdirSync(path.join(R, d), { recursive: true }); }
  for (const l of ['en', 'fr']) execFileSync(process.execPath, [__filename, l], { stdio: 'inherit' });
  const url = (f, fr) => SITE + (fr ? 'fr/' : '') + 'guides/' + (f === 'index.html' ? '' : f), alt = f => [['en', url(f)], ['fr', url(f, 1)], ['x-default', url(f)]].map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`).join('');
  const plan = path.join(R, 'sitemap.xml'), s = fs.readFileSync(plan, 'utf8').replace(/<!-- guides[\s\S]*fin guides -->\n/, ''), noms = fs.readdirSync(path.join(R, 'guides')).sort();
  fs.writeFileSync(plan, s.replace('</urlset>', `<!-- guides : écrits par scripts/guides.js -->\n${noms.flatMap(f => [0, 1].map(fr => `<url><loc>${url(f, fr)}</loc>${alt(f)}</url>\n`)).join('')}<!-- fin guides -->\n</urlset>`));
  // Liste repliée des guides au bas de la page de l'outil : des liens écrits dans la page, que Google suit.
  for (const d of ['', 'fr/']) for (const [page, r] of [['minions.html', /-minion\.html$/], ['stats.html', /^max-/]]) {
    const f = path.join(R, d, page), avant = fs.readFileSync(f, 'utf8'), nom = g => /<h1>([^<]+)/.exec(fs.readFileSync(path.join(R, d, 'guides', g), 'utf8'))[1].replace(/^(Comment maxer|How to max) /, '');
    const apres = avant.replace(/(<!-- guides : écrits par scripts\/guides\.js -->)[\s\S]*?(<!-- fin guides -->)/, (_, a, z) => `${a}<p class="g-liens">${noms.filter(g => r.test(g)).map(g => `<a href="guides/${g}">${nom(g)}</a>`).join('')}</p>${z}`);
    if (!apres.includes('<p class="g-liens">')) throw new Error(d + page + ' : repères des guides introuvables'); fs.writeFileSync(f, apres);
  }
  console.log(noms.length + ' guides par langue');
  process.exit();
}
globalThis.window = globalThis; globalThis.document = { documentElement: { lang: langue } };
const charger = f => vm.runInThisContext(fs.readFileSync(path.join(R, f), 'utf8'), f);
charger('assets/langue.js');
for (const f of 'jeu flips fairy fairy-notes fairy-videos zones chemins marches iles voyages minions recoltes lexique descriptions sources accessoires icones'.split(' ')) charger(`data/${f}.js`);
vm.runInThisContext(`const esc = s => String(s).replace(/[&<>"']/g, c => \`&#\${c.charCodeAt(0)};\`), nf = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }), nf1 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }), nf2 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });`);
for (const f of ['calc', 'icones', 'objets', 'stat-calc', 'minions-calc']) charger(`assets/${f}.js`);
vm.runInThisContext(`(${ecrire.toString()})`)(require, R, SITE);

function ecrire(require, R, SITE) {
  const fs = require('fs'), path = require('path'), P = L(' :', ':'), WIKI = 'https://hypixelskyblock.minecraft.wiki/w/', DOS = DOSSIERS[LANGUE];
  const D = window.DESCRIPTIONS, S = window.SOURCES, J = Minions.completer(window.JEU, window.MINIONS.xii);
  for (const [i, [n, l, c]] of Object.entries(S.plus)) { D.d[i] ??= [l, c]; window.FLIPS.noms[i] ??= n; }
  const slug = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const ic = i => `<i class="mini-ic" data-ic="${esc(Icones.spec(i, window.APPARENCES, rang(i), cats[i]))}"></i>`, bouton = (u, n, x = '') => `<a class="bouton" href="${esc(u)}"${x}>${esc(n)}</a>`, actions = l => `<p class="actions">${l.filter(Boolean).join('')}</p>`;
  const puces = l => `<ul class="q-liste">${l.map(x => `<li>${x}</li>`).join('')}</ul>`, voisins = l => `<p class="g-liens">${l.map(([f, n, s]) => `<a href="${f}">${s ? `<i class="mini-ic" data-ic="${s}"></i>` : ''}${esc(n)}</a>`).join('')}</p>`;
  const pages = [];

  const ICONES_ILES = { combat_1: 'tete:arai,3a2a22,d02828', crimson_isle: 'brique,8a3434', combat_3: 'pave,e4e2a4', foraging_1: 'buche,6b5232,c89a62', foraging_2: 'feuilles,3f8a7a', farming_1: 'foin,e2b93c', mining_1: 'metal,f2c234', mining_2: 'minerai,8a9098,62dcd2', mining_3: 'metal,46b0a8', winter: 'glace,8ac0f0', dungeon_hub: 'tete:crane,e8e4d8', fishing_1: 'poisson,6aa0c8', lotus_atoll: 'nenuphar,3f9a4a', foraging_3: 'bruit,c87a3c', safari: 'tete:bete,c89a5a' };
  function page(f, { titre, resume, h1, corps, js }) {
    const url = l => SITE + DOSSIERS[l] + 'guides/' + (f === 'index.html' ? '' : f), ici = url(LANGUE), h = EN ? '../' : '../../', t = esc(titre), d = esc(resume);
    if (titre.length < 20 || titre.length > 65) throw new Error(`${f} : titre de ${titre.length} signes`);
    const fil = f === 'index.html' ? '' : `<p class="fil"><a href="index.html">Guides</a></p>\n`;
    const ariane = f === 'index.html' ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Guides', item: SITE + DOS + 'guides/' }, { '@type': 'ListItem', position: 2, name: h1, item: ici }] }).replace(/</g, '\\u003c')}</script>\n`;
    fs.writeFileSync(path.join(R, DOS, 'guides', f), `<!DOCTYPE html>
<html lang="${LANGUE}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${ici}">
<link rel="alternate" hreflang="en" href="${url('en')}">
<link rel="alternate" hreflang="fr" href="${url('fr')}">
<link rel="alternate" hreflang="x-default" href="${url('en')}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:type" content="${f === 'index.html' ? 'website' : 'article'}">
<meta property="og:url" content="${ici}">
<meta property="og:site_name" content="SkyMentor">
<meta property="og:locale" content="${L('fr_FR', 'en_US')}">
<meta property="og:image" content="${SITE}assets/partage.png">
<meta name="twitter:card" content="summary_large_image">
${ariane}<link rel="icon" href="${h}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${h}assets/polices/nunito-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${h}assets/polices/pixelify-sans.woff2" as="font" type="font/woff2" crossorigin>
<script src="${h}assets/saison.js"></script>
<link rel="stylesheet" href="${h}assets/style.css">
</head>
<!-- Écrit par scripts/guides.js, ne pas modifier à la main. -->
<body data-page="guides/${f}">
<main>
<section class="bande guide">${fil}${f === 'index.html' ? `<div class="haut"><h1>${esc(h1)}</h1><img src="${h}assets/scenes/guides.png" width="240" height="216" alt=""></div>` : `<h1>${esc(h1)}</h1>`}
${corps}
</section>
</main>
<script src="${h}assets/langue.js"></script>
<script src="${h}assets/commun.js"></script>
${js ? `<script src="${h}assets/icones.js"></script>\n<script src="${h}assets/guides.js"></script>\n` : ''}</body>
</html>
`);
    pages.push(f);
  }

  // Fairy souls : une page par île, dans l'ordre de la tournée de la carte.
  const iles = window.FAIRY.iles, fIle = i => `fairy-souls-${slug(i.nom)}.html`, lIles = iles.map(i => [fIle(i), i.nom]);
  const BESOIN = { S: L('parkour', 'parkour'), P: L('Ender Pearl, Grappling Hook ou parkour', 'Ender Pearl, Grappling Hook or parkour'), T: 'TNT', L: L('passage dans la lave', 'going through lava'), M: L('1 000 000 coins pour entrer', '1,000,000 coins to enter'), G: L('trois gemmes à placer', 'three gemstones to place'), N: L('pas accessible seulement en marchant', 'not reachable just by walking') };
  const depuis = n => EN ? n.replace("Arrivée sur l'île", 'the arrival point').replace(' et ', ' and ') : n.replace("Arrivée sur l'île", "l'arrivée sur l'île");
  for (const i of iles) {
    const n = i.souls.length, cle = s => `${i.id}:${s.map(Math.round).join(',')}`, tour = Calc.tourneeAPied(window.MARCHES[i.id], i.souls.map((_, j) => j)), l = tour.l.map(x => i.souls[x.j]);
    const besoins = t => { const b = [...(t || '')].filter(c => BESOIN[c]); return b.length > 1 ? b.filter(c => c !== 'N') : b; };
    const notes = l.map(s => window.FAIRY_NOTES[cle(s)] || []), zones = [...new Set(l.map(s => window.ZONES[cle(s)]).filter(Boolean))], dures = l.map((s, k) => [k + 1, besoins(notes[k][1])]).filter(x => x[1].length);
    const terres = window.ILES[i.id].terres.map(t => t[1]), xs = [...terres.flatMap(t => t.filter((_, k) => !(k % 2))), ...l.map(s => s[0])], zs = [...terres.flatMap(t => t.filter((_, k) => k % 2)), ...l.map(s => s[2])];
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], u = Math.max(x1 - x0, z1 - z0) / (n > 40 ? 52 : 34), q = v => Math.round(v * 10) / 10, m = u * 1.6;
    const carte = `<svg class="g-carte" viewBox="${[x0 - m, z0 - m, x1 - x0 + 2 * m, z1 - z0 + 2 * m].map(q).join(' ')}" role="img" aria-label="${L(`Plan de ${esc(i.nom)} avec les ${n} fairy souls, le nord en haut`, `Map of ${esc(i.nom)} with its ${n} fairy souls, north at the top`)}">${terres.map(t => `<polygon points="${t.join(' ')}"/>`).join('')}${l.map((s, k) => `<g><circle cx="${q(s[0])}" cy="${q(s[2])}" r="${q(u)}"/><text x="${q(s[0])}" y="${q(s[2] + u * .42)}" font-size="${q(u * 1.2)}">${k + 1}</text></g>`).join('')}</svg>`;
    const V = window.FAIRY_VIDEOS[i.id], video = V && bouton(`https://www.youtube.com/${V.p ? 'playlist?list=' + V.p : 'watch?v=' + V.v}`, L(`Vidéo de ${V.a}`, `Video by ${V.a}`), ' rel="noopener"');
    const ligne = (s, k) => {
      const c = cle(s), ch = window.CHEMINS[c]?.[0], note = notes[k][0], b = besoins(notes[k][1]), et = ch ? Calc.etapes(ch[1]) : [], d = Math.round(et.reduce((a, x) => a + x.long, 0));
      return `<li id="soul-${k + 1}"><h3>${k + 1}. X ${s[0]}, Y ${s[1]}, Z ${s[2]}</h3><p>${[window.ZONES[c] && `<b>${esc(window.ZONES[c].replace(/\.$/, ''))}</b>.`, note && esc(note) + '.', b.length && (b[0] === 'N' ? L('Pas accessible seulement en marchant, d’après le wiki.', 'Not reachable just by walking, according to the wiki.') : `${L('À prévoir :', 'You need:')} ${b.map(x => BESOIN[x]).join(', ')}.`), notes[k][1]?.includes('A') && L('Position donnée par NotEnoughUpdates et SkyHanni, mais pas par le wiki.', 'Position given by NotEnoughUpdates and SkyHanni, but not by the wiki.')].filter(Boolean).join(' ')}</p>${et.length ? `<details><summary>${L(`Chemin depuis ${esc(depuis(ch[0]))}, ${nf.format(d)} blocs`, `Path from ${esc(depuis(ch[0]))}, ${nf.format(d)} blocks`)}</summary><ol>${et.map(e => `<li>${esc(e.texte)}${e.zone ? ` (${esc(e.zone)})` : ''}</li>`).join('')}</ol></details>` : ''}<a href="../fairy-souls.html#${i.id}/${k + 1}">${L(`Voir la n° ${k + 1} sur la carte 3D`, `See number ${k + 1} on the 3D map`)}</a></li>`;
    };
    page(fIle(i), {
      titre: L(`Fairy souls ${i.nom} : les ${n} emplacements`, `${i.nom} fairy souls: all ${n} locations`), h1: L(`Les ${n} fairy souls : ${i.nom}`, `${i.nom} fairy souls: all ${n} locations`),
      resume: L(`Les ${n} fairy souls de ${i.nom} sur Hypixel SkyBlock : coordonnées, où regarder, chemin depuis le warp le plus proche et carte 3D.`, `All ${n} ${i.nom} fairy souls in Hypixel SkyBlock: coordinates, where to look, the path from the nearest warp and a 3D map.`),
      corps: `<p>${L(`${esc(i.nom)} compte ${n} fairy souls, sur 295 dans tout le jeu. Elles sont numérotées dans l'ordre d'une tournée à pied, soit environ ${nf.format(tour.blocs)} blocs en utilisant les warps de l'île.`, `${esc(i.nom)} has ${n} of the 295 fairy souls in the game. They are numbered in the order of a walking route, about ${nf.format(tour.blocs)} blocks when you use the island's warps.`)}</p>
${actions([bouton('../fairy-souls.html#' + i.id, L('Ouvrir la carte 3D', 'Open the 3D map')), video])}
<div class="g-plan">${carte}<div>${zones.length ? `<h2>${L('Zones à visiter', 'Areas to visit')}</h2><p>${zones.map(esc).join(', ')}.</p>` : ''}<h2>${L('À savoir avant de partir', 'Good to know before you go')}</h2>${dures.length ? puces(dures.map(([k, b]) => `<a href="#soul-${k}">${L('N°', 'Number')} ${k}</a>${P} ${b.map(x => BESOIN[x]).join(', ')}`)) : `<p>${L("Les sources ne signalent aucun objet ni saut particulier.", 'Our sources mention no special item or jump.')}</p>`}<p>${L("Certains warps demandent un Travel Scroll. Sans lui, la carte 3D peut partir d'un warp que tu as déjà.", 'Some warps need a Travel Scroll. Without it, the 3D map can start from a warp you already have.')}</p></div></div>
<h2>${L('Les coordonnées, une par une', 'Every location, one by one')}</h2><ol class="g-souls">${l.map(ligne).join('\n')}</ol>
${i.id === 'hub' ? `<h2>${L('Cinq positions incertaines', 'Five uncertain positions')}</h2><p>${L('NotEnoughUpdates et SkyHanni donnent ces 81 positions. Le wiki en compte 81 aussi, mais cinq sont ailleurs. S’il en manque une, essaie :', 'NotEnoughUpdates and SkyHanni give these 81 positions. The wiki also counts 81, but five are elsewhere. If one is missing, try:')}</p>${puces(window.FAIRY_WIKI_HUB.map(x => `<b>${esc(x[0])}</b>${P} ${esc(x[1])}`))}` : ''}<h2>${L('Que faire de tes fairy souls ?', 'What to do with your fairy souls')}</h2><p>${L(`Donne-les à Tia, au Hub, en ${window.TIA.ou}. Elle les échange par ${window.TIA.lot} contre ${window.TIA.xp} SkyBlock XP, et parfois un emplacement de Backpack.`, `Give them to Tia in the Hub, at ${window.TIA.ou}. She trades them ${window.TIA.lot} at a time for ${window.TIA.xp} SkyBlock XP, and sometimes a Backpack slot.`)}</p>
<h2>${L('Les autres îles', 'Other islands')}</h2>${voisins(lIles.filter(x => x[0] !== fIle(i)))}
<p class="releve">${L(`Positions : NotEnoughUpdates et SkyHanni. Indications : <a href="${WIKI}Fairy_Souls">Hypixel SkyBlock Wiki</a> (CC BY-NC-SA). Chemins : réseau de SkyHanni, non vérifié en jeu.`, `Positions: NotEnoughUpdates and SkyHanni. Hints: <a href="${WIKI}Fairy_Souls">Hypixel SkyBlock Wiki</a> (CC BY-NC-SA). Paths: SkyHanni network, not checked in game.`)}</p>`,
    });
  }

  // Stats : seulement celles qui ont assez de sources lisibles dans le texte du jeu.
  const TOUTES = window.LEXIQUE.map(x => x.n), opt = { D, S, familles: window.ACCESSOIRES.familles }, STAT = /^([A-Z][\w' ]{2,28}): ([+-][\d.,]+%?)$/, tous = [...new Set([...TOUTES, ...Object.values(D.d).flatMap(d => d[0].map(x => STAT.exec(x)?.[1]).filter(Boolean))])];
  const stats = window.LEXIQUE.filter(x => !x.z && x.n !== 'Mana').map(x => ({ x, s: StatCalc.sources([x.n], tous, opt) })).filter(({ s }) => Object.values(s.places).reduce((a, l) => a + l.length, 0) + s.reforges.length + s.enchants.length + s.eclats.length >= 12);
  const fStat = n => `max-${slug(n)}.html`, lStats = stats.map(({ x }) => [fStat(x.n), x.n]);
  const PLACES = L({ casque: 'Casque', plastron: 'Plastron', jambieres: 'Jambières', bottes: 'Bottes', collier: 'Collier', cape: 'Cape', ceinture: 'Ceinture', gants: 'Gants ou bracelet' }, { casque: 'Helmet', plastron: 'Chestplate', jambieres: 'Leggings', bottes: 'Boots', collier: 'Necklace', cape: 'Cloak', ceinture: 'Belt', gants: 'Gloves or bracelet' });
  const TYPES = L({ ARMOR: 'armure', HELMET: 'casque', CHESTPLATE: 'plastron', EQUIPMENT: 'équipement', CLOAK: 'cape', BELT: 'ceinture', SWORD: 'arme de mêlée', 'SWORD/ROD': 'arme de mêlée ou canne à pêche', BOW: 'arc', ROD: 'canne à pêche', AXE: 'hache', PICKAXE: 'pioche ou foreuse', FARMING_TOOL: 'outil de ferme', VACUUM: 'aspirateur', FISHING_NET: 'filet' }, { ARMOR: 'armor', HELMET: 'helmet', CHESTPLATE: 'chestplate', EQUIPMENT: 'equipment', CLOAK: 'cloak', BELT: 'belt', SWORD: 'melee weapon', 'SWORD/ROD': 'melee weapon or fishing rod', BOW: 'bow', ROD: 'fishing rod', AXE: 'axe', PICKAXE: 'pickaxe or drill', FARMING_TOOL: 'farming tool', VACUUM: 'vacuum', FISHING_NET: 'fishing net' });
  const nomSet = l => { const m = l.map(i => joli(i).split(' ')); let k = 0; while (m.every(y => y[k] && y[k] === m[0][k])) k++; return m[0].slice(0, k).join(' ').replace(/'s$/, '') || joli(l[0]); };
  const conditions = i => { const l = D.d[i]?.[1] || [], r = window.JEU.req[i] || window.FLIPS.req[i]; return r && !l.includes(r) ? [...l, L(`${r} pour la recette`, `${r} for the recipe`)] : l; };
  const objet = i => `${ic(i)}<a class="r-${rang(i)}" href="../objet.html#${encodeURIComponent(i)}">${esc(joli(i))}</a>`;
  for (const { x, s } of stats) {
    const nom = x.n, plus = v => `+${nf2.format(v)}${s.u && L(' %', '%')}`, t = StatCalc.total(s, parseFloat(x.b) || 0), bloc = (l, n, f) => l?.length ? `<h2>${n}</h2>${f(l)}\n` : '';
    const table = (l, k) => `<div class="scroll"><table class="stack"><thead><tr><th>${L('Objet', 'Item')}</th><th class="n">${nom}</th><th>${L('Conditions', 'Requirements')}</th></tr></thead><tbody>${l.slice(0, k).map(y => `<tr><td>${objet(y.i)}</td><td class="n">${plus(y.v)}</td><td>${esc(conditions(y.i).join(', ')) || L('Aucune connue', 'None known')}</td></tr>`).join('')}</tbody></table></div>`;
    const jeu = l => puces(l.map(([n, t, p]) => `<b>${n}</b>${P} <span lang="en">${esc(t)}</span>${p ? ` <small>${p}</small>` : ''}`)), slots = [...StatCalc.TENUE, ...StatCalc.EQUIPEMENT].filter(p => s.places[p]), un = s.ensembles[0], fam = s.places.familier?.[0];
    const court = [un && L(`l'armure ${nomSet(un.l)} (${plus(un.v)})`, `${nomSet(un.l)} armor (${plus(un.v)})`), fam && L(`le familier ${joli(fam.i)} (${plus(fam.v)})`, `the ${joli(fam.i)} pet (${plus(fam.v)})`), s.places.accessoire && L(`les accessoires (${plus(t.accessoires)} en tout)`, `accessories (${plus(t.accessoires)} in total)`)].filter(Boolean), et = L(' et ', ' and '), suite = court.length > 1 ? court.slice(0, -1).join(', ') + et + court.at(-1) : court[0];
    const question = `../index.html#${encodeURIComponent(L(`Comment maxer ${nom}`, `How to max ${nom}`))}`;
    page(fStat(nom), {
      titre: L(`Comment maxer ${nom} sur Hypixel SkyBlock`, `How to max ${nom} in Hypixel SkyBlock`), h1: L(`Comment maxer ${nom}`, `How to max ${nom}`),
      resume: L(`Tout ce qui donne ${nom} sur Hypixel SkyBlock : meilleures armures, pièces, familiers, accessoires, reforges et enchantements, avec les valeurs.`, `Everything that gives ${nom} in Hypixel SkyBlock: the best armor, pieces, pets, accessories, reforges and enchantments, with values.`), js: true,
      corps: `<p>${esc(x.t)}</p>
<p>${[x.b && L(`Tu commences à ${x.b}.`, `You start at ${x.b}.`), x.m && L(`Maximum : ${x.m}.`, `Maximum: ${x.m}.`), suite && L(`Les plus gros apports : ${esc(suite)}.`, `The biggest sources: ${esc(suite)}.`)].filter(Boolean).join(' ')}</p>
${actions([bouton(question, L('Voir les prix du moment', 'See current prices')), x.l && bouton('../' + x.l[0], x.l[1])])}
${bloc(x.c, L('En pratique', 'In practice'), l => puces(l.map(esc)))}${bloc(s.plafond, L('Ce qui relève la limite', 'What raises the cap'), l => jeu(l.map(y => [y.set?.length === 4 ? esc(nomSet(y.set)) : y.eclat ? esc(y.n) : objet(y.i), y.t, y.eclat ? L('Valeur au niveau 1 sur 10.', 'Value at level 1 of 10.') : ''])))}${bloc(s.ensembles, L('Meilleures armures complètes', 'Best full armor sets'), l => `<div class="scroll"><table class="stack"><thead><tr><th>${L('Armure', 'Armor')}</th><th class="n">${nom}</th><th>${L('Bonus de set et conditions', 'Set bonus and requirements')}</th></tr></thead><tbody>${l.slice(0, 8).map(y => `<tr><td>${ic(y.l[1])}<b>${esc(nomSet(y.l))}</b></td><td class="n">${plus(y.v)}</td><td>${[y.b ? L(`Dont ${plus(y.b)} de bonus de set.`, `Including ${plus(y.b)} from the set bonus.`) + (y.t ? ` <small lang="en">${esc(y.t)}</small>` : '') : '', esc(conditions(y.l[0]).join(', '))].filter(Boolean).join(' ') || L('Aucune connue', 'None known')}</td></tr>`).join('')}</tbody></table></div>`)}${slots.length ? `<h2>${L('Meilleures pièces, emplacement par emplacement', 'Best pieces, slot by slot')}</h2>${slots.map(p => `<h3>${PLACES[p]}</h3>${table(s.places[p], 4)}`).join('')}\n` : ''}${bloc(s.places.familier, L('Meilleurs familiers, au niveau 100', 'Best pets, at level 100'), l => table(l, 6))}${bloc(s.places['objet-familier'], L('Objets de familier', 'Pet items'), l => table(l, 5))}${bloc(s.places.accessoire, L('Accessoires', 'Accessories'), l => table(l, 12))}${bloc(s.places.main, L('Armes et outils en main', 'Held weapons and tools'), l => table(l, 6))}${bloc(s.reforges, L('Reforges, sur un objet légendaire', 'Reforges, on a legendary item'), l => { const v = {}; for (const y of l) (v[y.type] ||= []).push(y); return puces(Object.entries(v).map(([k, m]) => `<b>${TYPES[k] || k}</b>${P} ${m.slice(0, 3).map(y => `${esc(y.n)} ${plus(y.v)}`).join(', ')}`)); })}${bloc(s.enchants, L('Enchantements', 'Enchantments'), l => jeu(l.map(y => [`${esc(y.n)} ${y.max}`, y.t, y.sur.join(', ')])))}${bloc(s.gemmes, L('Gemme, sur un objet légendaire', 'Gemstone, on a legendary item'), l => puces(l.map(y => `${objet(y.i)}${P} ${plus(y.v)}`)))}${bloc(s.pouvoirs, L('Pouvoirs de Maxwell, à 250 Accessory Power', "Maxwell's powers, at 250 Accessory Power"), l => puces(l.slice(0, 6).map(y => `<b>${esc(y.n)}</b>${P} ${plus(y.v)}, ${objet(y.i)}`)))}${bloc(s.eclats, L('Éclats d’attribut, niveau 1 sur 10', 'Attribute shards, level 1 of 10'), l => jeu(l.map(y => [esc(EN ? y.n : joli(y.i)), y.t])))}${bloc([...s.conso.map(y => [objet(y.i), y.t]), ...s.potions.map(y => [esc(y.n), y.t])], L('À manger ou à boire', 'Food and potions'), jeu)}<h2>${L('Les autres stats', 'Other stats')}</h2>${voisins(lStats.filter(y => y[1] !== nom))}
<p class="releve">${L(`Valeurs lues dans le texte du jeu, objets sans amélioration. Non comptés : étoiles, niveaux de Skills, arbres de compétences, boutiques d'essence et maires. Un effet qui dépend de la situation est cité tel quel. Règles de la stat : <a href="${WIKI}${x.p}">Hypixel SkyBlock Wiki</a> (CC BY-NC-SA).`, `Values come from the in-game text, for items with no upgrades. Not included: stars, Skill levels, skill trees, essence shops and mayors. An effect that depends on the situation is quoted as is. Stat rules: <a href="${WIKI}${x.p}">Hypixel SkyBlock Wiki</a> (CC BY-NC-SA).`)}</p>`,
    });
  }

  // Minions.
  const CAT = L({}, { Ferme: 'Farming', Mine: 'Mining', Bois: 'Foraging', 'Pêche': 'Fishing' }), codes = Object.keys(J.minions).sort((a, b) => J.minions[a].nom < J.minions[b].nom ? -1 : 1), fMin = c => slug(J.minions[c].nom) + '.html', groupes = {};
  for (const c of codes) (groupes[window.RECOLTES[c][0]] ||= []).push(c);
  for (const c of codes) {
    const m = J.minions[c], r = window.RECOLTES[c], niveaux = Object.keys(m.t).map(Number).sort((a, b) => a - b), rec = n => J.recettes[`${c}_GENERATOR_${n}`]?.[0], bas = niveaux.find(rec), haut = niveaux.at(-1), onze = Math.min(11, haut), x = window.MINIONS.xii[c], req = J.req[`${c}_GENERATOR_${bas}`];
    const parJour = n => Minions.produire(r, m.t[n], { ameliorations: [], valeur: () => null }), a = parJour(niveaux[0]), z = parJour(onze), brut = {};
    for (const n of niveaux) if (n <= onze && rec(n)) for (const [i, q] of Object.entries(rec(n).i)) if (!i.includes('_GENERATOR_')) Calc.bruts(J, i, q, brut);
    const total = Object.entries(brut).filter(([i]) => !i.startsWith('SKYBLOCK_')).sort((p, q) => q[1] - p[1]), dit = i => esc(joli(i)), court = m.nom.replace(/ Minion$/, '');
    const plein = z.plein < 2 ? `${nf1.format(z.plein * 24)} ${L('heures', 'hours')}` : `${nf1.format(z.plein)} ${L('jours', 'days')}`, mats = n => rec(n) ? Object.entries(rec(n).i).filter(([i]) => !i.includes('_GENERATOR_')).map(([i, q]) => `${nf.format(q)} ${dit(i)}`).join(', ') + (n === 12 && x ? L(`, chez ${esc(x.pnj.join(' ou '))}`, `, from ${esc(x.pnj.join(' or '))}`) : '') : L('Ne se fabrique pas', 'Cannot be crafted');
    // 60 signes au plus : un nom long perd « niveaux ». Pas de « coût » : la page n'affiche aucun prix.
    const titres = [L(', niveaux', ', levels'), ''].map(x => L(`${m.nom} - Hypixel SkyBlock : recettes${x}, vitesse`, `${m.nom} - Hypixel SkyBlock: recipes${x}, speed`));
    page(fMin(c), {
      titre: titres.find(t => t.length <= 60) || titres[1], h1: m.nom, js: true,
      resume: L(`${m.nom} sur Hypixel SkyBlock : recette de chaque niveau jusqu'au ${ROMAIN[haut]}, vitesse, stockage, production par jour et total des ressources.`, `${m.nom} in Hypixel SkyBlock: the recipe for each level up to ${ROMAIN[haut]}, speed, storage, output per day and total resources.`),
      corps: `<p>${L(`Le ${esc(m.nom)} récolte ${r[1].map(([i]) => dit(i)).join(', ')}. Catégorie : ${esc(CAT[r[0]] || r[0])}.`, `The ${esc(m.nom)} collects ${r[1].map(([i]) => dit(i)).join(', ')}. Category: ${esc(CAT[r[0]] || r[0])}.`)}${req ? ` ${L(`La recette se débloque avec ${esc(req)}.`, `The recipe unlocks with ${esc(req)}.`)}` : ''}${bas > niveaux[0] ? ` ${L(`Le niveau ${ROMAIN[niveaux[0]]} ne se fabrique pas : il faut d'abord l'obtenir autrement.`, `Level ${ROMAIN[niveaux[0]]} cannot be crafted: you first have to get it another way.`)}` : ''}</p>
<div class="chiffres"><div><b>${nf1.format(m.t[niveaux[0]][0])} s</b>${L(`par action au niveau ${ROMAIN[niveaux[0]]}`, `per action at level ${ROMAIN[niveaux[0]]}`)}</div><div><b>${nf1.format(m.t[onze][0])} s</b>${L(`par action au niveau ${ROMAIN[onze]}`, `per action at level ${ROMAIN[onze]}`)}</div>${total[0] ? `<div><b>${nf.format(Math.ceil(total[0][1]))}</b>${L(`${dit(total[0][0])} jusqu'au niveau ${ROMAIN[onze]}`, `${dit(total[0][0])} up to level ${ROMAIN[onze]}`)}</div>` : ''}</div>
${actions([bouton(`../minions.html#cout/${c}`, L('Calculer le coût aujourd’hui', "Work out today's cost")), bouton('../minions.html#gains', L('Comparer ce que rapportent les minions', 'Compare what minions earn'))])}
<h2>${L('Recette et vitesse de chaque niveau', 'Recipe and speed of each level')}</h2>
<div class="scroll"><table class="stack"><thead><tr><th>${L('Niveau', 'Level')}</th><th class="n">${L('Temps par action', 'Time per action')}</th><th class="n">${L('Stockage', 'Storage')}</th><th>${L('À ajouter au niveau précédent', 'Added to the previous level')}</th></tr></thead><tbody>${niveaux.map(n => `<tr><td><b>${ROMAIN[n]}</b></td><td class="n">${nf1.format(m.t[n][0])} s</td><td class="n">${nf.format(m.t[n][1])}</td><td>${mats(n)}</td></tr>`).join('')}</tbody></table></div>
<h2>${L('Ce qu’il produit par jour', 'What it makes per day')}</h2><p>${L('Sans carburant ni amélioration.', 'With no fuel and no upgrades.')}${r[2]?.x ? ' ' + esc(r[2].x) : ''}</p>
<div class="scroll"><table class="stack"><thead><tr><th>${L('Objet', 'Item')}</th><th class="n">${L('Niveau', 'Level')} ${ROMAIN[niveaux[0]]}</th><th class="n">${L('Niveau', 'Level')} ${ROMAIN[onze]}</th></tr></thead><tbody>${z.lignes.map(y => `<tr><td>${ic(y.id)}${dit(y.id)}</td><td class="n">${nf.format(a.lignes.find(k => k.id === y.id).q)}</td><td class="n">${nf.format(y.q)}</td></tr>`).join('')}</tbody></table></div>
<p>${L(`Au niveau ${ROMAIN[onze]}, son stockage est plein en ${plein}.`, `At level ${ROMAIN[onze]}, its storage fills up in ${plein}.`)}</p>
<h2>${L(`Tout farmer soi-même, jusqu'au niveau ${ROMAIN[onze]}`, `Farming it all yourself, up to level ${ROMAIN[onze]}`)}</h2>
<div class="scroll"><table class="stack"><thead><tr><th>${L('Ressource de base', 'Base resource')}</th><th class="n">${L('Quantité', 'Amount')}</th><th class="n">${L('Piles de 64', 'Stacks of 64')}</th></tr></thead><tbody>${total.map(([i, q]) => `<tr><td>${ic(i)}${dit(i)}</td><td class="n">${nf.format(Math.ceil(q))}</td><td class="n">${nf1.format(q / 64)}</td></tr>`).join('')}</tbody></table></div>
<h2>${L('Autres minions de la même catégorie', 'Other minions in this category')}</h2>${voisins(groupes[r[0]].filter(k => k !== c).map(k => [fMin(k), J.minions[k].nom]))}
<p class="releve">${L(`Recettes, vitesse et stockage : NotEnoughUpdates. Récoltes : <a href="${WIKI}${encodeURIComponent(m.nom.replace(/ /g, '_'))}">Hypixel SkyBlock Wiki</a> (CC BY-NC-SA).`, `Recipes, speed and storage: NotEnoughUpdates. Harvests: <a href="${WIKI}${encodeURIComponent(m.nom.replace(/ /g, '_'))}">Hypixel SkyBlock Wiki</a> (CC BY-NC-SA).`)}</p>`,
    });
  }

  page('index.html', {
    titre: L('Guides Hypixel SkyBlock : fairy souls, stats et minions', 'Hypixel SkyBlock guides: fairy souls, stats and minions'), h1: 'Guides',
    resume: L(`Tous les guides SkyMentor pour Hypixel SkyBlock : fairy souls de ${iles.length} îles, ${stats.length} stats à maxer et ${codes.length} minions, avec recettes et coordonnées.`, `Every SkyMentor guide for Hypixel SkyBlock: fairy souls on ${iles.length} islands, ${stats.length} stats to max and ${codes.length} minions, with recipes and coordinates.`),
    corps: `<p>${L('Choisis une île, une stat ou un minion. Chaque guide renvoie vers l’outil du site qui va avec.', 'Pick an island, a stat or a minion. Each guide links to the matching tool on this site.')}</p>
<h2>${L('Fairy souls, île par île', 'Fairy souls, island by island')}</h2>${voisins(iles.map(i => [fIle(i), `${i.nom} (${i.souls.length})`, ICONES_ILES[i.id] || 'herbe,6fb050,8a6242']))}
<h2>${L('Maxer une stat', 'Max a stat')}</h2>${voisins(lStats)}
${Object.entries(groupes).map(([g, l]) => `<h2>Minions${P} ${esc(CAT[g] || g)}</h2>${voisins(l.map(c => [fMin(c), J.minions[c].nom, Icones.spec(c + '_GENERATOR_1', window.APPARENCES)]))}`).join('\n')}`, js: 1,
  });
  if (new Set(pages).size !== pages.length) throw new Error('deux guides de même nom');
}
