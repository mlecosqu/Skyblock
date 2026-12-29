// Page d'un objet (objet.html#EMERALD) : prix actuels et évolution, d'après data/historique et les relevés faits sur cet appareil.
{
  const F = window.FLIPS, H = window.HDV, J = window.JEU, HEURE = 3600e3, fini = Number.isFinite;
  const PERIODES = [[L('1 heure', '1 hour'), HEURE], [L('1 jour', '1 day'), 24 * HEURE], [L('1 semaine', '1 week'), 168 * HEURE], [L('1 mois', '1 month'), 720 * HEURE], [L('Tout', 'All'), Infinity]];
  const SERIES = { b: [['achat', L('Achat immédiat', 'Instant buy')], ['vente', L('Vente immédiate', 'Instant sell')]], h: [['achat', L('Annonce la moins chère', 'Cheapest auction')]] };
  let id = null, points = [], gardes = [], maires = [], periode = memoire.lire('objet.periode', 1), caches = new Set();
  const date = (t, long) => new Date(t).toLocaleString(LOCALE, long ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' });
  const genre = () => Prix.p[id] ? 'b' : 'h';

  // Points [date, achat, vente], du plus ancien au plus récent.
  function rassembler() {
    const x = window.HISTO?.[Calc.tranche(id)], b = x?.b[id], h = x?.h[id], m = new Map();
    (b ? x.t : h ? x.th : []).forEach((t, i) => { const p = b ? [t, b[0][i], b[1][i]] : [t, h[i], null]; if (fini(p[1]) || fini(p[2])) m.set(t, p); });
    for (const p of gardes) m.set(p[0], p);
    for (const p of memoire.lire('histo', {})[id] || []) m.set(p[0], p);
    if (genre() === 'b') { const p = Prix.p[id]; m.set(Prix.t, [Prix.t, p[0], p[1]]); } else if (H.p[id]) m.set(H.t, [H.t, H.p[id][1], null]);
    points = [...m.values()].sort((a, b) => a[0] - b[0]); maires = x?.m || [];
  }
  // Tant que la page est ouverte, chaque prix lu est gardé sur l'appareil : 300 points par objet, 30 objets.
  function noter() {
    if (!Prix.direct || !Prix.p[id]) return;
    const tout = memoire.lire('histo', {}), l = tout[id] || [];
    if (l.at(-1)?.[0] >= Prix.t) return;
    delete tout[id];
    tout[id] = [...l, [Prix.t, Prix.p[id][0], Prix.p[id][1]]].slice(-300);
    for (const k of Object.keys(tout).slice(0, -30)) delete tout[k];
    memoire.ecrire('histo', tout);
  }

  function pas(min, max, n) {
    const brut = (max - min) / n || 1, p = 10 ** Math.floor(Math.log10(brut)), s = [1, 2, 2.5, 5, 10].find(k => k * p >= brut) * p, l = [];
    for (let v = Math.ceil(min / s) * s; v <= max + s * 1e-6; v += s) l.push(v);
    return l;
  }
  const axe = v => Math.abs(v) >= 1e4 ? coins(v) : nf2.format(v);

  function graphe() {
    const series = SERIES[genre()], fin = points.at(-1)?.[0] || Date.now(), debut = PERIODES[periode][1] === Infinity ? points[0]?.[0] : fin - PERIODES[periode][1];
    const l = points.filter(p => p[0] >= debut), vus = series.map((s, i) => [...s, i + 1]).filter(s => !caches.has(s[0]));
    $('periodes').innerHTML = PERIODES.map(([n], i) => `<button type="button" data-p="${i}" aria-pressed="${i === periode}">${n}</button>`).join('');
    $('g-titre').textContent = genre() === 'b' ? L('Prix au bazar', 'Bazaar price') : L("Prix à l'hôtel des ventes", 'Auction House price');
    $('legende').innerHTML = series.length > 1 ? series.map(([k, n], i) => `<button type="button" data-s="${k}" aria-pressed="${!caches.has(k)}"><i class="s${i + 1}"></i>${n}</button>`).join('') : '';
    const val = l.flatMap(p => vus.map(s => p[s[2]])).filter(fini);
    const stats = series.map(([, n], i) => { const v = l.map(p => p[i + 1]).filter(fini); return v.length ? `<div><span>${n}${L(', moyenne', ', average')}</span><b>${plein(v.reduce((a, b) => a + b, 0) / v.length)}</b></div><div><span>${n}${L(', médiane', ', median')}</span><b>${plein(Calc.mediane(v))}</b></div>` : ''; }).join('');
    $('moyennes').innerHTML = l.length > 1 ? stats : '';
    $('tableau').innerHTML = l.length ? `<table><thead><tr><th>Date</th>${series.map(s => `<th class="n">${s[1]}</th>`).join('')}</tr></thead><tbody>${[...l].reverse().slice(0, 200).map(p => `<tr><td>${date(p[0], 1)}</td>${series.map((s, i) => `<td class="n">${fini(p[i + 1]) ? plein(p[i + 1]) : L('Aucun', 'None')}</td>`).join('')}</tr>`).join('')}</tbody></table>` : L('<p>Aucun relevé sur cette période.</p>', '<p>No record in this period.</p>');
    const premier = points[0]?.[0];
    $('g-note').textContent = L(`${l.length} relevé${l.length > 1 ? 's' : ''} sur cette période.`, `${l.length} record${l.length === 1 ? '' : 's'} in this period.`) + (premier ? L(` Le premier relevé de cet objet date du ${date(premier, 1)} : Hypixel ne donne aucun historique, le site construit le sien avec un relevé tous les quarts d'heure.`, ` The first record of this item is from ${date(premier, 1)}: Hypixel gives no history, so the site builds its own with one record every 15 minutes.`) : '');
    if (l.length < 2 || !val.length) { $('graphe').innerHTML = `<p class="vide">${!vus.length ? L('Choisis au moins une courbe.', 'Choose at least one line.') : l.length ? L("Un seul relevé sur cette période. Choisis une période plus longue, ou laisse la page ouverte : un point s'ajoute toutes les 2 minutes.", 'Only one record in this period. Choose a longer period, or leave the page open: a point is added every 2 minutes.') : L('Aucun relevé sur cette période.', 'No record in this period.')}</p>`; return; }
    const W = Math.max(300, $('graphe').clientWidth), Ht = W < 600 ? 280 : 380, G = 64, D = 12, T = 26, B = 28;
    let mi = Math.min(...val), ma = Math.max(...val); const marge = (ma - mi || ma || 1) * 0.08; mi = Math.max(0, mi - marge); ma += marge;
    const t0 = l[0][0], t1 = l.at(-1)[0], X = t => G + (t - t0) / (t1 - t0 || 1) * (W - G - D), Y = v => T + (ma - v) / (ma - mi) * (Ht - T - B);
    const nT = Math.max(2, Math.floor((W - G) / 120)), court = t1 - t0 < 36 * HEURE;
    const lignes = vus.map(([, , i]) => { let d = '', leve = true; for (const p of l) { if (!fini(p[i])) { leve = true; continue; } d += `${leve ? 'M' : 'L'}${X(p[0]).toFixed(1)} ${Y(p[i]).toFixed(1)}`; leve = false; } return `<path class="l${i}" d="${d}"/>` + (l.length <= 40 ? l.filter(p => fini(p[i])).map(p => `<circle class="c${i}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[i]).toFixed(1)}" r="4"/>`).join('') : ''); }).join('');
    const elus = maires.map(([t, n], k) => [Math.max(t, t0), n, maires[k + 1]?.[0] ?? t1]).filter(m => m[2] >= t0 && m[0] <= t1);
    $('graphe').innerHTML = `<svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" tabindex="0" role="img" aria-label="${L(`Évolution du prix, ${l.length} relevés. Flèches gauche et droite pour lire chaque relevé.`, `Price history, ${l.length} records. Use the left and right arrow keys to read each one.`)}">
      ${pas(mi, ma, 5).map(v => `<line class="gr" x1="${G}" x2="${W - D}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${G - 8}" y="${Y(v) + 4}" text-anchor="end">${axe(v)}</text>`).join('')}
      ${Array.from({ length: nT }, (_, k) => { const t = t0 + (t1 - t0) * k / (nT - 1); return `<text x="${X(t)}" y="${Ht - 8}" text-anchor="${k ? k === nT - 1 ? 'end' : 'middle' : 'start'}">${court ? new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' }) : date(t)}</text>`; }).join('')}
      ${elus.map(([t, n, f], k) => `${k ? `<line class="maire" x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${Ht - B}"/>` : ''}${X(f) - X(t) > 60 ? `<text class="elu" x="${(X(t) + X(f)) / 2}" y="14" text-anchor="middle">${L('Maire :', 'Mayor:')} ${esc(n)}</text>` : ''}`).join('')}
      ${lignes}<line class="vise" y1="${T}" y2="${Ht - B}" visibility="hidden"/></svg><div class="bulle-g" hidden></div>`;
    const svg = $('graphe').firstElementChild, vise = svg.querySelector('.vise'), bulle = $('graphe').lastElementChild; let k = l.length - 1;
    const montrer = i => {
      k = Math.min(l.length - 1, Math.max(0, i)); const p = l[k], x = X(p[0]);
      vise.setAttribute('x1', x); vise.setAttribute('x2', x); vise.setAttribute('visibility', 'visible');
      bulle.innerHTML = `${vus.map(([, n, i]) => `<div><i class="s${i}"></i><b>${fini(p[i]) ? plein(p[i]) : L('Aucun', 'None')}</b> ${n}</div>`).join('')}<small>${date(p[0], 1)}</small>`;
      bulle.hidden = false; bulle.style.left = Math.min(W - bulle.offsetWidth - 4, Math.max(4, x + 12 + bulle.offsetWidth > W ? x - bulle.offsetWidth - 12 : x + 12)) + 'px';
    };
    const cacher = () => { bulle.hidden = true; vise.setAttribute('visibility', 'hidden'); };
    svg.onpointermove = svg.onpointerdown = e => { const x = e.clientX - svg.getBoundingClientRect().left; montrer(l.reduce((m, p, i) => Math.abs(X(p[0]) - x) < Math.abs(X(l[m][0]) - x) ? i : m, 0)); };
    svg.onpointerleave = e => { if (e.pointerType === 'mouse') cacher(); };
    svg.onfocus = () => montrer(k); svg.onblur = cacher;
    svg.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); montrer(k + s); } };
  }

  function actuel() {
    const x = Prix.p[id], h = H.p[id], t = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
    const jour = v => nf.format(v / 7) + L(' par jour', ' per day');
    $('actuel').innerHTML = (x ? t(L('Achat immédiat', 'Instant buy'), fini(x[0]) ? plein(x[0]) : L('Aucune offre', 'No offers')) + t(L('Vente immédiate', 'Instant sell'), fini(x[1]) ? plein(x[1]) : L('Aucun ordre', 'No orders')) + t(L('Achetés immédiatement', 'Bought instantly'), jour(x[2])) + t(L('Vendus immédiatement', 'Sold instantly'), jour(x[3]))
      : h ? t(L('Annonce la moins chère', 'Cheapest auction'), plein(h[0])) + t(L('Sans amélioration', 'Without upgrades'), fini(h[1]) ? plein(h[1]) : L('Aucune', 'None')) + t(L('En vente', 'For sale'), nf.format(h[2])) : t(L('Prix', 'Price'), L('Aucune vente en ce moment', 'None for sale right now'))) + (fini(F.pnj[id]) ? t(L('Reprise par un PNJ', 'NPC buys it for'), plein(F.pnj[id])) : '') + (fini(J.pnj[id]) ? t(L('Vendu par un PNJ', 'NPC sells it for'), plein(J.pnj[id])) : '') + (window.USAGES?.[id] ? t(L('Pour l’utiliser', 'To use it'), esc(window.USAGES[id])) : '');
    $('releve').hidden = !x;
  }
  // Recette juste sous le prix, avec le choix le moins cher. Le reste (butins, boutiques, quêtes) se charge à la demande.
  let montree = '';
  function fabriquer() {
    const l = F.recettes[id], r = l && ficheRecette(id), p = Prix.p[id]?.[0] ?? H.p[id]?.[1] ?? H.p[id]?.[0], c = l && Calc.arbre(Prix.p, { ...J, recettes: F.recettes }, id, 1, { H: H.p, achat: 'direct', forge: l.every(x => x.f), choix: {} })?.cout;
    const dit = !l ? L('Cet objet ne se fabrique pas, d’après nos recettes.', 'This item cannot be crafted, according to our recipes.') : !fini(c) || !fini(p) ? '' : c < p * .99 ? L(`Le fabriquer coûte ${plein(p - c)} de moins que l’acheter.`, `Crafting it costs ${plein(p - c)} less than buying it.`) : p < c * .99 ? L(`L’acheter coûte ${plein(c - p)} de moins que le fabriquer.`, `Buying it costs ${plein(c - p)} less than crafting it.`) : L('L’acheter ou le fabriquer revient au même prix.', 'Buying it and crafting it cost about the same.');
    const h = `<h2>${L('Comment le fabriquer', 'How to craft it')}</h2>${dit ? `<p><b>${dit}</b></p>` : ''}${r || ''}`;
    if (h !== montree) $('fabriquer').innerHTML = montree = h;
  }
  async function obtenir() {
    if (!$('obtenir').open) return; const k = id;
    try { await Promise.all(['data/collections.js', 'data/accessoires.js', 'data/provenances.js', 'data/obtentions.js', 'data/pnj.js', 'data/voyages.js', 'data/quetes.js', 'assets/lieux-calc.js', 'assets/moyens.js'].map(injecter)); } catch { $('o-moyens').innerHTML = `<p class="alerte">${L('Le chargement a échoué. Vérifie ta connexion, puis rouvre cette partie.', 'Loading failed. Check your connection, then reopen this section.')}</p>`; return; }
    if (id !== k) return; Moyens.vider(); const h = Moyens.bloc(id, true); if ($('o-moyens').dataset.h !== h) { $('o-moyens').dataset.h = h; $('o-moyens').innerHTML = h; }
  }
  $('obtenir').addEventListener('toggle', obtenir);

  async function ouvrir() {
    let k = 'EMERALD'; try { k = decodeURIComponent(location.hash.slice(1)) || k; } catch { /* adresse abîmée */ }
    id = k; caches = new Set(); montree = ''; $('fabriquer').innerHTML = $('o-moyens').innerHTML = $('o-moyens').dataset.h = '';
    const n = joli(id), fam = id.match(/^(.+);\d$/), tag = fam ? (/_RUNE$/.test(fam[1]) ? null : 'PET_' + fam[1]) : id;
    document.title = F.recettes[id] ? L(`${n} : craft et prix SkyBlock`, `${n}: SkyBlock recipe and price`) : L(`${n} : prix SkyBlock`, `${n}: SkyBlock price`);
    $('titre').innerHTML = $('o-nom').innerHTML = `<span class="r-${rang(id)}">${esc(n)}</span>`; $('o-image').innerHTML = dessin(id);
    $('liens').innerHTML = `${Favoris.bouton('objet/' + id, n)}<a class="bouton" href="wiki.html#objet/${encodeURIComponent(id)}">${L('Sa fiche complète', 'Full item page')}</a>${/^(epee|arc|canne|casque|plastron|jambieres|bottes|outil)$/.test(cats[id]) ? `<a class="bouton" href="reforges.html#${encodeURIComponent(id)}">Reforges</a>` : ''}${tag ? `<a class="bouton" href="https://sky.coflnet.com/item/${encodeURIComponent(tag)}">${L('Historique sur SkyCofl', 'History on SkyCofl')}</a>` : ''}<button type="button" id="export">${L('Exporter', 'Export')}</button><button type="button" id="partage">${L('Copier le lien', 'Copy link')}</button>`;
    $('evolution').innerHTML = Evolution.fiche(id);
    $('export').onclick = () => { const a = document.createElement('a'), s = SERIES[genre()]; a.href = URL.createObjectURL(new Blob([['date', ...s.map(x => x[1])].join(L(';', ',')) + '\n' + points.map(p => [new Date(p[0]).toISOString(), ...s.map((_, i) => p[i + 1] ?? '')].join(L(';', ','))).join('\n')], { type: 'text/csv' })); a.download = id.replace(/\W+/g, '_') + '.csv'; a.click(); };
    $('partage').onclick = e => copier(e.target, location.href);
    const [, g] = await Promise.all([Histo.charger(Calc.tranche(id)), Releves.lire(id)]);
    if (id === k) gardes = g;
    if (id === k) { noter(); rassembler(); actuel(); fabriquer(); graphe(); obtenir(); }
    completer(); injecter('data/usages.js').then(actuel, () => {});
  }
  // Après l'affichage, pour ne pas faire attendre.
  async function completer() { const k = id; if (k && await Histo.actualiser(Calc.tranche(k)) && id && Calc.tranche(id) === Calc.tranche(k)) { rassembler(); graphe(); } }

  $('periodes').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { periode = +b.dataset.p; memoire.ecrire('objet.periode', periode); graphe(); $('periodes').children[periode].focus(); } };
  $('legende').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { const s = b.dataset.s; if (!caches.delete(s)) caches.add(s); graphe(); $('legende').querySelector(`[data-s=${s}]`).focus(); } };
  addEventListener('hashchange', () => { ouvrir(); scrollTo(0, 0); $('titre').focus({ preventScroll: true }); });
  let large = innerWidth; addEventListener('resize', () => { if (innerWidth !== large) { large = innerWidth; graphe(); } });
  if (!PERIODES[periode]) periode = 1;
  ouvrir();
  Prix.suivre(() => { if (!points.length) return; noter(); rassembler(); actuel(); fabriquer(); obtenir(); graphe(); completer(); });
}
