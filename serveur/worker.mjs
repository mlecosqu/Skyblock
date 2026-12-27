// Serveur des comptes de SkyMentor (Cloudflare Workers + D1). Testé par tests/serveur.test.js.
// Secrets, à saisir chez l'hébergeur, jamais dans le dépôt : HYPIXEL (clé d'API), POIVRE (longue valeur au hasard), RESEND (envoi d'e-mails),
// AVIS (adresse qui reçoit les messages des joueurs ; sans elle, ils sont seulement gardés dans la base), ESSAI (adresses autorisées tant que OUVERT n'est pas « oui », séparées par des virgules).
// Mot de passe : l'offre gratuite ne laisse que 10 ms de calcul par demande. Le calcul lent (PBKDF2, 600 000 tours) est donc fait par le navigateur,
// qui n'envoie que son résultat ; le serveur le hache encore, avec un sel par compte et POIVRE. Ne pas changer POIVRE : tous les comptes seraient perdus.
const MIN = 60e3, JOUR = 864e5, SESSION = 60 * JOUR, LIEN = 60 * MIN, ATTENTE = 5 * MIN, INACTIF = 730 * JOUR, AVIS_GARDE = 365 * JOUR, MAXI = 600000, COOKIE = '__Host-carnet';
const HEX = /^[0-9a-f]{64}$/, EMAIL = /^[^\s@<>"',;:\\]{1,64}@[^\s@<>"',;:\\]+\.[^\s@<>"',;:\\]{2,}$/, enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hasard = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const signer = async (cle, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(s)));
const pareil = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return d === 0; };
// Tout message part en français (erreur) et en anglais (error) : la page choisit.
class Refus extends Error { constructor(statut, message, anglais, plus) { super(message); this.statut = statut; this.plus = { error: anglais, ...plus }; } }

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), chez = req.headers.get('Origin') === env.SITE;
    const tetes = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(chez ? { 'Access-Control-Allow-Origin': env.SITE, 'Access-Control-Allow-Credentials': 'true' } : {}) };
    const json = (o, statut = 200, plus = {}) => new Response(JSON.stringify(o), { status: statut, headers: { ...tetes, 'Content-Type': 'application/json; charset=utf-8', ...plus } });
    // Seul le site peut appeler le serveur : c'est aussi la protection contre les demandes forgées par un autre site.
    if (!chez) return json({ erreur: 'Origine refusée.', error: 'Origin refused.' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...tetes, 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    try {
      for (const k of ['POIVRE', 'DB', 'SITE']) if (!env[k]) throw new Error('réglage absent : ' + k);
      const f = ROUTES[`${req.method} ${url.pathname}`];
      if (!f) throw new Refus(404, 'Adresse inconnue.', 'Unknown address.');
      return await f({ req, env, ctx, url, json, tetes, t: Date.now(), db: (q, ...v) => env.DB.prepare(q).bind(...v) });
    } catch (e) {
      if (e instanceof Refus) return json({ erreur: e.message, ...e.plus }, e.statut);
      console.error(e.message);
      return json({ erreur: 'Le serveur a eu un problème. Réessaie dans un moment.', error: 'The server had a problem. Try again in a moment.' }, 500);
    }
  },
  async scheduled(_, env) {
    const t = Date.now(), q = (s, ...v) => env.DB.prepare(s).bind(...v);
    await env.DB.batch([
      q('DELETE FROM sessions WHERE fin < ?', t), q('DELETE FROM liens WHERE fin < ?', t), q('DELETE FROM essais WHERE fin < ?', t),
      q('DELETE FROM progression WHERE compte IN (SELECT id FROM comptes WHERE vu < ?)', t - INACTIF), q('DELETE FROM sessions WHERE compte IN (SELECT id FROM comptes WHERE vu < ?)', t - INACTIF), q('DELETE FROM comptes WHERE vu < ?', t - INACTIF),
    ]);
    await env.DB.batch([q(TABLE_AVIS), q('DELETE FROM avis WHERE cree < ?', t - AVIS_GARDE)]);
  },
};

