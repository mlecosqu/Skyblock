// Illustration d'accueil : une île en blocs dessinée en isométrie (dessin original), qui suit le décor de saison.
{
  const T = 26, NEIGE = '#f6faff';
  const BASE = { herbe: ['#7cc653', '#5a9a3c', '#477d30'], terre: ['#a87848', '#8a5f38', '#6f4b2c'], pierre: ['#9aa4ae', '#7a858f', '#616b75'], tronc: ['#9b7444', '#74532e', '#5c4124'], feuille: ['#5fae45', '#44872f', '#346b24'], ble: ['#f3d268', '#dbb443', '#b98f2c'], eau: ['#6fc7ee', '#4aa6d4', '#378cb8'], fee: ['#ffb3dc', '#f06fb6', '#d1408f'], sable: ['#f6e3a6', '#e0c67e', '#c4a75f'], courge: ['#f59a35', '#dd7a1b', '#b95f10'], rouge: ['#f0625a', '#d23b34', '#a82a25'], or: ['#ffe07a', '#f5c02f', '#d09a1a'], bleu: ['#7fbcf2', '#4a94e8', '#2f74c4'], rose: ['#ffc2dd', '#f28fbc', '#d66d9f'], blanc: ['#ffffff', '#e4e9ef', '#c9d2dc'], tete: ['#ffffff', '#e4e9ef', '#c9d2dc'] };
  // Couleurs propres à chaque décor.
  const froid = { herbe: [NEIGE, '#dfeaf5', '#c3d3e4'], feuille: [NEIGE, '#3d7d4c', '#2d6139'], eau: ['#d9effb', '#a8d5ec', '#88bddb'], ble: [NEIGE, '#dfeaf5', '#c3d3e4'] };
  const TEINTES = {
    printemps: { herbe: ['#8fd763', '#66ab47', '#528d38'], feuille: ['#ffcbe2', '#f29ac2', '#d87ba7'], ble: ['#a9de74', '#82bd52', '#699f40'] }, ete: { herbe: ['#86d14f', '#61a43a', '#4b852c'], eau: ['#59d6ea', '#2fb2cc', '#2293ab'] },
    automne: { herbe: ['#b9b04f', '#938a39', '#756d2c'], feuille: ['#f09a3a', '#d5701f', '#ad5315'], fee: ['#ffd0a0', '#f0893c', '#cc651c'] }, hiver: froid, noel: froid,
    halloween: { herbe: ['#7c7a4c', '#5e5c38', '#48472a'], feuille: ['#a65fcf', '#7c3fa3', '#5f2d80'], eau: ['#8be05a', '#62b838', '#4b9628'], ble: ['#a39358', '#85763f', '#6a5d30'], fee: ['#d9b3ff', '#a86bf0', '#7f43c8'] }, paques: { herbe: ['#9adf78', '#70b352', '#589340'], feuille: ['#c5ee9a', '#9ccf6b', '#7eb04f'] },
  };
  const cube = (occ, C, [x, y, z, c], ox, oy, t) => {
    const w = t * .87, h = t * .5, X = ox + (x - y) * w, Y = oy + (x + y) * h - z * t, [a, g, d] = C[c], q = (f, p) => `<path fill="${f}" stroke="${f}" stroke-width=".6" d="M${p.map(k => k.map(v => v.toFixed(1)).join(' ')).join('L')}Z"/>`;
    return (occ.has([x, y, z + 1].join()) ? '' : q(a, [[X, Y - h], [X + w, Y], [X, Y + h], [X - w, Y]])) + (occ.has([x, y + 1, z].join()) ? '' : q(g, [[X - w, Y], [X, Y + h], [X, Y + h + t], [X - w, Y + t]])) + (occ.has([x + 1, y, z].join()) ? '' : q(d, [[X + w, Y], [X, Y + h], [X, Y + h + t], [X + w, Y + t]]))
      // Citrouille : deux yeux et une bouche sur la face de gauche.
      + (c === 'courge' && S === 'halloween' ? `<path fill="#3a1a08" d="M${X - w * .75} ${Y + h * .75}l${w * .2} ${h * .2}v${t * .25}l${-w * .2} ${-h * .2}zM${X - w * .35} ${Y + h * 1.15}l${w * .2} ${h * .2}v${t * .25}l${-w * .2} ${-h * .2}zM${X - w * .75} ${Y + h * 1.65}l${w * .6} ${h * .6}v${t * .16}l${-w * .6} ${-h * .6}z"/>` : '')
      // Bonhomme de neige : deux yeux et une carotte.
      + (c === 'tete' ? `<path fill="#14253a" d="M${X - w * .8} ${Y + h * .8}l${w * .15} ${h * .15}v${t * .16}l${-w * .15} ${-h * .15}zM${X - w * .3} ${Y + h * 1.3}l${w * .15} ${h * .15}v${t * .16}l${-w * .15} ${-h * .15}z"/><path fill="#f08a24" d="M${X - w * .6} ${Y + h * 1.35}l${w * .25} ${h * .25}v${t * .16}l${-w * .25} ${-h * .25}z"/>` : '');
  };
  const nuage = (x, y, s) => `<g fill="var(--bg)" opacity=".6"><rect x="${x}" y="${y}" width="${110 * s}" height="${22 * s}"/><rect x="${x + 24 * s}" y="${y - 18 * s}" width="${56 * s}" height="${18 * s}"/></g>`;
  let S;
  const dessiner = () => {
    S = Saison.actuel; const blocs = new Map(), C = { ...BASE, ...TEINTES[S] }, b = (x, y, z, c) => blocs.set([x, y, z].join(), [x, y, z, c]), froide = S === 'hiver' || S === 'noel';
    for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) {
      const d = Math.hypot(x - 4, y - 4), bruit = (x * 7 + y * 13) % 3;
      if (d > 4.7) continue;
      b(x, y, 0, x > 5 && y > 2 && y < 6 ? 'eau' : S === 'ete' && x > 4 && y > 1 && y < 7 ? 'sable' : 'herbe');
      const f = Math.round(5.2 - d * 1.05 + bruit * .5);
      for (let z = 1; z <= f; z++) b(x, y, -z, z < 2 ? 'terre' : 'pierre');
    }
    if (!froide) for (let x = 1; x < 5; x++) for (let y = 5; y < 8; y++) if (Math.hypot(x - 4, y - 4) <= 4.2 && y !== 6) b(x, y, 1, 'ble');
    for (let z = 1; z < 5; z++) b(2, 2, z, 'tronc');
    if (froide) { // Sapin
      for (const [z, r] of [[2, 2.3], [3, 1.5], [4, 2], [5, 1.1], [6, 1.1], [7, 0]]) for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) if (Math.hypot(x - 2, y - 2) <= r) b(x, y, z, 'feuille');
      if (S === 'noel') { b(2, 2, 8, 'or'); for (const [x, y, z, c] of [[2, 4, 2, 'rouge'], [4, 2, 2, 'or'], [3, 3, 3, 'bleu'], [2, 4, 4, 'or'], [4, 2, 4, 'rouge'], [2, 3, 6, 'bleu'], [3, 2, 6, 'rouge']]) b(x, y, z, c); b(2, 6, 1, 'rouge'); b(4, 5, 1, 'bleu'); b(4, 6, 1, 'or'); }
      else { b(3, 6, 1, 'blanc'); b(3, 6, 2, 'blanc'); b(3, 6, 3, 'tete'); }
    } else for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) for (let z = 4; z < 7; z++) if (Math.abs(x - 2) + Math.abs(y - 2) + (z - 4) < 4 && !(x === 2 && y === 2 && z === 4)) b(x, y, z, 'feuille');
    if (S === 'halloween') { b(5, 6, 1, 'courge'); b(4, 4, 1, 'courge'); b(6, 7, 1, 'courge'); }
    if (S === 'automne') { b(5, 6, 1, 'courge'); b(1, 4, 1, 'feuille'); b(4, 1, 1, 'feuille'); }
    if (S === 'printemps') for (const [x, y, c] of [[5, 7, 'rose'], [5, 1, 'or'], [4, 4, 'rose'], [7, 6, 'or']]) b(x, y, 1, c);
    if (S === 'paques') for (const [x, y, c] of [[5, 6, 'rose'], [4, 4, 'bleu'], [6, 7, 'or'], [5, 2, 'rouge']]) b(x, y, 1, c);
    if (S === 'ete') { for (let z = 1; z < 4; z++) b(5, 6, z, 'blanc'); for (let x = 4; x < 7; x++) for (let y = 5; y < 8; y++) b(x, y, 4, (x + y) % 2 ? 'rouge' : 'blanc'); }
    b(6, 1, 1, 'pierre'); b(6, 1, 3, 'fee');
    const l = [...blocs.values()].sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2] || p[2] - q[2]), occ = new Set(blocs.keys());
    document.getElementById('ile').innerHTML = nuage(16, 120, 1) + nuage(500, 70, 1.1) + nuage(470, 350, .8) + l.map(p => cube(occ, C, p, 320, 165, T)).join('') + nuage(80, 400, 1.2);
  };
  document.querySelector('.flocons').innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 37 + 5) % 100}%;--t:${8 + i * 7 % 8};--d:${12 + i * 5 % 11};--r:${i * 13 % 23}"></i>`).join('');
  addEventListener('decor', dessiner); dessiner();
}
