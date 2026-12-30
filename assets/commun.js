// En-tête, pied de page, formats, mémoire locale et prix partagés par toutes les pages.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const $ = id => document.getElementById(id);
const nf = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }), nf1 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }), nf2 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
function coins(x) {
  if (typeof x !== 'number' || !isFinite(x)) return L('prix inconnu', 'unknown price');
  const a = Math.abs(x);
  return a >= 1e9 ? nf2.format(x / 1e9) + L(' Md', 'B') : a >= 999500 ? nf2.format(x / 1e6) + L(' M', 'M') : a >= 1e5 ? nf.format(x / 1e3) + L(' k', 'k') : a >= 100 ? nf.format(x) : nf1.format(x);
}
// Accepte « 1,5M », « 200k », « 1 000 000 », et « 1,000,000 » en anglais.
function lireMontant(s) {
  const m = String(s).replace(/\s/g, '').replace(EN ? /,(?=\d{3}(\D|$))/g : /(?!)/, '').replace(',', '.').toLowerCase().match(/^(\d+(?:\.\d+)?)(k|m|md|b)?$/);
  return m ? m[1] * ({ k: 1e3, m: 1e6, md: 1e9, b: 1e9 }[m[2]] || 1) : null;
}
// Adresse du serveur des comptes (dossier serveur/), sans barre à la fin. Vide hors de skymentor.app : pas de comptes, et la page « Mon parcours » n'est pas dans le menu.
const SERVEUR = window.SERVEUR_ESSAI ?? (location.hostname === 'skymentor.app' ? 'https://api.skymentor.app' : '');
// À garder d'accord avec la variable OUVERT du serveur (serveur/wrangler.toml, testé) : true = les textes proposent de créer un compte.
const INSCRIPTIONS = window.INSCRIPTIONS_ESSAI ?? true;
const memoire = {
  lire(k, d) { try { return JSON.parse(localStorage.getItem('carnet.' + k)) ?? d; } catch { return d; } },
  // Avancement affiché par l'accueil : { page: [fait, total] }, écrit par chaque page.
  resumer(l) { const r = this.lire('resume', {}), n = JSON.stringify(r); Object.assign(r, l); if (JSON.stringify(r) !== n) this.ecrire('resume', r); },
  ecrire(k, v) { try { localStorage.setItem('carnet.' + k, JSON.stringify(v)); } catch { /* navigation privée */ } },
};
// Bouton du compte dans l'en-tête, refait aussi à la connexion et à la sortie (synchro.js), sans recharger la page.
function boutonCompte() {
  const b = document.getElementById('b-compte'), ici = !!memoire.lire('compte', null); if (!b) return;
  b.lastElementChild.textContent = ici ? L('Mon compte', 'My account') : INSCRIPTIONS ? L("S'inscrire", 'Sign up') : L('Connexion', 'Log in');
  b.href = b.href.split('#')[0] + (INSCRIPTIONS && !ici ? '#creer' : '');
}
// Garde les réglages d'un formulaire d'une visite à l'autre.
function souvenir(cle, ids, change) {
  const v = memoire.lire(cle, {});
  for (const i of ids) {
    const e = $(i), c = e.type === 'checkbox';
    if (i in v) { const avant = e.value; if (c) e.checked = v[i]; else { e.value = v[i]; if (e.tagName === 'SELECT' && !e.value) e.value = avant; } }
    e.addEventListener('input', () => { v[i] = c ? e.checked : e.value; memoire.ecrire(cle, v); change(i); });
  }
}
// Charge à la demande un script du site.
// Une fois par fichier, même demandé deux fois ou déjà dans la page. async = false : les fichiers demandés ensemble s'exécutent dans l'ordre.
// Tout ce qu'il faut pour les fiches de assets/questions.js (réponses de l'accueil et wiki).
const FICHES = [...'jeu prix flips hdv collections accessoires provenances obtentions descriptions paliers voyages pnj quetes chapitres rift reperes repetables slayers etages metiers fairy fairy-notes marches zones iles reperes creatures monstres lexique attributs regles icones sources patchs recoltes ressources spots'.split(' ').map(x => `data/${x}.js`), ...'calc icones objets moyens stat-calc lieux-calc minions-calc ressources-calc ressources-dit spots-calc spots-dit questions-calc patchs questions'.split(' ').map(x => `assets/${x}.js`)];
const injectes = {}, injecter = u => injectes[u] ||= [...document.scripts].some(s => s.getAttribute('src') === RACINE + u) ? Promise.resolve() : new Promise((ok, non) => { const s = document.createElement('script'); s.src = RACINE + u; s.async = false; s.onload = ok; s.onerror = e => { delete injectes[u]; s.remove(); non(e); }; document.head.append(s); });
// Fichier tenu à jour par GitHub (branche « historique » du dépôt public). Lu comme des données, jamais exécuté ; null s'il est injoignable ou illisible.
async function enLigne(fichier) {
  try {
    const r = await fetch('https://raw.githubusercontent.com/mlecosqu/Skyblock/historique/' + fichier, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return null;
    const s = await r.text();
    return JSON.parse(s.slice(s.search(/=\{"/) + 1, s.lastIndexOf('}') + 1));
  } catch { return null; }
}
// Historique des prix : la copie du site (data/historique), puis la version en ligne si elle est plus récente.
const Histo = {
  vus: {},
  charger: k => window.HISTO?.[k] ? Promise.resolve() : new Promise(ok => { const s = document.createElement('script'); s.src = `${RACINE}data/historique/${k}.js`; s.onload = s.onerror = ok; document.head.append(s); }),
  // Rend vrai si quelque chose a changé.
  async actualiser(k) {
    if (Date.now() - (this.vus[k] || 0) < 5 * 60e3) return false;
    this.vus[k] = Date.now();
    const x = await enLigne(k + '.js');
    if (!Array.isArray(x?.t) || !x.b || (x.t.at(-1) || 0) <= (window.HISTO?.[k]?.t.at(-1) || 0)) return false;
    (window.HISTO ||= {})[k] = x;
    return true;
  },
  // Points [date, prix à mi-chemin entre achat et vente immédiats] d'un objet du bazar, ou [date, annonce] à l'hôtel des ventes.
  milieux(id) {
    const x = window.HISTO?.[Calc.tranche(id)], b = x?.b[id], h = x?.h[id];
    return (b ? x.t.map((t, i) => [t, b[0][i] !== null && b[1][i] !== null ? (b[0][i] + b[1][i]) / 2 : null]) : h ? x.th.map((t, i) => [t, h[i]]) : []).filter(p => p[1] !== null);
  },
};
// Favoris gardés sur l'appareil : 'craft/HYPERION' pour un flip, 'objet/EMERALD' pour un objet. Même adresse partout, 60 au plus.
const Favoris = {
  liste: () => memoire.lire('favoris', []).filter(x => typeof x === 'string' && x.includes('/')),
  bouton(cle, quoi) {
    const oui = this.liste().includes(cle);
    return `<button type="button" class="etoile" data-fav="${esc(cle)}" aria-pressed="${oui}" aria-label="${esc(quoi)}${L(' dans mes favoris', ' in my favorites')}" title="${oui ? L('Retirer des favoris', 'Remove from favorites') : L('Ajouter aux favoris', 'Add to favorites')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.5l-3.9 2.1.9-4.3-3.2-3 4.3-.5z"/></svg></button>`;
  },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  const cle = b.dataset.fav, l = Favoris.liste(), oui = !l.includes(cle);
  memoire.ecrire('favoris', oui ? [...l, cle].slice(-60) : l.filter(x => x !== cle));
  for (const x of document.querySelectorAll('[data-fav]')) if (x.dataset.fav === cle) { x.setAttribute('aria-pressed', oui); x.title = oui ? L('Retirer des favoris', 'Remove from favorites') : L('Ajouter aux favoris', 'Add to favorites'); }
  document.dispatchEvent(new CustomEvent('favoris'));
});
async function copier(bouton, texte) {
  const t = bouton.textContent;
  try { await navigator.clipboard.writeText(texte); bouton.textContent = L('Copié', 'Copied'); } catch { bouton.textContent = L('Copie refusée', 'Copy blocked'); }
  setTimeout(() => { bouton.textContent = t; }, 1500);
}
// Historique gardé sur l'appareil : tout le bazar, un relevé par quart d'heure tant qu'une page de prix est ouverte.
const Releves = {
  base: null,
  ouvrir() {
    return this.base ||= new Promise((ok, non) => { const r = indexedDB.open('carnet', 1); r.onupgradeneeded = () => r.result.createObjectStore('bazar'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
  },
  async faire(mode, f) {
    const b = await this.ouvrir();
    return new Promise((ok, non) => { const t = b.transaction('bazar', mode), r = f(t.objectStore('bazar')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => non(t.error); });
  },
  async noter(t, p) {
    try {
      const dates = await this.faire('readonly', s => s.getAllKeys());
      if (t - (dates.at(-1) || 0) < 14.5 * 60e3) return;
      const c = x => Number.isFinite(x) ? +x.toPrecision(4) : null, garde = new Set(Calc.eclaircir([...dates, t], t).slice(-500).map(i => [...dates, t][i]));
      await this.faire('readwrite', s => { for (const d of dates) if (!garde.has(d)) s.delete(d); s.put(Object.fromEntries(Object.entries(p).map(([i, x]) => [i, [c(x[0]), c(x[1])]])), t); });
    } catch { /* stockage refusé ou plein : le site marche sans */ }
  },
  // Points [date, achat, vente] d'un objet.
  async lire(id) {
    const l = [];
    try { await this.faire('readonly', s => { s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { if (c.value[id]) l.push([c.key, ...c.value[id]]); c.continue(); } }; }); } catch { /* rien de gardé */ }
    return l;
  },
};
const Prix = {
  p: window.PRIX?.p, t: window.PRIX?.t, direct: false, etat: 'charge',
  async charger() {
    try {
      const r = await fetch('https://api.hypixel.net/v2/skyblock/bazaar');
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (!j.success) throw new Error('API');
      Object.assign(this, Calc.lirePrix(j), { direct: true, etat: 'ok' });
      Releves.noter(this.t, this.p);
    } catch { this.etat = 'echec'; }
  },
  // Charge les prix, puis les relit toutes les 2 minutes tant que l'onglet est visible.
  suivre(rendu, repeter = true) {
    const dire = () => {
      const d = new Date(this.t), q = d.toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
      $('releve').textContent = this.direct ? L(`Prix du bazar en direct, relevés le ${q}.`, `Live Bazaar prices, read on ${q}.`) + (this.etat === 'echec' ? L(' La dernière mise à jour a échoué.', ' The last update failed.') : '')
        : this.etat === 'charge' ? L('Chargement des prix en direct…', 'Loading live prices…') : L(`Prix en direct indisponibles : calcul fait avec le relevé enregistré le ${q}.`, `Live prices are unavailable. These numbers use the prices saved on ${q}.`);
    };
    const maj = async () => { await this.charger(); dire(); rendu(); };
    dire(); rendu(); maj();
    if (repeter) setInterval(() => { if (!document.hidden) maj(); }, 120000);
  },
};
{
  // Menu : à gauche sur grand écran, derrière le bouton « Menu » sur téléphone. [adresse, nom, icône dessinée dans un carré de 16].
  // Rangé par but : une ligne d'un seul texte ouvre un groupe.
  const menu = [
    ['index.html', L('Accueil', 'Home'), 'M2 8l6-5.5L14 8M4 7v6.5h8V7M6.7 13.5V10h2.6v3.5'],
    ['Coins'],
    ['argent.html', L('Gagner des coins', 'Make coins'), 'M8 2.5c3 0 5 1.2 5 2.7S11 8 8 8 3 6.7 3 5.2 5 2.5 8 2.5zM3 5.2v5.6c0 1.5 2 2.7 5 2.7s5-1.2 5-2.7V5.2M3 8c0 1.5 2 2.7 5 2.7S13 9.5 13 8'],
    ['flips.html', 'Flips', 'M1.5 12l4-4.5 3 2.5 6-6.5M10.5 3.5h4v4'],
    ['flips.html#hdv', L('Hôtel des ventes', 'Auction House'), 'M2 6.5L3 2.5h10l1 4zM3 6.5v7h10v-7M6.5 13.5V9.5h3v4'],
    ['objet.html', L("Prix d'un objet", 'Item prices'), 'M2 2v12h12M5 11V8M8.5 11V5M12 11V7'],
    ['minions.html', 'Minions', 'M5 2h6v5H5zM3.5 7h9v5h-9zM6 12v2.5M10 12v2.5'],
    [L('Progresser', 'Progress')],
    ['stats.html', L('Mes stats', 'My stats'), 'M2 14h12M3.5 14V9M8 14V3M12.5 14V6'],
    ['niveau.html', 'SkyBlock Level', 'M8 2v12M3.5 6.5L8 2l4.5 4.5M3 14h10'],
    ['quetes.html', L('Quêtes', 'Quests'), 'M3 2h10v12H3zM5.5 5.5h5M5.5 8h5M5.5 10.5h3'],
    ['donjons.html', L('Donjons', 'Dungeons'), 'M2.5 14V7a5.5 5.5 0 0 1 11 0v7M5.5 14V8M8 14V6.5M10.5 14V8M1.5 14h13'],
    ['metiers.html', L('Métiers', 'Skills'), 'M3 13L10 6M8 3.5c2.5-.5 4.5 1.5 4.5 4.5M2.5 11l2.5 2.5M9 4l3 3'],
    ['reforges.html', L('Reforges, gemmes', 'Reforges and gems'), 'M2 5h12v3h-3l-1 2v2h2v2H4v-2h2v-2L5 8C3 8 2 7 2 5z'],
    ['bestiaire.html', 'Bestiary', 'M3 3h10v7l-2 2v2H5v-2l-2-2zM5.5 6h1.5v2H5.5zM9 6h1.5v2H9zM7 14v-2M9 14v-2'],
    ['ressources.html', L('Ressources', 'Resources'), 'M8 2l5.5 3v6L8 14l-5.5-3V5zM2.5 5L8 8l5.5-3M8 8v6'],
    ['arbres.html', L('HotM et HotF', 'HotM and HotF'), 'M8 14V9M8 9L4 6.5M8 9l4-2.5M2.5 3h3v3h-3zM10.5 3h3v3h-3zM6.5 1.5h3v3h-3zM8 4.5V9'],
    ['collections.html', 'Collections', 'M2 5.5L8 2l6 3.5zM3.5 5.5v6M6.5 5.5v6M9.5 5.5v6M12.5 5.5v6M2 11.5h12v2H2z'],
    ['fairy-souls.html', 'Fairy souls', 'M8 14s-4.5-4.3-4.5-7.6a4.5 4.5 0 019 0C12.5 9.7 8 14 8 14zM8 5v3M6.5 6.5h3'],
    [L("S'informer", 'Learn')],
    ['wiki.html', 'Wiki', 'M2 3h12v10H2zM4.5 5.5h3M4.5 8h3M4.5 10.5h3M9.5 5.5h2M9.5 8h2M9.5 10.5h2'],
    ['evenements.html', L('Évènements', 'Events'), 'M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3M8 8.5v2l1.5 1'],
    ['patchs.html', L('Mises à jour', 'Game updates'), 'M3 2h7l3 3v9H3zM10 2v3h3M5.5 8h5M5.5 10.5h5'],
    ['guides/index.html', 'Guides', 'M8 4c-2-1.5-4-1.5-6-1v10c2-.5 4-.5 6 1 2-1.5 4-1.5 6-1V3c-2-.5-4-.5-6 1zM8 4v10'],
    ['joueur.html', L('Joueurs', 'Players'), 'M5 2h6v5H5zM3 14V9h10v5'],
  ], pages = menu.filter(x => x[1]);
  // Les pages de guides/ sont un dossier plus bas que les outils.
  const page = document.body.dataset.page, guide = page.startsWith('guides/'), haut = guide ? '../' : '';
  if (SERVEUR) for (const l of [menu, pages]) l.splice(1, 0, ['parcours.html', L('Mon parcours', 'My path'), 'M8 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 14c0-3 2-4.5 5-4.5s5 1.5 5 4.5']);
  // Autre langue : la même page, au même endroit (#…).
  const autre = L('en', 'fr'), ailleurs = RACINE + DOSSIERS[autre] + page;
  document.body.insertAdjacentHTML('afterbegin', `<header class="tete"><a class="marque" href="${haut}index.html">SkyMentor</a><a id="langue" lang="${autre}" hreflang="${autre}" href="${ailleurs}"><span class="long">${L('English', 'Français')}</span><span class="court" aria-hidden="true">${L('EN', 'FR')}</span></a>${SERVEUR ? `<a id="b-compte" href="${haut}parcours.html"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.5 14c0-3 2-4.5 5.5-4.5s5.5 1.5 5.5 4.5z"/></svg><span></span></a>` : ''}<button type="button" id="b-cherche" aria-label="${L('Chercher sur le site', 'Search the site')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zM10.5 10.5l3.7 3.7"/></svg><span>${L('Chercher', 'Search')}</span><kbd aria-hidden="true">/</kbd></button><button type="button" id="menu" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg>Menu</button><nav id="nav" aria-label="${L('Outils', 'Tools')}">${menu.map(([u, n, d]) => !n ? `<b class="groupe">${u}</b>` : `<a href="${haut}${u}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join('')}</nav></header><div class="frise" aria-hidden="true"></div>`);
  boutonCompte();
  const tete = document.querySelector('.tete'), plier = o => { tete.classList.toggle('ouvert', o); $('menu').setAttribute('aria-expanded', o); };
  const situer = () => { const p = page, ici = guide ? '../guides/index.html' : pages.some(x => x[0] === p + location.hash.split('/')[0]) ? p + location.hash.split('/')[0] : p; for (const a of $('nav').children) if (a.getAttribute('href') === ici) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); };
  $('menu').onclick = () => plier(!tete.classList.contains('ouvert'));
  $('nav').addEventListener('click', e => { if (e.target.closest('a')) plier(false); });
  tete.addEventListener('keydown', e => { if (e.key === 'Escape' && tete.classList.contains('ouvert')) { plier(false); $('menu').focus(); } });
  document.addEventListener('click', e => { if (tete.classList.contains('ouvert') && !e.target.closest('.tete')) plier(false); });
  addEventListener('hashchange', situer); situer();
  // Recherche partout : la barre de la page si elle en a une, sinon la même dans une fenêtre, chargée au premier clic. Raccourci : « / ».
  const chercher = async () => {
    plier(false);
    if (!$('cherche')) {
      document.body.insertAdjacentHTML('beforeend', `<dialog id="d-cherche" aria-label="${L('Chercher sur le site', 'Search the site')}"><div class="chercher"><label for="cherche">${L('Un objet, un lieu, une quête, un joueur ou une question', 'An item, a place, a quest, a player or a question')}</label><div class="c-ligne"><input id="cherche" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Hyperion, ton pseudo…', 'Hyperion, your username…')}"><button type="button" data-clore>${L('Fermer', 'Close')}</button></div><ul id="trouves" hidden></ul></div></dialog>`);
      const d = $('d-cherche'); d.onclick = e => { if (e.target === d || e.target.closest('[data-clore], a')) d.close(); };
    }
    const d = $('d-cherche'); if (d && !d.open) d.showModal();
    if (!d) $('cherche').scrollIntoView({ block: 'center' });
    $('cherche').focus();
    if (typeof Recherche === 'undefined') await injecter('assets/recherche.js').then(() => { if (document.activeElement === $('cherche')) { $('cherche').blur(); $('cherche').focus(); } $('cherche').dispatchEvent(new Event('input')); }, () => {});
  };
  $('b-cherche').onclick = chercher;
  addEventListener('keydown', e => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, select, textarea, [contenteditable]') && !document.querySelector('dialog[open]')) { e.preventDefault(); chercher(); } });
  // La page visée par un lien est préparée dès qu'on s'en approche (Chrome et Edge ; ignoré ailleurs).
  if (location.protocol === 'https:' && HTMLScriptElement.supports?.('speculationrules')) { const r = document.createElement('script'); r.type = 'speculationrules'; r.textContent = JSON.stringify({ prefetch: [{ where: { href_matches: '/*' }, eagerness: 'moderate' }] }); document.head.append(r); }
  $('langue').onclick = e => { e.currentTarget.href = ailleurs + location.hash; };
  const lien = ([u, n]) => `<li><a href="${/^http/.test(u) ? u : haut + u}">${n}</a></li>`;
  document.body.insertAdjacentHTML('beforeend', `<footer class="bande pied"><div class="pied-cols">
    <div><a class="marque" href="${haut}index.html">SkyMentor</a><p>${L('Des outils gratuits pour progresser sur Hypixel SkyBlock.', 'Free tools to get ahead in Hypixel SkyBlock.')}</p></div>
    <div><h2>${L('Outils', 'Tools')}</h2><ul class="deux">${pages.slice(1).map(lien).join('')}</ul></div>
    <div><h2>${L('À propos', 'About')}</h2><ul>${[['nouveautes.html', L('Nouveautés du site', "What's new")], ['legal.html', L('Sources et mentions légales', 'Sources and legal notice')], ['legal.html#vie-privee', L('Vie privée', 'Privacy')], ['avis.html', L('Une idée, une erreur ? Écris-nous', 'Got an idea or found a mistake? Tell us')]].map(lien).join('')}</ul></div>
  </div><div class="decor"><label for="choix-decor">${L('Décor du site', 'Site look')}</label><select id="choix-decor"></select></div><p class="pied-note">${L('Site de fan, ni affilié à Hypixel ou Mojang, ni approuvé par eux.', 'Fan-made site. Not affiliated with or endorsed by Hypixel or Mojang.')}</p></footer>`);
  // Décor de saison (assets/saison.js) : suit la date, sauf choix du joueur.
  {
    const N = L({ printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver', halloween: 'Halloween', noel: 'Noël', paques: 'Pâques' }, { printemps: 'Spring', ete: 'Summer', automne: 'Fall', hiver: 'Winter', halloween: 'Halloween', noel: 'Christmas', paques: 'Easter' }), s = $('choix-decor');
    s.innerHTML = [['auto', L(`Automatique (${N[Saison.du(new Date())]})`, `Automatic (${N[Saison.du(new Date())]})`)], ...Saison.DECORS.map(d => [d, N[d]]), ['sans', L('Sans décor', 'No seasonal look')]].map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
    s.value = Saison.choix; s.onchange = () => { memoire.ecrire('decor', s.value); Saison.poser(s.value); dispatchEvent(new Event('decor')); };
  }
  // Le formulaire reçoit la page d'où l'on vient, sans le pseudo cherché ni rien du compte.
  document.querySelector('.pied a[href$="avis.html"]').onclick = e => { if (page !== 'avis.html') e.currentTarget.href = `${haut}avis.html#${encodeURIComponent(page + (/^(joueur|parcours)/.test(page) ? '' : location.hash))}`; };
  for (const e of document.querySelectorAll('[data-comptes]')) e.hidden = (e.dataset.comptes === 'oui') !== !!SERVEUR || e.id === 'c-compte' && !!memoire.lire('compte', null);
  // Compte ouvert sur cet appareil : la progression suit d'un appareil à l'autre.
  if (SERVEUR && document.body.dataset.page !== 'parcours.html' && memoire.lire('compte', null)) addEventListener('load', async () => { try { if (typeof Sauvegarde === 'undefined') await injecter('assets/sauvegarde.js'); await injecter('assets/synchro.js'); } catch { /* le site marche sans */ } });
  // Sur téléphone, chaque cellule de tableau reprend le titre de sa colonne.
  new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) c.dataset.l = c.closest('table').rows[0].cells[c.cellIndex]?.textContent || ''; }).observe(document.body, { childList: true, subtree: true });
}

// Filtres : ouverts sur grand écran, repliés sur téléphone pour montrer le résultat d'abord. Un filtre déjà réglé reste visible.
if (innerWidth <= 600) {
  const l = [...document.querySelectorAll('details.filtres')]; for (const d of l) d.open = false;
  const regle = e => e.type === 'checkbox' ? e.checked !== e.defaultChecked : e.tagName === 'SELECT' ? e.selectedIndex > 0 && !e.options[e.selectedIndex]?.defaultSelected : e.value !== e.defaultValue;
  addEventListener('load', () => { for (const d of l) if ([...d.querySelectorAll('input, select')].some(e => regle(e) && !e.closest('[hidden]'))) d.open = true; });
}
