{
  const F = window.FAIRY, iles = F.iles, total = iles.reduce((a, i) => a + i.souls.length, 0), trouvees = new Set(memoire.lire('fairy', []));
  const cle = (i, s) => i.id + ':' + s.join(','), ordre = {}, NS = 'http://www.w3.org/2000/svg';
  let choix = null;
  $('ile').innerHTML = iles.map(i => `<option value="${esc(i.id)}"></option>`).join('');
  const ile = () => iles.find(i => i.id === $('ile').value) || iles[0];
  const tour = i => ordre[i.id] ??= Calc.tournee(i.souls, (i.warps[0] || i.portails[0] || i.souls[0]).slice(0, 3));
  const nb = i => i.souls.filter(s => trouvees.has(cle(i, s))).length;
  function bascule(k) { trouvees.has(k) ? trouvees.delete(k) : trouvees.add(k); memoire.ecrire('fairy', [...trouvees]); choix = null; rendu(); }
  const co = s => `X ${s[0]}, Y ${s[1]}, Z ${s[2]}`;
  function rendu() {
    const i = ile(), t = tour(i), cache = $('cache').checked;
    iles.forEach((x, k) => { $('ile').options[k].textContent = `${x.nom} (${nb(x)}/${x.souls.length})`; });
    $('c-ile').textContent = `${nb(i)}/${t.length}`; $('c-tot').textContent = `${iles.reduce((a, x) => a + nb(x), 0)}/${total}`;
    const s = t.find(x => cle(i, x) === choix) || t.find(x => !trouvees.has(cle(i, x)));
    if (s) {
      const k = cle(i, s), f = trouvees.has(k);
      $('suiv').innerHTML = `${choix ? 'Fairy soul' : 'Prochaine : fairy soul'} n° ${t.indexOf(s) + 1}<b class="co">${co(s)}</b><div class="actions"><button type="button" class="fort" id="b-ok">${f ? 'Pas encore trouvée' : 'Trouvée'}</button><button type="button" id="b-co">Copier</button></div>`;
      $('b-ok').onclick = () => bascule(k); $('b-co').onclick = e => copier(e.target, s.join(' '));
    } else $('suiv').textContent = 'Île terminée : tu as trouvé toutes les fairy souls recensées ici.';
    $('liste').innerHTML = t.map((x, n) => { const k = cle(i, x), f = trouvees.has(k); return cache && f ? '' : `<li><label class="coche"><input type="checkbox" data-k="${esc(k)}"${f ? ' checked' : ''}><span class="${f ? 'fait' : ''}">${n + 1}. ${co(x)}</span></label></li>`; }).join('');
    $('tout').textContent = nb(i) === t.length ? "Tout décocher sur l'île" : "Tout cocher sur l'île";
    iles.forEach((x, k) => { const b = vignettes[k]; b.setAttribute('aria-pressed', x === i); b.lastChild.textContent = nb(x) === x.souls.length ? 'Terminée' : `${nb(x)} sur ${x.souls.length}`; });
    dessiner(i, t, s, cache);
  }
  // Cadre commun à la carte et aux vignettes : centre l'île et garde de la place pour la falaise.
  function vue(i, W, H, m, bas) {
    const [x0, x1, z0, z1] = Terrain.cadre(i), e = Math.min((W - 2 * m) / (x1 - x0 || 1), (H - 2 * m - bas) / (z1 - z0 || 1));
    return { e, X: x => W / 2 + (x - (x0 + x1) / 2) * e, Y: z => (H - bas) / 2 + (z - (z0 + z1) / 2) * e };
  }
  let peinte = '';
  function dessiner(i, t, s, cache) {
    const svg = $('carte'), W = svg.clientWidth, H = svg.clientHeight, px = W < 600 ? 2 : 3;
    if (!W) return;
    const { e, X, Y } = vue(i, W, H, Terrain.rayon(W / px, H / px) * px * 1.2, 14), k0 = [i.id, W, H].join();
    if (peinte !== k0) { Terrain.peindre($('decor'), i, Math.ceil(W / px), Math.ceil(H / px), x => X(x) / px, z => Y(z) / px, e / px); peinte = k0; }
    const vis = t.filter(x => !cache || !trouvees.has(cle(i, x))), prises = [], d = vis.map(x => X(x[0]) + ' ' + Y(x[2])).join('L');
    let g = d ? `<path class="trajet" d="M${d}"/>` : '', noms = '';
    // Un nom n'est écrit que s'il ne chevauche pas un autre nom.
    const nommer = (px, py, n, cl, dx) => {
      const l = n.length * 7.6 + 4, tx = dx ? (px + dx + l > W ? px - dx - l : px + dx) : Math.max(4, Math.min(W - l - 4, px - l / 2)), b = [tx, py - 9, tx + l, py + 9];
      if (prises.some(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1])) return;
      prises.push(b); noms += `<text class="${cl}" x="${tx}" y="${py + 5}">${esc(n)}</text>`;
    };
    for (const p of i.portails) { const x = X(p[0]), y = Y(p[2]); g += `<path class="portail" d="M${x - 6} ${y + 5}v-12h12v12z"/>`; W < 600 ? nommer(x, y - 17, 'Vers ' + p[3], 'dest', 0) : nommer(x, y, 'Vers ' + p[3], 'dest', 11); }
    for (const [x, z, n] of Terrain.noms(i)) nommer(X(x), Y(z), n, 'zone', 0);
    for (const w of i.warps) { const x = X(w[0]), y = Y(w[2]); g += `<path class="warp" d="M${x} ${y - 6}l6 6l-6 6l-6-6z"/>`; if (W >= 600) nommer(x, y, w[3], 'dest', 11); }
    for (const x of [...vis.filter(x => x !== s), ...vis.filter(x => x === s)]) {
      const k = cle(i, x), f = trouvees.has(k), a = x === s, cx = X(x[0]), cy = Y(x[2]), r = a ? 10 : W < 600 ? 5 : 6.5;
      g += `<g class="soul${f ? ' prise' : ''}${a ? ' active' : ''}" data-s="${esc(k)}" tabindex="0" role="button" aria-label="Fairy soul ${t.indexOf(x) + 1}, ${co(x)}${f ? ', trouvée' : ''}"><circle cx="${cx}" cy="${cy}" r="15" fill="transparent"/>${a ? `<path class="ailes" d="M${cx} ${cy + 2}C${cx - 12} ${cy - 20} ${cx - 27} ${cy - 13} ${cx - 21} ${cy - 1}C${cx - 25} ${cy + 9} ${cx - 10} ${cy + 13} ${cx} ${cy + 2}C${cx + 12} ${cy - 20} ${cx + 27} ${cy - 13} ${cx + 21} ${cy - 1}C${cx + 25} ${cy + 9} ${cx + 10} ${cy + 13} ${cx} ${cy + 2}Z"/>` : ''}<circle class="corps" cx="${cx}" cy="${cy}" r="${r}"/><circle cx="${cx - r * .3}" cy="${cy - r * .35}" r="${r * .28}" fill="#fff"/></g>`;
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g + noms;
  }
  $('iles').innerHTML = iles.map(i => `<button type="button" data-i="${esc(i.id)}"><canvas aria-hidden="true"></canvas><b>${esc(i.nom)}</b><span></span></button>`).join('');
  // Les vignettes sont peintes une par une, après la grande carte.
  const vignettes = [...document.querySelectorAll('#iles button')];
  function peindreVignettes(n = 0) {
    if (n >= iles.length) return;
    const { e, X, Y } = vue(iles[n], 120, 84, Terrain.rayon(120, 84) * 1.2, 4); Terrain.peindre(vignettes[n].firstChild, iles[n], 120, 84, X, Y, e);
    setTimeout(peindreVignettes, 0, n + 1);
  }
  $('iles').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('ile').value = b.dataset.i; $('ile').dispatchEvent(new Event('input', { bubbles: true })); $('haut').scrollIntoView(); });
  const viser = e => { const k = e.target.closest?.('[data-s]')?.dataset.s; if (k) { choix = k; rendu(); } };
  $('carte').addEventListener('click', viser);
  $('carte').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viser(e); } });
  $('liste').addEventListener('change', e => { const k = e.target.dataset.k; bascule(k); document.querySelector(`#liste [data-k="${CSS.escape(k)}"]`)?.focus(); });
  $('tout').onclick = () => { const i = ile(), plein = nb(i) === i.souls.length; i.souls.forEach(s => trouvees[plein ? 'delete' : 'add'](cle(i, s))); memoire.ecrire('fairy', [...trouvees]); choix = null; rendu(); };
  $('compte').textContent = `Pas forcément. Cette carte contient ${total} positions, relevées par la communauté (base du ${F.source.date.split('-').reverse().join('/')}). La même base annonce ${F.annonce} fairy souls au total, alors que le wiki en compte 273. Pour savoir où il t'en manque, regarde le détail par île dans le Quest Log du menu SkyBlock.`;
  souvenir('fairy.vue', ['ile', 'cache'], () => { choix = null; rendu(); });
  rendu();
  const ro = new ResizeObserver(() => rendu()); ro.observe($('carte'));
  setTimeout(peindreVignettes, 30);
}
