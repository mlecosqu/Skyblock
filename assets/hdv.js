// Lecture de l'hôtel des ventes (API Hypixel) : même code dans le navigateur et dans scripts/hdv.js.
// Résultat : { t, p, f, a, v }
//   p[clé] = [prix le plus bas, prix le plus bas sans amélioration ou null, nombre en vente, dont sans amélioration, nom]
//   f = annonces sous le reste du marché : [clé, prix, annonce suivante, uuid, exemplaires sans amélioration, améliorations]
//   a = annonces améliorées : [id, prix, recombobulator 0/1, livres de patate, { enchantement: niveau }]
//   v = ventes toutes récentes : [clé, prix, date, améliorations]
const HDVLecture = (() => {
  const API = 'https://api.hypixel.net/v2/skyblock/', RARETES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];
  const NOMS_RARETE = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
  // Champs sans effet sur la valeur.
  const NEUTRE = new Set(['id', 'uuid', 'timestamp', 'modifier', 'originTag', 'donated_museum', 'boss_tier', 'spawnedFor', 'bossId', 'dungeon_skill_req', 'anvil_uses', 'petInfo', 'td_attune_mode', 'power_ability_scroll']);
  // Champs qui ne peuvent qu'augmenter la valeur, avec leur nom affiché.
  const PLUS = { rarity_upgrades: 'recombobulé', hot_potato_count: 'livres de patate', upgrade_level: 'étoiles', enchantments: 'enchantements', gems: 'gemmes', art_of_war_count: 'The Art of War', stats_book: 'Book of Stats', ability_scroll: 'parchemins', talisman_enrichment: 'enrichissement', skin: 'skin', dye_item: 'teinture', runes: 'rune' };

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
    return { n: i.Count || 1, e: i.tag?.ExtraAttributes || {} };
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
      const { n, e } = await objet(x.item_bytes), c = classer(e);
      return c && { c, e, n, pu: prix / n, uuid: x.uuid, nom: x.item_name ? nomPropre(x.item_name, c) : '' };
    } catch { return null; } // annonce illisible : ignorée
  }

  async function ventes() {
    const l = [];
    for (const x of (await json('auctions_ended')).auctions) if (x.bin) { const o = await decoder(x, x.price); if (o && !o.c.variante) l.push([o.c.cle, Math.round(o.pu), x.timestamp, o.c.plus.join(', ')]); }
    return l;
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
  return { lire, ventes, indexer, classer, nbt };
})();
if (typeof module !== 'undefined') module.exports = HDVLecture;
