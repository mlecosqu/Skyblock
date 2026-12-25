// Page « Mon parcours » : compte, lecture du profil Hypixel et prochains changements conseillés.
(async () => {
  const vue = $('vue'), M = window.MAXER, C = MaxerCalc, METIERS = { foraging: 'Foraging', farming: 'Farming', mining: 'Mining', fishing: 'Fishing' };
  const dire = (t = '', mal) => { $('dire').textContent = t; $('dire').className = mal ? 'alerte' : ''; }, minutes = s => s > 90 ? `${Math.ceil(s / 60)} minutes` : `${Math.max(1, Math.ceil(s))} secondes`;
  const champMail = v => `<label>Adresse e-mail<input id="mail" type="email" autocomplete="username" required maxlength="254" value="${esc(v || '')}"></label>`;
  const champPasse = (n, l = 'Mot de passe') => `<label>${l}<span class="p-passe"><input id="passe" type="password" autocomplete="${n ? 'new' : 'current'}-password" required ${n ? 'minlength="10"' : ''} maxlength="200"><button type="button" data-voir aria-pressed="false">Voir</button></span></label>`;
  let moi = null, garde = memoire.lire('profil', null), choix = [], brut = null;

  if (!SERVEUR) { vue.innerHTML = `<p>Bientôt, tu pourras créer un compte, associer ton pseudo Minecraft et voir ici quoi changer dans ton stuff. Les comptes ne sont pas encore ouverts.</p><p>En attendant, coche ce que tu as dans <a href="metiers.html#foraging/maxer">Tout maxer</a> : la page trouve déjà ton prochain achat utile.</p>`; return; }
  await injecter('assets/synchro.js');

  // Lance une action une seule fois à la fois, et dit ce qui ne va pas.
  async function agir(bouton, texte, f) {
    const avant = bouton?.textContent; if (bouton) { if (bouton.disabled) return; bouton.disabled = true; bouton.textContent = texte; } dire();
    try { await f(); } catch (e) { if (e.statut === 401 && moi) { moi = null; Compte.noter(null); accueil(); dire('Ta session est finie. Connecte-toi à nouveau.', true); } else dire(e.message + (e.attente ? ` Réessaie dans ${minutes(e.attente)}.` : ''), true); }
    finally { if (bouton?.isConnected) { bouton.disabled = false; bouton.textContent = avant; } }
  }
  const formulaire = (id, f) => { $(id).onsubmit = e => { e.preventDefault(); agir($(id).querySelector('[type=submit]'), 'Un instant…', f); }; };
  vue.addEventListener('click', e => { const b = e.target.closest('[data-voir]'); if (!b) return; const i = b.previousElementSibling, o = i.type === 'password'; i.type = o ? 'text' : 'password'; b.setAttribute('aria-pressed', o); });

  function accueil(ouvert = true) {
    vue.innerHTML = `<p>Associe ton pseudo Minecraft : le site lit ton stuff, remplit les pages à ta place et te dit quoi changer ensuite.</p>
      <div class="duo"><form id="f-entrer"><h2>Se connecter</h2><div class="champs une">${champMail()}${champPasse()}</div><button type="submit" class="fort">Se connecter</button></form>
      <form id="f-lien"><h2>Créer un compte</h2><p>${ouvert ? 'Reçois un lien par e-mail, puis choisis ton mot de passe.' : 'Les inscriptions ne sont pas encore ouvertes à tous.'} Mot de passe oublié ? C'est le même lien.</p><div class="champs une"><label>Adresse e-mail<input id="mail2" type="email" autocomplete="email" required maxlength="254"></label></div><button type="submit">Recevoir le lien</button></form></div>
      <p class="d-note">Le site ne garde pas ton adresse e-mail, seulement une empreinte. <a href="legal.html#vie-privee">Ce qui est gardé, et comment l'effacer</a>. Ton compte Minecraft et son mot de passe ne sont jamais demandés.</p>`;
    formulaire('f-entrer', async () => { const m = $('mail').value; await Compte.appel('POST', '/entrer', { email: m, cle: await Compte.deriver(m, $('passe').value) }); await entre(); });
    formulaire('f-lien', async () => { const m = $('mail2').value.trim(); await Compte.appel('POST', '/lien', { email: m }); $('mail2').value = ''; dire(ouvert ? `C'est envoyé. Ouvre le message reçu à ${m} dans l'heure. Rien reçu ? Regarde dans les indésirables.` : `Si ${m} est autorisée ou a déjà un compte, un message est parti. Ouvre-le dans l'heure.`); });
  }
  function nouveauPasse(jeton, nouveau) {
    vue.innerHTML = `<form id="f-passe"><h2>${nouveau ? 'Crée ton compte' : 'Choisis un nouveau mot de passe'}</h2><div class="champs une">${champMail()}${champPasse(true, 'Mot de passe, 10 caractères au moins')}</div>${nouveau ? '<label class="coche p-age"><input type="checkbox" id="age" required><span>J\'ai 15 ans ou plus, ou mes parents sont d\'accord.</span></label>' : ''}<button type="submit" class="fort">${nouveau ? 'Créer mon compte' : 'Changer le mot de passe'}</button><p class="d-note">N'utilise pas le mot de passe de ton compte Minecraft.</p></form>`;
    formulaire('f-passe', async () => {
      const m = $('mail').value, p = $('passe').value; if (p.toLowerCase().includes(m.trim().toLowerCase().split('@')[0]) && m.split('@')[0].length > 3) throw new Error('Choisis un mot de passe qui ne contient pas ton adresse e-mail.');
      await Compte.appel('POST', '/passe', { jeton, email: m, cle: await Compte.deriver(m, p), age: nouveau ? $('age').checked : undefined }); await entre(nouveau ? 'Ton compte est créé.' : 'Ton mot de passe est changé. Tes autres appareils sont déconnectés.');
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
    if (moi.uuid) tableau(); else pseudo();
  }

  function pseudo() {
    vue.innerHTML = `<form id="f-pseudo"><h2>Quel est ton pseudo Minecraft ?</h2><p>Seul le pseudo est demandé, jamais ton mot de passe Minecraft. Il est envoyé à PlayerDB, qui donne l'identifiant du joueur.</p><div class="champs une"><label>Pseudo<input id="pseudo" required maxlength="16" pattern="\\w{2,16}" title="2 à 16 lettres sans accent, chiffres ou _" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(moi.pseudo || '')}"></label></div><button type="submit" class="fort">Associer</button></form>${reglages()}`;
    formulaire('f-pseudo', async () => {
      let x, code; try { const j = await (await fetch('https://playerdb.co/api/player/minecraft/' + encodeURIComponent($('pseudo').value), { signal: AbortSignal.timeout(15000) })).json(); x = j.data?.player; code = j.code; } catch { throw new Error('Le service qui identifie les joueurs ne répond pas. Réessaie dans un moment.'); }
      if (!x || !/^[0-9a-f]{32}$/.test(x.raw_id)) throw new Error(/invalid_username|not_found/.test(code) ? "Aucun compte Minecraft ne porte ce pseudo. Vérifie l'orthographe." : 'Le service qui identifie les joueurs ne répond pas. Réessaie dans un moment.');
      await Compte.appel('POST', '/minecraft', { uuid: x.raw_id, pseudo: x.username }); moi.uuid = x.raw_id; moi.pseudo = x.username; garde = null; tableau(); await lireProfil();
    });
    brancherReglages();
  }

  async function lireProfil(id) {
    if (!id || !brut) {
      dire('Lecture de ton profil…'); brut = await Compte.appel('GET', '/profil'); choix = Profil.liste(brut);
      if (!choix.length) throw new Error("Hypixel ne montre aucun profil SkyBlock pour ce pseudo.");
    }
    const p = id || (choix.some(x => x.id === garde?.r.id) ? garde.r.id : (choix.find(x => x.choisi) || choix[0]).id);
    let jardin = null; try { jardin = await Compte.appel('GET', '/garden?profil=' + p); } catch { /* le reste du profil suffit : le Garden est noté comme non lu */ }
    const r = await Profil.lire(brut, moi.uuid, p, window.METIERS.niveaux, jardin); if (!r) throw new Error('Ce profil est illisible.');
    if (!r.jardin) r.manque.push('The Garden');
    for (const [k, v] of Object.entries(Profil.remplir(r, { ...window, ECLATS: C.ECLATS }, k => memoire.lire(k, null)))) memoire.ecrire(k, v);
    const { objets, attributs, noeuds, collection, ...leger } = r; garde = { t: Date.now(), uuid: moi.uuid, r: { ...leger, acc: window.ACCESSOIRES.familles.filter(f => f.some(i => objets.some(e => e.id === i))).length } }; memoire.ecrire('profil', garde);
    dire('Profil lu. Tes pages sont remplies.'); tableau(); Compte.envoyer().catch(() => {});
  }

  // Conditions de niveau d'une pièce : première qui n'est pas remplie, ou null.
  function bloque(l, r) {
    for (const i of String(l[5] || '').split('+')) for (const [t, a, b] of window.METIERS.pieces[i]?.c || []) {
      if (t === 'skill' && r.niveaux[a] !== undefined && r.niveaux[a] < b) return [`${window.METIERS.niveaux[a].n} ${b}`, b - r.niveaux[a]];
      if (t === 'hotm' && r.hotm !== null && r.hotm < a) return [`Heart of the Mountain ${a}`, a - r.hotm]; if (t === 'garden' && r.jardin?.n != null && r.jardin.n < a) return [`Garden ${a}`, a - r.jardin.n];
    }
    return null;
  }
  function conseils(m, r, budget) {
    const d = M[m], v = memoire.lire('metiers-maxer-vue', {})[m] || {}, faits = memoire.lire('metiers-maxer', {}), [stat, nom] = d.stats.find(s => s[0] === v.stat) || d.stats[0], cible = (d.cibles.find(c => c[0] === v.cible) || d.cibles[0])[0];
    const etat = l => Math.min(l[4], faits[`${m}/${l[0]}`] || 0), dur = o => !o.t, base = d.base?.[stat] || 0, prix = i => Moyens.meilleur(i)?.c ?? null, max = l => l[4], lim = d.plafond?.[stat], plaf = lim?.[cible] ?? lim ?? Infinity;
    const moiT = C.total(d.lignes, etat, stat, cible, dur, base), haut = Math.min(plaf, C.total(d.lignes, max, stat, cible, dur, base)), tous = moiT >= plaf ? [] : C.suivants(d.lignes, etat, stat, cible, prix, dur, base);
    const ok = tous.filter(x => x.c <= budget && !bloque(x.l, r)).slice(0, 3), bientot = tous.map(x => ({ ...x, b: bloque(x.l, r) })).filter(x => x.b).sort((a, b) => a.b[1] - b.b[1])[0], u = /^(sc|dh)$/.test(stat) ? ' %' : '';
    const cher = tous.find(x => x.c > budget && !bloque(x.l, r));
    return `<article class="objet"><h2><a href="metiers.html#${m}/maxer">${METIERS[m]}</a></h2><p>${nom}${d.cibles.length > 1 ? `, ${esc(d.cibles.find(c => c[0] === cible)[1])}` : ''} : <b>${nf1.format(moiT)}${u}</b> sur ${nf1.format(haut)}${u}</p><progress class="mx-barre" max="100" value="${Math.min(100, moiT / haut * 100)}" aria-label="Avancement"></progress>
      ${ok.length ? `<ol class="mx-suite">${ok.map(({ l, g, c }) => { const a = C.achats(l, etat(l), cible), i = a && Object.keys(a)[0]; return `<li>${i ? dessin(i) : ''}<div><b>${esc(l[2])}</b><small>+${nf1.format(g)}${u} de ${nom}</small></div><b>${coins(c)}</b></li>`; }).join('')}</ol>` : `<p>${moiT >= plaf ? 'Tu es au plafond : rien à acheter.' : cher ? `Rien d'utile sous ce budget. Le prochain achat : ${esc(cher.l[2])}, ${coins(cher.c)}.` : 'Plus rien à acheter. Le reste se gagne en jeu.'}</p>`}
      ${bientot ? `<p class="d-note">Bientôt, avec ${esc(bientot.b[0])} : ${esc(bientot.l[2])}, +${nf1.format(bientot.g)}${u}.</p>` : ''}</article>`;
  }
  function tableau() {
    const r = garde?.r, N = window.METIERS.niveaux, b = lireMontant(memoire.lire('parcours-budget', '')) ?? ((r?.bourse || 0) + (r?.banque || 0));
    vue.innerHTML = `<div class="p-tete2"><p><b>${esc(moi.pseudo)}</b>${r ? `, profil ${esc(r.nom)}${r.niveauSb !== null ? `, SkyBlock ${r.niveauSb}` : ''}.<br><small>Lu le ${new Date(garde.t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small>` : ''}</p><button type="button" class="fort" id="lire">${r ? 'Actualiser' : 'Lire mon profil'}</button></div>
      ${choix.length > 1 ? `<div class="champs filtre"><label>Profil<select id="choix">${choix.map(x => `<option value="${esc(x.id)}"${x.id === r?.id ? ' selected' : ''}>${esc(x.nom)}${x.mode ? ` (${esc(x.mode)})` : ''}</option>`).join('')}</select></label></div>` : ''}
      ${r ? `<div class="tuiles">${[['Foraging', 'FORAGING'], ['Farming', 'FARMING'], ['Mining', 'MINING'], ['Fishing', 'FISHING'], ['Combat', 'COMBAT']].map(([n, k]) => [n, r.niveaux[k]]).concat([['Catacombs', r.cata]]).map(([n, x]) => `<div><span>${n}</span><b>${x ?? 'Non lu'}</b></div>`).join('')}</div>
      <h2>Quoi acheter ensuite</h2><p>Du moins cher au plus cher par point gagné, avec ce que ton niveau permet.</p><div class="champs filtre"><label>Budget<input id="budget" inputmode="decimal" autocomplete="off" placeholder="${esc(coins((r.bourse || 0) + (r.banque || 0)))}" value="${esc(memoire.lire('parcours-budget', ''))}" aria-describedby="b-aide"><small id="b-aide">Vide : ta bourse et ta banque.</small></label></div>
      <div class="cartes p-cartes" id="conseils">${Object.keys(METIERS).map(m => conseils(m, r, b)).join('')}</div>
      <h2>Tes pages sont remplies</h2><ul class="p-liens"><li><a href="metiers.html#foraging">Métiers</a> : niveaux et pièces cochés.</li><li><a href="donjons.html#stuff">Donjons</a> : Catacombs, Combat, banque et pièces.</li><li><a href="collections.html#accessoires">Accessoires</a> : ${r.acc} famille${r.acc > 1 ? 's' : ''} sur ${window.ACCESSOIRES.familles.length}.</li><li><a href="minions.html#places">Minions</a> : ${Object.values(r.minions).reduce((s, n) => s + n, 0)} fabrications notées, coopérative comprise.</li><li><a href="quetes.html#slayers/zombie">Slayers</a> et <a href="collections.html#objets">collections</a> : ton avancement.</li></ul>
      ${r.manque.length ? `<p class="d-note">Hypixel n'a pas donné : ${[...new Set(r.manque)].map(esc).join(', ')}. Active l'API dans les réglages de SkyBlock en jeu, ou coche à la main. Une case déjà cochée le reste, même si l'objet est vendu.</p>` : ''}` : '<p>Le site lit ton profil public à ta demande, puis remplit ses pages. Rien ne change en jeu.</p>'}${reglages()}`;
    $('lire').onclick = e => agir(e.target, 'Lecture…', () => { brut = null; return lireProfil(); });
    if ($('choix')) $('choix').onchange = e => agir(null, '', () => lireProfil(e.target.value));
    if ($('budget')) $('budget').onchange = e => { const v = e.target.value.trim(); if (v && lireMontant(v) === null) { dire('Écris un montant, par exemple 5M ou 200k.', true); return; } dire(); memoire.ecrire('parcours-budget', v); tableau(); $('budget').focus(); };
    brancherReglages();
  }
  function reglages() {
    return `<details id="reglages"><summary>Mon compte</summary><p>Ta progression est gardée sur ton compte et te suit sur tes appareils connectés.</p><div class="p-boutons">${moi.uuid ? '<button type="button" data-c="pseudo">Changer de pseudo</button>' : ''}<button type="button" data-c="sortir">Se déconnecter</button><button type="button" data-c="partout">Déconnecter tous mes appareils</button><button type="button" data-c="donnees">Télécharger mes données</button></div>
      <h3>Supprimer mon compte</h3><p>Le compte et la progression gardée en ligne sont effacés tout de suite, pour de bon. Celle de cet appareil reste.</p><form id="f-supprimer"><div class="champs une">${champMail()}${champPasse()}</div><button type="submit">Supprimer mon compte</button></form></details>`;
  }
  function brancherReglages() {
    const fini = t => { moi = null; garde = null; brut = null; choix = []; Compte.noter(null); return charger().then(() => dire(t)); };
    $('reglages').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b) return; const k = b.dataset.c;
      agir(b, 'Un instant…', async () => {
        if (k === 'pseudo') return pseudo();
        if (k === 'donnees') { const [m, p] = [await Compte.appel('GET', '/moi'), await Compte.appel('GET', '/progression')], a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ compte: m, progression: p.corps ? JSON.parse(p.corps) : null }, null, 1)], { type: 'application/json' })); a.href = u; a.download = 'mon-compte-carnet-skyblock.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4); return; }
        await Compte.envoyer().catch(() => {}); await Compte.appel('POST', k === 'partout' ? '/sortir-partout' : '/sortir', {}); await fini('Tu es déconnecté. Ta progression reste sur cet appareil.');
      });
    };
    formulaire('f-supprimer', async () => { const f = $('f-supprimer'); await Compte.appel('POST', '/supprimer', { cle: await Compte.deriver(f.querySelector('#mail').value, f.querySelector('#passe').value) }); await fini('Ton compte est supprimé.'); });
  }

  await agir(null, '', async () => {
    const j = /^#lien=([0-9a-f]{64})$/.exec(location.hash)?.[1];
    // Le lien reçu par e-mail ne reste ni dans l'adresse ni dans l'historique.
    if (j) { history.replaceState(null, '', location.pathname); try { nouveauPasse(j, (await Compte.appel('POST', '/lien/voir', { jeton: j })).nouveau); return; } catch (e) { await charger(); throw e; } }
    await charger(); const t = sessionStorage.getItem('parcours'); if (t) { sessionStorage.removeItem('parcours'); dire(t); }
  });
  $('releve').hidden = false; Prix.suivre(() => { Moyens.vider(); if (moi?.uuid && garde && !vue.contains(document.activeElement)) { const o = $('reglages')?.open; tableau(); $('reglages').open = o; } });
})();
