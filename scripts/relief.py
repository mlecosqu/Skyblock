"""Calcule le relief des îles pour la carte 3D, d'après les hauteurs du réseau de chemins de SkyHanni-REPO (MIT).

Usage : python3 scripts/relief.py chemin/vers/skyhanni-repo   (après scripts/zones.py)
Îles à ciel ouvert : une hauteur par case. Grottes : une liste de sols (case x, case z, hauteur, zone), car les étages se superposent.
"""
import base64
import heapq
import json
import math
import re
import subprocess
import sys
from collections import defaultdict
from multiprocessing import Pool
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = Path(sys.argv[1])
FICHIERS = eval(re.search(r'FICHIERS = (\{.*?\n\})', (ROOT / 'scripts' / 'zones.py').read_text(encoding='utf-8'), re.S)[1])
GROTTES = {'combat_3', 'mining_2', 'mining_3', 'dungeon_hub'}


def lire(var, f):
    js = f"global.window={{}};require({json.dumps(str(ROOT / 'data' / f))});console.log(JSON.stringify(window.{var}))"
    return json.loads(subprocess.check_output(['node', '-e', js], text=True))


def reseau(ile):
    pos, aretes, zone = {}, [], {}
    for f in FICHIERS[ile]:
        g = json.loads((REPO / 'constants' / 'island_graphs' / f'{f}.json').read_text(encoding='utf-8'))
        pos |= {f + k: tuple(map(float, n['Position'].split(':'))) for k, n in g.items()}
        aretes += [(f + k, f + o, c) for k, n in g.items() for o, c in (n.get('Neighbours') or {}).items() if f + o in pos and c < 40]
        file = [(0, f + k, n['Name']) for k, n in g.items() if {'area', 'small_area'} & set(n.get('Tags') or [])]
        heapq.heapify(file)
        while file:
            d, k, z = heapq.heappop(file)
            if k not in zone:
                zone[k] = z
                for o, c in (g[k[len(f):]].get('Neighbours') or {}).items():
                    heapq.heappush(file, (d + c, f + o, z))
    return pos, aretes, zone


def relief(args):
    ile, m, souls = args
    pos, aretes, zone = reseau(ile)
    xs = [x for _, p in m['terres'] for x in p[::2]] + [s[0] for s in souls]
    zs = [z for _, p in m['terres'] for z in p[1::2]] + [s[2] for s in souls]
    x0, z0 = math.floor(min(xs)) - 12, math.floor(min(zs)) - 12
    c = max(1.5, round(max(max(xs) - x0, max(zs) - z0) / 150 * 2) / 2)
    w, h = math.ceil((max(xs) + 12 - x0) / c), math.ceil((max(zs) + 12 - z0) / c)
    r = {'c': c, 'x0': x0, 'z0': z0, 'w': w, 'h': h}
    if ile in GROTTES:
        pts = [(*p, zone.get(k, '')) for k, p in pos.items()] + [(s[0], s[1] - 1, s[2], '') for s in souls]
        for a, b, _ in aretes:
            p, q = pos[a], pos[b]
            n = int(math.dist(p, q) / (c * 1.5))
            pts += [tuple(p[j] + (q[j] - p[j]) * t / (n + 1) for j in range(3)) + (zone.get(a, ''),) for t in range(1, n + 1)]
        cases, ray = defaultdict(list), 5.5 if ile != 'mining_3' else 7
        for x, y, z, n in pts:
            for i in range(int((x - ray - x0) / c), int((x + ray - x0) / c) + 1):
                for j in range(int((z - ray - z0) / c), int((z + ray - z0) / c) + 1):
                    d = math.hypot(x0 + (i + .5) * c - x, z0 + (j + .5) * c - z)
                    if d <= ray and 0 <= i < w and 0 <= j < h:
                        cases[i, j].append((y, d, n))
        noms, sols = [], bytearray()
        for (i, j), l in sorted(cases.items()):
            l.sort()
            groupe = []
            for p in l + [(1e9, 0, '')]:
                if groupe and p[0] - groupe[-1][0] > 5:
                    poids = [1 / (d * d + 2) for _, d, _ in groupe]
                    y = sum(g[0] * q for g, q in zip(groupe, poids)) / sum(poids)
                    n = min((g for g in groupe if g[2]), key=lambda g: g[1], default=(0, 0, ''))[2]
                    if n not in noms:
                        noms.append(n)
                    sols += bytes([i, j, max(0, min(255, round(y))), noms.index(n)])
                    groupe = []
                groupe.append(p)
        return ile, r | {'noms': noms, 'sols': base64.b64encode(sols).decode()}
    seaux = defaultdict(list)
    for x, y, z in pos.values():
        seaux[int(x // 16), int(z // 16)].append((x, y, z))
    g = [[0.0] * w for _ in range(h)]
    for j in range(h):
        for i in range(w):
            x, z, k, pres = x0 + (i + .5) * c, z0 + (j + .5) * c, 1, []
            while len(pres) < 10 and k < 12:
                pres = [p for a in range(int(x // 16) - k, int(x // 16) + k + 1) for b in range(int(z // 16) - k, int(z // 16) + k + 1) for p in seaux.get((a, b), ())]
                k += 1
            l = sorted(((p[0] - x) ** 2 + (p[2] - z) ** 2, p[1]) for p in pres)[:14]
            l = sorted((y, 1 / (d + 12)) for d, y in l)  # médiane pondérée : ni les tours ni les caves ne l'emportent
            reste = sum(q for _, q in l) * .5
            for y, q in l:
                reste -= q
                if reste <= 0:
                    break
            g[j][i] = y
    for _ in range(2):
        g = [[sum(g[b][a] for b in range(max(0, j - 1), min(h, j + 2)) for a in range(max(0, i - 1), min(w, i + 2))) / ((min(h, j + 2) - max(0, j - 1)) * (min(w, i + 2) - max(0, i - 1))) for i in range(w)] for j in range(h)]
    return ile, r | {'y': base64.b64encode(bytes(max(0, min(255, round(v))) for l in g for v in l)).decode()}


if __name__ == '__main__':
    iles, souls = lire('ILES', 'iles.js'), {i['id']: i['souls'] for i in lire('FAIRY', 'fairy.js')['iles']}
    with Pool() as p:
        d = dict(p.map(relief, [(k, m, souls[k]) for k, m in iles.items()], 1))
    commit = subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.strip()
    (ROOT / 'data' / 'relief.js').write_text('// Généré par scripts/relief.py, ne pas modifier à la main. Source : SkyHanni-REPO ' + commit + '.\nwindow.RELIEF='
                                             + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    subprocess.run(['node', str(ROOT / 'scripts' / 'compacter.js'), 'relief'], check=True)
    for k, v in d.items():
        b = base64.b64decode(v.get('y') or v['sols'])
        print(k, 'case', v['c'], v['w'], 'x', v['h'], 'hauteurs', (min(b), max(b)) if 'y' in v else (min(b[2::4]), max(b[2::4]), len(b) // 4, 'sols'), v.get('noms', ''))
