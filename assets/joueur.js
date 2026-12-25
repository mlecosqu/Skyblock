// Page d'un joueur (joueur.html#pseudo) : liens vers ses profils, annonces et enchères en cours. Rien n'est enregistré.
{
  let pseudo = '', uuid = null, tour = 0, trouve = null, onglet = 'ventes';
  const dire = (t, alerte) => { $('etat').textContent = t; $('etat').className = alerte ? 'alerte' : ''; };

  function liens() {
    const p = encodeURIComponent(pseudo);
    $('liens').innerHTML = `<a class="bouton" href="https://sky.shiiyu.moe/stats/${p}">${L('Profil sur SkyCrypt', 'Profile on SkyCrypt')}</a><a class="bouton" href="https://plancke.io/hypixel/player/stats/${p}">${L('Stats sur Plancke', 'Stats on Plancke')}</a>${uuid ? `<a class="bouton" href="https://sky.coflnet.com/player/${uuid}">${L('Anciennes ventes sur SkyCofl', 'Past sales on SkyCofl')}</a>` : ''}<button type="button" id="partage">${L('Copier le lien', 'Copy link')}</button>`;
    $('partage').onclick = e => copier(e.target, location.href);
  }

  async function ouvrir() {
    const t = ++tour;
    let p = ''; try { p = decodeURIComponent(location.hash.slice(1)); } catch { /* adresse abîmée */ }
    pseudo = p; uuid = null; trouve = null; onglet = 'ventes';
    $('fiche-joueur').hidden = $('resultats').hidden = true; $('lecture').hidden = false; repos();
    if (!p) { $('titre').textContent = L('Joueurs', 'Players'); document.title = L('Joueur SkyBlock', 'SkyBlock player'); dire(L('Tape un pseudo Minecraft pour voir ses annonces en cours et ouvrir ses profils.', 'Type a Minecraft username to see their current auctions and open their profiles.')); return; }
    $('titre').textContent = p; document.title = L(`${p} : joueur SkyBlock`, `${p}: SkyBlock player`);
    if (!Recherche.PSEUDO.test(p)) { dire(L('Ce pseudo n\'est pas valide : 2 à 16 lettres sans accent, chiffres ou « _ ».', 'That username is not valid. Use 2 to 16 letters without accents, digits or "_".'), 1); return; }
    dire(L('Recherche du joueur…', 'Looking up the player…'));
    try {
      const r = await fetch('https://playerdb.co/api/player/minecraft/' + p, { signal: AbortSignal.timeout(15000) }), j = await r.json();
      if (t !== tour) return;
      const x = j.data?.player;
      if (x && /^[0-9a-f]{32}$/.test(x.raw_id)) { uuid = x.raw_id; pseudo = x.username; $('titre').textContent = pseudo; dire(''); }
      else if (/invalid_username|not_found/.test(j.code)) { dire(L('Aucun compte Minecraft ne porte ce pseudo. Vérifie l\'orthographe.', 'No Minecraft account has that username. Check the spelling.'), 1); return; }
      else throw new Error(j.code);
    } catch { if (t !== tour) return; dire(L('Le service qui identifie les joueurs ne répond pas. Les profils ci-dessous restent accessibles, mais pas les annonces. Réessaie dans un moment.', 'The player lookup service is not responding. You can still open the profiles below, but not the auctions. Try again in a moment.'), 1); $('lecture').hidden = true; }
    liens(); $('fiche-joueur').hidden = false;
  }

  function repos() { $('lire').hidden = false; $('stop').hidden = $('avance').hidden = true; $('avance').value = 0; }
  const reste = ms => ms <= 0 ? L('terminée', 'ended') : L('dans ', 'in ') + duree(ms / 1000);

  function carte(x, offre) {
    const l = offre ? [[L('Son offre', 'Their bid'), plein(x.sienne)], [L('Meilleure offre', 'Highest bid'), plein(x.haute)], ['Position', x.sienne >= x.haute ? L('En tête', 'Winning') : L('Dépassée', 'Outbid')]]
      : x.bin ? [[L('Prix', 'Price'), plein(x.prix)]] : [[L('Prix de départ', 'Starting bid'), plein(x.prix)], [L('Meilleure offre', 'Highest bid'), x.haute ? plein(x.haute) : L('Aucune', 'None')]];
    return `<article>${dessin(x.cle || 'INCONNU')}<div><h2 class="r-${esc(x.tier)}">${esc(x.nom)}</h2><span class="badge">${x.bin ? 'BIN' : L('Enchère', 'Auction')}</span>
      <dl>${[...l, [L('Fin', 'Ends'), `${quand(x.fin)}, ${reste(x.fin - Date.now())}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="actions"><button type="button" data-cmd="${esc(x.uuid)}">${L('Copier la commande', 'Copy command')}</button>${x.cle ? `<a class="bouton" href="${lieu(x.cle)}">${L("Prix de l'objet", 'Item price')}</a>` : ''}</div></div></article>`;
  }
  function afficher() {
    const l = trouve[onglet];
    for (const b of document.querySelectorAll('[data-o]')) { b.setAttribute('aria-pressed', b.dataset.o === onglet); b.textContent = `${b.dataset.o === 'ventes' ? L('Annonces', 'Auctions') : L('Ses offres', 'Their bids')} (${trouve[b.dataset.o].length})`; }
    $('annonces').innerHTML = l.map(x => carte(x, onglet === 'offres')).join('') || `<p>${onglet === 'ventes' ? L('Aucune annonce en cours pour ce joueur.', 'This player has no current auctions.') : L('Ce joueur n\'a placé aucune offre sur une enchère en cours.', 'This player has no bids on current auctions.')}</p>`;
    $('resultats').hidden = false;
  }

  $('lire').onclick = async () => {
    const t = tour; let arret = false;
    $('lire').hidden = true; $('stop').hidden = $('avance').hidden = false; $('resultats').hidden = true;
    $('stop').onclick = () => { arret = true; repos(); dire(L('Recherche arrêtée.', 'Search stopped.')); $('lire').focus(); };
    dire(L('Lecture de l\'hôtel des ventes…', 'Reading the Auction House…'));
    const continuer = () => !arret && t === tour;
    try {
      const r = await HDVLecture.joueur(uuid, (n, total) => { if (continuer()) { $('avance').max = total; $('avance').value = n; } return continuer(); });
      if (!continuer()) return;
      trouve = r; repos(); $('lire').textContent = L('Relire ses annonces', 'Read auctions again');
      dire(L(`Annonces lues le ${quand(r.t)}.`, `Auctions read on ${quand(r.t)}.`)); afficher();
    } catch { if (continuer()) { repos(); dire(L('L\'hôtel des ventes n\'a pas pu être lu en entier. Vérifie ta connexion, puis réessaie.', 'The Auction House could not be read in full. Check your connection, then try again.'), 1); } }
  };
  $('resultats').onclick = e => {
    const o = e.target.closest('[data-o]'), c = e.target.closest('[data-cmd]');
    if (o) { onglet = o.dataset.o; afficher(); }
    if (c) copier(c, '/viewauction ' + c.dataset.cmd);
  };
  addEventListener('hashchange', () => { ouvrir(); scrollTo(0, 0); $('titre').focus({ preventScroll: true }); });
  ouvrir();
}
