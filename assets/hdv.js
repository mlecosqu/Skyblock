// Lecture de l'hôtel des ventes (API Hypixel) : même code dans le navigateur et dans scripts/hdv.js.
// Résultat : { t, p, f, a, v }
//   p[clé] = [prix le plus bas, prix le plus bas sans amélioration ou null, nombre en vente, dont sans amélioration, nom]
//   f = annonces sous le reste du marché : [clé, prix, annonce suivante, uuid, exemplaires sans amélioration, améliorations]
//   a = annonces améliorées : [id, prix, recombobulator 0/1, livres de patate, { enchantement: niveau }]
//   v = ventes toutes récentes : [clé, prix, date, améliorations]
if (typeof L === 'undefined') require('./langue.js');
const HDVLecture = (() => {
  const API = 'https://api.hypixel.net/v2/skyblock/', RARETES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];
  const NOMS_RARETE = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
  // Champs sans effet sur la valeur.
  const NEUTRE = new Set(['id', 'uuid', 'timestamp', 'modifier', 'originTag', 'donated_museum', 'boss_tier', 'spawnedFor', 'bossId', 'dungeon_skill_req', 'anvil_uses', 'petInfo', 'td_attune_mode', 'power_ability_scroll']);
  // Champs qui ne peuvent qu'augmenter la valeur, avec leur nom affiché.
  const PLUS = { rarity_upgrades: 'recombobulé', hot_potato_count: 'livres de patate', upgrade_level: 'étoiles', enchantments: 'enchantements', gems: 'gemmes', art_of_war_count: 'The Art of War', stats_book: 'Book of Stats', ability_scroll: 'parchemins', talisman_enrichment: 'enrichissement', skin: 'skin', dye_item: 'teinture', runes: 'rune' };

  // Les relevés gardent ces noms en français : traduits seulement à l'affichage.
  const ANGLAIS = { recombobulé: 'recombobulated', 'livres de patate': 'potato books', étoiles: 'stars', enchantements: 'enchantments', gemmes: 'gemstones', parchemins: 'scrolls', enrichissement: 'enrichment', teinture: 'dye', 'objet tenu': 'held item', expérience: 'experience' };
  const ajouts = s => EN ? s.split(', ').map(x => ANGLAIS[x] || x).join(', ') : s;

  function nbt(octets) {
    const d = new DataView(octets.buffer, octets.byteOffset, octets.byteLength), u = new TextDecoder();
    let p = 0;
    const texte = () => { const n = d.getUint16(p); p += 2; const s = u.decode(octets.subarray(p, p + n)); p += n; return s; };
    const valeur = t => {
      let n, r;
      switch (t) {
        case 1: r = d.getInt8(p); p += 1; return r;
        case 2: r = d.getInt16(p); p += 2; return r;
        case 3: r = d.getInt32(p); p += 4; return r;
        case 4: r = Number(d.getBigInt64(p)); p += 8; return r;
        case 5: r = d.getFloat32(p); p += 4; return r;
        case 6: r = d.getFloat64(p); p += 8; return r;
        case 8: return texte();
        case 7: n = d.getInt32(p); p += 4 + n; return null;
        case 11: n = d.getInt32(p); p += 4 + 4 * n; return null;
        case 12: n = d.getInt32(p); p += 4 + 8 * n; return null;
        case 9: { const k = d.getUint8(p); n = d.getInt32(p + 1); p += 5; r = []; for (let i = 0; i < n; i++) r.push(valeur(k)); return r; }
        case 10: { r = {}; for (;;) { const k = d.getUint8(p++); if (!k) return r; const m = texte(); r[m] = valeur(k); } }
        default: throw new Error('NBT ' + t);
      }
    };
    p = 1; texte();
    return valeur(10);
  }

  async function objet(b64) {
    const s = atob(b64), o = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
    const flux = new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip')));
    const i = nbt(new Uint8Array(await flux.arrayBuffer())).i[0];
    return { n: i.Count || 1, e: i.tag?.ExtraAttributes || {}, brut: i.tag?.display?.Name || '' };
  }

  // Clé de marché, présence d'améliorations, et « variante » quand les exemplaires ne sont pas comparables entre eux.
  function classer(e) {
    let id = e.id;
    if (!id || /^(POTION|ENCHANTED_BOOK|NEW_YEAR_CAKE|UNIQUE_RUNE)$|^PARTY_HAT|^BALLOON_HAT|^ABICASE/.test(id)) return null;
    const plus = [];
    let variante = false;
    if (id === 'PET') {
      let i;
      try { i = JSON.parse(e.petInfo); } catch { return null; }
      const r = RARETES.indexOf(i.tier);
      if (r < 0) return null;
      if (i.heldItem) plus.push('objet tenu'); if (i.skin) plus.push('skin'); if (i.exp > 1000) plus.push('expérience');
      return { cle: `${i.type};${r}`, plus, variante, pet: r };
    }
    if (id === 'RUNE') { const r = Object.entries(e.runes || {}); return r.length === 1 ? { cle: `${r[0][0]}_RUNE;${r[0][1]}`, plus, variante } : null; }
    for (const k in e) if (!NEUTRE.has(k)) { if (PLUS[k]) plus.push(PLUS[k]); else variante = true; }
    return { cle: id, plus, variante };
  }

  // Ce qui compte pour comparer deux exemplaires d'un même objet : { s: signature, d: améliorations à afficher }.
  // s vaut null si l'objet porte un champ inconnu : on ne sait pas le comparer. Reforge, runes et enchantements courants sont ignorés.
  const SANS_EFFET = /^(item_tier|dungeon_item|soulbound|runes|stats_book|backpack_color|yearObtained|baseStatBoostPercentage)$|_kills$|_xp$|_fuel$/;
  const mots = s => s.toLowerCase().split('_').filter(Boolean).map(m => m[0].toUpperCase() + m.slice(1)).join(' ');
  function signer(e, brut = '') {
    const s = [], d = [];
    let connu = true;
    if (e.id === 'PET') {
      let i;
      try { i = JSON.parse(e.petInfo); } catch { return { s: null, d }; }
      const n = +(brut.match(/Lvl (\d+)/)?.[1] || 1), palier = [200, 150, 100, 90, 80, 60, 30, 2].find(x => n >= x) || 1;
      if (n > 1) d.push(L('Niveau ', 'Level ') + n); s.push('n' + palier);
      if (i.heldItem) { d.push(mots(i.heldItem.replace(/^PET_ITEM_/, ''))); s.push(i.heldItem); }
      if (i.skin) { d.push('Skin ' + mots(i.skin)); s.push('skin' + i.skin); }
      return { s: s.join(), d };
    }
    if (e.id === 'RUNE') return { s: '', d };
    for (const k of Object.keys(e).sort()) {
      const v = e[k];
      if (k === 'enchantments') {
        const l = Object.entries(v).filter(([m, n]) => m.startsWith('ultimate_') || n >= 6).sort();
        for (const [m, n] of l) { s.push(m + n); d.push(`${mots(m.replace('ultimate_', ''))} ${n}`); }
      } else if (k === 'rarity_upgrades') { s.push('recomb'); d.push(L('Recombobulé', 'Recombobulated')); }
      else if (k === 'upgrade_level' || k === 'dungeon_item_level') { if (v && !s.includes('e' + v)) { s.push('e' + v); d.push(`${v} ${L('étoile', 'star')}${v > 1 ? 's' : ''}`); } }
      else if (k === 'hot_potato_count') { if (v >= 10) s.push(v >= 15 ? 'p15' : 'p10'); d.push(L(`${v} livre${v > 1 ? 's' : ''} de patate`, `${v} potato book${v > 1 ? 's' : ''}`)); }
      else if (k === 'gems') { const q = Object.values(v).map(x => x?.quality || x).filter(x => x === 'PERFECT' || x === 'FLAWLESS'), p = q.filter(x => x === 'PERFECT').length; if (q.length) { s.push(`g${p}.${q.length - p}`); d.push(L(`${q.length} gemme${q.length > 1 ? 's' : ''} Flawless ou Perfect`, `${q.length} Flawless or Perfect gemstone${q.length > 1 ? 's' : ''}`)); } }
      else if (k === 'ability_scroll') { const n = [v].flat().length; s.push('ps' + n); d.push(L(`${n} parchemin${n > 1 ? 's' : ''}`, `${n} scroll${n > 1 ? 's' : ''}`)); }
      else if (['skin', 'dye_item', 'color', 'talisman_enrichment', 'power_ability_scroll', 'art_of_war_count', 'wood_singularity_count'].includes(k)) { s.push(k + v); d.push({ skin: 'Skin ' + mots(String(v)), dye_item: mots(String(v)), color: L('Couleur ', 'Color ') + v, talisman_enrichment: L('Enrichissement ', 'Enrichment: ') + mots(String(v)), power_ability_scroll: mots(String(v)), art_of_war_count: 'The Art of War', wood_singularity_count: 'Wood Singularity' }[k]); }
      else if (!NEUTRE.has(k) && !SANS_EFFET.test(k)) connu = false;
    }
    if (e.baseStatBoostPercentage === 50) { s.push('q50'); d.push(L('Qualité 50/50', '50/50 quality')); }
    return { s: connu ? s.join() : null, d };
  }

  const nomPropre = (s, c) => s.replace(/§./g, '').replace(/^\[Lvl[^\]]*\] /, '').replace(/[✪➊➋➌➍➎⚚✦]/g, '').trim() + (c.pet >= 0 ? ` (${NOMS_RARETE[c.pet]})` : '');

  function indexer(liste) {
    const G = new Map(), p = {}, f = [], a = [];
    for (const x of liste) { if (!G.has(x.c.cle)) G.set(x.c.cle, []); G.get(x.c.cle).push(x); }
    for (const [cle, l] of G) {
      l.sort((x, y) => x.pu - y.pu);
      const nus = l.filter(x => !x.c.plus.length && !x.c.variante), nom = (nus.find(x => !x.e.modifier) || nus[0] || l[0]).nom;
      p[cle] = [l[0].pu, nus[0]?.pu ?? null, l.length, nus.length, nom];
      const [c, d] = l;
      // L'annonce la moins chère, si au moins trois autres exemplaires nus donnent un prix de comparaison.
      if (d && !c.c.variante && c.n === 1 && nus.filter(x => x !== c).length >= 3 && d.pu > c.pu * 1.05 && d.pu - c.pu > 20000) f.push([cle, c.pu, d.pu, c.uuid, nus.length, c.c.plus.join(', ')]);
      // Exemplaires améliorés seulement par des livres, des livres de patate ou un recombobulator.
      if (nus.length < 3 || cle.includes(';')) continue;
      const garde = [];
      for (const x of l) {
        if (x.c.variante || !x.c.plus.length || x.c.plus.some(k => !['recombobulé', 'livres de patate', 'enchantements'].includes(k)) || x.pu < nus[0].pu * 1.1) continue;
        const v = [cle, x.pu, x.e.rarity_upgrades ? 1 : 0, x.e.hot_potato_count || 0, x.e.enchantments || {}];
        // Inutile si une annonce au moins aussi bonne coûte moins cher.
        if (!garde.some(g => g[2] >= v[2] && g[3] >= v[3] && Object.entries(v[4]).every(([k, n]) => (g[4][k] || 0) >= n))) garde.push(v);
      }
      a.push(...garde);
    }
    return { p, f: f.sort((x, y) => y[2] - y[1] - (x[2] - x[1])).slice(0, 400), a };
  }

  async function json(u) {
    for (let k = 0; ; k++) {
      try { const r = await fetch(API + u); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (!j.success) throw new Error('API'); return j; } catch (e) { if (k === 2) throw e; await new Promise(s => setTimeout(s, 1500)); }
    }
  }

  async function decoder(x, prix) {
    try {
      const { n, e, brut } = await objet(x.item_bytes), c = classer(e);
      return c && { c, e, n, brut, x, pu: prix / n, uuid: x.uuid, nom: x.item_name ? nomPropre(x.item_name, c) : '' };
    } catch { return null; } // annonce illisible : ignorée
  }

  // Ventes de la dernière minute : { t, l: [{ cle, s, pu, t, uuid, plus, comparable }] }.
  async function finies() {
    const j = await json('auctions_ended'), l = await Promise.all(j.auctions.filter(x => x.bin).map(x => decoder(x, x.price)));
    return { t: j.lastUpdated, tout: j.auctions.map(x => x.auction_id), l: l.filter(Boolean).map(o => ({ cle: o.c.cle, s: signer(o.e, o.brut).s, pu: Math.round(o.pu), t: o.x.timestamp, plus: o.c.plus.join(', '), comparable: !o.c.variante })) };
  }
  const enBref = f => f.l.filter(o => o.comparable).map(o => [o.cle, o.pu, o.t, o.plus]);
  const ventes = async () => enBref(await finies());

  // Les 1 000 annonces les plus récentes (l'API les classe de la plus récente à la plus ancienne), une seule page à lire.
  async function nouvelles() {
    const j = await json('auctions?page=0');
    const l = await Promise.all(j.auctions.filter(x => x.bin || !x.bids.length).map(x => decoder(x, x.starting_bid)));
    return { t: j.lastUpdated, l: l.filter(Boolean).map(o => {
      const { s, d } = signer(o.e, o.brut), x = o.x;
      return { cle: o.c.cle, s, d, pu: o.pu, n: o.n, uuid: o.uuid, nom: o.nom, titre: x.item_name, bin: !!x.bin, variante: o.c.variante, plus: o.c.plus.length > 0, tier: x.tier, cat: x.category, debut: x.start, fin: x.end, e: o.e };
    }) };
  }

  // Lit toutes les pages. suivi(faites, total) sert à afficher l'avancement.
  async function lire(suivi = () => {}) {
    const p0 = await json('auctions?page=0'), total = p0.totalPages, vus = new Set(), liste = [];
    let faites = 0, suivante = 1;
    const traiter = async j => {
      const l = j.auctions.filter(x => x.bin && !vus.has(x.uuid));
      l.forEach(x => vus.add(x.uuid));
      for (const o of await Promise.all(l.map(x => decoder(x, x.starting_bid)))) if (o) liste.push(o);
      suivi(++faites, total);
    };
    await traiter(p0);
    await Promise.all([1, 2, 3, 4].map(async () => { while (suivante < total) { const n = suivante++; await traiter(await json('auctions?page=' + n)); } }));
    return { t: p0.lastUpdated, ...indexer(liste), v: await ventes() };
  }
  // Annonces en cours d'un joueur et enchères où il a fait une offre. suivi(faites, total) rend false pour arrêter.
  async function joueur(id, suivi = () => true) {
    const p0 = await json('auctions?page=0'), total = p0.totalPages, vues = new Map();
    let faites = 0, suivante = 1, actif = true;
    const traiter = j => { for (const x of j.auctions) if (x.auctioneer === id || x.bids.some(b => b.bidder === id)) vues.set(x.uuid, x); if (suivi(++faites, total) === false) actif = false; };
    traiter(p0);
    await Promise.all([1, 2, 3, 4].map(async () => { while (actif && suivante < total) traiter(await json('auctions?page=' + suivante++)); }));
    const l = (await Promise.all([...vues.values()].map(async x => {
      const o = await decoder(x, x.starting_bid);
      return { uuid: x.uuid, cle: o?.c.cle || null, nom: (x.item_name || '').trim(), tier: x.tier, bin: !!x.bin, prix: x.starting_bid, haute: x.highest_bid_amount || 0, fin: x.end, vendeur: x.auctioneer === id, sienne: Math.max(0, ...x.bids.filter(b => b.bidder === id).map(b => b.amount)) };
    }))).sort((a, b) => a.fin - b.fin);
    return { t: p0.lastUpdated, ventes: l.filter(x => x.vendeur), offres: l.filter(x => x.sienne) };
  }
  // Élection : avantages en [nom, description, 1 si c'est celui que le candidat garde comme ministre].
  function election(e) {
    const c = l => l.map(p => [p.name, p.description.replace(/§./g, ''), p.minister ? 1 : 0]);
    return { t: e.lastUpdated, maire: e.mayor.name, perks: c(e.mayor.perks), ministre: e.mayor.minister && [e.mayor.minister.name, ...c([e.mayor.minister.perk])], vote: e.current && { annee: e.current.year, candidats: e.current.candidates.map(x => [x.name, x.votes || 0, c(x.perks)]) } };
  }
  // Allège un relevé complet pour l'enregistrer : ventes utiles seulement, élection en cours, prix arrondis.
  function rapport(r, ventes, e) {
    return { ...r, p: Object.fromEntries(Object.entries(r.p).map(([k, l]) => [k, l.map(x => typeof x === 'number' ? Math.round(x * 10) / 10 : x)])),
      v: ventes.filter(v => r.p[v[0]]?.[1] > v[1] && r.p[v[0]][3] >= 3).sort((a, b) => b[2] - a[2]).slice(0, 300),
      e: election(e) };
  }
  return { lire, joueur, ventes, finies, enBref, nouvelles, rapport, election, indexer, classer, signer, ajouts, nbt };
})();
if (typeof module !== 'undefined') module.exports = HDVLecture;
