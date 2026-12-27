"""Régénère data/flips.js : données fixes des méthodes de flip (Kat, forge, boutiques, revente aux PNJ, fusion, composteur, jauge RNG, livres).

    python3 scripts/flips.py vendor/neu

Sources : NotEnoughUpdates-REPO (recettes, boutiques, Kat, livres, éclats), API Hypixel (prix de revente aux PNJ),
scripts/faits-wiki.json (fusion, matière organique, carburant, jauge RNG), relevé à la main. Ce script n'interroge pas le wiki.
"""
import collections, glob, json, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEU = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'vendor' / 'neu'
CASES = [a + b for a in 'ABC' for b in '123']
if not (NEU / 'items').is_dir():
    sys.exit(f'Base absente : {NEU} (voir scripts/importer.py)')


def lire_url(u):
    with urllib.request.urlopen(u, timeout=90) as r:
        return json.load(r)


def ident(x):
    return re.sub(r'-(\d+)$', r':\1', x)


def propre(x):
    return re.sub('§.', '', x).strip()


def lot(x):
    i, s, q = x.rpartition(':')
    return (ident(i), int(float(q))) if s and re.fullmatch(r'[\d.]+', q) else (ident(x), 1)


objets_api = {o['id']: o for o in lire_url('https://api.hypixel.net/v2/resources/skyblock/items')['items']}
bazar = lire_url('https://api.hypixel.net/v2/skyblock/bazaar')['products']
neu = {}
for p in glob.glob(str(NEU / 'items' / '*.json')):
    d = json.load(open(p, encoding='utf-8'))
    neu[ident(d['internalname'])] = d

RARETES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Divine', 'Special', 'Very Special', 'Supreme']


def nom(i):
    d = propre(neu[i]['displayname']) if i in neu else ''
    if d.startswith('[Lvl'):
        return re.sub(r'^\[Lvl[^\]]*\] ', '', d) + f" ({RARETES[int(i.rpartition(';')[2])]})"
    if d and 'Enchanted Book' not in d:
        return d
    if i in objets_api:
        return propre(objets_api[i]['name'])
    m = re.fullmatch(r'ENCHANTMENT_(?:ULTIMATE_)?(.+)_(\d+)', i)
    return m[1].replace('_', ' ').title() + f' {m[2]} (livre)' if m else i.replace('_', ' ').title()


recettes, kat, boutiques = collections.defaultdict(list), {}, []
for i, d in neu.items():
    ancien = any('Legacy Item' in l for l in d.get('lore', []))
    for r in ([dict(d['recipe'], type='crafting')] if d.get('recipe') else []) + d.get('recipes', []):
        if r['type'] in ('crafting', 'forge') and not ancien:
            ing = collections.Counter()
            for x in ([r.get(c) for c in CASES] if r['type'] == 'crafting' else r['inputs']):
                if x:
                    k, q = lot(x)
                    ing[k] += q
            sortie = ident(r.get('overrideOutputId') or i)
            e = {'q': int(float(r.get('count') or 1)), 'i': dict(ing)}
            if r['type'] == 'forge':
                e['f'] = r['duration']
            else:
                # Grille 3 x 3 : une lettre par case (rang de l'ingrédient dans « i »), un point si vide ; « n » si les cases n'ont pas toutes la même quantité.
                cases = [lot(r[c]) if r.get(c) else None for c in CASES]
                e['g'] = ''.join('.' if not c else chr(97 + list(ing).index(c[0])) for c in cases)
                if any(c and c[1] * e['g'].count(chr(97 + list(ing).index(c[0]))) != ing[c[0]] for c in cases):
                    e['n'] = [c[1] if c else 0 for c in cases]
            # Un objet qui se transforme en lui-même et les minions (non revendables au bazar) ne servent pas ici.
            if ing and sortie not in ing and '_GENERATOR_' not in sortie and not any(x['q'] == e['q'] and x['i'] == e['i'] and x.get('f') == e.get('f') for x in recettes[sortie]):
                recettes[sortie].append(e)
        elif r['type'] == 'katgrade':
            kat[ident(r['output'])] = [ident(r['input']), r['coins'], r['time'], dict(lot(x) for x in r['items'])]
        elif r['type'] == 'npc_shop' and '(Rift' not in d['displayname'] and 'SKYBLOCK_MOTE' not in str(r['cost']):
            k, q = lot(r['result'])
            boutiques.append([k, q, dict(lot(x) for x in r['cost']), re.sub(r' \(NPC\)$', '', propre(d['displayname']))])


