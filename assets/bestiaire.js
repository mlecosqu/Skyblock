// Page « Bestiary ». Adresse : #identifiant d'une famille, ou #nom. Calculs : assets/bestiaire-calc.js.
// Clé carnet.bestiaire : kills notés par le joueur { famille: nombre }.
(() => {
  const B = window.BESTIAIRE, C = BestiaireCalc, LX = Lieux.preparer(window), garde = memoire.lire('profil', null), lus = garde?.r?.kills || null, VUS = 12;
  const rom = n => 'X'.repeat(n / 10 | 0) + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10], P = EN ? ':' : ' :';
  let notes = memoire.lire('bestiaire', {}), tout = false, cle = null;
  const kills = id => Math.max(lus?.[id] || 0, notes[id] || 0), faits = () => Object.fromEntries(B.f.map(f => [C.id(f), kills(C.id(f))]));
  const NOMS = L({ dynamic: 'Private Island', farming_1: 'The Farming Islands', 'fishing/fishing': 'Pêche : eau', 'fishing/lava': 'Pêche : lave', 'fishing/spooky_festival': 'Pêche : Spooky Festival', 'fishing/fishing_festival': 'Pêche : Fishing Festival', 'fishing/winter': 'Pêche : hiver', 'fishing/backwater_bayou': 'Pêche : Backwater Bayou', jerry: 'Maire Jerry' },
    { 'fishing/fishing': 'Fishing: water', 'fishing/lava': 'Fishing: lava', 'fishing/spooky_festival': 'Fishing: Spooky Festival', 'fishing/fishing_festival': 'Fishing: Fishing Festival', 'fishing/winter': 'Fishing: winter', 'fishing/backwater_bayou': 'Fishing: Backwater Bayou', jerry: 'Mayor Jerry' });
  const zone = i => { const [k, n] = B.z[i]; return NOMS[k] || (k.startsWith('safari/') ? 'Safari' + P + ' ' + n : n); };
  // Condition d'une zone d'évènement.
  const QUAND = { spooky_festival: L('Pendant le Spooky Festival, de 19 h à 7 h du jeu.', 'During the Spooky Festival, from 7 PM to 7 AM in game.'), 'fishing/spooky_festival': L('Se pêche pendant le Spooky Festival.', 'Fished during the Spooky Festival.'), 'fishing/fishing_festival': L('Se pêche pendant le Fishing Festival, les trois premiers jours de chaque mois du jeu quand Marina est maire.', 'Fished during the Fishing Festival, the first three days of each in-game month when Marina is mayor.'), 'fishing/winter': L('Se pêche à Jerry’s Workshop, ouvert tout le mois de décembre, et le reste de l’année pendant le Late Winter du jeu.', 'Fished at Jerry’s Workshop, open all of December, and during the in-game Late Winter the rest of the year.'), mythological_creatures: L('En creusant des terriers pendant le Mythological Ritual, avec Diana.', 'By digging burrows during the Mythological Ritual, with Diana.'), jerry: L('Avec le perk Jerrypocalypse du maire Jerry.', 'With mayor Jerry’s Jerrypocalypse perk.') };
  // Les mêmes noms existent sur plusieurs îles : un lieu n'est donné que pour la bonne.
  const SANS = /^(dynamic|catacombs|kuudra|spooky_festival|mythological_creatures|jerry)$/, ILE = { crystal_hollows: 'Crystal Hollows', garden: 'The Garden' };
  const trouver = f => { const [k] = B.z[f[1]], ile = ILE[k] || k.replace(/\/.*/, ''); return SANS.test(k) && f[0] !== 'Headless Horseman' ? null : LX.betes.find(x => (x.n === f[0] || x.autres.includes(f[0])) && (/^fishing\//.test(k) || f[0] === 'Headless Horseman' || x.ile === ile || x.nomIle === ile)); };
  function lieu(f) {
    const [k] = B.z[f[1]], b = trouver(f);
    const l = b ? [...new Map(b.z.map(z => [z.n, z])).values()].map(z => `<a href="${Lieux.adresse(z.ile, z.p, z.n)}">${esc(z.n)}</a>`) : [];
    return `<p><b>${L('Où ?', 'Where?')}</b> ${b && b.nomIle !== zone(f[1]) ? esc(b.nomIle) : esc(zone(f[1]))}${l.length ? `${P} ${l.join(', ')}` : ''}. ${b?.note || ''} ${f[0] === 'Headless Horseman' ? '' : QUAND[k] || ''}${!b && !QUAND[k] && !SANS.test(k) ? L('Lieu précis inconnu du site.', 'The site does not know the exact place.') : ''}</p>`;
  }
  function gain(x) {
    const z = B.z[x.f[1]][0], s = x.f[2][0] === 'c' ? L(`Chaque palier donne +1 SkyBlock XP. Pour une créature de chasse, le wiki annonce aussi +1 de Hunting Fortune et +10 % de Hunting XP contre elle.`, 'Each tier gives +1 SkyBlock XP. For a hunting creature, the wiki also lists +1 Hunting Fortune and +10% Hunting XP against it.')
      : z === 'garden' ? L('Chaque palier donne +1 SkyBlock XP. Pour les pests, le wiki annonce aussi +0,4 de Farming Fortune.', 'Each tier gives +1 SkyBlock XP. For pests, the wiki also lists +0.4 Farming Fortune.')
      : L(`Chaque palier donne +1 SkyBlock XP, et +3 de Strength et de Magic Find contre cette famille. Tu en es à +${3 * x.t}.`, `Each tier gives +1 SkyBlock XP, and +3 Strength and Magic Find against this family. You are at +${3 * x.t}.`);
    return `<p>${s}</p>`;
  }
  const corps = x => `${lieu(x.f)}${gain(x)}${C.enGroupe(B, x.f) ? `<p>${L('Dans un donjon ou à Kuudra, les kills des créatures partagées comptent pour toute l’équipe.', 'In a dungeon or Kuudra, kills of shared mobs count for the whole party.')}</p>` : ''}
    <ol class="bt-p" aria-label="${L('Kills par palier', 'Kills per tier')}">${x.s.map((v, i) => `<li${i < x.t ? ' class="ok"' : i === x.t ? ' class="la"' : ''}><b>${rom(i + 1)}</b> ${nf.format(v)}</li>`).join('')}</ol>
    <label class="bt-k">${L('Tes kills', 'Your kills')}<input inputmode="numeric" autocomplete="off" data-kills="${x.id}" value="${x.n || ''}" placeholder="0"></label><small>${lus ? L('Lus dans ton profil. Tu peux noter un nombre plus grand.', 'Read from your profile. You can enter a higher number.') : L('Écris ceux du menu Bestiary du jeu (/be).', 'Enter the ones from the game’s Bestiary menu (/be).')}</small>`;
  const ligne = x => `<details class="bt" id="b-${x.id}"><summary><i class="w-image" data-bete="${esc(x.f[0])}"></i><span><b>${esc(x.f[0])}</b><small>${esc(zone(x.f[1]))} · ${x.t ? L(`palier ${rom(x.t)} sur ${rom(x.max)}`, `tier ${rom(x.t)} of ${rom(x.max)}`) : L('pas commencé', 'not started')}</small></span><span class="bt-m">${x.but === null ? `<b>${L('Au maximum', 'Maxed')}</b>` : `<b>${L(`Encore ${nf.format(x.manque)}`, `${nf.format(x.manque)} more`)}</b><small>${L('pour le palier', 'for tier')} ${rom(x.t + 1)}</small>`}</span>${x.but === null ? '' : `<progress class="mx-barre" max="${x.but}" value="${x.n}" aria-label="${L('Vers le palier', 'Towards tier')} ${rom(x.t + 1)}"></progress>`}</summary><div class="bt-d"></div></details>`;

  let etats = null;
  function tete(b) {
    const connu = lus || Object.values(notes).some(Boolean), reclame = garde?.r?.bestiaire, dus = lus && Number.isFinite(reclame) ? Math.floor(C.bilan(B, lus).t / 10) - reclame : 0;
    $('tete').innerHTML = connu ? `<div class="tuiles"><div><span>${L('Paliers atteints', 'Tiers reached')}</span><b>${nf.format(b.t)}</b><small>${L('sur', 'of')} ${nf.format(b.max)}</small></div><div><span>SkyBlock XP</span><b>${nf.format(b.xp)}</b><small>${L('sur', 'of')} ${nf.format(b.xpMax)}</small></div><div><span>Milestone</span><b>${b.milestone}</b><small>${L(`encore ${b.avant} palier${b.avant > 1 ? 's' : ''} avant le suivant`, `${b.avant} more tier${b.avant > 1 ? 's' : ''} to the next one`)}</small></div><div><span>${L('Familles finies', 'Families maxed')}</span><b>${b.finies}</b><small>${L('sur', 'of')} ${B.f.length}</small></div></div>${dus > 0 ? `<p class="alerte">${L(`D’après nos calculs, ${dus} Milestone${dus > 1 ? 's' : ''} attend${dus > 1 ? 'ent' : ''} d’être récupéré${dus > 1 ? 's' : ''}. Ouvre le menu Bestiary du jeu avec /be pour le vérifier.`, `By our count, ${dus} Milestone${dus > 1 ? 's are' : ' is'} waiting to be claimed. Open the Bestiary menu in game with /be to check.`)}</p>` : ''}`
      : `<p class="alerte">${garde ? L('Ton profil a été lu avant l’arrivée de cette page, ou Hypixel ne donne pas tes kills. Clique sur « Actualiser » dans <a href="parcours.html">Mon parcours</a>.', 'Your profile was read before this page existed, or Hypixel does not give your kills. Click “Refresh” in <a href="parcours.html">My path</a>.') : L('Sans tes kills, la liste part de zéro. Relie ton profil dans <a href="parcours.html">Mon parcours</a>, ou note tes kills en ouvrant une famille.', 'Without your kills, the list starts from zero. Link your profile in <a href="parcours.html">My path</a>, or open a family to enter your kills.')}</p>`;
  }
  function afficher() {
    const b = C.bilan(B, faits()), z = $('zone').value, tri = $('tri').value, ev = $('events').checked; etats = new Map(b.l.map(x => [x.id, x])); tete(b);
    const dedans = b.l.filter(x => z === '' ? ev || !C.enEvenement(B, x.f) : x.f[1] === +z);
    const l = tri === 'finies' ? dedans.filter(x => x.but === null) : C.proches(dedans, tri), n = tout ? l.length : VUS, k = l.slice(0, 10).reduce((a, x) => a + x.manque, 0);
    $('liste').innerHTML = l.length ? (tri === 'finies' ? '' : `<p>${L(`Les ${Math.min(10, l.length)} premiers paliers demandent ${nf.format(k)} kills et donnent +${Math.min(10, l.length)} SkyBlock XP.`, `The first ${Math.min(10, l.length)} tiers take ${nf.format(k)} kills and give +${Math.min(10, l.length)} SkyBlock XP.`)}</p>`) + `<div class="bt-l">${l.slice(0, n).map(ligne).join('')}</div>` + (l.length > n ? `<p><button type="button" id="b-tout">${L(`Voir les ${l.length - n} autres`, `See the other ${l.length - n}`)}</button></p>` : '') : `<p>${tri === 'finies' ? L('Aucune famille au maximum ici pour le moment.', 'No maxed family here yet.') : L('Toutes les familles d’ici sont au maximum.', 'Every family here is maxed.')}</p>`;
    Perso.quandVu($('liste'));
    if ($('b-tout')) $('b-tout').onclick = () => { tout = true; afficher(); $('liste').querySelectorAll('summary')[VUS]?.focus(); };
  }
  const remplir = d => { const c = d.querySelector('.bt-d'); if (c.innerHTML) return; const x = etats.get(d.id.slice(2)), b = trouver(x.f), z = b?.z[0]; c.innerHTML = Perso.cadre('', '', z ? [z.ile, z.p, z.n] : b?.ile ? [b.ile, null, b.nomIle] : null) + corps(x); Perso.cartes(c); };
  $('liste').addEventListener('toggle', e => { if (e.target.open && e.target.matches('.bt')) remplir(e.target); }, true);
  $('liste').onchange = e => {
    const id = e.target.dataset.kills; if (!id) return; const s = e.target.value.replace(/[\s\u202f\u00a0.,]/g, ''), ok = /^\d{0,7}$/.test(s); e.target.setAttribute('aria-invalid', !ok); if (!ok) return;
    notes = { ...memoire.lire('bestiaire', {}) }; if (+s > (lus?.[id] || 0)) notes[id] = +s; else delete notes[id]; memoire.ecrire('bestiaire', notes); afficher();
    // La famille change de place : elle reste ouverte là où elle est arrivée, si elle est affichée.
    const d = $('b-' + id); if (d) { d.open = true; remplir(d); d.querySelector('summary').focus(); }
  };
  $('zone').innerHTML = `<option value="">${L('Toutes', 'All')}</option>` + B.z.map((_, i) => [i, zone(i)]).sort((a, b) => a[1].localeCompare(b[1])).map(([i, n]) => `<option value="${i}">${esc(n)}</option>`).join('');
  $('f-bt').onsubmit = e => e.preventDefault();
  $('f-bt').onchange = () => { tout = false; $('events').disabled = $('zone').value !== ''; afficher(); };
  function ouvrir() {
    let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* adresse abîmée */ } if (!h || h === cle) return; cle = h;
    const f = B.f.find(x => C.id(x) === h) || B.f.find(x => x[0].toLowerCase() === h.toLowerCase() && B.z[x[1]][0] !== 'dynamic') || B.f.find(x => x[0].toLowerCase() === h.toLowerCase()); if (!f) return;
    $('zone').value = f[1]; $('events').disabled = true; $('tri').value = C.etat(B, f, kills(C.id(f))).but === null ? 'finies' : 'effort'; tout = true; afficher();
    const d = $('b-' + C.id(f)); d.open = true; remplir(d); d.scrollIntoView({ block: 'center' }); d.querySelector('summary').focus({ preventScroll: true });
  }
  afficher(); ouvrir(); addEventListener('hashchange', ouvrir);
})();
