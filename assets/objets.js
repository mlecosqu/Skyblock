// Nom, rareté et icône de chaque objet, partagés par les pages. Les dessins sont dans assets/icones.js.
const COULEURS = { b: '#22303f', w: '#ffffff', g: '#8b98a8', o: '#f2a03d', j: '#ffd84d', r: '#d9483b', v: '#4fae4a', c: '#3fa7d6', m: '#8a5a34', f: '#e0218a', p: '#8d4fe0', X: 'currentColor' };
const pixels = s => `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${s.split('|').map((l, y) => [...l].map((c, x) => COULEURS[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${COULEURS[c]}"/>` : '').join('')).join('')}</svg>`;
const nom = i => window.JEU.noms[i] || window.FLIPS.noms[i] || window.COLLECTIONS?.noms[i] || window.HDV?.p[i]?.[4] || i.replace(/_/g, ' ').toLowerCase();
const joli = i => nom(i).replace(/^[^\x20-\x7e]+ +/, '').replace(/^Shard (.+)$/, L('Éclat de $1', '$1 Shard')).trim();
const duree = s => s >= 172800 ? nf1.format(s / 86400) + L(' j', ' d') : s >= 3600 ? nf1.format(s / 3600) + ' h' : s >= 60 ? nf.format(s / 60) + ' min' : nf.format(s) + ' s';
const pct = x => nf1.format(x * 100) + L(' %', '%'), quand = t => new Date(t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Rareté (couleur du nom) et icône de chaque objet.
const eclater = (d, o = {}) => { for (const k in d) for (const i of d[k].split(',')) o[i] = k; return o; };
const RANGS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE'], NOMS_RANGS = { COMMON: 'Common', UNCOMMON: 'Uncommon', RARE: 'Rare', EPIC: 'Epic', LEGENDARY: 'Legendary', MYTHIC: 'Mythic', DIVINE: 'Divine' };
const rangs = eclater(window.FLIPS.rangs, eclater(window.COLLECTIONS?.rangs || {})), cats = eclater(window.FLIPS.cats);
for (const e of window.FLIPS.eclats) { rangs[e.b] = RANGS['CUREL'.indexOf(e.id[0])]; cats[e.b] = 'gemme'; }
// Mêmes éclats sous leur ancien identifiant (ATTRIBUTE_SHARD_…;1) : reconnus à leur nom.
for (const [i, n] of Object.entries({ ...window.JEU?.noms, ...window.FLIPS?.noms })) if (/^ATTRIBUTE_SHARD_/.test(i)) { const e = window.FLIPS.eclats.find(e => e.n + ' Shard' === n); if (e) { rangs[i] = rangs[e.b]; cats[i] = 'gemme'; } }
const rang = i => /;\d$/.test(i) && !/_RUNE;|^POTION_|^ATTRIBUTE_SHARD_/.test(i) ? RANGS[+i.at(-1)] || 'COMMON' : rangs[i] || 'COMMON';
// Montant en toutes lettres sur les cartes : 2 000 000 coins.
const plein = x => `${Math.abs(x) < 100 ? nf1.format(x) : nf.format(x)} coins`;
// Noms donnés par Calc.comparer : clés en français dans les calculs, traduites à l'affichage.
const FACONS = { 'Achat immédiat au bazar': 'Instant buy at the Bazaar', "Ordre d'achat au bazar": 'Buy order at the Bazaar', 'Vendeur PNJ': 'NPC shop', 'Hôtel des ventes': 'Auction House', Fabrication: 'Crafting' };
const nomFacon = n => EN && FACONS[n] || n;
const lieu = i => 'objet.html#' + encodeURIComponent(i);
const dessin = i => `<span class="dessin r-${rang(i)}">${Icones.objet(i, rang(i), cats[i])}</span>`;
// Recette dans sa grille de 3 x 3 (ou simple liste), partagée par Flips et Collections.
const case1 = (i, n) => `<a class="case" href="${lieu(i)}" title="${esc(joli(i))}" aria-label="${nf.format(n)} ${esc(joli(i))}">${dessin(i)}<b>${n > 1 ? nf.format(n) : ''}</b></a>`;

function grilleRecette(r, id, prix, fils = null) {
  const ids = Object.keys(r.i), par = c => r.i[ids[c.charCodeAt(0) - 97]] / [...r.g].filter(x => x === c).length;
  const cases = r.g ? `<div class="grille3">${[...r.g].map((c, k) => c === '.' ? '<span class="case"></span>' : case1(ids[c.charCodeAt(0) - 97], r.n ? r.n[k] : par(c))).join('')}</div>` : `<div class="ingredients">${ids.map(i => i === 'SKYBLOCK_COIN' ? '' : case1(i, r.i[i])).join('')}</div>`;
  return `<div class="recette">${cases}<span class="fleche" aria-hidden="true"></span>${case1(id, r.q)}<b class="badge">${prix}</b></div>${ingredients(r, fils)}`;
}
// Sous la grille : nom de chaque ingrédient, quantité totale et répartition dans les cases. « fils » (Calc.arbre) ajoute le coût et le choix le moins cher.
function parCase(r, k) {
  if (!r.g) return ''; const c = {}, ids = Object.keys(r.i), nb = [...r.g].filter(x => ids[x.charCodeAt(0) - 97] === k).length;
  [...r.g].forEach((x, p) => { if (ids[x.charCodeAt(0) - 97] === k) { const n = r.n ? r.n[p] : r.i[k] / nb; c[n] = (c[n] || 0) + 1; } });
  if (nb < 2) return ''; const l = Object.entries(c).sort((a, b) => b[0] - a[0]);
  return l.map(([n, x]) => L(`${nf.format(n)} dans ${x > 1 ? `chacune des ${x} cases` : 'une case'}`, `${nf.format(n)} in ${x > 1 ? `each of ${x} slots` : 'one slot'}`)).join(', ');
}
function ingredients(r, fils) {
  const d = new Map((fils || []).map(x => [x.id, x]));
  return `<h4>${L('Ingrédients', 'Ingredients')}</h4><ul class="articles ingr">${Object.entries(r.i).map(([i, n]) => { const x = d.get(i), p = parCase(r, i);
    return `<li><div class="article">${i === 'SKYBLOCK_COIN' ? `<b>${plein(n)}</b> ${L('à payer', 'to pay')}` : `<b class="qte">${nf.format(n)} ×</b>${dessin(i)}<span><a href="${lieu(i)}">${esc(joli(i))}</a>${p ? `<small>${p}</small>` : ''}</span>${x ? `<span class="cout"><b>${plein(x.c)}</b><small>${x.fils ? L('à fabriquer', 'craft it') : x.via === 'pnj' ? L('chez un PNJ', 'from an NPC') : L('à acheter', 'buy it')}</small></span>` : ''}`}</div></li>`; }).join('')}</ul>`;
}
// Étapes avant l'objet : ce qu'il faut fabriquer d'abord, avec les quantités pour le nombre voulu.
function etapesAvant(d) {
  const l = d ? Calc.avant(d) : []; if (!l.length) return '';
  const h = `<ol class="avant">${l.map(e => { const c = conditionsRecettes([e.id]); return `<li><b>${nf.format(e.k)} × <a href="${lieu(e.id)}">${esc(joli(e.id))}</a></b> ${L('avec', 'from')} ${Object.entries(e.i).map(([i, n]) => i === 'SKYBLOCK_COIN' ? plein(n) : `${nf.format(n)} ${esc(joli(i))}`).join(', ')}${VERROUS[e.id] ? `<small>${VERROUS[e.id]()}</small>` : c.length ? `<small>${L('Demande :', 'Requires:')} ${c.map(x => esc(x) + Acces.dire(x)).join(', ')}</small>` : ''}</li>`; }).join('')}</ol>`;
  const t = L('À fabriquer avant', 'Craft these first');
  return l.length > 5 ? `<details class="mod"><summary>${t} ${L(`(${l.length} étapes)`, `(${l.length} steps)`)}</summary>${h}</details>` : `<h3>${t}</h3>${h}`;
}
// Recette, condition et liste d'achats d'un objet, en HTML ; vide s'il ne se fabrique pas. « forge » : vrai ou faux s'il faut choisir entre les deux, null pour prendre ce qui existe.
// Recettes verrouillées dont nos sources ne disent rien ou pas tout, rédigé à la main.
const VERROUS = {
  // Constaté en jeu par Moran le 27 décembre 2026 (« You haven't unlocked this recipe! ») ; le wiki la dit libre.
  PROMISING_PICKAXE: () => L('Recette verrouillée au départ : un joueur a vu « You haven’t unlocked this recipe! » avec la bonne grille. Nous ne savons pas ce qui la débloque. Vérifie ton Recipe Book avant de réunir les ingrédients.', 'This recipe starts locked: a player got “You haven’t unlocked this recipe!” with the right grid. We do not know what unlocks it. Check your Recipe Book before gathering the ingredients.'),
  // Wiki, page Promising Shovel, 27 décembre 2026.
  PROMISING_SPADE: () => L('Recette à débloquer : finis la quête The Flint Bros, donnée par Rick au Spider’s Den.', 'Recipe to unlock: finish The Flint Bros quest, given by Rick in the Spider’s Den.'),
};
// PNJ absents la plupart du temps : [en bref, phrase]. Rédigé à la main d'après le wiki et la description de NEU, 27 décembre 2026.
const PRESENCE = (() => {
  const seul = (fr, en, ou = '', ouEn = '') => [fr, en, `Présent seulement ${fr}${ou}.`, `Only there ${en}${ouEn}.`], o = {};
  const mettre = (noms, x) => { for (const n of noms) o[n] = x; };
  mettre(['Gregory'], ["pendant un combat de dragon", 'during a dragon fight', "Il n'apparaît que pendant un combat : au Dragon's Nest tant qu'un Ender Dragon invoqué est en vie, ou au Jerry Pond (Jerry's Workshop) tant qu'un Reindrake pêché est en vie. Il part à la mort de la créature.", "He only appears during a fight: at the Dragon's Nest while a summoned Ender Dragon is alive, or at Jerry Pond (Jerry's Workshop) while a fished-up Reindrake is alive. He leaves when the creature dies."]);
  mettre(['Agnes', 'Alcina'], seul('pendant le Year of the Witch', 'during the Year of the Witch'));
  mettre(['Lukas the Aquarist'], seul('pendant le Year of the Seal', 'during the Year of the Seal'));
  mettre(['Pig Shop'], seul('pendant le Year of the Pig', 'during the Year of the Pig'));
  mettre(['Baker'], seul('pendant la New Year Celebration', 'during the New Year Celebration'));
  mettre(['Bingo', 'Alixer'], seul('les sept premiers jours du mois', 'the first seven days of the month', ", pendant l'évènement Bingo", ', during the Bingo event'));
  mettre(['Doug', 'Chantelle', 'Carnival Cowboy', 'Carnival Fisherman', 'Carnival Leader', 'Carnival Pirateman'], seul('pendant The Carnival', 'during The Carnival', ', quand Foxy est maire', ', when Foxy is mayor'));
  mettre(['Feast Baker Scott'], seul('pendant le Grand Feast', 'during the Grand Feast', ', avec Finnegan pour maire', ', with Finnegan as mayor'));
  mettre(['Oringo'], seul('pendant le Traveling Zoo', 'during the Traveling Zoo'));
  mettre(['Fear Mongerer'], seul('autour du Spooky Festival', 'around the Spooky Festival', ", d'une heure avant à une heure après", ', from one hour before to one hour after'));
  mettre(['Ghost of Armorsmith', 'Ghost of Baking Specialist', 'Ghost of Game Agent', 'Ghost of Goon', 'Ghost of Warren'], seul('pendant le Spooky Festival', 'during the Spooky Festival', ', et visible avec les Ghostly Boots aux pieds', ', and visible while wearing Ghostly Boots'));
  mettre(['Tyashoi Alchemist', 'Vargul'], seul('pendant The Great Spook', 'during The Great Spook', ', en octobre', ', in October'));
  mettre(['Brarnas', 'Dalir', 'Thondin'], seul('pendant les réunions du Cult of the Fallen Star', 'during Cult of the Fallen Star meetings'));
  mettre(['Generow'], seul('en décembre', 'in December'));
  mettre(['The Lotus Eater'], ['après 4 Frogcoins jetés', 'after throwing 4 Frogcoins', "Il apparaît pendant 30 minutes quand un joueur jette 4 Frogcoins dans l'eau de sa grotte.", 'He appears for 30 minutes when a player throws 4 Frogcoins into the water of his cave.']);
  mettre(['Winona'], ['au hasard dans les Catacombs', 'at random in The Catacombs', 'Elle apparaît parfois dans The Catacombs, derrière un mur fissuré.', 'She sometimes appears in The Catacombs, behind a cracked wall.']);
  mettre(['Zodd'], ["dans les Catacombs, étage V et plus", 'in The Catacombs, Floor V and above', "Il se trouve dans The Catacombs, à partir de l'étage V.", 'He is in The Catacombs, on Floor V and above.']);
  mettre(['Liz'], seul('quand Diaz est maire', 'when Diaz is mayor', ', avec son avantage Stock Exchange', ', with his Stock Exchange perk'));
  mettre(['Drakuu'], ['pendant une éruption CATACLYSMIC', 'during a CATACLYSMIC eruption', 'Il apparaît une fois Kuudra battu. Sa boutique ne s’ouvre que pendant une éruption CATACLYSMIC du Blazing Volcano, avec la Kuudra Follower Armor complète sur toi.', 'He appears once you have defeated Kuudra. His shop only opens during a CATACLYSMIC eruption of the Blazing Volcano, while you wear full Kuudra Follower Armor.']);
  mettre(['Joyful Viking'], ['deux minutes après sa quête', 'for two minutes after his quest', 'Sa boutique s’ouvre deux minutes, après trois actions faites sans quitter The Park : éteindre le feu avec un Magical Water Bucket, clic droit sur le Furnace avec un Raw Cod, puis 15 Splash avec le Fish Hat (150 de Mana chacun).', 'His shop opens for two minutes, after three actions done without leaving The Park: put out the fire with a Magical Water Bucket, right-click the Furnace with a Raw Cod, then use the Fish Hat Splash 15 times (150 Mana each).']);
  mettre(['Tomioka'], ['au hasard dans les Catacombs', 'at random in The Catacombs', 'Il apparaît parfois dans The Catacombs, à tous les étages.', 'He sometimes appears in The Catacombs, on any floor.']);
  mettre(['Trinity'], ["dans les Catacombs, étage VI et plus", 'in The Catacombs, Floor VI and above', "Dans une salle rare de The Catacombs, à partir de l'étage VI (le wiki demande confirmation).", 'In a rare room of The Catacombs, on Floor VI and above (the wiki asks for confirmation).']);
  o.jerry = ["île ouverte par moments", 'island open at times', "Jerry's Workshop n'est ouvert que pendant le Late Winter du jeu et tout le mois de décembre.", "Jerry's Workshop is only open during the game's Late Winter and all of December."];
  mettre(['Einary', 'Sherry', 'Terry', 'Frozen Alex'], o.jerry);
  return o;
})();
const presence = nom => { const n = nom.replace(/ \(Rift\)$/, ''), x = n !== nom ? null : PRESENCE[n] || (window.PNJ?.[n]?.[3] === "Jerry's Workshop" ? PRESENCE.jerry : null); return x && { bref: EN ? x[1] : x[0], dit: EN ? x[3] : x[2] }; };
// Conditions d'achat chez un PNJ : { PNJ: { objet: condition } }, '*' = toute la boutique. NEU n'en donne aucune : lues sur le wiki, page de chaque PNJ, le 27 décembre 2026.
const EXIGENCES = (() => {
  const o = {}, un = (pnj, c, ids) => { for (const i of ids.split(' ')) (o[pnj] ||= {})[i] = c; }, etage = n => L(`The Catacombs, étage ${n} terminé`, `The Catacombs, Floor ${n} completed`);
  for (const [n, ids] of [[2, 'BANDAGED_MITHRIL_PICKAXE MITHRIL_PICKAXE'], [3, 'REFINED_MITHRIL_PICKAXE TITANIUM_PICKAXE'], [4, 'REFINED_TITANIUM_PICKAXE']]) un('Bubu', `HotM ${n}`, ids);
  for (const [n, ids] of [['I', 'POTION_DUNGEON;2'], ['II', 'POTION_DUNGEON;3'], ['III', 'POTION_DUNGEON;4 HYPER_CLEAVER SUPER_UNDEAD_BOW SHADOW_GOGGLES MENDER_FEDORA METAL_CHESTPLATE DUNGEONBREAKER'], ['IV', 'POTION_DUNGEON;5'], ['V', 'POTION_DUNGEON;6'], ['VI', 'POTION_DUNGEON;7 GIANT_CLEAVER DEATH_BOW WITHER_GOGGLES MENDER_CROWN STEEL_CHESTPLATE']]) un('Ophelia', etage(n), ids);
  for (const [i, c] of Object.entries({ BONZO: 'Bonzo III', SCARF: 'Scarf III', PROFESSOR: 'The Professor III', THORN: 'Thorn II', LIVID: 'Livid II', SADAN: 'Sadan II', NECRON: 'Necron II' })) un('Ophelia', L(`collection ${c}`, `${c} Collection`), `GOLD_${i}_HEAD`);
  un('Farm Merchant', 'Farming 1', 'ROOKIE_HOE ROOKIE_FARMING_AXE'); un('Weaponsmith', 'Combat 4', 'ARTISANAL_SHORTBOW'); un('Junker Joel', 'Fishing 25', 'TREASURE_HOOK'); un('Sherry', 'Fishing 5', 'FESTIVE_SINKER');
  un('Rusty', L('avoir déjà débloqué cet objet', 'having unlocked this item before'), '*'); un('Spider Tamer', L('avoir tué Arachne', 'having killed Arachne'), '*'); un('Elizabeth', 'SkyBlock Level 3', '*');
  for (const [p, f, m] of [['Mage Emissary', 'Mage', 'MYCELIUM'], ['Barbarian Emissary', 'Barbarian', 'RED_SAND']]) {
    un(p, L(`être de la faction ${f}`, `being in the ${f} Faction`), '*');
    for (const [k, n] of [['HOT', 1000], ['BURNING', 3000], ['FIERY', 7000], ['INFERNAL', 12000]]) un(p, `${nf.format(n)} ${f} Reputation`, `KUUDRA_${k}_TIER_KEY`);
    un(f === 'Mage' ? 'Hilda' : 'Marthos', `${nf.format(12000)} ${f} Reputation`, m + '_GENERATOR_12'); un(f === 'Mage' ? 'Ulyn' : 'An', L(`être de la faction ${f}`, `being in the ${f} Faction`), '*');
  }
  for (const [n, ids] of [[1, 'PARKOUR_CONTROLLER PARKOUR_POINT PARKOUR_TIMES'], [2, 'SOCIAL_DISPLAY'], [3, 'EGG_HUNT'], [5, 'ISLAND_NPC'], [6, 'TIC_TAC_TOE'], [7, 'CONNECT_FOUR'], [8, 'ROCK_PAPER_SHEARS'], [10, 'SHOWCASE_BLOCK']]) un('Amelia', `Social ${n}`, ids);
  for (const [n, ids] of [['Novice', 'APPLICANT_STATEMENT BRONZE_TROPHY_FROG_SACK'], ['Adept', 'SILVER_TROPHY_FROG_SACK STUDENT_STUDIES'], ['Expert', 'MASTER_THESIS'], ['Master', 'PHD_GRIMOIRE RIBBIT_THE_FISH']]) un('Researcher Ribery', `${n} Frog Collector`, ids);
  for (const [n, i] of [['Sheep', 'SHEEP_AXE'], ['Mooshroom', 'MUSHROOM_COW_AXE'], ['Cow', 'COW_AXE'], ['Pig', 'PIG_AXE'], ['Rabbit', 'RABBIT_AXE'], ['Chicken', 'CHICKEN_AXE'], ['Oasis Sheep', 'HARDENED_WOOD'], ['Oasis Rabbit', 'LUCKY_DICE']]) un('Jake', L(`lui avoir apporté : ${n}`, `having brought him: ${n}`), i);
  for (const [n, i] of [['Sea Walker', 'DOLPHIN;0'], ['Sea Archer', 'SMALL_DOLPHIN_CHARM'], ['Sea Leech', 'MEDIUM_DOLPHIN_CHARM'], ['Outpost Protector', 'LARGE_DOLPHIN_CHARM'], ['Hub Guardian', 'GIANT_DOLPHIN_CHARM'], ['Water Hydra', 'MASSIVE_DOLPHIN_CHARM']]) un('Angler Marvin', L(`avoir pêché : ${n}`, `having caught: ${n}`), i);
  const set = (n, l = 'HELMET CHESTPLATE LEGGINGS BOOTS') => l.split(' ').map(x => `${n}_${x}`).join(' ');
  for (const [n, ids] of [[3, set('ROSETTA')], [5, `${set('SQUIRE')} SQUIRE_SWORD ${set('CELESTE')} CELESTE_WAND`], [9, `${set('MERCENARY')} MERCENARY_AXE ${set('STARLIGHT')} STARLIGHT_WAND`]]) un('Rosetta', `Combat ${n}`, ids);
  for (const [n, m, ids] of [['Novice', 'BRONZE', ' BRONZE_TROPHY_FISHING_SACK'], ['Adept', 'SILVER', ' SILVER_TROPHY_FISHING_SACK'], ['Expert', 'GOLD', ''], ['Master', 'DIAMOND', '']]) un('Odger', `${n} Trophy Fisher`, `ODGERS_${m}_TOOTH ${set(m + '_HUNTER')}${ids}`);
  un('Anita', 'Farming 2', 'HOE_OF_GREAT_TILLING'); un('Anita', 'Farming 5', 'HOE_OF_GREATER_TILLING'); un('Anita', 'Farming 10', 'HOE_OF_GREATEST_TILLING'); un('Anita', L('quête Gearing Up finie', 'Gearing Up quest completed'), 'MECHAMIND_GARDEN_CHIP OVERDRIVE_GARDEN_CHIP');
  un('Pesthunter Phillip', 'Garden 5', '*');
  for (const [n, a, b] of [['I', 'FROG;0 MOONGLADE_JEWEL MOONGLADE_TALISMAN', 'SLOTH;0 TORRHUS_TALISMAN EXTREMELY_MILD_ADHESIVE'], ['II', 'SMALL_FROG_TREAT ATTRIBUTE_SHARD_FIG_SHARPENING;1', 'SMALL_SLOTH_CLAW ATTRIBUTE_SHARD_FOREST_FELLING;1'], ['III', 'MEDIUM_FROG_TREAT FOREST_PLEDGE;3 MOONGLADE_RING', 'MEDIUM_SLOTH_CLAW PETALFALL;1 TORRHUS_RING RUBBER_SNORKEL'], ['IV', 'LARGE_FROG_TREAT FIGHTING_BOOSTER ATTRIBUTE_SHARD_MANGROVE_SHARPENING;1', 'LARGE_SLOTH_CLAW WINDING_IVY ATTRIBUTE_SHARD_HELIX_SHARPENING;1'], ['V', 'GIANT_FROG_TREAT MOONGLADE_ARTIFACT SHINIEST', 'GIANT_SLOTH_CLAW TORRHUS_ARTIFACT VIAL_OF_SPRING_WATER']]) { un('Agatha', `Agatha Milestone ${n}`, a); un('Miria', `Miria Milestone ${n}`, b); }
  un('Bartender', L("boutique ouverte après sa quête : tuer 10 zombies, puis aller au Spider's Den", "shop opens after his quest: kill 10 zombies, then travel to the Spider's Den"), '*');
  for (const [s, m, x] of [['Zombie', 'REVENANT', 'ZOMBIE_BRAIN'], ['Spider', 'TARANTULA', 'SPIDER_EGG'], ['Wolf', 'SVEN', 'WOLF_FUR'], ['Enderman', '', 'END_PORTAL_FUMES'], ['Blaze', '', 'GABAGOEY']]) { un('Bartender', `${s} Slayer 8`, x + '_MIXIN'); if (m) un('Bartender', `${s} Slayer 9`, `GENERATOR_UPGRADE_STONE_${m}_12`); }
  un('Golemsmith Gertrude', L('lui avoir montré un Gold Golem Pet Blueprint', 'having shown her a Gold Golem Pet Blueprint'), 'GOLD_GOLEM;7');
  un('Jax', L('sa première quête finie', 'his first quest completed'), '*');
  for (const [i, c, t, x] of [['REINFORCED_IRON', 4, 'I'], ['GOLD_TIPPED', 8, 'I'], ['REDSTONE_TIPPED', 13, 'I'], ['EMERALD_TIPPED', 18, 'II'], ['BOUNCY', 20, 'II', 'Slimeball VII'], ['ICY', 21, 'II', 'Ice VII'], ['ARMORSHRED', 22, 'III', 'Sand VII'], ['EXPLOSIVE', 23, 'III', 'Coal VII'], ['GLUE', 24, 'III', 'Spider Slayer 3'], ['NANSORB', 25, 'III', 'Cactus VII']]) un('Jax', [`Combat ${c}`, x, `Target Practice ${t}`].filter(Boolean).join(', '), i + '_ARROW');
  for (const [n, ids] of [[1, 'SPRING_BOOTS BINGO_TALISMAN'], [2, 'BINGO_RING GOLDEN_DANTE_STATUE DITTO_SKULL'], [3, 'BINGO_ARTIFACT DYE_BINGO_BLUE DITTO_SKIN'], [4, 'BINGO_RELIC']]) un('Bingo', `Bingo Rank ${n}`, ids);
  un('Shaggy', L('avoir battu Arachne pour sa quête', 'having defeated Arachne for his quest'), '*');
  un('Einary', L('achat possible seulement en décembre', 'sold only in December'), ['WHITE', 'GREEN', 'BLUE', 'PURPLE', 'GOLD'].map(x => x + '_GIFT_TALISMAN').join(' '));
  un('Lonely Philosopher', L('rang 5 MVP+', '5 MVP+ rank'), '*');
  un('Ludleth', L('Garden 15, 100 visiteurs uniques servis et son offre terminée dans The Garden', 'Garden 15, 100 unique visitors served and his offer completed in The Garden'), '*');
  un('Gemma', L('lui avoir rapporté les cinq cristaux et terminé le Crystal Nucleus', 'having brought back the five crystals and completed the Crystal Nucleus'), '*');
  un('Windmill Operator', L('sa quête : 64 String et 64 Cobblestone', 'his quest: 64 String and 64 Cobblestone'), '*'); un('Windmill Operator', 'Farming 1', 'ROOKIE_HOE');
  for (const [n, i] of [[1, 'SHADY_RING'], [3, 'CROOKED_ARTIFACT'], [7, 'SEAL_OF_THE_FAMILY']]) un('Lucius', L(`${n} achat${n > 1 ? 's' : ''} à la Dark Auction`, `${n} Dark Auction purchase${n > 1 ? 's' : ''}`), i);
  un('Brynmor', 'HotM 4', 'FILET_O_FORTUNE'); un('Brynmor', 'HotM 7', 'CHILLED_PRISTINE_POTATO'); un('Brynmor', L('Mining Fiesta en cours', 'an active Mining Fiesta'), 'FIESTA_FLASK ATTRIBUTE_SHARD_FIESTA_FORTUNE;1');
  return o;
})();
const exigence = (pnj, id) => { const x = EXIGENCES[pnj]; return x && [x['*'], x[id]].filter(Boolean).join(', ') || ''; };
// Conditions de recettes : pour une même collection ou un même slayer, seul le plus haut niveau est gardé.
const romain = s => [...s].reduce((a, c, i, l) => { const V = { I: 1, V: 5, X: 10, L: 50 }; return a + (V[c] < V[l[i + 1]] ? -V[c] : V[c]); }, 0);
function conditionsRecettes(ids) {
  const haut = new Map();
  for (const r of ids.flatMap(i => window.FLIPS.req[i]?.split(' & ') || [])) {
    const [, n, t] = r.match(/^(.*?) (\d+|[IVXL]+)$/) || [0, r, 0], v = +t || romain(t || '');
    if (!haut.has(n) || haut.get(n)[0] < v) haut.set(n, [v, r]);
  }
  return [...haut.values()].map(x => x[1]);
}
// Ce que le profil lu dit des conditions d'une recette. Une donnée absente rend null : jamais présentée comme un manque.
const Acces = (() => {
  // Le profil gardé est gros : relu une fois par seconde au plus.
  let lu = null, quand = 0; const garde = () => { if (Date.now() - quand > 1000) { lu = typeof memoire === 'undefined' ? null : memoire.lire?.('profil', null) ?? null; quand = Date.now(); } return lu; };
  const mot = s => /^\d+$/.test(s) ? +s : romain(s);
  // Où en est le joueur pour « Wolf Slayer 6 », « HotM 4 », « Gravel IX »… Rend [ce qu'il a, ce qu'il faut] ou null.
  function etat(cond, g = garde()) {
    const r = g?.r, m = /^(.+) (\d+|[IVXL]+)$/.exec(cond); if (!r || !m) return null;
    const [, n, t] = m, but = mot(t), sl = / Slayer$/.test(n) && n.slice(0, -7).toLowerCase(), rep = ['Mage Reputation', 'Barbarian Reputation'].indexOf(n);
    const a = n === 'HotM' ? r.hotm : sl ? (Object.keys(r.slayers || {}).length ? g.s?.slayers?.[sl] ?? 0 : null) : rep >= 0 ? r.sb?.r?.[rep] : /^(Fishing|Enchanting)$/.test(n) ? r.niveaux?.[n.toUpperCase()] : r.cols?.[n === 'Salmon' ? 'Raw Salmon' : n];
    return a == null ? null : [a, but];
  }
  // Conditions sûrement pas remplies.
  const manque = (req, g) => (req || '').split(' & ').filter(Boolean).filter(c => { const e = etat(c, g); return e && e[0] < e[1]; });
  const recette = (id, g) => manque(window.FLIPS?.req?.[id] || window.JEU?.req?.[id], g);
  // Condition pour porter un accessoire (data/accessoires.js). faits : cases de carnet.collections, pour les Trophy Fish et Frogs.
  function accessoire(conds, faits = [], g = garde()) {
    const r = g?.r; if (!r) return false;
    return (conds || []).some(c => c.type === 'SLAYER' ? manque(`${c.slayer_boss_type} Slayer ${c.level}`, g).length > 0 : c.type === 'HEART_OF_THE_MOUNTAIN' ? r.hotm != null && r.hotm < c.tier
      : c.type === 'TROPHY_FISHING' ? (c.trophy_type === 'LAVA' ? r.poissons : r.grenouilles) != null && !faits.some(k => k.startsWith(c.trophy_type === 'LAVA' ? 't:' : 'g:') && +k.split(':').at(-1) >= ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'].indexOf(c.reward)) : false);
  }
  // Suite de phrase : « (tu es à 4) » ou « (tu l'as) », vide sans profil.
  const dire = c => { const e = etat(c); return !e ? '' : e[0] >= e[1] ? L(' (tu l’as)', ' (you have it)') : L(` (tu es à ${nf.format(e[0])})`, ` (you are at ${nf.format(e[0])})`); };
  return { etat, manque, recette, accessoire, dire };
})();
// Voies d'évolution des drills (demande de Moran, 28 décembre 2026), lues dans les recettes : un drill qui sert à en fabriquer un autre. Rien n'est recopié à la main.
const Evolution = (() => {
  const est = id => /(^|_)DRILL(_\d+)?$/.test(id);
  // { avant, apres } : drills directement reliés ; voies : tous les chemins, du point de départ au dernier drill connu.
  function lire(recettes) {
    const ids = Object.keys(recettes).filter(est), avant = {}, apres = {}, voies = [];
    for (const i of ids) for (const r of recettes[i]) for (const x of Object.keys(r.i)) if (est(x) && x !== i && !(avant[i] ||= []).includes(x)) { avant[i].push(x); (apres[x] ||= []).push(i); }
    const suivre = l => { const s = (apres[l.at(-1)] || []).filter(x => !l.includes(x)); if (s.length) for (const x of s) suivre([...l, x]); else voies.push(l); };
    for (const i of new Set([...ids, ...Object.keys(apres)])) if (!avant[i]) suivre([i]);
    return { avant, apres, voies };
  }
  const lien = i => `<a href="${lieu(i)}">${esc(joli(i))}</a>`, ou = l => l.map(lien).join(L(' ou ', ' or '));
  function demande(i) {
    if (VERROUS[i]) return VERROUS[i]();
    if (!window.FLIPS.recettes[i]?.length) return L('Recette inconnue.', 'Unknown recipe.');
    const c = conditionsRecettes([i]);
    return c.length ? `${L('Demande :', 'Requires:')} ${c.map(x => esc(x) + Acces.dire(x)).join(', ')}` : L('Aucune condition dans nos sources : à vérifier dans ton Recipe Book.', 'No requirement in our sources: check your Recipe Book.');
  }
  const voie = (l, id) => `<ol class="moyens">${l.map((i, k) => `<li${i === id ? ' class="top" aria-current="true"' : ''}>${dessin(i)}<div><b>${k + 1}. ${i === id ? esc(joli(i)) : lien(i)}</b><small>${demande(i)}</small></div>${i === id ? `<b>${L('Ce drill', 'This drill')}</b>` : ''}</li>`).join('')}</ol>`;
  // Encadré de la page d'un drill ; vide pour tout autre objet.
  function fiche(id) {
    if (!est(id)) return '';
    const R = window.FLIPS.recettes, { avant, apres, voies } = lire(R), a = avant[id], b = apres[id], miennes = voies.filter(v => v.includes(id)), autres = voies.filter(v => !v.includes(id));
    const dit = [a ? `${L('Il vient de :', 'It comes from:')} ${ou(a)}.` : R[id]?.length ? L('C’est un point de départ : sa recette ne demande aucun autre drill.', 'This is a starting point: its recipe needs no other drill.') : L('Son origine est inconnue : sa recette n’est pas dans nos données.', 'Its origin is unknown: its recipe is not in our data.'),
      b ? `${L('Il peut évoluer vers :', 'It can evolve into:')} ${ou(b)}.` : L('Aucune évolution connue après lui dans nos recettes.', 'No known evolution after it in our recipes.')];
    const n = autres.length;
    return `<h2>${L('Évolution', 'Evolution')}</h2><p>${dit.join(' ')}</p>${a || b ? miennes.map(v => voie(v, id)).join('') : ''}${n ? `<details class="mod"><summary>${n > 1 ? L(`Voir les ${n} autres voies de drills`, `See the ${n} other drill paths`) : L('Voir l’autre voie de drills', 'See the other drill path')}</summary>${autres.map(v => `<h3>${L('À partir de', 'Starting from')} ${esc(joli(v[0]))}</h3>${voie(v, id)}`).join('')}</details>` : ''}`;
  }
  return { est, lire, fiche };
})();
function ficheRecette(id, forge = null) {
  const F = window.FLIPS, l = F.recettes[id]; if (!l?.length) return '';
  const f = forge ?? l.every(r => r.f), r = Calc.arbre(Prix.p, { ...window.JEU, recettes: F.recettes }, id, 1, { H: window.HDV.p, achat: 'direct', forge: f, choix: {} }), base = r?.d.r || l.find(x => !x.f === !f) || l[0], req = F.req[id], avant = etapesAvant(r?.d);
  return `<h3>${L('Recette', 'Recipe')}</h3>${grilleRecette(base, id, r ? plein(r.cout) : L('Coût inconnu', 'Unknown cost'), r?.d.fils)}${req && !window.VOYAGES?.some(v => v.id === id && v.cond) ? `<p>${L('Demande :', 'Requires:')} <b>${req.split(' & ').map(x => esc(x) + Acces.dire(x)).join(' & ')}</b></p>` : ''}${VERROUS[id] ? `<p class="alerte">${VERROUS[id]()}</p>` : req ? '' : `<p class="releve">${L('Aucune condition dans nos sources. Si le jeu dit que la recette n’est pas débloquée, regarde ton Recipe Book.', 'No requirement in our sources. If the game says the recipe is not unlocked, check your Recipe Book.')}</p>`}${base.f ? `<p>${L('Durée de forge :', 'Forge time:')} <b>${duree(base.f)}</b></p>` : ''}
    ${r ? `${avant ? `<p class="releve">${L("Un ingrédient est à fabriquer si cela revient moins cher que de l'acheter.", 'An ingredient is crafted when that is cheaper than buying it.')}</p>${avant}<h3>${L("Liste d'achats", 'Shopping list')}</h3><ul class="articles">${[...r.liste].sort((a, b) => b.c - a.c).map(x => `<li><div class="article">${x.via === 'coins' ? `<b>${plein(x.n)}</b> ${L('à payer', 'to pay')}` : `${dessin(x.id)}<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <span>(${nf.format(x.n)}x)</span><b>${plein(x.c)}</b>`}</div></li>`).join('')}</ul>` : ''}<p class="actions"><a class="bouton" href="flips.html#${f ? 'forge' : 'craft'}/${encodeURIComponent(id)}">${L('Voir toutes les étapes', 'See every step')}</a></p>` : `<p class="releve">${L("Un ingrédient n'a pas de prix connu : le coût total ne peut pas être calculé.", 'One ingredient has no known price, so the total cost cannot be worked out.')}</p>`}`;
}
