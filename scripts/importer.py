"""Régénère data/*.js : recettes et fairy souls (NotEnoughUpdates-REPO) + relevé de prix de secours (API Hypixel).

    git clone --depth 1 https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git vendor/neu
    python3 scripts/importer.py
"""
import collections, datetime, glob, json, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEU = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'vendor' / 'neu'
API = 'https://api.hypixel.net/v2/'
CASES = [a + b for a in 'ABC' for b in '123']
if not (NEU / 'items').is_dir():
    sys.exit(f'Base absente : {NEU} (voir la commande git clone en tête de ce fichier)')


def api(chemin):
    with urllib.request.urlopen(API + chemin, timeout=60) as r:
        d = json.load(r)
    if not d.get('success'):
        sys.exit(f'Réponse invalide : {chemin}')
    return d


def ident(x):  # NEU écrit INK_SACK-3, le bazar INK_SACK:3
    return re.sub(r'-(\d+)$', r':\1', x)


def propre(x):
    return re.sub('§.', '', x).strip()


def lot(x):  # "WHEAT:10" -> ("WHEAT", 10), "SMALL_BACKPACK" -> ("SMALL_BACKPACK", 1)
    i, s, q = x.rpartition(':')
    return (ident(i), int(float(q))) if s and re.fullmatch(r'[\d.]+', q) else (ident(x), 1)


bazar = api('skyblock/bazaar')
objets_api = {o['id']: o for o in api('resources/skyblock/items')['items']}
collections_api = {i for c in api('resources/skyblock/collections')['collections'].values() for i in c['items']}
neu = {}
for p in glob.glob(str(NEU / 'items' / '*.json')):
    d = json.load(open(p, encoding='utf-8'))
    neu[ident(d['internalname'])] = d

recettes, pnj, boutiques, kat = collections.defaultdict(list), {}, collections.defaultdict(list), {}
for i, d in neu.items():
    ancien = any('Legacy Item' in l for l in d.get('lore', []))
    for r in ([dict(d['recipe'], type='crafting')] if d.get('recipe') else []) + d.get('recipes', []):
        if r['type'] in ('crafting', 'forge') and not ancien:
            sortie = ident(r.get('overrideOutputId') or i)
            ing = collections.Counter()
            for x in ([r.get(c) for c in CASES] if r['type'] == 'crafting' else r['inputs']):
                if x:
                    k, q = lot(x)
                    ing[k] += q
            if not ing:
                continue
            e = {'q': int(float(r.get('count') or 1)), 'i': dict(ing)}
            if r['type'] == 'forge':
                e['f'] = r['duration']
            if e not in recettes[sortie]:
                recettes[sortie].append(e)
        elif r['type'] == 'katgrade':
            kat[ident(r['output'])] = [ident(r['input']), r['coins'], r['time'], dict(lot(x) for x in r['items'])]
        if r['type'] == 'npc_shop':
            k, q = lot(r['result'])
            vendeur = re.sub(r' \((Rift )?NPC\)$', lambda m: ' (Rift)' if m[1] else '', propre(d['displayname']))
            boutiques[k].append([vendeur, dict(lot(x) for x in r['cost']), q])
        if r['type'] == 'npc_shop' and len(r['cost']) == 1 and r['cost'][0].startswith('SKYBLOCK_COIN:'):
            k, q = lot(r['result'])
            pu = float(r['cost'][0].split(':')[1]) / q
            pnj[k] = min(pu, pnj.get(k, pu))

# Retire les décompressions (bloc -> 9 lingots) : elles feraient tourner les calculs en rond.
def decompression(sortie, r):
    if len(r['i']) != 1 or r['q'] < 2:
        return False
    (k, _), = r['i'].items()
    return any(sortie in x['i'] for x in recettes.get(k, []))
recettes = {k: [r for r in v if not decompression(k, r)] for k, v in recettes.items()}

