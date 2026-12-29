{
  const J = Minions.completer(window.JEU, window.MINIONS.xii), nom = i => J.noms[i] || i, liste = Object.entries(J.minions);
  const min = m => Math.min(...Object.keys(m.t)), max = m => Math.max(...Object.keys(m.t));
  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  $('mi').innerHTML = liste.map(([k, m]) => opt(esc(k), esc(m.nom.replace(/ Minion$/, '')))).join('');
  $('mi').value = 'WHEAT';
  const vMinion = c => Icones.spec(c + '_GENERATOR_1', window.APPARENCES), images = Perso.choisir($('mi-img'), $('mi'), c => dessin(c + '_GENERATOR_1'));
  let dernier;
  // Certains minions ne se fabriquent pas au niveau 1 (il faut l'obtenir autrement).
  function niveaux() {
    const m = J.minions[$('mi').value], d = $('de').value, a = $('a').value, bas = min(m), haut = max(m);
    let s = '', t = '';
    for (let i = bas - 1; i < haut; i++) s += opt(i, i ? i : L('Aucun', 'None'));
    for (let i = bas; i <= haut; i++) t += opt(i, i);
    $('de').innerHTML = s; $('a').innerHTML = t;
    $('de').value = d >= bas - 1 && d < haut && d !== '' ? d : bas - 1;
    $('a').value = a >= bas && a <= haut && a !== '' ? a : Math.min(11, haut);
  }
  const piles = q => q >= 64 ? `${nf.format(Math.floor(q / 64))} ${L('piles', 'stacks')}${q % 64 ? ' + ' + q % 64 : ''}` : '';
  function moyen(x) {
    if (x.via === 'craft') return `${L('À fabriquer avec', 'Craft with')} ${x.sous.map(s => `${nf.format(s.q)} ${esc(nom(s.id))}${s.via === 'craft' ? L(' (à fabriquer aussi)', ' (craft this too)') : ''}`).join(L(' et ', ' and '))}`;
    return x.id === 'SKYBLOCK_COIN' ? L('À payer au PNJ', 'Paid to the NPC') : x.via === 'pnj' ? L('Chez un vendeur PNJ', 'From an NPC shop') : x.via === 'bazar' ? L('Au bazar', 'At the Bazaar') : '';
  }
  function rendu() {
    if ($('p-cout').hidden) return;
    niveaux();
    const code = $('mi').value, m = J.minions[code], de = +$('de').value, a = +$('a').value, n = Math.min(100, Math.max(1, Math.floor(+$('nb').value) || 1));
    if (de >= a) { $('res').innerHTML = `<p class="alerte">${L('Le niveau voulu doit être plus haut que le niveau actuel.', 'The target level must be higher than the current level.')}</p>`; $('niv').innerHTML = $('brut').innerHTML = $('mi-resume').innerHTML = ''; return; }
    const r = Calc.minion({ P: Prix.p, J, mode: $('mode').value, craft: $('craft').checked }, code, de, a, n);
    dernier = r;
    const items = r.bruts[0], [ta, st] = m.t[a], [t0] = m.t[de] || [], sans = r.sansPrix.map(x => esc(nom(x.id))).join(', ');
    const minces = r.liste.filter(x => !x.profond && x.cout !== null).map(x => esc(nom(x.id)));
    images();
    const l = (a, b, c = '') => `<div><dt>${a}</dt><dd>${b}${c && `<small>${c}</small>`}</dd></div>`;
    $('mi-resume').innerHTML = `<h2 class="w-nom">${esc(m.nom)}</h2><div class="w-image">${Figures.image(vMinion(code).replace(/^tete:/, ''), m.nom)}</div><dl>${l(L('Niveau', 'Level'), `${de || L('Aucun', 'None')} → ${a}`)}${l(L('Nombre', 'Amount'), nf.format(n))}${ta ? l(L('Une action', 'One action'), `${nf1.format(ta)} s`, `${L('au niveau', 'at level')} ${a}${t0 ? `${L(', contre', ', down from')} ${nf1.format(t0)} s` : ''}`) : ''}</dl>
      <h3 class="w-inter">${L('Coût total', 'Total cost')}</h3><dl>${l(L('À acheter', 'To buy'), `${coins(r.total)} coins`, sans ? L('Total partiel', 'Partial total') : '')}</dl><h3 class="w-inter">${L('Si tu farmes tout', 'If you farm it all')}</h3><dl>${l(esc(nom(items.id)), nf.format(items.q))}</dl><a class="w-lien" href="wiki.html#minion/${code}">${L('Sa fiche dans le Wiki', 'Its Wiki page')}</a>`;
    $('res').innerHTML = `<h2>${L('À réunir', 'To gather')}</h2>
${sans ? `<p class="alerte">${L('Sans prix au bazar, donc non compté :', 'No Bazaar price, so not counted:')} ${sans}.</p>` : ''}${a === 12 && window.MINIONS.xii[code] ? `<p>${L(`Le niveau XII s'achète chez ${window.MINIONS.xii[code].pnj.join(' ou ')}, en échange du niveau XI.`, `Level XII is bought from ${window.MINIONS.xii[code].pnj.join(' or ')}, in exchange for level XI.`)}</p>` : ''}${de > 0 && min(m) > 1 && de === 1 ? L('<p>Le niveau 1 de ce minion ne se fabrique pas : le calcul part du niveau 1 déjà obtenu.</p>', '<p>Level 1 of this minion cannot be crafted: the calculation starts from a level 1 you already own.</p>') : ''}${minces.length ? `<p class="alerte">${L("Pas assez d'offres visibles au bazar pour cette quantité : le vrai coût sera plus haut", 'Not enough visible Bazaar offers for this amount: the real cost will be higher')} (${minces.join(', ')}).</p>` : ''}
<table class="stack lignes"><thead><tr><th>${L('Objet', 'Item')}</th><th class="n">${L('Quantité', 'Amount')}</th><th class="n">${L('Coût', 'Cost')}</th></tr></thead><tbody>${r.liste.map(x => `<tr><td><i class="mini-ic">${dessin(x.id)}</i><b>${esc(nom(x.id))}</b><small>${moyen(x)}</small></td><td class="n">${nf.format(x.q)}<small>${piles(x.q)}</small></td><td class="n">${coins(x.cout)}</td></tr>`).join('')}</tbody></table>
<div class="actions"><button type="button" id="cop" class="fort">${L('Copier la liste', 'Copy the list')}</button></div>`;
    $('cop').onclick = e => copier(e.target, `${m.nom} ${de} → ${a}, ×${n}\n` + r.liste.map(x => `${x.q} ${nom(x.id)}`).join('\n') + `\nTotal${L(' :', ':')} ${coins(r.total)} coins`);
    $('mi-som').innerHTML = [...titres()].map((t, i) => `<button type="button" data-vers="${i}">${t.innerHTML}</button>`).join('');
    const h = Math.max(...r.niveaux.map(x => x.cout), 1);
    $('niv').innerHTML = r.niveaux.map(x => `<div><span>${L('Niveau', 'Level')} ${x.t}</span><i style="width:${x.cout / h * 100}%"></i><span>${coins(x.cout)}${x.complet ? '' : ' +'}</span></div>`).join('');
    $('brut').innerHTML = `<table class="lignes"><thead><tr><th>${L('Ressource', 'Resource')}</th><th class="n">${L('Quantité', 'Amount')}</th><th class="n">${L('Piles de 64', 'Stacks of 64')}</th></tr></thead><tbody>${r.bruts.filter(x => !x.id.startsWith('SKYBLOCK_')).map(x => `<tr><td><i class="mini-ic">${dessin(x.id)}</i><span>${esc(nom(x.id))}</span></td><td class="n">${nf.format(x.q)}</td><td class="n">${nf1.format(x.q / 64)}</td></tr>`).join('')}</tbody></table>`;
  }
  // Sommaire : les titres de la page, comme sur une fiche du wiki.
  const titres = () => document.querySelectorAll('#p-cout .cote-corps h2');
  $('mi-som').addEventListener('click', e => { const h = titres()[e.target.dataset.vers]; if (!h) return; h.tabIndex = -1; h.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); });
  $('form').addEventListener('submit', e => e.preventDefault());
  niveaux();
  const v = memoire.lire('minions', {});
  if (v.mi in J.minions) { $('mi').value = v.mi; niveaux(); }
  souvenir('minions', ['mi', 'de', 'a', 'nb', 'mode', 'craft'], rendu);
  document.addEventListener('partie', rendu);
  Prix.suivre(() => { rendu(); document.dispatchEvent(new Event('prix')); });
}
