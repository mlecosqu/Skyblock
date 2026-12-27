"""Calcule le chemin à pied jusqu'à chaque fairy soul, sur le réseau de chemins de SkyHanni-REPO (MIT).

Usage : python3 scripts/chemins.py chemin/vers/skyhanni-repo   (après scripts/zones.py)
Pour chaque fairy soul : le trajet depuis le warp le plus proche, puis depuis le warp principal de l'île s'il est différent.
Écrit aussi data/marches.js : longueur à pied de chaque warp et de chaque fairy soul vers les autres, dans l'ordre de fairy.js.
Un point = x, y, z, puis un nom de zone si on y entre, ou -1 si on y arrive par un téléporteur ou un grand saut.
"""
import heapq
import json
import math
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = Path(sys.argv[1])
FICHIERS = eval(re.search(r'FICHIERS = (\{.*?\n\})', (ROOT / 'scripts' / 'zones.py').read_text(encoding='utf-8'), re.S)[1])
PRINCIPAL = {'hub': '/warp hub', 'combat_1': '/warp spider', 'crimson_isle': '/warp nether', 'combat_3': '/warp end', 'foraging_1': '/warp park', 'foraging_2': '/warp galatea', 'farming_1': '/warp barn',
             'mining_1': '/warp golem', 'mining_2': '/warp deep', 'mining_3': '/warp mines', 'winter': '/warp winter', 'dungeon_hub': '/warp dungeon_hub', 'fishing_1': '/warp bayou', 'lotus_atoll': '/warp lotus', 'foraging_3': '/warp torrhus'}


def apres(f, var):
    t = (ROOT / 'data' / f).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(t[t.index(f'window.{var}=') + len(var) + 8:])[0]


def ecart(p, a, b):
    d = [b[j] - a[j] for j in range(3)]
    n = sum(v * v for v in d)
    t = max(0, min(1, sum((p[j] - a[j]) * d[j] for j in range(3)) / n)) if n else 0
    return math.dist(p[:3], [a[j] + t * d[j] for j in range(3)])


def simplifier(l, tol=1.6):
    """Douglas-Peucker : garde les virages, les changements de zone et les téléporteurs."""
    if len(l) < 3:
        return l
    k, m = max(((i, ecart(l[i], l[0], l[-1])) for i in range(1, len(l) - 1)), key=lambda v: v[1])
    return simplifier(l[:k + 1])[:-1] + simplifier(l[k:]) if m > tol else [l[0], l[-1]]


iles, points, chemins, bilan, marches = apres('fairy.js', 'FAIRY')['iles'], apres('zones.js', 'POINTS'), {}, [], {}
for ile in iles:
    pos, voisins, zone, tele, bloc = {}, {}, {}, set(), {}
    for f in FICHIERS[ile['id']]:
        g = json.loads((REPO / 'constants' / 'island_graphs' / f'{f}.json').read_text(encoding='utf-8'))
        for k, n in g.items():
            pos[f + k] = tuple(map(float, n['Position'].split(':')))
            voisins[f + k] = [(f + o, c) for o, c in (n.get('Neighbours') or {}).items()]
            tags = set(n.get('Tags') or [])
            if tags & {'area', 'small_area'} and n['Name'] != 'no_area':
                zone[f + k] = n['Name'][0].upper() + n['Name'][1:]
    # Deux réseaux d'une même île se rejoignent là où leurs points se touchent.
    if len(FICHIERS[ile['id']]) > 1:
        a, b = [[k for k in pos if k.startswith(f)] for f in FICHIERS[ile['id']]]
        for p in a:
            for q in b:
                if math.dist(pos[p], pos[q]) < 4:
                    voisins[p].append((q, 1)), voisins[q].append((p, 1))
    departs = [(w[3], w[:3]) for w in points[ile['id']]['warps']] or [("Arrivée sur l'île", (-50, 69, 22))]
    pres = lambda p: min(pos, key=lambda n: math.dist(pos[n], p))

    def parcourir(deps):
        dist, prec, nom = {}, {}, {}
        file = [(0, pres(p), None, n) for n, p in deps]
        heapq.heapify(file)
        while file:
            d, k, v, n = heapq.heappop(file)
            if k in dist:
                continue
            dist[k], prec[k], nom[k] = d, v, n
            for o, c in voisins[k]:
                if o not in dist:
                    heapq.heappush(file, (d + c, o, k, n))
        return dist, prec, nom

    # Du point du réseau à la fairy soul elle-même, on ajoute la ligne droite.
    noeuds = [pres(s) for s in ile['souls']]
    bout = [math.dist(pos[k], s) for k, s in zip(noeuds, ile['souls'])]

    def depuis(p, plus):
        d = parcourir([('', p)])[0]
        return [round(d[k] + b + plus) if k in d else -1 for k, b in zip(noeuds, bout)]
    marches[ile['id']] = {'w': [[n, *depuis(p, 0)] for n, p in departs], 's': [depuis(s, b) for s, b in zip(ile['souls'], bout)]}

    essais = [parcourir(departs)]
    if len(departs) > 1:
        essais.append(parcourir([d for d in departs if d[0] == PRINCIPAL[ile['id']]]))
    for s in ile['souls']:
        but, res = pres(s), []
        for dist, prec, nom in essais:
            if but not in dist:
                continue
            l, k = [], but
            while k:
                l.append(k)
                k = prec[k]
            l.reverse()
            if res and res[0][0] == nom[but]:
                continue
            pts, tour, garde = [], None, []
            for j, k in enumerate(l):
                p = [round(v) for v in pos[k]]
                saut = j and math.dist(pos[k], pos[l[j - 1]]) > 40
                if saut:
                    p.append(-1)
                    pts[-1:] = [pts[-1]]
                    garde.append(len(pts) - 1)
                elif k in zone and zone[k] != tour:
                    p.append(zone[k])
                    tour = zone[k]
                if len(p) > 3:
                    garde.append(len(pts))
                pts.append(p)
            pts.append(list(s[:3]))
            bornes = sorted({0, len(pts) - 1, *garde})
            fin = [pts[0]]
            for a, b in zip(bornes, bornes[1:]):
                fin += simplifier(pts[a:b + 1])[1:]
            res.append([nom[but], fin])
        bilan.append((ile['id'], len(res)))
        if res:
            chemins[f"{ile['id']}:{','.join(f'{v:g}' for v in s)}"] = res
commit = subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.strip()
(ROOT / 'data' / 'chemins.js').write_text('// Généré par scripts/chemins.py, ne pas modifier à la main. Source : SkyHanni-REPO ' + commit + '.\nwindow.CHEMINS='
                                          + json.dumps(chemins, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
(ROOT / 'data' / 'marches.js').write_text('// Généré par scripts/chemins.py, ne pas modifier à la main. Source : SkyHanni-REPO ' + commit + '. -1 : pas de chemin connu.\nwindow.MARCHES='
                                          + json.dumps(marches, separators=(',', ':')) + ';\n', encoding='utf-8')
subprocess.run(['node', str(ROOT / 'scripts' / 'tours.js')], check=True)
print(len(chemins), 'chemins ; sans chemin :', [b[0] for b in bilan if not b[1]])