minions = collections.defaultdict(dict)
for i, d in neu.items():
    m = re.fullmatch(r'(.+)_GENERATOR_(\d+)', i)
    if not m or not recettes.get(i):
        continue
    txt = [propre(l) for l in d['lore']]
    lire = lambda mot: next((float(x[1].replace(',', '')) for l in txt if (x := re.search(mot + r': ([\d.,]+)', l))), None)
    minions[m[1]][int(m[2])] = [lire('Time Between Actions'), lire('Max Storage')]

utiles, pile = set(), [i for i in recettes if recettes[i] and (i in bazar['products'] or '_GENERATOR_' in i)]
while pile:
    i = pile.pop()
    if i in utiles:
        continue
    utiles.add(i)
    pile += [k for r in recettes.get(i, []) for k in r['i']]


def nom(i):
    if i in neu and re.match(r'\[Lvl', propre(neu[i]['displayname'])):
        r = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'][int(i.rpartition(';')[2])]
        return re.sub(r'^\[Lvl[^\]]*\] ', '', propre(neu[i]['displayname'])) + f' ({r})'
    if i in neu:
        n = propre(neu[i]['displayname'])
        if n and 'Enchanted Book' not in n:
            return n
    if i in objets_api:
        return propre(objets_api[i]['name'])
    m = re.fullmatch(r'ENCHANTMENT_(.+)_(\d+)', i)
    if m:
        return m[1].replace('_', ' ').title() + f' {m[2]} (livre)'
    return i.replace('_', ' ').replace(':', ' ').title()


