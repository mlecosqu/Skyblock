// Règles du « Stats Tuning » de Maxwell, rédigées à la main. Aucune ne vient de mémoire : sources et dates en bas de fichier.
// Valeurs par point : page Maxwell du wiki, identiques aux captures du menu du jeu envoyées par Moran le 2 janvier 2027. Mêmes valeurs que MES_STATS.reglage (testé).
window.TUNING = {
  // Clé du profil Hypixel -> [stat, valeur d'un point].
  valeurs: { health: ['Health', 5], defense: ['Defense', 1], walk_speed: ['Speed', 1.5], strength: ['Strength', 1], critical_damage: ['Crit Damage', 1], critical_chance: ['Crit Chance', .2], attack_speed: ['Attack Speed', .3], intelligence: ['Intelligence', 2] },
  // Un point tous les 10 d'Accessory Power. Attribut Tuning Box : 1 point par niveau.
  // Aussi, mais introuvables dans le profil : Accessory Enrichment (1 par accessoire Legendary ou Mythic) et Liquid Tuning (1 par objet bu, 8 au plus).
  // Le menu du jeu ne cite que l'Accessory Power et les enrichissements : Tuning Box et Liquid Tuning à vérifier en jeu.
  parPouvoir: 10, boite: ['tuning_box', 'LEGENDARY'], liquide: 8,
  // Au-delà, un point ne sert plus, sauf objet qui relève la limite.
  limites: { 'Crit Chance': 100, 'Attack Speed': 100, Speed: 400 },
  // Attack Speed qu'il faut pour gagner un vingtième de seconde à l'épée (page Attack Speed).
  paliers: [5.263, 17.647, 33.333, 53.846, 81.818],
  // [page du wiki, dernière modification de la page], lues le 2 janvier 2027.
  lu: '2027-01-02', sources: [['Maxwell', '2026-11-21'], ['Attack_Speed', '2026-11-29'], ['Speed', '2026-12-22'], ['Accessory_Enrichment', '2026-12-12'], ['Liquid_Tuning', '2026-12-27'], ['Attributes', null]],
};
