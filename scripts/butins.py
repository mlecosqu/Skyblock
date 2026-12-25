"""Régénère data/butins.js : tables de butin des créatures citées dans data/taches.js.

    python3 scripts/butins.py <neu>

Source : NotEnoughUpdates-REPO. Un butin sans probabilité chiffrée est compté à part, jamais estimé.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
cles = json.loads(subprocess.check_output(['node', '-e', 'global.window={};require(process.argv[1]);console.log(JSON.stringify([...new Set(window.TACHES.map(t=>t.k).filter(Boolean))]))', str(ROOT / 'data' / 'taches.js')], text=True))
eclats = {a['internalName']: a['bazaarName'] for a in json.load(open(NEU / 'constants' / 'attribute_shards.json'))['attributes']}
prix = json.loads(re.search(r'window\.PRIX=(.*);', (ROOT / 'data' / 'prix.js').read_text()).group(1))['p']


def ident(i):
    if i in eclats:
        return eclats[i]
    m = re.fullmatch(r'(.+);(\d+)', i)
    if m and f'ENCHANTMENT_{m[1]}_{m[2]}' in prix:
        return f'ENCHANTMENT_{m[1]}_{m[2]}'
    return re.sub(r'-(\d+)$', r':\1', i)


sortie = {}
for k in cles:
    r = next(r for r in json.load(open(NEU / 'items' / f'{k}.json'))['recipes'] if r['type'] == 'drops' and r['drops'])
    connus, inconnus = [], []
    for d in r['drops']:
        i, _, q = d['id'].partition(':')
        c = re.fullmatch(r'([\d.]+)%', str(d.get('chance', '')))
        if i.startswith('SKYBLOCK_'):
            continue
        # Un éclat certain vient d'un piège ou d'un lasso (chasse), pas du combat.
        if c and not (float(c[1]) == 100 and i in eclats):
            connus.append([ident(i), float(q or 1), float(c[1])])
        else:
            inconnus.append(ident(i))
    sortie[k] = [connus, inconnus]
source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h'], text=True).strip()
(ROOT / 'data' / 'butins.js').write_text('// Généré par scripts/butins.py, ne pas modifier à la main.\nwindow.BUTINS=' + json.dumps({'source': source, 'b': sortie}, separators=(',', ':')) + ';\n')
print(len(sortie), 'tables')