tous = utiles | set(bazar['products'])
req = {i: propre(neu[i].get('crafttext', '')).replace('Requires: ', '') for i in utiles if i in neu and neu[i].get('crafttext')}
noms_minions = {k: re.sub(r' [IVX]+$', '', nom(f'{k}_GENERATOR_{min(v)}')) for k, v in minions.items()}
commit = subprocess.run(['git', '-C', str(NEU), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.split()
jeu = {
    'source': {'commit': commit[0], 'date': commit[1]},
    'noms': {i: nom(i) for i in sorted(tous)},
    'recettes': {i: recettes[i] for i in sorted(utiles) if recettes.get(i)},
    'req': dict(sorted(req.items())),
    'pnj': {i: pnj[i] for i in sorted(utiles) if i in pnj},
    'bruts': sorted(collections_api & tous),
    'minions': {k: {'nom': noms_minions[k], 't': minions[k]} for k in sorted(minions, key=noms_minions.get)},
}

souls = json.load(open(NEU / 'constants' / 'fairy_souls.json'))
iles = json.load(open(NEU / 'constants' / 'islands.json'))
fairy = {'source': jeu['source'], 'annonce': souls['Max Souls'], 'iles': [
    {'id': k, 'nom': iles['area_names'][k], 'souls': [[float(c) for c in s.split(',')] for s in v],
     'portails': [[t['x'], t['y'], t['z'], iles['area_names'][t['to']]] for t in iles['teleporters'] if t['from'] == k],
     'warps': [[w['x'], w['y'], w['z'], '/warp ' + w['warp']] for w in iles['island_warps'] if w['mode'] == k]}
    for k, v in souls.items() if isinstance(v, list)]}

pnjs = {}
for d in neu.values():
    if d['internalname'].endswith('_NPC') and 'x' in d:
        n = propre(d['displayname']).replace(' (NPC)', '').replace(' (Rift NPC)', ' (Rift)')
        pnjs[n] = [d['x'], d['y'], d['z'], iles['area_names'].get(d.get('island'), d.get('island'))]

# Objets cités dans reperes.js, quetes.js et repetables.js, avec tout ce qu'il faut pour les obtenir.
LISTE = '''global.window = {}; for (const f of ['reperes', 'quetes', 'repetables']) require(process.argv[1] + '/data/' + f + '.js');
console.log(JSON.stringify([...Object.values(window.REPERES).flatMap(r => r.i || []), ...[...window.QUETES.journal, ...window.ECHANGES.contacts.map(c => ({ items: c.i }))].flatMap(q => Object.keys(q.items || {})), ...window.FACTIONS.types.flatMap(t => t.obj || []), 'HEAVY_PEARL', 'ENCHANTED_BONE_MEAL', 'TRIO_CONTACTS_ADDON']))'''
pile = json.loads(subprocess.check_output(['node', '-e', LISTE, str(ROOT)], text=True))
MONNAIES = {'SKYBLOCK_COIN': 'coins', 'SKYBLOCK_MOTE': 'motes', 'SKYBLOCK_COPPER': 'copper', 'ESSENCE_FOREST': 'Forest Essence'}
objets = {}
while pile:
    i = pile.pop()
    if i in objets:
        continue
    e = objets[i] = {'n': MONNAIES.get(i) or nom(i)}
    if i in MONNAIES or i not in neu:
        continue
    if recettes.get(i) and '_GENERATOR_' not in i:
        e['r'] = recettes[i]
    if neu[i].get('crafttext'):
        e['req'] = re.sub(r'^Requires:? ', '', propre(neu[i]['crafttext']))
    if boutiques.get(i):
        e['v'] = boutiques[i]
    if i in kat:
        e['k'] = kat[i]
    pile += [k for x in e.get('r', []) for k in x['i']] + [k for v in e.get('v', []) for k in v[1]] + ([e['k'][0], *e['k'][3]] if 'k' in e else [])

# Le carnet d'ordres complet n'est gardé que pour les ingrédients de minions.
prof = set()
pile = [i for i in recettes if '_GENERATOR_' in i]
while pile:
    i = pile.pop()
    if i not in prof:
        prof.add(i)
        pile += [k for r in recettes.get(i, []) for k in r['i']]
prix = {}
for i, p in bazar['products'].items():
    a, v, s = p['buy_summary'], p['sell_summary'], p['quick_status']
    e = [a[0]['pricePerUnit'] if a else None, v[0]['pricePerUnit'] if v else None, s['buyMovingWeek'], s['sellMovingWeek']]
    e += [[[x['amount'], x['pricePerUnit']] for x in a] if i in prof else 0, [s['buyVolume'], s['sellVolume'], s['buyOrders'], s['sellOrders']]]
    prix[i] = e


def ecrire(f, var, d):
    (ROOT / 'data' / f).write_text(f'// Généré par scripts/importer.py, ne pas modifier à la main.\nwindow.{var}='
                                   + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')


ecrire('jeu.js', 'JEU', jeu)
subprocess.run(['node', str(ROOT / 'scripts' / 'compacter.js'), 'jeu'], check=True)
ecrire('fairy.js', 'FAIRY', fairy)
ecrire('pnj.js', 'PNJ', dict(sorted(pnjs.items())))
ecrire('objets.js', 'OBJETS', dict(sorted(objets.items())))
# L'ancien relevé, s'il a plus de 20 h, sert de point de comparaison aux plus fortes variations.
LIRE = 'global.window={};require(process.argv[1]);console.log(JSON.stringify([window.PRIX.t,require(process.argv[2]).milieux(window.PRIX.p)]))'
if (ROOT / 'data' / 'prix.js').is_file():
    t0, milieux = json.loads(subprocess.check_output(['node', '-e', LIRE, str(ROOT / 'data' / 'prix.js'), str(ROOT / 'assets' / 'calc.js')], text=True))
    if bazar['lastUpdated'] - t0 > 20 * 3600e3:
        ecrire('prix-avant.js', 'PRIX_AVANT', {'t': t0, 'p': milieux})
ecrire('prix.js', 'PRIX', {'t': bazar['lastUpdated'], 'p': prix})
manque = sorted({i for i in utiles if not recettes.get(i) and i not in bazar['products'] and i not in pnj})
print(f"{len(jeu['recettes'])} objets fabricables, {len(minions)} minions, {sum(len(i['souls']) for i in fairy['iles'])} fairy souls, {len(prix)} prix")
print('Minions sans tous les niveaux 1 à 11 :', [k for k, v in minions.items() if any(t not in v for t in range(1, 12))])
print(f'{len(manque)} ingrédients sans prix ni recette (hôtel des ventes, butin…)')
