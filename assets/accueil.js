// Accueil : ventes flash (« Fire Sales ») en cours ou à venir, lues en direct. La section reste cachée s'il n'y en a pas.
(async () => {
  try {
    const j = await (await fetch('https://api.hypixel.net/v2/skyblock/firesales', { signal: AbortSignal.timeout(15000) })).json(), t = Date.now();
    const l = (j.sales || []).filter(x => x.end > t), date = x => new Date(x).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const mots = s => s.replace(/^PET_SKIN_/, '').toLowerCase().split('_').map(m => m[0]?.toUpperCase() + m.slice(1)).join(' ');
    if (!l.length) return;
    $('flash').innerHTML = l.map(x => `<li><b>${esc(mots(x.item_id))}</b>${/^PET_SKIN_/.test(x.item_id) ? ' <span class="badge">Skin de familier</span>' : ''}<small>${nf.format(x.price)} gems, ${nf.format(x.amount)} exemplaires<br>${x.start > t ? 'Dès le ' + date(x.start) : "Jusqu'au " + date(x.end)}</small></li>`).join('');
    $('flash-bloc').hidden = false;
  } catch { /* API injoignable : section cachée */ }
})();
