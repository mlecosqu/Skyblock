// Langues du site. Chargé en premier par chaque page. Chaque texte est écrit dans les deux langues, côte à côte : L('français', 'English').
// La langue est celle de la page (<html lang>), jamais devinée : chaque langue a ses propres adresses.
{
  const g = globalThis, doc = typeof document === 'undefined' ? null : document;
  g.LANGUE = doc?.documentElement.lang === 'en' ? 'en' : 'fr';
  g.EN = g.LANGUE === 'en';
  g.L = (fr, en) => EN ? en : fr;
  g.LOCALE = EN ? 'en-US' : 'fr-FR';
  // Dossier de chaque langue, et chemin d'ici vers la racine du site.
  g.DOSSIERS = { fr: '', en: 'en/' };
  g.RACINE = doc?.currentScript?.getAttribute('src').replace(/assets\/langue\.js.*$/, '') ?? '';
  // Pages déjà traduites. Les autres ouvrent la version française depuis les pages anglaises. À vider quand tout sera traduit.
  g.TRADUITES = ['argent.html', 'collections.html', 'donjons.html', 'fairy-souls.html', 'flips.html', 'index.html', 'joueur.html', 'legal.html', 'metiers.html', 'minions.html', 'objet.html', 'parcours.html', 'quetes.html'];
}
