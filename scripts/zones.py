"""Associe chaque fairy soul au nom de sa zone et met à jour portails et warps, d'après le réseau de chemins de SkyHanni-REPO (MIT).

Usage : python3 scripts/zones.py chemin/vers/skyhanni-repo   (après scripts/importer.py)
"""
import heapq
import json
import math
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = Path(sys.argv[1])
FICHIERS = {
    'hub': ['HUB'], 'combat_1': ['SPIDER_DEN'], 'crimson_isle': ['CRIMSON_ISLE'], 'combat_3': ['THE_END'], 'foraging_1': ['THE_PARK'],
    'foraging_2': ['GALATEA'], 'farming_1': ['THE_FARMING_ISLANDS'], 'mining_1': ['GOLD_MINES'], 'mining_2': ['DEEP_CAVERNS'],
    'mining_3': ['DWARVEN_MINES', 'GLACITE_TUNNELS'], 'winter': ['WINTER'], 'dungeon_hub': ['DUNGEON_HUB'], 'fishing_1': ['BACKWATER_BAYOU'],
    'lotus_atoll': ['LOTUS_ATOLL'], 'foraging_3': ['TORRHUS_CANYON'], 'safari': ['SAFARI'],
}
texte = (ROOT / 'data' / 'fairy.js').read_text(encoding='utf-8')
iles = json.loads(texte[texte.index('=') + 1:].rstrip().rstrip(';'))['iles']
NOMS = {f: i['nom'] for i in iles for f in FICHIERS[i['id']]}
zones, loin, points, retires = {}, [], {}, []
for ile in iles:
    pos, zone, portails, warps = {}, {}, {}, {}
    for f in FICHIERS[ile['id']]:
        g = json.loads((REPO / 'constants' / 'island_graphs' / f'{f}.json').read_text(encoding='utf-8'))
        pos |= {f + k: tuple(map(float, n['Position'].split(':'))) for k, n in g.items()}
        for n in g.values():
            p = [float(c) for c in n['Position'].split(':')]
            if 'jump_pad' in (n.get('Tags') or []) and n['Name'] in NOMS:
                portails[NOMS[n['Name']]] = p
            if 'warp' in (n.get('Tags') or []):
                warps[n['Name'].lower()] = p
        # Chaque point prend la zone nommée la plus proche en suivant les chemins.
        file = [(0, f + k, n['Name']) for k, n in g.items() if {'area', 'small_area'} & set(n.get('Tags') or [])]
        heapq.heapify(file)
        while file:
            d, k, z = heapq.heappop(file)
            if k in zone:
                continue
            zone[k] = z
            for o, c in (g[k[len(f):]].get('Neighbours') or {}).items():
                if f + o not in zone:
                    heapq.heappush(file, (d + c, f + o, z))
    # SkyHanni est plus à jour pour les portails ; on garde les autres s'ils sont près d'un chemin.
    pres = lambda p: min(math.dist(q, p[:3]) for q in pos.values()) <= 15
    p2, w2 = {p[3]: p[:3] for p in ile['portails'] if p[3] in portails or pres(p)} | portails, []
    for w in ile['warps']:
        if w[3] in warps or pres(w):
            w2.append([*warps.get(w[3], w[:3]), w[3]])
        else:
            retires.append(w[3])
    groupes = []
    for nom, p in p2.items():
        g = next((g for g in groupes if math.dist(g[:3], p) < 3), None)
        if g:
            g[3] += ' et ' + nom
        else:
            groupes.append([*p, nom])
    points[ile['id']] = {'portails': groupes, 'warps': w2}
    for s in ile['souls']:
        k = min(pos, key=lambda n: math.dist(pos[n], s))
        if math.dist(pos[k], s) > 8:
            loin.append((ile['id'], s))
        elif zone.get(k, 'no_area') != 'no_area':
            zones[f"{ile['id']}:{','.join(f'{v:g}' for v in s)}"] = zone[k][0].upper() + zone[k][1:]
commit = subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.strip()
(ROOT / 'data' / 'zones.js').write_text('// Généré par scripts/zones.py, ne pas modifier à la main. Source : SkyHanni-REPO ' + commit + '.\nwindow.ZONES='
                                        + json.dumps(zones, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.POINTS=' + json.dumps(points, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f"{len(zones)} fairy souls situées sur {sum(len(i['souls']) for i in iles)} ; à plus de 8 blocs d'un chemin : {loin}")
print('Warps retirés, trop loin de tout chemin connu :', retires)
