// Page « Sources et mentions légales » : efface tout ce que le site garde sur l'appareil, et rien d'autre.
{
  const montrer = o => { $('confirmer').hidden = !o; $('effacer').hidden = o; $(o ? 'non' : 'effacer').focus(); };
  $('effacer').onclick = () => { $('etat').textContent = ''; montrer(true); };
  $('non').onclick = () => montrer(false);
  $('oui').onclick = async () => {
    let ok = true;
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('carnet.')) localStorage.removeItem(k); } catch { ok = false; }
    ok = await new Promise(f => {
      try { const r = indexedDB.deleteDatabase('carnet'); r.onsuccess = () => f(ok); r.onerror = r.onblocked = () => f(false); } catch { f(false); }
    });
    montrer(false);
    $('etat').textContent = ok ? L('Tes données sont effacées de cet appareil.', 'Your data has been erased from this device.') : L("Tout n'a pas pu être effacé. Ferme les autres onglets du site, puis réessaie.", 'Some data could not be erased. Close any other tabs of this site, then try again.');
  };
}