// Corps JSON, petit, avec des champs texte seulement.
async function corps(c, max = 2000) {
  const s = await c.req.text();
  if (s.length > max) throw new Refus(413, 'Demande trop longue.', 'Request too long.');
  try { const j = JSON.parse(s); if (j && typeof j === 'object' && !Array.isArray(j)) return j; } catch { /* refusé plus bas */ }
  throw new Refus(400, 'Demande illisible.', 'The request cannot be read.');
}
const empreinte = (c, email) => signer(c.env.POIVRE, 'email:' + email);
function adresse(x) { const e = typeof x === 'string' ? x.trim().toLowerCase() : ''; if (e.length > 254 || !EMAIL.test(e)) throw new Refus(400, "Cette adresse e-mail n'est pas valide.", 'This email address is not valid.'); return e; }
function cle(x) { if (typeof x !== 'string' || !HEX.test(x)) throw new Refus(400, 'Mot de passe illisible.', 'The password cannot be read.'); return x; }
// Compte les essais par fenêtre de temps. L'adresse IP n'est gardée que sous forme d'empreinte, et effacée chaque jour.
async function limiter(c, quoi, max, duree) {
  const k = await signer(c.env.POIVRE, 'essai:' + quoi), r = await c.db('INSERT INTO essais (cle, nombre, fin) VALUES (?1, 1, ?2) ON CONFLICT (cle) DO UPDATE SET nombre = CASE WHEN fin < ?3 THEN 1 ELSE nombre + 1 END, fin = CASE WHEN fin < ?3 THEN ?2 ELSE fin END RETURNING nombre, fin', k, c.t + duree, c.t).first();
  if (r.nombre > max) throw new Refus(429, "Trop d'essais. Attends un peu avant de recommencer.", 'Too many attempts. Wait a little before trying again.', { attente: Math.ceil((r.fin - c.t) / 1000) });
}
const ip = c => c.req.headers.get('CF-Connecting-IP') || '?';
const biscuit = (v, age) => ({ 'Set-Cookie': `${COOKIE}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax` });
async function ouvrir(c, compte, plus = {}) {
  const j = hasard();
  await c.env.DB.batch([c.db('INSERT INTO sessions (jeton, compte, fin) VALUES (?, ?, ?)', await sha(j), compte, c.t + SESSION), c.db('UPDATE comptes SET vu = ? WHERE id = ?', c.t, compte)]);
  return c.json({ ok: true, ...plus }, 200, biscuit(j, SESSION / 1000));
}
const jeton = c => (c.req.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-carnet=([0-9a-f]{64})(?:;|$)/)?.[1];
async function moi(c) {
  const j = jeton(c), r = j && await c.db('SELECT c.*, s.fin AS session_fin FROM sessions s JOIN comptes c ON c.id = s.compte WHERE s.jeton = ? AND s.fin > ?', await sha(j), c.t).first();
  if (!r) throw new Refus(401, 'Connecte-toi pour continuer.', 'Log in to continue.');
  if (c.t - r.vu > JOUR) await c.db('UPDATE comptes SET vu = ? WHERE id = ?', c.t, r.id).run();
  return r;
}
async function verifier(c, compte, k) { return pareil(await signer(c.env.POIVRE, (compte?.sel || 'x'.repeat(64)) + cle(k)), compte?.passe || '0'.repeat(64)) && !!compte; }
async function envoyer(c, a, sujet, texte) {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + c.env.RESEND, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: c.env.EXPEDITEUR, to: [a], subject: sujet, text: texte }) });
  if (!r.ok) console.error('e-mail refusé : ' + r.status);
}
const compteDe = (c, e) => c.db('SELECT * FROM comptes WHERE email = ?', e).first();

