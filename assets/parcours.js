// Page « Mon parcours » : compte, lecture du profil Hypixel et prochains changements conseillés.
(async () => {
  const vue = $('vue'), METIERS = { foraging: 'Foraging', farming: 'Farming', mining: 'Mining', fishing: 'Fishing' };
  const dire = (t = '', mal) => { $('dire').textContent = t; $('dire').className = mal ? 'alerte' : ''; }, minutes = s => s > 90 ? `${Math.ceil(s / 60)} minutes` : `${Math.max(1, Math.ceil(s))} ${L('secondes', 'seconds')}`;
  const champMail = v => `<label>${L('Adresse e-mail', 'Email address')}<input id="mail" type="email" autocomplete="username" required maxlength="254" value="${esc(v || '')}"></label>`;
  const champPasse = (n, l = L('Mot de passe', 'Password')) => `<label>${l}<span class="p-passe"><input id="passe" type="password" autocomplete="${n ? 'new' : 'current'}-password" required ${n ? 'minlength="10"' : ''} maxlength="200"><button type="button" data-voir aria-pressed="false">${L('Voir', 'Show')}</button></span></label>`;
  // Ce que Hypixel n'a pas donné est noté en français dans le profil gardé ; traduit seulement à l'affichage.
  const MANQUE = { 'niveaux de métier': 'Skill levels', 'Heart of the Mountain et Heart of the Forest': 'Heart of the Mountain and Heart of the Forest', attributs: 'attributes', familiers: 'pets', inventaire: 'inventory', armure: 'armor', équipement: 'equipment', 'coffre personnel': 'personal vault', 'garde-robe': 'wardrobe', accessoires: 'accessories', 'sac de pêche': 'fishing bag', 'sac à dos': 'backpack', tenues: 'loadouts', 'trousse à outils': 'toolkit', "sac d'accessoires": 'accessory bag', 'minions fabriqués': 'crafted minions', musée: 'museum' };
  // Les données et les calculs pèsent dix fois la page : chargés seulement une fois connecté. L'ordre compte.
  const OUTILS = ['data/jeu.js', 'data/prix.js', 'data/flips.js', 'data/hdv.js', 'data/collections.js', 'data/collections-textes.js', 'data/pnj.js', 'data/quetes.js', 'data/voyages.js', 'data/chapitres.js', 'data/rift.js', 'data/repetables.js', 'data/paliers.js', 'data/metiers.js', 'data/arbres.js', 'data/maxer.js', 'data/donjons.js', 'data/accessoires.js', 'data/slayers.js', 'data/bestiaire.js', 'data/stats.js', 'data/frappe.js', 'data/mes-stats.js', 'data/attributs.js', 'data/minions.js', 'data/icones.js', 'assets/calc.js', 'assets/objets.js', 'assets/moyens.js', 'assets/hdv.js', 'assets/maxer-calc.js', 'assets/minions-calc.js', 'assets/profil.js', 'assets/bestiaire-calc.js', 'assets/mes-stats-calc.js', 'assets/spots-calc.js', 'assets/quetes-profil.js', 'assets/collections-calc.js', 'assets/niveau-calc.js', 'assets/plan-calc.js', 'assets/plan.js'];
  let M, C, prets = null;
  const outils = () => prets ||= Promise.all(OUTILS.map(injecter)).then(() => {
    M = window.MAXER; C = MaxerCalc; Prix.p ??= window.PRIX.p; Prix.t ??= window.PRIX.t;
    Prix.suivre(() => { $('releve').hidden = !(moi?.uuid && garde); Moyens.vider(); if (moi?.uuid && garde && $('reglages') && !vue.contains(document.activeElement)) { const o = $('reglages').open; tableau(); $('reglages').open = o; } });
  }, () => { prets = null; throw new Error(L('Le chargement a échoué. Vérifie ta connexion, puis recharge la page.', 'Loading failed. Check your connection, then reload the page.')); });
  // À augmenter quand la lecture du profil change : les profils déjà gardés sont alors relus à l'ouverture.
  const LECTURE = 7;
  let moi = null, garde = memoire.lire('profil', null), choix = [], brut = null, lecture = null;

  if (!SERVEUR) { vue.innerHTML = `<p>${L('Bientôt, tu pourras créer un compte, associer ton pseudo Minecraft et voir ici quoi changer dans ton stuff. Les comptes ne sont pas encore ouverts.', 'Soon, you will be able to create an account, link your Minecraft username and see here what to change in your gear. Accounts are not open yet.')}</p><p>${L('En attendant, coche ce que tu as dans', 'Until then, check what you have in')} <a href="metiers.html#foraging/maxer">${L('Tout maxer', 'Max everything')}</a>${L(' : la page trouve déjà ton prochain achat utile.', ': the page already finds your next useful purchase.')}</p>`; return; }
  if (memoire.lire('compte', null)) outils().catch(() => {});
  await injecter('assets/synchro.js');

  // Lance une action une seule fois à la fois, et dit ce qui ne va pas.
  async function agir(bouton, texte, f) {
    const avant = bouton?.textContent; if (bouton) { if (bouton.disabled) return; bouton.disabled = true; bouton.textContent = texte; } dire();
    try { await f(); } catch (e) { if (e.statut === 401 && moi) { moi = null; Compte.noter(null); accueil(); dire(L('Ta session est finie. Connecte-toi à nouveau.', 'Your session has ended. Log in again.'), true); } else dire(e.message + (e.attente ? L(` Réessaie dans ${minutes(e.attente)}.`, ` Try again in ${minutes(e.attente)}.`) : ''), true); }
    finally { if (bouton?.isConnected) { bouton.disabled = false; bouton.textContent = avant; } }
  }
  const formulaire = (id, f) => { $(id).onsubmit = e => { e.preventDefault(); agir($(id).querySelector('[type=submit]'), L('Un instant…', 'One moment…'), f); }; };
  vue.addEventListener('click', e => { const b = e.target.closest('[data-voir]'); if (!b) return; const i = b.previousElementSibling, o = i.type === 'password'; i.type = o ? 'text' : 'password'; b.setAttribute('aria-pressed', o); });

  function accueil(ouvert = true) {
    const creer = location.hash === '#creer', B = [['tete:humain,d8a27c,8a5a3a,4a3020', L('Ton stuff lu tout seul', 'Your gear, read for you'), L('Donne ton pseudo Minecraft, les pages se remplissent.', 'Give your Minecraft username and the pages fill in.')], ['etoile,ffd84d', L('Quoi améliorer ensuite', 'What to upgrade next'), L('Tes prochains achats, du plus utile au moins utile.', 'Your next purchases, most useful first.')], ['coffre,b07a2e', L('Partout avec toi', 'With you everywhere'), L('Ta progression suit sur ton téléphone et ton PC.', 'Your progress follows you on phone and PC.')]];
    vue.innerHTML = `<div class="atouts">${B.map(([ic, t, d]) => `<div><i>${Icones.image(ic)}</i><b>${t}</b><span>${d}</span></div>`).join('')}</div>
      <div class="barre onglets c-onglets" role="group" aria-label="${L('Compte', 'Account')}"><button type="button" data-c="entrer" aria-pressed="${!creer}">${L('Se connecter', 'Log in')}</button><button type="button" data-c="lien" aria-pressed="${creer}">${L('Créer un compte', 'Create an account')}</button></div>
      <div class="c-formes"><form id="f-entrer"${creer ? ' hidden' : ''}><h2>${L('Se connecter', 'Log in')}</h2><div class="champs une">${champMail()}${champPasse()}</div><button type="submit" class="fort">${L('Se connecter', 'Log in')}</button><p class="d-note"><button type="button" class="lien" data-c="lien">${L('Mot de passe oublié ?', 'Forgot your password?')}</button></p></form>
      <form id="f-lien"${creer ? '' : ' hidden'}><h2>${L('Créer un compte', 'Create an account')}</h2><p>${ouvert ? L('Gratuit. Reçois un lien par e-mail, puis choisis ton mot de passe.', 'Free. Get a link by email, then choose your password.') : L('Les inscriptions ouvrent bientôt. Seules les adresses invitées reçoivent un lien pour le moment.', 'Sign-ups open soon. For now, only invited addresses get a link.')}</p><div class="champs une"><label>${L('Adresse e-mail', 'Email address')}<input id="mail2" type="email" autocomplete="email" required maxlength="254"></label></div><button type="submit" class="fort">${L('Recevoir le lien', 'Get the link')}</button><p class="d-note">${L('Mot de passe oublié ? Demande le même lien.', 'Forgot your password? Ask for the same link.')}</p></form></div>
      <p class="d-note">${L('Le site ne garde pas ton adresse e-mail, seulement une empreinte.', 'The site does not store your email address, only a fingerprint of it.')} <a href="legal.html#vie-privee">${L("Ce qui est gardé, et comment l'effacer", 'What is stored, and how to delete it')}</a>. ${L('Ton compte Minecraft et son mot de passe ne sont jamais demandés.', 'You are never asked for your Minecraft account or its password.')}</p>`;
    formulaire('f-entrer', async () => { const m = $('mail').value; await Compte.appel('POST', '/entrer', { email: m, cle: await Compte.deriver(m, $('passe').value) }); await entre(); });
    formulaire('f-lien', async () => { const m = $('mail2').value.trim(); await Compte.appel('POST', '/lien', { email: m, langue: L('fr', 'en') }); $('mail2').value = ''; dire(ouvert ? L(`C'est envoyé. Ouvre le message reçu à ${m} dans l'heure. Rien reçu ? Regarde dans les indésirables.`, `Sent. Open the message sent to ${m} within the hour. Nothing? Check your spam folder.`) : L(`Si ${m} est autorisée ou a déjà un compte, un message est parti. Ouvre-le dans l'heure.`, `If ${m} is allowed or already has an account, a message is on its way. Open it within the hour.`)); });
  }
  const montrer = c => { for (const x of ['entrer', 'lien']) if ($('f-' + x)) $('f-' + x).hidden = x !== c; for (const b of vue.querySelectorAll('.c-onglets [data-c]')) b.setAttribute('aria-pressed', b.dataset.c === c); dire(); };
  vue.addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c; if (!c) return; montrer(c); if (!e.target.closest('.c-onglets')) $('mail2').focus(); });
  addEventListener('hashchange', () => { if (location.hash === '#creer' && $('f-lien')) montrer('lien'); });
  function nouveauPasse(jeton, nouveau) {
    vue.innerHTML = `<form id="f-passe"><h2>${nouveau ? L('Crée ton compte', 'Create your account') : L('Choisis un nouveau mot de passe', 'Choose a new password')}</h2><div class="champs une">${champMail()}${champPasse(true, L('Mot de passe, 10 caractères au moins', 'Password, at least 10 characters'))}</div>${nouveau ? `<label class="coche p-age"><input type="checkbox" id="age" required><span>${L("J'ai 15 ans ou plus, ou mes parents sont d'accord.", 'I am 15 or older, or my parents agree.')}</span></label>` : ''}<button type="submit" class="fort">${nouveau ? L('Créer mon compte', 'Create my account') : L('Changer le mot de passe', 'Change the password')}</button><p class="d-note">${L("N'utilise pas le mot de passe de ton compte Minecraft.", 'Do not use the password of your Minecraft account.')}</p></form>`;
    formulaire('f-passe', async () => {
      const m = $('mail').value, p = $('passe').value; if (p.toLowerCase().includes(m.trim().toLowerCase().split('@')[0]) && m.split('@')[0].length > 3) throw new Error(L('Choisis un mot de passe qui ne contient pas ton adresse e-mail.', 'Choose a password that does not contain your email address.'));
      await Compte.appel('POST', '/passe', { jeton, email: m, cle: await Compte.deriver(m, p), age: nouveau ? $('age').checked : undefined }); await entre(nouveau ? L('Ton compte est créé.', 'Your account is created.') : L('Ton mot de passe est changé. Tes autres appareils sont déconnectés.', 'Your password is changed. Your other devices are logged out.'));
    });
    $('mail').focus();
  }
  // Après une connexion : la progression d'ici et celle du compte sont réunies.
  async function entre(texte) {
    Compte.noter({ v: 0, b: {} }); if (await Compte.recevoir()) { sessionStorage.setItem('parcours', texte || ''); location.reload(); return; }
    await Compte.envoyer(); await charger(); dire(texte);
  }
  async function charger() {
    try { moi = await Compte.appel('GET', '/moi'); } catch (e) { if (e.statut !== 401) throw e; moi = null; }
    if (!moi) { if (Compte.etat()) Compte.noter(null); accueil((await Compte.appel('GET', '/etat')).ouvert); return; }
    if (!Compte.etat()) Compte.noter({ v: 0, b: {} });
    if (garde && garde.uuid !== moi.uuid) garde = null;
    if (!moi.uuid) { pseudo(); return; }
    await outils(); tableau();
    // Profil jamais lu ici, ou lu il y a plus de six heures : relu sans attendre un clic. Un refus (lecture récente sur un autre appareil) ne gêne pas.
    if (!garde || garde.r.quetes?.voyages === undefined || !memoire.lire('corrections', []).includes('torrhus') || garde.v !== LECTURE || Date.now() - garde.t > 216e5) try { await lireProfil(); } catch (e) { if (e.statut === 429 && garde) dire(); else throw e; }
  }

  function pseudo() {
    vue.innerHTML = `<form id="f-pseudo"><h2>${L('Quel est ton pseudo Minecraft ?', 'What is your Minecraft username?')}</h2><p>${L("Seul le pseudo est demandé, jamais ton mot de passe Minecraft. Il est envoyé à PlayerDB, qui donne l'identifiant du joueur.", 'Only the username is needed, never your Minecraft password. It is sent to PlayerDB, which gives the player ID.')}</p><div class="champs une"><label>${L('Pseudo', 'Username')}<input id="pseudo" required maxlength="16" pattern="\\w{2,16}" title="${L('2 à 16 lettres sans accent, chiffres ou _', '2 to 16 letters without accents, digits or _')}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(moi.pseudo || '')}"></label></div><button type="submit" class="fort">${L('Associer', 'Link')}</button></form>${reglages()}`;
    formulaire('f-pseudo', async () => {
      let x, code; try { const j = await (await fetch('https://playerdb.co/api/player/minecraft/' + encodeURIComponent($('pseudo').value), { signal: AbortSignal.timeout(15000) })).json(); x = j.data?.player; code = j.code; } catch { throw new Error(L('Le service qui identifie les joueurs ne répond pas. Réessaie dans un moment.', 'The service that identifies players is not responding. Try again in a moment.')); }
      if (!x || !/^[0-9a-f]{32}$/.test(x.raw_id)) throw new Error(/invalid_username|not_found/.test(code) ? L("Aucun compte Minecraft ne porte ce pseudo. Vérifie l'orthographe.", 'No Minecraft account has this username. Check the spelling.') : L('Le service qui identifie les joueurs ne répond pas. Réessaie dans un moment.', 'The service that identifies players is not responding. Try again in a moment.'));
      await Compte.appel('POST', '/minecraft', { uuid: x.raw_id, pseudo: x.username }); moi.uuid = x.raw_id; moi.pseudo = x.username; garde = null; await outils(); tableau(); await lireProfil();
    });
    brancherReglages();
  }

  // Une seule lecture à la fois : un clic pendant celle de l'ouverture l'attend au lieu d'en demander une autre, que le serveur refuserait.
  const lireProfil = id => lecture ||= lireUneFois(id).finally(() => { lecture = null; const b = $('lire'); if (b) { b.disabled = false; b.textContent = garde ? L('Actualiser', 'Refresh') : L('Lire mon profil', 'Read my profile'); } });
  // Refus parce que la lecture date de moins de cinq minutes : si elle est déjà affichée, ce n'est pas une erreur.
  async function relire() {
    try { await lireProfil(); } catch (e) {
      if (e.statut !== 429 || !e.attente || !garde?.r.quetes || Date.now() - garde.t > 36e4) throw e;
      dire(L(`Tes pages sont à jour : ton profil a été lu à ${heure(garde.t)}. Nouvelle lecture possible dans ${minutes(e.attente)}.`, `Your pages are up to date: your profile was read at ${heure(garde.t)}. You can read it again in ${minutes(e.attente)}.`));
    }
  }
  const heure = t => new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  async function lireUneFois(id) {
    if (!id || !brut) {
      const b = $('lire'); if (b) { b.disabled = true; b.textContent = L('Lecture…', 'Reading…'); }
      dire(L('Lecture de ton profil…', 'Reading your profile…')); brut = await Compte.appel('GET', '/profil'); choix = Profil.liste(brut);
      if (!choix.length) throw new Error(L("Hypixel ne montre aucun profil SkyBlock pour ce pseudo.", 'Hypixel shows no SkyBlock profile for this username.'));
    }
    const p = id || (choix.some(x => x.id === garde?.r.id) ? garde.r.id : (choix.find(x => x.choisi) || choix[0]).id);
    let jardin = null; try { jardin = await Compte.appel('GET', '/garden?profil=' + p); } catch { /* le reste du profil suffit : le Garden est noté comme non lu */ }
    const r = await Profil.lire(brut, moi.uuid, p, window.METIERS.niveaux, jardin); if (!r) throw new Error(L('Ce profil est illisible.', 'This profile cannot be read.'));
    if (!r.jardin) r.manque.push('The Garden');
    try { r.musee = await Profil.musee(await Compte.appel('GET', '/musee?profil=' + p), moi.uuid); } catch { r.musee = null; }
    if (!r.musee) r.manque.push('musée');
    for (const [k, v] of Object.entries(Profil.remplir(r, { ...window, ECLATS: C.ECLATS }, k => memoire.lire(k, null)))) memoire.ecrire(k, v);
    // Quêtes : cochées seulement si le profil le prouve. Une case cochée à la main le reste.
    let quetes = null, decoches = 0;
    try {
      const x = QuetesProfil.indices(brut.profiles.find(y => y.profile_id === p).members[moi.uuid]), q = QuetesProfil.deduire(x, r, { ...window, nom: joli }), unir = (k, l) => { const a = memoire.lire(k, []), n = [...new Set([...a, ...l])]; if (n.length > a.length) memoire.ecrire(k, n); };
      // Une seule fois par compte : le site avait coché les warps de Torrhus à tort le 27 décembre 2026. La clé est partagée entre appareils, une case recochée à la main reste donc cochée.
      if (!memoire.lire('corrections', []).includes('torrhus')) {
        const a = memoire.lire('collections', []), n = x.taches.some(t => /^FAST_TRAVEL_TORRHUS_/.test(t)) ? a.filter(k => !/^v:TORRHUS_/.test(k)) : a;
        decoches = a.length - n.length; if (decoches) memoire.ecrire('collections', n); unir('corrections', ['torrhus']);
      }
      unir('quetes', q.quetes); unir('echanges', q.contacts); unir('collections', q.voyages.map(i => 'v:' + i));
      if (q.faction) { const v = memoire.lire('quetes.vue', {}); if (!v.camp) memoire.ecrire('quetes.vue', { ...v, camp: q.faction }); memoire.ecrire('factions-vue', { ...memoire.lire('factions-vue', {}), 'f-camp': q.faction, ...(q.reputation > 0 ? { 'f-rep': String(Math.floor(q.reputation)) } : {}) }); }
      quetes = { n: q.quetes.filter(k => !window.QUETES.journal.some(y => y.retiree && 'j:' + y.id === k)).length, contacts: q.contacts.length, voyages: q.voyages.length, indices: x };
    } catch { r.manque.push('quêtes'); }
    const { objets, attributs, noeuds, collection, paliersCol, trophees, charmes, musee, porte, sac, armes, ...leger } = r, dons = musee && Profil.classerMusee(musee, window.COLLECTIONS), dans = l => trophees.filter(x => l.some(y => x.startsWith(y[0] + ':'))).length;
    // Pour la page Reforges : pièces portées et inventaire, avec leur reforge et leurs gemmes (g). n : niveau d'un outil de ferme. p : portée, donc déjà dans les stats.
    const refs = objets.filter(e => /^(armure|équipement)$/.test(e.ou) || e.ou === 'inventaire' && (e.modifier || e.enchantments)).slice(0, 45).map(e => ({ id: e.id, r: e.modifier || null, u: e.rarity_upgrades ? 1 : 0, p: e.ou !== 'inventaire', g: Profil.gemmesDe(e), n: +e.levelable_lvl || 0 }));
    garde = { v: LECTURE, t: Date.now(), uuid: moi.uuid, refs, armes: (armes || []).map(a => { const x = SpotsCalc.arme(a.id, a.l, a.ench, window.FRAPPE), f = window.STATS.armes[a.id]?.f; return x && (f ? { ...x, f } : x); }).filter(Boolean).slice(0, 25), ids: [...new Set(objets.map(e => e.id))], ou: Profil.emplacements(objets, window.COLLECTIONS), dons: dons && dons.ok, speciaux: musee && musee.special.length + musee.illisibles, s: MesStats.calculer(r, { M: window.MES_STATS, S: window.STATS, ARBRES: window.ARBRES, ACCESSOIRES: window.ACCESSOIRES, SLAYERS: window.SLAYERS.l, ECLATS: C.ECLATS, faits: memoire.lire('metiers-maxer', {}) }), r: { ...leger, quetes, kills: BestiaireCalc.reunir(window.BESTIAIRE, r.kills), paliersB: r.kills ? BestiaireCalc.bilan(window.BESTIAIRE, BestiaireCalc.reunir(window.BESTIAIRE, r.kills)).t : null, cols: collection && Object.fromEntries(Object.values(window.PALIERS.col).flat().map(([i, n, p]) => [n, Math.max(paliersCol[i] || 0, p.filter(x => (collection[i] || 0) >= x[0]).length)])), sb: Niveau.extraire(brut.profiles.find(y => y.profile_id === p).members[moi.uuid]), dons: dons && dons.ok.length, donsInconnus: dons ? [...dons.inconnus, ...Array(musee.illisibles).fill('?')] : [], poissons: dans(window.TROPHEES), grenouilles: dans(window.GRENOUILLES), charmes: charmes.length, acc: window.ACCESSOIRES.familles.filter(f => f.some(i => objets.some(e => e.id === i))).length } }; memoire.ecrire('profil', garde);
    dire(L('Profil lu. Tes pages sont remplies.', 'Profile read. Your pages are filled in.') + (decoches ? L(' Les warps de Torrhus ont été décochés : Hypixel les donne parfois à tort. Recoche-les si tu les as.', ' The Torrhus warps were unchecked: Hypixel sometimes lists them by mistake. Check them again if you have them.') : '')); tableau(); Compte.envoyer().catch(() => {});
  }

  // Conditions de niveau d'une pièce : première qui n'est pas remplie, ou null.
  function bloque(l, r) {
    const m = /^~(\w+):(\w+)/.exec(l[5] || ''), h = m && !r.shards?.l?.[m[2]]?.[0] && MesStats.HUNTING[m[1]]; if (h && r.niveaux.HUNTING < h) return [`Hunting ${h}`, h - r.niveaux.HUNTING];
    for (const i of String(l[5] || '').split('+')) for (const [t, a, b] of window.METIERS.pieces[i]?.c || []) {
      if (t === 'skill' && r.niveaux[a] !== undefined && r.niveaux[a] < b) return [`${window.METIERS.niveaux[a].n} ${b}`, b - r.niveaux[a]];
      if (t === 'hotm' && r.hotm !== null && r.hotm < a) return [`Heart of the Mountain ${a}`, a - r.hotm]; if (t === 'garden' && r.jardin?.n != null && r.jardin.n < a) return [`Garden ${a}`, a - r.jardin.n];
    }
    return null;
  }
  function calcul(m, r) {
    const d = M[m], v = memoire.lire('metiers-maxer-vue', {})[m] || {}, faits = memoire.lire('metiers-maxer', {}), [stat, nom] = d.stats.find(s => s[0] === v.stat) || d.stats[0], cible = (d.cibles.find(c => c[0] === v.cible) || d.cibles[0])[0];
    const etat = l => Math.min(l[4], faits[`${m}/${l[0]}`] || 0), dur = o => !o.t, base = d.base?.[stat] || 0, prix = C.prixRestant(d.lignes, new Set(memoire.lire('metiers-pieces', [])), i => Moyens.meilleur(i)?.c ?? null), max = l => l[4], lim = d.plafond?.[stat], plaf = lim?.[cible] ?? lim ?? Infinity;
    const moiT = C.total(d.lignes, etat, stat, cible, dur, base), menu = C.total(d.lignes, etat, stat, cible, o => dur(o) && !o.e, base), haut = Math.min(plaf, C.total(d.lignes, max, stat, cible, dur, base)), tous = moiT >= plaf ? [] : C.suivants(d.lignes, etat, stat, cible, prix, dur, base, r.shards?.l);
    return { m, titre: METIERS[m], d, etat, cible, nom, moiT, menu, haut, plaf, tous, u: /^(sc|dh)$/.test(stat) ? L(' %', '%') : '', permis: x => !bloque(x.l, r), objet: ({ l }) => { const a = C.achats(l, etat(l), cible); return a && Object.keys(a)[0]; } };
  }
  function conseils(x, r, budget) {
    const { m, d, etat, cible, nom, moiT, menu, haut, plaf, tous, u } = x;
    const ok = tous.filter(x => x.c <= budget && !bloque(x.l, r) && !(C.NON_LUS.has(x.l[0]) && !etat(x.l))).slice(0, 3), bientot = tous.map(x => ({ ...x, b: bloque(x.l, r) })).filter(x => x.b).sort((a, b) => a.b[1] - b.b[1])[0];
    const cher = tous.find(x => x.c > budget && !bloque(x.l, r));
    return `<article class="objet"><h2><a href="metiers.html#${m}/maxer">${METIERS[m]}</a></h2><p>${nom}${d.cibles.length > 1 ? `, ${esc(d.cibles.find(c => c[0] === cible)[1])}` : ''}${L(' :', ':')} <b>${nf1.format(moiT)}${u}</b> ${L('sur', 'of')} ${nf1.format(haut)}${u}</p><progress class="mx-barre" max="100" value="${Math.min(100, moiT / haut * 100)}" aria-label="${L('Avancement', 'Progress')}"></progress>${moiT - menu > .05 ? `<p class="d-note">${L(`Le menu du jeu montre environ ${nf1.format(menu)}, outil en main. Les ${nf1.format(moiT - menu)} autres viennent d'attributs qu'il n'affiche pas.`, `The game menu shows about ${nf1.format(menu)}, tool in hand. The other ${nf1.format(moiT - menu)} come from attributes it does not display.`)}</p>` : ''}
      ${ok.length ? `<ol class="mx-suite">${ok.map(({ l, g, c }) => { const a = C.achats(l, etat(l), cible), i = a && Object.keys(a)[0]; return `<li>${i ? dessin(i) : ''}<div><b>${esc(l[2])}</b><small>+${nf1.format(g)}${u} ${L('de ', '')}${nom}${c ? `${L(', à ', ', at ')}${coins(c / g)} ${L('le point', 'per point')}` : `. ${L('Tu as déjà les shards : absorbe-les dans ta Hunting Box.', 'You already have the shards: syphon them in your Hunting Box.')}`}</small></div><b>${coins(c)}</b></li>`; }).join('')}</ol><p class="d-note"><b>${L('Pourquoi ceux-là ?', 'Why these?')}</b> ${L(`Ce sont les points de ${nom} les moins chers qui rentrent dans ton budget et que ton profil peut porter.`, `They are the cheapest points of ${nom} that fit your budget and that your profile can use.`)}</p>` : `<p>${moiT >= plaf ? L('Tu es au plafond : rien à acheter.', 'You are at the cap: nothing to buy.') : cher ? L(`Rien d'utile sous ce budget. Le prochain achat : ${esc(cher.l[2])}, ${coins(cher.c)}.`, `Nothing useful within this budget. Next purchase: ${esc(cher.l[2])}, ${coins(cher.c)}.`) : L('Plus rien à acheter. Le reste se gagne en jeu.', 'Nothing left to buy. The rest is earned in game.')}</p>`}
      ${bientot ? `<p class="d-note">${L('Bientôt, avec', 'Soon, with')} ${esc(bientot.b[0])}${L(' :', ':')} ${esc(bientot.l[2])}, +${nf1.format(bientot.g)}${u}.</p>` : ''}</article>`;
  }
  // Shards du profil : absorbées dans les attributs, puis gardées dans la Hunting Box. Une partie non lue est dite, jamais comptée à zéro.
  function shards(x) {
    const [a, b] = x?.t || [null, null], nl = L('Non lu', 'Not read'), n = v => v === null ? nl : nf.format(v);
    if (a === null && b === null) return `${nl}.`;
    return `${a !== null && b !== null ? L(`<b>${nf.format(a + b)}</b> en tout. `, `<b>${nf.format(a + b)}</b> in total. `) : ''}${L(`Absorbées : ${n(a)}. Dans ta Hunting Box : ${n(b)}.`, `Syphoned: ${n(a)}. In your Hunting Box: ${n(b)}.`)}`;
  }
  // Ce que les shards apportent, puis celles à acheter au moindre coût. Attributs non lus : aucun conseil, le joueur les a peut-être déjà.
  const gains = v => Object.entries(v).map(([s, n]) => `+${nf2.format(n)}${MesStats.POURCENT.has(s) ? L(' %', '%') : ''} ${s}`).join(', ');
  function blocShards(r, b) {
    const c = garde.s, F = MesStats.FAMILLES, titre = `<h2>${L('Tes shards à acheter', 'Shards to buy')}</h2>`;
    if (!c || c.manque.includes('attributs')) return `${titre}<p><b>${L('Attributs : non lus.', 'Attributes: not read.')}</b> ${L('Hypixel ne les a pas donnés. Le site ne conseille donc rien, car tu as peut-être déjà ces shards.', 'Hypixel did not give them. The site suggests nothing, since you may already have these shards.')}</p>`;
    const choisi = memoire.lire('parcours-shards', ''), f = F.find(x => x[0] === choisi), O = { M: window.MES_STATS, ECLATS: C.ECLATS, cout: (i, q) => Calc.acheter(Prix.p, i, q, 'direct')?.cout ?? null }, u = MesStats.shardsUtiles(r, c, O, f?.[2]);
    const a = {}; for (const s in c.s) { const v = c.s[s].reduce((t, x) => t + (x[0] === 'attribut' ? x[1] : 0), 0); if (v) a[s] = v; }
    const ligne = x => `<li>${dessin(x.i)}<div><b><a href="wiki.html#objet/${encodeURIComponent(x.i)}">${esc(joli(x.i))}</a>${x.q ? ` x${nf.format(x.q)}` : ''}</b><small>${gains(x.v)}<br>${esc(x.n)}, ${L('niveau', 'level')} ${x.x}${x.q && x.b ? L(`. Tu en as déjà ${nf.format(x.b)} dans ta Hunting Box`, `. You already have ${nf.format(x.b)} in your Hunting Box`) : ''}${x.h && r.niveaux.HUNTING == null ? L(`. Demande Hunting ${x.h}, à vérifier`, `. Needs Hunting ${x.h}, to check`) : ''}</small></div><b>${x.q ? coins(x.c) : L('Déjà à toi', 'Already yours')}</b></li>`;
    const suite = (l, k) => `<ol class="mx-suite">${l.slice(0, k).map(ligne).join('')}</ol>${l.length > k ? `<details><summary>${L(`Voir les ${l.length - k} autres`, `See the other ${l.length - k}`)}</summary><ol class="mx-suite">${l.slice(k).map(ligne).join('')}</ol></details>` : ''}`;
    const ok = u.acheter.filter(x => x.c <= b), cher = u.acheter.find(x => x.c > b), hors = (c.hors || []).map(k => [k, window.ATTRIBUTS.find(x => Profil.cleAttribut(x.n) === k)]);
    return `${titre}<p>${L('Pour chaque stat, la shard la moins chère par point, un niveau à la fois.', 'For each stat, the cheapest shard per point, one level at a time.')}</p>
      <div class="champs filtre"><label>${L('Pour améliorer', 'To improve')}<select id="sh-but"><option value="">${L('Toutes les stats', 'All stats')}</option>${F.map(([k, n]) => `<option value="${k}"${k === f?.[0] ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${u.absorber.length ? `<h3>${L('À absorber, sans rien payer', 'To syphon, at no cost')}</h3>${suite(u.absorber, 3)}` : ''}
      ${ok.length ? `<h3>${L('À acheter', 'To buy')}</h3>${suite(ok, 5)}` : `<p>${cher ? L(`Rien sous ce budget. La moins chère : ${esc(joli(cher.i))} x${nf.format(cher.q)}, ${coins(cher.c)}.`, `Nothing within this budget. The cheapest: ${esc(joli(cher.i))} x${nf.format(cher.q)}, ${coins(cher.c)}.`) : L('Aucune shard à acheter ici.', 'No shard to buy here.')}</p>`}
      ${u.bientot.length ? `<p class="d-note">${L('Plus tard, avec', 'Later, with')} Hunting ${u.bientot[0].h}${L(' :', ':')} ${esc(joli(u.bientot[0].i))}, ${gains(u.bientot[0].v)}.</p>` : ''}
      <details class="mod" id="sh-apport"><summary>${L('Ce que tes shards t’apportent déjà', 'What your shards already give you')}</summary>${Object.keys(a).length ? `<ul class="mx-detail">${MesStats.TOUTES.filter(s => a[s]).map(s => `<li><span>${s}</span><b>${gains({ [s]: a[s] }).split(' ' + s)[0]}</b></li>`).join('')}</ul><p>${L('Déjà compté dans <a href="stats.html">Mes stats</a>, attribut par attribut. Les bonus de situation n’y sont pas ajoutés.', 'Already counted in <a href="stats.html">My stats</a>, attribute by attribute. Situational bonuses are not added.')}</p>` : `<p>${L('Aucun bonus permanent pour l’instant.', 'No permanent bonus yet.')}</p>`}
        ${hors.length ? `<h3>${L('Pas compté dans tes stats', 'Not counted in your stats')}</h3><ul class="q-liste">${hors.map(([k, x]) => `<li><b>${esc(x ? x.n : k.replace(/_/g, ' '))}</b>${L(' :', ':')} ${x ? esc(x.t) : L('inconnu du site', 'unknown to this site')}</li>`).join('')}</ul>` : ''}</details>
      <details class="mod" id="sh-regles"><summary>${L('Comment ce choix est fait', 'How this list is made')}</summary><ul><li>${L('Prix : achat immédiat au bazar, en suivant les offres visibles.', 'Price: instant buy at the Bazaar, following the visible offers.')}</li><li>${L('Seuls les bonus permanents sont comparés. Ceux qui dépendent d’une situation, comme les dégâts contre un type de créature, ne le sont pas.', 'Only permanent bonuses are compared. Those tied to a situation, like damage against one mob type, are not.')}</li><li>${L('Absorber une shard demande un niveau de Hunting selon sa rareté. D’après le wiki, les attributs plus anciens que ce métier en sont dispensés, sans liste précise.', 'Syphoning a shard needs a Hunting level based on its rarity. The wiki says attributes older than this skill are exempt, without an exact list.')}</li><li>${L('Un attribut peut être désactivé en jeu : le site ne le voit pas et le compte quand même.', 'An attribute can be turned off in game: the site cannot see that and still counts it.')}</li>${u.inconnus ? `<li>${L(`${u.inconnus} shard${u.inconnus > 1 ? 's' : ''} sans prix connu, non montrée${u.inconnus > 1 ? 's' : ''}.`, `${u.inconnus} shard${u.inconnus > 1 ? 's' : ''} with no known price, not shown.`)}</li>` : ''}</ul></details>`;
  }
  function tableau() {
    const r = garde?.r, N = window.METIERS.niveaux, b = lireMontant(memoire.lire('parcours-budget', '')) ?? ((r?.bourse || 0) + (r?.banque || 0)), lm = r ? Object.keys(METIERS).map(m => calcul(m, r)) : [];
    vue.innerHTML = `<div class="p-tete2"><p><b>${esc(moi.pseudo)}</b>${r ? `, ${L('profil', 'profile')} ${esc(r.nom)}${r.niveauSb !== null ? `, SkyBlock ${r.niveauSb}` : ''}.<br><small>${L('Lu le', 'Read on')} ${new Date(garde.t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small>` : ''}</p><button type="button" class="fort" id="lire"${lecture ? ' disabled' : ''}>${lecture ? L('Lecture…', 'Reading…') : r ? L('Actualiser', 'Refresh') : L('Lire mon profil', 'Read my profile')}</button></div>
      ${choix.length > 1 ? `<div class="champs filtre"><label>${L('Profil', 'Profile')}<select id="choix">${choix.map(x => `<option value="${esc(x.id)}"${x.id === r?.id ? ' selected' : ''}>${esc(x.nom)}${x.mode ? ` (${esc(x.mode)})` : ''}</option>`).join('')}</select></label></div><p class="d-note">${L('Changer de profil ne décoche rien : ce que le site a coché pour un autre profil reste coché.', 'Changing profile does not uncheck anything: what the site checked for another profile stays checked.')}</p>` : ''}
      ${r ? `<div id="plan">${PlanVue.html(garde, b, lm)}</div>
      <h2>${L('Tes niveaux', 'Your levels')}</h2><div class="tuiles">${[['Foraging', 'FORAGING'], ['Farming', 'FARMING'], ['Mining', 'MINING'], ['Fishing', 'FISHING'], ['Combat', 'COMBAT'], ['Enchanting', 'ENCHANTING'], ['Alchemy', 'ALCHEMY'], ['Carpentry', 'CARPENTRY'], ['Taming', 'TAMING'], ['Hunting', 'HUNTING']].filter(x => window.METIERS.niveaux[x[1]]).map(([n, k]) => [n, r.niveaux[k]]).concat([['Catacombs', r.cata]]).map(([n, x]) => `<div><span>${n}</span><b>${x ?? L('Non lu', 'Not read')}</b></div>`).join('')}</div>
      <p><a class="bouton fort" href="stats.html">${L('Voir mes stats et les améliorer', 'See and improve my stats')}</a> <a class="bouton" href="niveau.html">${L('Monter mon SkyBlock Level', 'Raise my SkyBlock Level')}</a></p>
      <h2>${L('Tes achats par métier', 'Purchases by Skill')}</h2><p>${L('Du moins cher au plus cher par point gagné, avec ce que ton niveau permet.', 'From cheapest to most expensive per point gained, with what your level allows.')}</p><div class="champs filtre"><label>Budget<input id="budget" inputmode="decimal" autocomplete="off" placeholder="${esc(coins((r.bourse || 0) + (r.banque || 0)))}" value="${esc(memoire.lire('parcours-budget', ''))}" aria-describedby="b-aide"><small id="b-aide">${L('Vide : ta bourse et ta banque.', 'Empty: your purse and bank.')}</small></label></div>
      <div class="cartes p-cartes" id="conseils">${lm.map(x => conseils(x, r, b)).join('')}</div>
      <section id="sh">${blocShards(r, b)}</section>
      <h2>${L('Tes pages sont remplies', 'Your pages are filled in')}</h2><ul class="p-liens"><li><a href="arbres.html">${L('Arbres HotM et HotF', 'HotM and HotF trees')}</a>${L(' : tes perks et leurs niveaux.', ': your perks and their levels.')}</li><li><a href="metiers.html#foraging">${L('Métiers', 'Skills')}</a>${L(' : niveaux et pièces cochés.', ': levels and pieces checked.')}</li>${r.quetes?.voyages ? `<li><a href="collections.html#voyages">${L('Voyages rapides', 'Fast travel')}</a>${L(` : ${r.quetes.voyages} débloqué${r.quetes.voyages > 1 ? 's' : ''}.`, `: ${r.quetes.voyages} unlocked.`)} ${L('Vérifie en jeu avant d’en acheter un : Hypixel ne les donne pas tous.', 'Check in game before you buy one: Hypixel does not list them all.')}</li>` : ''}${r.quetes ? `<li><a href="quetes.html">${L('Quêtes', 'Quests')}</a>${L(` : ${r.quetes.n} reconnue${r.quetes.n > 1 ? 's' : ''} comme faites, ${r.quetes.contacts} contact${r.quetes.contacts > 1 ? 's' : ''} Abiphone, XP des slayers.`, `: ${r.quetes.n} recognized as done, ${r.quetes.contacts} Abiphone contact${r.quetes.contacts === 1 ? '' : 's'}, slayer XP.`)}</li>` : ''}${r.shards === undefined ? '' : `<li id="p-shards"><a href="metiers.html#foraging/maxer">Shards</a>${L(' :', ':')} ${shards(r.shards)}</li>`}<li><a href="donjons.html#stuff">${L('Donjons', 'Dungeons')}</a>${L(' : Catacombs, Combat, banque et pièces.', ': Catacombs, Combat, bank and pieces.')}</li><li><a href="collections.html#accessoires">${L('Accessoires', 'Accessories')}</a>${L(` : ${r.acc} famille${r.acc > 1 ? 's' : ''} sur ${window.ACCESSOIRES.familles.length}.`, `: ${r.acc} of ${window.ACCESSOIRES.familles.length} families.`)}</li>${r.poissons === undefined ? '' : `${r.dons === null ? '' : `<li><a href="collections.html#musee">${L('Musée', 'Museum')}</a>${L(` : ${r.dons} don${r.dons > 1 ? 's' : ''} retrouvé${r.dons > 1 ? 's' : ''}.`, `: ${r.dons} donation${r.dons > 1 ? 's' : ''} found.`)}${r.donsInconnus.length ? ` ${L('Non reconnus :', 'Not recognized:')} ${r.donsInconnus.slice(0, 12).map(esc).join(', ')}${r.donsInconnus.length > 12 ? L(` et ${r.donsInconnus.length - 12} autres`, ` and ${r.donsInconnus.length - 12} more`) : ''}.` : ''}</li>`}<li><a href="collections.html#trophees">Trophy Fish</a>${L(` : ${r.poissons} sur 72.`, `: ${r.poissons} of 72.`)}</li><li><a href="collections.html#grenouilles">Trophy Frogs</a>${L(` : ${r.grenouilles} sur 48.`, `: ${r.grenouilles} of 48.`)}</li><li><a href="collections.html#timecharms">Timecharms</a>${L(` : ${r.charmes} sur 8.`, `: ${r.charmes} of 8.`)}</li>`}<li><a href="minions.html#places">Minions</a>${L(' :', ':')} ${Object.values(r.minions).reduce((s, n) => s + n, 0)} ${L('fabrications notées, coopérative comprise.', 'crafts recorded, co-op included.')}</li><li><a href="quetes.html#slayers/zombie">Slayers</a> ${L('et', 'and')} <a href="collections.html#objets">collections</a>${L(' : ton avancement.', ': your progress.')}</li></ul>
      ${r.quetes ? `<details class="mod" id="q-inconnus"><summary>${L('Une quête finie n’est pas cochée ?', 'A finished quest is not checked?')}</summary><p>${L('Hypixel ne donne pas la liste des quêtes finies sous le nom du jeu. Le site coche celles que ton profil prouve et laisse les autres : coche-les à la main dans la page Quêtes.', 'Hypixel does not list finished quests under their in-game names. The site checks the ones your profile proves and leaves the rest: check those yourself on the Quests page.')}</p><p>${L('Tu peux nous envoyer la liste des objectifs de ton profil pour nous aider à en reconnaître plus. Elle ne contient ni ton pseudo ni ton identifiant.', 'You can send us the list of objectives in your profile to help us recognize more. It contains neither your username nor your ID.')}</p><p class="actions"><button type="button" id="q-copier">${L('Copier la liste', 'Copy the list')}</button></p></details>` : ''}
      <p class="d-note">${L("The Fish se coche à la main : nous n'avons pas trouvé où Hypixel le donne.", 'The Fish must be checked by hand: we could not find where Hypixel gives it.')}</p>
      ${r.manque.length ? `<p class="d-note">${L("Hypixel n'a pas donné :", 'Hypixel did not give:')} ${[...new Set(r.manque)].map(x => esc(EN ? MANQUE[x] || x : x)).join(', ')}. ${L("Active l'API dans les réglages de SkyBlock en jeu, ou coche à la main. Une case déjà cochée le reste, même si l'objet est vendu. Seule exception : une pièce que ton niveau ne permet pas de porter.", 'Turn on the API in the SkyBlock settings in game, or check the boxes yourself. A box that is already checked stays checked, even if the item was sold. The only exception: a piece your level does not let you wear.')}</p>` : ''}` : `<p>${L('Le site lit ton profil public à ta demande, puis remplit ses pages. Rien ne change en jeu.', 'The site reads your public profile when you ask, then fills in its pages. Nothing changes in game.')}</p>`}${reglages()}`;
    $('lire').onclick = e => agir(e.target, L('Lecture…', 'Reading…'), relire);
    if ($('plan')) $('plan').onclick = e => { const x = e.target.closest('[data-plan]'); if (!x) return; PlanVue.cacher(x.dataset.plan); tableau(); $('plan-t').focus({ preventScroll: true }); };
    if ($('q-copier')) $('q-copier').onclick = e => copier(e.target, JSON.stringify(r.quetes.indices));
    if ($('choix')) $('choix').onchange = e => agir(null, '', () => lireProfil(e.target.value));
    if ($('sh')) $('sh').onchange = e => { if (e.target.id !== 'sh-but') return; memoire.ecrire('parcours-shards', e.target.value); $('sh').innerHTML = blocShards(r, b); $('sh-but').focus(); };
    if ($('budget')) $('budget').onchange = e => { const v = e.target.value.trim(); if (v && lireMontant(v) === null) { dire(L('Écris un montant, par exemple 5M ou 200k.', 'Write an amount, for example 5M or 200k.'), true); return; } dire(); memoire.ecrire('parcours-budget', v); tableau(); $('budget').focus(); };
    brancherReglages();
  }
  function reglages() {
    return `<details id="reglages"><summary>${L('Mon compte', 'My account')}</summary><p>${L('Ta progression est gardée sur ton compte et te suit sur tes appareils connectés.', 'Your progress is stored on your account and follows you on your logged-in devices.')}</p><div class="p-boutons">${moi.uuid ? `<button type="button" data-c="pseudo">${L('Changer de pseudo', 'Change username')}</button>` : ''}<button type="button" data-c="sortir">${L('Se déconnecter', 'Log out')}</button><button type="button" data-c="partout">${L('Déconnecter tous mes appareils', 'Log out all my devices')}</button><button type="button" data-c="donnees">${L('Télécharger mes données', 'Download my data')}</button></div>
      <h3>${L('Supprimer mon compte', 'Delete my account')}</h3><p>${L('Le compte et la progression gardée en ligne sont effacés tout de suite, pour de bon. Celle de cet appareil reste.', 'The account and the progress stored online are deleted right away, for good. The progress on this device stays.')}</p><form id="f-supprimer"><div class="champs une">${champMail()}${champPasse()}</div><button type="submit">${L('Supprimer mon compte', 'Delete my account')}</button></form></details>`;
  }
  function brancherReglages() {
    const fini = t => { moi = null; garde = null; brut = null; choix = []; Compte.noter(null); return charger().then(() => dire(t)); };
    $('reglages').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b) return; const k = b.dataset.c;
      agir(b, L('Un instant…', 'One moment…'), async () => {
        if (k === 'pseudo') return pseudo();
        if (k === 'donnees') { const [m, p] = [await Compte.appel('GET', '/moi'), await Compte.appel('GET', '/progression')], a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ compte: m, progression: p.corps ? JSON.parse(p.corps) : null }, null, 1)], { type: 'application/json' })); a.href = u; a.download = L('mon-compte-skymentor.json', 'my-account-skymentor.json'); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4); return; }
        await Compte.envoyer().catch(() => {}); await Compte.appel('POST', k === 'partout' ? '/sortir-partout' : '/sortir', {}); await fini(L('Tu es déconnecté. Ta progression reste sur cet appareil.', 'You are logged out. Your progress stays on this device.'));
      });
    };
    formulaire('f-supprimer', async () => { const f = $('f-supprimer'); await Compte.appel('POST', '/supprimer', { cle: await Compte.deriver(f.querySelector('#mail').value, f.querySelector('#passe').value) }); await fini(L('Ton compte est supprimé.', 'Your account is deleted.')); });
  }

  await agir(null, '', async () => {
    const j = /^#lien=([0-9a-f]{64})$/.exec(location.hash)?.[1];
    // Le lien reçu par e-mail ne reste ni dans l'adresse ni dans l'historique.
    if (j) { history.replaceState(null, '', location.pathname); try { nouveauPasse(j, (await Compte.appel('POST', '/lien/voir', { jeton: j })).nouveau); return; } catch (e) { await charger(); throw e; } }
    await charger(); const t = sessionStorage.getItem('parcours'); if (t) { sessionStorage.removeItem('parcours'); dire(t); }
  });
})();
