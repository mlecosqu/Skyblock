// Contrôle dans un navigateur des pages illustrées : node tests/illustrations-pages.js. Écrit « Illustrations OK » si tout va bien.
const { chromium } = require('playwright'), path = require('path'), R = 'file://' + path.join(__dirname, '..') + '/';
const PROFIL = { v: 1, t: Date.now(), r: { nom: 'Mango', niveaux: { COMBAT: 40 }, manque: [] }, s: { s: {}, manque: [] }, ids: [], refs: [{ id: 'SUPERIOR_DRAGON_HELMET', p: true }, { id: 'SUPERIOR_DRAGON_CHESTPLATE', p: true }], armes: [] };
(async () => {
  const b = await chromium.launch(), pb = [];
  const faire = (nom, page, f) => (async () => {
    const x = await b.newContext({ viewport: { width: 1280, height: 900 } }), pg = await x.newPage(); pg.on('pageerror', e => pb.push(nom + ' : ' + e.message)); const ok = (v, t) => { if (!v) pb.push(nom + ' : ' + t); };
    try { await pg.goto(R + page); await f(pg, ok); } catch (e) { pb.push(nom + ' : ' + e.message.split('\n')[0]); } await x.close();
  })();
  await Promise.all([
    faire('quêtes', 'quetes.html', async (pg, ok) => {
      await pg.click('#dom-img [data-v="minage"]'); ok(await pg.inputValue('#dom') === 'minage', 'domaine non suivi'); ok(await pg.getAttribute('#dom-img [data-v="minage"]', 'aria-pressed') === 'true', 'domaine non marqué');
      await pg.evaluate(() => { const q = QUETES.journal.find(x => !x.retiree && x.pnj?.some(n => PNJ[n]?.[3] === 'Hub')); location.hash = q.id; }); await pg.waitForSelector('.quete details[open] .vu .figure'); await pg.waitForFunction(() => { const c = document.querySelector('.quete details[open] .vu canvas'); return c && !c.dataset.carte; });
    }),
    faire('quêtes ouvertes', 'quetes.html', async (pg, ok) => { const n = await pg.evaluate(async () => { let n = 0, t = 0; for (const o of document.querySelector('#dom').options) { document.querySelector(`#dom-img [data-v="${o.value}"]`).click(); document.querySelectorAll('.quete details').forEach(d => { d.open = true; }); await new Promise(r => setTimeout(r, 300)); t += document.querySelectorAll('.quete details').length; n += document.querySelectorAll('.quete .vu').length; } return n / t; }); ok(n > .7, 'part illustrée ' + n); }),
    faire('slayers', 'quetes.html#slayers/zombie', async (pg, ok) => { await pg.fill('#s-coup', '45000'); await pg.press('#s-coup', 'Tab'); await pg.waitForSelector('#s-spot .vu canvas:not([data-carte])'); ok(await pg.locator('#s-spot .vu .figure').count() === 1, 'boss absent'); }),
    faire('étages', 'donjons.html#etages', async (pg, ok) => { await pg.click('.e-tuiles [data-etage="M6"]'); ok(await pg.inputValue('#etage') === 'M6' && /Sadan/.test(await pg.innerText('#p-autres .w-info')), 'étage'); ok(await pg.locator('#p-autres .w-info .figure').count() === 1, 'dessin'); }),
    faire('sets', 'donjons.html#stuff', async (pg, ok) => { await pg.fill('#budget', '50M'); ok(await pg.locator('#res > .w-info .figure').count() === 1, 'personnage'); await pg.click('[data-mode]:nth-child(2)'); await pg.waitForSelector('#res .d-buts', { timeout: 25000 }); ok(await pg.locator('#res > .w-info .figure').count() === 1, 'personnage calculé'); ok(await pg.evaluate(() => document.querySelector('.d-lignes').parentNode.id === 'res'), 'mise en page'); }),
    faire('ressources', 'ressources.html', async (pg, ok) => { await pg.click('#res-img [data-v="WHEAT"]'); await pg.waitForFunction(() => location.hash === '#WHEAT'); ok(/Wheat/.test(await pg.innerText('.rs-n')), 'choix'); await pg.click('#res-img [data-v="COAL"]'); await pg.waitForSelector('#res .vu canvas:not([data-carte])'); }),
    faire('minions', 'minions.html', async (pg, ok) => { await pg.click('#mi-img [data-v="SNOW"]'); ok(await pg.inputValue('#mi') === 'SNOW' && /Snow/.test(await pg.innerText('#mi-resume')), 'choix'); }),
    faire('stats', 'stats.html', async (pg, ok) => { await pg.evaluate(p => localStorage.setItem('carnet.profil', JSON.stringify(p)), PROFIL); await pg.reload(); ok(await pg.locator('#vue .vu .figure').count() === 1, 'personnage'); }),
    faire('bestiary', 'bestiaire.html#Zealot', async (pg, ok) => { await pg.waitForSelector('.bt[open] canvas:not([data-carte])'); ok(await pg.locator('.bt .figure').count() > 3, 'dessins'); }),
    faire('argent', 'argent.html', async (pg, ok) => { await pg.click('.podium button'); await pg.waitForSelector('dialog[open]'); }),
    faire('métiers', 'metiers.html', async (pg, ok) => { await pg.click('[data-metier="autres"] svg'); await pg.click('[data-autre="TAMING"] svg'); ok(/taming/.test(pg.url()), 'métier'); }),
    faire('bulle', 'metiers.html', async (pg, ok) => { const a = pg.locator('#res a[href*="objet.html#"], #res a[href*="wiki.html#objet/"]').first(); await a.hover(); await pg.waitForSelector('.w-survol .bulle'); }),
    faire('bulle du wiki', 'wiki.html#objet/HYPERION', async (pg, ok) => { await pg.waitForSelector('.w-info'); await pg.locator('#wiki a[href*="#objet/"]').first().hover(); await pg.waitForSelector('.w-survol .bulle'); }),
  ]);
  await b.close(); console.log(pb.length ? pb.join('\n') : 'Illustrations OK'); process.exit(pb.length ? 1 : 0);
})();
