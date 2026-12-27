// Annonces SkyBlock du forum d'Hypixel pas encore résumées dans data/patchs.js. node scripts/annonces.js [dossier]
// Sans dossier : seulement la liste (« Rien de nouveau. » sinon une ligne par sujet). Avec un dossier : le texte complet de chaque annonce y est écrit, à lire en entier avant de résumer.
// Deux sources officielles : le flux de la section « SkyBlock Patch Notes », et les nouvelles de l'API (grosses mises à jour). Un sujet couvert par un autre résumé se note dans « aussi ».
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
require('../assets/langue.js'); globalThis.window ||= globalThis; require('../data/patchs.js');
const FLUX = 'https://hypixel.net/forums/skyblock-patch-notes.158/index.rss', API = 'https://api.hypixel.net/v2/skyblock/news';
const lire = u => execFileSync('curl', ['-sSfL', '--max-time', '40', '--retry', '2', u], { maxBuffer: 5e7, encoding: 'utf8' });
const clair = t => t.replace(/&#0*39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;|\u00a0|\u200b/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
// Sujets du flux et de l'API : { n, t }.
const duFlux = x => x.split('<item>').slice(1).map(i => ({ n: +i.match(/urn:xenforo:thread:(\d+)/)?.[1], t: clair(i.match(/<title>(.*?)<\/title>/)?.[1] || '') }));
const deLApi = j => (j.items || []).map(x => ({ n: +(String(x.link).match(/^https:\/\/hypixel\.net\/threads\/(?:[^/]*\.)?(\d+)/)?.[1]), t: String(x.title || '') }));
// Nouveau = numéro absent de nos résumés, et plus grand que le plus ancien d'entre eux (les numéros de sujet augmentent avec le temps).
const nouveaux = (l, P) => { const vus = new Set(P.flatMap(p => [p.u, ...(p.aussi || [])])), debut = Math.min(...vus); return [...new Map(l.filter(x => x.n > debut && !vus.has(x.n)).map(x => [x.n, x])).values()].sort((a, b) => a.n - b.n); };
// Texte du premier message d'un sujet.
const texte = h => {
  const i = h.indexOf('>', h.indexOf('bbWrapper')) + 1; if (!h.includes('bbWrapper')) return '';
  let n = 1, fin = h.length; for (const m of h.slice(i).matchAll(/<(\/?)div\b[^>]*>/g)) { n += m[1] ? -1 : 1; if (!n) { fin = i + m.index; break; } }
  return clair(h.slice(i, fin).replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<li[^>]*>/g, '\n- ').replace(/<br ?\/?>|<\/(p|div|h\d|ul|ol|tr|blockquote)>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').replace(/(\n ?)+/g, '\n').trim();
};
module.exports = { duFlux, deLApi, nouveaux, texte };
if (require.main === module) {
  const l = nouveaux([...duFlux(lire(FLUX)), ...deLApi(JSON.parse(lire(API)))], globalThis.PATCHS), d = process.argv[2];
  if (!l.length) console.log('Rien de nouveau.');
  for (const x of l) {
    let suite = '';
    if (d) { fs.mkdirSync(d, { recursive: true }); const h = lire(`https://hypixel.net/threads/${x.n}/`), t = texte(h), f = path.join(d, `${x.n}.txt`); fs.writeFileSync(f, `${x.t}\n${h.match(/datetime="([^"]*)"/)?.[1] || ''}\n${t}\n`); suite = ` : ${f} (${t.length} caractères)`; }
    console.log(`Nouveau : ${x.n} ${x.t}${suite}`);
  }
}
