// Comprendre une question sans IA : trouver de quoi elle parle (sujet) et ce qu'elle demande (intention). Pur et testé.
// Tout vient des données du site. Aucun sujet assez proche = null : la page dit alors qu'elle ne sait pas, elle n'invente rien.
const Questions = (() => {
  const lieux = typeof module !== 'undefined' ? require('./lieux-calc.js') : Lieux;
  const simple = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/\b(l|d|j|s|c|n|m|t|qu)'/g, '$1 ').replace(/'/g, '').replace(/(\d)[ ,.](?=\d{3}\b)/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
  const racine = t => t.length > 3 && !/ss$/.test(t) ? t.replace(/s$/, '') : t;
  // Mots français des joueurs, ramenés au nom du jeu.
  const TRADUIRE = { casque: 'helmet', plastron: 'chestplate', jambiere: 'legging', pantalon: 'legging', botte: 'boot', epee: 'sword', pioche: 'pickaxe', foreuse: 'drill', hache: 'axe', canne: 'rod', arc: 'bow', anneau: 'ring', bague: 'ring', artefact: 'artifact', relique: 'relic', familier: 'pet', animal: 'pet', eclat: 'shard', charbon: 'coal', diamant: 'diamond', fer: 'iron', cuivre: 'copper', lingot: 'ingot', bloc: 'block', livre: 'book', enchantement: 'enchantment', ble: 'wheat', citrouille: 'pumpkin', patate: 'potato', carotte: 'carrot', pasteque: 'melon', champignon: 'mushroom', enchante: 'enchanted', enchantee: 'enchanted', loup: 'wolf', araignee: 'spider', armure: 'armor', set: 'armor', ensemble: 'armor', parchemin: 'scroll', cimetiere: 'graveyard', agriculture: 'farming', minage: 'mining', peche: 'fishing', bucheronnage: 'foraging', alchimie: 'alchemy', chasse: 'hunting', quete: 'quest', os: 'bone', perle: 'pearl', potion: 'potion', emeraude: 'emerald', sable: 'sand', bois: 'log', cuir: 'leather', plume: 'feather', poulet: 'chicken', lapin: 'rabbit', mouton: 'mutton', etage: 'floor', eman: 'enderman', zomb: 'zombie', ile: 'island', neige: 'snow', sucre: 'sugar', lait: 'milk', oeuf: 'egg', oiseau: 'bird', grenouille: 'frog', glace: 'ice' };
  const VIDES = new Set('a an the of to for in on at and or is are do does did i you my me it its this that these with by from as be can could should would will il elle on je tu mon ma mes ton ta tes son sa ses le la les l un une des du de d au aux et ou en dans sur pour par avec est sont que qu qui quoi ce c s se y sert servir quel quelle quels quelles what which how when why who whats s comment combien pourquoi quand many much long need needed get got obtain obtenir obtient avoir trouver find found where situe faut falloir peut on ont fait faire faut besoin savoir know tell dis moi explique expliquer explain mean veut dire signifie donne give work marche fonctionne utiliser use used utilise utilite prix price cost cout coute coutent couter worth valeur value acheter buy vendre sell vaut craft crafter fabriquer make recette recipe demande requis required require requirement requirements condition conditions debloquer unlock aller go there position coordonnee coordonnees coordinates coords location endroit lieu place spot drop dropper drops loot butin farmer tuer battre kill beat defeat vaincre meilleur best avant before apres then stp svp please bonjour hello salut hi hypixel skyblock jeu game est t ai as plus more'.split(' ').map(racine));
  const lettres = (a, b, max) => { // distance d'écriture, arrêtée au-delà de max
    if (Math.abs(a.length - b.length) > max) return 9;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp = null;
    for (let i = 1; i <= a.length; i++) { const l = [i]; for (let j = 1; j <= b.length; j++) { l[j] = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) l[j] = Math.min(l[j], pp[j - 2] + 1); } pp = p; p = l; }
    return p[b.length];
  };
  const mots = s => simple(s).split(' ').filter(Boolean).map(racine);
  const utiles = (s, vf) => { const l = mots(s).map(t => vf && TRADUIRE[t] || t), u = l.filter(t => !VIDES.has(t)); return u.length ? u : l; };
  const INTENTIONS = [
    ['ou', /\b(ou (est|sont|se|trouver|trouve|aller|c est)|where|coordonnees?|coords?|coordinates|position|location|situe|comment aller|how (do i|to) (get to|go))\b|^ou /],
    ['prix', /\b(combien (ca |il |elle )?(coute|vaut|coutent)|prix|cout|coute|coutent|vaut|cher|price|cost|costs|worth|how much (is|are|does|for))\b/],
    ['condition', /\b(demande|requis|require[sd]?|requirements?|conditions?|quel niveau|what level|il faut quoi|faut il|debloquer|unlock|utiliser)\b/],
    ['effet', /\b(sert|servent|fait quoi|que fait|what (does|do|is|are)|whats|effets?|c est quoi|qu est ce|utilite|explique|explain|signifie|veut dire|mean|marche|fonctionne|works?)\b/],
    ['obtenir', /\b(obtenir|avoir|trouver|get|obtain|find|farm|farmer|drop|dropper|acheter|buy|fabriquer|craft|crafter|recette|recipe|make|faire)\b/],
    ['battre', /\b(tuer|battre|vaincre|kill|beat|defeat)\b/],
  ];
  // « Comment maxer ma speed » : le verbe est retiré avant de chercher la stat, sinon « maxer » ressemble à Maxor.
  const MAXER = /\b(max|maxe[rsz]?|maxed|maxing|maxout|maximum|maximise[rsz]?|maximize|augmente[rsz]?|monte[rz]?|booste?[rz]?|increase|increasing|raise|improve|ameliore[rz]?|optimise[rz]?|optimize|gagne[rz]?|gain|plus de|plus vite|more|faster|higher|best|meilleure?s?|sources?|depasser|cap|limite)\b/g;
  const INUTILES = /\b(out|stats?|stuff|gear|armure|armor|sets?|equipement|equipment|possible|au|jeu|game|vraiment|really|fast|beaucoup|toute?s?|all|avoir|have|obtenir|get|trouver|where|haut|plus)\b/g;
  const VITE = /\b(aller|courir|marcher|deplacer|avancer|go|run|walk|move|be)\b.*\b(vite|rapide|rapidement|fast|faster)\b/;
  const intention = q => { const s = simple(q); return INTENTIONS.find(([, r]) => r.test(s))?.[0] || null; };

  // Questions reconnues à leur tournure (champ « r » des SUJETS, champ « a » des évènements), avant de chercher un nom.
  const QUAND = /\b(quand|when|a quelle heure|what time|prochaine?s?|next|horaires?|schedule|timer|countdown|dans combien de temps|how long until)\b/;
  const MONTER = /\b(monter|monte|level(?: up)?|leveling|xp|guide|up|vite|rapidement|fast|quickly)\b/g;
  const COMPARER = /^(.+?) (?:vs|versus|contre) (.+)$|^(?:comparer|compare|difference between|difference entre) (.+?) (?:et|and|avec|with|to|a) (.+)$|^(.+?) (?:ou|or) (.+)$/;

  // « Meilleur spot pour Zombie Slayer » : un slayer, un mot de lieu ou d'apparition, et rien d'autre que des mots de remplissage.
  const BOSS = [['zombie', /\b(zombie slayers?|revenants?( horror)?|revs?)\b/], ['spider', /\b(spider slayers?|tarantulas?( broodfather)?|broodfather|taras?)\b/], ['wolf', /\b(wolf slayers?|svens?( packmaster)?|packmaster)\b/], ['enderman', /\b(enderman slayers?|voidgloom( seraph)?|emans?|seraph)\b/], ['blaze', /\b(blaze slayers?|(inferno )?demonlord)\b/], ['vampire', /\b(vampire slayers?|riftstalker( bloodfiend)?|bloodfiend)\b/]];
  const LIEU = /\b(spot|spots|spawn|spawner|apparaitre|appeler|activer|invoquer|declencher|endroit|lieu|place|where|ou|farm|farmer|summon)\b/, RESTE = /\b(spots?|spawn|spawner|apparaitre|appeler|activer|invoquer|declencher|endroits?|lieux?|places?|where|ou|farm|farmer|farming|summon|meilleure?s?|best|fastest|quickest|vite|rapide|rapidement|quickly|fast|plus|moyen|way|quel|quelle|quels|what|which|comment|how|faire|is|est|sont|are|les?|la|l|un|une|a|the|an|du|de|des|d|of|to|for|pour|mon|ma|mes|my|on|in|i|je|do|can|peut|boss|bosses|quest|quete|quetes|slayers?|mobs?|t?[1-5]|iv|v|iii|ii|tier|niveau|level|trouver|find|xp|get|aller|go|se|trouve|opti|optimal|xp|kill|tuer|selon|stuff|son)\b/g;
  function spot(s) { if (!LIEU.test(s)) return null; const b = BOSS.find(x => x[1].test(s)); return b && !s.replace(b[1], ' ').replace(RESTE, ' ').trim() ? b[0] : null; }
  // « Le moyen le plus opti de farmer la glace » : tous les mots qui restent doivent nommer une ressource (nom du jeu, ou français dans data/ressources.js).
  const FARMER = /\b(farm\w*|recolt\w*|min(er|e|ing)|gather\w*|grind\w*|collecter|ramasser|pecher|couper)\b|\b(meilleure?|best|fastest|monter|maxe?r?|level|vite|fast)\b.*\bcollections?\b|\bcollections?\b.*\b(vite|fast|rapidement|quickly)\b/;
  const AUTOUR = new Set('farm farmer farming recolter recolte miner mine mining gather gathering grind grinder collecter ramasser pecher couper moyen facon methode methods method way ways opti optimal optimale optimise efficace efficient efficiently efficacement rapide rapidement vite fast fastest quickly quick faster meilleure bon bonne ressource resource collection monter max maxer level bcp beaucoup lot lots plus maximum afk minion minions spot'.split(' ').map(racine));
  function ressource(s, w) {
    if (!w.RESSOURCES || !FARMER.test(s)) return null;
    const l = mots(s).filter(t => !AUTOUR.has(t) && (!VIDES.has(t) || !EN && t === 'or')); if (!l.length) return null;
    let r = null; for (const [id, n] of Object.values(w.PALIERS.col).flat()) { const t = new Set(mots(n + ' ' + (EN ? '' : w.RESSOURCES[id]?.fr || ''))); if (l.every(x => t.has(x)) && (!r || t.size < r.t)) r = { id, n, t: t.size }; }
    return r && { g: 'ressource', id: r.id, n: r.n, cle: 'ressource/' + r.id };
  }

  // Liste de tous les sujets connus. w : les données du site (window dans une page).
  function preparer(w) {
    const l = [], net = n => n.replace(/^[^\x20-\x7e]+ +/, '').trim(), noms = { ...w.ACCESSOIRES.noms, ...w.JEU.noms, ...w.FLIPS.noms }, prix = i => !!(w.PRIX.p[i] || w.HDV.p[i]);
    const ajouter = (g, id, n, autres = [], plus = {}) => { for (const t of [n, ...autres]) l.push({ g, id, n, cle: g + '/' + id, t: [...new Set(utiles(t, !EN))], ...plus }); };
    const vus = new Map(), voyages = new Set(w.VOYAGES.map(v => v.id));
    for (const [i, brut] of Object.entries(noms)) {
      if (/_GENERATOR_|^PET_SKIN_|^SKYBLOCK_COIN$/.test(i) || voyages.has(i)) continue;
      const pet = /^(.+);(\d)$/.exec(i), n = net(brut);
      if (pet && / \((Common|Uncommon|Rare|Epic|Legendary|Mythic)\)$/.test(n)) { const c = 'pet ' + pet[1], x = vus.get(c); if (!x || +x.id.at(-1) < +pet[2]) vus.set(c, { g: 'objet', id: i, n: n.replace(/ \(.*$/, '') + ' Pet' }); continue; }
      const x = vus.get(n); if (/ \((livre|book)\)$|;\d+$/.test(n)) continue; if (!x || !prix(x.id) && prix(i)) vus.set(n, { g: 'objet', id: i, n });
    }
    for (const x of vus.values()) ajouter(x.g, x.id, x.n, [], / (Skin|Dye|Rune [IVX]+)$/.test(x.n) ? { malus: 0.12 } : prix(x.id) ? {} : { malus: 0.02 });
    // Éclat trouvé aussi par le nom de son attribut. Un attribut au nom d'une stat (« Speed ») ne se demande qu'avec le mot « attribute ».
    const eclats = new Map((w.FLIPS.eclats || []).map(e => [e.id, e])); // le nom d'un enchantement ou d'une règle garde son sens courant
    const pris = new Set([...w.LEXIQUE.map(y => y.n), ...Object.values(w.DESCRIPTIONS.e).map(y => y[0]), ...(w.REGLES || []).flatMap(y => y.a || [])].map(simple)); for (const a of w.ATTRIBUTS || []) { const e = eclats.get(a.id), x = e && [...vus.values()].find(y => y.id === e.b); if (x) ajouter('objet', x.id, x.n, [a.n + ' attribute', ...(/ /.test(a.n) && !pris.has(simple(a.n)) ? [a.n] : [])], { malus: 0.02 }); }
    for (const [i, [n]] of Object.entries(w.DESCRIPTIONS.e)) ajouter('enchantement', i, n, [n + ' enchantment'], { malus: 0.03 });
    for (const [i, p] of Object.entries(w.COLLECTIONS.sets)) {
      const m = p.map(x => net(noms[x] || x).split(' ')); let k = 0; while (m.length > 1 && m.every(x => x[k] && x[k] === m[0][k])) k++;
      if (k) ajouter('ensemble', i, m[0].slice(0, k).join(' ').replace(/'s$/, '') + ' Armor');
    }
    for (const v of w.VOYAGES) ajouter('voyage', v.id, `Travel Scroll to ${v.n}`, [`${v.n} warp`, `warp ${v.w}`]);
    for (const [i, m] of Object.entries(w.JEU.minions)) ajouter('minion', i, m.nom);
    for (const [n] of Object.entries(w.PNJ)) { const r = / \(Rift\)$/; l.push({ g: 'pnj', id: n, n, cle: 'pnj/' + n, t: [...new Set(utiles(n.replace(r, ''), !EN))], malus: r.test(n) ? 0.03 : 0 }); }
    for (const q of w.QUETES.journal) if (!q.retiree) ajouter('quete', q.id, q.nom, [q.nom + ' quest'], { malus: 0.01 });
    for (const c of w.CHAPITRES) c.ch.forEach((x, k) => x.t.forEach((t, j) => ajouter('tache', `${c.id}-${k + 1}/${j + 1}`, t[0], [], { malus: 0.02, texte: t[1], pnj: t[2], ou: `${c.nom}, ${L('chapitre', 'chapter')} ${k + 1}` })));
    for (const z of w.RIFT) z.t.forEach((t, j) => ajouter('tache', `rift-${z.id}/${j + 1}`, t[0], [], { malus: 0.02, texte: t[1], pnj: t[2], ou: `Rift, ${z.nom}` }));
    for (const s of w.SLAYERS.l) ajouter('slayer', s.id, s.nom, [s.type, s.type + ' boss']);
    for (const [k, e] of Object.entries(w.ETAGES)) { ajouter('etage', k, e.b); for (const x of e.w) if (x.replace(/_/g, ' ') !== e.b) ajouter('etage', k, x.replace(/_/g, ' ')); }
    for (const [k, m] of Object.entries(w.METIERS.niveaux)) ajouter('metier', k, m.n, [m.n + ' xp', m.n + ' skill']);
    for (const [i, n] of Object.values(w.PALIERS.col).flat()) ajouter('collection', i, n + ' Collection');
    const iles = new Map(w.FAIRY.iles.map(i => [i.id, i.nom]));
    for (const [id, n] of iles) ajouter('lieu', id, n, [], { ile: id });
    const X = lieux.preparer(w); for (const p of X.l) if (!w.PNJ[p.n]) ajouter('lieu', p.cle, p.n, [], { ile: p.ile, lieu: p, malus: 0.01 });
    const crea = new Map(); for (const [i, b] of Object.entries(w.COLLECTIONS.butins)) for (const [m, c] of b) { if (!crea.has(m)) crea.set(m, []); crea.get(m).push([i, c]); }
    for (const x of X.betes) { ajouter('creature', x.n, x.n, x.autres, { b: crea.get(x.n) || [], ou: X.betes.filter(y => y.n === x.n), malus: 0.02 }); }
    for (const [m, b] of crea) if (!X.betes.some(x => x.n === m)) ajouter('creature', m, m, [], { b, malus: 0.03 });
    const betes = new Set(l.filter(x => x.g === 'creature').map(x => x.id));
    for (const [n, m] of Object.entries(w.MONSTRES?.m || {})) if (m.g === 'maire') ajouter('maire', n, n, [n + ' mayor', 'maire ' + n], { malus: 0.03 }); else if (!betes.has(n)) ajouter('creature', n, n, [], { b: [], malus: 0.03 });
    w.LEXIQUE.forEach((x, k) => ajouter('terme', k, x.n, x.a, { malus: -0.02 }));
    w.SUJETS.forEach((x, k) => ajouter('sujet', k, x.n, x.a, { malus: 0.02 }));
    (w.REGLES || []).forEach(x => ajouter('regle', x.id, x.n, x.a, { malus: 0.02 }));
    const df = new Map(), sigles = new Map(); for (const s of l) for (const t of s.t) df.set(t, (df.get(t) || 0) + 1);
    for (const s of l) { const t = simple(s.n).split(' '); if (t.length > 2 && s.g === 'objet') { const c = t.map(x => x[0]).join(''); if (!sigles.has(c)) sigles.set(c, new Set()); sigles.get(c).add(s.cle); } }
    const poids = t => Math.log(1 + l.length / (df.get(t) || 1));
    for (const s of l) s.p = s.t.reduce((a, t) => a + poids(t), 0);
    return { l, df, poids, sigles, w, mots: [...df.keys()] };
  }

  // Mots connus correspondant à un mot tapé : lui-même, sinon le début d'un nom ou une faute de frappe.
  // « commandes » n'est pas une faute de frappe pour Commando ou Zombie Commander : ces mots ne valent que tels quels.
  const EXACTS = new Set(['commande', 'command']);
  function proches(t, I) {
    if (I.df.has(t)) return new Map([[t, 1]]);
    const m = new Map(); if (EXACTS.has(t)) return m;
    const max = t.length >= 8 ? 2 : t.length >= 5 ? 1 : 0;
    if (/^\d+$/.test(t)) return m;
    for (const v of I.mots) { if (t.length >= 4 && v.startsWith(t)) m.set(v, 0.85); else if (max && v.length >= 4 && v[0] === t[0] && lettres(t, v, max) <= max) m.set(v, 0.85); else if (t.length > 5 && v.length >= 5 && t.startsWith(v) && t.length - v.length < 3) m.set(v, 0.75); }
    return m;
  }

  function classer(q, I, but) {
    const t = [...new Set(utiles(q, !EN))], p = t.map(x => proches(x, I)), scores = new Map(), nombre = x => /^\d+$/.test(x);
    const sq = t.reduce((a, x, k) => a + (p[k].size ? Math.max(...[...p[k].keys()].map(I.poids)) : nombre(x) ? 0 : I.poids(x) * 0.6), 0) || 1;
    for (const s of I.l) {
      let M = 0; for (const x of s.t) { let c = 0; for (const m of p) c = Math.max(c, m.get(x) || 0); M += c * I.poids(x); }
      if (!M) continue;
      let v = 2 * M / (s.p + sq) - (s.malus || 0);
      if (but === 'ou' && /^(pnj|lieu|creature)$/.test(s.g) || but === 'battre' && /^(slayer|etage|creature)$/.test(s.g) || but === 'prix' && s.g === 'objet' || but === 'obtenir' && /^(objet|ensemble|voyage)$/.test(s.g)) v += 0.03;
      if (!(scores.get(s.cle)?.v >= v)) scores.set(s.cle, { v, s });
    }
    for (const x of t) if (!I.df.has(x)) for (const c of I.sigles.get(x) || []) { const s = I.l.find(y => y.cle === c), v = 0.95 - (t.length - 1) * 0.1; if (!(scores.get(c)?.v >= v)) scores.set(c, { v, s }); }
    // Un terme comme « vie » ne vaut réponse que si la question ne parle de rien d'autre.
    return [...scores.values()].filter(x => x.s.g !== 'terme' || x.v >= 0.8).sort((a, b) => b.v - a.v || a.s.n.length - b.s.n.length);
  }

  // Îles demandées par leur nom, par leur warp ou en français.
  const AUTRES_ILES = { galatea: 'foraging_2', moonglade: 'foraging_2', torrhus: 'foraging_3', spider: 'combat_1', end: 'combat_3', park: 'foraging_1', nether: 'crimson_isle', crimson: 'crimson_isle', barn: 'farming_1', farming: 'farming_1', dwarven: 'mining_3', deep: 'mining_2', golemforge: 'mining_1', jerry: 'winter', bayou: 'fishing_1', lotus: 'lotus_atoll', dungeon: 'dungeon_hub', safari: 'safari', hub: 'hub' };
  function comprendre(q, I) {
    const s = simple(q), but = intention(q), n = (s.match(/\b\d+\b/g) || []).map(Number), a = mots(q);
    if (!s) return null;
    const tout = (g, x, plus) => ({ g, s: x, but, n, autres: [], v: 1, texte: s, ...plus }), E = I.w.EVENEMENTS || [];
    const ev = E.find(e => e.a.test(s)); if (ev && (QUAND.test(s) || ev.a.exec(s)[0].length >= s.replace(/^(le|la|les|l|the) /, '').length)) return tout('evenement', { g: 'evenement', id: ev.id, n: ev.n, cle: 'evenement/' + ev.id });
    const sl = spot(s); if (sl) { const x = I.l.find(y => y.g === 'slayer' && y.id === sl); if (x) return { ...tout('slayer', x), but: 'ou' }; }
    const res = ressource(s, I.w); if (res) return tout('ressource', res);
    const direct = I.w.SUJETS.findIndex(x => x.r?.test(s)); if (direct >= 0) return tout('sujet', I.l.find(x => x.g === 'sujet' && x.id === direct));
    // Un objet ou une créature nommé en entier (« Hotspot Bait ») passe avant une règle, sauf si la règle porte ce nom.
    const regle = (I.w.REGLES || []).find(x => x.r?.test(s)), nomme = regle && I.l.find(x => (/\bpotions?\b/.test(s) ? /^(objet|creature|minion)$/ : /^(objet|creature|minion|enchantement)$/).test(x.g) && x.t.length > 1 && (' ' + s + ' ').includes(' ' + simple(x.n) + ' '));
    if (regle && (!nomme || [regle.n, ...regle.a].some(n => simple(n) === simple(nomme.n)))) return tout('regle', I.l.find(x => x.g === 'regle' && x.id === regle.id));
    const sur = (t, g) => { const x = classer(t, I, null)[0]; return x && x.v >= 0.75 && g.test(x.s.g) ? x.s : null; };
    const duel = COMPARER.exec(s.replace(/^(which is better|what is better|is|quel est le mieux entre|lequel choisir|faut il) /, '').replace(/ (better|which is better|lequel est le mieux|lequel choisir|le mieux)$/, '')); if (duel) { const [x, y] = duel.slice(1).filter(Boolean).map(t => sur(t, /^objet$/)); if (x && y && x.cle !== y.cle) return tout('duel', x, { avec: y }); }
    if (/\breforges?\b/.test(s) && !/\b(stone|pierre|anvil)\b/.test(s)) { const x = sur(s.replace(/\b(re)?forges?\b|\b(best|meilleure?s?|quelles?|quels?|which|what)\b/g, ' '), /^(objet|ensemble)$/); if (x) return tout('reforge', x); }
    if (s.match(MONTER)) { const nu = utiles(s.replace(MONTER, ' ').replace(MAXER, ' '), !EN).join(' '), m = I.l.find(x => x.g === 'metier' && simple(x.n) === nu); if (m) return tout('metier', m); }
    const verbe = s.match(MAXER);
    if (verbe || but === 'obtenir' || VITE.test(s)) {
      const nu = VITE.test(s) ? 'speed' : s.replace(MAXER, ' ').replace(INUTILES, ' '), terme = l => l.find(x => x.s.g === 'terme' && x.v >= 0.9); let l = classer(nu, I, null);
      if (verbe && !terme(l)) { const m = classer(nu.replace(/\b(pets?|familiers?|accessoires?|accessory|accessories|talismans?|reforges?|casque|helmet|plastron|chestplate|bottes?|boots|jambieres?|leggings)\b/g, ' '), I, null); if (terme(m)) l = m; }
      const t = terme(l);
      // Un objet au nom plus proche garde la main : « avoir Speed Artifact » parle de l'objet.
      if (t && (verbe || !l.some(x => x.s.g !== 'terme' && x.v > t.v))) return { g: 'terme', s: t.s, but: 'maxer', n, texte: s, v: t.v, autres: l.filter(x => x !== t && x.v >= 0.45).slice(0, 5).map(x => x.s) };
      if (verbe && /\bmax/.test(s)) { const r = comprendre(s.replace(/\bmax\w*/g, ' '), I); if (r) return r; }
    }
    const l = classer(q, I, but), rep = (g, plus) => ({ g, but, n, autres: l.filter(x => x.v >= 0.45).slice(0, 5).map(x => x.s), v: 1, ...plus });
    const version = s.match(/(?:^|\D)0 (2\d)(?: (\d))?(?!\d)/); if (version) return rep('patch', { version: `0.${version[1]}${version[2] ? '.' + version[2] : ''}` });
    const ile = Object.keys(AUTRES_ILES).find(k => a.includes(racine(k)) || a.includes(k));
    if (/\b(fairy|fairies|ames? fees?)\b/.test(s) && (ile || n.length)) return rep('fairy', { ile: ile ? AUTRES_ILES[ile] : null });
    const e = /\b(?:f|m|floor|etage|master(?: mode)?)(?: |)([1-7])\b/.exec(s), top = l[0];
    if (e && /\b(stuff|gear|armure|armor|set|equipement|mage|archer|berserk|tank|healer)\b/.test(s)) return rep('sujet', { s: I.l.find(x => x.g === 'sujet' && x.t.join(' ') === utiles('stuff mage', !EN).join(' ')), etage: (/\b(m[1-7]|master)/.test(s) ? 'M' : 'F') + e[1] });
    if (e && /\b(coffre|chest|loot)/.test(s)) return rep('sujet', { s: I.l.find(x => x.g === 'sujet' && x.t.includes('coffre')), etage: 'F' + e[1] });
    if (e && !(top?.v > 0.8 && top.s.g === 'objet')) return rep('etage', { s: I.l.find(x => x.g === 'etage' && x.id === e[1]), master: /\b(m[1-7]|master)/.test(s) });
    // « épée », « un familier dragon » : plusieurs sujets se valent, la page demande lequel.
    const flou = top && top.v < 0.75 && l[1]?.v > top.v - 0.02;
    if (!top || top.v < 0.55 || flou) return { g: null, flou: !!flou && top.v >= 0.55, but, n, v: top?.v || 0, autres: l.filter(x => x.v >= 0.25).slice(0, 5).map(x => x.s) };
    return { g: top.s.g, s: top.s, but, n, v: top.v, autres: l.slice(1).filter(x => x.v >= Math.max(0.45, top.v - 0.35)).slice(0, 5).map(x => x.s) };
  }

  // XP à gagner dans un Skill, du niveau a au niveau b. x : XP totale de chaque niveau.
  const xp = (x, a, b) => a >= 0 && b > a && b <= x.length ? x[b - 1] - (a ? x[a - 1] : 0) : null;
  return { simple, intention, preparer, comprendre, xp, estQuestion: q => /\?\s*$/.test(q) || /^(comment|combien|ou |quel|quelle|quels|quelles|pourquoi|quand|qu |que |c est quoi|a quoi|how|what|where|which|why|when|who|can |do |does |is |il faut)/.test(simple(q) + ' ') };
})();
if (typeof module !== 'undefined') module.exports = Questions;
