#!/usr/bin/env python3
"""Écrit data/monstres.js : créatures, boss, maires et description de quelques PNJ, d'après NotEnoughUpdates. Usage : python3 scripts/monstres.py <neu>"""
import json, re, subprocess, sys
from pathlib import Path
neu = Path(sys.argv[1]); racine = Path(__file__).resolve().parent.parent
# Codes de couleur et icônes propres au jeu (zone privée d'Unicode).
nu = lambda s: re.sub(r'\s+', ' ', re.sub('§.|[\ue000-\uf8ff]', '', s)).strip()
GENRE = {'Monster': 'monstre', 'MINIBOSS': 'miniboss', 'BOSS': 'boss', 'Sea Creature': 'mer', 'Event Monster': 'evenement', 'Event Sea Creature': 'mer', 'Mayor': 'maire', 'Retired Mayor': 'maire', 'Disgraced Special Mayor': 'maire'}
def paragraphes(l):
    p, a = [], []
    for x in [nu(x) for x in l] + ['']:
        if x: a.append(x)
        elif a: p.append(' '.join(a)); a = []
    return p
M, P, inconnus, noms = {}, {}, set(), {}
# Objets que le site ne nomme pas ailleurs : livres, éclats, variantes. Le nom d'un livre est sur sa première ligne.
def nommer(i):
    f = neu / 'items' / f'{i}.json'
    if i in noms or not re.search('[;-]|^SKYBLOCK_|^BOX_', i) or not f.exists(): return
    d = json.loads(f.read_text()); n = nu(d['displayname']); noms[i] = next((nu(x) for x in d['lore'] if re.search(r' [IVX]+$', nu(x))), n) if n == 'Enchanted Book' else n
for f in sorted((neu / 'items').glob('*.json')):
    m = re.search(r'_(NPC|MONSTER|BOSS|ANIMAL|MINIBOSS|SC)\.json$', f.name)
    if not m: continue
    d = json.loads(f.read_text()); n, t = re.fullmatch(r'(.*?)(?: ?\(([^()]*)\))?', nu(d['displayname'])).groups(); l = d.get('lore', [])
    if m[1] == 'NPC':
        p = [x for x in paragraphes(l)]
        if p: P[n + (' (Rift)' if t == 'Rift NPC' else '')] = p
        continue
    if t not in GENRE: inconnus.add((n, t)); continue
    e = {'g': GENRE[t]}; v, b = [], []
    if GENRE[t] == 'maire':
        # Nom de l'avantage (en vert), puis son texte.
        e['p'] = [[nu(x[0]), ' '.join(nu(y) for y in x[1:])] for x in (q.split('\n') for q in '\n'.join(l).split('\n\n')) if len(x) > 1]
        if not e['p']: inconnus.add((n, t)); continue
    else:
        p = paragraphes(l); types = [x for x in p if re.match(r'Mob [Tt]ypes?:', x)]
        if types: e['t'] = re.sub(r'^Mob [Tt]ypes?: ?', '', types[0])
        if t == 'BOSS' and re.search(r'^§8(Passive|Ability|At )', '\n'.join(l), re.M) or t == 'BOSS' and not types: e['a'] = [[nu(x[0]), ' '.join(nu(y) for y in x[(2 if x[1].startswith('§8') else 1):]), *([nu(x[1])] if x[1].startswith('§8') else [])] for x in (q.split('\n') for q in '\n'.join(l).split('\n\n')) if len(x) > 1 and nu(x[0])]
        else:
            p = [x for x in p if x not in types and not re.fullmatch(r'[A-Z ]*(SEA CREATURE|MONSTER)', x)]
            if p: e['d'] = p
        for r in d.get('recipes', []):
            if r['type'] != 'drops': continue
            nom = nu(r['name']); y = [r.get('level'), r.get('combat_xp') or None, r.get('fishing_xp') or None, r.get('coins') or None, nom if nom != n else None]
            while y and y[-1] is None: y.pop()
            if y and y not in v: v.append(y)
            if r.get('panorama'): e.setdefault('i', r['panorama'])
            for x in r['drops']:
                i, _, q = x['id'].partition(':'); ex = ' '.join(nu(z).lstrip('- ') for z in x.get('extra', [])); y = [i, q or None, x.get('chance'), ex or None]
                while y[-1] is None: y.pop()
                nommer(i)
                if y not in b: b.append(y)
        if v: e['v'] = v
        if b: e['b'] = b
    M[n] = e
version = subprocess.run(['git', '-C', str(neu), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.split()
s = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
(racine / 'data/monstres.js').write_text('// Généré par scripts/monstres.py d\'après NotEnoughUpdates (licence MIT) : ne pas modifier à la main. Textes en anglais, ceux de NEU.\n// g : genre, t : types, d : description, a : attaques, i : île, v : [niveau, XP de Combat, XP de Fishing, coins, nom de la version], b : [objet, quantité, chance, précision], p : avantages d\'un maire. a : [nom, texte, sorte].\n'
  f'window.MONSTRES = {{ source: {s(version)},\nm: {{\n' + ',\n'.join(f'{s(k)}:{s(v)}' for k, v in sorted(M.items())) + '},\nn: ' + s(P) + ',\nnoms: ' + s(noms) + ' };\n')
print(len(M), 'créatures,', sum('b' in x for x in M.values()), 'avec butins,', len(P), 'PNJ décrits. Non repris :', inconnus)
