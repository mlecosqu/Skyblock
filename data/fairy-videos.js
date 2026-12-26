if (typeof L === 'undefined') require('../assets/langue.js');
// Rédigé à la main. Vidéos YouTube qui montrent les vrais emplacements en jeu. Existence, titre et auteur vérifiés
// le 26 décembre 2026 (oEmbed de YouTube) ; les vidéos n'ont pas été regardées en entier. Simples liens, rien n'est intégré.
// v : vidéo, p : playlist, a : auteur, n : nombre de fairy souls montrées, d : date, debut : seconde où la partie utile commence.
// t : seconde pour une fairy soul précise, d'après les chapitres écrits par l'auteur. Seulement quand le chapitre désigne
// clairement un lieu ; sinon, rien. zones (Hub) : une vidéo par zone ; les fairy souls sans zone sûre renvoient à la playlist.
window.FAIRY_VIDEOS = {
  hub: { p: 'PLosfcRdb8lP3JdBXR6XZIonfDvmIJTSeo', a: 'Cangbino', n: 80, d: L('février 2026', 'February 2026'), note: L("Le Fishing Outpost a été refait en décembre 2026, après ces vidéos.", 'The Fishing Outpost was redone in December 2026, after these videos.'), zones: [
    { nom: 'Coal Mine', v: 'ITYn5n-ft6I', n: 4, s: ['-11,73,-164', '-3,79,-147', '15,82,-127', '8,64,-137'] },
    { nom: 'Forest', v: 'dFgj1cdtTUQ', n: 3, s: ['-106,85,-22', '-116,73,-20', '-188,79,-56'] },
    { nom: 'Graveyard', v: 'wzc3Kzx3aF8', n: 3, s: ['-117,73,-163', '-127,75,-185', '-77,74,-152'] },
    { nom: 'Ruins', v: 'WRs0qO7tcik', n: 17, s: ['-133,74,133', '-152,67,123', '-166,79,93', '-183,80,29', '-191,102,109', '-195,55,153', '-207,100,66', '-214,103,89', '-229,123,84', '-233,86,84', '-245,75,149', '-248,74,125', '-252,132,51', '-259,114,85', '-260,96,48', '-261,56,115', '-262,102,67'] },
    { nom: 'Mountain', v: 'yFMsz7qTMJU', n: 14, s: ['-21,156,69', '-22,167,66', '-3,193,62', '-38,194,65', '-48,117,129', '-50,132,62', '-52,161,73', '-56,115,58', '-60,107,33', '-9,188,70', '10,178,52', '12,134,72', '9,104,64', '27,84,83'] },
    { nom: 'Wizard Tower', v: 'ARFJVBq_wG0', n: 5, s: ['41,106,101', '44,121,88', '45,117,94', '45,148,98', '49,77,93'] },
    { nom: 'Wilderness', v: 'Q7E2PsvzOkM', n: 11, s: ['103,67,110', '119,119,124', '123,68,152', '132,144,114', '145,69,173', '147,60,141', '78,109,87', '82,61,196'] },
    { nom: 'Colosseum', v: 'WwTmfZ1czI4', n: 2, s: ['185,62,149', '190,90,112'] },
    { nom: 'Farm', v: 'kUzLmxYYuCA', n: 6, s: ['61,80,-139', '82,97,-139', '87,68,-154', '136,74,-105'] },
    { nom: 'Village', v: 'fzCAXnJuKLw', n: 12, s: ['18,68,-3', '38,67,-36'] }] },
  combat_1: { v: 'ADzZ2z_Vf7Y', a: 'Cangbino', n: 19 },
  crimson_isle: { v: 'o1XxCOOpOJQ', a: 'Cangbino', n: 29, d: '2022' },
  combat_3: { v: 'oYkPCCzv1nI', a: 'Cangbino', n: 12, d: '2020' },
  foraging_1: { v: 'TzvR_JyD8Tg', a: 'Cangbino', n: 12, d: '2025' },
  foraging_2: { v: 'cMaxxNi0Taw', a: 'Cangbino', n: 12, d: '2025' },
  foraging_3: { v: 'bGI0UTkm4Nk', a: 'ArabicDuck', debut: 2972, d: L('août 2026', 'August 2026') },
  safari: { v: 'MKZweyD9bHc', a: 'blz3', n: 4, d: L('août 2026', 'August 2026'), t: { '-162,60,63': 0, '40,63,-14': 31, '-76,40,-32': 52, '5,106,18': 76 } },
  farming_1: { v: '8SngNVcHV-U', a: 'Cangbino', n: 20, d: L('avril 2021', 'April 2021'), t: { '96,96,-287': 83, '99,112,-275': 83, '145,77,-374': 130, '279,112,-541': 278, '387,78,-365': 315, '254,70,-493': 560, '193,66,-468': 589, '271,56,-361': 625 } },
  mining_2: { v: 'fnxSM6_uqWE', a: 'Cangbino', n: 21 },
  mining_3: { v: 'qIW81smvQQc', a: 'Cangbino', n: 15 },
  winter: { v: 'JPr9s4g3spw', a: 'Cangbino', n: 5 },
  dungeon_hub: { v: 'lDKj4AU9jP4', a: 'Cangbino', n: 7 },
  fishing_1: { v: 'ogasVe4DJS0', a: 'Derailious', n: 5, d: '2025', t: { '72,115,-12': 117 } },
  lotus_atoll: { v: 'i6xL4Tr4EbQ', a: 'Derailious', n: 6, d: '2026', t: { '1,70,-15': 26, '12,66,28': 26, '24,142,-68': 50, '86,65,-12': 83, '89,78,27': 107, '70,118,8': 130 } }
  // mining_1 (Golemforge, décembre 2026) : aucune vidéo trouvée le 26 décembre 2026.
};
