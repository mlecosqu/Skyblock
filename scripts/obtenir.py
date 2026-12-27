"""Régénère data/provenances.js : ce qui donne chaque objet du jeu en jouant (créatures, boss, coffres), et sa page du wiki.

    python3 -I scripts/obtenir.py <neu>

Sources : NotEnoughUpdates-REPO, puis data/coffres.js et data/butins.js (Kuudra) pour ce que NEU n'a pas. À lancer après descriptions.py et coffres.py.
b : identifiant -> [créature ou boss, chance de base, île, coffre], les meilleures chances d'abord. w : page du wiki des objets dont aucune origine n'est connue.
L'île vient du décor de la fiche NEU : « hub » et « dynamic » y servent aussi par défaut, donc ils ne sont pas repris.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
nu = lambda s: re.sub('§.', '', s or '').strip()
def lu(f):
    # Par node : certains fichiers se déplient au chargement (scripts/compacter.js).
    return json.loads(subprocess.check_output(['node', '-e', 'global.window={};global.L=(f,e)=>f;require(process.argv[1]);console.log(JSON.stringify(Object.values(window)[0]))', str(ROOT / 'data' / f)], text=True))

F = lu('flips.js')
ECLATS = {a['internalName']: a['bazaarName'] for a in json.load(open(NEU / 'constants' / 'attribute_shards.json'))['attributes']}
D = {**dict.fromkeys([*lu('prix.js')['p'], *lu('jeu.js')['noms'], *F['noms'], *lu('accessoires.js')['noms']]), **lu('descriptions.js')['d']}
nombre = lambda c: float(m[0]) if (m := re.match(r'[\d.]+', c)) else -1.0
b, fiches = {}, {p.stem: json.load(open(p)) for p in sorted((NEU / 'items').glob('*.json'))}
def noter(i, x):
    l = b.setdefault(i, [])
    if i not in D: return
    k = next((k for k, y in enumerate(l) if y[0] == x[0] and y[3] == x[3]), None)
    if k is None: l.append(x)
    elif nombre(x[1]) > nombre(l[k][1]): l[k] = x

for j in fiches.values():
    for r in j.get('recipes', []):
        if r['type'] != 'drops' or not nu(r.get('name')): continue
        ile = r.get('panorama') if r.get('panorama') not in ('hub', 'dynamic') else None
        for d in r['drops']:
            coffre = next((m[1] for e in d.get('extra') or [] if (m := re.match(r'Found in: (\w+) Chest', nu(e)))), None)
            noter(ECLATS.get(d['id'], d['id'].split(':')[0]), [nu(r['name']), nu(str(d.get('chance') or '')), ile, coffre])
neu = {i for i, l in b.items() if l}
BOSS = dict(zip('1234567', ['Bonzo', 'Scarf', 'The Professor', 'Thorn', 'Livid', 'Sadan', 'Necron']))
s = (ROOT / 'data' / 'coffres.js').read_text()
for c in json.loads(re.sub(r',\s*\]', ']', s[s.index('window.COFFRES=') + 15:].strip().split(';\n')[0].rstrip(';'))):
    for x, m in zip(c['l'], c['m']):
        if x[0] not in neu and m > 0 and not x[0].startswith('ESSENCE_'):
            noter(x[0], [BOSS[c['e'][1]] + (' (Master Mode)' if c['e'][0] == 'M' else ''), f'{min(m, 100):.3g}%', 'dungeon', c['t']])
for t in '12345':
    for l in lu('butins.js')['b'][f'KUUDRA_{t}']:
        for x in l:
            if isinstance(x, list) and x[0] not in neu and not x[0].startswith('ESSENCE_'): noter(x[0], [f'Kuudra, Tier {t}', f'{x[2]:.3g}%', 'crimson_isle', None])

boutiques = {x[0] for x in F['boutiques']}
b = {i: sorted(l, key=lambda x: -nombre(x[1])) for i, l in sorted(b.items()) if l}
for l in b.values():
    for x in l:
        while x and x[-1] in (None, ''): x.pop()
w = {}
for i in D:
    if i in b or i in F['recettes'] or i in boutiques: continue
    for u in fiches.get(i, {}).get('info') or []:
        if (m := re.match(r'https://hypixelskyblock\.minecraft\.wiki/w/([^?#]+)$', u)) and 'User:' not in m[1]:
            w[i] = m[1]; break
source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h'], text=True).strip()
f = ROOT / 'data' / 'provenances.js'
f.write_text('// Généré par scripts/obtenir.py, ne pas modifier à la main.\nwindow.PROVENANCES=' + json.dumps({'source': source, 'b': b, 'w': w}, ensure_ascii=False, separators=(',', ':')) + ';\n'
             + '// Complète les données du musée, à charger après elles et après les accessoires.\nif (window.COLLECTIONS) { Object.assign(window.COLLECTIONS.butins, window.PROVENANCES.b); window.COLLECTIONS.wiki = { ...window.PROVENANCES.w, ...window.COLLECTIONS.wiki }; }\n')
print(f'{len(b)} objets avec une créature ou un coffre, {len(w)} pages du wiki, {f.stat().st_size // 1000} ko')
