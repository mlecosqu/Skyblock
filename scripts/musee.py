"""Régénère data/collections.js : objets du musée et façons de les obtenir qui manquent aux autres fichiers.

    python3 scripts/musee.py <neu>

À lancer après importer.py et flips.py. Source : NotEnoughUpdates-REPO (musée, butins, échanges, noms, liens du wiki).
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
lire = lambda f: json.loads(subprocess.check_output(['node', '-e', 'global.window={};require(process.argv[1]);console.log(JSON.stringify(Object.values(window)[0]))', str(ROOT / 'data' / f)], text=True))
M, F, J = json.load(open(NEU / 'constants' / 'museum.json')), lire('flips.js'), lire('jeu.js')
OBJ = {p.stem: json.load(open(p)) for p in (NEU / 'items').glob('*.json')}
nu = lambda s: re.sub('§.', '', s or '').strip()
RARETES = ['VERY SPECIAL', 'SPECIAL', 'MYTHIC', 'LEGENDARY', 'EPIC', 'RARE', 'UNCOMMON', 'COMMON']

sets = {k: sorted(set(v)) for k, v in M['sets_to_items'].items()}
simples = {i for l in M['items'].values() for i in l if i not in sets} | {p for s in sets.values() for p in s}
poissons = {i for i, j in OBJ.items() if i.endswith(('_THE_FISH', '_THE_FISH_2'))}
charmes = {i for i in OBJ if i.startswith('RIFT_TROPHY_')}
voulus = simples | poissons | charmes | {i for i in OBJ if i.endswith('_TRAVEL_SCROLL')}

butins, echanges = {}, {}
for j in OBJ.values():
    for r in j.get('recipes', []):
        if r['type'] == 'drops':
            for d in r['drops']:
                i = d['id'].split(':')[0]
                if i in voulus and nu(r.get('name')):
                    x = [nu(r['name']), nu(str(d.get('chance') or ''))]
                    if x not in butins.setdefault(i, []):
                        butins[i].append(x)
        elif r['type'] == 'trade' and r['result'].split(':')[0] in voulus:
            c, _, q = r['cost'].partition(':')
            echanges[r['result'].split(':')[0]] = {c: int(float(q or 1))}

noms, rangs, lies, wiki = {}, {}, [], {}
for i in sorted(voulus):
    j = OBJ.get(i)
    if not j:
        continue
    noms[i] = nu(j['displayname'])
    fin = nu(j['lore'][-1]) if j['lore'] else ''
    r = next((r for r in RARETES if r in fin), None)
    if r:
        rangs.setdefault(r.replace(' ', '_'), []).append(i)
    if any('Soulbound' in l for l in j['lore']):
        lies.append(i)
    for u in j.get('info') or []:
        m = re.match(r'https://hypixelskyblock\.minecraft\.wiki/w/([^?#]+)$', u)
        if m and 'User:' not in m[1]:
            wiki[i] = m[1]
            break

source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h %cs'], text=True).split()
sortie = {'source': {'commit': source[0], 'date': source[1]}, 'musee': M['items'], 'max': M['max_values'], 'xp': M['itemToXp'], 'suite': M['children'], 'sets': sets,
          'butins': butins, 'echanges': echanges, 'noms': noms, 'rangs': {k: ','.join(v) for k, v in rangs.items()}, 'lies': ','.join(lies), 'wiki': wiki}
f = ROOT / 'data' / 'collections.js'
f.write_text('// Généré par scripts/musee.py, ne pas modifier à la main.\nwindow.COLLECTIONS=' + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n')
subprocess.run(['node', str(ROOT / 'scripts' / 'compacter.js'), 'collections'], check=True)
print(f'{sum(map(len, M["items"].values()))} dons, {len(sets)} ensembles, {len(butins)} objets avec butin, {len(echanges)} échanges, {f.stat().st_size // 1000} ko')
