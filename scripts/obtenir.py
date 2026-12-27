"""Régénère data/provenances.js : ce qui donne chaque objet du jeu en jouant (créatures, boss, coffres), et sa page du wiki.

    python3 -I scripts/obtenir.py <neu>

Sources : NotEnoughUpdates-REPO, puis data/coffres.js et data/butins.js (Kuudra) pour ce que NEU n'a pas. À lancer après descriptions.py et coffres.py.
b : identifiant -> [créature ou boss, chance de base, île, coffre], les meilleures chances d'abord. w : page du wiki des objets dont aucune origine n'est connue.
k et m : conditions d'apparition (nuit, évènement, quête, appât, niveau de Fishing), en codes traduits par Moyens.condition ; 5e valeur d'une ligne de b = sa place dans k, m = nom de la créature -> place.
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

# Conditions d'apparition : lues dans la fiche de la créature (« extra » et description), puis dans celle du butin. Ce qui n'est pas reconnu est affiché.
k, m, inconnues = [], {}, set()
LIEUX = {'Crimson Isle Lava', 'Mithril Deposits', 'Precursor Remnants', 'Jungle', 'Crystal Hollows', 'Goblin Holdout', 'Backwater Bayou', 'Fishing Hotspot', "Jerry's Workshop", 'Galatea', 'Abandoned Quarry', 'Oasis', 'Magma Fields', 'Plhlegeblast Pool'}
MUETS = re.compile(r'Water$|Fished from water|Requirements|Tree Gifts are|after a tree|The rewards|\d+% Receive|Corpses can|deep within|Loot table|Shiny Pigs|the Year of the Pig|Other Drops|\+ \d|^$')
SPECIAUX = {'CHICKZILLA_MONSTER': 'chickzilla', 'HEADLESS_HORSEMAN_BOSS': 'cavalier', 'ZEALOT_SPECIAL_MONSTER': 'zealot', 'POWDER_GHAST_MONSTER': 'ghast', 'THYST_MONSTER': 'thyst', 'DIAMOND_GOBLIN_CREATURE': 'gobelin', 'BAT_PINATA_CREATURE': 'pinata'}
def ranger(l):
    l = [x for n, x in enumerate(l) if x not in l[:n]]
    if not l: return None
    if l not in k: k.append(l)
    return k.index(l)
def de_creature(j, r):
    l, t = [], re.sub(r'\s+', ' ', nu(' '.join(j.get('lore', []))))
    for e in r.get('extra') or []:
        e = nu(e).strip(' -')
        if x := re.match(r'Fishing Skill (\d+)$', e): l.append(['F', x[1]])
        elif e in ('Spooky Festival', 'Fishing Festival'): l.append(['E', e])
        elif e == 'Carrot Bait': l.append(['B', e])
        elif e == 'Chumcap Bucket': l.append(['C', e])
        elif e in ('Lava', 'Fished from lava'): l.append(['V'])
        elif e in LIEUX: l.append(['L', e.replace('Plhlegeblast', 'Plhlegblast')])
        elif not MUETS.search(e): inconnues.add(e)
    if s := SPECIAUX.get(j['internalname']): return l + [['X', s]]
    for x in re.finditer(r'(?:during an?|active) (Spooky Festival|Fishing Festival)', t): l.append(['E', x[1]])
    if 'during the Year of the Pig' in t: l.append(['E', 'Year of the Pig'])
    if re.search(r'(only spawn|Found|summoned)[^.!]*Night', t): l.append(['N'])
    if re.search(r'Found[^.!]*Day ☀', t): l.append(['D'])
    if 'during Thunderstorms' in t: l.append(['O'])
    if 'Spring or Summer' in t: l.append(['S', 'pe'])
    if 'Autumn or Winter' in t: l.append(['S', 'ah'])
    if 'Mayor Jerry is in office' in t: l.append(['J'])
    if 'Honeyhives' in t: l.append(['X', 'miel'])
    for motif, c in ((r'when lathering (\w+) Trees', 'H'), (r'in (\w+(?: & \w+)?) Tree Gifts', 'G'), (r'when harvesting (\w+) in the Greenhouse', 'R'), (r'Attracted to ([\w ]+)\.', 'A'), (r'by placing (Moondew)', 'A')):
        if x := re.search(motif, t): l.append([c, x[1]])
    if x := re.search(r'fulfilling an? (.+?) Tier (\w+)( or higher)? Quest', t): l.append(['Q', x[1], x[2] + ('+' if x[3] else '')])
    return l
def de_butin(d):
    l, t = [], re.sub(r'\s+', ' ', nu(' '.join(d.get('extra') or [])))
    for e in re.split(r'(?:^| )- (?=[A-Z])', t):
        e = re.sub(r'\s*\((Underwater|On Land|Under Lava)\)', '', e).strip(' .')
        if x := re.match(r'Place (?:Hunting )?Traps in (.+?)\.? \((Spring or Summer|Autumn or Winter)\)', e): l += [['P', x[1]], ['S', 'pe' if x[2][0] == 'S' else 'ah']]
        elif x := re.match(r'Place (?:Hunting )?Traps in (.+)', e): l.append(['P', x[1].strip()])
        elif x := re.match(r'Catch with (?:an? )?(.+)', e): l.append(['T', x[1]])
        elif x := re.match(r'Charm (.+?)(\. .Guaranteed Drop.)?$', e): l.append(['H2', x[1].replace(', or ', ', ')])
        elif x := re.match(r'Lather Honeycomb on (\w+) Trees', e): l.append(['H', x[1]])
        elif x := re.match(r'Found in ([\w ]+) Tree Gifts', e): l.append(['G', x[1].replace(' and ', ' & ')])
        elif x := re.match(r'(?:Hunted|Caught by Fishing|Floor Drop) in (?:the )?(.+)', e): l.append(['L', x[1]])
        elif e.startswith('Fusing'): l.append(['U'])
        elif e.startswith('Obtained from Kuudra'): l.append(['K'])
        elif e == 'Found in Honeyhives': l.append(['X', 'miel'])
        elif x := re.match(r'Kill (.+) while using Salts', e): l.append(['Z', x[1]])
        elif x := re.match(r'Requires at least Beacon Zealot (\w+) Attribute', e): l.append(['Y', 'Beacon Zealot ' + x[1]])
        elif e and not re.search(r'Chest Price|Drop Count|Found in: |^Weight|Mithril Powder|Will also grant|Dropped by|Obtained from Pandas', e): inconnues.add(e)
    return l

for j in fiches.values():
    for r in j.get('recipes', []):
        if r['type'] != 'drops' or not nu(r.get('name')): continue
        ile = r.get('panorama') if r.get('panorama') not in ('hub', 'dynamic') else None
        cond = de_creature(j, r)
        if (n := ranger(cond)) is not None: m[nu(r['name'])] = n
        for d in r['drops']:
            coffre = next((v[1] for e in d.get('extra') or [] if (v := re.match(r'Found in: (\w+) Chest', nu(e)))), None)
            noter(ECLATS.get(d['id'], d['id'].split(':')[0]), [nu(r['name']), nu(str(d.get('chance') or '')), ile, coffre, ranger(cond + de_butin(d))])
neu = {i for i, l in b.items() if l}
BOSS = dict(zip('1234567', ['Bonzo', 'Scarf', 'The Professor', 'Thorn', 'Livid', 'Sadan', 'Necron']))
s = (ROOT / 'data' / 'coffres.js').read_text()
for c in json.loads(re.sub(r',\s*\]', ']', s[s.index('window.COFFRES=') + 15:].strip().split(';\n')[0].rstrip(';'))):
    for x, p in zip(c['l'], c['m']):
        if x[0] not in neu and p > 0 and not x[0].startswith('ESSENCE_'):
            noter(x[0], [BOSS[c['e'][1]] + (' (Master Mode)' if c['e'][0] == 'M' else ''), f'{min(p, 100):.3g}%', 'dungeon', c['t']])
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
        if (u2 := re.match(r'https://hypixelskyblock\.minecraft\.wiki/w/([^?#]+)$', u)) and 'User:' not in u2[1]:
            w[i] = u2[1]; break
source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h'], text=True).strip()
f = ROOT / 'data' / 'provenances.js'
f.write_text('// Généré par scripts/obtenir.py, ne pas modifier à la main.\nwindow.PROVENANCES=' + json.dumps({'source': source, 'b': b, 'w': w, 'k': k, 'm': m}, ensure_ascii=False, separators=(',', ':')) + ';\n'
             + '// Complète les données du musée, à charger après elles et après les accessoires.\nif (window.COLLECTIONS) { Object.assign(window.COLLECTIONS.butins, window.PROVENANCES.b); window.COLLECTIONS.wiki = { ...window.PROVENANCES.w, ...window.COLLECTIONS.wiki }; }\n')
print(f'{len(b)} objets avec une créature ou un coffre, {len(w)} pages du wiki, {f.stat().st_size // 1000} ko')
print(len(k), 'conditions pour', len(m), 'créatures ; pas reconnu :', sorted(inconnues))
