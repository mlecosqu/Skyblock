// Serveur des comptes de Carnet SkyBlock (Cloudflare Workers + D1). Testé par tests/serveur.test.js.
// Secrets, à saisir chez l'hébergeur, jamais dans le dépôt : HYPIXEL (clé d'API), POIVRE (longue valeur au hasard), RESEND (envoi d'e-mails),
// ESSAI (adresses autorisées tant que OUVERT n'est pas « oui », séparées par des virgules).
// Mot de passe : l'offre gratuite ne laisse que 10 ms de calcul par demande. Le calcul lent (PBKDF2, 600 000 tours) est donc fait par le navigateur,
// qui n'envoie que son résultat ; le serveur le hache encore, avec un sel par compte et POIVRE. Ne pas changer POIVRE : tous les comptes seraient perdus.
const MIN = 60e3, JOUR = 864e5, SESSION = 60 * JOUR, LIEN = 60 * MIN, ATTENTE = 5 * MIN, INACTIF = 730 * JOUR, MAXI = 600000, COOKIE = '__Host-carnet';
const HEX = /^[0-9a-f]{64}$/, EMAIL = /^[^\s@<>"',;:\\]{1,64}@[^\s@<>"',;:\\]+\.[^\s@<>"',;:\\]{2,}$/, enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hasard = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const signer = async (cle, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(s)));
const pareil = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return d === 0; };
class Refus extends Error { constructor(statut, message, plus) { super(message); this.statut = statut; this.plus = plus; } }

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), chez = req.headers.get('Origin') === env.SITE;
    const tetes = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(chez ? { 'Access-Control-Allow-Origin': env.SITE, 'Access-Control-Allow-Credentials': 'true' } : {}) };
    const json = (o, statut = 200, plus = {}) => new Response(JSON.stringify(o), { status: statut, headers: { ...tetes, 'Content-Type': 'application/json; charset=utf-8', ...plus } });
    // Seul le site peut appeler le serveur : c'est aussi la protection contre les demandes forgées par un autre site.
    if (!chez) return json({ erreur: 'Origine refusée.' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...tetes, 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    try {
      for (const k of ['POIVRE', 'DB', 'SITE']) if (!env[k]) throw new Error('réglage absent : ' + k);
      const f = ROUTES[`${req.method} ${url.pathname}`];
      if (!f) throw new Refus(404, 'Adresse inconnue.');
      return await f({ req, env, ctx, url, json, tetes, t: Date.now(), db: (q, ...v) => env.DB.prepare(q).bind(...v) });
    } catch (e) {
      if (e instanceof Refus) return json({ erreur: e.message, ...e.plus }, e.statut);
      console.error(e.message);
      return json({ erreur: 'Le serveur a eu un problème. Réessaie dans un moment.' }, 500);
    }
  },
  async scheduled(_, env) {
    const t = Date.now(), q = (s, ...v) => env.DB.prepare(s).bind(...v);
    await env.DB.batch([
      q('DELETE FROM sessions WHERE fin < ?', t), q('DELETE FROM liens WHERE fin < ?', t), q('DELETE FROM essais WHERE fin < ?', t),
      q('DELETE FROM progression WHERE compte IN (SELECT id FROM comptes WHERE vu < ?)', t - INACTIF), q('DELETE FROM sessions WHERE compte IN (SELECT id FROM comptes WHERE vu < ?)', t - INACTIF), q('DELETE FROM comptes WHERE vu < ?', t - INACTIF),
    ]);
  },
};

