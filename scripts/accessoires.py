"""Régénère data/accessoires.js (familles d'accessoires) et data/paliers.js (collections du jeu).

    python3 scripts/accessoires.py <neu> [items.json] [collections.json]

À lancer après musee.py. Sources : API publique d'Hypixel (raretés, conditions, paliers) et NotEnoughUpdates-REPO
(améliorations d'un accessoire vers le suivant, accessoires jamais sortis, butins, échanges, liens du wiki).
"""
import json, re, sys, urllib.request
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
API = 'https://api.hypixel.net/v2/resources/skyblock/'


def ressource(rang, nom):
    if len(sys.argv) > rang:
        return json.load(open(sys.argv[rang]))
    return json.load(urllib.request.urlopen(urllib.request.Request(API + nom, headers={'User-Agent': 'python'}), timeout=60))


objets, paliers = ressource(2, 'items'), ressource(3, 'collections')
MISC = json.load(open(NEU / 'constants' / 'misc.json'))
SUITE, IGNORES = MISC['talisman_upgrades'], set(MISC['ignored_talisman'])
OBJ = {p.stem: json.load(open(p)) for p in (NEU / 'items').glob('*.json')}
nu = lambda s: re.sub('§.', '', s or '').strip()
RARETES = ['VERY SPECIAL', 'SPECIAL', 'SUPREME', 'MYTHIC', 'LEGENDARY', 'EPIC', 'RARE', 'UNCOMMON', 'COMMON']
api = {i['id']: i for i in objets['items']}

# Un accessoire doit être connu des deux côtés, ou de NEU seul pour les variantes (coques, compacteurs).
acc = {}
for i, j in OBJ.items():
    fin = nu(j['lore'][-1]) if j['lore'] else ''
    if not re.search(r'(ACCESSORY|HATCESSORY)$', fin) or i in IGNORES or nu(j['lore'][0]) == 'Legacy Item':
        continue
    r = (api.get(i) or {}).get('tier') or next((x.replace(' ', '_') for x in RARETES if re.search(rf'\b{x}\b', fin)), None)
    if not r:
        sys.exit(f'Rareté introuvable : {i} ({fin})')
    m = re.search(r'Accessory Power: \+?([\d,]+)', ' '.join(map(nu, j['lore'])))
    acc[i] = {'n': nu(j['displayname']), 'r': r, 'mp': int(m[1].replace(',', '')) if m else None, 'rift': '_THE_RIFT' in json.dumps((api.get(i) or {}).get('origin', '')) or 'RIFT' in str((api.get(i) or {}).get('origin', ''))}

# Familles : tout ce qui est relié par une amélioration. L'ordre vient du nombre d'améliorations restantes.
chef = {i: i for i in acc}
def tete(i):
    while chef[i] != i:
        i = chef[i]
    return i
for i, l in SUITE.items():
    for x in l:
        if i in acc and x in acc:
            chef[tete(i)] = tete(x)
fam = {}
for i in acc:
    fam.setdefault(tete(i), []).append(i)
reste = lambda i: len([x for x in SUITE.get(i, []) if x in acc])
familles = sorted((sorted(l, key=lambda i: (acc[i]['mp'] or 0, -reste(i), i)) for l in fam.values()), key=lambda l: acc[l[-1]]['n'])

# Texte d'obtention de l'API, traduit avec nos mots dans obtention.json. « Recette débloquée par » : la collection est retrouvée plus bas.
FR, obtenir, neuf = json.load(open(Path(__file__).with_name('obtention.json'))), {}, []
deblo = {y[:-7]: (x['name'], t['tier']) for v in paliers['collections'].values() for x in v['items'].values() for t in x['tiers'] for y in t['unlocks'] if y.endswith(' Recipe')}
for i in acc:
    o = api.get(i, {}).get('obtainment') or api.get(i, {}).get('rift_obtainment')
    if not o:
        continue
    o = re.sub(r'%%\w+%%|\{obfuscated\}', '', o)
    o = re.sub(r'\{npc:ROMERO\|?([^}]*)\}', r'Romero\1', o)
    o = re.sub(r'\{(\w+):([^}|]*)(\|[^}]*)?\}', lambda m: '<' + m[2] + '>', o)
    if 'unlocked from <' in o and o.count('<') == 1:
        d = deblo.get(acc[i]['n'])
        obtenir[i] = f'Fabrication, recette de la collection {d[0]} {d[1]}.' if d else None
    elif o in FR:
        obtenir[i] = FR[o]
    else:
        neuf.append((i, o))
