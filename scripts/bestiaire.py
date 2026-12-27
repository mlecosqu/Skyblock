#!/usr/bin/env python3
"""Écrit data/bestiaire.js d'après constants/bestiary.json de NotEnoughUpdates. Usage : python3 scripts/bestiaire.py <neu>"""
import json, re, sys
from pathlib import Path
neu = Path(sys.argv[1]); d = json.loads((neu / 'constants/bestiary.json').read_text())
nu = lambda s: re.sub('§.', '', s).strip()
z, f = [], []
def lire(k, c):
    if not isinstance(c, dict): return
    if 'mobs' not in c:
        for a, v in c.items(): lire(k + '/' + a, v)
        return
    z.append([k, nu(c['name'])])
    for m in c['mobs']:
        t = m.get('bracketType')
        if t not in (None, 'CRITTERS'): sys.exit(f"Barème inconnu : {t} ({m['name']})")
        b = ('c' if t else '') + str(m['bracket']); s = (d['bracketSets'][t] if t else d['brackets'])[str(m['bracket'])]
        if m['cap'] not in s: sys.exit(f"Maximum hors barème : {m['name']}")
        # L'identifiant est celui de la première créature : la progression notée en dépend.
        f.append([nu(m['name']), len(z) - 1, b, m['cap'], m['mobs']])
for k, c in d.items():
    if k not in ('brackets', 'bracketSets'): lire(k, c)
ids = [x for m in f for x in m[4]]
if len(ids) != len(set(ids)): sys.exit('Une créature est dans deux familles.')
b = {**d['brackets'], **{'c' + k: v for k, v in d['bracketSets']['CRITTERS'].items()}}
Path(__file__).parent.parent.joinpath('data/bestiaire.js').write_text('// Généré par scripts/bestiaire.py, ne pas modifier à la main. b : kills cumulés par palier (c : créatures de chasse) ; z : zones ; f : [famille, zone, barème, kills au maximum, créatures du profil].\nwindow.BESTIAIRE=' + json.dumps({'b': b, 'z': z, 'f': f}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(f), 'familles,', len(z), 'zones,', sum(sum(v <= m[3] for v in b[m[2]]) for m in f), 'paliers')
