// Page « Quêtes », choix de la partie et parties « Slayers », « Factions du jour » et « Échanges uniques ».
// Textes : data/slayers.js et data/repetables.js. Prix et lieux : fonctions partagées par quetes.js (window.Guide).
{
  const S = window.SLAYERS.l, F = window.FACTIONS, E = window.ECHANGES, PARTIES = ['quetes', 'slayers', 'jour', 'echanges'], ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const fait = new Set(memoire.lire('echanges', [])), jourFait = new Set(memoire.lire('factions-jour', [])), xps = memoire.lire('slayers-xp', {});
  const ENTIER = `<p class="alerte" role="alert">${L('Entre un nombre entier, à partir de 0.', 'Enter a whole number, starting from 0.')}</p>`;
  let partie = 'quetes', choix = S.find(s => s.id === memoire.lire('slayer', 'zombie')) || S[0], visee = null;
  const niveau = (s, xp) => s.n.filter(n => xp >= n[0]).length, nombre = (e, max) => { const v = e.valueAsNumber, ok = Number.isInteger(v) && v >= 0 && v <= max; e.setAttribute('aria-invalid', !ok); return ok ? v : null; };

  function buts() {
    const xp = xps[choix.id] || 0, n = niveau(choix, xp), avant = +$('s-but').value;
    $('s-but').innerHTML = choix.n.map((x, i) => `<option value="${i + 1}">${ROMAIN[i + 1]}, ${nf.format(x[0])} XP</option>`).join('');
    $('s-but').value = avant > n && avant <= choix.n.length ? avant : Math.min(n + 1, choix.n.length);
  }
  // Meilleur lieu pour faire apparaître le boss : assets/spots-dit.js. Case vide = valeur du profil, montrée en grisé.
  const CASES = ['parSec', 'touche', 'route', 'combat', 'pv', 'def'];
  function cases() {
    const { e, j, lu } = Spots.joueur(choix.id); $('s-coup').value = e.coup?.[choix.id] ?? ''; $('s-coup').placeholder = lu.coup ? nf.format(lu.coup) : ''; $('s-stats').hidden = !window.SPOTS[choix.id];
    for (const k of CASES) { $('s-' + k).value = e[k] ?? ''; $('s-' + k).placeholder = j[k] ?? ''; }
    $('s-lu').innerHTML = lu.coup ? L(`En gris : ce que donne ton profil, avec ton arme <b>${esc(joli(lu.arme))}</b>. Écris le chiffre que tu vois en jeu s'il est différent, surtout si tu joues avec un sort.`, `In gray: what your profile gives, with your <b>${esc(joli(lu.arme))}</b>. Type the number you see in game if it differs, above all if you use an ability.`) : L('Frappe une créature de ce slayer et note le chiffre qui s’affiche. Avec un compte relié, ces cases se remplissent seules.', 'Hit a mob of this slayer and note the number that pops up. With a linked account, these boxes fill in by themselves.');
    if (!j.coup) $('s-stats').open = true;
  }
  const joli = id => id.toLowerCase().split('_').map(x => x[0]?.toUpperCase() + x.slice(1)).join(' ');
  function spot() { const x = Spots.reponse(choix.id), m = x.m; $('s-spot').innerHTML = `${Perso.cadre(Perso.bete(choix.nom), `<a href="wiki.html#slayer/${choix.id}">${esc(choix.nom)}</a>`, m?.i ? [m.i, m.p || null, m.n] : null)}<h2>${L('Meilleur spot pour appeler le boss', 'Best spot to spawn the boss')}</h2>${x.tete}${x.h}`; Perso.cartes($('s-spot')); }
  function noter(ev) {
    const k = ev.target.id.slice(2), t = ev.target.value.trim(), e = memoire.lire('slayers-spot', {}), v = !t ? null : k === 'coup' ? lireMontant(t) : ev.target.valueAsNumber, ok = !t && !ev.target.validity.badInput || v > 0 && k === 'coup' && v <= 1e12 || k !== 'coup' && v >= +ev.target.min && v <= +ev.target.max;
    ev.target.setAttribute('aria-invalid', !ok); $('s-err').textContent = ok ? '' : L('Ce nombre ne va pas. Exemple : 45000 ou 45k.', 'This number does not work. Example: 45000 or 45k.'); if (!ok) return;
    if (k === 'coup') { e.coup = { ...e.coup }; if (v) e.coup[choix.id] = v; else delete e.coup[choix.id]; } else if (v === null) delete e[k]; else e[k] = v;
    memoire.ecrire('slayers-spot', e); spot();
  }
  function slayers() {
    const s = choix, xp = nombre($('s-xp'), 1e8);
    $('s-choix').innerHTML = S.map(x => `<button type="button" data-slayer="${x.id}" aria-pressed="${x === s}"><i class="mini-ic">${Icones.objet((x.id === 'spider' ? 'TARANTULA' : x.id === 'vampire' ? 'BAT' : x.id.toUpperCase()) + ';4')}</i>${esc(x.type.replace(' Slayer', ''))}<small>${L('niveau', 'level')} ${niveau(x, xps[x.id] || 0) || 0}</small></button>`).join('');
    if (xp === null) { $('s-res').innerHTML = ENTIER; return; }
    const n = niveau(s, xp), but = +$('s-but').value, vise = s.n[but - 1][0], m = s.motes ? 'motes' : 'coins', aFaire = vise > xp;
    const l = Calc.slayer(s.t, xp, vise, { bonus: $('s-bonus').checked ? 0.25 : 0, cout: ($('s-remise').checked ? 0.96 : 1) * ($('s-moitie').checked ? 0.5 : 1) });
    spot();
    $('s-res').innerHTML = `<h2>${esc(s.nom)}</h2><p>${esc(s.type)} ${n ? ROMAIN[n] : 0}. ${esc(s.acces)}</p>${s.x ? `<p class="releve">${esc(s.x)}</p>` : ''}
      <h3>${aFaire ? L(`Boss à tuer pour le niveau ${ROMAIN[but]} : il te manque ${nf.format(vise - xp)} XP`, `Bosses to kill for level ${ROMAIN[but]}: you need ${nf.format(vise - xp)} more XP`) : L(`Tu as déjà le niveau ${ROMAIN[but]}. Voici chaque boss`, `You already have level ${ROMAIN[but]}. Here is each boss`)}</h3>
      <table class="stack"><thead><tr><th>Boss</th>${aFaire ? `<th>${L('À tuer', 'To kill')}</th>` : ''}<th>${aFaire ? L('Coût total', 'Total cost') : L('Coût d’une quête', 'Cost per quest')}</th><th>${L('Vie', 'Health')}</th><th>${L('Dégâts par seconde', 'Damage per second')}</th><th>${L('Condition', 'Requirement')}</th></tr></thead><tbody>${l.map((x, i) => { const t = s.t[i]; return `<tr><td><b>${L('Niveau', 'Tier')} ${ROMAIN[x.t]}</b><small>${nf.format(t[2])} ${L('XP de slayer', 'Slayer XP')}</small></td>${aFaire ? `<td>${nf.format(x.n)}</td>` : ''}<td>${coins(aFaire ? x.total : x.prix)} ${m}${aFaire ? `<small>${coins(x.prix)} ${L('par quête', 'per quest')}</small>` : ''}</td><td>${coins(t[3])}</td><td>${t[4] === null ? L('Comptés en cœurs', 'Counted in hearts') : nf.format(t[4])}</td><td>${esc(t[5])}</td></tr>`; }).join('')}</tbody></table>
      <p>${s.motes ? L('La quête se lance dans le Rift.', 'The quest starts in the Rift.') : Lieux.lier(L('La quête se lance chez Maddox the Slayer, sous la taverne du Hub, en X -84, Y 68, Z -130. Une seule quête à la fois.', 'The quest starts at Maddox the Slayer, under the Hub tavern, at X -84, Y 68, Z -130. Only one quest at a time.'), 'Maddox the Slayer', 'Hub')} ${L("Tue ensuite les bonnes créatures jusqu'à gagner l'XP de combat demandée :", 'Then kill the right creatures until you earn the required Combat XP:')} ${s.t.map((t, i) => `${nf.format(t[1])} ${L('au niveau', 'at tier')} ${ROMAIN[i + 1]}`).join(', ')}. ${L('Le boss apparaît alors.', 'The boss then spawns.')}${s.d ? L(` Tu as ${s.d} minutes pour le vaincre.`, ` You have ${s.d} minutes to defeat it.`) : ''}</p>
      ${s.motes ? '' : `<p><a href="argent.html">${L('Ce que rapportent ces boss en coins', 'What these bosses earn in coins')}</a></p>`}
      <h3>${L('Ses attaques et comment les éviter', 'Its attacks and how to avoid them')}</h3><ul class="s-liste">${s.a.map(a => `<li><b>${esc(a[1])}</b> <small>${L('dès le niveau', 'from tier')} ${ROMAIN[a[0]]}</small><p>${esc(a[2])}${a[3] ? ` <b>${esc(a[3])}</b>` : ''}</p></li>`).join('')}</ul>
      <h3>${L('Ce que débloque chaque niveau', 'What each level unlocks')}</h3><ul class="s-liste passe">${s.n.map((x, i) => `<li${i < n ? ' class="atteint"' : ''}><b>${L('Niveau', 'Level')} ${ROMAIN[i + 1]}</b> <small>${nf.format(x[0])} XP, ${x[3]} SkyBlock XP${i < n ? L(', atteint', ', reached') : ''}</small><p>${esc(x[1])}.${x[2] ? ` ${L('Recettes et objets :', 'Recipes and items:')} ${esc(x[2])}.` : ''}</p></li>`).join('')}</ul>
      <p class="releve">${L('Source :', 'Source:')} <a href="${window.SLAYERS.wiki}${s.page}">${L('page du boss sur le wiki', 'the boss page on the wiki')}</a>${L(", avec nos mots. Rien n'a été vérifié en jeu. Au niveau III et plus, des mini-boss peuvent apparaître", ', in our own words. Nothing has been checked in game. At tier III and above, mini-bosses can spawn')}${s.motes ? L(', sauf pour ce slayer', ', except for this slayer') : L(' : environ 20 % de chance par créature tuée', ': about a 20% chance per creature killed')}.</p>`;
  }

  const lieux = l => Guide.lieux(l);
  function factions() {
    const rep = nombre($('f-rep'), 1e6), camp = $('f-camp').value;
    if (rep === null) { $('f-res').innerHTML = ENTIER; return; }
    const suivant = F.titres.find(t => t[1] > rep), actuel = F.titres.filter(t => t[1] <= rep).at(-1), jour = F.jour.filter(j => !j[2] || j[2] === camp), reste = suivant && suivant[1] - rep;
    $('f-res').innerHTML = `<div class="tuiles"><div class="neutre"><span>${L('Ton titre', 'Your title')}</span><b>${actuel ? actuel[0] : 'Neutral'}</b></div>${suivant ? `<div class="neutre"><span>${L('Prochain :', 'Next:')} ${suivant[0]}</span><b>${nf.format(reste)} ${L('de réputation', 'reputation')}</b><small>${L('donne', 'gives')} ${suivant[2]} SkyBlock XP, ${L('ouvre', 'opens')} ${suivant[3]}</small></div><div><span>${L('Avec 5 quêtes par jour', 'With 5 quests per day')}</span><b>${Math.ceil(reste / 625)} ${L('à', 'to')} ${Math.ceil(reste / 150)} ${L('jours', 'days')}</b><small>${L('toutes de rang S, ou toutes de rang D', 'all rank S, or all rank D')}</small></div>` : `<div class="neutre"><span>${L('Prochain', 'Next')}</span><b>${L('Aucun', 'None')}</b><small>${L('Hero est le dernier titre', 'Hero is the last title')}</small></div>`}</div>
      <h2>${L('À faire', 'To do')}</h2><ul class="s-liste">${jour.map(([id, nom, , r, d, pnj, , x]) => `<li><label class="coche"><input type="checkbox" data-j="${id}"${jourFait.has(id) ? ' checked' : ''}><span><span class="${jourFait.has(id) ? 'fait' : ''}">${esc(nom)}</span><br><small>${L('Réputation :', 'Reputation:')} ${esc(r)}. ${d === 1 ? L('Chaque jour', 'Every day') : L(`Tous les ${d} jours`, `Every ${d} days`)}.${x ? ` ${esc(x)}` : ''}</small></span></label>${pnj && !jourFait.has(id) ? lieux([pnj]) : ''}</li>`).join('')}</ul>
      <p><button type="button" data-raz>${L('Tout décocher', 'Uncheck all')}</button></p><p class="releve">${L("Le wiki ne donne pas l'heure de remise à zéro : décoche la liste toi-même. Il ne dit pas non plus ce que demandent exactement", 'The wiki does not give the reset time: uncheck the list yourself. It also does not say exactly what these ask for:')} ${camp === 'Mage' ? L('Rollim, Pablo et Avorius', 'Rollim, Pablo and Avorius') : L('Kaus et Sirih', 'Kaus and Sirih')}.</p>
      <h2>${L('Les quêtes du tableau', 'Board quests')}</h2><p>${L("Jusqu'à 5 quêtes par jour, affichées au Community Center de ta faction. Elles démarrent seules. Reviens au tableau pour prendre la récompense.", "Up to 5 quests per day, posted at your faction's Community Center. They start by themselves. Go back to the board to claim the reward.")}</p>
      <table class="stack"><thead><tr><th>${L('Rang', 'Rank')}</th><th>${L('Réputation', 'Reputation')}</th><th>${L('XP de combat', 'Combat XP')}</th><th>Bits</th></tr></thead><tbody>${F.rangs.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${nf.format(r[2])}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table>
      ${F.types.map(t => `<details class="chap" data-t="${esc(t.nom)}"><summary>${esc(t.nom)}<small>${esc(t.quoi)}</small></summary><ul>${t.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${t.obj ? `<div class="bloc"><h3>${L('Objets possibles, prix pour un', 'Possible items, price for one')}</h3><ul>${t.obj.map(i => { const c = Guide.coute(i, 1); return `<li><b>${Guide.nomObj(i)}</b><small>${c === null ? L('Prix inconnu', 'Unknown price') : `${coins(c)} coins`}</small></li>`; }).join('')}</ul></div>` : ''}${t.l ? lieux(t.l) : ''}</details>`).join('')}
      <h2>${L('Réputation à gagner une seule fois', 'One-time reputation')}</h2><ul>${F.unique[camp].map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>${L("L'histoire principale en donne aussi. Tuer", 'The main story also gives some. Killing')} ${camp === 'Mage' ? L('des Fire Mages', 'Fire Mages') : L('des Barbarians', 'Barbarians')} ${L("t'en retire 5 à chaque fois.", 'takes 5 away each time.')}</p>`;
  }

  const cout = c => { if (!c.i) return { sans: [], total: c.t && !c.gain ? null : 0 }; const l = Object.entries(c.i).map(([i, q]) => [i, Guide.coute(i, q)]); return { sans: l.filter(x => x[1] === null).map(x => x[0]), total: l.some(x => x[1] !== null) ? l.reduce((a, x) => a + (x[1] || 0), 0) : null }; };
  const ile = c => window.PNJ[c.pnj]?.[3] || c.ile, simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function echange(c, prix) {
    const f = fait.has(c.id), k = prix.get(c), q = c.i && Guide.quantites(c.i);
    return `<li id="${c.id}"${visee === c.id ? ' class="visee"' : ''}><label class="coche"><input type="checkbox" data-e="${c.id}"${f ? ' checked' : ''}><span><b class="${f ? 'fait' : ''}">${esc(c.nom)}</b> <small>${esc(ile(c))}</small></span></label>${f ? '' : `<p>${q ? `${L('Donne', 'Give')} ${q}. ` : ''}${esc(c.t)}${!q && !c.t ? L('Aucune condition : parle-lui avec un Abiphone en main.', 'No requirement: talk to them with an Abiphone in hand.') : ''}</p>${c.gain ? `<p>${L('Récompense :', 'Reward:')} ${esc(c.gain)}.</p>` : ''}${c.i && !(c.i.SKYBLOCK_COIN && Object.keys(c.i).length === 1) ? `<p><small>${k.total === null ? L('Prix inconnu', 'Unknown price') : `${L('Environ', 'About')} ${coins(k.total)} coins${k.sans.length ? `${L(', sans compter :', ', not counting:')} ${k.sans.map(Guide.nomObj).join(', ')}` : ''}`}</small></p>` : ''}${window.PNJ[c.pnj] ? lieux([c.pnj]) : `<p><small>${L('Coordonnées inconnues', 'Unknown coordinates')}</small></p>`}`}</li>`;
  }
  function echanges() {
    const q = simple($('e-q').value.trim()), cache = $('e-cache').checked, prix = new Map([...E.contacts, ...E.autres].map(c => [c, cout(c)])), parIle = $('e-tri').value === 'ile', faits = E.contacts.filter(c => fait.has(c.id)).length;
    const garde = c => (!cache || !fait.has(c.id)) && (!q || simple([c.nom, ile(c), c.t, ...Object.keys(c.i || {}).map(Guide.nomObj)].join(' ')).includes(q));
    // Sans condition d'abord, puis du moins cher au plus cher ; prix partiel, inconnu ou défi à la fin.
    const rang = c => { const k = prix.get(c); return k.total === null || k.sans.length ? Infinity : k.total; };
    const l = E.contacts.filter(garde).sort((a, b) => parIle ? ile(a).localeCompare(ile(b)) || a.nom.localeCompare(b.nom) : (rang(a) === rang(b) ? 0 : rang(a) - rang(b))), autres = E.autres.filter(garde), chiffre = E.contacts.filter(c => !fait.has(c.id) && Number.isFinite(rang(c)));
    const actif = document.activeElement?.dataset?.e, trio = Guide.coute('TRIO_CONTACTS_ADDON', 1);
    $('e-res').innerHTML = `<div class="tuiles"><div class="neutre"><span>${L('Contacts obtenus', 'Contacts obtained')}</span><b>${faits} ${L('sur', 'of')} ${E.contacts.length}</b></div><div><span>${L('SkyBlock XP restante', 'SkyBlock XP left')}</span><b>${nf.format((E.contacts.length - faits) * 10)}</b></div></div>
      ${!q && chiffre.length ? `<p>${chiffre.length} ${L('contacts restants ont un prix connu : environ', 'remaining contacts have a known price: about')} ${coins(chiffre.reduce((a, c) => a + rang(c), 0))} coins ${L('en tout', 'in total')}.</p>` : ''}
      <h2>${L('Contacts Abiphone', 'Abiphone contacts')}</h2><p>${L('Fais ce que le PNJ demande, puis clic droit sur lui avec ton Abiphone en main. Un Abiphone Basic garde 6 contacts. Chaque Abiphone Contacts Trio ajoute 3 places, 25 fois au plus', 'Do what the NPC asks, then right-click them with your Abiphone in hand. An Abiphone Basic holds 6 contacts. Each Abiphone Contacts Trio adds 3 slots, up to 25 times')}${trio === null ? '' : L(`, pour environ ${coins(trio)} coins pièce`, `, for about ${coins(trio)} coins each`)}.</p>
      ${l.length ? `<ul class="s-liste">${l.map(c => echange(c, prix)).join('')}</ul>` : `<p>${L('Aucun contact ne correspond.', 'No contact matches.')}</p>`}
      ${autres.length ? `<h2>${L('Autres échanges', 'Other trades')}</h2><ul class="s-liste">${autres.map(c => echange(c, prix)).join('')}</ul>` : ''}
      <p class="releve">${L("Cette liste n'est pas complète hors contacts : nous n'y mettons que ce que nous avons lu sur le wiki. Les récompenses uniques liées à une quête sont dans la partie Quêtes.", 'Apart from contacts, this list is not complete: we only include what we have read on the wiki. One-time rewards tied to a quest are in the Quests section.')}</p>`;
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
  function choisir(id) { choix = S.find(s => s.id === id); memoire.ecrire('slayer', id); $('s-xp').value = xps[id] || 0; $('s-err').textContent = ''; for (const k of ['coup', ...CASES]) $('s-' + k).removeAttribute('aria-invalid'); buts(); cases(); }
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s);
    let b;
    if (b = q('#parties [data-partie]')) { history.replaceState(null, '', '#' + b.dataset.partie); aller(); }
    else if (b = q('[data-slayer]')) { const id = b.dataset.slayer; choisir(id); history.replaceState(null, '', '#slayers/' + id); slayers(); document.querySelector(`[data-slayer="${id}"]`).focus(); }
    else if (q('[data-raz]')) { jourFait.clear(); memoire.ecrire('factions-jour', []); factions(); }
  });
  // Au retour de la carte, la liste se rouvre sur le contact qu'on regardait.
  $('p-echanges').addEventListener('click', e => { const a = e.target.closest('a.xyz'), l = a?.closest('li[id]'); if (l) history.replaceState(null, '', '#echanges/' + l.id); });
  $('p-echanges').addEventListener('change', e => { const k = e.target.dataset.e; if (!k) return; e.target.checked ? fait.add(k) : fait.delete(k); memoire.ecrire('echanges', [...fait]); echanges(); });
  $('p-jour').addEventListener('change', e => { const k = e.target.dataset.j; if (!k) return; e.target.checked ? jourFait.add(k) : jourFait.delete(k); memoire.ecrire('factions-jour', [...jourFait]); factions(); document.querySelector(`[data-j="${k}"]`).focus({ preventScroll: true }); });
  $('s-xp').addEventListener('input', () => { const v = nombre($('s-xp'), 1e8); if (v !== null) { xps[choix.id] = v; memoire.ecrire('slayers-xp', xps); buts(); } slayers(); });
  $('s-but').addEventListener('input', slayers); $('s-coups').addEventListener('change', noter);
  $('e-q').addEventListener('input', echanges);
  for (const f of ['s-form', 's-coups', 'f-form', 'e-form']) $(f).addEventListener('submit', e => e.preventDefault());
  souvenir('slayers-vue', ['s-remise', 's-moitie', 's-bonus'], slayers);
  souvenir('factions-vue', ['f-camp', 'f-rep'], factions);
  souvenir('echanges-vue', ['e-tri', 'e-cache'], echanges);
  // quetes.js, chargé juste après, prévient quand ses fonctions sont prêtes.
  document.addEventListener('guide', () => { choisir(choix.id); aller(); });
  addEventListener('hashchange', aller);
  addEventListener('prix', () => { if (partie === 'jour' || partie === 'echanges') { const o = [...document.querySelectorAll('#f-res [data-t][open]')].map(d => d.dataset.t); rendu(); document.querySelectorAll('#f-res [data-t]').forEach(d => { d.open = o.includes(d.dataset.t); }); } });
}
