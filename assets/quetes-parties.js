// Page « Quêtes », choix de la partie et parties « Slayers », « Factions du jour » et « Échanges uniques ».
// Textes : data/slayers.js et data/repetables.js. Prix et lieux : fonctions partagées par quetes.js (window.Guide).
{
  const S = window.SLAYERS.l, F = window.FACTIONS, E = window.ECHANGES, PARTIES = ['quetes', 'slayers', 'jour', 'echanges'], ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const fait = new Set(memoire.lire('echanges', [])), jourFait = new Set(memoire.lire('factions-jour', [])), xps = memoire.lire('slayers-xp', {});
  let partie = 'quetes', choix = S.find(s => s.id === memoire.lire('slayer', 'zombie')) || S[0], visee = null;
  const niveau = (s, xp) => s.n.filter(n => xp >= n[0]).length, nombre = (e, max) => { const v = e.valueAsNumber, ok = Number.isInteger(v) && v >= 0 && v <= max; e.setAttribute('aria-invalid', !ok); return ok ? v : null; };

  function buts() {
    const xp = xps[choix.id] || 0, n = niveau(choix, xp), avant = +$('s-but').value;
    $('s-but').innerHTML = choix.n.map((x, i) => `<option value="${i + 1}">${ROMAIN[i + 1]}, ${nf.format(x[0])} XP</option>`).join('');
    $('s-but').value = avant > n && avant <= choix.n.length ? avant : Math.min(n + 1, choix.n.length);
  }
  function slayers() {
    const s = choix, xp = nombre($('s-xp'), 1e8);
    $('s-choix').innerHTML = S.map(x => `<button type="button" data-slayer="${x.id}" aria-pressed="${x === s}"><i class="mini-ic">${Icones.objet((x.id === 'spider' ? 'TARANTULA' : x.id === 'vampire' ? 'BAT' : x.id.toUpperCase()) + ';4')}</i>${esc(x.type.replace(' Slayer', ''))}<small>niveau ${niveau(x, xps[x.id] || 0) || 0}</small></button>`).join('');
    if (xp === null) { $('s-res').innerHTML = '<p class="alerte" role="alert">Entre un nombre entier, à partir de 0.</p>'; return; }
    const n = niveau(s, xp), but = +$('s-but').value, vise = s.n[but - 1][0], m = s.motes ? 'motes' : 'coins', aFaire = vise > xp;
    const l = Calc.slayer(s.t, xp, vise, { bonus: $('s-bonus').checked ? 0.25 : 0, cout: ($('s-remise').checked ? 0.96 : 1) * ($('s-moitie').checked ? 0.5 : 1) });
    $('s-res').innerHTML = `<h2>${esc(s.nom)}</h2><p>${esc(s.type)} ${n ? ROMAIN[n] : 0}. ${esc(s.acces)}</p>${s.x ? `<p class="releve">${esc(s.x)}</p>` : ''}
      <h3>${aFaire ? `Boss à tuer pour le niveau ${ROMAIN[but]} : il te manque ${nf.format(vise - xp)} XP` : `Tu as déjà le niveau ${ROMAIN[but]}. Voici chaque boss`}</h3>
      <table class="stack"><thead><tr><th>Boss</th>${aFaire ? '<th>À tuer</th>' : ''}<th>Coût ${aFaire ? 'total' : 'd’une quête'}</th><th>Vie</th><th>Dégâts par seconde</th><th>Condition</th></tr></thead><tbody>${l.map((x, i) => { const t = s.t[i]; return `<tr><td><b>Niveau ${ROMAIN[x.t]}</b><small>${nf.format(t[2])} XP de slayer</small></td>${aFaire ? `<td>${nf.format(x.n)}</td>` : ''}<td>${coins(aFaire ? x.total : x.prix)} ${m}${aFaire ? `<small>${coins(x.prix)} par quête</small>` : ''}</td><td>${coins(t[3])}</td><td>${t[4] === null ? 'Comptés en cœurs' : nf.format(t[4])}</td><td>${esc(t[5])}</td></tr>`; }).join('')}</tbody></table>
      <p>${s.motes ? 'La quête se lance dans le Rift.' : 'La quête se lance chez Maddox the Slayer, sous la taverne du Hub, en X -84, Y 68, Z -130. Une seule quête à la fois.'} Tue ensuite les bonnes créatures jusqu'à gagner l'XP de combat demandée : ${s.t.map((t, i) => `${nf.format(t[1])} au niveau ${ROMAIN[i + 1]}`).join(', ')}. Le boss apparaît alors.${s.d ? ` Tu as ${s.d} minutes pour le vaincre.` : ''}</p>
      ${s.motes ? '' : '<p><a href="argent.html">Ce que rapportent ces boss en coins</a></p>'}
      <h3>Où faire apparaître le boss</h3><ul class="s-liste">${s.ou.map(o => `<li><b>${esc(o[0])}</b> <small>${esc(o[1])}</small><p>${esc(o[2])}</p></li>`).join('')}</ul>
      <h3>Ses attaques et comment les éviter</h3><ul class="s-liste">${s.a.map(a => `<li><b>${esc(a[1])}</b> <small>dès le niveau ${ROMAIN[a[0]]}</small><p>${esc(a[2])}${a[3] ? ` <b>${esc(a[3])}</b>` : ''}</p></li>`).join('')}</ul>
      <h3>Ce que débloque chaque niveau</h3><ul class="s-liste passe">${s.n.map((x, i) => `<li${i < n ? ' class="atteint"' : ''}><b>Niveau ${ROMAIN[i + 1]}</b> <small>${nf.format(x[0])} XP, ${x[3]} SkyBlock XP${i < n ? ', atteint' : ''}</small><p>${esc(x[1])}.${x[2] ? ` Recettes et objets : ${esc(x[2])}.` : ''}</p></li>`).join('')}</ul>
      <p class="releve">Source : <a href="${window.SLAYERS.wiki}${s.page}">page du boss sur le wiki</a>, avec nos mots. Rien n'a été vérifié en jeu. Au niveau III et plus, des mini-boss peuvent apparaître${s.motes ? ', sauf pour ce slayer' : ' : environ 20 % de chance par créature tuée'}.</p>`;
  }

  const lieux = l => Guide.lieux(l, 'Où aller');
  function factions() {
    const rep = nombre($('f-rep'), 1e6), camp = $('f-camp').value;
    if (rep === null) { $('f-res').innerHTML = '<p class="alerte" role="alert">Entre un nombre entier, à partir de 0.</p>'; return; }
    const suivant = F.titres.find(t => t[1] > rep), actuel = F.titres.filter(t => t[1] <= rep).at(-1), jour = F.jour.filter(j => !j[2] || j[2] === camp), reste = suivant && suivant[1] - rep;
    $('f-res').innerHTML = `<div class="tuiles"><div class="neutre"><span>Ton titre</span><b>${actuel ? actuel[0] : 'Neutral'}</b></div>${suivant ? `<div class="neutre"><span>Prochain : ${suivant[0]}</span><b>${nf.format(reste)} de réputation</b><small>donne ${suivant[2]} SkyBlock XP, ouvre ${suivant[3]}</small></div><div><span>Avec 5 quêtes par jour</span><b>${Math.ceil(reste / 625)} à ${Math.ceil(reste / 150)} jours</b><small>toutes de rang S, ou toutes de rang D</small></div>` : '<div class="neutre"><span>Prochain</span><b>Aucun</b><small>Hero est le dernier titre</small></div>'}</div>
      <h2>À faire</h2><ul class="s-liste">${jour.map(([id, nom, , r, d, pnj, , x]) => `<li><label class="coche"><input type="checkbox" data-j="${id}"${jourFait.has(id) ? ' checked' : ''}><span><span class="${jourFait.has(id) ? 'fait' : ''}">${esc(nom)}</span><br><small>Réputation : ${esc(r)}. ${d === 1 ? 'Chaque jour' : `Tous les ${d} jours`}.${x ? ` ${esc(x)}` : ''}</small></span></label>${pnj && !jourFait.has(id) ? lieux([pnj]) : ''}</li>`).join('')}</ul>
      <p><button type="button" data-raz>Tout décocher</button></p><p class="releve">Le wiki ne donne pas l'heure de remise à zéro : décoche la liste toi-même. Il ne dit pas non plus ce que demandent exactement ${camp === 'Mage' ? 'Rollim, Pablo et Avorius' : 'Kaus et Sirih'}.</p>
      <h2>Les quêtes du tableau</h2><p>Jusqu'à 5 quêtes par jour, affichées au Community Center de ta faction. Elles démarrent seules. Reviens au tableau pour prendre la récompense.</p>
      <table class="stack"><thead><tr><th>Rang</th><th>Réputation</th><th>XP de combat</th><th>Bits</th></tr></thead><tbody>${F.rangs.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${nf.format(r[2])}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table>
      ${F.types.map(t => `<details class="chap" data-t="${esc(t.nom)}"><summary>${esc(t.nom)}<small>${esc(t.quoi)}</small></summary><ul>${t.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${t.obj ? `<div class="bloc"><h3>Objets possibles, prix pour un</h3><ul>${t.obj.map(i => { const c = Guide.coute(i, 1); return `<li><b>${Guide.nomObj(i)}</b><small>${c === null ? 'Prix inconnu' : `${coins(c)} coins`}</small></li>`; }).join('')}</ul></div>` : ''}${t.l ? lieux(t.l) : ''}</details>`).join('')}
      <h2>Réputation à gagner une seule fois</h2><ul>${F.unique[camp].map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>L'histoire principale en donne aussi. Tuer ${camp === 'Mage' ? 'des Fire Mages' : 'des Barbarians'} t'en retire 5 à chaque fois.</p>`;
  }

  const cout = c => { if (!c.i) return { sans: [], total: c.t && !c.gain ? null : 0 }; const l = Object.entries(c.i).map(([i, q]) => [i, Guide.coute(i, q)]); return { sans: l.filter(x => x[1] === null).map(x => x[0]), total: l.some(x => x[1] !== null) ? l.reduce((a, x) => a + (x[1] || 0), 0) : null }; };
  const ile = c => window.PNJ[c.pnj]?.[3] || c.ile, simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function echange(c, prix) {
    const f = fait.has(c.id), k = prix.get(c), q = c.i && Guide.quantites(c.i);
    return `<li id="${c.id}"${visee === c.id ? ' class="visee"' : ''}><label class="coche"><input type="checkbox" data-e="${c.id}"${f ? ' checked' : ''}><span><b class="${f ? 'fait' : ''}">${esc(c.nom)}</b> <small>${esc(ile(c))}</small></span></label>${f ? '' : `<p>${q ? `Donne ${q}. ` : ''}${esc(c.t)}${!q && !c.t ? 'Aucune condition : parle-lui avec un Abiphone en main.' : ''}</p>${c.gain ? `<p>Récompense : ${esc(c.gain)}.</p>` : ''}${c.i && !(c.i.SKYBLOCK_COIN && Object.keys(c.i).length === 1) ? `<p><small>${k.total === null ? 'Prix inconnu' : `Environ ${coins(k.total)} coins${k.sans.length ? `, sans compter : ${k.sans.map(Guide.nomObj).join(', ')}` : ''}`}</small></p>` : ''}${window.PNJ[c.pnj] ? lieux([c.pnj]) : '<p><small>Coordonnées inconnues</small></p>'}`}</li>`;
  }
  function echanges() {
    const q = simple($('e-q').value.trim()), cache = $('e-cache').checked, prix = new Map([...E.contacts, ...E.autres].map(c => [c, cout(c)])), parIle = $('e-tri').value === 'ile', faits = E.contacts.filter(c => fait.has(c.id)).length;
    const garde = c => (!cache || !fait.has(c.id)) && (!q || simple([c.nom, ile(c), c.t, ...Object.keys(c.i || {}).map(Guide.nomObj)].join(' ')).includes(q));
    // Sans condition d'abord, puis du moins cher au plus cher ; prix partiel, inconnu ou défi à la fin.
    const rang = c => { const k = prix.get(c); return k.total === null || k.sans.length ? Infinity : k.total; };
    const l = E.contacts.filter(garde).sort((a, b) => parIle ? ile(a).localeCompare(ile(b)) || a.nom.localeCompare(b.nom) : (rang(a) === rang(b) ? 0 : rang(a) - rang(b))), autres = E.autres.filter(garde), chiffre = E.contacts.filter(c => !fait.has(c.id) && Number.isFinite(rang(c)));
    const actif = document.activeElement?.dataset?.e, trio = Guide.coute('TRIO_CONTACTS_ADDON', 1);
    $('e-res').innerHTML = `<div class="tuiles"><div class="neutre"><span>Contacts obtenus</span><b>${faits} sur ${E.contacts.length}</b></div><div><span>SkyBlock XP restante</span><b>${nf.format((E.contacts.length - faits) * 10)}</b></div></div>
      ${!q && chiffre.length ? `<p>${chiffre.length} contacts restants ont un prix connu : environ ${coins(chiffre.reduce((a, c) => a + rang(c), 0))} coins en tout.</p>` : ''}
      <h2>Contacts Abiphone</h2><p>Fais ce que le PNJ demande, puis clic droit sur lui avec ton Abiphone en main. Un Abiphone Basic garde 6 contacts. Chaque Abiphone Contacts Trio ajoute 3 places, 25 fois au plus${trio === null ? '' : `, pour environ ${coins(trio)} coins pièce`}.</p>
      ${l.length ? `<ul class="s-liste">${l.map(c => echange(c, prix)).join('')}</ul>` : '<p>Aucun contact ne correspond.</p>'}
      ${autres.length ? `<h2>Autres échanges</h2><ul class="s-liste">${autres.map(c => echange(c, prix)).join('')}</ul>` : ''}
      <p class="releve">Cette liste n'est pas complète hors contacts : nous n'y mettons que ce que nous avons lu sur le wiki. Les récompenses uniques liées à une quête sont dans la partie Quêtes.</p>`;
    if (actif) document.querySelector(`[data-e="${actif}"]`)?.focus({ preventScroll: true });
  }

  const rendu = () => { if (partie === 'slayers') slayers(); else if (partie === 'jour') factions(); else if (partie === 'echanges') echanges(); };
  function aller() {
    const [p, x] = location.hash.slice(1).split('/');
    partie = PARTIES.includes(p) ? p : 'quetes';
    for (const k of PARTIES) $('p-' + k).hidden = k !== partie;
    document.querySelectorAll('#parties [data-partie]').forEach(b => b.setAttribute('aria-pressed', b.dataset.partie === partie));
    if (partie === 'slayers' && S.some(s => s.id === x)) choisir(x);
    visee = partie === 'echanges' && x ? x : null;
    if (visee) { $('e-q').value = ''; if (fait.has(visee)) $('e-cache').checked = false; }
    rendu(); dispatchEvent(new Event('partie'));
    if (visee) document.getElementById(visee)?.scrollIntoView({ block: 'center' });
  }
  function choisir(id) { choix = S.find(s => s.id === id); memoire.ecrire('slayer', id); $('s-xp').value = xps[id] || 0; buts(); }
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s);
    let b;
    if (b = q('#parties [data-partie]')) { history.replaceState(null, '', '#' + b.dataset.partie); aller(); }
    else if (b = q('[data-slayer]')) { const id = b.dataset.slayer; choisir(id); history.replaceState(null, '', '#slayers/' + id); slayers(); document.querySelector(`[data-slayer="${id}"]`).focus(); }
    else if (q('[data-raz]')) { jourFait.clear(); memoire.ecrire('factions-jour', []); factions(); }
  });
  $('p-echanges').addEventListener('change', e => { const k = e.target.dataset.e; if (!k) return; e.target.checked ? fait.add(k) : fait.delete(k); memoire.ecrire('echanges', [...fait]); echanges(); });
  $('p-jour').addEventListener('change', e => { const k = e.target.dataset.j; if (!k) return; e.target.checked ? jourFait.add(k) : jourFait.delete(k); memoire.ecrire('factions-jour', [...jourFait]); factions(); document.querySelector(`[data-j="${k}"]`).focus({ preventScroll: true }); });
  $('s-xp').addEventListener('input', () => { const v = nombre($('s-xp'), 1e8); if (v !== null) { xps[choix.id] = v; memoire.ecrire('slayers-xp', xps); buts(); } slayers(); });
  $('s-but').addEventListener('input', slayers);
  $('e-q').addEventListener('input', echanges);
  for (const f of ['s-form', 'f-form', 'e-form']) $(f).addEventListener('submit', e => e.preventDefault());
  souvenir('slayers-vue', ['s-remise', 's-moitie', 's-bonus'], slayers);
  souvenir('factions-vue', ['f-camp', 'f-rep'], factions);
  souvenir('echanges-vue', ['e-tri', 'e-cache'], echanges);
  // quetes.js, chargé juste après, prévient quand ses fonctions sont prêtes.
  document.addEventListener('guide', () => { choisir(choix.id); aller(); });
  addEventListener('hashchange', aller);
  addEventListener('prix', () => { if (partie === 'jour' || partie === 'echanges') { const o = [...document.querySelectorAll('#f-res [data-t][open]')].map(d => d.dataset.t); rendu(); document.querySelectorAll('#f-res [data-t]').forEach(d => { d.open = o.includes(d.dataset.t); }); } });
}
