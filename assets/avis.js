// Formulaire de avis.html : le message part au serveur (POST /avis), sans compte ni adresse e-mail.
{
  const f = $('f-avis'), dire = (t, c = '') => { $('dire').className = c; $('dire').textContent = t; };
  try { $('page').value = decodeURIComponent(location.hash.slice(1)).slice(0, 200); } catch { /* adresse illisible */ }
  if (!SERVEUR) { f.hidden = true; $('sans').hidden = false; }
  // Le brouillon reste si l'onglet se ferme.
  const brouillon = 'carnet-avis'; try { $('message').value = sessionStorage.getItem(brouillon) || ''; } catch { /* stockage refusé */ }
  const compter = () => { $('reste').textContent = L(`${nf.format($('message').value.length)} sur 2 000 caractères`, `${nf.format($('message').value.length)} of 2,000 characters`); try { sessionStorage.setItem(brouillon, $('message').value); } catch { /* stockage refusé */ } };
  $('message').addEventListener('input', compter); compter();
  f.addEventListener('submit', async e => {
    e.preventDefault(); const b = f.querySelector('[type=submit]');
    if ($('message').value.trim().length < 10) { dire(L('Ton message est trop court. Donne un peu plus de détails.', 'Your message is too short. Please add a few details.'), 'alerte'); $('message').focus(); return; }
    b.disabled = true; dire(L('Envoi…', 'Sending…'));
    try {
      const r = await fetch(SERVEUR + '/avis', { method: 'POST', body: JSON.stringify({ genre: $('genre').value, page: $('page').value, message: $('message').value, langue: LANGUE, piege: $('site').value }), signal: AbortSignal.timeout(20000) }), j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error((EN ? j.error : j.erreur) || L('Le serveur a eu un problème. Réessaie dans un moment.', 'The server had a problem. Try again in a moment.')), { su: true });
      $('message').value = ''; compter(); dire(L('Merci, ton message est bien arrivé.', 'Thank you, your message has arrived.'));
    } catch (x) { dire(x.su ? x.message : L('Le serveur ne répond pas. Ton message est toujours là : réessaie dans un moment.', 'The server is not responding. Your message is still here: try again in a moment.'), 'alerte'); }
    b.disabled = false;
  });
}
