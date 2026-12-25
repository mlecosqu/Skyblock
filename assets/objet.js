// Page d'un objet (objet.html#EMERALD) : prix actuels et évolution, d'après data/historique et les relevés faits sur cet appareil.
{
  const F = window.FLIPS, H = window.HDV, J = window.JEU, HEURE = 3600e3, fini = Number.isFinite;
  const PERIODES = [['1 heure', HEURE], ['1 jour', 24 * HEURE], ['1 semaine', 168 * HEURE], ['1 mois', 720 * HEURE], ['Tout', Infinity]];
  const SERIES = { b: [['achat', 'Achat immédiat'], ['vente', 'Vente immédiate']], h: [['achat', 'Annonce la moins chère']] };
  let id = null, points = [], gardes = [], maires = [], periode = memoire.lire('objet.periode', 1), caches = new Set();
  const date = (t, long) => new Date(t).toLocaleString('fr-FR', long ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' });
  const genre = () => Prix.p[id] ? 'b' : 'h';
  const tous = [...new Set([...Object.keys(Prix.p), ...Object.keys(H.p)])];

  // Relevés tenus à jour par GitHub (branche « historique ») ; lisibles seulement si le dépôt est public. Le texte est lu comme des données, jamais exécuté.
  const EN_LIGNE = 'https://raw.githubusercontent.com/mlecosqu/Skyblock/historique/', aJour = {};
  const charger = k => window.HISTO?.[k] ? Promise.resolve() : new Promise(ok => { const s = document.createElement('script'); s.src = `data/historique/${k}.js`; s.onload = s.onerror = ok; document.head.append(s); });
  // Remplace la copie du site par la version en ligne si elle est plus récente. Rend vrai si quelque chose a changé.
  async function actualiser(k) {
    if (Date.now() - (aJour[k] || 0) < 5 * 60e3) return false;
    aJour[k] = Date.now();
    try {
      const r = await fetch(`${EN_LIGNE}${k}.js`, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) return false;
      const s = await r.text(), x = JSON.parse(s.slice(s.indexOf(']=') + 2, s.lastIndexOf('}') + 1));
      if (!Array.isArray(x.t) || !x.b || (x.t.at(-1) || 0) <= (window.HISTO?.[k]?.t.at(-1) || 0)) return false;
      (window.HISTO ||= {})[k] = x;
      return true;
    } catch { return false; /* hors ligne ou dépôt privé : la copie du site suffit */ }
  }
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
    $('g-titre').textContent = genre() === 'b' ? 'Prix au bazar' : "Prix à l'hôtel des ventes";
    $('legende').innerHTML = series.length > 1 ? series.map(([k, n], i) => `<button type="button" data-s="${k}" aria-pressed="${!caches.has(k)}"><i class="s${i + 1}"></i>${n}</button>`).join('') : '';
    const val = l.flatMap(p => vus.map(s => p[s[2]])).filter(fini);
    const stats = series.map(([, n], i) => { const v = l.map(p => p[i + 1]).filter(fini); return v.length ? `<div><span>${n}, moyenne</span><b>${plein(v.reduce((a, b) => a + b, 0) / v.length)}</b></div><div><span>${n}, médiane</span><b>${plein(Calc.mediane(v))}</b></div>` : ''; }).join('');
    $('moyennes').innerHTML = l.length > 1 ? stats : '';
    $('tableau').innerHTML = l.length ? `<table><thead><tr><th>Date</th>${series.map(s => `<th class="n">${s[1]}</th>`).join('')}</tr></thead><tbody>${[...l].reverse().slice(0, 200).map(p => `<tr><td>${date(p[0], 1)}</td>${series.map((s, i) => `<td class="n">${fini(p[i + 1]) ? plein(p[i + 1]) : 'Aucun'}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p>Aucun relevé sur cette période.</p>';
    const premier = points[0]?.[0];
    $('g-note').textContent = `${l.length} relevé${l.length > 1 ? 's' : ''} sur cette période.` + (premier ? ` Le premier relevé de cet objet date du ${date(premier, 1)} : Hypixel ne donne aucun historique, le site construit le sien avec un relevé tous les quarts d\'heure.` : '');
    if (l.length < 2 || !val.length) { $('graphe').innerHTML = `<p class="vide">${!vus.length ? 'Choisis au moins une courbe.' : l.length ? 'Un seul relevé sur cette période. Choisis une période plus longue, ou laisse la page ouverte : un point s\'ajoute toutes les 2 minutes.' : 'Aucun relevé sur cette période.'}</p>`; return; }
    const W = Math.max(300, $('graphe').clientWidth), Ht = W < 600 ? 280 : 380, G = 64, D = 12, T = 26, B = 28;
    let mi = Math.min(...val), ma = Math.max(...val); const marge = (ma - mi || ma || 1) * 0.08; mi = Math.max(0, mi - marge); ma += marge;
    const t0 = l[0][0], t1 = l.at(-1)[0], X = t => G + (t - t0) / (t1 - t0 || 1) * (W - G - D), Y = v => T + (ma - v) / (ma - mi) * (Ht - T - B);
    const nT = Math.max(2, Math.floor((W - G) / 120)), court = t1 - t0 < 36 * HEURE;
    const lignes = vus.map(([, , i]) => { let d = '', leve = true; for (const p of l) { if (!fini(p[i])) { leve = true; continue; } d += `${leve ? 'M' : 'L'}${X(p[0]).toFixed(1)} ${Y(p[i]).toFixed(1)}`; leve = false; } return `<path class="l${i}" d="${d}"/>` + (l.length <= 40 ? l.filter(p => fini(p[i])).map(p => `<circle class="c${i}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[i]).toFixed(1)}" r="4"/>`).join('') : ''); }).join('');
    const elus = maires.map(([t, n], k) => [Math.max(t, t0), n, maires[k + 1]?.[0] ?? t1]).filter(m => m[2] >= t0 && m[0] <= t1);
    $('graphe').innerHTML = `<svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" tabindex="0" role="img" aria-label="Évolution du prix, ${l.length} relevés. Flèches gauche et droite pour lire chaque relevé.">
      ${pas(mi, ma, 5).map(v => `<line class="gr" x1="${G}" x2="${W - D}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${G - 8}" y="${Y(v) + 4}" text-anchor="end">${axe(v)}</text>`).join('')}
      ${Array.from({ length: nT }, (_, k) => { const t = t0 + (t1 - t0) * k / (nT - 1); return `<text x="${X(t)}" y="${Ht - 8}" text-anchor="${k ? k === nT - 1 ? 'end' : 'middle' : 'start'}">${court ? new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : date(t)}</text>`; }).join('')}
      ${elus.map(([t, n, f], k) => `${k ? `<line class="maire" x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${Ht - B}"/>` : ''}${X(f) - X(t) > 60 ? `<text class="elu" x="${(X(t) + X(f)) / 2}" y="14" text-anchor="middle">Maire : ${esc(n)}</text>` : ''}`).join('')}
      ${lignes}<line class="vise" y1="${T}" y2="${Ht - B}" visibility="hidden"/></svg><div class="bulle-g" hidden></div>`;
    const svg = $('graphe').firstElementChild, vise = svg.querySelector('.vise'), bulle = $('graphe').lastElementChild; let k = l.length - 1;
    const montrer = i => {
      k = Math.min(l.length - 1, Math.max(0, i)); const p = l[k], x = X(p[0]);
      vise.setAttribute('x1', x); vise.setAttribute('x2', x); vise.setAttribute('visibility', 'visible');
      bulle.innerHTML = `${vus.map(([, n, i]) => `<div><i class="s${i}"></i><b>${fini(p[i]) ? plein(p[i]) : 'Aucun'}</b> ${n}</div>`).join('')}<small>${date(p[0], 1)}</small>`;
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
    const jour = v => `${nf.format(v / 7)} par jour`;
    $('actuel').innerHTML = (x ? t('Achat immédiat', fini(x[0]) ? plein(x[0]) : 'Aucune offre') + t('Vente immédiate', fini(x[1]) ? plein(x[1]) : 'Aucun ordre') + t('Achetés immédiatement', jour(x[2])) + t('Vendus immédiatement', jour(x[3]))
      : h ? t('Annonce la moins chère', plein(h[0])) + t('Sans amélioration', fini(h[1]) ? plein(h[1]) : 'Aucune') + t('En vente', nf.format(h[2])) : t('Prix', 'Aucune vente en ce moment')) + (fini(F.pnj[id]) ? t('Reprise par un PNJ', plein(F.pnj[id])) : '') + (fini(J.pnj[id]) ? t('Vendu par un PNJ', plein(J.pnj[id])) : '');
    $('releve').hidden = !x;
  }

  async function ouvrir() {
    let k = 'EMERALD'; try { k = decodeURIComponent(location.hash.slice(1)) || k; } catch { /* adresse abîmée */ }
    id = k; caches = new Set();
    const n = joli(id), fam = id.match(/^(.+);\d$/), tag = fam ? (/_RUNE$/.test(fam[1]) ? null : 'PET_' + fam[1]) : id;
    document.title = `${n} : prix SkyBlock`;
    $('titre').innerHTML = `${dessin(id)}<span class="r-${rang(id)}">${esc(n)}</span>`;
    $('liens').innerHTML = `<a class="bouton" href="https://hypixelskyblock.minecraft.wiki/?search=${encodeURIComponent(n.replace(/ \(.*\)$/, ''))}">Wiki</a>${tag ? `<a class="bouton" href="https://sky.coflnet.com/item/${encodeURIComponent(tag)}">Historique sur SkyCofl</a>` : ''}<button type="button" id="export">Exporter</button><button type="button" id="partage">Copier le lien</button>`;
    $('export').onclick = () => { const a = document.createElement('a'), s = SERIES[genre()]; a.href = URL.createObjectURL(new Blob([['date', ...s.map(x => x[1])].join(';') + '\n' + points.map(p => [new Date(p[0]).toISOString(), ...s.map((_, i) => p[i + 1] ?? '')].join(';')).join('\n')], { type: 'text/csv' })); a.download = id.replace(/\W+/g, '_') + '.csv'; a.click(); };
    $('partage').onclick = e => copier(e.target, location.href);
    const [, g] = await Promise.all([charger(Calc.tranche(id)), Releves.lire(id)]);
    if (id === k) gardes = g;
    if (id === k) { noter(); rassembler(); actuel(); graphe(); }
    enLigne();
  }
  // Après l'affichage, pour ne pas faire attendre.
  async function enLigne() { const k = id; if (k && await actualiser(Calc.tranche(k)) && id && Calc.tranche(id) === Calc.tranche(k)) { rassembler(); graphe(); } }

  $('periodes').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { periode = +b.dataset.p; memoire.ecrire('objet.periode', periode); graphe(); $('periodes').children[periode].focus(); } };
  $('legende').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { const s = b.dataset.s; if (!caches.delete(s)) caches.add(s); graphe(); $('legende').querySelector(`[data-s=${s}]`).focus(); } };
  const cherche = $('cherche'), liste = $('trouves');
  cherche.oninput = () => {
    const q = cherche.value.trim().toLowerCase(), l = q.length < 2 ? [] : tous.map(i => [i, joli(i)]).filter(x => x[1].toLowerCase().includes(q)).sort((a, b) => a[1].length - b[1].length).slice(0, 8);
    liste.hidden = q.length < 2;
    liste.innerHTML = l.map(([i, n]) => `<li><a href="${lieu(i)}">${dessin(i)}${esc(n)}</a></li>`).join('') || '<li>Aucun objet de ce nom.</li>';
  };
  cherche.onkeydown = e => { if (e.key === 'Enter') liste.querySelector('a')?.click(); if (e.key === 'Escape') liste.hidden = true; };
  liste.onclick = () => { cherche.value = ''; liste.hidden = true; };
  addEventListener('hashchange', () => { ouvrir(); scrollTo(0, 0); $('titre').focus({ preventScroll: true }); });
  let large = innerWidth; addEventListener('resize', () => { if (innerWidth !== large) { large = innerWidth; graphe(); } });
  if (!PERIODES[periode]) periode = 1;
  ouvrir();
  Prix.suivre(() => { if (!points.length) return; noter(); rassembler(); actuel(); graphe(); enLigne(); });
}
