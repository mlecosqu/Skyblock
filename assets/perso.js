// Personnages, mini-cartes et bulles d'objets, partagés par toutes les pages illustrées. À charger après icones.js ; figures.js pour les personnages, lieux-calc.js pour les cartes, objets.js pour les tenues et les bulles.
const Perso = (() => {
  const ILES_PEINTES = new Set(typeof Lieux === 'undefined' ? [] : Object.values(Lieux.CARTES)), estFamilier = i => /;\d$/.test(i) && !/_RUNE;|^POTION_|^ATTRIBUTE_SHARD_/.test(i);
  const STAT = /^([A-Z][\w' ]{2,28}): ([+-][\d.,]+%?)$/, SECONDAIRE = /^(Works while|Soulflow costs|Right-click|Breaking Power)/;
  const EN_JEU = { epee: 'SWORD', arc: 'BOW', casque: 'HELMET', plastron: 'CHESTPLATE', jambieres: 'LEGGINGS', bottes: 'BOOTS', canne: 'FISHING ROD' };
  // Raretés hors de la liste habituelle (Special, Supreme…) : le nom du jeu, tel quel.
  const nomRang = r => NOMS_RANGS[r] || r.split('_').map(x => x[0] + x.slice(1).toLowerCase()).join(' ');
  // Couleurs des pièces d'une armure, prises dans nos dessins d'objets.
  const tenue = l => Object.fromEntries(l.map(i => [cats[i], Icones.spec(i, window.APPARENCES, rang(i), cats[i]).split(',')[1]]).filter(([k, c]) => /^(casque|plastron|jambieres|bottes)$/.test(k) && /^[0-9a-f]{6}$/.test(c)));
  const MANNEQUIN = 'joueur';
  const bete = (n, t) => Figures.image(Figures.decrire(n, t), n), tete = n => Figures.tete(Figures.decrire(n)), pnj = n => Figures.image(Figures.personne(n), n);
  // Un joueur qui porte ces pièces ; rien si aucune couleur n'est connue.
  const porte = l => { const t = tenue(l.filter(Boolean)); return Object.keys(t).length ? Figures.image(MANNEQUIN, 'joueur', t) : ''; };
  // Cadre d'illustration posé à droite d'un texte : dessin, légende, mini-carte.
  const cadre = (im, legende, p) => { const c = mini(p); return im || c ? `<aside class="vu">${im ? `<div class="w-image">${im}${legende ? `<small>${legende}</small>` : ''}</div>` : ''}${c}</aside>` : ''; };

  // Bulle affichée en jeu au survol d'un objet : nom, stats, effets, conditions, rareté.
  function bulle(i, nom) {
    const d = window.DESCRIPTIONS?.d[i], r = rang(i); if (!d) return '';
    const st = d[0].map(x => STAT.exec(x)).filter(Boolean), ef = [...d[0].filter(x => !STAT.test(x) && !SECONDAIRE.test(x)), ...d[0].filter(x => SECONDAIRE.test(x))], c = [...(d[1] || []), ...(window.FLIPS.req[i] || window.JEU.req[i] ? [L(`${window.JEU.req[i] || window.FLIPS.req[i]} pour la recette`, `${window.JEU.req[i] || window.FLIPS.req[i]} for the recipe`)].filter(() => !(d[1] || []).includes(window.JEU.req[i] || window.FLIPS.req[i])) : [])];
    return carte({ nom: nom || joli(i), r, st: st.map(([, n, v]) => [n, v]), ef, c, pied: estFamilier(i) ? 'PET' : EN_JEU[cats[i]] });
  }
  // La même carte sombre pour un autre sujet (armure, créature, personnage…), texte du jeu seulement. st : [stat, valeur] ; ef : texte, ou [nom, texte] ; c : conditions ; r : rareté, si elle existe.
  function carte({ nom, r, st = [], ef = [], c = [], pied }) {
    const vert = h => h.replace(/&#\d+;|([+-]?\d[\d.,]*%?)/g, (m, n) => n ? `<i class="vert">${n}</i>` : m), // pas les chiffres d'une apostrophe écrite &#39;
       b = r ? ` class="b-${r}"` : ' class="b-COMMON"', bas = [r && nomRang(r).toUpperCase(), pied].filter(Boolean).join(' ');
    return `<div class="bulle" lang="en"><b${b}>${esc(nom)}</b>${st.length ? `<p>${st.map(([n, v]) => `${esc(n)}: <i class="${/^(Damage|Strength|Crit|Ferocity|Bonus Attack)/.test(n) ? 'rouge' : 'vert'}">${esc(v)}</i>`).join('<br>')}</p>` : ''}${ef.map(x => Array.isArray(x) ? `<p><i class="or">${esc(x[0])}</i> ${vert(esc(x[1]))}</p>` : `<p>${vert(esc(x).replace(/^((?:Full Set Bonus|Ability|Item Ability|Tiered Bonus|Piece Bonus)[^.:]*:?[^.:]{0,40}?)(?=[A-Z][a-z]+ |$)/, '<i class="or">$1</i>'))}</p>`).join('')}${c.length ? `<p class="rouge">${c.map(x => `Requires ${esc(x)}`).join('<br>')}</p>` : ''}${bas ? `<b${b}>${bas}</b>` : ''}</div>`;
  }

  const mini = p => p && ILES_PEINTES.has(p[0]) ? `<a class="w-carte" href="${esc(p[1] ? Lieux.adresse(p[0], p[1], p[2]) : `fairy-souls.html#${p[0]}`)}"><canvas width="150" height="100" data-carte="${esc(JSON.stringify([p[0], p[1]]))}"></canvas>${p[1] ? '<span class="epingle" aria-hidden="true"></span>' : ''}<small>${esc(p[2])}${L(', ouvrir la carte', ', open the map')}</small></a>` : '';
  // Peint les mini-cartes d'une partie de page ; le dessin des îles n'est chargé qu'ici.
  async function cartes(boite) {
    const l = [...boite.querySelectorAll('[data-carte]')]; if (!l.length) return;
    try { await Promise.all(['data/fairy.js', 'data/iles.js', 'assets/terrain.js'].map(injecter)); } catch { return l.forEach(c => c.parentNode.remove()); }
    for (const cv of l) {
      if (!cv.isConnected) continue;
      const [id, p] = JSON.parse(cv.dataset.carte); delete cv.dataset.carte; const i = window.FAIRY.iles.find(x => x.id === id), [x0, x1, z0, z1] = Terrain.cadre(i), W = cv.width, H = cv.height, tout = Math.min((W - 8) / (x1 - x0), (H - 12) / (z1 - z0)), e = p ? Math.max(tout, Math.min(.8, tout * 2.4)) : tout;
      // Centrée sur le point, sans sortir de l'île ; l'épingle suit.
      const place = (v, a, b, T) => { const c = T / 2 / e; return b - a <= 2 * c ? (a + b) / 2 : Math.min(b - c, Math.max(a + c, v)); }, cx = p ? place(p[0], x0, x1, W) : (x0 + x1) / 2, cz = p ? place(p[2], z0, z1, H) : (z0 + z1) / 2, ox = W / 2 - cx * e, oy = H / 2 - cz * e;
      Terrain.peindre(cv, i, W, H, ox, oy, e);
      const g = cv.parentNode.querySelector('.epingle'); if (g) { g.style.left = Math.min(97, Math.max(3, (p[0] * e + ox) / W * 100)) + '%'; g.style.top = Math.min(100, Math.max(8, (p[2] * e + oy) / H * 100)) + '%'; }
    }
  }

  // Rangée de boutons illustrés qui commande une liste déroulante. dessin(valeur), petit(valeur) : HTML.
  function choisir(boite, liste, dessin, petit = () => '', nom = o => o.textContent) {
    const maj = () => boite.querySelectorAll('[data-v]').forEach(b => { const v = b.dataset.v === liste.value; b.setAttribute('aria-pressed', v); const p = b.querySelector('small'); if (p) p.textContent = petit(b.dataset.v); if (v && (b.offsetTop < boite.scrollTop + boite.offsetTop || b.offsetTop + b.offsetHeight > boite.scrollTop + boite.offsetTop + boite.clientHeight)) boite.scrollTop = b.offsetTop - boite.offsetTop - 8; });
    boite.innerHTML = [...liste.options].map(o => `<button type="button" data-v="${esc(o.value)}" aria-pressed="false">${dessin(o.value)}<span>${esc(nom(o))}</span>${petit(o.value) ? '<small></small>' : ''}</button>`).join('');
    boite.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; liste.value = b.dataset.v; for (const n of ['input', 'change']) liste.dispatchEvent(new Event(n, { bubbles: true })); maj(); });
    liste.addEventListener('change', maj); maj(); return maj;
  }
  // Bulle au survol d'un lien vers un objet, à la souris seulement. Les textes du jeu (0,9 Mo) ne sont lus qu'à ce moment.
  if (typeof document !== 'undefined' && matchMedia('(hover:hover)').matches) {
    const b = document.createElement('div'); let vise = null; b.className = 'w-survol'; b.hidden = true; b.setAttribute('aria-hidden', 'true'); document.body.append(b);
    const cacher = () => { vise = null; b.hidden = true; };
    let sx = -1, sy = -1, fin; const viser = cible => {
      const a = cible?.closest?.('a[href*="wiki.html#objet/"], a[href*="objet.html#"], #wiki a[href*="#objet/"]'); if (a === vise) return; cacher(); if (!a || typeof joli === 'undefined') return; vise = a;
      setTimeout(async () => {
        if (vise !== a) return; if (!window.DESCRIPTIONS) try { await injecter('data/descriptions.js'); } catch { return; } if (vise !== a) return;
        let i; try { i = decodeURIComponent(a.getAttribute('href').split('#')[1]).replace(/^objet\//, ''); } catch { return; } const h = bulle(i); if (!h) return;
        b.innerHTML = h; b.hidden = false; const r = a.getBoundingClientRect(), k = b.getBoundingClientRect(); b.style.left = Math.max(8, Math.min(innerWidth - k.width - 8, r.left)) + 'px'; b.style.top = (r.bottom + k.height + 8 < innerHeight ? r.bottom + 4 : Math.max(8, r.top - k.height - 4)) + 'px';
      }, window.DESCRIPTIONS ? 0 : 200);
    };
    document.addEventListener('pointerover', e => { sx = e.clientX; sy = e.clientY; viser(e.target); });
    // Fin du défilement : la souris n'a pas bougé, mais elle est peut-être sur un lien.
    addEventListener('scroll', () => { cacher(); clearTimeout(fin); fin = setTimeout(() => { if (sx >= 0) viser(document.elementFromPoint(sx, sy)); }, 150); }, { passive: true }); addEventListener('hashchange', cacher);
  }
  // Dessins faits seulement quand ils approchent de l'écran : <i data-bete="nom">.
  const vues = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { vues.unobserve(x.target); dessiner(x.target); } }, { rootMargin: '300px' });
  const dessiner = e => { const n = e.dataset.bete; e.innerHTML = bete(n) || Icones.creature(n.toUpperCase().replace(/[^A-Z0-9]+/g, '_')); }, quandVu = boite => boite.querySelectorAll('[data-bete]:empty').forEach(e => vues ? vues.observe(e) : dessiner(e));
  return { bete, tete, quandVu, pnj, porte, cadre, mini, cartes, tenue, bulle, carte, nomRang, choisir, MANNEQUIN };
})();
