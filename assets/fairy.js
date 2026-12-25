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
    dessiner(i, t, s, cache);
  }
  function dessiner(i, t, s, cache) {
    const svg = $('carte'), W = svg.clientWidth, H = svg.clientHeight;
    if (!W) return;
    const rep = [...i.portails.map(p => [p[0], p[2], 'Vers ' + p[3]]), ...i.warps.map(w => [w[0], w[2], w[3]])], pts = [...t.map(x => [x[0], x[2]]), ...rep];
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), m = 34;
    const e = Math.min((W - 2 * m) / (x1 - x0 || 1), (H - 2 * m) / (z1 - z0 || 1)), X = x => W / 2 + (x - (x0 + x1) / 2) * e, Y = z => H / 2 + (z - (z0 + z1) / 2) * e;
    const pas = [10, 20, 50, 100, 200].find(p => p * e >= 60) || 500;
    let g = '', noms = '', prises = [];
    for (let x = Math.ceil((x0 - (X(x0)) / e) / pas) * pas; X(x) < W; x += pas) g += `<path d="M${X(x)} 0V${H}" stroke="var(--trait)"/><text x="${X(x) + 4}" y="${H - 6}" font-weight="400" opacity=".75">${x}</text>`;
    for (let z = Math.ceil((z0 - (Y(z0)) / e) / pas) * pas; Y(z) < H - 20; z += pas) g += `<path d="M0 ${Y(z)}H${W}" stroke="var(--trait)"/><text x="4" y="${Y(z) - 4}" opacity=".75">${z}</text>`;
    const vis = t.filter(x => !cache || !trouvees.has(cle(i, x)));
    g += `<path d="M${vis.map(x => X(x[0]) + ' ' + Y(x[2])).join('L')}" fill="none" stroke="var(--fee)" stroke-width="1.5" stroke-dasharray="3 5" opacity=".6"/>`;
    // Un nom de lieu n'est écrit que s'il ne chevauche pas un autre nom.
    for (const [x, z, n] of rep) {
      const px = X(x), py = Y(z), l = n.length * 7.4, tx = px + 9 + l > W ? px - 9 - l : px + 9, b = [tx, py - 8, tx + l, py + 8];
      g += `<rect x="${px - 5}" y="${py - 5}" width="10" height="10" fill="var(--ink)"/>`;
      if (!prises.some(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1])) { prises.push(b); noms += `<text pointer-events="none" x="${tx}" y="${py + 5}">${esc(n)}</text>`; }
    }
    for (const x of vis) {
      const k = cle(i, x), f = trouvees.has(k), a = x === s, r = a ? 11 : 7;
      g += `<g class="soul" data-s="${esc(k)}" tabindex="0" role="button" aria-label="Fairy soul ${t.indexOf(x) + 1}, ${co(x)}${f ? ', trouvée' : ''}"><circle cx="${X(x[0])}" cy="${Y(x[2])}" r="16" fill="transparent"/><circle cx="${X(x[0])}" cy="${Y(x[2])}" r="${r}" fill="${f ? 'var(--ciel2)' : 'var(--fee)'}" stroke="${f ? 'var(--fee)' : a ? 'var(--ink)' : 'var(--bg)'}" stroke-width="${a ? 3 : 2}"/></g>`;
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g + noms;
  }
  const viser = e => { const k = e.target.closest?.('[data-s]')?.dataset.s; if (k) { choix = k; rendu(); } };
  $('carte').addEventListener('click', viser);
  $('carte').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viser(e); } });
  $('liste').addEventListener('change', e => { const k = e.target.dataset.k; bascule(k); document.querySelector(`#liste [data-k="${CSS.escape(k)}"]`)?.focus(); });
  $('tout').onclick = () => { const i = ile(), plein = nb(i) === i.souls.length; i.souls.forEach(s => trouvees[plein ? 'delete' : 'add'](cle(i, s))); memoire.ecrire('fairy', [...trouvees]); choix = null; rendu(); };
  $('compte').textContent = `Pas forcément. Cette carte contient ${total} positions, relevées par la communauté (base du ${F.source.date.split('-').reverse().join('/')}). La même base annonce ${F.annonce} fairy souls au total, alors que le wiki en compte 273. Pour savoir où il t'en manque, regarde le détail par île dans le Quest Log du menu SkyBlock.`;
  souvenir('fairy.vue', ['ile', 'cache'], () => { choix = null; rendu(); });
  rendu();
  const ro = new ResizeObserver(() => rendu()); ro.observe($('carte'));
}