// Corps JSON, petit, avec des champs texte seulement.
async function corps(c, max = 2000) {
  const s = await c.req.text();
  if (s.length > max) throw new Refus(413, 'Demande trop longue.');
  try { const j = JSON.parse(s); if (j && typeof j === 'object' && !Array.isArray(j)) return j; } catch { /* refusé plus bas */ }
  throw new Refus(400, 'Demande illisible.');
}
const empreinte = (c, email) => signer(c.env.POIVRE, 'email:' + email);
function adresse(x) { const e = typeof x === 'string' ? x.trim().toLowerCase() : ''; if (e.length > 254 || !EMAIL.test(e)) throw new Refus(400, "Cette adresse e-mail n'est pas valide."); return e; }
function cle(x) { if (typeof x !== 'string' || !HEX.test(x)) throw new Refus(400, 'Mot de passe illisible.'); return x; }
// Compte les essais par fenêtre de temps. L'adresse IP n'est gardée que sous forme d'empreinte, et effacée chaque jour.
async function limiter(c, quoi, max, duree) {
  const k = await signer(c.env.POIVRE, 'essai:' + quoi), r = await c.db('INSERT INTO essais (cle, nombre, fin) VALUES (?1, 1, ?2) ON CONFLICT (cle) DO UPDATE SET nombre = CASE WHEN fin < ?3 THEN 1 ELSE nombre + 1 END, fin = CASE WHEN fin < ?3 THEN ?2 ELSE fin END RETURNING nombre, fin', k, c.t + duree, c.t).first();
  if (r.nombre > max) throw new Refus(429, "Trop d'essais. Attends un peu avant de recommencer.", { attente: Math.ceil((r.fin - c.t) / 1000) });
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
  if (!r) throw new Refus(401, 'Connecte-toi pour continuer.');
  if (c.t - r.vu > JOUR) await c.db('UPDATE comptes SET vu = ? WHERE id = ?', c.t, r.id).run();
  return r;
}
async function verifier(c, compte, k) { return pareil(await signer(c.env.POIVRE, (compte?.sel || 'x'.repeat(64)) + cle(k)), compte?.passe || '0'.repeat(64)) && !!compte; }
async function envoyer(c, a, sujet, texte) {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + c.env.RESEND, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: c.env.EXPEDITEUR, to: [a], subject: sujet, text: texte }) });
  if (!r.ok) console.error('e-mail refusé : ' + r.status);
}
const compteDe = (c, e) => c.db('SELECT * FROM comptes WHERE email = ?', e).first();

async function preparer(c, e) {
  const h = await empreinte(c, e), existe = await compteDe(c, h), essai = (c.env.ESSAI || '').toLowerCase().split(',').map(x => x.trim()).includes(e);
  if (existe || essai || c.env.OUVERT === 'oui') {
    const j = hasard();
    await c.env.DB.batch([c.db('DELETE FROM liens WHERE email = ?', h), c.db('INSERT INTO liens (jeton, email, fin) VALUES (?, ?, ?)', await sha(j), h, c.t + LIEN)]);
    const lien = `${c.env.SITE}/parcours.html#lien=${j}`;
    await envoyer(c, e, existe ? 'Choisir un nouveau mot de passe' : 'Créer ton compte Carnet SkyBlock', `Bonjour,\n\n${existe ? 'Pour choisir un nouveau mot de passe' : 'Pour créer ton compte Carnet SkyBlock'}, ouvre ce lien dans l'heure :\n${lien}\n\nSi tu n'as rien demandé, ignore ce message : rien ne changera.\n\nCarnet SkyBlock, site de fan, ni affilié à Hypixel ou Mojang, ni approuvé par eux.`);
  }
}

