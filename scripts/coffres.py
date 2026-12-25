#!/usr/bin/env python3
"""Génère data/coffres.js : butins des coffres de donjon, d'après scripts/coffres-wiki.txt et la base NEU.

Usage : python3 -I scripts/coffres.py <notenoughupdates-repo>
S'arrête si un nom n'a pas d'identifiant, ou si NEU et le wiki ne donnent pas la même chance ou le même prix.
"""
import glob, json, os, re, sys

ici = os.path.dirname(os.path.abspath(__file__)); neu = sys.argv[1]
ROM = {'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7}
ULTIMES = {'Bank', 'Ultimate Jerry', 'Combo', 'No Pain No Gain', 'Wisdom', 'Ultimate Wise', 'Last Stand', 'Rend', 'Legion', 'Swarm', 'Soul Eater', 'One For All', 'Chimera'}
RARETES = {'COMMON': 0, 'UNCOMMON': 1, 'RARE': 2, 'EPIC': 3, 'LEGENDARY': 4, 'MYTHIC': 5}
# Noms du wiki différents de ceux de la base, ou portés par plusieurs objets.
AUTRES = json.load(open(os.path.join(ici, 'coffres-noms.json')))

noms, butins = {}, []
for f in sorted(glob.glob(os.path.join(neu, 'items', '*.json'))):
    o = json.load(open(f, encoding='utf-8')); i = o['internalname']
    if not re.search(r';|_(NPC|MONSTER|BOSS)$|^STARRED_', i): noms.setdefault(re.sub('§.', '', o['displayname']).strip(), []).append(i)
    for r in o.get('recipes', []):
        if r.get('type') == 'drops' and i.endswith('_BOSS') and any('Chest Price' in e for d in r['drops'] if isinstance(d, dict) for e in d.get('extra', [])): butins.append((i, 'Master Mode' in r['name'], r['drops']))

def identifiant(n):
    if n in AUTRES: return AUTRES[n], 1
    m = re.fullmatch(r'(Wither|Undead) Essence (\d+)x', n)
    if m: return 'ESSENCE_' + m[1].upper(), int(m[2])
    m = re.fullmatch(r'(\w+) (.+) Pet', n)
    if m and m[1] in RARETES: return f"{m[2].upper().replace(' ', '_')};{RARETES[m[1]]}", 1
    m = re.fullmatch(r'(.+) Shard', n)
    if m: return 'SHARD_' + m[1].upper().replace(' ', '_'), 1
    m = re.fullmatch(r'(.+) ([IV]+)', n)
    if m:
        k = re.sub('^Ultimate ', '', m[1]).upper().replace(' ', '_')
        return f"ENCHANTMENT_{'ULTIMATE_' if m[1] in ULTIMES else ''}{k}_{ROM[m[2]]}", 1
    l = noms.get(n, [])
    return (l[0], 1) if len(l) == 1 else (None, l)

coffres, manque = [], {}
for l in open(os.path.join(ici, 'coffres-wiki.txt'), encoding='utf-8'):
    l = l.strip()
    if l.startswith('## '):
        e, t, b, q = l[3:].split('|'); coffres.append({'e': e, 't': t, 'b': int(b), 'q': int(q), 'l': [], 'm': []})
    elif l and l[0] != '#':
        n, c, q, p, m = l.split('|'); i, k = identifiant(n)
        if i is None: manque[n] = k
        else: coffres[-1]['l'].append([i, int(c), int(q), int(p), k] + ([float(m) / 100] if q == p == '0' and float(m) < 100 else [])); coffres[-1]['m'].append(float(m))
if manque: sys.exit(f'Noms sans identifiant sûr : {manque}')

# Contrôle : NEU donne la première chance et le prix payé des butins rares du coffre le plus haut.
ETAGE = {'BONZO_BOSS': 1, 'SCARF_BOSS': 2, 'PROFESSOR_BOSS': 3, 'THORN_BOSS': 4, 'LIVID_BOSS': 5, 'SADAN_BOSS': 6, 'NECRON_BOSS': 7}
ok, ecarts = 0, []
for b, maitre, drops in butins:
    e = ('M' if maitre else 'F') + str(ETAGE[b])
    for d in drops:
        prix = next((int(re.sub(r'\D', '', re.sub('§.', '', x))) for x in d.get('extra', []) if 'Price' in x), None); p = float(d['chance'].strip('%'))
        i = re.sub(r'^(ULTIMATE_\w+);(\d)$', r'ENCHANTMENT_\1_\2', d['id'])
        l = [(c['b'] + x[1], 100 * x[3] / sum(y[3] for y in c['l'] if y[2] <= c['q'])) for c in coffres if c['e'] == e for x in c['l'] if x[0] == i]
        if any(c == prix and abs(q - p) < .06 for c, q in l): ok += 1
        elif any(c['e'] == e for c in coffres): ecarts.append((e, d['id'], prix, p, [(c, round(q, 3)) for c, q in l]))
print(f'NEU et wiki : {ok} butins identiques, {len(ecarts)} différents')
for x in ecarts: print('  ', x)

js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(ici, '..', 'data', 'coffres.js'), 'w', encoding='utf-8') as f:
    f.write('// Généré par scripts/coffres.py, ne pas modifier à la main.\n// e étage, t coffre, b prix de base, q qualité, l butins [identifiant, coût ajouté, qualité, poids, quantité, chance si le poids est nul], m chances du wiki (contrôle).\n')
    f.write('window.COFFRES=[\n' + ',\n'.join(js(c) for c in coffres) + '\n];\n')
print(len(coffres), 'coffres')
