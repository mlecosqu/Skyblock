const test = require('node:test'), assert = require('node:assert'), S = require('../assets/sauvegarde.js');
class Stock { constructor(o) { Object.assign(this, o); } getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; } setItem(k, v) { this[k] = String(v); } removeItem(k) { delete this[k]; } }
const j = JSON.stringify;
test('sauvegarde : aller-retour, sans les prix relevés ni les clés des autres', () => {
  const t = S.creer(new Stock({ 'carnet.fairy': j(['a', 'b']), 'carnet.histo': j({ X: 1 }), autre: '1', 'carnet.abime': '{' }), '2026-12-25T10:00:00Z'), r = S.lire(t);
  assert.deepEqual(r.donnees, { fairy: ['a', 'b'] }); assert.equal(r.date, '2026-12-25T10:00:00Z');
  const n = new Stock({}); S.appliquer(n, r.donnees, true); assert.equal(n['carnet.fairy'], j(['a', 'b']));
});
test('sauvegarde : ajouter réunit, remplacer efface', () => {
  const d = { fairy: ['b', 'c'], 'minions-faits': { WHEAT: 5, COAL: 9 }, flips: { budget: '1M' } }, base = { 'carnet.fairy': j(['a', 'b']), 'carnet.minions-faits': j({ WHEAT: 7, COAL: 2 }), 'carnet.flips': j({ budget: '5M' }), 'carnet.quetes': j(['q']), 'carnet.histo': '1', autre: '1' };
  const a = new Stock(base); S.appliquer(a, d, false);
  assert.deepEqual(JSON.parse(a['carnet.fairy']), ['a', 'b', 'c']); assert.deepEqual(JSON.parse(a['carnet.minions-faits']), { WHEAT: 7, COAL: 9 }); assert.equal(a['carnet.flips'], j({ budget: '5M' })); assert.equal(a['carnet.quetes'], j(['q']));
  const b = new Stock(base); S.appliquer(b, d, true);
  assert.equal(b['carnet.fairy'], j(['b', 'c'])); assert.equal(b['carnet.quetes'], undefined); assert.equal(b.autre, '1'); assert.equal(b['carnet.histo'], '1');
});
test('sauvegarde : fichiers étrangers ou piégés refusés', () => {
  for (const t of ['', 'abc', '[]', '{}', j({ carnet: 1, donnees: [] }), j({ carnet: 1, donnees: {} })]) assert.ok(S.lire(t).erreur, t);
  assert.ok(S.lire(' '.repeat(5e6 + 1)).erreur);
  assert.deepEqual(S.lire(j({ carnet: 1, donnees: { favoris: ['<img src=x>'], '../x': 1, fairy: ['a'] } })).donnees, { fairy: ['a'] });
});
