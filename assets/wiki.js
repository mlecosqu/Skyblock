// Wiki du site (wiki.html) : une fiche par objet, créature, personnage, lieu, etc. Les fiches sont celles de assets/questions.js (Fiches.R).
// Adresses : #<catégorie> pour une liste, #<type>/<identifiant> pour une fiche. Ne pas les changer : d'autres pages y mènent.
(async () => {
  const boite = $('wiki'), P = L(' :', ':'), PAS = 60, titrePage = document.title;
  boite.innerHTML = `<p>${L('Ouverture du wiki…', 'Opening the wiki…')}</p>`;
  try { await Promise.all(FICHES.map(injecter)); } catch { boite.innerHTML = `<p class="alerte" role="alert">${L("Les données n'ont pas pu être chargées. Vérifie ta connexion, puis recharge la page.", 'The data could not be loaded. Check your connection, then reload the page.')}</p>`; return; }
  const { I, R, TYPES, adresse, objets, titre, FAMILIERS } = window.Fiches, simple = Questions.simple, F = window.FLIPS;
  // Un sujet a plusieurs entrées dans la recherche (autres noms) : une seule fiche.
  const tous = new Map(); for (const s of I.l) if (!tous.has(s.cle)) tous.set(s.cle, s);
  for (const e of window.EVENEMENTS) tous.set('evenement/' + e.id, { g: 'evenement', id: e.id, n: e.n, cle: 'evenement/' + e.id });
  // Objets utilisés dans une recette : fabriqués à partir de celui-ci.
  let dans = null; const sert = id => { if (!dans) { dans = new Map(); for (const [i, l] of [...Object.entries(window.JEU.recettes), ...Object.entries(F.recettes)]) for (const r of l) for (const x in r.i) { if (!dans.has(x)) dans.set(x, new Set()); dans.get(x).add(i); } } return [...dans.get(id) || []]; };
  const SORTES = L({ epee: 'Épées', arc: 'Arcs', baton: 'Bâtons', casque: 'Casques', plastron: 'Plastrons', jambieres: 'Jambières', bottes: 'Bottes', bijou: 'Accessoires et équipement', canne: 'Cannes à pêche', outil: 'Outils', gemme: 'Gemmes et éclats', parchemin: 'Parchemins', sac: 'Sacs' }, { epee: 'Swords', arc: 'Bows', baton: 'Wands', casque: 'Helmets', plastron: 'Chestplates', jambieres: 'Leggings', bottes: 'Boots', bijou: 'Accessories and equipment', canne: 'Fishing rods', outil: 'Tools', gemme: 'Gemstones and shards', parchemin: 'Scrolls', sac: 'Sacks' });
  const GENRES = L({ monstre: 'Monstres', boss: 'Boss', miniboss: 'Mini-boss', mer: 'Créatures marines', evenement: "Créatures d'évènement" }, { monstre: 'Monsters', boss: 'Bosses', miniboss: 'Minibosses', mer: 'Sea creatures', evenement: 'Event mobs' }), AUTRE = L('Autres', 'Others');
  const looks = /(_SKIN|_DYE|_RUNE|^DYE_|^SKIN_|^PET_SKIN)/, sorte = i => FAMILIERS(i) ? L('Familiers', 'Pets') : looks.test(i) || /_RUNE;/.test(i) ? L('Apparences, teintures et runes', 'Skins, dyes and runes') : SORTES[cats[i]] || (sert(i).length ? L('Ingrédients', 'Ingredients') : AUTRE);
  // [catégorie, nom, types de sujets, objet dessiné, façon de ranger]
  const CAT = [
    ['regles', L('Règles du jeu', 'How the game works'), ['regle'], 'WRITABLE_BOOK', s => window.REGLES.find(x => x.id === s.id).t],
    ['objets', L('Objets', 'Items'), ['objet'], 'DIAMOND_SWORD', s => sorte(s.id)], ['armures', L('Armures', 'Armor sets'), ['ensemble'], 'DIAMOND_CHESTPLATE'], ['enchantements', L('Enchantements', 'Enchantments'), ['enchantement'], 'ENCHANTED_BOOK'],
    ['creatures', L('Créatures et boss', 'Mobs and bosses'), ['creature', 'slayer'], 'ROTTEN_FLESH', s => s.g === 'slayer' ? GENRES.boss : GENRES[window.MONSTRES.m[s.n]?.g] || AUTRE], ['personnages', L('Personnages', 'NPCs'), ['pnj'], 'EMERALD', s => window.PNJ[s.id][3]], ['lieux', L('Lieux', 'Places'), ['lieu'], 'COMPASS', s => iles.get(s.ile) || AUTRE],
    ['quetes', L('Quêtes', 'Quests'), ['quete', 'tache'], 'BOOK', s => s.g === 'quete' ? L('Journal', 'Quest Log') : s.ou.replace(/, (chapitre|chapter) \d+$/, '')], ['donjons', L('Donjons', 'Dungeons'), ['etage'], 'SKELETON_SKULL'], ['evenements', L('Évènements', 'Events'), ['evenement'], 'FIREWORK'], ['maires', L('Maires', 'Mayors'), ['maire'], 'GOLD_HELMET'],
    ['minions', 'Minions', ['minion'], 'COBBLESTONE_GENERATOR_1'], ['skills', L('Skills', 'Skills'), ['metier'], 'EXP_BOTTLE'], ['collections', 'Collections', ['collection'], 'WHEAT'], ['stats', 'Stats', ['terme'], 'APPLE'], ['voyages', L('Voyages rapides', 'Fast travel'), ['voyage'], 'ENDER_PEARL'], ['aides', L('Fonctions du jeu', 'Game features'), ['sujet'], 'REDSTONE'],
  ].map(([id, n, g, ic, tri]) => ({ id, n, ic, tri, l: [...tous.values()].filter(s => g.includes(s.g)).sort((a, b) => a.n.localeCompare(b.n, 'en')) }));
  const iles = new Map(window.FAIRY.iles.map(i => [i.id, i.nom])), deType = new Map(CAT.flatMap(c => c.l.map(s => [s.g, c])));
  const url = s => adresse(s.g, s.id, s.n), icone = s => s.g === 'objet' ? dessin(s.id) : s.g === 'enchantement' ? dessin('ENCHANTED_BOOK') : s.g === 'minion' ? dessin(s.id + '_GENERATOR_1') : s.g === 'ensemble' ? dessin(window.COLLECTIONS.sets[s.id].find(x => /CHESTPLATE|TUNIC/.test(x)) || window.COLLECTIONS.sets[s.id][0]) : s.g === 'collection' || s.g === 'voyage' ? dessin(s.id) : '';
  const ligne = (s, sous) => `<li><a href="${esc(url(s))}">${icone(s)}<span${s.g === 'objet' ? ` class="r-${rang(s.id)}"` : ''}>${esc(s.n)}</span></a>${sous ? `<small>${esc(sous)}</small>` : ''}</li>`;
  const lire = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
  // Fiche demandée par l'adresse. Un objet peut manquer à la recherche (même nom qu'un autre) et avoir quand même sa fiche.
  function trouver(t) {
    const k = t.indexOf('/'), g = t.slice(0, k), id = t.slice(k + 1);
    if (/^(terme|sujet)$/.test(g)) return [...tous.values()].find(s => s.g === g && s.n === id);
    return tous.get(t) || (g === 'objet' && (F.noms[id] || window.JEU.noms[id] || window.DESCRIPTIONS.d[id] || window.ACCESSOIRES.noms[id]) ? { g, id, n: joli(id).replace(FAMILIERS(id) ? / \(.*$/ : /$^/, '') + (FAMILIERS(id) ? ' Pet' : ''), cle: t } : g === 'creature' ? tous.get('creature/' + id.replace(/ \(.*$/, '')) : null);
  }
  let vue = null, nombre = PAS, groupe = '';
  function plus(s) {
    if (s.g !== 'objet') return '';
    const l = sert(s.id), sets = Object.entries(window.COLLECTIONS.sets).filter(([, p]) => p.includes(s.id)).map(([i]) => tous.get('ensemble/' + i)).filter(Boolean), tri = l.sort((a, b) => joli(a).localeCompare(joli(b), 'en')).map(i => [i]);
    return (sets.length ? titre(L('Son armure', 'Its armor set')) + `<p>${sets.map(x => `<a href="${esc(url(x))}">${esc(x.n)}</a>`).join(', ')}</p>` : '')
      + (l.length ? titre(L(`Sert à fabriquer (${l.length})`, `Used to craft (${l.length})`)) + objets(tri.slice(0, 12)) + (l.length > 12 ? `<details class="mod"><summary>${L(`Voir les ${l.length - 12} autres`, `See the other ${l.length - 12}`)}</summary>${objets(tri.slice(12))}</details>` : '') : '');
  }
  function fiche(s) {
    const c = deType.get(s.g), x = R[s.g](s, null, [], {}), k = c.l.indexOf(s), voisins = k < 0 ? [] : [c.l[k - 1], c.l[k + 1]];
    document.title = `${x.nom}${P} wiki SkyBlock`;
    boite.innerHTML = `<p class="fil"><a href="#">Wiki</a> › <a href="#${c.id}">${esc(c.n)}</a></p><article class="q-reponse"><h2>${x.icone || ''}<span${x.rang ? ` class="r-${x.rang}"` : ''}>${esc(x.nom)}</span></h2><p class="q-dit"${x.jeu ? ' lang="en"' : ''}>${esc(x.dit)}</p>${x.h}${plus(s)}</article>
      <nav class="w-voisins" aria-label="${L('Fiches voisines', 'Nearby pages')}">${voisins.map((v, i) => v ? `<a href="${esc(url(v))}">${i ? '' : '← '}${esc(v.n)}${i ? ' →' : ''}</a>` : '<span></span>').join('')}</nav>`;
  }
  function liste(c) {
    const g = c.tri ? [...new Set(c.l.map(c.tri))].sort((a, b) => (a === AUTRE) - (b === AUTRE) || a.localeCompare(b, LOCALE)) : [], l = groupe ? c.l.filter(s => c.tri(s) === groupe) : c.l;
    document.title = `${c.n}${P} wiki SkyBlock`;
    boite.innerHTML = `<p class="fil"><a href="#">Wiki</a></p><h2>${esc(c.n)}</h2>${g.length > 1 && c.l.length > 40 ? `<div class="champs"><label>${L('Montrer', 'Show')}<select id="w-g"><option value="">${L('Tout', 'Everything')}, ${nf.format(c.l.length)}</option>${g.map(x => `<option value="${esc(x)}"${x === groupe ? ' selected' : ''}>${esc(x)}, ${nf.format(c.l.filter(s => c.tri(s) === x).length)}</option>`).join('')}</select></label></div>` : ''}
      ${c.id === 'regles' ? [...new Set(window.REGLES.map(x => x.t))].map(t => titre(esc(t)) + `<ul class="q-objets w-liste">${window.REGLES.filter(x => x.t === t).map(x => ligne(tous.get('regle/' + x.id), '')).join('')}</ul>`).join('') : `<ul class="q-objets w-liste">${l.slice(0, nombre).map(s => ligne(s, c.tri && !groupe && c.tri(s) !== AUTRE ? c.tri(s) : '')).join('')}</ul>`}${l.length > nombre ? `<p><button type="button" id="w-plus">${L(`Voir ${nf.format(Math.min(PAS * 4, l.length - nombre))} de plus`, `See ${nf.format(Math.min(PAS * 4, l.length - nombre))} more`)}</button> <small>${nf.format(nombre)} / ${nf.format(l.length)}</small></p>` : ''}`;
  }
  function accueil() {
    document.title = titrePage;
    boite.innerHTML = `<p>${L(`${nf.format(tous.size)} fiches.`, `${nf.format(tous.size)} pages.`)}</p><ul class="w-cat">${CAT.map(c => `<li><a href="#${c.id}">${dessin(c.ic)}<span><b>${esc(c.n)}</b><small>${nf.format(c.l.length)} ${L(c.l.length > 1 ? 'fiches' : 'fiche', c.l.length > 1 ? 'pages' : 'page')}</small></span></a></li>`).join('')}</ul>`;
  }
  // Recherche : nom qui commence par le texte, puis début d'un mot, puis ailleurs ; sinon les noms proches (faute de frappe).
  function chercher(q) {
    const b = simple(q), proche = n => n === b ? 0 : n.startsWith(b) ? 1 : (' ' + n).includes(' ' + b) ? 2 : n.includes(b) ? 3 : 9;
    let l = [...tous.values()].map(s => [proche(simple(s.n)), s]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || (a[1].malus || 0) - (b[1].malus || 0) || a[1].n.length - b[1].n.length).map(x => x[1]);
    if (!l.length) { const r = Questions.comprendre(q, I); l = r ? [r.s, ...r.autres].filter(s => s && tous.has(s.cle)) : []; }
    boite.innerHTML = l.length ? `<p class="fil"><a href="#">Wiki</a></p><ul class="q-objets w-liste">${l.slice(0, 48).map(s => ligne(s, TYPES[s.g])).join('')}</ul>${l.length > 48 ? `<p><small>${L(`${nf.format(l.length)} fiches trouvées : précise ta recherche.`, `${nf.format(l.length)} pages found: narrow your search.`)}</small></p>` : ''}` : `<p>${L('Aucune fiche à ce nom.', 'No page with this name.')} <a href="avis.html#${encodeURIComponent('wiki.html ' + q)}">${L('Dis-nous ce qui manque', 'Tell us what is missing')}</a>.</p>`;
  }
  function rendu() {
    if ($('w-q').value.trim().length > 1) return chercher($('w-q').value.trim());
    const t = lire(), c = CAT.find(x => x.id === t);
    if (!t) accueil(); else if (c) liste(c); else { const s = trouver(t); if (s) fiche(s); else chercher(t.slice(t.indexOf('/') + 1)); }
    $('w-intro').hidden = !!t;
  }
  const venir = () => { const t = lire(); if (t !== vue) { nombre = PAS; groupe = ''; } vue = t; $('w-q').value = ''; rendu(); };
  const aller = () => { venir(); scrollTo(0, 0); boite.focus({ preventScroll: true }); };
  boite.addEventListener('click', e => { if (e.target.id === 'w-plus') { const n = nombre; nombre += PAS * 4; rendu(); boite.querySelectorAll('.w-liste a')[n]?.focus(); } });
  boite.addEventListener('change', e => { if (e.target.id === 'w-g') { groupe = e.target.value; nombre = PAS; rendu(); $('w-g').focus(); } });
  $('w-form').onsubmit = e => { e.preventDefault(); const a = boite.querySelector('.w-liste a'); if ($('w-q').value.trim() && a) location.href = a.href; };
  let delai; $('w-q').oninput = () => { clearTimeout(delai); delai = setTimeout(rendu, 120); };
  addEventListener('hashchange', aller); venir(); if (vue) scrollTo(0, 0);
  // Les prix en direct ne changent que les fiches qui en montrent.
  Prix.suivre(() => { Moyens.vider(); if (/^(objet|ensemble|voyage|enchantement|creature)\//.test(vue) && !$('w-q').value.trim() && !boite.querySelector('details[open]')) rendu(); });
})();
