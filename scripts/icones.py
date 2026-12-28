"""Apparence de chaque objet : type d'objet Minecraft, couleur du cuir et reflet d'enchantement, d'après NotEnoughUpdates-REPO.

    python3 scripts/icones.py <dossier de NotEnoughUpdates-REPO>
    python3 scripts/icones.py        sans dossier : seulement les dessins choisis, après une modification de scripts/dessins.txt

Aucune image n'est reprise : assets/icones.js dessine tout à partir de ces trois faits. À lancer après les autres scripts de données."""
import collections, glob, json, os, re, sys
ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TETE = '// Généré par scripts/icones.py, ne pas modifier à la main. m : type Minecraft, c : couleur, g : reflet d’enchantement, x : dessin propre à Hypixel (le nôtre est alors libre), p : familiers, o : dessin choisi dans scripts/dessins.txt.\nwindow.APPARENCES='
def choisis():
    return dict(l.rstrip('\n').split(' = ') for l in open(ICI + '/scripts/dessins.txt', encoding='utf8') if ' = ' in l and l[0] != '#')
def ecrire(v):
    v['o'] = {k: l.replace(' ', ',') for k, l in choisis().items()}
    with open(ICI + '/data/icones.js', 'w', encoding='utf8') as f: f.write(TETE + json.dumps(v, ensure_ascii=False, separators=(',', ':')) + ';\n')
if len(sys.argv) < 2:
    ecrire(json.loads(open(ICI + '/data/icones.js', encoding='utf8').read().split('window.APPARENCES=', 1)[1].rstrip().rstrip(';')))
    sys.exit()
R = sys.argv[1] + '/items/'
textes = ''.join(open(f, encoding='utf8').read() for f in glob.glob(ICI + '/data/*.js') if not f.endswith('icones.js'))
connus = set(re.findall(r"[A-Z0-9_]{3,}(?::\d+)?", textes))
# Déjà reconnus à leur identifiant par assets/icones.js.
REGLE = re.compile(r'^ENCHANTMENT_|^SHARD_|;\d|_GENERATOR_\d+$|^(ROUGH|FLAWED|FINE|FLAWLESS|PERFECT)_\w+_GEM$|^PET_SKIN_')
familiers = set()
types, couleurs, reflet, propre = collections.defaultdict(list), collections.defaultdict(list), [], []
lu = {}
for f in glob.glob(R + '*.json'):
    i = os.path.basename(f)[:-5]; j = json.load(open(f, encoding='utf8')); lu[re.sub(r'-(\d+)$', r':\1', i)] = j
    if ';' in i and 'petInfo' in j['nbttag']: familiers.add(i.split(';')[0])
def cuir(i):
    m = re.search(r'[{,]color:(\d+)', lu[i]['nbttag']) if i in lu else None
    return '%06x' % int(m[1]) if m else None
for i in sorted(lu):
    if i not in connus or REGLE.search(i): continue
    j = lu[i]; t = j['itemid'].split(':', 1)[1]; d = j.get('damage', 0); nbt = j['nbttag']
    c = cuir(i)
    if t == 'skull' and d == 3:
        c = cuir(re.sub('_HELMET$', '_CHESTPLATE', i)) if i.endswith('_HELMET') else c
        if i.startswith('DYE_'): c = next(iter(re.findall('#([0-9A-Fa-f]{6})', ' '.join(j['lore']))), '').lower() or None
        t = 'tete'; d = 0
    types[f'{t}:{d}' if d and t != 'potion' and t != 'map' else t].append(i)
    if c: couleurs[c].append(i)
    if 'ench:[' in nbt: reflet.append(i)
    if 'ItemModel:"hypixel' in nbt: propre.append(i)
v = {'m': {k: ','.join(l) for k, l in sorted(types.items())}, 'c': {k: ','.join(l) for k, l in sorted(couleurs.items())}, 'g': ','.join(reflet), 'x': ','.join(propre), 'p': ','.join(sorted(familiers))}
ecrire(v)
print(sum(map(len, types.values())), 'objets,', len(types), 'types,', len(reflet), 'reflets')
