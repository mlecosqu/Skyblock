// Sauvegarde de la progression : un fichier (ou un texte) à reprendre sur un autre appareil. Partie pure testée par tests/sauvegarde.test.js.
if (typeof L === 'undefined') require('./langue.js');
const Sauvegarde = (() => {
  // Les prix relevés sont exclus : ils se refont tout seuls et pèsent lourd.
  const EXCLUS = ['histo', 'flips.releves', 'chrono', 'compte', 'profil'], MAXIMUM = ['minions-faits', 'metiers-maxer', 'collections-objets', 'resume'], CLE = /^[a-z][a-z.-]{0,40}$/;
  const objet = x => x && typeof x === 'object' && !Array.isArray(x), simple = l => Array.isArray(l) && l.every(x => typeof x !== 'object');
  function creer(stock, date) {
    const donnees = {};
    for (const [k, v] of Object.entries(stock)) if (k.startsWith('carnet.') && !EXCLUS.includes(k.slice(7))) try { donnees[k.slice(7)] = JSON.parse(v); } catch { /* valeur abîmée : ignorée */ }
    return JSON.stringify({ carnet: 1, date, donnees });
  }
  // Rend { donnees, date } ou { erreur }. Un fichier peut venir de n'importe où : seuls des noms de clés et des valeurs sans balise sont acceptés.
  function lire(texte) {
    let j;
    if (texte.length > 5e6) return { erreur: L('Ce fichier est trop gros pour être une sauvegarde du site.', 'This file is too big to be a backup from this site.') };
    try { j = JSON.parse(texte); } catch { return { erreur: L("Ce n'est pas une sauvegarde lisible. Prends le fichier entier, sans le modifier.", 'This backup cannot be read. Use the whole file, unedited.') }; }
    if (!objet(j) || j.carnet !== 1 || !objet(j.donnees)) return { erreur: L('Ce fichier ne vient pas de ce site.', 'This file does not come from this site.') };
    const donnees = Object.fromEntries(Object.entries(j.donnees).filter(([k, v]) => CLE.test(k) && !EXCLUS.includes(k) && !/[<>]|__proto__/.test(JSON.stringify(v))));
    return Object.keys(donnees).length ? { donnees, date: typeof j.date === 'string' ? j.date : '' } : { erreur: L('Cette sauvegarde est vide.', 'This backup is empty.') };
  }
  function fusionner(k, ici, venu) {
    if (ici === undefined || ici === null) return venu;
    if (simple(ici) && simple(venu)) return [...new Set([...ici, ...venu])];
    if (!objet(ici) || !objet(venu)) return ici;
    const r = { ...venu, ...ici };
    if (MAXIMUM.includes(k)) for (const i of Object.keys(venu)) if (typeof venu[i] === 'number' && typeof ici[i] === 'number') r[i] = Math.max(venu[i], ici[i]);
    return r;
  }
  // stock : localStorage. remplacer : efface d'abord ce qui est sauvegardable. Sinon, la progression s'ajoute et les réglages d'ici restent.
  function appliquer(stock, donnees, remplacer) {
    if (remplacer) for (const k of Object.keys(stock)) if (k.startsWith('carnet.') && !EXCLUS.includes(k.slice(7))) stock.removeItem(k);
    for (const [k, v] of Object.entries(donnees)) {
      let ici; try { ici = JSON.parse(stock.getItem('carnet.' + k)); } catch { ici = null; }
      stock.setItem('carnet.' + k, JSON.stringify(fusionner(k, ici, v)));
    }
  }
  const empreinte = v => { const s = JSON.stringify(v); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const empreintes = d => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, empreinte(v)]));
  // Deux appareils, clé par clé. base : empreintes au dernier échange. Un seul côté a changé : il gagne, cases décochées comprises. Les deux : on réunit.
  function reunir(stock, venu, base) {
    const ici = JSON.parse(creer(stock, '')).donnees;
    let change = false;
    for (const k of new Set([...Object.keys(ici), ...Object.keys(venu)])) {
      const a = k in ici ? empreinte(ici[k]) : undefined, b = k in venu ? empreinte(venu[k]) : undefined;
      if (a === b || b === base[k]) continue;
      if (a !== base[k] && b === undefined) continue;
      if (b === undefined) stock.removeItem('carnet.' + k); else stock.setItem('carnet.' + k, JSON.stringify(a === base[k] ? venu[k] : fusionner(k, ici[k], venu[k])));
      change = true;
    }
    return change;
  }
  return { creer, lire, appliquer, empreintes, reunir };
})();
if (typeof module === 'object') module.exports = Sauvegarde;
else if (document.getElementById('sauver')) {
  const dire = (t, mal) => { $('s-etat').textContent = t; $('s-etat').className = mal ? 'alerte' : ''; };
  let recu = null;
  const texte = () => Sauvegarde.creer(localStorage, new Date().toISOString());
  $('sauver').onclick = () => {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([texte()], { type: 'application/json' }));
    a.href = u; a.download = `carnet-skyblock-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4);
    dire(L('Fichier prêt : regarde dans tes téléchargements.', 'Your file is ready. Look in your downloads.'));
  };
  $('s-copier').onclick = () => copier($('s-copier'), texte());
  const recevoir = t => {
    recu = Sauvegarde.lire(t); $('s-choix').hidden = !!recu.erreur;
    if (recu.erreur) return dire(recu.erreur, true);
    const d = new Date(recu.date), n = recu.donnees, l = [[n.quetes, L('tâche de quête', 'quest task'), L('tâches de quête', 'quest tasks')], [n.fairy, 'fairy soul', 'fairy souls'], [n.collections, L('objet de collection', 'collected item'), L('objets de collection', 'collected items')], [n.favoris, L('favori', 'favorite'), L('favoris', 'favorites')]].filter(x => x[0]?.length).map(x => `${nf.format(x[0].length)} ${x[0].length > 1 ? x[2] : x[1]}`);
    const le = isNaN(d) ? '' : L(' du ', ' from ') + d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
    dire(L(`Sauvegarde${le} : ${l.join(', ') || 'réglages seulement'}. Que veux-tu en faire ?`, `Backup${le}: ${l.join(', ') || 'settings only'}. What do you want to do with it?`)); $('s-ajouter').focus();
  };
  $('s-fichier').onchange = async e => { const f = e.target.files[0]; if (f) recevoir(f.size > 5e6 ? ' '.repeat(5e6 + 1) : await f.text()); e.target.value = ''; };
  $('s-lire').onclick = () => recevoir($('s-texte').value.trim());
  const appliquer = remplacer => { try { Sauvegarde.appliquer(localStorage, recu.donnees, remplacer); $('s-choix').hidden = true; $('s-texte').value = ''; dire(L('Ta progression est reprise sur cet appareil.', 'Your progress has been restored on this device.')); } catch { dire(L("L'enregistrement a échoué : la mémoire du navigateur est pleine ou bloquée.", 'Saving failed: your browser storage is full or blocked.'), true); } };
  $('s-ajouter').onclick = () => appliquer(false);
  $('s-remplacer').onclick = () => appliquer(true);
}
