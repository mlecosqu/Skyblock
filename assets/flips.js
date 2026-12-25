{
  const J = window.JEU, nom = i => J.noms[i] || i.replace(/_/g, ' ').toLowerCase(), PAS = 30;
  let type = memoire.lire('flips.type', 'craft'), vus = PAS;
  const duree = s => s >= 3600 ? nf1.format(s / 3600) + ' h' : nf.format(s / 60) + ' min';
  function rendu() {
    const craft = type === 'craft', budget = lireMontant($('budget').value), taxe = +$('taxe').value, q = $('q').value.trim().toLowerCase(), tri = $('tri').value;
    for (const t of ['craft', 'bazar']) $('t-' + t).setAttribute('aria-pressed', t === type);
    document.querySelectorAll('.c').forEach(e => { e.style.display = craft ? '' : 'none'; });
    $('aide').textContent = craft ? 'Acheter des ingrédients, les assembler, revendre le résultat au bazar.' : "Placer un ordre d'achat, puis remettre l'objet en offre de vente.";
    $('err').textContent = budget ? '' : 'Budget illisible. Exemples : 500k, 10M, 1,5M.';
    if (!budget) return;
    const o = { budget, taxe, achat: $('achat').value, vente: $('vente').value };
    const l = (craft ? Calc.flipsCraft(Prix.p, J, o) : Calc.flipsBazar(Prix.p, o))
      .filter(f => f.volume >= +$('vol').value && f.unites > 0 && ($('sus').checked || !f.suspect) && (!craft || !f.forge || $('forge').checked) && (!q || nom(f.id).toLowerCase().includes(q)))
      .sort((a, b) => b[tri] - a[tri]);
    $('plus').style.display = l.length > vus ? '' : 'none';
    $('res').innerHTML = l.length ? `<table class="stack"><thead><tr><th>Objet</th><th class="n">${craft ? 'Coût du craft' : "Ordre d'achat"}</th><th class="n">Revente</th><th class="n">Gain net</th><th class="n">Volume/h</th><th class="n">Gain possible/h</th></tr></thead><tbody>${l.slice(0, vus).map(f => `<tr><td><b>${esc(nom(f.id))}</b>${f.suspect ? '<small class="alerte">Marge inhabituelle, vérifie en jeu</small>' : ''}${craft ? `<small>${f.ing.map(i => `${nf.format(i.q)} ${esc(nom(i.id))} à ${coins(i.pu)}${i.pnj ? ' (PNJ)' : ''}`).join(' + ')}${f.parCraft > 1 ? `, donne ${f.parCraft}` : ''}</small>${f.req ? `<small>Demande ${esc(f.req)}</small>` : ''}${f.forge ? `<small>Forge : ${duree(f.forge)}</small>` : ''}` : ''}</td><td class="n">${coins(f.cout)}</td><td class="n">${coins(f.vente)}</td><td class="n gain">${coins(f.gain)}<small>${nf1.format(f.marge * 100)} %</small></td><td class="n">${nf.format(f.volume)}</td><td class="n">${coins(f.plafond)}<small>${nf.format(f.unites)} unités</small></td></tr>`).join('')}</tbody></table>` : '<p>Aucun flip ne correspond. Baisse le volume minimum ou augmente le budget.</p>';
  }
  const change = () => { vus = PAS; rendu(); };
  for (const t of ['craft', 'bazar']) $('t-' + t).onclick = () => { type = t; memoire.ecrire('flips.type', t); change(); };
  $('plus').onclick = () => { vus += PAS; rendu(); };
  $('form').addEventListener('submit', e => e.preventDefault());
  souvenir('flips', ['budget', 'vol', 'taxe', 'tri', 'achat', 'vente', 'forge', 'sus'], change);
  $('q').addEventListener('input', change);
  Prix.suivre(rendu);
}
