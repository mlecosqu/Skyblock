// node tests/comptes.js [dossier de captures ou -] : parcours complet des comptes dans un vrai navigateur, avec le vrai serveur, une base en mémoire, et de faux e-mails et profils.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { DatabaseSync } = require('node:sqlite');
const racine = path.join(__dirname, '..'), out = process.argv[2] === '-' ? '' : process.argv[2], pb = [], vu = (c, t) => { if (!c) pb.push(t); }, UUID = 'a'.repeat(32), PASSE = 'renard-bleu-42';
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' };
const chaine = s => { const b = Buffer.from(s), n = Buffer.alloc(2); n.writeUInt16BE(b.length); return Buffer.concat([n, b]); };
const valeur = v => typeof v === 'string' ? [8, chaine(v)] : typeof v === 'number' ? (() => { const b = Buffer.alloc(4); b.writeInt32BE(v); return [3, b]; })() : Array.isArray(v) ? (() => { const l = v.map(valeur), n = Buffer.alloc(5); n[0] = l[0]?.[0] || 0; n.writeInt32BE(v.length, 1); return [9, Buffer.concat([n, ...l.map(x => x[1])])]; })() : [10, Buffer.concat([...Object.entries(v).flatMap(([k, x]) => { const [t, b] = valeur(x); return [Buffer.from([t]), chaine(k), b]; }), Buffer.from([0])])];
const sac = l => ({ data: zlib.gzipSync(Buffer.concat([Buffer.from([10]), chaine(''), valeur({ i: l.map(e => ({ tag: { ExtraAttributes: e } })) })[1]])).toString('base64') });
const profil = { profiles: [{ profile_id: 'b'.repeat(32), cute_name: 'Mango', selected: true, banking: { balance: 9e6 }, members: { [UUID]: { player_data: { experience: { SKILL_FORAGING: 3e6, SKILL_FARMING: 1e6, SKILL_MINING: 8e6, SKILL_FISHING: 2e5, SKILL_COMBAT: 5e6 }, crafted_generators: ['WHEAT_1', 'WHEAT_2'] }, currencies: { coin_purse: 1e6 }, leveling: { experience: 14250 }, inventory: { inv_contents: sac([{ id: 'FIGSTONE_AXE', modifier: 'moonglade' }]), bag_contents: { talisman_bag: sac([{ id: 'FARMING_TALISMAN' }]) } }, pets_data: { pets: [] } } } }, { profile_id: 'c'.repeat(32), cute_name: 'Kiwi', selected: false, members: { [UUID]: {} } }] };
(async () => {
  const { default: W } = await import('../serveur/worker.mjs'), b = new DatabaseSync(':memory:'), mails = [], vrai = fetch; b.exec(fs.readFileSync(path.join(racine, 'serveur/schema.sql'), 'utf8'));
  const p = (q, v = []) => ({ bind: (...x) => p(q, x), first: async () => b.prepare(q).get(...v) ?? null, run: async () => b.prepare(q).run(...v), faire: () => b.prepare(q).run(...v) }), DB = { prepare: q => p(q), batch: async l => l.forEach(x => x.faire()) };
  global.fetch = async (u, o) => u.includes('resend') ? (mails.push(JSON.parse(o.body)), new Response('{}')) : u.includes('hypixel') ? new Response(JSON.stringify(u.includes('garden') ? { garden: { garden_experience: 3000 } } : profil)) : vrai(u, o);
  const recus = [], site = http.createServer((q, r) => { const f = path.join(racine, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const SITE = 'http://localhost:' + site.address().port, env = { SITE, DB, POIVRE: 'p'.repeat(40), RESEND: 'x', EXPEDITEUR: 'x', OUVERT: 'oui', HYPIXEL: 'cle' };
  const api = http.createServer(async (q, r) => { const m = [], att = []; for await (const c of q) m.push(c); const corps = Buffer.concat(m).toString(); recus.push(corps); const x = await W.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: q.headers, body: corps || undefined }), env, { waitUntil: x => att.push(x) }); await Promise.all(att); r.writeHead(x.status, Object.fromEntries(x.headers)); r.end(Buffer.from(await x.arrayBuffer())); }).listen(0), API = 'http://localhost:' + api.address().port;
  const nav = await chromium.launch();
  const appareil = async (nom, w, theme) => {
    const c = await nav.newContext({ viewport: { width: w, height: 844 }, colorScheme: theme }); await c.addInitScript(a => { window.SERVEUR_ESSAI = a; }, API);
    await c.route('https://playerdb.co/**', r => r.fulfill({ json: { code: 'player.found', data: { player: { raw_id: UUID, username: 'Testeur' } } }, headers: { 'Access-Control-Allow-Origin': '*' } }));
    const g = await c.newPage(); g.on('pageerror', e => pb.push(nom + ' : ' + e.message)); g.photo = async n => { vu(!await g.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${nom} ${n} déborde en largeur`); if (out) await g.screenshot({ path: `${out}/comptes-${n}-${nom}.png`, fullPage: true }); }; return g;
  };
  const dit = (g, t) => g.waitForFunction(x => document.getElementById('dire').textContent.includes(x), t, { timeout: 15000 }).catch(async () => pb.push(`« ${t} » attendu, lu « ${await g.innerText('#dire')} »`));
  const lien = () => mails.at(-1).text.match(/\S+#lien=\w+/)[0];

  // Premier appareil : une case cochée avant le compte, puis création.
  const A = await appareil('tel', 390, 'light'); await A.goto(SITE + '/index.html'); await A.evaluate(() => { memoire.ecrire('collections', ['v:essai']); });
  await A.goto(SITE + '/parcours.html'); await A.waitForSelector('#f-lien'); await A.photo('accueil'); await A.fill('#mail2', 'joueur@exemple.fr'); await A.click('#f-lien [type=submit]'); await dit(A, "C'est envoyé");
  await A.goto('about:blank'); await A.goto(lien()); await A.waitForSelector('#f-passe'); vu(!A.url().includes('lien='), 'le lien reste dans l’adresse'); await A.photo('passe');
  await A.fill('#mail', 'joueur@exemple.fr'); await A.fill('#passe', PASSE); await A.check('#age'); await A.click('#f-passe [type=submit]'); await dit(A, 'Ton compte est créé');
  await A.fill('#pseudo', 'testeur'); await A.photo('pseudo'); await A.click('#f-pseudo [type=submit]'); await dit(A, 'Profil lu'); await A.waitForTimeout(500); await A.photo('tableau');
  vu(/Testeur/.test(await A.innerText('#vue')) && await A.locator('#conseils article').count() === 4, 'tableau incomplet'); vu(await A.locator('#conseils .mx-suite li').count() > 3, 'pas de conseils');
  vu(await A.evaluate(() => memoire.lire('metiers-maxer', {})['foraging/moonglade'] === 1 && memoire.lire('collections', []).includes('v:essai') && memoire.lire('metiers', {}).farming.garden === '7'), 'pages mal remplies : ' + await A.evaluate(() => JSON.stringify([memoire.lire('metiers-maxer'), memoire.lire('collections'), memoire.lire('metiers')])));
  const avant = await A.innerText('#conseils'); await A.fill('#budget', '100k'); await A.press('#budget', 'Enter'); await A.waitForTimeout(200); vu(await A.innerText('#conseils') !== avant, 'budget sans effet');
  await A.selectOption('#choix', 'c'.repeat(32)); await dit(A, 'Profil lu'); vu(/Kiwi/.test(await A.innerText('#vue')), 'changement de profil'); await A.click('#lire'); await dit(A, 'Réessaie dans');
  await A.goto(SITE + '/metiers.html#foraging/maxer'); await A.waitForTimeout(1500); vu(await A.locator('#nav a:has-text("Mon parcours")').count() === 1, 'menu sans Mon parcours');

  // Second appareil : tout arrive, puis une case décochée d'un côté se décoche de l'autre.
  const B = await appareil('pc', 1280, 'dark'); await B.goto(SITE + '/parcours.html'); await B.waitForSelector('#f-entrer'); await B.photo('accueil');
  await B.fill('#mail', 'joueur@exemple.fr'); await B.fill('#passe', 'mauvais-passe'); await B.click('#f-entrer [type=submit]'); await dit(B, 'incorrect');
  await B.fill('#passe', PASSE); await B.click('#f-entrer [type=submit]'); await B.waitForSelector('#lire', { timeout: 15000 }); vu(await B.evaluate(() => memoire.lire('collections', []).includes('v:essai')), 'progression non reçue');
  await B.waitForTimeout(500); await B.evaluate(async () => { memoire.ecrire('collections', memoire.lire('collections', []).filter(x => x !== 'v:essai').concat('v:deux')); await Compte.envoyer(); });
  await A.goto(SITE + '/quetes.html'); await A.waitForFunction(() => typeof memoire === 'object' && memoire.lire('collections', []).includes('v:deux'), null, { timeout: 8000 }).catch(() => pb.push('synchronisation absente')); await A.waitForTimeout(1500); vu(!await A.evaluate(() => memoire.lire('collections', []).includes('v:essai')), 'case décochée revenue');
  await A.waitForTimeout(1000);
  // Les deux changent en même temps : réunion.
  await A.evaluate(() => memoire.ecrire('collections', [...memoire.lire('collections', []), 'v:a'])); await B.evaluate(async () => { await Compte.recevoir(); memoire.ecrire('collections', [...memoire.lire('collections', []), 'v:b']); await Compte.envoyer(); });
  vu(await A.evaluate(async () => { try { await Compte.envoyer(); return false; } catch (e) { await Compte.recevoir(); await Compte.envoyer(); return e.statut === 409; } }), 'conflit non vu'); vu(await A.evaluate(() => ['v:a', 'v:b', 'v:deux'].every(x => memoire.lire('collections', []).includes(x))), 'conflit mal réuni');

  // Sortie et suppression.
  await B.goto(SITE + '/parcours.html'); await B.waitForSelector('#reglages'); await B.waitForTimeout(800); await B.click('#lire'); await B.waitForTimeout(500); await B.click('#reglages summary'); await B.photo('tableau');
  await B.fill('#mail', 'joueur@exemple.fr'); await B.fill('#passe', PASSE); await B.click('#f-supprimer [type=submit]'); await dit(B, 'supprimé'); vu(b.prepare('SELECT count(*) n FROM comptes').get().n === 0, 'compte non supprimé');
  await A.goto(SITE + '/parcours.html'); await A.waitForSelector('#f-entrer'); vu(await A.evaluate(() => !memoire.lire('compte', null) && memoire.lire('collections', []).includes('v:a')), 'progression locale perdue');
  // En anglais : e-mail, création, profil lu, refus du serveur et suppression, sans un mot de français.
  const FRANCAIS = /[àâçèéêëîïôùû«»]|\b(les|des|une|pour|avec|dans|sur|ton|tes|est|sont|et|du|voir|prix|aucun)\b/i, E = await appareil('en', 390, 'light'), anglais = async o => { const t = (await E.evaluate(() => { const m = document.querySelector('main').cloneNode(true); return m.textContent + ' ' + [...m.querySelectorAll('[aria-label],[placeholder],[title]')].map(e => ['aria-label', 'placeholder', 'title'].map(a => e.getAttribute(a) || '').join(' ')).join(' '); })).replace(/\s+/g, ' '), i = t.search(FRANCAIS); if (i >= 0) pb.push(`en ${o} : reste du français « ${t.slice(Math.max(0, i - 50), i + 50)} »`); };
  await E.goto(SITE + '/en/parcours.html'); await E.waitForSelector('#f-lien'); await anglais('accueil'); await E.fill('#mail2', 'player@exemple.fr'); await E.click('#f-lien [type=submit]'); await dit(E, 'Sent.'); await anglais('lien');
  await E.goto('about:blank'); await E.goto(lien()); await E.waitForSelector('#f-passe'); vu(E.url().endsWith('/en/parcours.html'), 'lien anglais : ' + E.url()); await anglais('passe'); await E.fill('#mail', 'player@exemple.fr'); await E.fill('#passe', PASSE); await E.check('#age'); await E.click('#f-passe [type=submit]'); await dit(E, 'Your account is created');
  await anglais('pseudo'); await E.fill('#pseudo', 'testeur'); await E.click('#f-pseudo [type=submit]'); await dit(E, 'Profile read'); await E.waitForTimeout(500); await E.click('#reglages summary'); await anglais('tableau'); await E.photo('tableau'); vu(/did not give: .*pets|did not give: .*attributes/.test(await E.innerText('#vue')), 'en : manque absent');
  await E.click('#lire'); await dit(E, 'Try again in'); await anglais('refus'); await E.fill('#mail', 'player@exemple.fr'); await E.fill('#passe', 'mauvais-passe'); await E.click('#f-supprimer [type=submit]'); await dit(E, 'Wrong password'); await E.fill('#passe', PASSE); await E.click('#f-supprimer [type=submit]'); await dit(E, 'Your account is deleted');
  vu(!recus.some(x => x.includes(PASSE)), 'mot de passe envoyé en clair');
  await nav.close(); site.close(); api.close(); console.log(pb.length ? pb.join('\n') : 'Comptes OK'); process.exit(pb.length ? 1 : 0);
})().catch(e => { console.log(pb.join('\n'), e.message); process.exit(1); });