// Le message reçu et la page ouverte sont dans la langue de la page d'où vient la demande. Mêmes dossiers que DOSSIERS (assets/langue.js).
const COURRIER = {
  fr: { page: '/fr/parcours.html', sujet: ['Créer ton compte SkyMentor', 'Choisir un nouveau mot de passe'], debut: ['Pour créer ton compte SkyMentor', 'Pour choisir un nouveau mot de passe'], texte: (d, l) => `Bonjour,\n\n${d}, ouvre ce lien dans l'heure :\n${l}\n\nSi tu n'as rien demandé, ignore ce message : rien ne changera.\n\nSkyMentor, site de fan, ni affilié à Hypixel ou Mojang, ni approuvé par eux.` },
  en: { page: '/parcours.html', sujet: ['Create your SkyMentor account', 'Choose a new password'], debut: ['To create your SkyMentor account', 'To choose a new password'], texte: (d, l) => `Hello,\n\n${d}, open this link within the hour:\n${l}\n\nIf you did not ask for this, ignore this message: nothing will change.\n\nSkyMentor, a fan site, not affiliated with or endorsed by Hypixel or Mojang.` },
};
async function preparer(c, e, langue) {
  const h = await empreinte(c, e), existe = await compteDe(c, h), essai = (c.env.ESSAI || '').toLowerCase().split(',').map(x => x.trim()).includes(e);
  if (existe || essai || c.env.OUVERT === 'oui') {
    const j = hasard();
    await c.env.DB.batch([c.db('DELETE FROM liens WHERE email = ?', h), c.db('INSERT INTO liens (jeton, email, fin) VALUES (?, ?, ?)', await sha(j), h, c.t + LIEN)]);
    const m = COURRIER[langue], n = existe ? 1 : 0;
    await envoyer(c, e, m.sujet[n], m.texte(m.debut[n], `${c.env.SITE}${m.page}#lien=${j}`));
  }
}

// Messages des joueurs (avis.html). La table est créée ici aussi : la base existait avant elle.
const TABLE_AVIS = 'CREATE TABLE IF NOT EXISTS avis (id INTEGER PRIMARY KEY, cree INTEGER NOT NULL, genre TEXT NOT NULL, langue TEXT NOT NULL, page TEXT NOT NULL, message TEXT NOT NULL)';
const GENRES = { idee: 'Idée', erreur: 'Erreur', panne: 'Panne', autre: 'Autre' };
// Au plus 20 e-mails par jour : l'offre gratuite en donne 100, dont 75 pour les comptes. Les messages suivants restent dans la base.
async function prevenir(c, m) {
  if (!c.env.AVIS) return;
  try { await limiter(c, 'avis-courrier', 20, JOUR); } catch (e) { if (e instanceof Refus) return; throw e; }
  await envoyer(c, c.env.AVIS.trim(), `SkyMentor, ${GENRES[m.genre].toLowerCase()} : ${m.message.replace(/\s+/g, ' ').slice(0, 60)}`, `${GENRES[m.genre]}, page ${m.page || 'non précisée'}, site en ${m.langue === 'fr' ? 'français' : 'anglais'}\n\n${m.message}\n\n---\nÉcrit par un visiteur anonyme : méfie-toi des liens.`);
}