def decompression(sortie, r):
    if len(r['i']) != 1 or r['q'] < 2:
        return False
    (k, _), = r['i'].items()
    return any(sortie in x['i'] for x in recettes.get(k, []))


recettes = {k: l for k, v in recettes.items() if (l := [r for r in v if not decompression(k, r)])}
pnj = {i: o['npc_sell_price'] for i, o in objets_api.items() if o.get('npc_sell_price', 0) > 0}

# Fusion : règles et recettes relevées sur le wiki. On garde pour chaque éclat ses résultats de « fusion par numéro » et par Chameleon.
FAITS = json.load(open(ROOT / 'scripts' / 'faits-wiki.json'))
manquants = []
liste = {a['displayName']: a for a in json.load(open(NEU / 'constants' / 'attribute_shards.json'))['attributes']}
parId = {a['shardId']: n for n, a in liste.items()}
RANGS = 'CUREL'
DEUX = {'Elemental', 'Amphibian', 'Eel', 'Croco', 'Reptile', 'Lizard', 'Scaled', 'Serpent', 'Turtle'}


def suite_id(a):  # numéro + 3, + 6… : même rareté, même catégorie, éclat accessible par numéro
    r, n = a['shardId'][0], int(a['shardId'][1:])
    for k in range(n + 3, 200, 3):
        s = parId.get(f'{r}{k}')
        if s and liste[s]['alignment'] == a['alignment'] and s not in FAITS['sansId']:
            return s
    return 0


def suite_cameleon(a):  # les trois numéros suivants, sinon les premiers de la rareté au-dessus
    r, n = a['shardId'][0], int(a['shardId'][1:])
    out, haut = [], 1
    for k in (n + 1, n + 2, n + 3):
        s = parId.get(f'{r}{k}')
        if not s and r != 'L':
            s, haut = parId.get(f'{RANGS[RANGS.index(r) + 1]}{haut}'), haut + 1
        if s and s not in FAITS['sansCameleon']:
            out.append(s)
    return out


eclats = [{'n': n, 'b': a['bazaarName'], 'id': a['shardId'], 'c': a['alignment'], 'f': a.get('family') or [], 'm': int(n in FAITS['mining']),
           'k': 1 if n == 'Chameleon' else 2 if DEUX & set(a.get('family') or []) else 5, 's': suite_id(a), 'x': suite_cameleon(a)}
          for n, a in liste.items() if a['bazaarName'] in bazar]
# Une recette dont le résultat s'obtient aussi par numéro passe après les autres recettes.
fusions = [[*f, int(f[0] not in FAITS['sansId'])] for f in FAITS['fusions'] if f[0] in liste]
connus = {'s:' + n for n in liste} | {'f:' + f for a in liste.values() for f in a.get('family') or []} | {'*', 'm:Mining', 'c:Forest', 'c:Water', 'c:Combat'} | {'r:' + r + s for r in RARETES for s in ('', '+')}
inconnues = sorted({m for f in fusions for g in f[1:3] for m in g[1:]} - connus)

parLibelle = {}
for i in [*bazar, *neu]:
    parLibelle.setdefault(nom(i).lower(), i)


def trouver(d):
    out = {}
    for n, v in d.items():
        i = parLibelle.get(n.lower())
        if i in bazar:
            out[i] = v
        else:
            manquants.append(n)
    return out


matiere, carburant = trouver(FAITS['matiere']), trouver(FAITS['carburant'])

