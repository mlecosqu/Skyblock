// Partie illustrée des fiches du wiki : encadré à droite, bulle d'objet comme en jeu, mini-carte, vignettes. Chargé par wiki.js après les données.
const Visuel = (() => {
  const { R, STAT, SECONDAIRE, conditions, LX, monstre, situer, FAMILIERS } = window.Fiches, P = L(' :', ':'), F = window.FLIPS, M = window.MONSTRES, non = x => x === null || x === undefined || x === '' || x === false;
  const GENRE = L({ epee: 'Épée', arc: 'Arc', baton: 'Bâton', casque: 'Casque', plastron: 'Plastron', jambieres: 'Jambières', bottes: 'Bottes', bijou: 'Accessoire ou équipement', canne: 'Canne à pêche', outil: 'Outil', gemme: 'Gemme ou éclat', parchemin: 'Parchemin', sac: 'Sac' }, { epee: 'Sword', arc: 'Bow', baton: 'Wand', casque: 'Helmet', plastron: 'Chestplate', jambieres: 'Leggings', bottes: 'Boots', bijou: 'Accessory or equipment', canne: 'Fishing rod', outil: 'Tool', gemme: 'Gemstone or shard', parchemin: 'Scroll', sac: 'Sack' });
  const EN_JEU = { epee: 'SWORD', arc: 'BOW', casque: 'HELMET', plastron: 'CHESTPLATE', jambieres: 'LEGGINGS', bottes: 'BOOTS', canne: 'FISHING ROD' };
  const BETE = L({ monstre: 'Monstre', boss: 'Boss', miniboss: 'Mini-boss', mer: 'Créature marine', evenement: "Créature d'évènement" }, { monstre: 'Monster', boss: 'Boss', miniboss: 'Miniboss', mer: 'Sea creature', evenement: 'Event mob' });
  // Raretés hors de la liste habituelle (Special, Supreme…) : le nom du jeu, tel quel.
  const nomRang = r => NOMS_RANGS[r] || r.split('_').map(x => x[0] + x.slice(1).toLowerCase()).join(' ');
  const ile = id => window.FAIRY.iles.find(i => i.id === id), voir = (u, t) => `<a href="${esc(u)}">${esc(t)}</a>`;
  const familier = i => FAMILIERS(i) ? Figures.decrire(i.replace(/;\d$/, '')) : null;
  // Couleurs des pièces d'une armure, prises dans nos dessins d'objets.
  const tenue = l => Object.fromEntries(l.map(i => [cats[i], Icones.spec(i, window.APPARENCES, rang(i), cats[i]).split(',')[1]]).filter(([k, c]) => /^(casque|plastron|jambieres|bottes)$/.test(k) && /^[0-9a-f]{6}$/.test(c)));
  const MANNEQUIN = 'humain,e0b088,3a4a6a,5a3a24';

  // Bulle affichée en jeu au survol d'un objet : nom, stats, effets, conditions, rareté.
  function bulle(i, nom) {
    const d = window.DESCRIPTIONS.d[i], r = rang(i); if (!d) return '';
    const st = d[0].map(x => STAT.exec(x)).filter(Boolean), ef = [...d[0].filter(x => !STAT.test(x) && !SECONDAIRE.test(x)), ...d[0].filter(x => SECONDAIRE.test(x))], c = conditions(i);
    return `<div class="bulle" lang="en"><b class="b-${r}">${esc(nom || joli(i))}</b>${st.length ? `<p>${st.map(([, n, v]) => `${esc(n)}: <i class="${/^(Damage|Strength|Crit|Ferocity|Bonus Attack)/.test(n) ? 'rouge' : 'vert'}">${esc(v)}</i>`).join('<br>')}</p>` : ''}${ef.map(x => `<p>${esc(x).replace(/^((?:Full Set Bonus|Ability|Item Ability|Tiered Bonus|Piece Bonus)[^.:]*:?[^.:]{0,40}?)(?=[A-Z][a-z]+ |$)/, '<i class="or">$1</i>').replace(/([+-]?\d[\d.,]*%?)/g, '<i class="vert">$1</i>')}</p>`).join('')}${c.length ? `<p class="rouge">${c.map(x => `Requires ${esc(x)}`).join('<br>')}</p>` : ''}<b class="b-${r}">${nomRang(r).toUpperCase()}${FAMILIERS(i) ? ' PET' : EN_JEU[cats[i]] ? ' ' + EN_JEU[cats[i]] : ''}</b></div>`;
  }

  // Point de la carte d'une fiche : [île, position ou null, nom].
  function lieuDe(s) {
    const pnj = n => { const p = window.PNJ[n] || window.PNJ[n + ' (Rift)']; return p && LX.idDe.has(p[3]) ? [LX.idDe.get(p[3]), p.slice(0, 3), n.replace(/ \(Rift\)$/, '')] : null; };
    if (s.g === 'pnj') return pnj(s.id);
    if (s.g === 'lieu') return s.lieu ? [s.lieu.ile, s.lieu.p, s.lieu.n] : ile(s.ile) ? [s.ile, null, s.n] : null;
    if (s.g === 'creature') { const x = s.ou?.[0], z = x?.z[0]; return z ? [z.ile, z.p, z.n] : x?.ile ? [x.ile, null, x.nomIle] : null; }
    if (s.g === 'quete') { const q = window.QUETES.journal.find(x => x.id === s.id); return (q.pnj || []).map(pnj).find(Boolean) || null; }
    if (s.g === 'tache') { const l = window.REPERES[s.n]?.l || []; for (const x of [...l, s.pnj]) { if (!x) continue; if (typeof x === 'string') { const p = pnj(x); if (p) return p; } else if (LX.idDe.has(x[4])) return [LX.idDe.get(x[4]), x.slice(1, 4), x[0]]; } }
    if (s.g === 'slayer' && s.id !== 'vampire') return pnj('Maddox the Slayer');
    return null;
  }
  const mini = p => p && window.ILES[p[0]] ? `<a class="w-carte" href="${esc(p[1] ? Lieux.adresse(p[0], p[1], p[2]) : `fairy-souls.html#${p[0]}`)}"><canvas width="150" height="100" data-carte="${esc(JSON.stringify([p[0], p[1]]))}"></canvas>${p[1] ? '<span class="epingle" aria-hidden="true"></span>' : ''}<small>${esc(p[2])}${L(', ouvrir la carte', ', open the map')}</small></a>` : '';
  // Peint les mini-cartes d'une fiche ; le dessin des îles n'est chargé qu'ici.
  async function cartes(boite) {
    const l = [...boite.querySelectorAll('[data-carte]')]; if (!l.length) return;
    try { await injecter('assets/terrain.js'); } catch { return l.forEach(c => c.parentNode.remove()); }
    for (const cv of l) {
      const [id, p] = JSON.parse(cv.dataset.carte), i = ile(id), [x0, x1, z0, z1] = Terrain.cadre(i), W = cv.width, H = cv.height, tout = Math.min((W - 8) / (x1 - x0), (H - 12) / (z1 - z0)), e = p ? Math.max(tout, Math.min(.8, tout * 2.4)) : tout;
      // Centrée sur le point, sans sortir de l'île ; l'épingle suit.
      const place = (v, a, b, T) => { const c = T / 2 / e; return b - a <= 2 * c ? (a + b) / 2 : Math.min(b - c, Math.max(a + c, v)); }, cx = p ? place(p[0], x0, x1, W) : (x0 + x1) / 2, cz = p ? place(p[2], z0, z1, H) : (z0 + z1) / 2, ox = W / 2 - cx * e, oy = H / 2 - cz * e;
      Terrain.peindre(cv, i, W, H, ox, oy, e);
      const g = cv.parentNode.querySelector('.epingle'); if (g) { g.style.left = Math.min(97, Math.max(3, (p[0] * e + ox) / W * 100)) + '%'; g.style.top = Math.min(100, Math.max(8, (p[2] * e + oy) / H * 100)) + '%'; }
    }
  }

  // Dessin principal d'une fiche. figure : créature ou personnage entier, sinon l'icône en grand.
  function image(s, x) {
    if (s.g === 'creature') return Figures.image(Figures.decrire(s.n, monstre(s.n)?.t), s.n);
    if (s.g === 'pnj' || s.g === 'maire') return Figures.image(Figures.personne(s.n), s.n);
    if (s.g === 'slayer') return Figures.image(Figures.decrire(window.SLAYERS.l.find(y => y.id === s.id).nom), s.n);
    if (s.g === 'etage') { const b = window.ETAGES[s.id].b; return Figures.image(Figures.decrire(b, monstre(b)?.t), b); }
    if (s.g === 'ensemble') return Figures.image(MANNEQUIN, s.n, tenue(window.COLLECTIONS.sets[s.id]));
    if (s.g === 'minion') { const v = Icones.spec(s.id + '_GENERATOR_1', window.APPARENCES).replace(/^tete:/, ''); return Figures.image(v, s.n); }
    if (s.g === 'quete' || s.g === 'tache') { const p = lieuDe(s); return p && window.PNJ[p[2]] ? Figures.image(Figures.personne(p[2]), p[2]) : ''; }
    if (s.g === 'objet') return familier(s.id) ? Figures.image(familier(s.id), s.id) : x.icone;
    return x.icone || (s.g === 'collection' ? dessin(s.id) : '');
  }
  const bornes = (v, k) => { const l = v.map(y => y[k]).filter(Boolean); if (!l.length) return ''; const a = Math.min(...l), b = Math.max(...l); return a === b ? nf.format(a) : `${nf.format(a)} ${L('à', 'to')} ${nf.format(b)}`; };
  // Lignes de l'encadré : [libellé, valeur en HTML] ; une chaîne seule est un intertitre. Une valeur inconnue n'a pas de ligne.
  function lignes(s) {
    const p = lieuDe(s), ou = p ? [[L('Île', 'Island'), voir(`wiki.html#lieu/${encodeURIComponent(LIEU_DE.get(p[0]) || '')}`, LX.nomDe.get(p[0]))], p[1] && [L('Position', 'Position'), p[1][1] === null ? `X ${Math.round(p[1][0])}, Z ${Math.round(p[1][2])}` : situer(p[1])]].filter(Boolean) : [];
    if (s.g === 'objet') {
      const i = s.id, r = rang(i), st = (window.DESCRIPTIONS.d[i]?.[0] || []).map(x => STAT.exec(x)).filter(Boolean), b = Prix.p[i], h = window.HDV.p[i], m = Moyens.meilleur(i), c = conditions(i);
      return [[L('Rareté', 'Rarity'), `<span class="r-${r}">${nomRang(r)}</span>`], [L('Type', 'Type'), FAMILIERS(i) ? L('Familier', 'Pet') : GENRE[cats[i]]], c.length && [L('Demande', 'Requires'), c.map(esc).join('<br>')], st.length && 'Stats', ...st.map(([, n, v]) => [esc(n), `<b>${esc(v)}</b>`, 1]),
        L('Prix du moment', 'Current price'), b?.[0] > 0 && [L('Bazar, achat', 'Bazaar, buy'), coins(b[0])], b?.[1] > 0 && [L('Bazar, vente', 'Bazaar, sell'), coins(b[1])], !b && h && [L('Hôtel des ventes', 'Auction House'), coins(h[0])], m && ![b?.[0], h?.[0]].includes(m.c) && [L('Au moins cher', 'Cheapest way'), `${coins(m.c)}<br><small>${esc(m.n)}</small>`], !b && !h && !m && [L('Prix', 'Price'), L('Inconnu', 'Unknown')]];
    }
    if (s.g === 'creature') { const m = monstre(s.n) || {}, v = (m.v || []).filter(y => y.length); return [[L('Genre', 'Kind'), BETE[m.g]], m.t && !/^None/.test(m.t) && [L('Type', 'Type'), `<span lang="en">${esc(m.t)}</span>`], [L('Niveau', 'Level'), bornes(v, 0)], ['Combat XP', bornes(v, 1)], ['Fishing XP', bornes(v, 2)], ['Coins', bornes(v, 3)], ...ou]; }
    if (s.g === 'pnj') { const p0 = window.PNJ[s.id], n = s.id.replace(/ \(Rift\)$/, ''), v = F.boutiques.filter(b => b[3] === n || b[3] === s.id).length, q = window.QUETES.journal.filter(x => !x.retiree && x.pnj?.includes(s.id)).length; return [...(ou.length ? ou : [[L('Lieu', 'Place'), esc(p0[3])], [L('Position', 'Position'), situer(p0)]]), v && [L('Objets vendus', 'Items sold'), nf.format(v)], q && [L('Quêtes', 'Quests'), q], window.ECHANGES.contacts.some(x => (x.pnj || x.nom) === s.id) && ['Abiphone', L('Oui', 'Yes')]]; }
    if (s.g === 'lieu') { if (s.lieu) return ou; const o = window.POINTS[s.ile] || {}; return [[L('Genre', 'Kind'), L('Île', 'Island')], [L('Fairy souls', 'Fairy Souls'), ile(s.ile)?.souls.length || ''], ['Warps', (o.warps || []).map(w => `<code>${esc(w[3])}</code>`).join('<br>')]]; }
    if (s.g === 'slayer') { const x = window.SLAYERS.l.find(y => y.id === s.id); return [[L('Slayer', 'Slayer'), esc(x.type)], [L('Niveaux', 'Levels'), x.n.length], [L('Quête chez', 'Quest from'), s.id === 'vampire' ? L('Dans le Rift', 'In the Rift') : voir('wiki.html#pnj/Maddox%20the%20Slayer', 'Maddox the Slayer')]]; }
    if (s.g === 'etage') { const e = window.ETAGES[s.id]; return [['Boss', esc(e.b)], [L('Vie', 'Health'), e.v && esc(e.v)], [L('Vie, Master Mode', 'Health, Master Mode'), e.vm && esc(e.vm)]]; }
    if (s.g === 'maire') return [[L('Avantages', 'Perks'), M.m[s.id].p.length], [L('Élections', 'Elections'), voir('flips.html#maire', L('Voir', 'See'))]];
    if (s.g === 'minion') { const t = Object.entries(window.JEU.minions[s.id].t), a = t[0], z = t.at(-1); return [[L('Niveaux connus', 'Known tiers'), `${a[0]} ${L('à', 'to')} ${z[0]}`], [L('Une action', 'One action'), `${nf1.format(a[1][0])} s ${L('à', 'to')} ${nf1.format(z[1][0])} s`], [L('Stockage au plus', 'Max storage'), z[1][1] && nf.format(z[1][1])]]; }
    if (s.g === 'ensemble') { const l = window.COLLECTIONS.sets[s.id], k = l.map(i => Moyens.meilleur(i)?.c), st = {}; for (const i of l) for (const x of window.DESCRIPTIONS.d[i]?.[0] || []) { const m = STAT.exec(x); if (m) st[m[1]] = [(st[m[1]]?.[0] || 0) + parseFloat(m[2].replace(/,/g, '')), /%$/.test(m[2])]; } return [[L('Rareté', 'Rarity'), `<span class="r-${rang(l[0])}">${nomRang(rang(l[0]))}</span>`], [L('Pièces', 'Pieces'), l.length], [L('Prix en tout', 'Total price'), k.every(Number.isFinite) ? coins(k.reduce((a, b) => a + b, 0)) : L('Inconnu', 'Unknown')], Object.keys(st).length && L('Stats, pièces ensemble', 'Stats, all pieces'), ...Object.entries(st).map(([n, [v, c]]) => [esc(n), `<b>${v > 0 ? '+' : ''}${nf1.format(v)}${c ? L(' %', '%') : ''}</b>`])]; }
    if (s.g === 'enchantement') { const e = window.DESCRIPTIONS.e[s.id]; return [[L('Niveau maximum', 'Max level'), e[1]], [L('Se met sur', 'Goes on'), e[5].length && `<span lang="en">${e[5].map(esc).join(', ')}</span>`], [L('Demande', 'Requires'), e[3].length && `<span lang="en">${e[3].map(esc).join(', ')}</span>`]]; }
    if (s.g === 'metier') return [[L('Niveau maximum', 'Max level'), window.METIERS.niveaux[s.id].x.length], [L('XP en tout', 'Total XP'), nf.format(Questions.xp(window.METIERS.niveaux[s.id].x, 0, window.METIERS.niveaux[s.id].x.length))]];
    if (s.g === 'collection') { const c = Object.entries(window.PALIERS.col).flatMap(([, l]) => l).find(y => y[0] === s.id); return [[L('Paliers', 'Tiers'), c[2].length], [L('Pour tout finir', 'To finish'), nf.format(c[2].at(-1)[0])]]; }
    if (s.g === 'voyage') { const v = window.VOYAGES.find(y => y.id === s.id); return [['Warp', `<code>/warp ${esc(v.w)}</code>`], [L('Île', 'Island'), esc(v.ile)], v.mvp && [L('Rang', 'Rank'), 'MVP+']]; }
    if (s.g === 'quete' || s.g === 'tache') return [p && window.PNJ[p[2]] && [L('Personnage', 'NPC'), voir('wiki.html#pnj/' + encodeURIComponent(window.PNJ[p[2]] ? p[2] : ''), p[2])], ...ou];
    return [];
  }
  const LIEU_DE = new Map();
  function encadre(s, x) {
    const im = image(s, x), l = lignes(s).filter(y => y && (typeof y === 'string' || !non(y[1]) && y[1] !== 0)), carte = mini(lieuDe(s)), dessine = /class="figure"/.test(im);
    if (!l.length && !carte && !dessine) return '';
    return `<aside class="w-info" aria-label="${L('En bref', 'At a glance')}"><p class="w-nom${x.rang ? ` r-${x.rang}` : ''}">${esc(x.nom)}</p>${im ? `<div class="w-image${dessine ? '' : ' w-grand'}">${im}${dessine ? `<small>${L('Dessin du site', 'Drawn by this site')}</small>` : ''}</div>` : ''}${carte}${l.length ? `<dl>${l.map((y, k) => typeof y === 'string' ? `</dl><p class="w-inter${y === 'Stats' ? ' w-double' : ''}">${y}</p><dl>` : `<div${y[2] ? ' class="w-double"' : ''}><dt>${y[0]}</dt><dd>${y[1]}</dd></div>`).join('')}</dl>` : ''}</aside>`.replace(/<dl><\/dl>/g, '');
  }
  // Petite tête ou icône d'une vignette.
  function vignette(s) {
    if (s.g === 'creature') { const v = Figures.decrire(s.n, monstre(s.n)?.t); return v ? Icones.tete(v) : ''; }
    if (s.g === 'slayer') return Icones.tete(Figures.decrire(window.SLAYERS.l.find(y => y.id === s.id).nom));
    if (s.g === 'pnj' || s.g === 'maire') return Icones.tete(Figures.personne(s.n));
    return '';
  }
  return { encadre, bulle, cartes, vignette, image, nomRang, lieuDe, LIEU_DE };
})();