const ROUTES = {
  'GET /etat': c => c.json({ ouvert: c.env.OUVERT === 'oui' }),

  // Création et mot de passe oublié : même demande, même réponse, pour ne pas révéler qui a un compte. On choisit le mot de passe après avoir ouvert le lien reçu.
  async 'POST /lien'(c) {
    const e = adresse((await corps(c)).email);
    await limiter(c, 'lien-ip:' + ip(c), 10, 60 * MIN); await limiter(c, 'lien:' + e, 3, 60 * MIN);
    // Après la réponse : le temps de réponse ne révèle rien non plus.
    c.ctx.waitUntil(preparer(c, e).catch(x => console.error(x.message)));
    return c.json({ ok: true });
  },
  async 'POST /lien/voir'(c) {
    const j = cle((await corps(c)).jeton); await limiter(c, 'voir:' + ip(c), 30, 15 * MIN);
    const l = await c.db('SELECT email FROM liens WHERE jeton = ? AND fin > ?', await sha(j), c.t).first();
    if (!l) throw new Refus(410, 'Ce lien a déjà servi ou a plus d\'une heure. Demande-en un autre.');
    return c.json({ nouveau: !await compteDe(c, l.email) });
  },
  async 'POST /passe'(c) {
    const b = await corps(c), j = await sha(cle(b.jeton)), e = await empreinte(c, adresse(b.email)), k = cle(b.cle); await limiter(c, 'passe:' + ip(c), 20, 15 * MIN);
    const l = await c.db('SELECT email FROM liens WHERE jeton = ? AND fin > ?', j, c.t).first();
    if (!l) throw new Refus(410, 'Ce lien a déjà servi ou a plus d\'une heure. Demande-en un autre.');
    if (!pareil(l.email, e)) throw new Refus(400, "Ce n'est pas l'adresse qui a reçu le lien.");
    const existe = await compteDe(c, e), id = existe?.id || crypto.randomUUID(), sel = hasard(), passe = await signer(c.env.POIVRE, sel + k);
    if (!existe && b.age !== true) throw new Refus(400, 'Confirme ton âge ou l\'accord de tes parents pour créer un compte.');
    // Le lien est retiré d'abord : deux demandes en même temps ne peuvent pas s'en servir toutes les deux.
    if (!await c.db('DELETE FROM liens WHERE jeton = ? RETURNING jeton', j).first()) throw new Refus(410, 'Ce lien a déjà servi.');
    if (existe) await c.env.DB.batch([c.db('UPDATE comptes SET sel = ?, passe = ? WHERE id = ?', sel, passe, id), c.db('DELETE FROM sessions WHERE compte = ?', id)]);
    else await c.db('INSERT INTO comptes (id, email, sel, passe, cree, vu) VALUES (?, ?, ?, ?, ?, ?)', id, e, sel, passe, c.t, c.t).run();
    return ouvrir(c, id, { nouveau: !existe });
  },
  async 'POST /entrer'(c) {
    const b = await corps(c), a = adresse(b.email); cle(b.cle);
    await limiter(c, 'entrer-ip:' + ip(c), 30, 15 * MIN); await limiter(c, 'entrer:' + a, 10, 15 * MIN);
    const r = await compteDe(c, await empreinte(c, a));
    if (!await verifier(c, r, b.cle)) throw new Refus(401, 'Adresse ou mot de passe incorrect.');
    return ouvrir(c, r.id);
  },
  async 'POST /sortir'(c) {
    const j = jeton(c); if (j) await c.db('DELETE FROM sessions WHERE jeton = ?', await sha(j)).run();
    return c.json({ ok: true }, 200, biscuit('', 0));
  },
  async 'POST /sortir-partout'(c) { const r = await moi(c); await c.db('DELETE FROM sessions WHERE compte = ?', r.id).run(); return c.json({ ok: true }, 200, biscuit('', 0)); },
  async 'POST /supprimer'(c) {
    const r = await moi(c), b = await corps(c); await limiter(c, 'supprimer:' + r.id, 10, 15 * MIN);
    if (!await verifier(c, r, b.cle)) throw new Refus(403, 'Mot de passe incorrect.');
    await c.env.DB.batch([c.db('DELETE FROM progression WHERE compte = ?', r.id), c.db('DELETE FROM sessions WHERE compte = ?', r.id), c.db('DELETE FROM liens WHERE email = ?', r.email), c.db('DELETE FROM comptes WHERE id = ?', r.id)]);
    return c.json({ ok: true }, 200, biscuit('', 0));
  },
  async 'GET /moi'(c) { const r = await moi(c), p = await c.db('SELECT version, maj FROM progression WHERE compte = ?', r.id).first(); return c.json({ cree: r.cree, uuid: r.uuid, pseudo: r.pseudo, version: p?.version || 0, maj: p?.maj || null }); },
  async 'POST /minecraft'(c) {
    const r = await moi(c), b = await corps(c), u = b.uuid === null ? null : String(b.uuid).replace(/-/g, '').toLowerCase();
    if (u !== null && (!/^[0-9a-f]{32}$/.test(u) || !/^\w{1,16}$/.test(b.pseudo))) throw new Refus(400, 'Pseudo illisible.');
    await limiter(c, 'minecraft:' + r.id, 10, 60 * MIN);
    await c.db('UPDATE comptes SET uuid = ?, pseudo = ? WHERE id = ?', u, u && b.pseudo, r.id).run();
    return c.json({ ok: true });
  },
  // Profil Hypixel : une lecture toutes les cinq minutes au plus, seulement à la demande du joueur, comme le veut la politique de l'API.
  // La réponse traverse le serveur sans être lue ni gardée : la lire dépasserait les 10 ms de calcul.
  'GET /profil': c => hypixel(c, 'lu', r => 'profiles?uuid=' + r.uuid),
  'GET /garden': c => hypixel(c, 'lu_garden', () => { const p = c.url.searchParams.get('profil') || ''; if (!/^[0-9a-f-]{32,36}$/.test(p)) throw new Refus(400, 'Profil illisible.'); return 'garden?profile=' + p; }),
  async 'GET /progression'(c) {
    const r = await moi(c), p = await c.db('SELECT version, maj, corps FROM progression WHERE compte = ?', r.id).first();
    return c.json({ version: p?.version || 0, maj: p?.maj || null, corps: p?.corps || null });
  },
  // version : celle que l'appareil a lue. Si un autre appareil a écrit entre-temps, on refuse et l'appareil fusionne.
  async 'PUT /progression'(c) {
    const r = await moi(c), v = Number(c.url.searchParams.get('version')), s = await c.req.text();
    if (!Number.isInteger(v) || v < 0) throw new Refus(400, 'Version illisible.');
    if (s.length > MAXI) throw new Refus(413, 'Ta progression est trop grosse pour être gardée.');
    if (!s.startsWith('{"carnet":1,')) throw new Refus(400, 'Progression illisible.');
    await limiter(c, 'progression:' + r.id, 120, 60 * MIN);
    const x = await c.db('INSERT INTO progression (compte, version, maj, corps) SELECT ?1, 1, ?2, ?3 WHERE ?4 = 0 OR EXISTS (SELECT 1 FROM progression WHERE compte = ?1) ON CONFLICT (compte) DO UPDATE SET version = version + 1, maj = ?2, corps = ?3 WHERE version = ?4 RETURNING version', r.id, c.t, s, v).first();
    if (!x) throw new Refus(409, 'Un autre appareil a enregistré entre-temps.');
    return c.json({ version: x.version });
  },
};
async function hypixel(c, champ, chemin) {
  const r = await moi(c);
  if (!r.uuid) throw new Refus(400, 'Associe d\'abord ton pseudo Minecraft.');
  if (!c.env.HYPIXEL) throw new Refus(503, "La lecture des profils n'est pas encore branchée.");
  const adr = chemin(r), pris = await c.db(`UPDATE comptes SET ${champ} = ?1 WHERE id = ?2 AND ${champ} <= ?3 RETURNING id`, c.t, r.id, c.t - ATTENTE).first();
  if (!pris) throw new Refus(429, 'Ton profil vient d\'être lu.', { attente: Math.ceil((r[champ] + ATTENTE - c.t) / 1000) });
  let x; try { x = await fetch('https://api.hypixel.net/v2/skyblock/' + adr, { headers: { 'API-Key': c.env.HYPIXEL }, signal: AbortSignal.timeout(15000) }); } catch { x = null; }
  if (!x?.ok) {
    await c.db(`UPDATE comptes SET ${champ} = ? WHERE id = ?`, c.t - ATTENTE + 30e3, r.id).run(); // nouvel essai possible dans 30 secondes
    console.error('Hypixel : ' + (x?.status ?? 'injoignable'));
    throw new Refus(502, x?.status === 429 ? "L'API d'Hypixel est très demandée. Réessaie dans une minute." : "L'API d'Hypixel ne répond pas. Réessaie dans un moment.");
  }
  return new Response(x.body, { headers: { ...c.tetes, 'Content-Type': 'application/json; charset=utf-8' } });
}