# Jauge RNG de la table d'expérimentation, seule cible possible de l'Ananke Feather.
rng, ROMAIN = [], {'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7}
for n, xp in FAITS['rng']:
    l = re.fullmatch(r'(.+) (III|IV|V|VI|VII)', n)
    if l:
        i = 'ENCHANTMENT_' + re.sub(r'\W+', '_', l[1].upper()) + f'_{ROMAIN[l[2]]}'
    elif n.startswith('[Lvl'):
        continue  # la rareté du familier gagné n'est pas précisée
    else:
        i = parLibelle.get(n.lower())
    if i in bazar or i in neu:
        rng.append([i, xp])
    else:
        manquants.append(n)

# Livres combinables : jusqu'au niveau maximal de la table d'enchantement ; ultimes jusqu'au niveau V.
livres = {k.upper(): v for k, v in json.load(open(NEU / 'constants' / 'enchants.json'))['max_xp_table_levels'].items() if v > 1 and f'ENCHANTMENT_{k.upper()}_2' in bazar}
livres |= {m[1]: 5 for i in bazar if (m := re.fullmatch(r'ENCHANTMENT_(ULTIMATE_.+)_2', i))}

JEU = json.loads(subprocess.check_output(['node', '-e', 'global.window={};require(process.argv[1]);console.log(JSON.stringify(window.JEU.noms))', str(ROOT / 'data' / 'jeu.js')], text=True))
cites = set(recettes) | {k for l in recettes.values() for r in l for k in r['i']} | set(kat) | {v[0] for v in kat.values()} | {k for v in kat.values() for k in v[3]} \
    | {b[0] for b in boutiques} | {k for b in boutiques for k in b[2]} | set(pnj) | {r[0] for r in rng} | {'ANANKE_FEATHER', 'RECOMBOBULATOR_3000', 'HOT_POTATO_BOOK', 'FUMING_POTATO_BOOK'}
# Conditions des recettes, rareté (couleur du nom) et catégorie (icône) de chaque objet.
req = {i: re.sub(r'^Requires:? ', '', propre(neu[i]['crafttext'])) for i in sorted(recettes) if neu.get(i, {}).get('crafttext')}
FAMILLES = {'epee': 'SWORD LONGSWORD GAUNTLET', 'arc': 'BOW ARROW ARROW_POISON', 'casque': 'HELMET CARNIVAL_MASK', 'plastron': 'CHESTPLATE', 'jambieres': 'LEGGINGS', 'bottes': 'BOOTS',
            'bijou': 'ACCESSORY NECKLACE BELT CLOAK BRACELET GLOVES', 'outil': 'PICKAXE DRILL AXE FARMING_TOOL SPADE SHEARS CHISEL VACUUM WATERING_CAN',
            'canne': 'FISHING_ROD FISHING_ROD_PART BAIT FISHING_NET LASSO', 'baton': 'WAND DEPLOYABLE', 'gemme': 'REFORGE_STONE', 'parchemin': 'TRAVEL_SCROLL ABILITY_SCROLL DUNGEON_PASS', 'sac': 'SACK'}
famille = {c: f for f, l in FAMILLES.items() for c in l.split()}
rangs, cats = collections.defaultdict(list), collections.defaultdict(list)
for i, o in sorted(objets_api.items()):
    if o.get('tier') not in (None, 'COMMON', 'UNOBTAINABLE'):
        rangs[o['tier']].append(ident(i))
    if o.get('category') in famille:
        cats[famille[o['category']]].append(ident(i))
rangs, cats = ({k: ','.join(v) for k, v in d.items()} for d in (rangs, cats))
commit = subprocess.run(['git', '-C', str(NEU), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.split()
# Nom propre de tout objet déjà vu à l'hôtel des ventes : là-bas, le nom contient la reforge (« Mythic Bouncy Boots »).
hdv = json.loads(re.search(r'=\s*(\{.*\})', (ROOT / 'data' / 'hdv.js').read_text(), re.S)[1])['p']
cites |= {i for i in hdv if (NEU / 'items' / f'{i}.json').exists()}
sortie = {'source': {'commit': commit[0], 'date': commit[1]}, 'noms': {i: nom(i) for i in sorted(cites - set(JEU))}, 'recettes': dict(sorted(recettes.items())),
          'kat': dict(sorted(kat.items())), 'boutiques': boutiques, 'pnj': dict(sorted(pnj.items())), 'eclats': eclats, 'fusions': fusions,
          'req': req, 'rangs': rangs, 'cats': cats, 'matiere': matiere, 'carburant': carburant, 'rng': rng, 'livres': dict(sorted(livres.items()))}
(ROOT / 'data' / 'flips.js').write_text('// Généré par scripts/flips.py, ne pas modifier à la main.\nwindow.FLIPS=' + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
subprocess.run(['node', str(ROOT / 'scripts' / 'compacter.js'), 'flips'], check=True)
print({k: len(v) for k, v in sortie.items()})
print('Conditions de fusion non reconnues :', inconnues)
print('Objets non retrouvés (écartés) :', manquants)
