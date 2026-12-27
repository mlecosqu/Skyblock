const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { DatabaseSync } = require('node:sqlite');
const SITE = 'https://carnet.test', CLE = 'a'.repeat(64), CLE2 = 'b'.repeat(64);
// Imite D1 avec SQLite.
function base() {
  const b = new DatabaseSync(':memory:'); b.exec(fs.readFileSync(path.join(__dirname, '../serveur/schema.sql'), 'utf8'));
  const p = (q, v = []) => ({ bind: (...x) => p(q, x), first: async () => b.prepare(q).get(...v) ?? null, run: async () => b.prepare(q).run(...v), faire: () => b.prepare(q).run(...v) });
  return { b, prepare: q => p(q), batch: async l => { b.exec('BEGIN'); try { l.forEach(x => x.faire()); b.exec('COMMIT'); } catch (e) { b.exec('ROLLBACK'); throw e; } } };
}
async function monde(plus = {}) {
  const { default: W } = await import('../serveur/worker.mjs'), DB = base(), mails = [], hyp = [], env = { SITE, DB, POIVRE: 'p'.repeat(40), RESEND: 're', EXPEDITEUR: 'x', OUVERT: 'oui', HYPIXEL: ' cle-secrete\n', ...plus };
  global.fetch = async (u, o) => { if (u.includes('resend')) { mails.push(JSON.parse(o.body)); return new Response('{}'); } hyp.push([u, o.headers['API-Key']]); return env.panne ? new Response('non', { status: 403 }) : new Response('{"success":true,"profiles":[]}'); };
  let cookie = '';
  const appel = async (m, u, b, o = {}) => {
    const att = [], r = await W.fetch(new Request('https://api.carnet.test' + u, { method: m, headers: { Origin: o.origine ?? SITE, Cookie: o.cookie ?? cookie, 'CF-Connecting-IP': o.ip || '1.2.3.4' }, body: b === undefined ? undefined : typeof b === 'string' ? b : JSON.stringify(b) }), env, { waitUntil: x => att.push(x) });
    await Promise.all(att); const s = r.headers.get('Set-Cookie'); if (s && !o.cookie) cookie = s.split(';')[0]; const t = await r.text(); return { s: r.status, r, c: s, j: t ? JSON.parse(t) : null };
  };
  const creer = async (email, k = CLE) => { await appel('POST', '/lien', { email }); const j = mails.at(-1).text.match(/lien=([0-9a-f]{64})/)[1]; return { j, r: await appel('POST', '/passe', { jeton: j, email, cle: k, age: true }) }; };
  return { W, DB, env, mails, hyp, appel, creer, cookie: () => cookie, oublier: () => { cookie = ''; } };
}
test('création, connexion, déconnexion', async () => {
  const m = await monde(), { j, r } = await m.creer('Moi@Exemple.fr');
  assert.equal(r.s, 200); assert.match(r.c, /^__Host-carnet=[0-9a-f]{64}; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/); assert.equal((await m.appel('GET', '/moi')).s, 200);
  assert.equal((await m.appel('POST', '/passe', { jeton: j, email: 'moi@exemple.fr', cle: CLE2, age: true })).s, 410, 'lien à usage unique');
  const vieux = m.cookie(); await m.appel('POST', '/sortir', {}); assert.equal((await m.appel('GET', '/moi', undefined, { cookie: vieux })).s, 401, 'session vraiment fermée');
  assert.equal((await m.appel('POST', '/entrer', { email: 'moi@exemple.fr', cle: CLE2 })).s, 401); assert.equal((await m.appel('POST', '/entrer', { email: ' MOI@exemple.fr', cle: CLE })).s, 200);
});
test('anglais : e-mail, lien vers la page anglaise, et un texte anglais à chaque refus', async () => {
  const m = await monde(); await m.appel('POST', '/lien', { email: 'en@exemple.fr', langue: 'n importe' }); const x = m.mails.at(-1); assert.match(x.subject, /^Create your/); assert.match(x.text, /[a-z]\/parcours\.html#lien=[0-9a-f]{64}\n/); assert.doesNotMatch(x.text, /[éèàêç]/);
  await m.appel('POST', '/lien', { email: 'fr@exemple.fr', langue: 'fr' }); assert.match(m.mails.at(-1).text, /\/fr\/parcours\.html#lien=/);
  const r = await m.appel('GET', '/moi', undefined, { cookie: 'x=y' }); assert.equal(r.j.erreur, 'Connecte-toi pour continuer.'); assert.equal(r.j.error, 'Log in to continue.');
  const code = require('node:fs').readFileSync(__dirname + '/../serveur/worker.mjs', 'utf8'); for (const l of code.split('\n')) for (const [, q] of l.matchAll(/new Refus\(\d+, (.*)/g)) assert.match(q, /^\.\.\.|^("[^"]+"|'(?:\\'|[^'])+'), ["'][A-Z]/, q);
});
test('plafond d’e-mails du jour : dit clairement, la connexion marche encore ; site et serveur ouverts ensemble', async () => {
  const m = await monde(); await m.creer('a@exemple.fr'); let n = 1, r; for (let i = 0; i < 80; i++) { r = await m.appel('POST', '/lien', { email: `x${i}@exemple.fr` }, { ip: '7.7.7.' + i }); if (r.s === 200) n++; }
  assert.equal(n, 75); assert.equal(m.mails.length, 75); assert.equal(r.s, 429); assert.match(r.j.erreur, /demain/); assert.match(r.j.error, /tomorrow/); assert.equal((await m.appel('POST', '/entrer', { email: 'a@exemple.fr', cle: CLE })).s, 200);
  const lire = f => require('node:fs').readFileSync(__dirname + '/../' + f, 'utf8'); assert.equal(/^OUVERT = "oui"/m.test(lire('serveur/wrangler.toml')), /INSCRIPTIONS_ESSAI \?\? true/.test(lire('assets/commun.js')));
  for (const f of ['legal.html', 'fr/legal.html']) assert.ok(/mailto:contact@skymentor\.app/.test(lire(f)) && !/À compléter|To be completed/.test(lire(f)), f);
});
test('aucune adresse, aucun mot de passe ni jeton en clair dans la base', async () => {
  const m = await monde(); await m.creer('secret@exemple.fr'); await m.appel('POST', '/lien', { email: 'secret@exemple.fr' });
  const tout = ['comptes', 'sessions', 'liens', 'essais'].map(t => JSON.stringify(m.DB.b.prepare('SELECT * FROM ' + t).all())).join();
  for (const x of ['secret@', 'exemple.fr', CLE, m.cookie().split('=')[1], '1.2.3.4', m.mails.at(-1).text.match(/lien=(\w+)/)[1]]) assert.ok(!tout.includes(x), x);
});
test('la demande de lien ne dit pas si un compte existe ; inscription fermée', async () => {
  const m = await monde({ OUVERT: 'non', ESSAI: 'ami@exemple.fr' }), a = await m.appel('POST', '/lien', { email: 'autre@exemple.fr' }); assert.equal(m.mails.length, 0);
  const b = await m.appel('POST', '/lien', { email: 'ami@exemple.fr' }); assert.equal(m.mails.length, 1); assert.deepEqual([a.s, a.j], [b.s, b.j]); assert.deepEqual((await m.appel('GET', '/etat')).j, { ouvert: false });
});
test('un lien ne marche que pour son adresse, dans l’heure, avec l’âge confirmé', async () => {
  const m = await monde(); await m.appel('POST', '/lien', { email: 'a@exemple.fr' }); const j = m.mails[0].text.match(/lien=(\w+)/)[1];
  assert.equal((await m.appel('POST', '/passe', { jeton: j, email: 'b@exemple.fr', cle: CLE, age: true })).s, 400); assert.equal((await m.appel('POST', '/passe', { jeton: j, email: 'a@exemple.fr', cle: CLE })).s, 400);
  assert.deepEqual((await m.appel('POST', '/lien/voir', { jeton: j })).j, { nouveau: true });
  m.DB.b.exec('UPDATE liens SET fin = 1'); assert.equal((await m.appel('POST', '/passe', { jeton: j, email: 'a@exemple.fr', cle: CLE, age: true })).s, 410);
});
test('nouveau mot de passe : les anciennes sessions tombent', async () => {
  const m = await monde(); await m.creer('a@exemple.fr'); const vieux = m.cookie(); m.oublier(); const { r } = await m.creer('a@exemple.fr', CLE2); assert.equal(r.j.nouveau, false);
  assert.equal((await m.appel('GET', '/moi', undefined, { cookie: vieux })).s, 401); assert.equal((await m.appel('POST', '/entrer', { email: 'a@exemple.fr', cle: CLE })).s, 401); assert.equal(m.DB.b.prepare('SELECT count(*) n FROM comptes').get().n, 1);
});
test('essais limités, autre origine refusée, demandes abîmées refusées', async () => {
  const m = await monde(); await m.creer('a@exemple.fr'); let s; for (let i = 0; i < 11; i++) s = await m.appel('POST', '/entrer', { email: 'a@exemple.fr', cle: CLE2 }, { ip: '9.9.9.' + i }); assert.equal(s.s, 429); assert.ok(s.j.attente > 0);
  for (const origine of ['https://pirate.test', '', SITE + '.pirate.test']) { const r = await m.appel('GET', '/moi', undefined, { origine }); assert.equal(r.s, 403); assert.equal(r.r.headers.get('Access-Control-Allow-Origin'), null); }
  for (const b of ['', '[]', 'null', '{"email":5}', '{"email":"a@b"}', '{"email":"a@b.fr\\nBcc: c@d.fr"}']) assert.equal((await m.appel('POST', '/lien', b)).s, 400, b);
  assert.equal((await m.appel('POST', '/lien', 'x'.repeat(3000))).s, 413); assert.equal((await m.appel('GET', '/rien')).s, 404); assert.equal((await m.appel('GET', '/progression', undefined, { cookie: 'x=1' })).s, 401);
});
test('profil : pseudo demandé, clé côté serveur, cinq minutes entre deux lectures', async () => {
  const m = await monde(); await m.creer('a@exemple.fr'); assert.equal((await m.appel('GET', '/profil')).s, 400);
  assert.equal((await m.appel('POST', '/minecraft', { uuid: 'x', pseudo: 'Bob' })).s, 400); assert.equal((await m.appel('POST', '/minecraft', { uuid: '0123456789abcdef0123456789ABCDEF', pseudo: 'Bob' })).s, 200);
  const r = await m.appel('GET', '/profil'); assert.equal(r.s, 200); assert.deepEqual(m.hyp, [['https://api.hypixel.net/v2/skyblock/profiles?uuid=0123456789abcdef0123456789abcdef', 'cle-secrete']]); assert.ok(!JSON.stringify([...r.r.headers]).includes('cle-secrete'));
  const n = await m.appel('GET', '/profil'); assert.equal(n.s, 429); assert.ok(n.j.attente <= 300 && n.j.attente > 290);
  assert.equal((await m.appel('GET', '/garden?profil=../x')).s, 400); m.env.panne = true; const g = await m.appel('GET', '/garden?profil=' + 'a'.repeat(32)); assert.equal(g.s, 502); assert.match(g.j.erreur, /refuse la clé/); assert.ok((await m.appel('GET', '/garden?profil=' + 'a'.repeat(32))).j.attente <= 31);
  const mu = '/musee?profil=' + 'a'.repeat(32); assert.equal((await m.appel('GET', mu)).s, 502); assert.ok((await m.appel('GET', mu)).j.attente <= 31); m.DB.b.exec('UPDATE essais SET fin = 0');
  m.env.panne = false; assert.equal((await m.appel('GET', '/musee?profil=../x')).s, 400); assert.equal((await m.appel('GET', '/musee?profil=' + 'a'.repeat(32))).s, 200); assert.match(m.hyp.at(-1)[0], /museum\?profile=a{32}$/); assert.equal((await m.appel('GET', '/musee?profil=' + 'a'.repeat(32))).s, 429);
});
test('progression : deux appareils ne s’écrasent pas', async () => {
  const m = await monde(); await m.creer('a@exemple.fr'); const c = x => `{"carnet":1,"donnees":{"q":${x}}}`;
  assert.equal((await m.appel('PUT', '/progression?version=3', c(0))).s, 409); assert.equal((await m.appel('PUT', '/progression?version=0', c(1))).j.version, 1); assert.equal((await m.appel('PUT', '/progression?version=0', c(2))).s, 409); assert.equal((await m.appel('PUT', '/progression?version=1', c(3))).j.version, 2);
  assert.equal((await m.appel('GET', '/progression')).j.corps, c(3)); assert.equal((await m.appel('PUT', '/progression?version=2', '<html>')).s, 400); assert.equal((await m.appel('PUT', '/progression?version=2', c('"' + 'x'.repeat(6e5) + '"'))).s, 413);
  m.oublier(); await m.creer('b@exemple.fr'); assert.equal((await m.appel('GET', '/progression')).j.corps, null, 'chacun la sienne');
});
test('suppression et ménage : il ne reste rien', async () => {
  const m = await monde(); await m.creer('a@exemple.fr'); await m.appel('PUT', '/progression?version=0', '{"carnet":1,"donnees":{}}');
  assert.equal((await m.appel('POST', '/supprimer', { cle: CLE2 })).s, 403); assert.equal((await m.appel('POST', '/supprimer', { cle: CLE })).s, 200); const n = () => ['comptes', 'sessions', 'liens', 'progression'].map(t => m.DB.b.prepare(`SELECT count(*) n FROM ${t}`).get().n); assert.deepEqual(n(), [0, 0, 0, 0]);
  await m.creer('b@exemple.fr'); await m.appel('PUT', '/progression?version=0', '{"carnet":1,"donnees":{}}'); await m.W.scheduled(null, m.env); assert.deepEqual(n(), [1, 1, 0, 1]); m.DB.b.exec('UPDATE comptes SET vu = 1'); await m.W.scheduled(null, m.env); assert.deepEqual(n(), [0, 0, 0, 0]);
});

test('messages des joueurs : gardés, transmis, limités, et effacés après un an', async () => {
  const m = await monde({ AVIS: ' moi@exemple.fr ' }), lire = () => m.DB.b.prepare('SELECT * FROM avis ORDER BY id').all(), dire = (b, o) => m.appel('POST', '/avis', { genre: 'idee', langue: 'fr', page: 'flips.html#kat', message: 'Ajoutez les potions, merci !', ...b }, o);
  m.DB.b.exec('DROP TABLE avis'); assert.equal((await dire()).s, 200, 'la table se crée toute seule');
  assert.deepEqual({ ...lire()[0], id: 0, cree: 0 }, { id: 0, cree: 0, genre: 'idee', langue: 'fr', page: 'flips.html#kat', message: 'Ajoutez les potions, merci !' });
  assert.deepEqual(m.mails[0].to, ['moi@exemple.fr']); assert.match(m.mails[0].subject, /^SkyMentor, idée : Ajoutez/); assert.match(m.mails[0].text, /page flips\.html#kat[\s\S]*Ajoutez les potions/);
  assert.equal((await dire({ message: ' court ' })).s, 400); assert.equal((await dire({ message: 'x'.repeat(2001) })).s, 413); assert.equal((await dire({ message: 12 })).s, 400); assert.equal((await dire({}, { origine: 'https://ailleurs.test' })).s, 403);
  assert.equal((await dire({ piege: 'robot' })).s, 200); assert.equal(lire().length, 1, 'robot ignoré');
  await dire({ genre: 'constructor', langue: 'x', page: 'a\nb', message: 'Première ligne\nSeconde ligne' }); assert.deepEqual([lire()[1].genre, lire()[1].langue, lire()[1].page, lire()[1].message], ['autre', 'en', 'a b', 'Première ligne\nSeconde ligne']); assert.doesNotMatch(m.mails[1].subject, /\n/);
  for (let i = 0; i < 3; i++) assert.equal((await dire()).s, 200); const r = await dire(); assert.equal(r.s, 429); assert.ok(r.j.error && r.j.erreur);
  for (let i = 0; i < 45; i++) assert.equal((await dire({}, { ip: '9.9.9.' + i })).s, 200); assert.equal(m.mails.length, 20, 'e-mails plafonnés'); assert.equal(lire().length, 50);
  m.DB.b.exec('UPDATE avis SET cree = 1 WHERE id = 1'); await m.W.scheduled(null, m.env); assert.equal(lire().length, 49);
  const s = await monde(); assert.equal((await s.appel('POST', '/avis', { message: 'Sans adresse réglée' })).s, 200); assert.equal(s.mails.length, 0);
});
