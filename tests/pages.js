// node tests/pages.js [dossier de captures] : ouvre chaque page sur téléphone et ordinateur (demande playwright).
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(), pb = [];
  const tester = async (p, [nom, w, h, theme]) => {
    const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: theme });
    pg.on('pageerror', e => pb.push(`${p} ${nom} : ${e.message}`));
    await pg.goto('file://' + path.resolve(__dirname, '..', p + '.html'));
    if (await pg.$('#releve')) await pg.waitForFunction(() => !document.getElementById('releve').textContent.startsWith('Chargement'), null, { timeout: 20000 });
    if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) pb.push(`${p} ${nom} : déborde en largeur`);
    const t = await pg.innerText('body');
    if (/NaN|undefined|Infinity/.test(t)) pb.push(`${p} ${nom} : valeur invalide affichée`);
    if (await pg.$('#releve')) console.log(p, nom, await pg.innerText('#releve'));
    if (out) await pg.screenshot({ path: `${out}/${p}-${nom}.png`, fullPage: nom === 'tel' && p !== 'flips' });
    if (p === 'fairy-souls') {
      await pg.click('#b-ok'); if (!(await pg.innerText('#c-ile')).startsWith('1/')) pb.push('fairy : progression non comptée');
      await pg.reload(); if (!(await pg.innerText('#c-ile')).startsWith('1/')) pb.push('fairy : progression perdue');
    }
    if (p === 'minions') for (const m of ['FLOWER', 'VAMPIRE', 'COD']) { await pg.selectOption('#mi', m); if (/NaN|undefined/.test(await pg.innerText('main'))) pb.push('minions ' + m); }
    if (p === 'flips') { await pg.click('#t-bazar'); if (!await pg.$$eval('#res tbody tr', l => l.length)) pb.push('flips bazar : vide'); await pg.fill('#budget', 'abc'); if (!await pg.innerText('#err')) pb.push('flips : budget invalide non signalé'); }
    await pg.close();
  };
  // Quatre pages à la fois, un format après l'autre.
  for (const f of [['tel', 390, 844, 'light'], ['pc', 1280, 860, 'dark']]) await Promise.all(['index', 'minions', 'flips', 'fairy-souls'].map(p => tester(p, f)));
  await b.close(); console.log(pb.length ? pb.join('\n') : 'Pages OK'); process.exit(pb.length ? 1 : 0);
})();