const ROUTES = {
  'GET /etat': c => c.json({ ouvert: c.env.OUVERT === 'oui' }),

  // Sans compte, et jamais relié à un compte. piege : champ invisible, rempli seulement par les robots.
  async 'POST /avis'(c) {
    const b = await corps(c, 8000), propre = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n) : '';
    const m = { genre: Object.hasOwn(GENRES, b.genre) ? b.genre : 'autre', langue: b.langue === 'fr' ? 'fr' : 'en', page: propre(b.page, 200).replace(/\n/g, ' '), message: propre(b.message, 2001) };
    if (m.message.length < 10) throw new Refus(400, 'Ton message est trop court. Donne un peu plus de détails.', 'Your message is too short. Please add a few details.');
    if (m.message.length > 2000) throw new Refus(413, 'Ton message est trop long : 2 000 caractères au plus.', 'Your message is too long: 2,000 characters at most.');
    if (b.piege) return c.json({ ok: true });
    await limiter(c, 'avis:' + ip(c), 5, 60 * MIN); await limiter(c, 'avis-tous', 500, JOUR);
    await c.env.DB.batch([c.db(TABLE_AVIS), c.db('INSERT INTO avis (cree, genre, langue, page, message) VALUES (?, ?, ?, ?, ?)', c.t, m.genre, m.langue, m.page, m.message)]);
    c.ctx.waitUntil(prevenir(c, m).catch(x => console.error(x.message)));
    return c.json({ ok: true });
  },

  // Création et mot de passe oublié : même demande, même réponse, pour ne pas révéler qui a un compte. On choisit le mot de passe après avoir ouvert le lien reçu.
  async 'POST /lien'(c) {
    const b = await corps(c), e = adresse(b.email);
    await limiter(c, 'lien-ip:' + ip(c), 10, 60 * MIN); await limiter(c, 'lien:' + e, 3, 60 * MIN);
    // Offre gratuite d'e-mails : 100 par jour. Au-delà de 75 liens, le dire vaut mieux que promettre un message qui ne partira pas.
    if (c.env.OUVERT === 'oui') try { await limiter(c, 'lien-jour', 75, JOUR); } catch (x) { if (x instanceof Refus) { console.error('plafond de liens atteint'); throw new Refus(429, "Le site a envoyé tous ses e-mails de la journée. Reviens demain. Si tu as déjà un compte, tu peux toujours te connecter.", 'The site has sent all its emails for today. Come back tomorrow. If you already have an account, you can still log in.'); } throw x; }
    // Après la réponse : le temps de réponse ne révèle rien non plus.
    c.ctx.waitUntil(preparer(c, e, b.langue === 'fr' ? 'fr' : 'en').catch(x => console.error(x.message)));
    return c.json({ ok: true });
  },
  async 'POST /lien/voir'(c) {
    const j = cle((await corps(c)).jeton); await limiter(c, 'voir:' + ip(c), 30, 15 * MIN);
    const l = await c.db('SELECT email FROM liens WHERE jeton = ? AND fin > ?', await sha(j), c.t).first();
    if (!l) throw new Refus(410, 'Ce lien a déjà servi ou a plus d\'une heure. Demande-en un autre.', 'This link was already used or is more than an hour old. Ask for a new one.');
    return c.json({ nouveau: !await compteDe(c, l.email) });
  },
  async 'POST /passe'(c) {
    const b = await corps(c), j = await sha(cle(b.jeton)), e = await empreinte(c, adresse(b.email)), k = cle(b.cle); await limiter(c, 'passe:' + ip(c), 20, 15 * MIN);
    const l = await c.db('SELECT email FROM liens WHERE jeton = ? AND fin > ?', j, c.t).first();
    if (!l) throw new Refus(410, 'Ce lien a déjà servi ou a plus d\'une heure. Demande-en un autre.', 'This link was already used or is more than an hour old. Ask for a new one.');
    if (!pareil(l.email, e)) throw new Refus(400, "Ce n'est pas l'adresse qui a reçu le lien.", 'This is not the address that received the link.');
    const existe = await compteDe(c, e), id = existe?.id || crypto.randomUUID(), sel = hasard(), passe = await signer(c.env.POIVRE, sel + k);
    if (!existe && b.age !== true) throw new Refus(400, 'Confirme ton âge ou l\'accord de tes parents pour créer un compte.', "Confirm your age or your parents' consent to create an account.");
    // Le lien est retiré d'abord : deux demandes en même temps ne peuvent pas s'en servir toutes les deux.
    if (!await c.db('DELETE FROM liens WHERE jeton = ? RETURNING jeton', j).first()) throw new Refus(410, 'Ce lien a déjà servi.', 'This link was already used.');
    if (existe) await c.env.DB.batch([c.db('UPDATE comptes SET sel = ?, passe = ? WHERE id = ?', sel, passe, id), c.db('DELETE FROM sessions WHERE compte = ?', id)]);
    else await c.db('INSERT INTO comptes (id, email, sel, passe, cree, vu) VALUES (?, ?, ?, ?, ?, ?)', id, e, sel, passe, c.t, c.t).run();
    return ouvrir(c, id, { nouveau: !existe });
  },
  async 'POST /entrer'(c) {
    const b = await corps(c), a = adresse(b.email); cle(b.cle);
    await limiter(c, 'entrer-ip:' + ip(c), 30, 15 * MIN); await limiter(c, 'entrer:' + a, 10, 15 * MIN);
    const r = await compteDe(c, await empreinte(c, a));
    if (!await verifier(c, r, b.cle)) throw new Refus(401, 'Adresse ou mot de passe incorrect.', 'Wrong address or password.');
    return ouvrir(c, r.id);
  },
  async 'POST /sortir'(c) {
    const j = jeton(c); if (j) await c.db('DELETE FROM sessions WHERE jeton = ?', await sha(j)).run();
    return c.json({ ok: true }, 200, biscuit('', 0));
  },
  async 'POST /sortir-partout'(c) { const r = await moi(c); await c.db('DELETE FROM sessions WHERE compte = ?', r.id).run(); return c.json({ ok: true }, 200, biscuit('', 0)); },
  async 'POST /supprimer'(c) {
    const r = await moi(c), b = await corps(c); await limiter(c, 'supprimer:' + r.id, 10, 15 * MIN);
    if (!await verifier(c, r, b.cle)) throw new Refus(403, 'Mot de passe incorrect.', 'Wrong password.');
    await c.env.DB.batch([c.db('DELETE FROM progression WHERE compte = ?', r.id), c.db('DELETE FROM sessions WHERE compte = ?', r.id), c.db('DELETE FROM liens WHERE email = ?', r.email), c.db('DELETE FROM comptes WHERE id = ?', r.id)]);
    return c.json({ ok: true }, 200, biscuit('', 0));
  },
  async 'GET /moi'(c) { const r = await moi(c), p = await c.db('SELECT version, maj FROM progression WHERE compte = ?', r.id).first(); return c.json({ cree: r.cree, uuid: r.uuid, pseudo: r.pseudo, version: p?.version || 0, maj: p?.maj || null }); },
  async 'POST /minecraft'(c) {
    const r = await moi(c), b = await corps(c), u = b.uuid === null ? null : String(b.uuid).replace(/-/g, '').toLowerCase();
    if (u !== null && (!/^[0-9a-f]{32}$/.test(u) || !/^\w{1,16}$/.test(b.pseudo))) throw new Refus(400, 'Pseudo illisible.', 'The username cannot be read.');
    await limiter(c, 'minecraft:' + r.id, 10, 60 * MIN);
    await c.db('UPDATE comptes SET uuid = ?, pseudo = ? WHERE id = ?', u, u && b.pseudo, r.id).run();
    return c.json({ ok: true });
  },
  // Profil Hypixel : une lecture toutes les cinq minutes au plus, seulement à la demande du joueur, comme le veut la politique de l'API.
  // La réponse traverse le serveur sans être lue ni gardée : la lire dépasserait les 10 ms de calcul.
  'GET /profil': c => hypixel(c, 'lu', r => 'profiles?uuid=' + r.uuid),
  'GET /garden': c => hypixel(c, 'lu_garden', () => 'garden?profile=' + profilDemande(c)),
  'GET /musee': c => hypixel(c, null, () => 'museum?profile=' + profilDemande(c)),
  async 'GET /progression'(c) {
    const r = await moi(c), p = await c.db('SELECT version, maj, corps FROM progression WHERE compte = ?', r.id).first();
    return c.json({ version: p?.version || 0, maj: p?.maj || null, corps: p?.corps || null });
  },
  // version : celle que l'appareil a lue. Si un autre appareil a écrit entre-temps, on refuse et l'appareil fusionne.
  async 'PUT /progression'(c) {
    const r = await moi(c), v = Number(c.url.searchParams.get('version')), s = await c.req.text();
    if (!Number.isInteger(v) || v < 0) throw new Refus(400, 'Version illisible.', 'The version cannot be read.');
    if (s.length > MAXI) throw new Refus(413, 'Ta progression est trop grosse pour être gardée.', 'Your progress is too big to be stored.');
    if (!s.startsWith('{"carnet":1,')) throw new Refus(400, 'Progression illisible.', 'The progress cannot be read.');
    await limiter(c, 'progression:' + r.id, 120, 60 * MIN);
    const x = await c.db('INSERT INTO progression (compte, version, maj, corps) SELECT ?1, 1, ?2, ?3 WHERE ?4 = 0 OR EXISTS (SELECT 1 FROM progression WHERE compte = ?1) ON CONFLICT (compte) DO UPDATE SET version = version + 1, maj = ?2, corps = ?3 WHERE version = ?4 RETURNING version', r.id, c.t, s, v).first();
    if (!x) throw new Refus(409, 'Un autre appareil a enregistré entre-temps.', 'Another device saved in the meantime.');
    return c.json({ version: x.version });
  },
};
const profilDemande = c => { const p = c.url.searchParams.get('profil') || ''; if (!/^[0-9a-f-]{32,36}$/.test(p)) throw new Refus(400, 'Profil illisible.', 'The profile cannot be read.'); return p; };
// champ : colonne de la dernière lecture. Le musée est venu après la base : son délai est tenu dans « essais ».
async function hypixel(c, champ, chemin) {
  const r = await moi(c);
  if (!r.uuid) throw new Refus(400, 'Associe d\'abord ton pseudo Minecraft.', 'Link your Minecraft username first.');
  const cleApi = (c.env.HYPIXEL || '').trim();
  if (!cleApi) throw new Refus(503, "La lecture des profils n'est pas encore branchée.", 'Reading profiles is not set up yet.');
  const adr = chemin(r); if (!champ) await limiter(c, 'musee:' + r.id, 1, ATTENTE);
  const pris = !champ || await c.db(`UPDATE comptes SET ${champ} = ?1 WHERE id = ?2 AND ${champ} <= ?3 RETURNING id`, c.t, r.id, c.t - ATTENTE).first();
  if (!pris) throw new Refus(429, 'Ton profil vient d\'être lu.', 'Your profile was just read.', { attente: Math.ceil((r[champ] + ATTENTE - c.t) / 1000) });
  let x; try { x = await fetch('https://api.hypixel.net/v2/skyblock/' + adr, { headers: { 'API-Key': cleApi, 'User-Agent': 'SkyMentor (https://skymentor.app)' }, signal: AbortSignal.timeout(15000) }); } catch (e) { console.error('Hypixel : ' + e.name); x = null; }
  if (!x?.ok) {
    // Nouvel essai possible dans 30 secondes.
    if (champ) await c.db(`UPDATE comptes SET ${champ} = ? WHERE id = ?`, c.t - ATTENTE + 30e3, r.id).run(); else await c.db('UPDATE essais SET fin = ? WHERE cle = ?', c.t + 30e3, await signer(c.env.POIVRE, 'essai:musee:' + r.id)).run();
    console.error('Hypixel : ' + (x ? x.status + ' ' + (await x.text().catch(() => '')).slice(0, 200) : 'injoignable'));
    throw new Refus(502, ...(x?.status === 429 ? ["L'API d'Hypixel est très demandée. Réessaie dans une minute.", 'The Hypixel API is very busy. Try again in a minute.'] : x?.status === 403 ? ["Hypixel refuse la clé du site. Ce n'est pas ta faute : c'est à nous de la corriger.", 'Hypixel rejects the key of this site. This is on us to fix, not on you.'] : [`L'API d'Hypixel ne répond pas (${x?.status ?? 'aucune réponse'}). Réessaie dans un moment.`, `The Hypixel API is not responding (${x?.status ?? 'no answer'}). Try again in a moment.`]));
  }
  return new Response(x.body, { headers: { ...c.tetes, 'Content-Type': 'application/json; charset=utf-8' } });
}
