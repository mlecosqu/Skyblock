// « Pourquoi ? » : raisons d'un choix, trouvées en le comparant aux autres pièces du même emplacement. Rien n'est écrit d'avance. comparer : pur, testé par tests/pourquoi.test.js.
const Pourquoi = (() => {
  // Un écart de note sous ce seuil (environ 0,5 %) ne mérite pas d'être cité.
  const SEUIL = .005;
  // choix : { emplacement: pièce { id, c } }. options : pièces permises et chiffrées ; ecartees : pièces écartées, avec pb = 'refus' ou 'prix'.
  // noter(choix) : note en logarithme (0,01 = environ 1 %). reste : coins encore disponibles, Infinity sans limite.
  function comparer({ place, choix, options, ecartees = [], noter, reste = Infinity, vide = null }) {
    const o = choix[place], pris = o?.id ? o : null, base = noter(choix), c0 = pris?.c || 0, vus = new Set(), avec = x => ({ ...choix, [place]: x });
    let moins = null, plus = null; const autres = {};
    for (const x of options) {
      if (!x.id || x.id === pris?.id) continue; vus.add(x.id); const n = noter(avec(x)), d = x.c - c0, g = n - base;
      if (pris && d < 0 && g <= 1e-9 && (!moins || g > moins.g + 1e-9 || (Math.abs(g - moins.g) <= 1e-9 && d < moins.d))) moins = { o: x, g, d };
      if (g > SEUIL && d > reste && (!plus || g / d > plus.g / plus.d)) plus = { o: x, g, d };
    }
    for (const x of ecartees) { if (x.id === pris?.id) continue; const g = noter(avec(x)) - base; if (g > SEUIL && !(autres[x.pb]?.g >= g)) autres[x.pb] = { o: x, g }; }
    return { pris, sans: pris ? avec(vide) : null, gain: pris ? base - noter(avec(vide)) : 0, moins, plus, refus: autres.refus || null, prix: autres.prix || null, vus: vus.size };
  }
  // Bloc dépliable : la raison principale reste visible.
  const html = (cle, titre, lignes) => `<details class="pq" data-pq="${esc(cle)}"><summary><b>${L('Pourquoi ?', 'Why?')}</b> ${titre}</summary>${lignes.length ? `<ul>${lignes.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}</details>`;
  // Phrases d'une comparaison. nom(pièce), effet(choix de départ, choix d'arrivée) : texte de l'écart ; manque(pièce) : conditions non remplies.
  function raisons(cle, r, { choix, place, nom, effet, manque, reste, plus = [], arme }) {
    const avec = x => ({ ...choix, [place]: x }), vers = x => effet(choix, avec(x)), l = [...plus], b = x => `<b>${esc(nom(x))}</b>`;
    if (r.moins) l.push(L(`<b>Moins cher :</b> ${b(r.moins.o)} coûte ${coins(-r.moins.d)} de moins, mais ${r.moins.g < -1e-9 ? `le résultat change : ${vers(r.moins.o)}` : "n'a pas d'autre avantage"}.`, `<b>Cheaper:</b> ${b(r.moins.o)} costs ${coins(-r.moins.d)} less, but ${r.moins.g < -1e-9 ? `the result changes: ${vers(r.moins.o)}` : 'has no other advantage'}.`));
    if (r.plus) l.push(L(`<b>Mieux, mais trop cher :</b> ${b(r.plus.o)} (${vers(r.plus.o)}) demande ${coins(r.plus.d)} de plus, et il te reste ${coins(reste)}.`, `<b>Better, but too expensive:</b> ${b(r.plus.o)} (${vers(r.plus.o)}) needs ${coins(r.plus.d)} more, and you have ${coins(reste)} left.`));
    if (r.refus) l.push(L(`<b>Mieux, mais bloqué :</b> ${b(r.refus.o)} (${vers(r.refus.o)}). Il te manque : ${esc(manque(r.refus.o))}.`, `<b>Better, but locked:</b> ${b(r.refus.o)} (${vers(r.refus.o)}). You are missing: ${esc(manque(r.refus.o))}.`));
    if (r.prix) l.push(L(`<b>Mieux, mais sans prix connu :</b> ${b(r.prix.o)} (${vers(r.prix.o)}). Coche-le si tu l'as.`, `<b>Better, but with no known price:</b> ${b(r.prix.o)} (${vers(r.prix.o)}). Check it if you have it.`));
    if (r.pris && !r.plus && !r.refus && !r.prix) l.push(L('Rien de nettement mieux parmi les pièces que la page connaît.', 'Nothing clearly better among the pieces this page knows.'));
    if (r.vus) l.push(L(`Comparé à ${r.vus} autre${r.vus > 1 ? 's' : ''} choix possible${r.vus > 1 ? 's' : ''} pour cet emplacement.`, `Compared with ${r.vus} other possible choice${r.vus > 1 ? 's' : ''} for this slot.`));
    if (!r.pris) return l.length > (r.vus ? 1 : 0) ? html(cle, L("Rien n'améliore ton résultat ici sans dépasser une limite", 'Nothing improves your result here within your limits'), l) : '';
    const e = arme ? L('la meilleure pour ton but dans ce budget', 'the best for your goal within this budget') : effet(r.sans, choix);
    return html(cle, r.pris.x?.a || r.pris.a ? L(`Tu l'as déjà, et rien d'abordable ne fait nettement mieux`, 'You already have it, and nothing affordable is clearly better') : e, l);
  }
  // Redessine une zone en gardant ouverts les blocs que le joueur avait ouverts.
  function garder(zone, dessiner) {
    const vus = [...zone.querySelectorAll('details[data-pq][open]')].map(d => d.dataset.pq), ici = document.activeElement?.closest?.('details[data-pq]')?.dataset.pq; dessiner();
    for (const d of zone.querySelectorAll('details[data-pq]')) { if (vus.includes(d.dataset.pq)) d.open = true; if (ici === d.dataset.pq) d.firstElementChild.focus({ preventScroll: true }); }
  }
  return { SEUIL, comparer, html, raisons, garder };
})();
if (typeof module !== 'undefined') module.exports = Pourquoi;
