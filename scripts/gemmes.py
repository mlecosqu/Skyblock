"""Écrit data/gemmes.js : stats des gemmes par palier et rareté (NEU), emplacements de chaque objet et prix pour les ouvrir (API officielle).

Usage : python3 -I scripts/gemmes.py <dossier NotEnoughUpdates-REPO> <items.json de api.hypixel.net/v2/resources/skyblock/items>"""
import json, sys
from pathlib import Path

NEU, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
R, Q = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE'], ['ROUGH', 'FLAWED', 'FINE', 'FLAWLESS', 'PERFECT']
j = json.loads((NEU / 'constants' / 'gemstones.json').read_text())
g = {}
for k, v in j['gemstoneTypes'].items():
    # Divine n'est donné que pour les gemmes de minage : ailleurs, valeur du palier Mythic, qui est un minimum.
    g[k] = [v['statName'], [[v['stats'][q].get(r, v['stats'][q]['MYTHIC']) for r in R] for q in Q]]
# NEU garde l'ancienne valeur de la Citrine, moitié trop basse : wiki (page Gemstone Slot, 28 décembre 2026) et capture de Moran.
if g['CITRINE'][1][4][4] == 8: g['CITRINE'][1] = [[y * 2 for y in x] for x in g['CITRINE'][1]]
motifs = {}
for x in json.loads(Path(sys.argv[2]).read_text())['items']:
    l = []
    for s in x.get('gemstone_slots') or []:
        c = [['SKYBLOCK_COIN', y['coins']] if y['type'] == 'COINS' else [y['item_id'], y['amount']] for y in s.get('costs') or []]
        n = 0
        for y in s.get('requirements') or []:
            assert y['type'] == 'ITEM_DATA' and y['data_key'] == 'levelable_lvl', y
            n = int(y['value'])
        l.append([s['slot_type'], c] + ([n] if n else []))
    if l: motifs.setdefault(json.dumps(l, separators=(',', ':')), []).append(x['id'])
# Gemmes acceptées par les emplacements qui en prennent plusieurs : wiki, page Gemstone Slot. Chisel : effets de fouille, pas des stats.
t = {'COMBAT': ['RUBY', 'AMETHYST', 'SAPPHIRE', 'JASPER', 'ONYX', 'OPAL'], 'DEFENSIVE': ['RUBY', 'AMETHYST', 'OPAL'], 'MINING': ['JADE', 'AMBER', 'TOPAZ'], 'UNIVERSAL': list(g), 'CHISEL': []}
inconnus = {s[0] for m in motifs for s in json.loads(m)} - set(t) - set(g)
assert not inconnus, inconnus
f = ROOT / 'data' / 'gemmes.js'
f.write_text('// Généré par scripts/gemmes.py, ne pas modifier à la main.\nwindow.GEMMES=' + json.dumps({'g': g, 't': t, 'r': [j['removalCosts'][q] for q in Q], 's': [[','.join(v), json.loads(k)] for k, v in motifs.items()]}, separators=(',', ':')) + ';\n')
print(sum(len(v) for v in motifs.values()), 'objets,', len(motifs), 'motifs,', f.stat().st_size // 1000, 'ko')
