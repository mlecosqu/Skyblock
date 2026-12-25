"""Régénère data/minions.js : niveaux XII vendus par un PNJ, avec vitesse et stockage.

    python3 -I scripts/minions.py <neu>

Source : NotEnoughUpdates-REPO. À lancer après l'importateur.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
propre = lambda s: re.sub('§.', '', s)
MONNAIE = {'SKYBLOCK_COIN': 'coins', 'SKYBLOCK_PELT': 'Pelts', 'SKYBLOCK_NORTH_STAR': 'North Stars'}
xii = {}
for f in sorted((NEU / 'items').glob('*_NPC.json')):
    d = json.load(open(f))
    for r in d.get('recipes') or []:
        m = re.fullmatch(r'(.+)_GENERATOR_12', str(r.get('result', '')).split(':')[0])
        if not m or r['type'] != 'npc_shop':
            continue
        o = json.load(open(NEU / 'items' / f'{m[1]}_GENERATOR_12.json'))
        lire = lambda mot: next((float(x[1].replace(',', '')) for l in o['lore'] if (x := re.search(mot + r': ([\d.,]+)', propre(l)))), None)
        e = xii.setdefault(m[1], {'pnj': [], 'coins': 0, 'autre': {}, 'i': {}, 't': [lire('Time Between Actions'), lire('Max Storage')]})
        e['pnj'].append(re.sub(r' \(.*', '', propre(d['displayname'])))
        for c in r['cost']:
            i, _, q = c.partition(':')
            q = int(q or 1)
            if '_GENERATOR_' in i:
                continue
            if i == 'SKYBLOCK_COIN':
                e['coins'] = q
            elif i in MONNAIE:
                e['autre'][MONNAIE[i]] = q
            elif i.startswith('SKYBLOCK_'):
                sys.exit(f'Monnaie inconnue : {i}')
            else:
                e['i'][re.sub(r'-(\d+)$', r':\1', i)] = q
source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h'], text=True).strip()
(ROOT / 'data' / 'minions.js').write_text('// Généré par scripts/minions.py, ne pas modifier à la main.\nwindow.MINIONS=' + json.dumps({'source': source, 'xii': dict(sorted(xii.items()))}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(xii), 'niveaux XII')
