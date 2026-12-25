// Page d'un joueur (joueur.html#pseudo) : liens vers ses profils, annonces et enchères en cours. Rien n'est enregistré.
{
  let pseudo = '', uuid = null, tour = 0, trouve = null, onglet = 'ventes';
  const dire = (t, alerte) => { $('etat').textContent = t; $('etat').className = alerte ? 'alerte' : ''; };

  function liens() {
    const p = encodeURIComponent(pseudo);
    $('liens').innerHTML = `<a class="bouton" href="https://sky.shiiyu.moe/stats/${p}">Profil sur SkyCrypt</a><a class="bouton" href="https://plancke.io/hypixel/player/stats/${p}">Stats sur Plancke</a>${uuid ? `<a class="bouton" href="https://sky.coflnet.com/player/${uuid}">Anciennes ventes sur SkyCofl</a>` : ''}<button type="button" id="partage">Copier le lien</button>`;
    $('partage').onclick = e => copier(e.target, location.href);
  }

  async function ouvrir() {
    const t = ++tour;
    let p = ''; try { p = decodeURIComponent(location.hash.slice(1)); } catch { /* adresse abîmée */ }
    pseudo = p; uuid = null; trouve = null; onglet = 'ventes';
    $('fiche-joueur').hidden = $('resultats').hidden = true; $('lecture').hidden = false; repos();
    if (!p) { $('titre').textContent = 'Joueurs'; document.title = 'Joueur SkyBlock'; dire('Tape un pseudo Minecraft pour voir ses annonces en cours et ouvrir ses profils.'); return; }
    $('titre').textContent = p; document.title = `${p} : joueur SkyBlock`;
    if (!Recherche.PSEUDO.test(p)) { dire('Ce pseudo n\'est pas valide : 2 à 16 lettres sans accent, chiffres ou « _ ».', 1); return; }
    dire('Recherche du joueur…');
    try {
      const r = await fetch('https://playerdb.co/api/player/minecraft/' + p, { signal: AbortSignal.timeout(15000) }), j = await r.json();
      if (t !== tour) return;
      const x = j.data?.player;
      if (x && /^[0-9a-f]{32}$/.test(x.raw_id)) { uuid = x.raw_id; pseudo = x.username; $('titre').textContent = pseudo; dire(''); }
      else if (/invalid_username|not_found/.test(j.code)) { dire('Aucun compte Minecraft ne porte ce pseudo. Vérifie l\'orthographe.', 1); return; }
      else throw new Error(j.code);
    } catch { if (t !== tour) return; dire('Le service qui identifie les joueurs ne répond pas. Les profils ci-dessous restent accessibles, mais pas les annonces. Réessaie dans un moment.', 1); $('lecture').hidden = true; }
    liens(); $('fiche-joueur').hidden = false;
  }

  function repos() { $('lire').hidden = false; $('stop').hidden = $('avance').hidden = true; $('avance').value = 0; }
  const reste = ms => ms <= 0 ? 'terminée' : 'dans ' + duree(ms / 1000);

  function carte(x, offre) {
    const l = offre ? [['Son offre', plein(x.sienne)], ['Meilleure offre', plein(x.haute)], ['Position', x.sienne >= x.haute ? 'En tête' : 'Dépassée']]
      : x.bin ? [['Prix', plein(x.prix)]] : [['Prix de départ', plein(x.prix)], ['Meilleure offre', x.haute ? plein(x.haute) : 'Aucune']];
    return `<article>${dessin(x.cle || 'INCONNU')}<div><h2 class="r-${esc(x.tier)}">${esc(x.nom)}</h2><span class="badge">${x.bin ? 'BIN' : 'Enchère'}</span>
      <dl>${[...l, ['Fin', `${quand(x.fin)}, ${reste(x.fin - Date.now())}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="actions"><button type="button" data-cmd="${esc(x.uuid)}">Copier la commande</button>${x.cle ? `<a class="bouton" href="${lieu(x.cle)}">Prix de l'objet</a>` : ''}</div></div></article>`;
  }
  function afficher() {
    const l = trouve[onglet];
    for (const b of document.querySelectorAll('[data-o]')) { b.setAttribute('aria-pressed', b.dataset.o === onglet); b.textContent = `${b.dataset.o === 'ventes' ? 'Annonces' : 'Ses offres'} (${trouve[b.dataset.o].length})`; }
    $('annonces').innerHTML = l.map(x => carte(x, onglet === 'offres')).join('') || `<p>${onglet === 'ventes' ? 'Aucune annonce en cours pour ce joueur.' : 'Ce joueur n\'a placé aucune offre sur une enchère en cours.'}</p>`;
    $('resultats').hidden = false;
  }

  $('lire').onclick = async () => {
    const t = tour; let arret = false;
    $('lire').hidden = true; $('stop').hidden = $('avance').hidden = false; $('resultats').hidden = true;
    $('stop').onclick = () => { arret = true; repos(); dire('Recherche arrêtée.'); $('lire').focus(); };
    dire('Lecture de l\'hôtel des ventes…');
    const continuer = () => !arret && t === tour;
    try {
      const r = await HDVLecture.joueur(uuid, (n, total) => { if (continuer()) { $('avance').max = total; $('avance').value = n; } return continuer(); });
      if (!continuer()) return;
      trouve = r; repos(); $('lire').textContent = 'Relire ses annonces';
      dire(`Annonces lues le ${quand(r.t)}.`); afficher();
    } catch { if (continuer()) { repos(); dire('L\'hôtel des ventes n\'a pas pu être lu en entier. Vérifie ta connexion, puis réessaie.', 1); } }
  };
  $('resultats').onclick = e => {
    const o = e.target.closest('[data-o]'), c = e.target.closest('[data-cmd]');
    if (o) { onglet = o.dataset.o; afficher(); }
    if (c) copier(c, '/viewauction ' + c.dataset.cmd);
  };
  addEventListener('hashchange', () => { ouvrir(); scrollTo(0, 0); $('titre').focus({ preventScroll: true }); });
  ouvrir();
}
