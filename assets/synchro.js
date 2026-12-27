// Compte : appels au serveur et progression partagée entre appareils. Chargé seulement si un compte est ouvert ici, ou par parcours.html.
// carnet.compte = { v: version connue du serveur, b: empreintes de chaque clé au dernier échange }. Jamais de mot de passe ni de jeton ici.
const Compte = (() => {
  async function appel(methode, chemin, corps) {
    let r; try { r = await fetch(SERVEUR + chemin, { method: methode, credentials: 'include', body: corps === undefined ? undefined : typeof corps === 'string' ? corps : JSON.stringify(corps), signal: AbortSignal.timeout(20000) }); } catch { throw Object.assign(new Error(L('Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.', 'The server is not responding. Check your connection, then try again.')), { statut: 0 }); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error((EN && j.error) || j.erreur || L('Le serveur a eu un problème. Réessaie dans un moment.', 'The server had a problem. Try again in a moment.')), { statut: r.status, attente: j.attente });
    return j;
  }
  // Le mot de passe ne quitte jamais l'appareil : seul ce résultat, long à calculer, est envoyé. Ne rien changer ici, les comptes existants en dépendent.
  async function deriver(email, passe) {
    const e = new TextEncoder(), sel = await crypto.subtle.digest('SHA-256', e.encode('carnet-skyblock|1|' + email.trim().toLowerCase())), k = await crypto.subtle.importKey('raw', e.encode(passe.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
    return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: 600000 }, k, 256))].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const etat = () => memoire.lire('compte', null), noter = e => { if (e) memoire.ecrire('compte', e); else for (const k of ['compte', 'profil']) localStorage.removeItem('carnet.' + k); boutonCompte(); };
  const ici = () => JSON.parse(Sauvegarde.creer(localStorage, '')).donnees, pareil = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]); };
  let occupe = null;
  // Rend vrai si la progression d'ici a changé : la page doit être rechargée.
  async function faireRecevoir() {
    const e = etat(), j = await appel('GET', '/progression'); if (!e || !j.corps || j.version === e.v) return false;
    const lu = Sauvegarde.lire(j.corps), venu = lu.donnees || {}, change = Sauvegarde.reunir(localStorage, venu, e.b);
    noter({ v: j.version, b: Sauvegarde.empreintes(venu) }); return change;
  }
  async function faireEnvoyer() {
    const e = etat(); if (!e) return; const d = ici(), b = Sauvegarde.empreintes(d); if (pareil(b, e.b)) return;
    noter({ v: (await appel('PUT', '/progression?version=' + e.v, JSON.stringify({ carnet: 1, donnees: d }))).version, b });
  }
  const seul = f => async () => { while (occupe) await occupe.catch(() => {}); occupe = f(); try { return await occupe; } finally { occupe = null; } };
  const recevoir = seul(faireRecevoir), envoyer = seul(faireEnvoyer);
  // Une erreur ne gêne jamais la page : la progression reste sur l'appareil et repart au prochain essai. Session finie : on oublie le compte, pas la progression.
  const calme = f => f().catch(x => { if (x.statut === 401) noter(null); });
  function demarrer() {
    if (etat()) calme(async () => { if (await recevoir()) location.reload(); else await envoyer(); });
    setInterval(() => { if (!document.hidden && etat()) calme(envoyer); }, 60000);
    let parti = 0;
    // On envoie en quittant l'onglet, et on relit en y revenant : un autre appareil a pu avancer. Jamais de mélange pendant l'usage, la page garde sa liste en mémoire.
    document.addEventListener('visibilitychange', () => {
      if (!etat()) return;
      if (document.hidden) { parti = Date.now(); calme(envoyer); } else if (Date.now() - parti > 60000) calme(async () => { if (await recevoir()) location.reload(); });
    });
  }
  return { appel, deriver, etat, noter, recevoir, envoyer, demarrer };
})();
Compte.demarrer();
