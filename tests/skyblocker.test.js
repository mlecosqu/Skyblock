const test = require('node:test'), assert = require('node:assert'), zlib = require('node:zlib');
global.window ||= {}; require('../assets/langue.js'); for (const f of ['fairy', 'fairy-notes', 'chemins']) require('../data/' + f + '.js');
const S = require('../assets/skyblocker.js'), lire = t => { assert.ok(t.startsWith('[Skyblocker-Waypoint-Data-V1]')); return JSON.parse(zlib.gunzipSync(Buffer.from(t.slice(29), 'base64')).toString('utf8')); };
test('parcours Skyblocker : lisible, une fairy soul par repère rose, toutes les entrées des notes', () => {
  for (const i of window.FAIRY.iles) {
    const note = s => window.FAIRY_NOTES[i.id + ':' + s.join(',')]?.[0] || '', [g] = lire(S.texte(i.id, i.nom, i.souls.map((pos, k) => ({ n: k + 1, pos, note: note(pos) }))));
    assert.equal(g.island, i.id); const w = g.waypoints; assert.deepEqual(w.filter(x => x.name.endsWith(' Fairy')).map(x => x.pos), i.souls);
    assert.equal(w.length - i.souls.length, i.souls.reduce((a, s) => a + (note(s).match(/-?\d+ -?\d+ -?\d+/g) || []).length, 0), i.id);
    for (const x of w) { const s = i.souls[parseInt(x.name) - 1]; assert.ok(Math.hypot(...x.pos.map((v, k) => v - s[k])) < 110, i.id + ' ' + x.name); }
  }
});
test('parcours Skyblocker : sortes de passages et gros textes', () => {
  assert.deepEqual(S.passages('entrée en -38 74 -45, échelle en -37 74 -39').map(p => p.nom), ['Entrée', 'Échelle']);
  assert.equal(lire(S.texte('hub', 'é'.repeat(70000), []))[0].name.length, 70012);
});
test('trajet Skyblocker : du warp à la fairy soul, étapes numérotées, mur signalé', () => {
  let n = 0;
  for (const i of window.FAIRY.iles) for (const s of i.souls) for (const [dep, l] of window.CHEMINS[i.id + ':' + s.join(',')] || []) {
    const [g] = lire(S.trajet(i.id, i.nom, 1, dep, l, '')), b = g.waypoints.slice(0, -1); n++;
    assert.equal(b[0].name, '1. ' + dep); b.forEach((w, k) => assert.equal(parseInt(w.name), k + 1)); assert.deepEqual(g.waypoints.at(-1).pos.map(Math.round), s.map(Math.round));
  }
  assert.ok(n > 250); assert.equal(S.passages(window.FAIRY_NOTES['foraging_2:-690,74,43'][0])[0].nom, 'Mur à exploser');
});
