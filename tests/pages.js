// node tests/pages.js [dossier de captures ou -] [page…] : ouvre chaque page sur téléphone et ordinateur (demande playwright). FORMAT=tel ou FORMAT=pc : un seul format.
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] === '-' ? '' : process.argv[2], choix = process.argv.slice(3);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pb = [];
  // Les filtres repliés du téléphone sont ouverts d'office pour les tests ; leur état de départ est vérifié à part.
  const page = async (...o) => { const x = await b.newPage(...o); await x.addInitScript(() => addEventListener('load', () => { window.PLIES = [...document.querySelectorAll('details.filtres')].map(d => d.open); setTimeout(() => { for (const d of document.querySelectorAll('details.filtres')) d.open = true; }, 0); })); return x; };
  // Pages anglaises : aucun mot français visible, sauf le bouton de langue ; liens et recherche au bon endroit.
  const FRANCAIS = /[àâçèéêëîïôùû«»]|\b(les|des|une|pour|avec|dans|sur|ton|tes|est|sont|et|du|voir|prix|aucun)\b/i;
  const anglais = async (p, [nom, w, h, theme]) => {
    const pg = await page({ viewport: { width: w, height: h }, colorScheme: theme }); pg.on('pageerror', e => pb.push(`en/${p} ${nom} : ${e.message}`)); pg.on('requestfailed', r => { if (r.url().startsWith('file:') && !r.url().endsWith('.woff2')) pb.push(`en/${p} : introuvable ${r.url()}`); });
    await pg.goto('file://' + path.resolve(__dirname, '..', p + '.html')); await pg.waitForTimeout(500);
    const lire = async quoi => { const t = (await pg.evaluate(() => { const c = document.body.cloneNode(true); for (const x of c.querySelectorAll('script,style,[lang=fr]')) x.remove(); return [c.textContent, ...[...c.querySelectorAll('[aria-label],[title],[placeholder]')].map(x => ['aria-label', 'title', 'placeholder'].map(a => x.getAttribute(a) || '').join(' '))].join('\n').replace(/Stillgore Château|Déjà Vu Alley|Chocolat à la Vapeur/g, ''); })), m = t.match(FRANCAIS); if (m) pb.push(`en/${p} ${nom} ${quoi} : reste du français « ${t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')} »`); if (/NaN|undefined/.test(t)) pb.push(`en/${p} ${quoi} : valeur invalide`); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`en/${p} ${nom} ${quoi} : déborde`); if (out && !/\d/.test(quoi)) await pg.screenshot({ path: `${out}/en-${p}-${quoi}-${nom}.png`, fullPage: true }); };
    await lire('ouverture');
    if (await pg.evaluate(() => [...document.querySelectorAll('a[href]:not(#langue)')].some(a => { const x = /^([a-z-]+\.html)/.exec(a.getAttribute('href'))?.[1]; return x && ![...document.querySelectorAll('#nav a, .pied a')].some(b => b.getAttribute('href').startsWith(x)) && x !== 'parcours.html'; }))) pb.push(`en/${p} : lien vers une page absente`);
    if (p === 'index') {
      await pg.evaluate(() => { memoire.resumer({ fairy: [12, 295], 'c-musee': [3, 647, 'Musée'] }); memoire.ecrire('favoris', ['objet/EMERALD']); }); await pg.reload(); await lire('suivi');
      for (const q of ['hyperion', 'shard', 'better pickaxe', 'crimson isle', 'travel']) { await pg.fill('#cherche', q); await pg.waitForSelector('#trouves [data-type]', { timeout: 15000 }); await lire('recherche ' + q); }
      await pg.fill('#cherche', 'better pickaxe'); await pg.click('#trouves [data-type=quete]'); await pg.waitForURL(/Skyblock\/quetes\.html#/, { timeout: 8000 }).catch(() => pb.push('en : recherche de quête')); await pg.click('#langue'); await pg.waitForURL(/fr\/quetes\.html/).catch(() => pb.push('passage au français')); await pg.goto('file://' + path.resolve(__dirname, '../index.html'));
      await pg.fill('#cherche', 'zz_test_zz'); await pg.press('#cherche', 'Enter'); await pg.waitForURL(/Skyblock\/joueur\.html#zz_test_zz/, { timeout: 8000 }).catch(() => pb.push('en : recherche de joueur')); await pg.waitForTimeout(300); await lire('joueur');
    }
    if (p === 'index') await pg.goto('file://' + path.resolve(__dirname, '../index.html'));
    if (p === 'index') for (const q of ['what does the soulflow pile do', 'where is maddox', 'aotv price', 'xp combat 24', 'fairy soul 10 moonglade', 'fairy souls park', 'beat sadan', 'floor 7', 'enderman slayer 5', 'ultimate wise', 'necron armor', 'warp castle', 'snow minion', 'better pickaxe', 'wizard tower', 'how to get to the crimson isle', 'diamond collection', 'golden dragon', 'nightmare', 'reforger', 'mage gear f7', 'magic find', 'how to max speed', 'more health', 'max farming wisdom', 'max accessory power', 'sword', 'meaning of life']) {
      await pg.evaluate(x => { location.hash = encodeURIComponent(x); }, q); await pg.waitForFunction(x => document.getElementById('cherche').value === x, q, { timeout: 15000 }); await pg.waitForTimeout(40); if ((await pg.innerText('#reponse')).length < 40) pb.push('en : sans réponse ' + q); await lire(q);
    }
    if (p === 'flips') {
      const aller = async h => { await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(150); };
      await pg.evaluate(() => memoire.ecrire('favoris', ['objet/EMERALD', 'bazar/ENCHANTED_DIAMOND', 'craft/ZZ']));
      for (const m of await pg.evaluate(() => METHODES.map(x => x.id))) {
        await aller(m); await lire(m);
        // Trois fenêtres par méthode, avec la comparaison des façons d'acheter.
        for (let k = 0; k < 3 && await pg.locator('#res [data-k]').count() > k; k++) { await pg.locator('#res [data-k]').nth(k).click(); await pg.waitForSelector('#fiche[open]'); if (await pg.locator('#fiche [data-c]').count()) await pg.locator('#fiche [data-c]').first().click(); if (await pg.locator('#f-n').count()) await pg.fill('#f-n', '640'); await lire(`${m} fenêtre ${k}`); await pg.click('[data-fermer]'); await pg.waitForFunction(() => !location.hash.includes('/')); }
        if (m === 'budget') { await pg.fill('#budget', '20M'); await lire('budget 20M'); await pg.fill('#budget', 'zz'); await lire('budget illisible'); await pg.fill('#budget', ''); }
        if (m === 'craft') { await pg.selectOption('#fiab', ''); await pg.check('#sus', { force: true }).catch(() => {}); await lire('craft tout'); await pg.selectOption('#fiab', 'r'); }
        if (m === 'maire') { const n = await pg.locator('#m-choix option').count(); for (let i = 0; i < n; i++) { await pg.selectOption('#m-choix', { index: i }); await lire('maire ' + i); } }
        if (m === 'hdv') { await pg.waitForSelector('#a-cartes [data-a]', { timeout: 25000 }).catch(() => pb.push('en : aucune annonce')); await pg.check('#a-avance'); for (let i = 0; i < 4 && await pg.locator('#a-cartes [data-a]').count() > i; i++) { await pg.locator('#a-cartes [data-a]').nth(i).click(); await pg.click('#a-comparer'); await lire('hdv annonce ' + i); } }
      }
      await aller(''); await lire('favoris');
    }
    if (p === 'argent') {
      await pg.waitForSelector('#res [data-t]');
      await pg.evaluate(() => { let b; while (b = document.querySelector('[data-plus]')) b.click(); }); const n = await pg.locator('#res [data-t]').count(); if (n < 190) pb.push('en/argent : tâches manquantes');
      // Toutes les fiches, lues d'un coup, puis une fiche remplie avec ses erreurs.
      const t = await pg.evaluate(() => { let t = ''; for (const i of [...document.querySelectorAll('#res [data-t]')].map(b => b.dataset.t)) { document.querySelector(`[data-t="${i}"]`).click(); const c = document.getElementById('f-corps'); t += `\n${i} : ${c.textContent}`; document.getElementById('fiche').close(); } return t; }), m = t.match(FRANCAIS); if (m) pb.push('en/argent fiche : ' + t.slice(Math.max(0, m.index - 60), m.index + 40)); if (/NaN|undefined/.test(t)) pb.push('en/argent fiche : valeur invalide');
      await pg.click('[data-t="zombie-5"]'); await pg.fill('#rythme', '7'); await pg.press('#rythme', 'Enter'); await pg.click('[data-chrono]'); await lire('chrono'); await pg.click('[data-chrono]'); await pg.click('#f-mesure [type=submit]'); await lire('vide');
      await pg.fill('#m-min', '30'); await pg.fill('#m-coins', '1.5M'); await pg.fill('.m-objet', 'zz'); await pg.click('#f-mesure [type=submit]'); await lire('objet inconnu'); await pg.fill('.m-objet', ''); await pg.click('#f-mesure [type=submit]'); await lire('session'); if (!/3M/.test(await pg.innerText('.f-tete + .tuiles'))) pb.push('en/argent : session mal comptée');
      await pg.click('[data-fermer]'); await pg.click('#reglages summary'); await pg.fill('#vitesse', ''); await lire('erreur'); await pg.fill('#vitesse', '3000'); await pg.fill('#q', 'zz'); await lire('recherche vide');
    }
    if (p === 'metiers') {
      const aller = async h => { await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(100); };
      for (const m of ['farming', 'mining', 'fishing', 'foraging']) {
        await aller(m); const cibles = await pg.$$eval('[data-k="cible"] option', l => l.map(o => o.value));
        for (const c of cibles.length ? cibles : [null]) for (const [n, v] of [['0', ''], ['20', '5M'], ['50', '']]) { if (c) await pg.selectOption('[data-k="cible"]', c); await pg.fill('[data-k="niveau"]', n); await pg.fill('[data-k="budget"]', v); await lire(`${m} ${c} ${n}`); }
        await pg.fill('[data-k="budget"]', 'zz'); await lire(m + ' illisible 1'); await pg.fill('[data-k="budget"]', ''); await pg.fill('[data-k="niveau"]', '99'); await lire(m + ' hors limite 1'); await pg.fill('[data-k="niveau"]', '30'); await lire(m);
        await aller(m + '/niveau'); for (const [n, t] of [['0', '12'], ['20', '40'], ['30', '10'], ['50', '60']]) { await pg.fill('[data-k="niveau"]', n); await pg.fill('[data-k="but"]', t); await pg.fill('[data-k="sagesse"]', '30'); await lire(`${m} niveau ${n}`); }
        await pg.fill('[data-k="niveau"]', '20'); await pg.fill('[data-k="but"]', '40'); await lire(m + '-niveau');
        await aller(m + '/maxer'); const stats = await pg.$$eval('[data-mxs]', l => l.map(b => b.dataset.mxs));
        for (const s of stats.length ? stats : [null]) { if (s) await pg.click(`[data-mxs="${s}"]`); for (const c of await pg.$$eval('[data-mxc] option', l => l.map(o => o.value))) { await pg.selectOption('[data-mxc]', c); await lire(`${m} maxer ${s} ${c} 1`); } }
        await lire(m + '-maxer');
      }
      for (const a of ['enchanting', 'alchemy', 'carpentry', 'taming', 'hunting']) { await aller('autres/' + a); await lire(a); }
    }
    if (p === 'arbres') {
      for (const a of ['hotm', 'hotf']) {
        await pg.evaluate(x => { location.hash = x; }, a); await pg.waitForTimeout(400);
        for (const [i, k] of (await pg.$$eval('[data-k=but] option', l => l.map(o => o.value))).entries()) { await pg.selectOption('[data-k=palier]', { index: (i * 3 + 6) % (a === 'hotm' ? 10 : 8) }); await pg.selectOption('[data-k=but]', k); await pg.waitForTimeout(700); await lire(`${a} ${k}`); }
        const t = await pg.evaluate(() => { let t = ''; for (const i of [...document.querySelectorAll('.ar-case')].map(b => b.dataset.p)) { document.querySelector(`.ar-case[data-p="${i}"]`).click(); t += '\n' + document.getElementById('fiche').textContent; document.querySelector('[data-fermer]').click(); } return t; }); const f = FRANCAIS.exec(t); if (f || /NaN|undefined/.test(t)) pb.push(`en/arbres ${a} fiche : ${t.slice(Math.max(0, (f?.index || 0) - 40), (f?.index || 0) + 40)}`);
        await pg.click('[data-vue=moi]'); await lire(a + ' mon arbre');
      }
    }
    if (p === 'minions') {
      for (const m of ['FLOWER', 'VAMPIRE', 'COD', 'WHEAT']) { await pg.selectOption('#mi', m); await lire('coût 1 ' + m); }
      await pg.selectOption('#a', '12'); await pg.fill('#nb', '30'); await pg.selectOption('#mode', 'ordre'); await lire('cout'); await pg.selectOption('#de', '11'); await pg.selectOption('#a', '3'); await lire('coût impossible 1');
      await pg.click('[data-partie="gains"]'); await lire('gains');
      const t = await pg.evaluate(() => { let t = ''; for (const n of ['1', '12']) { document.getElementById('g-niveau').value = n; document.getElementById('g-niveau').dispatchEvent(new Event('input', { bubbles: true })); for (const i of [...document.querySelectorAll('[data-m]')].map(b => b.dataset.m)) { document.querySelector(`[data-m="${i}"]`).click(); t += `\n${i} : ${document.getElementById('f-corps').textContent}`; document.getElementById('fiche').close(); } } return t; }), m = t.match(FRANCAIS); if (m) pb.push('en/minions fiche : ' + t.slice(Math.max(0, m.index - 60), m.index + 40)); if (t.length < 20000 || /NaN|undefined/.test(t)) pb.push('en/minions fiche : valeur invalide');
      await pg.selectOption('#g-carburant', 'CATALYST'); await pg.selectOption('#g-am1', 'DIAMOND_SPREADING'); await pg.selectOption('#g-cat', { index: 1 }); await lire('double 1'); await pg.fill('#g-nb', '0'); await lire('erreur 1'); await pg.fill('#g-nb', '3'); await pg.click('[data-m]'); await lire('fiche'); await pg.click('[data-fermer]');
      await pg.click('[data-partie="choix"]'); await lire('choix vide'); await pg.fill('#m-total', '10'); await pg.fill('#m-plafond', '5M'); await pg.click('#m-stock summary'); await pg.click('#m-ajout'); await pg.selectOption('#m-carburant', 'tous'); await pg.waitForTimeout(600); await pg.evaluate(() => document.querySelectorAll('#p-choix details').forEach(d => { d.open = true; })); await lire('choix'); for (const [i, v] of [['#m-pris', '10'], ['#m-pris', '11'], ['#m-total', '0'], ['#m-autre', 'zz'], ['#m-taxe', '50']]) await pg.fill(i, v); await pg.waitForTimeout(400); await lire('choix erreurs'); await pg.fill('#m-taxe', '1.25'); await pg.fill('#m-autre', ''); await pg.fill('#m-pris', ''); await pg.fill('#m-total', '10'); await pg.fill('#m-plafond', '100'); await pg.waitForTimeout(400); await lire('choix budget court');
      await pg.click('[data-partie="places"]'); await lire('places'); await pg.click('[data-fait]'); for (const n of ['4', '11']) { await pg.selectOption('#e-tous', n); await lire('tous ' + n); } await pg.check('#e-xii'); await pg.fill('#e-q', 'zz'); await lire('introuvable');
    }
    if (p === 'fairy-souls') { for (const x of ['#options', 'details:has(> #liste)', 'details:has(> #hors)']) await pg.click(x + ' > summary');
      await pg.click('#v2'); await pg.fill('#speed', '100'); await pg.click('#tournees [data-tour=""]');
      for (const i of await pg.$$eval('#ile option', l => l.map(o => o.value))) {
        await pg.selectOption('#ile', i); await lire(i + ' 1');
        // Chaque fiche de l'île, lue d'un coup : indications, conditions et chemin.
        const t = await pg.evaluate(() => { let t = ''; for (const k of [...document.querySelectorAll('#liste [data-voir]')].map(b => b.dataset.voir)) { document.querySelector(`#liste [data-voir="${CSS.escape(k)}"]`).click(); t += '\n' + k + ' ' + document.getElementById('fiche').textContent; document.getElementById('b-dep')?.click(); t += document.getElementById('fiche').textContent; } document.getElementById('b-x').click(); return t; }), m = t.match(FRANCAIS); if (m) pb.push(`en/fairy ${i} : ` + t.slice(Math.max(0, m.index - 60), m.index + 40)); if (!/Path from/.test(t) || /NaN|undefined/.test(t)) pb.push(`en/fairy ${i} : fiche invalide`);
      }
      await pg.selectOption('#ile', 'hub'); await pg.click('#lot summary'); await pg.fill('#numeros', '1-12, 15'); await pg.press('#numeros', 'Enter'); if (!/13 fairy souls checked on Hub/.test(await pg.innerText('#rapide-dit'))) pb.push('en/fairy : saisie rapide'); await lire('saisie 1'); await pg.click('#annuler'); await lire('annuler 1'); await pg.fill('#numeros', '1-999'); await pg.press('#numeros', 'Enter'); await lire('erreur 1');
      for (const w of ['castle', 'hub', 'carnival']) { await pg.locator(`.vers[data-w="/warp ${w}"]`).focus(); await pg.keyboard.press('Enter'); await pg.waitForFunction(() => !/Loading/.test(document.getElementById('warp').textContent), null, { timeout: 20000 }); await lire('warp 1 ' + w); }
      await pg.click('#warp [data-ferme]'); await pg.click('#v3'); await pg.click('#b-voir'); await pg.waitForFunction(() => /map/.test(document.getElementById('p-texte').textContent), null, { timeout: 25000 }).catch(() => pb.push('en/fairy : image absente')); await lire('fiche');
    }
    if (p === 'wiki') {
      const u = pg.url().split('#')[0], corps = () => pg.innerText('#wiki'), aller = async h => { await pg.goto(u + '#' + h); await pg.waitForTimeout(150); };
      if (await pg.locator('.w-cat li').count() !== 17) pb.push('wiki : catégories');
      for (const [h, t] of [['creature/Zealot', /109[\s\S]*Ender Pearl/], ['creature/Sven Packmaster IV', /Maul[\s\S]*Critical VI/], ['objet/ENCHANTED_DIAMOND', /Enchanted Diamond Block/], ['objet/AMBER_CRYSTAL', /SPECIAL/], ['pnj/Maddox the Slayer', /Hub/], ['maire/Aatrox', /SLASHED Pricing/], ['terme/Magic Find', /Magic Find/], ['evenement/jacob', /Jacob/], ['regle/bazar', /1[,.]25/], ['regle/gemmes', /Perfect[\s\S]*500.000/], ['enchantement/SHARPNESS', /Sharpness/], ['etage/7', /Wither Lords/]]) { await aller(encodeURI(h)); const x = await corps(); if (!t.test(x) || /undefined|NaN/.test(x)) pb.push('wiki : ' + h); }
      // Encadré, dessin, mini-carte peinte, bulle et fiches proches.
      for (const [h, l] of [['creature/Zealot', ['.w-info .figure', '.w-carte .epingle', '.w-butins tbody tr', '.w-pres li']], ['objet/HYPERION', ['.w-info svg', '.bulle', '.w-sommaire button']], ['pnj/Maddox the Slayer', ['.w-info .figure', '.w-carte canvas']]]) { await aller(encodeURI(h)); for (const x of l) if (!await pg.locator(x).count()) pb.push(`wiki : ${h} sans ${x}`); if (await pg.locator('.w-carte canvas').count()) { await pg.waitForTimeout(500); if (!await pg.$eval('.w-carte canvas', c => c.getContext('2d').getImageData(75, 50, 1, 1).data[3])) pb.push('wiki : mini-carte vide, ' + h); } }
      // Même structure partout (celle de l'Hyperion) : carte du jeu d'abord, puis où ou comment, jamais de section vide.
      for (const x of await pg.evaluate(() => { const { I, R } = Fiches, pb = [], vus = {}, D = document.createElement('div');
        for (const s of I.l) { if (s.g === 'objet' && (vus.objet = (vus.objet || 0) + 1) % 40) continue;
          for (const wiki of [true, false]) { const x = R[s.g](s, null, [], wiki ? { wiki } : {}); D.innerHTML = x.h.replace('<!--bulle-->', () => x.carte ? Perso.carte({ nom: x.nom, ...x.carte }) : Visuel.bulle(s.id, x.nom)); const h = [...D.children], n = D.textContent;
            if (/undefined|NaN|\[object|&#\d*$/.test(n + x.dit) || h.some((y, i) => y.tagName === 'H3' && !h[i + 1])) pb.push(s.cle);
            const b = h.findIndex(y => y.matches('.bulle')); if (b > 0 || wiki && /^(ensemble|enchantement|maire)$/.test(s.g) && b) pb.push(s.cle + ' : carte'); if (b >= 0 && /&#|#39/.test(h[b].textContent)) pb.push(s.cle + ' : apostrophe'); } }
        return pb.slice(0, 8); })) pb.push('wiki, structure : ' + x);
      for (const [h, l] of [['ensemble/TANK_WITHER', ['.w-info', '.bulle']], ['creature/Zealot', ['.bulle']], ['enchantement/SHARPNESS', ['.bulle']], ['maire/Diana', ['.bulle']], ['evenement/dark-auction', ['.w-info .w-carte']], ['terme/Speed', ['.w-info dl']], ['regle/bazar', ['.w-info dl']]]) { await aller(h); for (const x of l) if (!await pg.locator(x).count()) pb.push(`wiki : ${h} sans ${x}`); }
      await aller('objets'); await pg.selectOption('#w-g', { index: 3 }); await pg.click('#w-plus').catch(() => {}); if (await pg.locator('.w-liste li').count() < 20) pb.push('wiki : liste');
      await pg.fill('#w-q', 'hyperion'); await pg.waitForTimeout(300); if (!/^Hyperion/m.test(await corps())) pb.push('wiki : recherche'); await pg.press('#w-q', 'Enter'); await pg.waitForTimeout(200); if (!pg.url().includes('objet/HYPERION')) pb.push('wiki : Entrée');
      if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('wiki : trop large');
    }
    if (p === 'quetes') {
      const ouvrir = () => pg.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })), partie = async x => { await pg.click(`[data-partie="${x}"]`); await pg.waitForTimeout(100); };
      // Le texte replié est lu aussi ; on déplie seulement pour voir les débordements.
      for (const d of await pg.$$eval('#dom option', l => l.map(o => o.value))) { await pg.selectOption('#dom', d); await ouvrir(); await lire(`${d} 1`); }
      await pg.selectOption('#dom', 'debuts'); await lire('journal'); await pg.fill('#q', 'better pickaxe'); if (!/Price at Thomas Pickson Jr\.:/.test(await pg.innerText('#res'))) pb.push('en/quetes : prix du vendeur'); await lire('recherche'); await pg.fill('#q', 'zz'); await lire('introuvable 1'); await pg.fill('#q', '');
      await pg.check('#res [data-k] >> nth=0'); await lire('fait 1'); await partie('slayers');
      for (const s of await pg.$$eval('[data-slayer]', l => l.map(b => b.dataset.slayer))) { await pg.click(`[data-slayer="${s}"]`); for (const x of ['0', '100000', '']) { await pg.fill('#s-xp', x); await lire(`${s} 1 ${x}`); } await pg.fill('#s-xp', '0'); }
      await lire('slayer'); await partie('jour'); for (const c of ['Mage', 'Barbarian']) { await pg.selectOption('#f-camp', c); for (const x of ['0', '20000', '']) { await pg.fill('#f-rep', x); await ouvrir(); await lire(`${c} 1 ${x}`); } await pg.fill('#f-rep', '1500'); }
      await lire('factions'); await partie('echanges'); await lire('echanges'); await pg.selectOption('#e-tri', 'ile'); await pg.check('#e-res [data-e] >> nth=0'); await lire('contacts 1'); await pg.fill('#e-q', 'zz'); await lire('contacts 2');
    }
    if (p === 'donjons') {
      const etages = await pg.$$eval('#etage option', l => l.map(o => o.value)), classes = await pg.$$eval('[data-classe]', l => l.map(b => b.dataset.classe));
      for (const c of classes) { await pg.click(`[data-classe="${c}"]`); for (const e of etages) { await pg.selectOption('#etage', e); await lire(`${c} ${e}`); } }
      await pg.selectOption('#etage', 'F6'); await pg.fill('#budget', '15M'); await pg.fill('#cata', '3'); await pg.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await pg.selectOption('#etoiles', '5'); await lire('stuff'); await pg.fill('#budget', 'zz'); await lire('erreur 1'); await pg.fill('#cata', '');
      await pg.click('[data-mode="calcul"]');
      for (const [c, e, x] of [['berserk', 'F6', '15M'], ['mage', 'F7', '900M'], ['tank', 'M4', '200M'], ['archer', 'F1', '3M'], ['healer', 'E', '500k'], ['mage', 'F7', '1']]) { await pg.fill('#budget', x); await pg.selectOption('#etage', e); await pg.click(`[data-classe="${c}"]`); await pg.waitForFunction(() => !/Calculating/.test(document.getElementById('res').textContent), null, { timeout: 20000 }); await lire(c === 'berserk' ? 'set' : `set 1 ${c} ${x}`); }
      await pg.click('[data-mode="guides"]'); await pg.click('[data-partie="coffres"]'); await pg.fill('#duree', '6'); await pg.check('#cle');
      for (const e of etages) for (const s of ['300', '0']) { await pg.selectOption('#etage', e); await pg.selectOption('#score', s); await pg.selectOption('#butin', e === 'F7' ? 'NECRON_HANDLE' : ''); await lire(`coffres ${e} ${s}`); }
      await pg.selectOption('#etage', 'F7'); await pg.selectOption('#score', '300'); await pg.selectOption('#butin', 'NECRON_HANDLE'); await lire('coffres'); await pg.click('[data-partie="etages"]'); for (const e of etages) { await pg.selectOption('#etage', e); await lire('fiche ' + e); }
      await pg.selectOption('#etage', 'M6'); await lire('fiche');
    }
    if (p === 'collections') {
      const aller = async h => { await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(80); };
      for (const o of ['musee', 'objets', 'accessoires', 'poissons', 'trophees', 'grenouilles', 'timecharms', 'voyages']) {
        await aller(o); await lire(o);
        if (o === 'musee') { const G = { v: 5, t: 1.8e12, ids: ['ROGUE_SWORD', 'SPIDER_SWORD', 'BEDROCK'], ou: { ROGUE_SWORD: ['inventaire', 'Ender Chest'], SPIDER_SWORD: ['garde-robe'], BEDROCK: ['sac à dos'] }, dons: ['SPIDER_SWORD'], speciaux: 1, r: { nom: 'Mango', manque: [], niveaux: {}, sacs: ['inventaire', 'Ender Chest', 'garde-robe', 'sac à dos'], nonLus: ['coffre personnel', 'accessoires'], donsInconnus: ['NOUVEAU'] } }; for (const [n, g] of [['donnables', G], ['musée 1', { ...G, dons: null }], ['objets 1', { ...G, r: { ...G.r, sacs: [] } }], ['ancien 1', { ...G, ou: undefined }]]) { await pg.evaluate(g => { memoire.ecrire('profil', g); dispatchEvent(new Event('hashchange')); }, g); if (!await pg.isVisible('#c-donnables')) pb.push('en/collections : donnables absent'); await lire(n); } await pg.evaluate(() => { localStorage.removeItem('carnet.profil'); dispatchEvent(new Event('hashchange')); }); }
        if (o === 'musee') { await pg.selectOption('#c-cat', 'special'); await lire('spéciaux 1'); await pg.selectOption('#c-cat', ''); }
        for (let k = 0; k < 20 && await pg.locator('#c-plus').isVisible(); k++) await pg.click('#c-plus');
        await lire(o + ' tout 1');
        // Toutes les fenêtres, lues d'un coup.
        if (o !== 'timecharms' && o !== 'trophees' && o !== 'grenouilles') {
          const t = await pg.evaluate(async () => { let t = ''; const l = [...document.querySelectorAll('#c-liste a')].map(a => a.getAttribute('href')).filter(h => h.startsWith('#')); for (const h of l.filter((_, k) => k % Math.ceil(l.length / 120) === 0)) { history.replaceState(null, '', h); dispatchEvent(new Event('hashchange')); t += `\n${h} : ${document.getElementById('f-corps').textContent}`; } return t; }), m = t.match(FRANCAIS);
          if (m) pb.push(`en/collections ${o} fiche : ` + t.slice(Math.max(0, m.index - 80), m.index + 40)); if (t.length < 3000 || /NaN|undefined/.test(t)) pb.push(`en/collections ${o} : fiche invalide`);
          await aller(o);
        }
        await pg.locator('#c-liste input').first().click(); await lire(o + ' coché 1'); await pg.fill('#c-q', 'zzz'); await lire(o + ' vide 1'); await pg.fill('#c-q', '');
      }
      for (const h of ['musee/POWER_WITHER', 'musee/HYPERION', 'voyages/DANGER_1_TRAVEL_SCROLL', 'accessoires/SPEED_ARTIFACT']) { await aller(h); await lire(h.split('/')[0] + '-fiche'); }
      for (const o of ['musee', 'accessoires']) { await aller(o); await pg.fill('#c-budget', '50M'); await lire(o + '-panier'); await pg.fill('#c-budget', 'zz'); await lire('budget 1'); await pg.fill('#c-budget', '1'); await lire('budget 2'); }
      if ((await pg.evaluate(() => memoire.lire('resume', {})['c-musee'][2])) !== 'Musée') pb.push('en/collections : résumé gardé en anglais');
    }
    if (p === 'objet') for (const i of ['EMERALD', 'HYPERION', 'MEDIUM_FISHING_NET', 'GRIFFIN;4', 'DIVAN_DRILL', 'ZZ_INCONNU']) { await pg.evaluate(x => { location.hash = x; }, i); await pg.waitForTimeout(600); for (let k = 0; k < 5; k++) { await pg.click(`[data-p="${k}"]`); await lire(`${i} ${k}`.replace(';', '')); } }
    if (p === 'legal') {
      await pg.evaluate(() => memoire.ecrire('favoris', ['objet/EMERALD'])); await pg.click('details summary'); await pg.fill('#s-texte', await pg.evaluate(() => Sauvegarde.creer(localStorage, '2026-12-25'))); await pg.click('#s-lire'); await lire('sauvegarde'); await pg.click('#s-ajouter'); await pg.fill('#s-texte', 'zz'); await pg.click('#s-lire'); await pg.click('#effacer'); await lire('effacer');
      await pg.goto(pg.url().split('#')[0] + '#vie-privee'); await pg.click('#langue'); await pg.waitForURL(/fr\/legal\.html#vie-privee/, { timeout: 4000 }).catch(() => pb.push('langue : endroit perdu'));
    }
    await pg.close();
  };
  const tester = async (p, [nom, w, h, theme]) => {
    const pg = await page({ viewport: { width: w, height: h }, colorScheme: theme });
    pg.on('pageerror', e => pb.push(`${p} ${nom} : ${e.message}`));
    await pg.goto('file://' + path.resolve(__dirname, '../fr', p + '.html'));
    if (await pg.$('#releve')) await pg.waitForFunction(() => !document.getElementById('releve').textContent.startsWith('Chargement'), null, { timeout: 20000 });
    if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`${p} ${nom} : déborde en largeur`);
    if (nom === 'tel') { await pg.click('#menu'); if (await pg.locator('#nav a:visible').count() !== 22) pb.push(`${p} : menu fermé`); await pg.keyboard.press('Escape'); }
    if (await pg.locator('#nav a:visible').count() !== (nom === 'tel' ? 0 : 22)) pb.push(`${p} ${nom} : menu inattendu`);
    if (p === 'evenements') {
      await pg.waitForSelector('#dark-auction summary'); await pg.click('#dark-auction summary'); await pg.click('#dark-auction [data-suivre]');
      if (await pg.locator('#dark-auction[open] [aria-pressed=true]').count() !== 1 || await pg.locator('#ev ul:last-of-type li:first-child #dark-auction, #dark-auction.ev-gros').count() !== 1) pb.push('evenements : suivre');
      const lu = await pg.innerText('#jacob .ev-t'); await pg.waitForFunction(x => document.querySelector('#jacob .ev-t').innerText !== x, lu, { timeout: 8000 }).catch(() => { if (!/h/.test(lu)) pb.push('evenements : compte à rebours figé'); });
    }
    if (p !== 'parcours' && await pg.locator('#nav [aria-current]').count() !== (/^(legal|avis|nouveautes)$/.test(p) ? 0 : 1)) pb.push(`${p} : page en cours non signalée`);
    { const l = await pg.evaluate(() => window.PLIES || []); if (l.some(o => o !== (nom !== 'tel'))) pb.push(`${p} ${nom} : filtres mal repliés`); if (/^(flips|collections|donjons)$/.test(p) && !l.length) pb.push(`${p} : pas de filtres repliables`); }
    if (p === 'reforges') {
      const haut = () => pg.innerText('#res .tuiles b'); await pg.goto(pg.url().split('#')[0] + '#HYPERION'); await pg.waitForFunction(() => /Hyperion/.test(document.getElementById('objet').value));
      if (await pg.inputValue('#genre') !== 'epee' || !await haut() || await pg.inputValue('#but') !== 'sorts') pb.push('reforges : objet'); for (const b of await pg.$$eval('#but option', l => l.map(o => o.value))) { await pg.selectOption('#but', b); if (!await pg.locator('.rf-l li').count()) pb.push('reforges : but vide ' + b); }
      await pg.selectOption('#but', 'degats'); await pg.evaluate(() => { document.getElementById('stats').open = true; }); await pg.fill('[data-s="Crit Chance"]', '100'); await pg.press('[data-s="Crit Chance"]', 'Tab'); if (!/100/.test(await pg.innerText('#res'))) pb.push('reforges : Crit Chance'); await pg.fill('[data-s="Strength"]', 'x'); await pg.press('[data-s="Strength"]', 'Tab'); if (await pg.getAttribute('[data-s="Strength"]', 'aria-invalid') !== 'true') pb.push('reforges : stat fausse acceptée');
      for (const g of await pg.$$eval('#genre option', l => l.map(o => o.value))) for (const r of ['0', '4', '6']) { await pg.selectOption('#genre', g); await pg.selectOption('#rarete', r); if (!await pg.locator('.rf-l li').count()) pb.push(`reforges : ${g} ${r} vide`); }
      await pg.fill('#objet', 'zzz'); await pg.press('#objet', 'Tab'); if (await pg.getAttribute('#objet', 'aria-invalid') !== 'true') pb.push('reforges : objet faux'); await pg.fill('#objet', 'Aspect of the End'); await pg.press('#objet', 'Tab'); await pg.selectOption('#but', 'sorts'); if (!/Warped/.test(await pg.innerText('.rf-l'))) pb.push('reforges : réservée à un objet');
      await pg.goto(pg.url().split('#')[0] + '#HYPERION'); await pg.waitForFunction(() => document.querySelectorAll('#res .mx-suite').length === 2 || document.querySelectorAll('#res .rf-l').length === 2); if (!/Sapphire/.test(await pg.innerText('#res'))) pb.push('reforges : gemmes absentes');
      await pg.evaluate(() => { localStorage.setItem('carnet.profil', JSON.stringify({ v: 4, t: Date.now(), ids: [], armes: [], s: { s: { Strength: [['x', 500]], 'Crit Damage': [['x', 300]], 'Crit Chance': [['x', 80]], Intelligence: [['x', 100]] } }, r: { cata: 20, niveaux: { MINING: 60 } }, refs: [{ id: 'WISE_WITHER_CHESTPLATE', r: 'necrotic', u: 0, p: true, g: { COMBAT_0: 'FINE', COMBAT_0_gem: 'RUBY' }, n: 0 }, { id: 'HYPERION', r: null, u: 0, p: false, g: {}, n: 0 }] })); location.hash = ''; }); await pg.reload(); await pg.waitForSelector('.rf-p');
      const p1 = await pg.innerText('.rf-p'); if (!/Necrotic/.test(p1) || !/Fine Ruby/.test(p1) || await pg.locator('#res .tuiles').count()) pb.push('reforges : plan ' + p1.slice(0, 200)); await pg.selectOption('#p-but', 'sorts'); if (!/Sapphire/.test(await pg.innerText('.rf-p'))) pb.push('reforges : but du plan'); await pg.selectOption('#p-max', '0'); await pg.click('.rf-p [data-mien]'); if (await pg.inputValue('#but') !== 'sorts' || !/Perfect Sapphire/.test(await pg.innerText('#res'))) pb.push('reforges : détail d’une pièce');
    }
    if (p === 'quetes') {
      await pg.goto(pg.url().split('#')[0] + '#slayers/enderman'); await pg.waitForSelector('#s-spot .nv-l'); const t = () => pg.innerText('#s-spot');
      if (!await pg.locator('#s-spot .alerte').count()) pb.push('spots : dégâts non demandés'); if (!await pg.isVisible('#s-coup')) pb.push('spots : case fermée');
      await pg.fill('#s-coup', '65k'); await pg.press('#s-coup', 'Tab'); if (!/Zealot Bruiser Hideout/.test(await pg.innerText('#s-spot .rs-v'))) pb.push('spots : 65k');
      await pg.fill('#s-combat', '15'); await pg.press('#s-combat', 'Tab'); if (!/Dragon's Nest/.test(await pg.innerText('#s-spot .rs-v'))) pb.push('spots : Combat 15');
      await pg.fill('#s-coup', 'abc'); await pg.press('#s-coup', 'Tab'); if (!await pg.innerText('#s-err')) pb.push('spots : nombre faux');
      for (const id of ['zombie', 'spider', 'wolf', 'blaze', 'vampire']) { await pg.click(`[data-slayer="${id}"]`); if (id !== 'vampire') { await pg.fill('#s-coup', '1234567'); await pg.press('#s-coup', 'Tab'); } if (/undefined|NaN|Infinity|null/.test(await t()) || await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('spots : ' + id); }
      if (out) await pg.screenshot({ path: `${out}/spots-${nom}.png`, fullPage: true });
      await pg.evaluate(() => localStorage.removeItem('carnet.slayers-spot')); await pg.goto(pg.url().split('#')[0]); await pg.reload(); await pg.click('[data-partie="quetes"]').catch(() => {});
    }
    if (p === 'ressources') {
      const t = () => pg.innerText('#res'); if (!/Glacial Cave/.test(await t()) || !/Ice Minions/.test(await t())) pb.push('ressources : glace');
      const n = await pg.evaluate(() => { let k = 0; for (const o of document.querySelectorAll('#res-id option')) { const x = Ressources.reponse(o.value, Ressources.reglages(), 10000); if (/undefined|NaN|Infinity|null/.test(Ressources.html(x) + x.court)) return o.value; k++; } return k; }); if (n !== 91) pb.push('ressources : ' + n);
      for (const id of ['SLIME_BALL', 'TIMITE', 'UMBER', 'GEMSTONE_COLLECTION', 'CHILI_PEPPER']) { await pg.selectOption('#res-id', id); await pg.waitForFunction(i => location.hash === '#' + i, id); const x = await t(); if (/undefined|NaN|null/.test(x) || await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('ressources : ' + id); }
      await pg.fill('#quantite', 'abc'); await pg.press('#quantite', 'Tab'); if (!await pg.innerText('#err')) pb.push('ressources : quantité fausse'); await pg.fill('#quantite', '50k'); await pg.press('#quantite', 'Tab'); if (await pg.innerText('#err')) pb.push('ressources : 50k');
    }
    if (p === 'bestiaire') {
      const n = () => pg.locator('.bt').count(), un = await n(); if (un !== 12) pb.push('bestiaire : liste ' + un); await pg.click('#b-tout'); if (await n() < 250) pb.push('bestiaire : voir les autres');
      const total = await pg.evaluate(() => BESTIAIRE.z.length); let vus = 0; for (let i = 0; i < total; i++) { await pg.selectOption('#zone', String(i)); if (await pg.$('#b-tout')) await pg.click('#b-tout'); vus += await n(); } if (vus !== 360) pb.push('bestiaire : zones ' + vus);
      await pg.goto(pg.url().split('#')[0] + '#Zealot'); await pg.waitForSelector('.bt[open] .bt-p'); if (!/Dragon's Nest/.test(await pg.innerText('.bt[open]')) || await pg.evaluate(() => scrollX || document.documentElement.scrollWidth > innerWidth)) pb.push('bestiaire : adresse');
      await pg.fill('.bt[open] input', 'x'); await pg.press('.bt[open] input', 'Tab'); if (await pg.getAttribute('.bt[open] input', 'aria-invalid') !== 'true') pb.push('bestiaire : kills faux'); await pg.fill('.bt[open] input', '120'); await pg.press('.bt[open] input', 'Tab'); if (!/XII/.test(await pg.innerText('.bt[open] summary')) || !await pg.locator('#tete .tuiles').count()) pb.push('bestiaire : kills notés');
    }
    if (p === 'niveau') {
      await pg.waitForSelector('.mx-suite li', { timeout: 15000 }); if (await pg.locator('.nv-g').count() !== 8 || await pg.locator('.nv-s li').count() !== await pg.evaluate(() => NIVEAU.l.length)) pb.push('niveau : sources');
      const gain = async () => +(await pg.innerText('#achats .tuiles b')).replace(/\D/g, ''); await pg.fill('#budget', '5M'); await pg.press('#budget', 'Tab'); const a = await gain(); await pg.fill('#budget', '50M'); await pg.press('#budget', 'Tab'); const b = await gain(); if (!(b > a && a > 0)) pb.push(`niveau : budget ${a} ${b}`);
      await pg.uncheck('#q-minions'); if (!(await gain() < b) || await pg.locator('.mx-suite a[href^="minions"]').count()) pb.push('niveau : minions encore là'); await pg.fill('#budget', 'abc'); await pg.press('#budget', 'Tab'); if (!await pg.locator('#achats .erreur').count()) pb.push('niveau : montant faux accepté'); await pg.fill('#budget', '20M'); await pg.press('#budget', 'Tab');
      for (const d of await pg.$$('.nv-g:not([open]) summary')) await d.click();
    }
    if (p === 'stats') {
      // Stat tuning : sans profil, rien n'est inventé ; une fois rempli, une répartition.
      await pg.click('#tu > summary'); if (!/non lu/.test(await pg.innerText('#tu-res')) || await pg.locator('#tu-res table').count()) pb.push('tuning : calcul sans donnée');
      await pg.fill('#tu-n', '76'); await pg.press('#tu-n', 'Tab'); if (!/déjà placés non lus/.test(await pg.innerText('#tu-res'))) pb.push('tuning : points placés supposés'); await pg.click('#tu-vide');
      await pg.selectOption('#tu-but', 'survie'); if (!/Non lu : Health, Defense/.test(await pg.innerText('#tu-res'))) pb.push('tuning : stats absentes non dites');
      await pg.fill('#tu-s-health', '1596'); await pg.press('#tu-s-health', 'Tab'); await pg.fill('#tu-s-defense', '688'); await pg.press('#tu-s-defense', 'Tab'); { const x = await pg.innerText('#tu-res'); if (!/76 en Health/.test(x) || !/1.976/.test(x) || /undefined|NaN/.test(x)) pb.push('tuning : ' + x); }
      await pg.fill('#tu-n', 'abc'); await pg.press('#tu-n', 'Tab'); if (!await pg.innerText('#tu-err')) pb.push('tuning : nombre faux accepté'); await pg.fill('#tu-n', '76'); await pg.press('#tu-n', 'Tab'); await pg.evaluate(() => { localStorage.removeItem('carnet.stats-jeu'); }); await pg.reload();
      if (await pg.locator('.ms-famille').count() !== 8 || !/pas lues dans le jeu/.test(await pg.innerText('.ms-garde'))) pb.push('stats : familles ou mise en garde absentes');
      for (const x of ['strength', 'sweep', 'combat-wisdom', 'mining-spread', 'crit-chance']) { await pg.click(`[data-s="${x}"]`); await pg.waitForFunction(() => document.querySelector('#fiche[open] #f-pistes') && !/Recherche/.test(document.getElementById('f-pistes').textContent), null, { timeout: 20000 }).catch(() => pb.push('stats : pas de pistes ' + x)); const t = await pg.innerText('#fiche'); if (/undefined|NaN|\[object/.test(t)) pb.push('stats : texte cassé ' + x); if (x === 'strength' && await pg.locator('#f-pistes .mx-suite li').count() < 3) pb.push('stats : trop peu de pistes'); if (await pg.evaluate(() => { const f = document.querySelector('.f-corps'); return f.scrollWidth > f.clientWidth + 1; })) pb.push('stats : fiche trop large ' + x);
        if (x === 'crit-chance') { await pg.fill('#f-n', '104,95'); await pg.press('#f-n', 'Enter'); if (!/au maximum/.test(await pg.innerText('#f-pistes'))) pb.push('stats : maximum non dit'); } await pg.click('[data-fermer]'); }
      if (!/104,95/.test(await pg.innerText('[data-s="crit-chance"]'))) pb.push('stats : valeur du jeu non gardée');
    }
    // Recherche commune : « / » ouvre la barre de la page ou la fenêtre, et l'en-tête reste visible.
    await pg.evaluate(() => document.activeElement.blur()); await pg.keyboard.press('/');
    if (await pg.evaluate(() => document.activeElement?.id) !== 'cherche') pb.push(`${p} ${nom} : la touche / n'ouvre pas la recherche`);
    if (await pg.locator('#d-cherche[open]').count()) { await pg.click('#d-cherche [data-clore]'); if (await pg.locator('#d-cherche[open]').count()) pb.push(`${p} : recherche non fermée`); }
    await pg.evaluate(() => { document.activeElement.blur(); scrollTo(0, 600); }); if (await pg.evaluate(() => Math.round(document.querySelector('.tete').getBoundingClientRect().top)) !== 0) pb.push(`${p} ${nom} : en-tête non fixé`); await pg.evaluate(() => scrollTo(0, 0));
    // Un même identifiant deux fois (page et en-tête) : la page écrirait au mauvais endroit.
    { const d = await pg.evaluate(() => { const l = [...document.querySelectorAll('[id]')].map(e => e.id); return l.filter((x, i) => l.indexOf(x) !== i); }); if (d.length) pb.push(`${p} : identifiant en double ${d}`); }
    if (await pg.locator('#nav .groupe').count() !== 3) pb.push(`${p} : menu non rangé`);
    const t = await pg.innerText('body');
    if (/NaN|undefined|Infinity/.test(t)) pb.push(`${p} ${nom} : valeur invalide affichée`);
    if (await pg.$('#releve')) console.log(p, nom, await pg.innerText('#releve'));
    if (out) await pg.screenshot({ path: `${out}/${p}-${nom}.png`, fullPage: nom === 'tel' && p !== 'flips' });
    if (p === 'index') {
      if (await pg.isVisible('#suivi')) pb.push('index : avancement affiché sans progression');
      if (await pg.evaluate(() => window.MEILLEURS && Date.now() - MEILLEURS.t < 864e5) && !await pg.isVisible('#moment')) pb.push('index : flips du moment absents');
      if (await pg.isVisible('#moment')) { const a = await pg.innerText('#moment-l'); await pg.click('#budgets button:last-child'); if (await pg.innerText('#moment-l') === a) pb.push('index : budget sans effet'); }
      await pg.evaluate(() => { memoire.resumer({ fairy: [12, 295] }); memoire.ecrire('favoris', ['objet/EMERALD']); }); await pg.reload(); if (!/12 sur 295/.test(await pg.innerText('#suivi')) || !/1 flip ou objet/.test(await pg.innerText('#suivi'))) pb.push('index : avancement absent');
      if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('index : déborde');
      if (out) await pg.screenshot({ path: `${out}/index-suivi-${nom}.png`, fullPage: true });
      await pg.fill('#cherche', 'hyperion'); await pg.waitForFunction(() => document.querySelector('#trouves a')?.textContent.includes('Hyperion'), null, { timeout: 15000 });
      if (await pg.locator('#trouves a.joueur').count() !== 1) pb.push('index : recherche de joueur absente');
      if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('index : recherche déborde');
      if (out) await pg.screenshot({ path: `${out}/index-cherche-${nom}.png` });
      await pg.fill('#cherche', 'où est Maddox ?'); await pg.press('#cherche', 'Enter'); await pg.waitForFunction(() => /X -84/.test(document.getElementById('reponse')?.textContent), null, { timeout: 15000 }).catch(() => pb.push('index : question sans réponse')); if (!await pg.locator('#s-reponse').isVisible() || !/index\.html#/.test(pg.url())) pb.push('index : la réponse doit rester sur l’accueil'); await pg.click('#q-fermer');
      await pg.fill('#cherche', 'better pickaxe'); await pg.click('#trouves [data-type=quete]'); await pg.waitForSelector('.visee, .quete details[open]', { timeout: 8000 }).catch(() => pb.push('index : la recherche ne mène pas à la quête')); await pg.goBack();
      await pg.fill('#cherche', 'zz_test_zz'); await pg.press('#cherche', 'Enter'); await pg.waitForURL(/joueur\.html#zz_test_zz/, { timeout: 8000 }).catch(() => pb.push('index : Entrée ne mène pas au joueur'));
    }
    if (p === 'index') {
      await pg.goto('file://' + path.resolve(__dirname, '../fr/index.html'));
      const dire = async (q, attendu) => { await pg.evaluate(x => { location.hash = encodeURIComponent(x); }, q); await pg.waitForFunction(x => new RegExp(x, 'i').test(document.getElementById('reponse').textContent), attendu, { timeout: 15000 }).catch(() => pb.push(`questions ${nom} : ${q}`)); const t = await pg.innerText('#reponse'); if (/undefined|NaN|\[object|\bnull\b/.test(t)) pb.push(`questions : ${q} mal affichée`); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`questions ${nom} : ${q} déborde`); };
      for (const [q, a] of [['À quoi sert le Soulflow Pile ?', 'Overflow'], ['Où est Maddox ?', 'X -84, Y 68'], ['prix aotv', 'Aspect of the Void.*coins'], ['xp combat 24', '2.322.425 XP'], ['fairy soul 10 moonglade', 'X -663'], ['fairy souls park', '12 sur The Park'], ['battre sadan', 'Le combat'], ['étage 7 master', 'Master 7'], ['enderman slayer 5', '5.000 XP'], ['prix ultimate wise', 'Ultimate Wise 5'], ['armure necron', 'pièce par pièce'], ['warp castle', '/warp castle'], ['snow minion', 'action'], ['better pickaxe', 'Thomas'], ['où est la wizard tower', 'X 41, Y 106, Z 101'], ['collection diamant 5', 'palier 5'], ['golden dragon', 'niveau 100'], ['nightmare', 'Butins'], ['reforger', 'Blacksmith'], ['stuff mage f7', 'Choisir mon stuff'], ['magic find', 'Maximum'], ['comment maxer ma speed', 'Young Dragon.*Accessoires'], ['augmenter mon mana', 'Intelligence.*Armures complètes'], ['maxer le sweep', 'Tout maxer'], ['quel est le sens de la vie', 'Je ne sais pas']]) await dire(q, a);
      await dire('épée', 'De quoi parles-tu'); await pg.locator('#reponse [data-autre]').first().click(); if (!await pg.locator('#reponse .q-dit').count()) pb.push('questions : choix sans effet');
      await dire('fairy soul 10 moonglade', 'X -663'); if (out) await pg.screenshot({ path: `${out}/index-question-${nom}.png`, fullPage: true });
      await pg.click('#q-fermer'); if (await pg.locator('#s-reponse').isVisible() || !await pg.locator('#exemples').isVisible()) pb.push('questions : fermer sans effet'); await pg.goBack(); await pg.waitForSelector('#reponse .q-dit').catch(() => pb.push('questions : retour perdu'));
      await pg.locator('#reponse a[href*="fairy-souls.html#foraging_2/10"]').click(); await pg.waitForFunction(() => document.getElementById('ile')?.value === 'foraging_2' && /-663/.test(document.body.textContent) && document.querySelector('#b-trajet'), null, { timeout: 15000 }).catch(() => pb.push('questions : lien vers la fairy soul'));
    }
    if (p === 'collections') {
      // « Donnable maintenant », sur une page à part : profil lu, musée non lu, objets non lus, ancienne lecture, puis aucun profil.
      { const d = await page({ viewport: { width: w, height: h }, colorScheme: theme }), z = '#c-donnables', G = { v: 5, t: 1.8e12, ids: ['ROGUE_SWORD', 'SPIDER_SWORD', 'BEDROCK'], ou: { ROGUE_SWORD: ['inventaire', 'Ender Chest'], SPIDER_SWORD: ['garde-robe'], BEDROCK: ['sac à dos'] }, dons: ['SPIDER_SWORD'], speciaux: 1, r: { nom: 'Mango', manque: [], niveaux: {}, sacs: ['inventaire', 'Ender Chest', 'garde-robe', 'sac à dos'], nonLus: ['coffre personnel', 'accessoires'], donsInconnus: ['NOUVEAU'] } }; d.on('pageerror', e => pb.push('donnables : ' + e.message)); await d.goto(pg.url().split('#')[0]);
        const cas = async g => { await d.evaluate(g => { localStorage.removeItem('carnet.collections'); g ? memoire.ecrire('profil', g) : localStorage.removeItem('carnet.profil'); }, g); await d.reload(); await d.waitForSelector('#c-liste li'); if (await d.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`donnables ${nom} : déborde`); return await d.isVisible(z) ? d.innerText(z) : ''; };
        const t = await cas(G); if (!/maintenant \(2\)/.test(t) || !/Rogue Sword\s+Inventaire, Ender Chest/.test(t) || /Spider Sword/.test(t) || !/Bedrock/.test(t) || !/Non lu : Personal Vault, Accessory Bag/.test(t) || !/ne reconnaît pas : 1/.test(t)) pb.push('donnables : ' + t);
        await d.click(`${z} [data-c="m:ROGUE_SWORD"]`); if (/Rogue Sword/.test(await d.innerText(z))) pb.push('donnables : objet coché encore là');
        for (const [quoi, g, r] of [['musée non lu', { ...G, dons: null }, /musée n'a pas pu être lu/], ['objets non lus', { ...G, ou: {}, r: { ...G.r, sacs: [], nonLus: ['inventaire'] } }, /objets n'ont pas pu être lus/], ['ancienne lecture', { ...G, ou: undefined }, /relire ton profil/]]) { const t = await cas(g); if (!r.test(t) || /\(\d|Rogue Sword/.test(t)) pb.push(`donnables, ${quoi} : ${t}`); }
        if (await cas(null)) pb.push('donnables : montré sans profil'); await d.close(); }
      const saine = async quoi => { const t = await pg.innerText('main') + await pg.innerText('#fiche'); if (/NaN|undefined|Infinity|null/.test(t)) pb.push(`collections ${nom} ${quoi} : valeur invalide`); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`collections ${nom} ${quoi} : déborde`); };
      const aller = async h => { await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForFunction(() => document.getElementById('fiche').open === location.hash.includes('/'), null, { timeout: 4000 }).catch(() => pb.push('collections : fenêtre ' + h)); };
      await saine('musée'); if (await pg.locator('#c-liste li').count() !== 20) pb.push('collections : 20 lignes attendues');
      for (const c of ['special', 'combat', '']) { await pg.selectOption('#c-cat', c); await saine('catégorie ' + c); }
      for (const o of ['ratio', 'xp', 'nom', 'prix']) { await pg.selectOption('#c-tri', o); await saine('tri ' + o); }
      for (const id of ['HYPERION', 'POWER_WITHER', 'DIVAN_DRILL', 'HUNTER_KNIFE', 'ASPECT_OF_THE_DRAGON', 'DOJO_BLACK_BELT']) { await aller('musee/' + id); await saine(id); if (out && ['HYPERION', 'POWER_WITHER'].includes(id)) await pg.screenshot({ path: `${out}/collections-${id}-${nom}.png` }); }
      await aller('musee/HYPERION'); if (!/Fabrication/.test(await pg.innerText('#fiche')) || !await pg.locator('#fiche .grille3').count()) pb.push('collections : craft absent');
      await pg.click('#fiche [data-c="m:HYPERION"]'); await pg.click('[data-fermer]'); await pg.reload(); await pg.waitForSelector('#c-liste li');
      if (!/^[2-9] sur/.test(await pg.innerText('#onglets a:first-child > span'))) pb.push('collections : don amélioré ou progression perdue');
      for (const o of ['poissons', 'trophees', 'grenouilles', 'timecharms']) { await aller(o); await saine(o); if (out) await pg.screenshot({ path: `${out}/collections-${o}-${nom}.png` }); await pg.click('#c-liste input'); if (!/^1 sur/.test(await pg.innerText('#onglets a[aria-current] > span'))) pb.push('collections : coche ' + o); }
      await aller('voyages'); await saine('voyages'); if (!/avant d’acheter/.test(await pg.innerText('#c-prudence')) || !/À vérifier en jeu/.test(await pg.innerText('#c-liste'))) pb.push('voyages : prudence avant achat absente'); if (await pg.locator('#c-liste li').count() !== 20 || (await pg.click('#c-plus'), await pg.locator('#c-liste li').count()) !== 37) pb.push('collections : 37 parchemins attendus');
      if (out) await pg.screenshot({ path: `${out}/voyages-${nom}.png`, fullPage: true });
      for (const id of ['DANGER_1', 'BASE_CAMP', 'BAYOU', 'RIFT_WIZARD_TOWER', 'TRAPPER_DEN']) { await aller(`voyages/${id}_TRAVEL_SCROLL`); await saine(id); if (out) await pg.screenshot({ path: `${out}/voyage-${id}-${nom}.png` }); }
      await aller('voyages/DANGER_1_TRAVEL_SCROLL'); const tx = await pg.innerText('#fiche'); if (!/Fabrication/.test(tx) || !/Hôtel des ventes/.test(tx) || !await pg.locator('#fiche .grille3').count()) pb.push('collections : craft du parchemin absent');
      await aller('objets'); await saine('collections du jeu'); if (await pg.locator('#c-liste li').count() !== 20) pb.push('collections : 20 collections attendues');
      await pg.fill('#c-q', 'speed talisman'); if (!/Sugar Cane/.test(await pg.innerText('#c-liste'))) pb.push('collections : recette introuvable par la recherche');
      await pg.fill('#c-q', 'wheat'); await pg.fill('[data-o="WHEAT"]', '12k'); await pg.press('[data-o="WHEAT"]', 'Tab'); if (!/palier 7 sur 11/.test(await pg.innerText('#c-liste')) || !/^7 sur/.test(await pg.innerText('#onglets a[aria-current] > span'))) pb.push('collections : palier du blé');
      await pg.fill('[data-o="WHEAT"]', 'zzz'); await pg.press('[data-o="WHEAT"]', 'Tab'); if (await pg.getAttribute('[data-o="WHEAT"]', 'aria-invalid') !== 'true') pb.push('collections : quantité invalide acceptée');
      await aller('objets/REDSTONE'); await saine('redstone'); if (out) await pg.screenshot({ path: `${out}/collections-redstone-${nom}.png` });
      await aller('accessoires'); await saine('accessoires'); const e0 = parseInt((await pg.innerText('#c-tuiles b')).replace(/\s/g, ''), 10);
      await pg.fill('#c-budget', '20M'); await saine('budget'); if (!/achats/.test(await pg.innerText('#c-panier'))) pb.push('collections : panier absent');
      if (out) await pg.screenshot({ path: `${out}/collections-accessoires-${nom}.png`, fullPage: true });
      const total = parseInt((await pg.innerText('#c-panier p')).match(/pour ([\d\s]+) coins/)[1].replace(/\s/g, ''), 10); if (!(total > 0 && total <= 20e6)) pb.push('collections : budget dépassé ' + total);
      await pg.fill('#c-q', 'speed'); await pg.selectOption('#c-liste [data-a]', '1'); if (parseInt((await pg.innerText('#c-tuiles b')).replace(/\s/g, ''), 10) !== e0 + 5) pb.push('collections : Accessory Power mal compté');
      await pg.fill('#c-budget', 'abc'); if (!/non compris/.test(await pg.innerText('#c-panier'))) pb.push('collections : budget invalide accepté'); await pg.fill('#c-budget', '');
      await pg.fill('#c-q', ''); await pg.check('#a-quete'); await saine('accessoires de quêtes');
      { const tx = await pg.innerText('#c-liste'); if (await pg.locator('#c-liste li').count() !== 12 || !/Quête : Dungeon Hub Racing/.test(tx) || !/Quête : Romero and Juliette/.test(tx) || /Speed/.test(tx)) pb.push('collections : filtre des quêtes'); }
      if (out) await pg.screenshot({ path: `${out}/collections-quetes-${nom}.png`, fullPage: true });
      await pg.uncheck('#a-quete'); for (const id of ['LYNX_TALISMAN', 'SOUL_CAMPFIRE_TALISMAN_3']) { await aller('accessoires/' + id); await saine(id); if (!/Dungeon Hub Racing|Trial of Blue Flames/.test(await pg.innerText('#fiche .moyens'))) pb.push('collections : quête absente de la fiche ' + id); }
      for (const id of ['SPEED_RELIC', 'HEGEMONY_ARTIFACT', 'ABICASE_REZAR', 'TINY_DANCER', 'POWDER_OF_THE_PEOPLE']) { await aller('accessoires/' + id); await saine(id); }
      await aller('musee'); await pg.fill('#c-budget', '50M'); await saine('panier du musée'); if (!/SkyBlock XP/.test(await pg.innerText('#c-panier'))) pb.push('collections : panier du musée absent'); if (out) await pg.screenshot({ path: `${out}/collections-panier-${nom}.png`, fullPage: true });
      await aller('poissons/SHRIMP_THE_FISH'); await saine('poisson');
    }
    if (p === 'joueur') {
      // Réponses simulées : pas de vrai joueur ni de lecture complète dans les tests.
      const moi = 'a'.repeat(32), x = (o) => ({ uuid: 'u' + Math.random(), auctioneer: 'b'.repeat(32), bids: [], item_name: 'Essai <b>', tier: 'EPIC', bin: true, starting_bid: 1e6, highest_bid_amount: 0, end: Date.now() + 36e5, item_bytes: '', ...o });
      await pg.route('**/playerdb.co/**', r => r.fulfill({ json: r.request().url().endsWith('absent') ? { code: 'minecraft.invalid_username', data: {} } : { data: { player: { raw_id: moi, username: 'Essai_1' } } } }));
      await pg.route('**/skyblock/auctions?page=*', r => { const n = +r.request().url().split('=')[1]; r.fulfill({ json: { success: true, totalPages: 2, lastUpdated: Date.now(), auctions: n ? [x({ bin: false, bids: [{ bidder: moi, amount: 5e5 }], highest_bid_amount: 9e5 }), x({})] : [x({ auctioneer: moi })] } }); });
      await pg.fill('#cherche', 'essai_1'); await pg.click('#trouves a.joueur'); await pg.waitForFunction(() => document.getElementById('titre').textContent === 'Essai_1');
      if (await pg.locator('#liens a').count() !== 3) pb.push('joueur : trois profils attendus');
      await pg.click('#lire'); await pg.waitForSelector('#annonces article'); if (await pg.locator('#annonces article').count() !== 1) pb.push('joueur : une annonce attendue');
      if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`joueur ${nom} : déborde`);
      if (out) await pg.screenshot({ path: `${out}/joueur-${nom}.png` });
      await pg.click('[data-o="offres"]'); const t = await pg.innerText('#resultats'); if (!/Dépassée/.test(t) || /NaN|undefined/.test(t)) pb.push('joueur : offre mal affichée');
      await pg.evaluate(() => { location.hash = 'absent'; }); await pg.waitForFunction(() => document.getElementById('etat').textContent.startsWith('Aucun compte'), null, { timeout: 8000 }).catch(() => pb.push('joueur : pseudo inconnu mal signalé'));
      await pg.evaluate(() => { location.hash = '%3Cimg%3E'; }); await pg.waitForFunction(() => document.getElementById('etat').textContent.includes('pas valide'), null, { timeout: 8000 }).catch(() => pb.push('joueur : pseudo invalide accepté'));
    }
    if (p === 'metiers') {
      const voir = async quoi => { const t = await pg.innerText('main'); if (/NaN|undefined|Infinity|null|\[object/.test(t)) pb.push('metiers : valeur invalide, ' + quoi); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`metiers ${nom} : déborde, ` + quoi); };
      const achat = async () => +(await pg.innerText('.tuiles b')).replace(/\D/g, '');
      for (const m of ['farming', 'mining', 'fishing', 'foraging']) {
        await pg.click(`[data-metier="${m}"]`);
        const cibles = m === 'farming' ? [null] : await pg.$$eval('[data-k="cible"] option', l => l.map(o => o.value));
        for (const c of cibles) for (const [n, v] of [['1', '0'], ['20', '5M'], ['50', '']]) {
          if (c) await pg.selectOption('[data-k="cible"]', c); await pg.fill('[data-k="niveau"]', n); await pg.fill('[data-k="budget"]', v); await voir(`${m} ${c} ${n}`);
          if (v && await pg.locator('.tuiles').count() && await achat() > (parseFloat(v) * 1e6)) pb.push(`metiers : budget dépassé ${m} ${c} ${n}`);
        }
        if (out) await pg.screenshot({ path: `${out}/metiers-${m}-${nom}.png`, fullPage: true });
        if (await pg.locator('#shards tbody tr').count() < 8) pb.push('metiers : shards absentes ' + m); await pg.evaluate(() => document.querySelectorAll('#shards details').forEach(d => { d.open = true; })); await voir(m + ' shards'); if (await pg.locator('[data-shards]').count()) await pg.click('[data-shards]'); else await pg.locator('#shards h2').scrollIntoViewIfNeeded(); const haut = (await pg.locator('#shards h2').boundingBox()).y; if (haut < 0 || haut > pg.viewportSize().height) pb.push('metiers : bouton shards ' + m);
        await pg.click('[data-mode="niveau"]'); await voir(m + ' niveau'); await pg.fill('[data-k="niveau"]', '12'); await pg.fill('[data-k="but"]', '20'); await voir(m + ' 12 à 20');
        if (nom === 'tel' && await pg.locator('#res thead:visible').count() && (await pg.locator('#res thead').boundingBox()).height > 2) pb.push('metiers : titres de tableau visibles');
        if (await pg.locator('.m-phases [aria-current]').count() !== 1 || await pg.locator('#res table tr').count() < 4) pb.push('metiers : montée incomplète ' + m);
        if (out) await pg.screenshot({ path: `${out}/metiers-${m}-niveau-${nom}.png`, fullPage: true });
        await pg.click('[data-mode="stuff"]');
      }
      await pg.click('[data-mode="maxer"]');
      for (const m of ['farming', 'mining', 'fishing', 'foraging']) {
        await pg.click(`[data-metier="${m}"]`); const stats = await pg.$$eval('[data-mxs]', l => l.map(b => b.dataset.mxs));
        for (const s of stats.length ? stats : [null]) { if (s) await pg.click(`[data-mxs="${s}"]`); for (const c of await pg.$$eval('[data-mxc] option', l => l.map(o => o.value))) { await pg.selectOption('[data-mxc]', c); await pg.evaluate(() => document.querySelectorAll('.mx-groupe').forEach(d => { d.open = true; })); await voir(`maxer ${m} ${s} ${c}`); if (await pg.locator('.mx').count() < 3) pb.push(`maxer : liste vide ${m} ${s} ${c}`); } }
        if (out) await pg.screenshot({ path: `${out}/maxer-${m}-${nom}.png`, fullPage: true });
      }
      const sweep = () => pg.innerText('.tuiles b'); await pg.click('[data-mxs="sw"]'); await pg.selectOption('[data-mxc]', 'fig'); if (await sweep() !== '0') pb.push('maxer : départ différent de 0');
      await pg.check('[data-mx="helix"]'); await pg.fill('[data-mx="frenzy"]', '99'); await pg.press('[data-mx="frenzy"]', 'Tab'); if (await sweep() !== '90') pb.push('maxer : total faux, ' + await sweep());
      await pg.reload(); if (await sweep() !== '90') pb.push('maxer : progression perdue'); await pg.click('[data-mode="stuff"]');
      await pg.click('[data-metier="autres"]'); for (const a of await pg.$$eval('[data-autre]', l => l.map(b => b.dataset.autre))) { await pg.click(`[data-autre="${a}"]`); await voir(a); if (!/XP qu/.test(await pg.innerText('#res'))) pb.push('metiers : fiche vide ' + a); if (a === 'CARPENTRY' ? !/Aucune shard connue/.test(await pg.innerText('#shards')) : !await pg.locator('#shards tbody tr').count()) pb.push('metiers : shards ' + a); }
      if (out) await pg.screenshot({ path: `${out}/metiers-autres-${nom}.png`, fullPage: true });
      await pg.click('[data-metier="foraging"]'); await pg.fill('[data-k="niveau"]', '20'); await pg.fill('[data-k="budget"]', '20M'); await pg.locator('.d-lignes [data-p]').first().check(); if (!await pg.locator('.d-lignes [data-p]:checked').count()) pb.push('metiers : pièce possédée perdue');
      await pg.reload(); if (await pg.inputValue('[data-k="niveau"]') !== '20' || !await pg.locator('.d-lignes [data-p]:checked').count()) pb.push('metiers : réglages perdus');
      await pg.fill('[data-k="budget"]', 'abc'); if (!await pg.innerText('#err')) pb.push('metiers : budget invalide non signalé');
    }
    if (p === 'donjons') {
      const voir = async quoi => { const t = await pg.innerText('main'); if (/NaN|undefined|Infinity|null|\[object|@/.test(t)) pb.push('donjons : valeur invalide, ' + quoi); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.d-ligne')].some(e => e.scrollWidth > e.clientWidth + 1))) pb.push(`donjons ${nom} : déborde, ` + quoi); };
      const total = async () => +(await pg.innerText('#res .tuiles b')).replace(/\D/g, '');
      for (const c of await pg.$$eval('[data-classe]', l => l.map(b => b.dataset.classe))) { await pg.click(`[data-classe="${c}"]`); for (const e of await pg.$$eval('#etage option', l => l.map(o => o.value))) { await pg.selectOption('#etage', e); await voir(c + ' ' + e); if (await pg.locator('.d-ligne').count() < 6) pb.push(`donjons : lignes absentes ${c} ${e}`); } }
      await pg.click('[data-classe="berserk"]'); await pg.selectOption('#etage', 'F6'); await pg.fill('#budget', '15M'); if (await total() > 15e6) pb.push('donjons : budget dépassé');
      await pg.locator('.d-ligne [data-p]').first().check(); if (await total() > 15e6) pb.push('donjons : budget dépassé avec une pièce possédée');
      if (out) await pg.screenshot({ path: `${out}/donjons-f6-${nom}.png`, fullPage: true });
      await pg.reload(); if (!await pg.locator('.d-ligne [data-p]:checked').count() || await pg.inputValue('#etage') !== 'F6') pb.push('donjons : réglages perdus');
      await pg.click('[data-classe="archer"]'); for (const b of ['0', '3M', '40M']) for (const e of ['F1', 'F5', 'F7', 'M4']) { await pg.selectOption('#etage', e); await pg.fill('#budget', b); if (await total() > parseFloat(b) * 1e6) pb.push(`donjons : budget ${b} dépassé ${e}`); }
      await pg.fill('#combat', '5'); await pg.selectOption('#etage', 'F1'); if (/Superior/.test(await pg.innerText('[data-ligne="armure"] .d-titre'))) pb.push('donjons : niveau de Combat ignoré');
      const set = async () => { await pg.waitForFunction(() => !/en cours/.test(document.getElementById('res').textContent), null, { timeout: 20000 }); };
      await pg.fill('#combat', ''); await pg.click('[data-mode="calcul"]');
      for (const [c, e, b] of [['berserk', 'F6', '15M'], ['mage', 'F7', '900M'], ['tank', 'M4', '200M'], ['archer', 'F1', '3M'], ['healer', 'E', '500k']]) {
        await pg.fill('#budget', b); await pg.selectOption('#etage', e); await pg.click(`[data-classe="${c}"]`); await set(); await voir('set ' + c + ' ' + e);
        if (await pg.locator('[data-but]').count() !== 3) { pb.push(`donjons : pas de set ${c} ${e}`); continue; }
        for (const k of ['degats', 'survie', 'equilibre']) { await pg.click(`[data-but="${k}"]`); const t = await total(); if (!(t <= parseFloat(b) * (b.endsWith('k') ? 1e3 : 1e6))) pb.push(`donjons : set ${c} ${e} ${k} au-dessus du budget`); }
        if (out && c === 'berserk') await pg.screenshot({ path: `${out}/donjons-set-${nom}.png`, fullPage: true });
      }
      await pg.click('[data-mode="guides"]');
      // Coffres et étages : chaque étage, chaque score, puis retour au stuff.
      await pg.click('[data-partie="coffres"]');
      for (const e of ['F1', 'F4', 'F7', 'M1', 'M5', 'M7']) for (const s of ['300', '270', '0']) {
        await pg.selectOption('#etage', e); await pg.selectOption('#score', s); await voir(`coffres ${e} ${s}`);
        const n = await pg.locator('#p-autres .d-ligne').count(), v = e === 'M7' ? 6 : e === 'F7' ? s === '300' ? 6 : 5 : s === '300' && e === 'M5' ? 6 : s === '0' ? 3 : 5;
        if (n !== v) pb.push(`donjons : ${n} coffres au lieu de ${v}, ${e} score ${s}`);
      }
      await pg.selectOption('#score', '300'); await pg.selectOption('#butin', 'NECRON_HANDLE'); if (!/Master 7/.test(await pg.innerText('#p-autres'))) pb.push('donjons : objet recherché absent');
      await pg.fill('#duree', '6'); if (!/Gain par heure/.test(await pg.innerText('#p-autres'))) pb.push('donjons : gain par heure absent');
      await pg.click('[data-etage="F6"]'); if (await pg.inputValue('#etage') !== 'F6') pb.push('donjons : étage non suivi');
      await pg.click('[data-partie="etages"]');
      for (const e of await pg.$$eval('#etage option', l => l.map(o => o.value))) { await pg.selectOption('#etage', e); await voir('fiche ' + e); if (e !== 'E' && await pg.locator('.e-phases li').count() < 2) pb.push('donjons : fiche vide ' + e); }
      await pg.click('#parties [data-partie="stuff"]'); if (!await pg.isVisible('#res')) pb.push('donjons : stuff masqué');
      await pg.fill('#budget', 'abc'); if (!await pg.innerText('#err')) pb.push('donjons : budget invalide non signalé');
    }
    if (p === 'legal') {
      await pg.evaluate(() => localStorage.setItem('carnet.fairy', '["a","b"]')); const dl = pg.waitForEvent('download'); await pg.click('#sauver'); const fic = await (await dl).path(), copie = require('fs').readFileSync(fic, 'utf8');
      await pg.evaluate(() => localStorage.setItem('carnet.fairy', '["c"]')); await pg.setInputFiles('#s-fichier', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(copie) }); await pg.waitForSelector('#s-choix:not([hidden])');
      if (!/2 fairy souls/.test(await pg.innerText('#s-etat'))) pb.push('legal : contenu de la sauvegarde non dit'); await pg.click('#s-ajouter'); if (await pg.evaluate(() => JSON.parse(localStorage.getItem('carnet.fairy')).length) !== 3) pb.push('legal : ajout raté');
      await pg.click('details summary'); await pg.fill('#s-texte', copie); await pg.click('#s-lire'); await pg.click('#s-remplacer'); if (await pg.evaluate(() => localStorage.getItem('carnet.fairy')) !== '["a","b"]') pb.push('legal : remplacement raté');
      await pg.fill('#s-texte', 'abc'); await pg.click('#s-lire'); if (await pg.isVisible('#s-choix') || !await pg.locator('#s-etat.alerte').count()) pb.push('legal : fichier illisible accepté');
      await pg.evaluate(() => { localStorage.setItem('carnet.essai', '1'); localStorage.setItem('autre', '1'); });
      await pg.click('#effacer'); await pg.click('#non'); if (await pg.evaluate(() => localStorage.getItem('carnet.essai')) !== '1') pb.push('legal : effacé sans confirmation');
      await pg.click('#effacer'); await pg.click('#oui'); await pg.waitForFunction(() => document.getElementById('etat').textContent.includes('effacées'), null, { timeout: 5000 }).catch(() => pb.push('legal : effacement sans réponse'));
      if (await pg.evaluate(() => localStorage.getItem('carnet.essai') || !localStorage.getItem('autre'))) pb.push('legal : mauvais effacement');
    }
    if (p === 'argent') {
      await pg.waitForSelector('#res [data-t]');
      if (await pg.locator('#res [data-t]').count() > 45) pb.push('argent : liste non raccourcie'); await pg.evaluate(() => { let b; while (b = document.querySelector('[data-plus]')) b.click(); }); if (await pg.locator('#res [data-t]').count() < 190) pb.push('argent : tâches manquantes');
      await pg.click('[data-t="zombie-5"]'); await pg.fill('#rythme', '7'); await pg.press('#rythme', 'Enter');
      if (out) await pg.screenshot({ path: `${out}/argent-fiche-${nom}.png` });
      if (!(await pg.innerText('.f-tete + .tuiles')).includes('Ton rythme')) pb.push('argent : rythme ignoré');
      await pg.click('[data-fermer]'); await pg.click('[data-t="f7"]'); await pg.click('[data-chrono]'); await pg.click('[data-chrono]');
      await pg.fill('#m-min', '30'); await pg.fill('#m-coins', '1M'); await pg.click('#f-mesure [type=submit]');
      if (!/2\sM/.test(await pg.innerText('.f-tete + .tuiles'))) pb.push('argent : session mal comptée');
      if (/NaN|undefined|Infinity/.test(await pg.innerText('#fiche'))) pb.push('argent : fiche invalide');
      await pg.click('[data-fermer]'); await pg.fill('#q', 'kuudra'); if (await pg.locator('#res [data-t]').count() !== 5) pb.push('argent : recherche cassée');
      await pg.click('#reglages summary'); await pg.fill('#vitesse', ''); if (!(await pg.innerText('#err')).includes('Mining Speed')) pb.push('argent : erreur muette');
      await pg.fill('#vitesse', '3000'); await pg.fill('#q', '');
      for (const i of await pg.$$eval('#res [data-t]', l => l.map(b => b.dataset.t))) { await pg.evaluate(k => document.querySelector(`[data-t="${k}"]`).click(), i); const x = await pg.innerText('#fiche'); if (/NaN|undefined|Infinity/.test(x)) pb.push('argent : fiche ' + i); await pg.evaluate(() => document.getElementById('fiche').close()); }
    }
    if (p === 'fairy-souls') { for (const x of ['#options', 'details:has(> #liste)', 'details:has(> #hors)']) await pg.click(x + ' > summary');
      await pg.locator('.vers[data-w="/warp castle"]').focus(); await pg.keyboard.press('Enter'); await pg.waitForSelector('#warp .moyens', { timeout: 20000 }).catch(() => pb.push('carte : prix du warp absents'));
      if (!/Lonely Philosopher/.test(await pg.innerText('#warp'))) pb.push('carte : moyen du warp absent');
      if (out) await pg.locator('#warp').screenshot({ path: `${out}/warp-${nom}.png` });
      if (await pg.evaluate(() => [...document.querySelectorAll('#warp .moyens li')].some(l => l.scrollWidth > l.clientWidth + 1))) pb.push('carte : prix du warp qui déborde');
      await pg.click('#warp input'); if (await pg.locator('.vers[data-w="/warp castle"] .ferme').count()) pb.push('carte : warp débloqué non pris en compte'); await pg.click('#warp [data-ferme]');

      await pg.click('#b-voir'); if (!(await pg.innerText('#fiche')).includes('Chemin depuis')) pb.push('fairy : chemin absent');
      await pg.waitForFunction(() => document.getElementById('p-texte').textContent.includes('carte'), null, { timeout: 20000 }).catch(() => pb.push('fairy : image absente'));
      await pg.click('details:has(#b-mod) summary'); await pg.click('#b-mod'); await pg.waitForFunction(() => /Copi/.test(document.getElementById('b-mod').textContent)); if (!/81 fairy souls en rose/.test(await pg.innerText('#mod-dit'))) pb.push('fairy : parcours Skyblocker ' + await pg.innerText('#mod-dit'));
      await pg.click('#b-trajet'); await pg.waitForFunction(() => /Copi/.test(document.getElementById('b-trajet').textContent));
      if (!(await pg.getAttribute('#fiche .video a', 'href')).startsWith('https://www.youtube.com/')) pb.push('fairy : lien vidéo absent');
      await pg.click('#b-ok'); if (!(await pg.innerText('#c-ile')).startsWith('1/')) pb.push('fairy : progression non comptée');
      await pg.reload(); if (!(await pg.innerText('#c-ile')).startsWith('1/')) pb.push('fairy : progression perdue');
      // Tournées, saisie rapide, récompenses et fairy souls hors de la carte.
      for (const x of ['#options', 'details:has(> #liste)', 'details:has(> #hors)']) await pg.click(x + ' > summary');
      await pg.click('#v2');
      const compte = async () => (await pg.innerText('#c-tot')).split('/').map(Number), [c0, tout] = await compte(); if (tout !== 295 || c0 !== 1) pb.push('fairy : total ' + tout);
      await pg.click('#tout'); if ((await compte())[0] !== 81) pb.push('fairy : île entière'); await pg.click('#annuler'); if ((await compte())[0] !== c0) pb.push('fairy : annuler une île entière');
      await pg.click('#lot summary'); await pg.fill('#numeros', '1-12, 15'); await pg.press('#numeros', 'Enter'); const c1 = (await compte())[0]; if (c1 < 13 || c1 > 14) pb.push('fairy : saisie rapide ' + c1);
      if (!/2 échanges/.test(await pg.innerText('#tia'))) pb.push('fairy : échanges mal comptés'); await pg.fill('#echanges', '2'); if (!/Rien/.test(await pg.innerText('#tia'))) pb.push('fairy : échanges déjà faits ignorés');
      await pg.fill('#numeros', '1-999'); await pg.press('#numeros', 'Enter'); if ((await compte())[0] !== c1 || !/s'arrête/.test(await pg.innerText('#rapide-dit'))) pb.push('fairy : numéro hors de l\'île accepté');
      await pg.fill('#numeros', '1-12, 15'); await pg.click('#retirer'); if ((await compte())[0] >= c1) pb.push('fairy : décocher cassé'); await pg.click('#annuler'); if ((await compte())[0] !== c1) pb.push('fairy : annuler cassé');
      await pg.click('[data-x="x:rift"]'); if ((await compte())[0] !== c1 + 1) pb.push('fairy : hors carte non comptée'); await pg.click('[data-x="x:rift"]');
      const t100 = await pg.innerText('#tournees'); await pg.fill('#speed', '400'); if (await pg.innerText('#tournees') === t100) pb.push('fairy : Speed sans effet');
      const n0 = await pg.locator('#tournees li').count(); await pg.click('#tournees [data-tour=""]'); if (await pg.locator('#tournees li').count() <= n0) pb.push('fairy : tournées non dépliées');
      await pg.click('[data-tour="winter"]'); if (await pg.inputValue('#ile') !== 'winter' || !/Où|Terry|toit|sapin|colline/.test(await pg.innerText('#fiche'))) pb.push('fairy : tournée non lancée');
      for (const quoi of ['main']) if (/NaN|undefined|Infinity|null/.test(await pg.innerText(quoi))) pb.push('fairy : valeur invalide'); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('fairy : déborde');
      await pg.fill('#speed', ''); await pg.click('#tous'); await pg.selectOption('#ile', 'hub'); await pg.click('#v3');
      // Relief 3D : bouton par défaut, îles non vides, rotation, choix par clic, puis retour au plan.
      if (await pg.getAttribute('#v3', 'aria-pressed') !== 'true') pb.push('fairy : relief absent');
      for (const i of await pg.$$eval('#ile option', l => l.map(o => o.value))) { await pg.selectOption('#ile', i); if (await pg.evaluate(() => { Carte3D.finir(); return Carte3D.etat().triangles; }) < 5000) pb.push('fairy : relief vide ' + i); }
      await pg.selectOption('#ile', 'mining_2'); await pg.evaluate(() => Carte3D.finir()); await pg.click('#nord'); if (await pg.evaluate(() => Carte3D.etat().yaw) !== 0) pb.push('fairy : nord cassé');
      const autre = pg.locator('.soul:not(.active)').last(), id = await autre.getAttribute('data-s'); await autre.click(); if (await pg.getAttribute('.soul.active', 'data-s') !== id) pb.push('fairy : choix en relief cassé');
      const xyz = (await pg.textContent('.bulle')).replace(/[^\d-]+/g, ' ').trim(); if (id !== 'mining_2:' + xyz.split(' ').join(',')) pb.push('fairy : coordonnées sur la carte ' + xyz);
      if (await pg.locator('.soul').count() !== 1 || await pg.locator('.portail').count()) pb.push('fairy : autres points encore visibles');
      await pg.click('#pas-0'); if (await pg.getAttribute('#pas-0', 'aria-pressed') !== 'true') pb.push('fairy : étape cassée');
      await pg.click('#tous'); if (await pg.locator('.soul').count() !== 22) pb.push('fairy : points non rétablis');
      if (!(await pg.innerText('#etages')).includes('Lapis Quarry')) pb.push('fairy : étages absents');
      await pg.selectOption('#ile', 'hub'); await pg.click('#v2');
      await pg.click('#plus'); if (!await pg.evaluate(() => { const d = document.getElementById('defile'), a = document.querySelector('.soul.active').getBoundingClientRect(), c = d.getBoundingClientRect(); return d.scrollWidth > d.clientWidth * 1.9 && a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top; })) pb.push('fairy : zoom ou suivi cassé');
      for (const i of await pg.$$eval('#ile option', l => l.map(o => o.value))) await pg.selectOption('#ile', i);
    }
    if (p === 'quetes') {
      const total = async () => (await pg.innerText('#c-tot')).split('/').map(Number);
      const [a0, tot] = await total();
      for (const d of await pg.$$eval('#dom option', l => l.map(o => o.value))) {
        await pg.selectOption('#dom', d);
        if (/NaN|undefined|null/.test(await pg.innerText('main'))) pb.push('quêtes ' + d);
        if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('quêtes ' + d + ' déborde');
      }
      // Chapitres finis en un clic, avec ceux d'avant, puis annulés.
      await pg.selectOption('#dom', 'minage'); const c0 = (await total())[0]; await pg.click('[data-fini="deep-caverns-4"]'); const c1 = (await total())[0];
      if (c1 - c0 !== await pg.locator('[id^="deep-caverns-"] [data-k]').count()) pb.push('quêtes : chapitres en un clic, ' + (c1 - c0));
      if (out) await pg.screenshot({ path: `${out}/chapitres-${nom}.png`, fullPage: true });
      await pg.click('[data-annuler]'); if ((await total())[0] !== c0) pb.push('quêtes : annulation des chapitres');
      await pg.selectOption('#dom', 'debuts'); await pg.fill('#q', 'better pickaxe');
      const pioche = await pg.innerText('#res');
      for (const x of ['Thomas Pickson Jr.', 'X -4, Y 68, Z -265', '25 coins']) if (!pioche.includes(x)) pb.push('Better Pickaxe : ' + x);
      if (!/fairy-souls\.html#mining_1\/@/.test(await pg.getAttribute('#res a.xyz', 'href'))) pb.push('quêtes : coordonnées sans lien vers la carte');
      if (out) await pg.screenshot({ path: `${out}/pioche-${nom}.png`, fullPage: true });
      await pg.fill('#q', '');
      await pg.selectOption('#dom', 'foraging'); await pg.check('[data-k="j:foraging-tutorial"]');
      if ((await total())[0] !== a0 + 1) pb.push('quêtes : progression non comptée');
      if (!(await pg.innerText('#suiv')).includes('Into the Woods')) pb.push('quêtes : la suivante ne suit pas');
      await pg.click('#suiv a'); if (!await pg.waitForSelector('#into-the-woods details[open]', { timeout: 3000 }).catch(() => null)) pb.push('quêtes : lien vers la quête');
      if (out) await pg.screenshot({ path: `${out}/quetes-detail-${nom}.png` });
      await pg.fill('#q', 'ryan'); if (!await pg.$('#the-campfire-cult')) pb.push('quêtes : recherche');
      await pg.reload(); if ((await total())[0] !== a0 + 1 || tot < 350) pb.push('quêtes : progression perdue');
    }
    if (p === 'quetes') {
      const voir = async quoi => { const t = await pg.innerText('main'); if (/NaN|undefined|Infinity|null|\[object/.test(t)) pb.push('quêtes : valeur invalide, ' + quoi); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('quêtes : déborde, ' + quoi); };
      const cliche = async n => { if (out) await pg.screenshot({ path: `${out}/${n}-${nom}.png` }); };
      await pg.fill('#q', 'helpful miner'); if (!/Supprimée du jeu/.test(await pg.textContent('#res'))) pb.push('quêtes : quête retirée non signalée'); await pg.fill('#q', '');
      await pg.click('[data-partie="slayers"]'); await voir('slayers'); await cliche('slayers');
      for (const s of await pg.$$eval('[data-slayer]', l => l.map(b => b.dataset.slayer))) { await pg.click(`[data-slayer="${s}"]`); await voir('slayer ' + s); }
      await pg.click('[data-slayer="zombie"]'); await pg.fill('#s-xp', '100000'); await pg.selectOption('#s-but', '9');
      if (!/600/.test(await pg.innerText('#s-res tbody tr:nth-child(5)'))) pb.push('quêtes : nombre de boss'); await voir('slayer calculé');
      await pg.fill('#s-xp', ''); if (!/nombre entier/.test(await pg.innerText('#s-res'))) pb.push('quêtes : XP invalide muette');
      // Un contact Abiphone : la carte s'ouvre sur lui, et le retour ramène à lui.
      await pg.click('[data-partie="echanges"]'); await pg.click('#c-maxwell a.xyz, [id$="maxwell"] a.xyz'); await pg.waitForURL(/fairy-souls\.html#hub\/@/); if (!await pg.waitForFunction(() => /Maxwell/.test(document.querySelector('#fiche h2')?.textContent) && /Warp/.test(document.getElementById('fiche').textContent), null, { timeout: 20000 }).catch(() => null)) pb.push('quêtes : contact absent de la carte');
      await cliche('contact-carte'); await pg.goBack(); if (!await pg.waitForFunction(() => { const e = document.querySelector('[id$="maxwell"]')?.getBoundingClientRect(); return e && e.top >= 0 && e.top < innerHeight; }, null, { timeout: 8000 }).catch(() => null)) pb.push('quêtes : retour de la carte perdu'); await cliche('contacts-retour');
      await pg.click('[data-partie="jour"]'); await voir('factions'); await cliche('factions');
      for (const c of ['Mage', 'Barbarian']) { await pg.selectOption('#f-camp', c); for (const r of ['0', '6999', '20000']) { await pg.fill('#f-rep', r); await voir('réputation ' + r); } }
      await pg.$$eval('#f-res details', l => l.forEach(d => { d.open = true; })); await voir('factions dépliées');
      await pg.check('[data-j="pomtair"]'); await pg.reload(); if (!await pg.isChecked('[data-j="pomtair"]')) pb.push('quêtes : tâche du jour perdue');
      await pg.click('[data-raz]'); if (await pg.isChecked('[data-j="pomtair"]')) pb.push('quêtes : liste non décochée');
      await pg.click('[data-partie="echanges"]'); await voir('échanges'); await cliche('echanges');
      await pg.fill('#e-q', 'geo'); if (await pg.locator('[data-e="a-geo"]').count() !== 1) pb.push('quêtes : recherche de contact'); await pg.check('[data-e="a-geo"]'); await pg.fill('#e-q', '');
      if (!/1 sur 68/.test(await pg.innerText('#e-res .tuiles'))) pb.push('quêtes : contact non compté');
      await pg.selectOption('#e-tri', 'ile'); await voir('échanges par île');
      await pg.goto(pg.url().split('#')[0] + '#echanges/a-kat'); if (!await pg.waitForSelector('#a-kat.visee', { timeout: 3000 }).catch(() => null)) pb.push('quêtes : lien vers un contact');
      await pg.goto(pg.url().split('#')[0] + '#slayers/blaze'); if (!await pg.waitForSelector('[data-slayer="blaze"][aria-pressed="true"]', { timeout: 3000 }).catch(() => null)) pb.push('quêtes : lien vers un slayer');
    }
    if (p === 'arbres') {
      if (!/4\s?023\s?088[\s\S]*13\s?476\s?732[\s\S]*7\s?705\s?857/.test(await pg.innerText('.ar-poudres')) || !/depuis zéro/.test(await pg.innerText('#finir'))) pb.push('arbres : poudre à gagner');
      const voir = async quoi => { const t = await pg.innerText('body'); if (/NaN|undefined|Infinity|null|\[object/.test(t)) pb.push('arbres : valeur invalide, ' + quoi); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('arbres : déborde, ' + quoi); };
      // Spécialisations : choisissables, sourcées, et un perk hors de portée est dit.
      await pg.selectOption('[data-k=palier]', '7'); await pg.selectOption('[data-k=but]', 'flint'); await pg.waitForTimeout(600); await voir('flint'); if (!/À vérifier en jeu[\s\S]*Flint Shovel[\s\S]*Sources, lues le 30 décembre 2026/.test(await pg.innerText('#res'))) pb.push('arbres : flint'); if (out) await pg.screenshot({ path: `${out}/arbres-flint-${nom}.png`, fullPage: true });
      await pg.selectOption('[data-k=but]', 'forge'); await pg.waitForTimeout(600); await voir('forge'); if (!/niveau 20 sur 20/.test(await pg.getAttribute('.ar-case[data-p=quick_forge]', 'aria-label'))) pb.push('arbres : forge'); if (out) await pg.screenshot({ path: `${out}/arbres-forge-${nom}.png`, fullPage: true });
      await pg.selectOption('[data-k=palier]', '2'); await pg.waitForTimeout(600); if (!/Quick Forge s’ouvre au palier 3, tu es au 2/.test(await pg.innerText('#res')) || !/emplacement de forge de plus/.test(await pg.innerText('#suite'))) pb.push('arbres : forge hors de portée');
      await pg.selectOption('[data-k=palier]', '7'); await pg.selectOption('[data-k=but]', 'gemmes'); await pg.fill('[data-m=mithril]', '500k'); await pg.fill('[data-m=gemme]', '500k'); await pg.waitForTimeout(900); await voir('gemmes'); if (!/Mithril Powder : 4\d\d/.test(await pg.innerText('#res'))) pb.push('arbres : budget'); if (!/Au palier 8/.test(await pg.innerText('#suite'))) pb.push('arbres : palier suivant');
      // Un perk exigé et noté comme possédé, puis un perk refusé.
      await pg.click('.ar-case[data-p=quick_forge]'); await pg.fill('#f-moi', '5'); await pg.selectOption('#f-choix', 'oui'); await pg.click('#f-ok'); await pg.waitForTimeout(300); if (!/niveau 20 sur 20.*toujours pris/.test(await pg.getAttribute('.ar-case[data-p=quick_forge]', 'aria-label'))) pb.push('arbres : perk exigé');
      await pg.click('.ar-case[data-p=gem_lover]'); await pg.selectOption('#f-choix', 'non'); await pg.click('#f-ok'); await pg.waitForTimeout(300); if (!/pas pris.*jamais pris/.test(await pg.getAttribute('.ar-case[data-p=gem_lover]', 'aria-label'))) pb.push('arbres : perk refusé');
      if (!/Ce qui change/.test(await pg.innerText('#res'))) pb.push('arbres : écart'); if (out) await pg.screenshot({ path: `${out}/arbres-${nom}.png`, fullPage: true });
      await pg.click('[data-vue=moi]'); await voir('mon arbre'); if (await pg.locator('.ar-case.pris:not(.coeur)').count() !== 1) pb.push('arbres : mon arbre'); await pg.reload(); await pg.waitForTimeout(500); if (await pg.inputValue('[data-m=mithril]') !== '500k') pb.push('arbres : réglages perdus');
      await pg.fill('[data-m=mithril]', 'zz'); await pg.waitForTimeout(300); if (!/illisible/.test(await pg.innerText('#form'))) pb.push('arbres : montant illisible'); await pg.click('[data-partie=hotf]'); await pg.waitForTimeout(600); await voir('hotf'); if (await pg.isVisible('#finir')) pb.push('arbres : poudre du HotM sur le HotF'); await pg.selectOption('[data-k=palier]', '1'); await pg.waitForTimeout(300); await voir('palier 1');
    }
    if (p === 'minions') {
      const voir = async quoi => { const t = await pg.innerText('body'); if (/NaN|undefined|Infinity|null|\[object/.test(t)) pb.push('minions : valeur invalide, ' + quoi); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('minions : déborde, ' + quoi); };
      for (const m of ['FLOWER', 'VAMPIRE', 'COD', 'WHEAT']) { await pg.selectOption('#mi', m); await voir(m); }
      await pg.selectOption('#a', '12'); if (!/chez Tony/.test(await pg.innerText('#res'))) pb.push('minions : niveau XII sans PNJ');
      await pg.click('[data-partie="gains"]'); await voir('gains');
      const n = await pg.locator('[data-m]').count(); if (n < 60) pb.push('minions : ' + n + ' gains');
      for (const c of await pg.$$eval('#g-carburant option', l => l.map(o => o.value))) { await pg.selectOption('#g-carburant', c); await voir('carburant ' + c); }
      for (const a of await pg.$$eval('#g-am1 option', l => l.map(o => o.value))) { await pg.selectOption('#g-am1', a); await voir('amélioration ' + a); }
      await pg.selectOption('#g-am1', 'DIAMOND_SPREADING'); if (!/qu'une fois/.test(await pg.innerText('#g-err'))) pb.push('minions : double amélioration muette');
      await pg.selectOption('#g-am1', ''); await pg.selectOption('#g-niveau', '1');
      for (const m of await pg.$$eval('[data-m]', l => l.map(b => b.dataset.m))) { await pg.click(`[data-m="${m}"]`); await voir('fiche ' + m); await pg.click('[data-fermer]'); }
      await pg.fill('#g-nb', '0'); if (!await pg.innerText('#g-err')) pb.push('minions : nombre invalide muet'); await pg.fill('#g-nb', '1');
      await pg.click('[data-partie="choix"]'); const remplir = async (i, x) => { await pg.fill(i, x); await pg.waitForTimeout(600); }, err = () => pg.innerText('#m-err'), carte = n => pg.innerText(`.mc-4 > .mc:nth-child(${n})`);
      if (!/Indique ton nombre/.test(await err()) || await pg.locator('.mc').count()) pb.push('minions : choix sans emplacement'); if (!await pg.isDisabled('#m-auto')) pb.push('minions : remplissage automatique sans données');
      await remplir('#m-total', '10'); await voir('choix'); if (await pg.locator('.mc').count() !== 4 || !/Saisis ton argent/.test(await carte(4))) pb.push('minions : quatre choix, budget absent');
      for (const [i, x, r] of [['#m-pris', '10', /occupés/], ['#m-pris', '-1', /occupés/], ['#m-total', '0', /1 à 33/], ['#m-autre', 'zz', /illisible/], ['#m-taxe', '99', /Taxe/]]) { const a = await pg.inputValue(i); await remplir(i, x); if (!r.test(await err()) || await pg.locator('.mc').count()) pb.push(`minions : ${i} ${x} accepté`); await remplir(i, a); }
      await remplir('#m-bourse', '100'); if (!/Il te manque/.test(await carte(4))) pb.push('minions : budget trop petit muet'); await remplir('#m-banque', '5M'); await pg.selectOption('#m-carburant', 'tous'); await pg.waitForTimeout(600); await pg.evaluate(() => document.querySelectorAll('#p-choix details').forEach(d => { d.open = true; })); await voir('choix ouvert'); if (/Il te manque/.test(await carte(4)) || !/Remboursé en/.test(await carte(4))) pb.push('minions : budget');
      await pg.click('#m-ajout'); await pg.selectOption('[data-k=code]', 'SNOW'); await pg.selectOption('[data-k=t]', '11'); await pg.waitForTimeout(600); if (!/Snow XI/.test(await carte(2))) pb.push('minions : réserve ignorée'); await pg.click('[data-oter]');
      await pg.evaluate(() => { localStorage['carnet.profil'] = JSON.stringify({ t: 1e12, r: { bourse: 1234, banque: null, manque: [], niveaux: {} } }); localStorage['carnet.minions-faits'] = '{"WHEAT":11}'; }); await pg.reload(); await pg.waitForTimeout(300); if (await pg.inputValue('#m-bourse') !== '100') pb.push('minions : saisie à la main écrasée');
      await pg.click('#m-auto'); await pg.waitForTimeout(300); if (!/1.?234/.test(await pg.inputValue('#m-bourse')) || await pg.inputValue('#m-total') !== '6' || !/Absent de ton profil : banque/.test(await pg.innerText('#m-source'))) pb.push('minions : remplissage automatique'); await voir('choix automatique');
      await pg.click('.mc [data-cout] >> nth=0'); if (!await pg.isVisible('#res')) pb.push('minions : lien du choix vers le coût'); await pg.fill('#nb', '1');
      await pg.evaluate(() => { for (const k of ['profil', 'minions-faits', 'minions-choix']) localStorage.removeItem('carnet.' + k); }); await pg.reload(); await pg.waitForTimeout(300); await pg.selectOption('#a', '12').catch(() => {});
      await pg.click('[data-partie="places"]'); await voir('emplacements');
      if (/Snow|Flower/.test(await pg.innerText('#e-res'))) pb.push('minions : Snow proposé sans niveau I');
      await pg.click('[data-fait]'); if (!/6/.test(await pg.innerText('#e-res .tuiles div:nth-child(2) b'))) pb.push('minions : emplacement non gagné');
      await pg.reload(); if (!/5/.test(await pg.innerText('#e-res .tuiles b >> nth=0'))) pb.push('minions : niveaux perdus');
      for (const t of ['4', '11']) { await pg.selectOption('#e-tous', t); await voir('tous ' + t); }
      await pg.check('#e-xii'); await voir('niveaux XII'); await pg.selectOption('#e-tous', '3');
      await pg.click('#e-res [data-cout] >> nth=0'); if (!await pg.isVisible('#res') || await pg.inputValue('#de') !== '3') pb.push('minions : lien vers le coût cassé');
    }
    if (p === 'objet') {
      const saine = async quoi => { const t = await pg.innerText('main'); if (/NaN|undefined|Infinity|null/.test(t)) pb.push(`objet ${nom} ${quoi} : valeur invalide`); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`objet ${nom} ${quoi} : déborde`); };
      if (!(await pg.innerText('#titre')).includes('Emerald')) pb.push('objet : Emerald attendu par défaut');
      await pg.click('[data-p="4"]'); if (await pg.locator('#graphe path').count() !== 2) pb.push('objet : deux courbes attendues');
      await pg.hover('#graphe svg'); if (!/coins/.test(await pg.innerText('.bulle-g'))) pb.push('objet : bulle absente');
      if (out) await pg.screenshot({ path: `${out}/objet-graphe-${nom}.png`, fullPage: true });
      await pg.click('[data-s="vente"]'); if (await pg.locator('#graphe path').count() !== 1) pb.push('objet : courbe non masquée'); await saine('bazar');
      for (const k of [0, 1, 2, 3]) { await pg.click(`[data-p="${k}"]`); await saine('période ' + k); }
      await pg.fill('#cherche', 'hyperion'); await pg.click('#trouves a[data-type="objet"]'); await pg.waitForFunction(() => document.getElementById('titre').textContent.includes('Hyperion') && document.getElementById('actuel').textContent.includes('Annonce')); await saine('hôtel des ventes');
      // Recette sous le prix, trouvée depuis la recherche ; objet fabricable mais pas en vente.
      await pg.fill('#cherche', 'medium fishing net'); await pg.click('#trouves a[data-type="objet"]'); await pg.waitForFunction(() => document.getElementById('titre').textContent.includes('Medium Fishing Net') && document.querySelectorAll('#fabriquer .grille3 .case').length === 9); if (!/Sea Lumies V/.test(await pg.innerText('#fabriquer'))) pb.push('objet : condition de la recette absente'); { const tx = await pg.innerText('#fabriquer .ingr'); if (!/32 ×[\s\S]*Sturdy Bone[\s\S]*16 dans chacune des 2 cases/.test(tx) || !/À fabriquer avant/.test(await pg.innerText('#fabriquer'))) pb.push('objet : ingrédients ou étapes absents'); }
      await pg.click('#obtenir summary'); await pg.waitForSelector('#o-moyens h3'); if (await pg.locator('#o-moyens .grille3').count()) pb.push('objet : recette en double'); { const [a, b] = await pg.evaluate(() => [[...document.querySelectorAll('#fabriquer .recette *')].find(x => !x.children.length && /coins/.test(x.textContent))?.textContent.replace(/\D/g, ''), [...document.querySelectorAll('#o-moyens li')].find(x => x.textContent.startsWith('Fabrication'))?.querySelector(':scope > b').textContent.replace(/\D/g, '')]); if (!a || a !== b) pb.push(`objet ${nom} : coûts de craft différents (${a}, ${b})`); } await saine('recette'); if (out) await pg.screenshot({ path: `${out}/objet-recette-${nom}.png`, fullPage: true });
      await pg.fill('#cherche', 'abysmal lasso'); await pg.click('#trouves a[data-type="objet"]'); await pg.waitForFunction(() => document.getElementById('titre').textContent.includes('Abysmal Lasso') && document.querySelector('#fabriquer .recette')); await saine('pas en vente');
      // Voies d'évolution : sur la page d'un drill seulement.
      if (await pg.innerText('#evolution')) pb.push('objet : évolution montrée hors des drills');
      for (const [i, n] of [['TITANIUM_DRILL_2', 5], ['DIVAN_DRILL', 5], ['MITHRIL_DRILL_1', 2]]) { await pg.evaluate(x => { location.hash = x; }, i); await pg.waitForFunction(k => document.querySelectorAll('#evolution > ol li').length === k, n); await pg.click('#evolution summary'); await saine('évolution ' + i); if (out) await pg.screenshot({ path: `${out}/objet-evolution-${i}-${nom}.png` }); }
      await pg.goto('about:blank'); await pg.goto('file://' + path.resolve(__dirname, '../fr', 'objet.html') + '#N_EXISTE_PAS'); await pg.waitForFunction(() => document.getElementById('graphe').textContent); await saine('inconnu');
    }
    if (p === 'flips') {
      const ids = await pg.$$eval('#cartes a', l => l.map(a => a.getAttribute('href').slice(1)));
      const liens = await pg.$$eval('#conseils a', l => l.map(a => a.getAttribute('href'))), morts = liens.filter(h => h[0] === '#' && !ids.includes(h.slice(1).split('/')[0]));
      if (liens.length < 15 || morts.length) pb.push('flips : liens de conseils ' + morts);
      for (const h of liens.filter(x => x.startsWith('#guides/'))) { await pg.click(`#conseils a[href="${h}"]`); await pg.waitForFunction(i => document.activeElement?.id === i, 'g-' + h.split('/')[1], { timeout: 4000 }).catch(() => pb.push('guide introuvable : ' + h)); await pg.goBack(); await pg.waitForFunction(() => !document.getElementById('accueil').hidden); }
      if (out) await pg.screenshot({ path: `${out}/hub-${nom}.png`, fullPage: true });
      if (ids.length !== 19) pb.push('flips : ' + ids.length + ' méthodes');
      for (const i of ids) {
        await pg.click(`#cartes a[href="#${i}"]`); await pg.waitForFunction(() => document.getElementById('accueil').hidden && (document.getElementById('res').innerHTML || !document.getElementById('ah').hidden));
        const t = await pg.innerText('main');
        if (/NaN|undefined|Infinity|null|\[object/.test(t)) pb.push(`flips ${i} : valeur invalide`);
        if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`flips ${i} : déborde`);
        if (i === 'maire') {
          const t = await pg.innerText('#res'); if (!/Calendrier de l'élection/.test(t) || /NaN|undefined|null|Invalid/.test(t)) pb.push('maire : contenu invalide');
          if (await pg.locator('#m-choix').count()) { await pg.selectOption('#m-choix', { index: 1 }); if (await pg.$eval('#m-choix', s => s.selectedIndex) !== 1) pb.push('maire : choix perdu'); }
          if (await pg.locator('#m-flips .objet', { hasText: 'Ministre possible' }).filter({ hasText: 'SLASHED' }).count()) pb.push('maire : avantage impossible pour un ministre');
          if (out) await pg.screenshot({ path: `${out}/maire-${nom}.png`, fullPage: true });
        }
        if (i === 'ventes') {
          const l = () => pg.$$eval('#res .v-top tbody tr', l => l.map(r => r.innerText)); await pg.waitForSelector('#res .v-top tbody tr'); if ((await l()).length < 8) pb.push('ventes : lignes manquantes'); if (!/Vendues en 7 jours/.test(await pg.textContent('#res .v-top thead'))) pb.push('ventes : pas sur sept jours au départ');
          await pg.click('[data-lot="10000"]'); if (!/Vendre 10\s000/.test(await pg.textContent('#res .v-top thead'))) pb.push('ventes : quantité ignorée');
          for (const x of ['0', '-5', 'zz', '']) { await pg.fill('#v-lot', x); if (!/Quantité illisible/.test(await pg.innerText('#err')) || (await l()).some(r => /coins/.test(r))) pb.push('ventes : quantité invalide acceptée ' + x); }
          await pg.fill('#v-lot', '1000000000'); for (const r of await l()) if (!/Carnet insuffisant|Inconnu|coins/.test(r)) pb.push('ventes : carnet trop court non dit'); await pg.click('[data-lot="71680"]');
          await pg.selectOption('#v-tri', 'nombre'); await pg.fill('#q', 'umber'); if (!(await l()).every(r => /umber/i.test(r))) pb.push('ventes : recherche'); await pg.fill('#q', ''); await pg.selectOption('#v-tri', 'coins');
        }
        if (i === 'hdv') {
          await pg.waitForSelector('#a-cartes [data-a]', { timeout: 25000 }).catch(() => pb.push('hdv : aucune annonce'));
          await pg.click('#a-cartes li:last-child [data-a]'); if (!/Revente visée/.test(await pg.innerText('#a-detail'))) pb.push('hdv : détail absent');
          await pg.click('#a-comparer'); if (!await pg.locator('#a-detail .compare').count()) pb.push('hdv : comparaison absente');
          if (!await pg.isVisible('#a-bin') || !await pg.isVisible('#a-suivre')) pb.push('hdv : cases masquées');
          await pg.click('[data-volet="a-filtres"]'); await pg.fill('#a-non', 'a,e,i,o,u,y'); if (await pg.locator('#a-cartes [data-a]').count()) pb.push('hdv : filtre sans effet');
          if (out) await pg.screenshot({ path: `${out}/hdv-filtres-${nom}.png`, fullPage: true });
          await pg.click('#a-defaut'); if (!await pg.locator('#a-cartes [data-a]').count()) pb.push('hdv : réinitialisation sans effet');
          await pg.click('#a-marche'); if (!/En pause/.test(await pg.innerText('#a-etat'))) pb.push('hdv : pause sans effet');
          const t = await pg.innerText('#ah'); if (/NaN|undefined|Infinity|null/.test(t)) pb.push(`hdv ${nom} : valeur invalide`);
        }
        const lignes = () => pg.$$eval('#res tbody tr, #res .objet', l => l.length);
        // Budget et fusions se calculent par étapes : attendre la fin avant de compter.
        const fini = () => pg.waitForFunction(() => !document.querySelector('#res .calcul'), null, { timeout: 15000 }).catch(() => pb.push(`flips ${i} : calcul sans fin`)); await fini();
        if (!['guides', 'maire', 'recents', 'hdv'].includes(i) && !await lignes()) {
          // Le marché peut vider une liste filtrée : sans volume minimum ni tri de fiabilité, elle doit se remplir.
          const regler = v => pg.evaluate(v => { for (const [k, x] of Object.entries(v)) { const e = document.getElementById(k); if (e) { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); } } }, v), avant = await pg.evaluate(() => ({ vol: document.getElementById('vol')?.value, fiab: document.getElementById('fiab')?.value }));
          await regler({ vol: '0', fiab: '' }); await fini(); if (!await lignes()) pb.push(`flips ${i} : vide`); await regler(avant);
        }
        if (out) await pg.screenshot({ path: `${out}/flips-${i}-${nom}.png` });
        if (await pg.$('#res [data-k]')) {
          if (i !== 'recents' && !await pg.locator('#res .fiab').count()) pb.push(`flips ${i} : fiabilité absente`);
          await pg.click('#res [data-k]'); await pg.waitForSelector('#fiche[open]'); const d = await pg.innerText('#fiche');
          if (!/Gain potentiel/.test(d) || /NaN|undefined|Infinity|null|\[object/.test(d)) pb.push(`flips ${i} : détail invalide`);
          if (await pg.$eval('#fiche', e => e.scrollWidth > e.clientWidth)) pb.push(`flips ${i} : détail déborde`);
          if (out) await pg.screenshot({ path: `${out}/flips-${i}-detail-${nom}.png` });
          await pg.click('[data-fermer]'); await pg.waitForFunction(() => !location.hash.includes('/')); if (await pg.isVisible('#fiche')) pb.push(`flips ${i} : détail ne se ferme pas`);
        }
        await pg.goBack(); if (!await pg.isVisible('#accueil')) pb.push(`flips ${i} : retour cassé`);
      }
      // Selon ton budget : répartition dans le budget, détail avec la bonne quantité, retour, favoris.
      await pg.click('#cartes a[href="#budget"]'); await pg.fill('#budget', '20M'); const nombre = s => +s.replace(/[^\d]/g, '');
      const tuiles = await pg.$$eval('#res .tuiles b', l => l.map(b => b.textContent)); if (!(nombre(tuiles[1]) > 0 && nombre(tuiles[1]) <= 2e7)) pb.push('budget : mise ' + tuiles[1]);
      if (await pg.locator('#res .fiab.risque').count()) pb.push('budget : flip risqué proposé');
      for (const c of await pg.$$('[data-parmi]')) if (await c.getAttribute('data-parmi') !== 'bazar') await c.uncheck(); if (await pg.locator('#res dd', { hasText: 'Fusion' }).count()) pb.push('budget : méthode décochée encore là');
      for (const c of await pg.$$('[data-parmi]')) await c.check();
      const prem = pg.locator('.plan a').first(), vers = await prem.getAttribute('href'); await prem.click(); await pg.waitForSelector('#fiche[open]').catch(() => pb.push('budget : détail absent')); if (!pg.url().endsWith(vers)) pb.push('budget : mauvais détail');
      if (!/Fiabilité/.test(await pg.innerText('#fiche'))) pb.push('budget : fiabilité absente du détail'); await pg.click('#fiche .etoile'); await pg.click('[data-fermer]'); await pg.waitForFunction(() => location.hash === '#budget', null, { timeout: 4000 }).catch(() => pb.push('budget : retour cassé'));
      await pg.click('#retour'); await pg.waitForFunction(() => !document.getElementById('accueil').hidden); if (await pg.locator('#favoris .objet').count() !== 1) pb.push('favoris : absent'); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push('favoris : déborde');
      await pg.click('#favoris .etoile'); if (await pg.isVisible('#favoris')) pb.push('favoris : non retiré');
      await pg.click('#cartes a[href="#bazar"]'); await pg.fill('#budget', 'abc'); if (!await pg.innerText('#err')) pb.push('flips : budget invalide non signalé');
      await pg.fill('#budget', ''); await pg.fill('#gmin', '100k'); if ((await pg.$$eval('#res .gain', l => l.map(e => +e.textContent.replace(/[^\d,]/g, '').replace(',', '.')))).some(x => x < 1e5)) pb.push('flips : gain minimum ignoré');
      await pg.fill('#gmin', ''); await pg.goto('about:blank'); await pg.goto('file://' + path.resolve(__dirname, '../fr', 'flips.html') + '#craft/PLASMAFLUX_POWER_ORB'); await pg.waitForSelector('#fiche[open]').catch(() => pb.push('craft : lien direct cassé'));
      const montant = async () => +(await pg.innerText('#fiche .tuiles b')).replace(/\D/g, ''), un = await montant();
      if (await pg.locator('#fiche .grille3 .case').count() !== 9) pb.push('craft : grille');
      await pg.click('#fiche [data-c]'); if (!/bazar|ventes|PNJ/i.test(await pg.innerText('.compare'))) pb.push('craft : comparaison absente');
      const choix = pg.locator('#fiche [data-choix]').first(), avant = await choix.innerText(); await choix.click(); if (await pg.locator('#fiche [data-choix]').first().innerText() === avant) pb.push('craft : choix sans effet');
      await pg.fill('#f-n', '3'); if (await montant() < un * 2.5) pb.push('craft : quantité sans effet');
      await pg.locator('#fiche .articles a').first().click(); await pg.waitForFunction(() => document.getElementById('graphe')?.textContent); await pg.goBack(); await pg.waitForSelector('#fiche[open]').catch(() => pb.push('craft : retour vers la fenêtre cassé'));
      await pg.click('[data-fermer]'); await pg.click('#retour'); if (!await pg.waitForSelector('#accueil', { timeout: 3000 }).catch(() => null)) pb.push('flips : lien de retour');
    }
    await pg.close();
  };
  // Guides (scripts/guides.js) : toutes les pages, dans les deux langues, sans erreur, sans débordement, icônes dessinées.
  const guides = async ([nom, w, h, theme]) => {
    const pg = await page({ viewport: { width: w, height: h }, colorScheme: theme }), R = path.resolve(__dirname, '..'); let ou = ''; pg.on('pageerror', e => pb.push(`${ou} : ${e.message}`)); pg.on('requestfailed', r => { if (r.url().startsWith('file:') && !r.url().endsWith('.woff2')) pb.push(`${ou} : introuvable ${r.url()}`); });
    for (const d of ['guides', 'fr/guides']) for (const f of require('fs').readdirSync(path.join(R, d))) {
      ou = `${d}/${f} ${nom}`; await pg.goto('file://' + path.join(R, d, f), { waitUntil: 'domcontentloaded' });
      const x = await pg.evaluate(() => [document.documentElement.scrollWidth > innerWidth, [...document.querySelectorAll('[data-ic]')].some(e => !e.firstChild), document.querySelectorAll('#nav [aria-current]').length, document.querySelector('.marque').href, document.getElementById('langue').href]);
      if (x[0]) pb.push(ou + ' : déborde en largeur'); if (x[1]) pb.push(ou + ' : icône absente'); if (x[2] !== 1) pb.push(ou + ' : menu');
      if (x[3] !== `file://${path.join(R, d, '../index.html')}` || x[4] !== `file://${path.join(R, d === 'guides' ? 'fr/guides' : 'guides', f)}`) pb.push(ou + ' : liens de tête ' + x.slice(3));
    }
    // Lieux : la recherche mène à la carte, ouverte sur le bon point ; une adresse mal formée est ignorée.
    await pg.goto('file://' + path.join(R, 'fr/index.html')); await pg.fill('#cherche', 'smoldering tomb'); await pg.waitForSelector('#trouves [data-type=lieu]', { timeout: 15000 }); await pg.click('#trouves [data-type=lieu]'); await pg.waitForSelector('#fiche .lieu', { timeout: 15000 }).catch(() => pb.push('carte : lieu absent'));
    if (!/X -283, Y 108, Z -1031/.test(await pg.innerText('#fiche')) || await pg.locator('#carte .repere').count() !== 1 || await pg.locator('#carte .soul').count()) pb.push(`carte ${nom} : lieu mal affiché`); if (out) await pg.screenshot({ path: `${out}/lieu-${nom}.png` });
    await pg.click('#v2'); if (await pg.locator('#carte .repere').count() !== 1) pb.push('plan : lieu absent'); await pg.click('#l-x'); if (await pg.locator('#carte .repere').count() || !await pg.locator('#carte .soul').count()) pb.push('carte : lieu pas fermé'); await pg.click('#v3');
    await pg.goto('file://' + path.join(R, 'fr/index.html') + '#' + encodeURIComponent('où est le millenial blaze')); await pg.click('#reponse a[href*="fairy-souls.html#crimson_isle/@"]', { timeout: 15000 }); await pg.waitForSelector('#fiche .lieu', { timeout: 15000 }); await pg.evaluate(() => { location.hash = 'hub/@1,-,3/<b>x'; }); await pg.evaluate(() => { location.hash = 'mining_3/@0,,92/<img src=x onerror=alert(1)>'; }); await pg.waitForFunction(() => /<img/.test(document.querySelector('#fiche h2')?.textContent)); if (await pg.locator('#fiche img').count()) pb.push('carte : nom de lieu non protégé');
    await pg.goto('file://' + path.join(R, 'fr/index.html') + '#' + encodeURIComponent('quoi de neuf en 0.28')); await pg.click('#reponse a[href="patchs.html#0.28"]', { timeout: 15000 }); await pg.waitForSelector('[id="0.28"] details[open]'); await pg.click('#p-themes [data-k=peche]'); if (await pg.locator('.patch li:has-text("Minage")').count() || !await pg.locator('.patch').count()) pb.push('patchs : filtre');
    await pg.goto('file://' + path.join(R, 'fr/index.html')); for (const d of ['printemps', 'ete', 'automne', 'hiver', 'halloween', 'noel', 'paques', 'sans', 'auto']) { await pg.selectOption('#choix-decor', d); const v = await pg.evaluate(() => [document.documentElement.dataset.decor || 'sans', document.querySelectorAll('#ile path').length, document.documentElement.scrollWidth - innerWidth]); if (d !== 'auto' && v[0] !== d || v[1] < 100 || v[2] > 0) pb.push(`décor ${d} : ${v}`); } await pg.selectOption('#choix-decor', 'halloween'); await pg.reload(); if (await pg.evaluate(() => document.documentElement.dataset.decor) !== 'halloween') pb.push('décor : choix oublié'); await pg.evaluate(() => localStorage.removeItem('carnet.decor'));
    await pg.goto('file://' + path.join(R, 'fr/minions.html') + '#cout/SNOW'); await pg.waitForTimeout(300); if (await pg.inputValue('#mi') !== 'SNOW') pb.push('minions.html#cout/SNOW');
    await pg.close();
  };
  // Cinq pages à la fois, un format après l'autre.
  for (const f of [['tel', 390, 844, 'light'], ['pc', 1280, 860, 'dark']].filter(f => !process.env.FORMAT || process.env.FORMAT === f[0])) await Promise.all(['index', 'parcours', 'stats', 'niveau', 'bestiaire', 'ressources', 'reforges', 'metiers', 'donjons', 'collections', 'joueur', 'legal', 'avis', 'nouveautes', 'evenements', 'patchs', 'wiki', 'argent', 'quetes', 'minions', 'arbres', 'flips', 'objet', 'fairy-souls'].filter(p => !choix.length || choix.includes(p)).map(p => tester(p, f)).concat(!choix.length || choix.includes('guides') ? [guides(f)] : []).concat(['index', 'wiki', 'joueur', 'legal', 'avis', 'nouveautes', 'evenements', 'patchs', 'flips', 'objet', 'argent', 'metiers', 'minions', 'arbres', 'donjons', 'collections', 'quetes', 'fairy-souls', 'parcours'].filter(p => !choix.length || choix.includes('en') || choix.includes('en-' + p)).map(p => anglais(p, f))));
  await b.close(); console.log(pb.length ? pb.join('\n') : 'Pages OK'); process.exit(pb.length ? 1 : 0);
})();
