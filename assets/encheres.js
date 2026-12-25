// Outil « Hôtel des ventes » (flips.html#hdv) : lit les nouvelles annonces chaque minute et garde celles sous le prix du marché.
// Prix de référence : window.HDV (relevé complet, refait chaque heure en ligne) et window.VENTES (ventes conclues).
const Encheres = (() => {
  const MAX = 100, CATS = { weapon: 'Arme', armor: 'Armure', accessories: 'Accessoire', consumables: 'Consommable', misc: 'Divers', blocks: 'Bloc' };
  const COSMETIQUE = /skins$|^dyes$|^cosmetic$|^runes$/, IDS = ['gmin', 'mode', 'bin', 'avance', 'budget', 'marge', 'vol', 'cat', 'rang', 'oui', 'non', 'skins', 'sus', 'son', 'vendus', 'suivre'].map(i => 'a-' + i);
  const lignes = l => `<dl>${l.filter(Boolean).map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>`;
  let V = window.VENTES || { o: [], s: {} }, trouvees = new Map(), vues = new Set(), vendues = new Set(), copiees = new Set(), masquees = new Set();
  let minuteur = 0, actif = false, pause = navigator.connection?.type === 'cellular' || !!navigator.connection?.saveData, choisie = null, compare = false, lecture = 0, occupe = false, erreur = false, pret = false, reference = null, audio = null;
  const v = i => $('a-' + i).value.trim(), coche = i => $('a-' + i).checked, liste = i => v(i).toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const prix = x => plein(Math.round(x)), estPet = x => x.e.id === 'PET';

  function filtres() {
    const m = i => v(i) ? lireMontant(v(i)) : i === 'budget' ? Infinity : 0, gmin = m('gmin'), budget = m('budget');
    $('a-err').textContent = gmin === null || budget === null ? `${gmin === null ? 'Gain minimum' : 'Budget'} illisible. Exemples : 500k, 10M, 1,5M.` : '';
    if (gmin === null || budget === null) return null;
    const oui = liste('oui'), non = liste('non'), cat = v('cat'), rg = v('rang');
    return x => {
      const n = x.nom.toLowerCase(), titre = (x.titre + ' ' + n).toLowerCase();
      return !masquees.has(x.uuid) && x.gain >= gmin && x.cout <= budget && x.marge * 100 >= +v('marge') && (!+v('vol') || (x.parJour || 0) >= +v('vol')) && (!coche('bin') || x.bin) && (coche('sus') || x.marge <= 1)
        && (coche('skins') || !COSMETIQUE.test(x.cat)) && (!cat || (cat === 'pet' ? estPet(x) : x.cat === cat && !estPet(x))) && (!rg || x.tier === rg)
        && (!oui.length || oui.some(q => titre.includes(q))) && !non.some(q => titre.includes(q)) && (coche('vendus') || !vendues.has(x.uuid));
    };
  }
  // Recalculées à chaque affichage : un prix de référence plus récent peut changer ou retirer une trouvaille.
  const visibles = () => { const f = filtres(); return f ? [...trouvees.values()].filter(f).sort((a, b) => a.debut - b.debut).slice(-MAX) : null; };

  const volume = x => {
    const n = V.o.length;
    if (x.parJour === null) return 'inconnu';
    return n < 60 ? `${x.ventes.length} vendu${x.ventes.length > 1 ? 's' : ''} en ${n} min observée${n > 1 ? 's' : ''}` : x.ventes.length ? `environ ${x.parJour < 10 ? nf1.format(x.parJour) : nf.format(x.parJour)} par jour` : 'aucune vente vue';
  };
  const etiquettes = x => `<span class="badge${x.bin ? ' bin' : ''}">${x.bin ? 'BIN' : 'Enchère'}</span>${vendues.has(x.uuid) ? '<span class="badge vendu">Vendu</span>' : ''}`;
  const etoiles = x => { const n = x.e.upgrade_level || x.e.dungeon_item_level || 0; return n ? ` <span class="etoiles" aria-label="${n} étoile${n > 1 ? 's' : ''}">${'★'.repeat(Math.min(n, 10))}</span>` : ''; };
  const nomDe = x => esc((estPet(x) ? x.titre : x.titre || x.nom).replace(/[^\p{L}\p{N}\p{P}\p{Zs}]/gu, '').trim()) + (x.n > 1 ? ` x${x.n}` : '');
  const couleur = x => 'r-' + (NOMS_RANGS[x.tier] || /SPECIAL|SUPREME/.test(x.tier) ? x.tier : rang(x.cle));
  function carte(x) {
    return `<li class="objet${x.uuid === choisie ? ' choisie' : ''}"><h3><button type="button" data-a="${x.uuid}" aria-pressed="${x.uuid === choisie}">${dessin(x.cle)}<span class="${couleur(x)}">${nomDe(x)}</span></button></h3><p>${etiquettes(x)}${etoiles(x)}</p>
      <dl class="haut"><dt>${x.bin ? 'Coût' : 'Prix de départ'}</dt><dd class="baisse">${prix(x.cout)}</dd><dt>Revente visée</dt><dd>${prix(x.vente)}</dd><dt>Gain estimé</dt><dd class="gain">+${prix(x.gain)} (${pct(x.marge)})</dd></dl>
      ${x.d.length ? `<ul>${x.d.slice(0, 4).map(d => `<li>${esc(d)}</li>`).join('')}${x.d.length > 4 ? `<li>et ${x.d.length - 4} de plus</li>` : ''}</ul>` : ''}
      <p class="bas"><span>Volume : ${volume(x)}</span><b>${x.par === 'ventes' ? 'Médiane' : 'Annonce'}</b></p>${coche('avance') ? lignes([['Annonce la moins chère', x.bas ? prix(x.bas) : 'inconnue'], ['Médiane des ventes', x.med ? prix(x.med) : 'trop peu de ventes'], ['En vente', x.stock === null ? 'inconnu' : nf.format(x.stock)], ['Annoncée', quand(x.debut)]]) : ''}
      <button type="button" class="petit" data-cmd="${x.uuid}">Copier la commande</button></li>`;
  }
  function afficher(nouveau) {
    if (!actif) return;
    const l = visibles(), r = $('a-cartes');
    if (l) {
      const x = r.scrollLeft, foyer = r.contains(document.activeElement) && document.activeElement.dataset;
      r.innerHTML = l.length ? l.map(carte).join('') : `<li class="vide">${erreur ? '' : lecture ? "Aucune annonce sous le marché avec ces réglages pour l'instant. Laisse la page ouverte, ou baisse le gain minimum." : pause ? 'La recherche est en pause.' : 'Lecture des nouvelles annonces…'}</li>`;
      r.scrollLeft = coche('suivre') && nouveau ? r.scrollWidth : x;
      if (foyer?.a) r.querySelector(`[data-a="${foyer.a}"]`)?.focus({ preventScroll: true }); else if (foyer?.cmd) r.querySelector(`[data-cmd="${foyer.cmd}"]`)?.focus({ preventScroll: true });
      const c = [...copiees].map(u => trouvees.get(u)).filter(Boolean);
      $('a-resume').innerHTML = [['Annonces trouvées', nf.format(l.length)], ['Gain total estimé', prix(l.reduce((a, y) => a + y.gain, 0))], ['Gain des annonces copiées', prix(c.reduce((a, y) => a + y.gain, 0))], ['Annonces déjà vendues', nf.format(l.filter(y => vendues.has(y.uuid)).length)]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    }
    etat(); detail();
  }
  function etat() {
    const age = (Date.now() - window.HDV.t) / 1000;
    $('a-etat').textContent = erreur ? `La recherche en direct ne marche pas ici : cette page n'arrive pas à contacter Hypixel. Les annonces ci-dessous datent du ${quand(window.HDV.t)} et sont sans doute déjà vendues. Elles servent seulement d'exemple.`
      : `${pause ? 'En pause.' : lecture ? `Dernière lecture à ${new Date(lecture).toLocaleTimeString('fr-FR')}.` : 'Première lecture en cours.'} Annonces de comparaison relevées il y a ${duree(age)}, ventes observées pendant ${nf.format(V.o.length)} min.`;
    $('a-etat').className = erreur ? 'alerte' : '';
    $('a-marche').textContent = pause ? 'Reprendre la recherche' : 'Mettre en pause';
  }

  function detail() {
    const x = trouvees.get(choisie), d = $('a-detail');
    if (!x) { d.innerHTML = "<div class=\"p-tete\"><h2>Détail de l'annonce</h2></div><p>Clique sur une annonce pour voir ses améliorations et les ventes qui ont servi au calcul.</p>"; return; }
    const e = x.e, ench = Object.entries(e.enchantments || {}).sort((a, b) => b[0].startsWith('ultimate_') - a[0].startsWith('ultimate_') || b[1] - a[1]), mots = s => s.replace('ultimate_', '').split('_').map(m => m[0]?.toUpperCase() + m.slice(1)).join(' ');
    const autres = x.d.filter(t => !ench.some(([k, n]) => t === `${mots(k)} ${n}`)), sale = vendues.has(x.uuid);
    d.innerHTML = `<div class="p-tete"><h2>Détail de l'annonce</h2></div>
      <h3 class="d-nom">${dessin(x.cle)}<a class="${couleur(x)}" href="${lieu(x.cle)}">${nomDe(x)}</a>${etoiles(x)} <span class="badge">x${x.n}</span> ${etiquettes(x)}</h3>
      <div class="actions"><button type="button" data-cmd="${x.uuid}">Copier la commande</button><button type="button" id="a-comparer" aria-expanded="${compare}">Comparer aux ventes conclues</button><a class="bouton" href="${lieu(x.cle)}">Voir l'évolution du prix</a></div>
      ${compare ? `<div class="compare">${x.ventes.length ? `<p>${x.ventes.length} dernière${x.ventes.length > 1 ? 's' : ''} vente${x.ventes.length > 1 ? 's' : ''} d'exemplaires semblables${x.n > 1 ? ', prix à l\'unité' : ''}${x.med ? `, médiane ${prix(x.med)}` : '. Il en faut 4 pour calculer une médiane'}.</p>${lignes([...x.ventes].reverse().map(([m, p]) => [quand(m * 6e4), prix(p)]))}` : '<p>Aucune vente semblable observée pour le moment. La revente visée vient de l\'annonce la moins chère.</p>'}</div>` : ''}
      ${lignes([['Rareté', `<span class="${couleur(x)}">${esc(NOMS_RANGS[x.tier] || x.tier)}</span>`], ['Catégorie', estPet(x) ? 'Familier' : CATS[x.cat] || 'Cosmétique'], e.modifier && e.modifier !== 'none' && ['Reforge', esc(mots(e.modifier))], ['Mise en vente', quand(x.debut)], ['Fin', sale ? 'vendue' : quand(x.fin)], +e.timestamp > 1e12 && ['Objet créé', new Date(+e.timestamp).toLocaleDateString('fr-FR')],
        autres.length && ['Améliorations', `<ul>${autres.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`], ench.length && ['Enchantements', `<ul>${ench.map(([k, n]) => `<li${k.startsWith('ultimate_') ? ' class="ultime"' : ''}>${esc(mots(k))} ${n}</li>`).join('')}</ul>`],
        e.uuid && ["Identifiant de l'objet", esc(e.uuid)]])}
      <h3>Calcul</h3>${lignes([[x.bin ? 'Prix à payer' : 'Prix de départ', prix(x.cout)], ['Annonce la moins chère', x.bas ? prix(x.bas * x.n) : 'inconnue'], ['Médiane des ventes', x.med ? prix(x.med * x.n) : 'moins de 4 ventes connues'], ['Revente visée', prix(x.vente)], ['Frais de vente', '−' + prix(x.vente - x.gain - x.cout)], ['Gain estimé', `+${prix(x.gain)} (${pct(x.marge)})`, 'gain'], ['Volume', volume(x)]])}
      ${x.bin ? '' : '<p class="alerte">Ceci est une enchère : le prix final peut monter bien au-dessus du prix de départ.</p>'}`;
  }

  function bip() {
    try { audio ||= new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.08, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.25); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.25); } catch { /* son refusé */ }
  }
  let annonces = new Map();
  function calculer() {
    trouvees = new Map(Calc.encheres([...annonces.values()], window.HDV.p, V, v('mode')).map(x => [x.uuid, x]));
  }
  async function lire() {
    if (occupe || pause || !actif || document.hidden) return;
    occupe = true;
    try {
      await reference;
      const [n, f] = await Promise.all([HDVLecture.nouvelles(), HDVLecture.finies().catch(() => null)]), avant = new Set(trouvees.keys());
      if (f) { f.tout.forEach(u => vendues.add(u)); Calc.noterVentes(V, f.t, f.l); }
      if (erreur) annonces = new Map();
      for (const x of n.l) annonces.set(x.uuid, x);
      // Deux heures d'annonces suffisent, et la mémoire du téléphone est comptée.
      for (const [u, x] of annonces) if (n.t - x.debut > 72e5 || annonces.size > 20000) annonces.delete(u);
      erreur = false; lecture = Date.now(); calculer();
      const neuf = (visibles() || []).some(x => !avant.has(x.uuid));
      if (neuf && avant.size && coche('son')) bip();
      afficher(neuf);
    } catch {
      if (!lecture) secours();
      afficher();
    }
    occupe = false;
  }
  // API injoignable : annonces basses du relevé enregistré, sans leurs améliorations détaillées.
  function secours() {
    erreur = true;
    trouvees = new Map(Calc.flipsHdv(window.HDV.f, { budget: Infinity }).map(f => [f.uuid, { cle: f.id, uuid: f.uuid, nom: joli(f.id), titre: joli(f.id), tier: rang(f.id), cat: /SKIN/.test(f.id) ? 'other_skins' : /^DYE_/.test(f.id) ? 'dyes' : /_RUNE;/.test(f.id) ? 'runes' : 'misc', n: 1, bin: true, d: f.plus ? f.plus.split(', ').map(s => s[0].toUpperCase() + s.slice(1)) : [], e: /;\d$/.test(f.id) && !/_RUNE;/.test(f.id) ? { id: 'PET' } : {},
      cout: f.cout, vente: f.vente, gain: f.gain, marge: f.marge, par: 'annonces', bas: f.vente + 1, med: null, ventes: [], parJour: null, stock: f.stock, debut: window.HDV.t, fin: window.HDV.t }]));
  }

  function preparer() {
    pret = true;
    const defauts = Object.fromEntries(IDS.map(i => [i, $(i).type === 'checkbox' ? $(i).checked : $(i).value]));
    const change = i => { if (i === 'a-mode' && !erreur) calculer(); afficher(); };
    souvenir('encheres', IDS, change);
    $('a-form').addEventListener('submit', e => e.preventDefault());
    $('a-questions').innerHTML = HDV_QUESTIONS.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('');
    $('a-conseils').innerHTML = HDV_CONSEILS;
    $('a-marche').onclick = () => { pause = !pause; if (pause) etat(); else { etat(); lire(); } };
    $('a-vider').onclick = () => { for (const u of trouvees.keys()) masquees.add(u); copiees.clear(); choisie = null; afficher(); };
    $('a-defaut').onclick = () => { for (const i of IDS) { const e = $(i); if (e.type === 'checkbox') e.checked = defauts[i]; else e.value = defauts[i]; e.dispatchEvent(new Event('input')); } };
    $('ah').addEventListener('click', e => {
      const a = e.target.closest('[data-a]'), c = e.target.closest('[data-cmd]'), o = e.target.closest('[data-volet]');
      if (c) { copiees.add(c.dataset.cmd); copier(c, '/viewauction ' + c.dataset.cmd); }
      else if (a) { choisie = a.dataset.a; compare = false; afficher(); $('a-detail').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      else if (o) { const z = $(o.dataset.volet); z.hidden = !z.hidden; o.setAttribute('aria-expanded', !z.hidden); }
      else if (e.target.id === 'a-comparer') { compare = !compare; detail(); $('a-comparer').focus(); }
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) lire(); });
    // Ventes conclues relevées par GitHub, plus complètes que celles du site.
    reference = enLigne('ventes.js').then(x => { if (x?.o && x.s && (x.o.at(-1) || 0) > (V.o.at(-1) || 0)) V = x; });
  }
  return {
    ouvrir() { if (!pret) preparer(); if (actif) return; actif = true; afficher(); lire(); minuteur = setInterval(lire, 60e3); },
    fermer() { actif = false; clearInterval(minuteur); },
  };
})();
