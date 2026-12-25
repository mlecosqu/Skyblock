{
  const J = Minions.completer(window.JEU, window.MINIONS.xii), nom = i => J.noms[i] || i, liste = Object.entries(J.minions);
  const min = m => Math.min(...Object.keys(m.t)), max = m => Math.max(...Object.keys(m.t));
  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  $('mi').innerHTML = liste.map(([k, m]) => opt(esc(k), esc(m.nom.replace(/ Minion$/, '')))).join('');
  $('mi').value = 'WHEAT';
  let dernier;
  // Certains minions ne se fabriquent pas au niveau 1 (il faut l'obtenir autrement).
  function niveaux() {
    const m = J.minions[$('mi').value], d = $('de').value, a = $('a').value, bas = min(m), haut = max(m);
    let s = '', t = '';
    for (let i = bas - 1; i < haut; i++) s += opt(i, i ? i : 'Aucun');
    for (let i = bas; i <= haut; i++) t += opt(i, i);
    $('de').innerHTML = s; $('a').innerHTML = t;
    $('de').value = d >= bas - 1 && d < haut && d !== '' ? d : bas - 1;
    $('a').value = a >= bas && a <= haut && a !== '' ? a : Math.min(11, haut);
  }
  const piles = q => q >= 64 ? `${nf.format(Math.floor(q / 64))} piles${q % 64 ? ' + ' + q % 64 : ''}` : '';
  function moyen(x) {
    if (x.via === 'craft') return `À fabriquer avec ${x.sous.map(s => `${nf.format(s.q)} ${esc(nom(s.id))}${s.via === 'craft' ? ' (à fabriquer aussi)' : ''}`).join(' et ')}`;
    return x.id === 'SKYBLOCK_COIN' ? 'À payer au PNJ' : x.via === 'pnj' ? 'Chez un vendeur PNJ' : x.via === 'bazar' ? 'Au bazar' : '';
  }
  function rendu() {
    if ($('p-cout').hidden) return;
    niveaux();
    const code = $('mi').value, m = J.minions[code], de = +$('de').value, a = +$('a').value, n = Math.min(100, Math.max(1, Math.floor(+$('nb').value) || 1));
    if (de >= a) { $('res').innerHTML = '<p class="alerte">Le niveau voulu doit être plus haut que le niveau actuel.</p>'; $('niv').innerHTML = $('brut').innerHTML = ''; return; }
    const r = Calc.minion({ P: Prix.p, J, mode: $('mode').value, craft: $('craft').checked }, code, de, a, n);
    dernier = r;
    const items = r.bruts[0], [ta, st] = m.t[a], [t0] = m.t[de] || [], sans = r.sansPrix.map(x => esc(nom(x.id))).join(', ');
    const minces = r.liste.filter(x => !x.profond && x.cout !== null).map(x => esc(nom(x.id)));
    $('res').innerHTML = `<div class="chiffres"><div><b>${coins(r.total)}</b>coins${n > 1 ? ` pour ${n} minions` : ''}${sans ? ', total partiel' : ''}</div><div><b>${nf.format(items.q)}</b>${esc(nom(items.id))} en ressource de base</div>${ta ? `<div><b>${nf1.format(ta)} s</b>par action au niveau ${a}${t0 ? `, contre ${nf1.format(t0)} s` : ''}</div>` : ''}</div>
${sans ? `<p class="alerte">Sans prix au bazar, donc non compté : ${sans}.</p>` : ''}${a === 12 && window.MINIONS.xii[code] ? `<p>Le niveau XII s'achète chez ${window.MINIONS.xii[code].pnj.join(' ou ')}, en échange du niveau XI.</p>` : ''}${de > 0 && min(m) > 1 && de === 1 ? '<p>Le niveau 1 de ce minion ne se fabrique pas : le calcul part du niveau 1 déjà obtenu.</p>' : ''}${minces.length ? `<p class="alerte">Pas assez d'offres visibles au bazar pour cette quantité : le vrai coût sera plus haut (${minces.join(', ')}).</p>` : ''}
<table class="stack"><thead><tr><th>À réunir</th><th class="n">Quantité</th><th class="n">Coût</th></tr></thead><tbody>${r.liste.map(x => `<tr><td><i class="mini-ic">${dessin(x.id)}</i><b>${esc(nom(x.id))}</b><small>${moyen(x)}</small></td><td class="n">${nf.format(x.q)}<small>${piles(x.q)}</small></td><td class="n">${coins(x.cout)}</td></tr>`).join('')}</tbody></table>
<div class="actions"><button type="button" id="cop" class="fort">Copier la liste</button></div>`;
    $('cop').onclick = e => copier(e.target, `${m.nom} ${de} → ${a}, ×${n}\n` + r.liste.map(x => `${x.q} ${nom(x.id)}`).join('\n') + `\nTotal : ${coins(r.total)} coins`);
    const h = Math.max(...r.niveaux.map(x => x.cout), 1);
    $('niv').innerHTML = r.niveaux.map(x => `<div><span>Niveau ${x.t}</span><i style="width:${x.cout / h * 100}%"></i><span>${coins(x.cout)}${x.complet ? '' : ' +'}</span></div>`).join('');
    $('brut').innerHTML = `<table><thead><tr><th>Ressource</th><th class="n">Quantité</th><th class="n">Piles de 64</th></tr></thead><tbody>${r.bruts.filter(x => !x.id.startsWith('SKYBLOCK_')).map(x => `<tr><td><i class="mini-ic">${dessin(x.id)}</i>${esc(nom(x.id))}</td><td class="n">${nf.format(x.q)}</td><td class="n">${nf1.format(x.q / 64)}</td></tr>`).join('')}</tbody></table>`;
  }
  $('form').addEventListener('submit', e => e.preventDefault());
  niveaux();
  const v = memoire.lire('minions', {});
  if (v.mi in J.minions) { $('mi').value = v.mi; niveaux(); }
  souvenir('minions', ['mi', 'de', 'a', 'nb', 'mode', 'craft'], rendu);
  document.addEventListener('partie', rendu);
  Prix.suivre(() => { rendu(); document.dispatchEvent(new Event('prix')); });
}
