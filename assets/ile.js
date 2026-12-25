// Illustration d'accueil : une île en blocs dessinée en isométrie (dessin original).
{
  const T = 26, blocs = [], C = { herbe: ['#7cc653', '#5a9a3c', '#477d30'], terre: ['#a87848', '#8a5f38', '#6f4b2c'], pierre: ['#9aa4ae', '#7a858f', '#616b75'], tronc: ['#9b7444', '#74532e', '#5c4124'], feuille: ['#5fae45', '#44872f', '#346b24'], ble: ['#f3d268', '#dbb443', '#b98f2c'], eau: ['#6fc7ee', '#4aa6d4', '#378cb8'], fee: ['#ffb3dc', '#f06fb6', '#d1408f'] };
  const b = (x, y, z, c) => blocs.push([x, y, z, c]);
  for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) {
    const d = Math.hypot(x - 4, y - 4), bruit = (x * 7 + y * 13) % 3;
    if (d > 4.7) continue;
    b(x, y, 0, x > 5 && y > 2 && y < 6 ? 'eau' : 'herbe');
    const f = Math.round(5.2 - d * 1.05 + bruit * .5);
    for (let z = 1; z <= f; z++) b(x, y, -z, z < 2 ? 'terre' : 'pierre');
  }
  for (let x = 1; x < 5; x++) for (let y = 5; y < 8; y++) if (Math.hypot(x - 4, y - 4) <= 4.2 && y !== 6) b(x, y, 1, 'ble');
  for (let z = 1; z < 5; z++) b(2, 2, z, 'tronc');
  for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) for (let z = 4; z < 7; z++) if (Math.abs(x - 2) + Math.abs(y - 2) + (z - 4) < 4 && !(x === 2 && y === 2 && z === 4)) b(x, y, z, 'feuille');
  b(6, 1, 1, 'pierre'); b(6, 1, 3, 'fee');
  blocs.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2] || p[2] - q[2]);
  const occ = new Set(blocs.map(p => p.slice(0, 3).join()));
  const cube = ([x, y, z, c], ox, oy, t) => {
    const w = t * .87, h = t * .5, X = ox + (x - y) * w, Y = oy + (x + y) * h - z * t, [a, g, d] = C[c], q = (f, p) => `<path fill="${f}" stroke="${f}" stroke-width=".6" d="M${p.map(k => k.map(v => v.toFixed(1)).join(' ')).join('L')}Z"/>`;
    return (occ.has([x, y, z + 1].join()) ? '' : q(a, [[X, Y - h], [X + w, Y], [X, Y + h], [X - w, Y]])) + (occ.has([x, y + 1, z].join()) ? '' : q(g, [[X - w, Y], [X, Y + h], [X, Y + h + t], [X - w, Y + t]])) + (occ.has([x + 1, y, z].join()) ? '' : q(d, [[X + w, Y], [X, Y + h], [X, Y + h + t], [X + w, Y + t]]));
  };
  const nuage = (x, y, s) => `<g fill="var(--bg)" opacity=".6"><rect x="${x}" y="${y}" width="${110 * s}" height="${22 * s}"/><rect x="${x + 24 * s}" y="${y - 18 * s}" width="${56 * s}" height="${18 * s}"/></g>`;
  document.getElementById('ile').innerHTML = nuage(16, 120, 1) + nuage(500, 70, 1.1) + nuage(470, 350, .8) + blocs.map(p => cube(p, 320, 165, T)).join('') + nuage(80, 400, 1.2);
}
