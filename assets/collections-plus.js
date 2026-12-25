// Onglets « Collections du jeu » et « Accessoires », et panier selon le budget. Appelé par collections.js, qui prête ses outils.
// Clés de carnet.collections : a:<id> accessoire possédé (un seul par famille). Quantités récoltées : carnet.collections-objets.
window.CollectionsPlus = ({ fait, garder, tuile, sansAccent, adresse }) => {
  const A = window.ACCESSOIRES, P = window.PALIERS, F = window.FLIPS, K = CollectionsCalc, { moyens, meilleur, options, recettes } = Moyens, fini = Number.isFinite;
  const CAT = { FARMING: 'Farming', MINING: 'Mining', COMBAT: 'Combat', FORAGING: 'Foraging', FISHING: 'Fishing', RIFT: 'Rift' };

  // --- Collections du jeu ---
  const cols = Object.entries(P.col).flatMap(([cat, l]) => l.map(([id, n, p]) => ({ id, cat, n, p }))), parCol = new Map(cols.map(c => [c.id, c])), quantites = memoire.lire('collections-objets', {});
  const milliers = s => s.replace(/(\d),(?=\d{3})/g, '$1\u00a0');
  const francais = u => u.replace(/^(.+) Recipes?$/, 'Recette : $1').replace(/^(.+) Trade$/, 'Échange : $1').replace(/^(.+) Exp Discount \(-25%\)$/, 'Enchantement $1 : 25 % d\'XP en moins à payer')
    .replace(/^\+([\d,]+) (\w+) Experience$/, (_, n, m) => `+${milliers(n)} XP de ${m}`).replace(/^\+(\d+) (.+) Slots$/, '+$1 emplacements : $2').replace(/^\+(\d+) (\w+) Level Cap$/, 'Niveau maximum de $2 +$1')
    .replace(/^Access to the Personal Bank \(and \/bank with Cookie Buff\)$/, 'Banque personnelle (et /bank avec un Booster Cookie)').replace(/[\ue000-\uf8ff]/g, '');
  const etat = c => K.paliers(c.p, quantites[c.id]);
  const icone = c => dessin(c.id.replace(':', '-'));
  function objets(q) {
    const cat = $('o-cat').value, tri = $('o-tri').value, l = cols.map(c => ({ c, e: etat(c) })), xp = l.reduce((s, x) => s + x.e.xp, 0);
    $('c-intro').innerHTML = '<p>Écris combien tu as récolté, comme dans le menu Collections du jeu. Seul ce que tu récoltes toi-même compte : acheter n\'avance pas une collection. Tu peux aussi chercher une recette pour savoir quelle collection la débloque.</p>';
    $('c-tuiles').innerHTML = tuile('Paliers atteints', `${nf.format(l.reduce((s, x) => s + x.e.atteint, 0))} sur ${nf.format(cols.reduce((s, c) => s + c.p.length, 0))}`) + tuile('SkyBlock XP', `${nf.format(xp)} sur ${nf.format(l.reduce((s, x) => s + x.e.xpMax, 0))}`, '+4 par palier') + tuile('Collections finies', `${l.filter(x => !x.e.suivant).length} sur ${cols.length}`);
    const vus = l.filter(({ c, e }) => (!cat || c.cat === cat) && (!$('c-cache').checked || e.suivant)).map(x => {
      const k = q && !sansAccent(x.c.n).includes(q) ? x.c.p.findIndex(p => p[1].some(u => sansAccent(u).includes(q))) : -1;
      return { ...x, k, ok: !q || k >= 0 || sansAccent(x.c.n).includes(q) };
    }).filter(x => x.ok);
    const part = x => x.e.suivant ? x.e.manque / x.e.suivant[0] : 2;
    if (tri === 'proche') vus.sort((a, b) => part(a) - part(b) || a.e.manque - b.e.manque);
    if (tri === 'nom') vus.sort((a, b) => a.c.n.localeCompare(b.c.n));
    return vus.map(({ c, e, k }) => {
      const s = e.suivant, vise = k >= 0 && c.p[k], u = vise ? vise[1].find(x => sansAccent(x).includes(q)) : s?.[1].map(francais).join(', ');
      return `<li class="recolte${s ? '' : ' ok'}"><a href="${adresse(c.id)}">${icone(c)}<span><b>${esc(c.n)}</b><small>${CAT[c.cat]} · palier ${e.atteint} sur ${c.p.length}</small></span></a>
        <label class="o-n"><span class="invisible">${esc(c.n)} : quantité récoltée</span><input data-o="${esc(c.id)}" inputmode="decimal" autocomplete="off" placeholder="Récolté" value="${quantites[c.id] ? nf.format(quantites[c.id]) : ''}"></label>
        <p>${vise ? `<b>${esc(francais(u))}</b> au palier ${k + 1} (${nf.format(vise[0])})` : s ? `Encore <b>${nf.format(e.manque)}</b> pour le palier ${e.atteint + 1}${u ? ` : ${esc(u)}` : ''}` : 'Collection finie'}</p></li>`;
    });
  }
  function ficheObjet(id) {
    const c = parCol.get(id), e = etat(c);
    return { nom: `Collection ${c.n}`, icone: icone(c), html: `<div class="tuiles"><div class="neutre"><span>Palier atteint</span><b>${e.atteint} sur ${c.p.length}</b></div><div class="neutre"><span>Encore, pour tout finir</span><b>${nf.format(e.max)}</b></div></div>
      <ol class="o-paliers">${c.p.map(([n, u, x], k) => `<li class="${k < e.atteint ? 'ok' : k === e.atteint ? 'visee' : ''}"><b>${nf.format(n)}</b><span>${u.map(y => { const o = objetDe(y); return o ? `Recette : <a href="${lieu(o)}">${esc(y.replace(/ Recipes?$/, ''))}</a>` : esc(francais(y)); }).join('<br>') || 'Rien de plus'}<small>+${x} SkyBlock XP${k < e.atteint ? ', atteint' : ''}</small></span></li>`).join('')}</ol>
      <p class="actions"><a class="bouton" href="minions.html#gains">Voir les minions</a></p>` };
  }
  let parNom = null;
  const objetDe = u => { const m = u.match(/^(.+) Recipe$/); if (!m) return null; parNom ||= new Map(Object.keys(F.recettes).map(i => [joli(i), i])); return parNom.get(m[1]) || null; };

  // --- Accessoires ---
  const fam = A.familles.map(l => l.map(id => ({ id, mp: A.mp[id] }))), rangDe = new Map(fam.flatMap((f, i) => f.map((x, k) => [x.id, [i, k]])));
  const possede = i => { for (let k = fam[i].length; k--;) if (fait.has('a:' + fam[i][k].id)) return k; return -1; };
  const nomFamille = i => { const m = fam[i].map(x => joli(x.id).split(' ')); if (m.length === 1) return joli(fam[i][0].id); let k = 0; while (m.every(x => x[k] && x[k] === m[0][k])) k++; return k && !/^(of|the)$/i.test(m[0][k - 1]) ? m[0].slice(0, k).join(' ').replace(/ -$/, '') : joli(fam[i].at(-1).id); };
  const noms = fam.map((_, i) => nomFamille(i));
  let caisse = new Map();
  // Prix d'un ingrédient pour n exemplaires, au moins cher.
  const prixDe = (id, n) => { const l = id === 'SKYBLOCK_COIN' ? n : Calc.comparer(Prix.p, recettes, id, n, options()).filter(x => x[0] !== "Ordre d'achat au bazar")[0]?.[1]; return fini(l) ? l : null; };
  // Passer de la version « de » (déjà possédée) à la version « vers » : l'acheter, ou la fabriquer en utilisant celle qu'on a.
  function passer(i, de, vers) {
    const cle = `${i}/${de}/${vers}`; if (caisse.has(cle)) return caisse.get(cle);
    const id = fam[i][vers].id, m = meilleur(id);
    let r = m ? { c: m.c, n: m.n } : null;
    if (de >= 0) for (const x of F.recettes[id] || []) {
      let c = 0;
      for (const [j, q] of Object.entries(x.i)) {
        const k = fam[i].findIndex(y => y.id === j);
        const un = k === de ? 0 : k > de && k < vers ? passer(i, de, k)?.c : undefined, reste = un === undefined ? prixDe(j, q) : q > 1 ? prixDe(j, q - 1) : 0;
        if (!fini(reste) || un === null) { c = null; break; }
        c += reste + (un || 0);
      }
      if (c !== null && x.q === 1 && (!r || c < r.c)) r = { c, n: x.f ? 'Amélioration à la forge' : 'Amélioration du tien' };
    }
    caisse.set(cle, r); return r;
  }
  const cout = (i, de, k) => passer(i, de, k)?.c ?? null;
  const BOSS = { zombie: 'Zombie', spider: 'Spider', wolf: 'Wolf', enderman: 'Enderman', blaze: 'Blaze', vampire: 'Vampire' };
  const condition = id => (A.cond[id] || []).map(c => c.type === 'SLAYER' ? `slayer ${BOSS[c.slayer_boss_type] || c.slayer_boss_type} ${c.level}` : c.type === 'HEART_OF_THE_MOUNTAIN' ? `Heart of the Mountain ${c.tier}` : '').filter(Boolean).join(', ');
  const dire = id => A.obtenir[id] || (/^ABICASE_/.test(id) ? 'Variante de l\'Abicase, vendue au Bits Shop.' : '');
  const etats = () => Object.fromEntries(fam.map((_, i) => [i, possede(i)]));
  const puissance = e => fam.reduce((s, f, i) => s + (e[i] < 0 ? 0 : f[e[i]].mp || 0), 0);
  function accessoires(q) {
    const e = etats(), ap = puissance(e), max = fam.reduce((s, f) => s + (f.at(-1).mp || 0), 0), n = Object.values(e).filter(k => k >= 0).length, rec = meilleur('RECOMBOBULATOR_3000')?.c, tri = $('a-tri').value, pas = K.etapes(fam, e, cout);
    $('c-intro').innerHTML = `<p>L'Accessory Power (l'ancien Magical Power) renforce le pouvoir choisi chez Maxwell, et chaque point donne 1 SkyBlock XP. Choisis la version que tu as pour chaque accessoire : le site montre l'achat suivant qui revient le moins cher par point.</p>
      <details><summary>Ce qui n'est pas compté</summary><p>Les recombobulations${fini(rec) ? ` : un Recombobulator 3000 (${coins(rec)} coins) ajoute 2 points sur un accessoire Common, 3 sur Uncommon, 4 sur Rare ou Epic et 6 sur Legendary, soit ${coins(rec / 6)} à ${coins(rec / 2)} coins par point` : ' : +2 à +6 points selon la rareté'}. Les contacts Abiphone de l'Abicase (1 point pour 2 contacts). Les accessoires dont la rareté monte avec ta progression, comme Pandora's Box, comptent ici à leur rareté de départ.</p>
      <p>Une seule version par famille est comptée. Le site regroupe les versions d'après la liste d'améliorations de NotEnoughUpdates.</p></details>
      <details><summary>Agrandir l'Accessory Bag</summary><p>Collection Redstone Dust : +6 emplacements par palier, du II au IX. Jacobus, au Hub : +2 à chaque achat, de 100 k à 10 M coins. Elizabeth vend aussi des emplacements contre des Gems ou des Bits. <span class="releve">D'après le <a href="https://hypixelskyblock.minecraft.wiki/w/Accessory_Bag">wiki</a>, décembre 2026.</span></p></details>`;
    $('c-tuiles').innerHTML = tuile('Accessory Power', `${nf.format(ap)} sur ${nf.format(max)}`, 'Sans recombobulation') + tuile('Force de ton pouvoir', `x ${nf1.format(K.force(ap))}`, 'Multiplie les stats du pouvoir') + tuile('Emplacements utilisés', nf.format(n), 'Un par famille');
    const l = fam.map((f, i) => ({ f, i, de: e[i], m: pas[i] })).filter(x => (!q || sansAccent(noms[x.i] + ' ' + x.f.map(y => joli(y.id)).join(' ')).includes(q)) && (!$('c-cache').checked || x.de < x.f.length - 1));
    const v = x => x.de === x.f.length - 1 ? Infinity : !x.m ? 1e300 : tri === 'prix' ? x.m.c : x.m.c / x.m.g;
    l.sort((a, b) => tri === 'nom' ? noms[a.i].localeCompare(noms[b.i]) : tri === 'points' ? (b.m?.g || 0) - (a.m?.g || 0) || v(a) - v(b) : v(a) < v(b) ? -1 : v(a) > v(b) ? 1 : noms[a.i].localeCompare(noms[b.i]));
    return l.map(({ f, i, de, m }) => {
      const vise = m ? f[m.k].id : f[Math.min(de + 1, f.length - 1)].id, fini1 = de === f.length - 1, montre = fini1 ? f[de].id : vise, c = condition(montre);
      return `<li class="acc${fini1 ? ' ok' : ''}"><a href="${adresse(montre)}">${dessin(montre)}<span><b class="r-${rang(montre)}">${esc(joli(montre))}</b><small>${fini1 ? 'Meilleure version' : m ? [passer(i, m.de, m.k).n, c].filter(Boolean).map(esc).join(' · ') : esc([dire(vise), c].filter(Boolean).join(' · ') || 'Moyen inconnu')}</small></span></a>
        <span class="col-prix"><b>${fini1 ? 'Fait' : m ? plein(m.c) : 'Sans prix'}</b><small>${fini1 ? `${f[de].mp || 0} points` : m ? `+${m.g} points, ${coins(m.c / m.g)} par point` : f[de + 1].mp ? `+${Math.max(0, f[de + 1].mp - (de < 0 ? 0 : f[de].mp || 0))} points` : 'Points inconnus'}</small></span>
        ${f.length === 1 ? `<label class="coche"><input type="checkbox" data-c="a:${esc(f[0].id)}"${de === 0 ? ' checked' : ''}>Je l'ai</label>` : `<label class="a-v"><span>Ta version</span><select data-a="${i}" aria-label="${esc(noms[i])} : ta version"><option value="-1">Aucune</option>${f.map((y, k) => `<option value="${k}"${k === de ? ' selected' : ''}>${esc(joli(y.id))}</option>`).join('')}</select></label>`}</li>`;
    });
  }
  const choisir = (i, k) => { for (const x of fam[i]) fait.delete('a:' + x.id); if (k >= 0) fait.add('a:' + fam[i][k].id); garder(); };
  function ficheAccessoire(id, moyensHtml) {
    const [i, k] = rangDe.get(id), f = fam[i], c = condition(id);
    return { nom: joli(id), html: `<div class="tuiles"><div class="neutre"><span>Accessory Power</span><b>${f[k].mp ?? 'Non indiqué'}</b></div><div class="neutre"><span>Au moins cher</span><b>${fini(meilleur(id)?.c) ? plein(meilleur(id).c) : 'Prix inconnu'}</b></div></div>
      ${dire(id) ? `<p>${esc(dire(id))}</p>` : ''}${c ? `<p>Demande : <b>${esc(c)}</b></p>` : ''}${f.length > 1 ? `<h3>Ses versions</h3><ul class="panier">${f.map(x => `<li><a href="${adresse(x.id)}"${x.id === id ? ' aria-current="true"' : ''}>${dessin(x.id)}<span><b class="r-${rang(x.id)}">${esc(joli(x.id))}</b><small>${x.mp ? `${x.mp} points` : 'Points inconnus'}</small></span></a><b>${fini(meilleur(x.id)?.c) ? `${coins(meilleur(x.id).c)} coins` : 'Sans prix'}</b></li>`).join('')}</ul>` : ''}<h3>Comment l'obtenir</h3>${moyensHtml}` };
  }

  // --- Panier selon le budget (musée et accessoires) ---
  function panier(onglet, dons) {
    const s = $('c-budget').value.trim(), b = s ? lireMontant(s) : null;
    $('c-budget').setAttribute('aria-invalid', !!s && b === null);
    if (!s) return '';
    if (b === null) return '<p class="erreur">Montant non compris. Exemples : 500k, 20M, 1,5Md.</p>';
    const r = onglet === 'accessoires' ? K.plan(fam, etats(), b, cout) : K.panier(dons(), b), unite = onglet === 'accessoires' ? 'points d\'Accessory Power' : 'SkyBlock XP';
    if (!r.pris.length) return '<p>Rien ne rentre dans ce budget parmi ce qui a un prix connu.</p>';
    const ligne = x => `<li><a href="${adresse(x.id)}">${dessin(x.icone || x.id)}<span><b class="r-${rang(x.icone || x.id)}">${esc(x.nom || joli(x.id))}</b><small>+${x.g} ${onglet === 'accessoires' ? 'points' : 'SkyBlock XP'}${x.de >= 0 ? `, à partir de ${esc(joli(fam[x.f][x.de].id))}` : ''}</small></span></a><b>${plein(x.c)}</b></li>`;
    return `<h3>Avec ce budget</h3><p><b>+${nf.format(r.gain)} ${unite}</b> pour ${plein(r.cout)}, en ${r.pris.length} achat${r.pris.length > 1 ? 's' : ''}. Le site prend d'abord ce qui coûte le moins par point, sans vérifier que tu remplis les conditions.</p>
      <ul class="panier">${r.pris.slice(0, 8).map(ligne).join('')}</ul>${r.pris.length > 8 ? `<details><summary>Voir les ${r.pris.length - 8} autres achats</summary><ul class="panier">${r.pris.slice(8).map(ligne).join('')}</ul></details>` : ''}`;
  }
  $('o-cat').innerHTML = '<option value="">Toutes</option>' + Object.entries(CAT).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  return {
    objets, accessoires, ficheObjet, ficheAccessoire, panier, choisir, vider: () => { caisse = new Map(); },
    noterObjet(id, s) { const n = s.trim() ? lireMontant(s) : 0; if (n === null) return false; if (n) quantites[id] = Math.floor(n); else delete quantites[id]; memoire.ecrire('collections-objets', quantites); return true; },
    connait: (o, id) => o === 'objets' ? parCol.has(id) : o === 'accessoires' && rangDe.has(id),
    paliersFaits: () => cols.reduce((s, c) => s + etat(c).atteint, 0), paliersTotal: cols.reduce((s, c) => s + c.p.length, 0),
    famillesFaites: () => fam.filter((_, i) => possede(i) >= 0).length, familles: fam.length,
  };
};
