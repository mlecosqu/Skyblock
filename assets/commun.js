// En-tête, pied de page, formats, mémoire locale et prix partagés par toutes les pages.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const $ = id => document.getElementById(id);
const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }), nf1 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }), nf2 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
function coins(x) {
  if (typeof x !== 'number' || !isFinite(x)) return 'prix inconnu';
  const a = Math.abs(x);
  return a >= 1e9 ? nf2.format(x / 1e9) + ' Md' : a >= 999500 ? nf2.format(x / 1e6) + ' M' : a >= 1e5 ? nf.format(x / 1e3) + ' k' : a >= 100 ? nf.format(x) : nf1.format(x);
}
// Accepte « 1,5M », « 200k », « 1 000 000 »
function lireMontant(s) {
  const m = String(s).replace(/\s/g, '').replace(',', '.').toLowerCase().match(/^(\d+(?:\.\d+)?)(k|m|md|b)?$/);
  return m ? m[1] * ({ k: 1e3, m: 1e6, md: 1e9, b: 1e9 }[m[2]] || 1) : null;
}
const memoire = {
  lire(k, d) { try { return JSON.parse(localStorage.getItem('carnet.' + k)) ?? d; } catch { return d; } },
  ecrire(k, v) { try { localStorage.setItem('carnet.' + k, JSON.stringify(v)); } catch { /* navigation privée */ } },
};
// Garde les réglages d'un formulaire d'une visite à l'autre.
function souvenir(cle, ids, change) {
  const v = memoire.lire(cle, {});
  for (const i of ids) {
    const e = $(i), c = e.type === 'checkbox';
    if (i in v) { const avant = e.value; if (c) e.checked = v[i]; else { e.value = v[i]; if (e.tagName === 'SELECT' && !e.value) e.value = avant; } }
    e.addEventListener('input', () => { v[i] = c ? e.checked : e.value; memoire.ecrire(cle, v); change(i); });
  }
}
// Fichier tenu à jour par GitHub (branche « historique » du dépôt public). Lu comme des données, jamais exécuté ; null s'il est injoignable ou illisible.
async function enLigne(fichier) {
  try {
    const r = await fetch('https://raw.githubusercontent.com/mlecosqu/Skyblock/historique/' + fichier, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return null;
    const s = await r.text();
    return JSON.parse(s.slice(s.search(/=\{"/) + 1, s.lastIndexOf('}') + 1));
  } catch { return null; }
}
async function copier(bouton, texte) {
  const t = bouton.textContent;
  try { await navigator.clipboard.writeText(texte); bouton.textContent = 'Copié'; } catch { bouton.textContent = 'Copie refusée'; }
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
      const d = new Date(this.t), q = d.toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
      $('releve').textContent = this.direct ? `Prix du bazar en direct, relevés le ${q}.` + (this.etat === 'echec' ? ' La dernière mise à jour a échoué.' : '')
        : this.etat === 'charge' ? 'Chargement des prix en direct…' : `Prix en direct indisponibles : calcul fait avec le relevé enregistré le ${q}.`;
    };
    const maj = async () => { await this.charger(); dire(); rendu(); };
    dire(); rendu(); maj();
    if (repeter) setInterval(() => { if (!document.hidden) maj(); }, 120000);
  },
};
{
  const ici = document.body.dataset.page, pages = [['quetes.html', 'Quêtes'], ['minions.html', 'Minions'], ['flips.html', 'Flips'], ['objet.html', 'Prix'], ['fairy-souls.html', 'Fairy souls']];
  document.body.insertAdjacentHTML('afterbegin', `<header class="tete"><a class="marque" href="index.html">Carnet SkyBlock</a><nav aria-label="Outils">${pages.map(([u, n]) => `<a href="${u}"${u === ici ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="bande"><p>Site de fan, ni affilié à Hypixel ou Mojang, ni approuvé par eux. Prix : API publique d'Hypixel. Recettes et positions : <a href="https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO">NotEnoughUpdates-REPO</a>, licence MIT.</p></footer>`);
  // Sur téléphone, chaque cellule de tableau reprend le titre de sa colonne.
  new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) c.dataset.l = c.closest('table').rows[0].cells[c.cellIndex]?.textContent || ''; }).observe(document.body, { childList: true, subtree: true });
}