print('Recettes sans collection trouvée :', [i for i, v in obtenir.items() if v is None])
obtenir = {i: v for i, v in obtenir.items() if v}
# Version anglaise, avec nos mots aussi : obtention-en.json va du texte français au texte anglais.
ANGLAIS = json.load(open(Path(__file__).with_name('obtention-en.json')))
en = {v: ANGLAIS[v] for v in dict.fromkeys(obtenir.values()) if v in ANGLAIS}
manque = [v for v in dict.fromkeys(obtenir.values()) if v not in ANGLAIS and not v.startswith('Fabrication, recette de la collection ')]
if manque:
    print('À traduire dans scripts/obtention-en.json :', manque)
if neuf:
    print('À traduire dans scripts/obtention.json :', neuf)

butins, echanges, wiki, lies = {}, {}, {}, []
for j in OBJ.values():
    for r in j.get('recipes', []):
        if r['type'] == 'drops':
            for d in r['drops']:
                i, x = d['id'].split(':')[0], [nu(r.get('name')), nu(str(d.get('chance') or ''))]
                if i in acc and x[0] and x not in butins.setdefault(i, []):
                    butins[i].append(x)
        elif r['type'] == 'trade' and r['result'].split(':')[0] in acc:
            c, _, q = r['cost'].partition(':')
            echanges[r['result'].split(':')[0]] = {c: int(float(q or 1))}
for i in acc:
    if any('Soulbound' in l for l in OBJ[i]['lore']):
        lies.append(i)
    for u in OBJ[i].get('info') or []:
        m = re.match(r'https://hypixelskyblock\.minecraft\.wiki/w/([^?#]+)$', u)
        if m and 'User:' not in m[1]:
            wiki[i] = m[1]
            break

cond = {i: api[i]['requirements'] for i in acc if i in api and api[i].get('requirements')}
sortie = {'familles': familles, 'mp': {i: a['mp'] for i, a in acc.items()}, 'obtenir': obtenir, 'en': en, 'noms': {i: a['n'] for i, a in acc.items()}, 'rangs': {r: ','.join(i for i in acc if acc[i]['r'] == r) for r in sorted({a['r'] for a in acc.values()})},
          'rift': ','.join(i for i in acc if acc[i]['rift']), 'butins': butins, 'echanges': echanges, 'wiki': wiki, 'lies': ','.join(lies), 'cond': cond}
ent = '// Généré par scripts/accessoires.py, ne pas modifier à la main.\n'
f = ROOT / 'data' / 'accessoires.js'
f.write_text(ent + 'window.ACCESSOIRES=' + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n'
             # Noms, raretés et façons d'obtenir : partagés avec le reste de la page Collections.
             + "if (window.COLLECTIONS) (({ noms, butins, echanges, wiki, rangs, lies }, C) => { for (const [k, v] of Object.entries({ noms, butins, echanges, wiki })) C[k] = { ...v, ...C[k] }; for (const [r, l] of Object.entries(rangs)) C.rangs[r] = C.rangs[r] ? C.rangs[r] + ',' + l : l; C.lies += ',' + lies; })(window.ACCESSOIRES, window.COLLECTIONS);\n")

col, xp = {}, set()
for cat, v in paliers['collections'].items():
    for i, x in v['items'].items():
        l = []
        for t in x['tiers']:
            u = t['unlocks']
            xp |= {y for y in u if y.endswith('SkyBlock XP')}
            l.append([t['amountRequired'], [y for y in u if not y.endswith('SkyBlock XP')], next((int(re.search(r'\d+', y)[0]) for y in u if y.endswith('SkyBlock XP')), 0)])
        col.setdefault(cat, []).append([i, x['name'], l])
g = ROOT / 'data' / 'paliers.js'
g.write_text(ent + 'window.PALIERS=' + json.dumps({'version': paliers['version'], 'col': col}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(f'{len(acc)} accessoires, {len(familles)} familles, {len(butins)} avec butin, {len(echanges)} échanges, {len(cond)} avec condition, {f.stat().st_size // 1000} ko ; {sum(map(len, col.values()))} collections, {sum(len(x[2]) for v in col.values() for x in v)} paliers, XP {xp}, {g.stat().st_size // 1000} ko')
