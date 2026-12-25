"""Régénère data/metiers.js : niveaux des métiers (API), pièces à stats de métier (API) et familiers (dépôt NEU).

    python3 scripts/metiers.py <notenoughupdates-repo> [items.json] [skills.json]
"""
import datetime, json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEU = Path(sys.argv[1])


def lire(n, chemin):
    if len(sys.argv) > n: return json.load(open(sys.argv[n]))
    q = urllib.request.Request('https://api.hypixel.net/v2/resources/skyblock/' + chemin, headers={'User-Agent': 'carnet-skyblock'})
    return json.load(urllib.request.urlopen(q, timeout=60))


items, skills = lire(2, 'items'), lire(3, 'skills')
STATS = {'mining_speed': 'ms', 'mining_fortune': 'mf', 'gemstone_fortune': 'gf', 'block_fortune': 'bf', 'breaking_power': 'bp', 'pristine': 'pr', 'cold_resistance': 'froid', 'farming_fortune': 'ff', 'bonus_pest_chance': 'pest',
         'foraging_fortune': 'fo', 'sweep': 'sw', 'fishing_speed': 'fs', 'sea_creature_chance': 'sc', 'treasure_chance': 'tr', 'trophy_fish_chance': 'tf', 'trophy_chance': 'tf', 'ore_fortune': 'of', 'double_hook_chance': 'dh'}
PLACES = {'HELMET': 'casque', 'CHESTPLATE': 'plastron', 'LEGGINGS': 'jambieres', 'BOOTS': 'bottes', 'NECKLACE': 'collier', 'CLOAK': 'cape', 'BELT': 'ceinture', 'GLOVES': 'gants', 'BRACELET': 'gants', 'CARNIVAL_MASK': 'casque',
          'PICKAXE': 'outil', 'DRILL': 'outil', 'GAUNTLET': 'outil', 'AXE': 'outil', 'FISHING_ROD': 'outil', 'FARMING_TOOL': 'outil', 'VACUUM': 'outil'}
inconnus = set()


def condition(r):
    t = r['type']
    if t == 'SKILL': return ['skill', r['skill'], r['level']]
    if t == 'HEART_OF_THE_MOUNTAIN': return ['hotm', r['tier']]
    if t == 'GARDEN_LEVEL': return ['garden', r['level']]
    if t == 'COLLECTION': return ['collection', r['collection'], r['tier']]
    if t == 'EASTER_RABBIT': return ['lapin', r.get('rabbit') or next(v for k, v in r.items() if k != 'type')]
    if t == 'ONE_OF':
        for x in r['requirements']:
            if x['type'] != 'PROFILE_TYPE': return condition(x)
    inconnus.add(t)
    return ['autre', t]


pieces = {}
for i in items['items']:
    s = {STATS[k.lower()]: v for k, v in (i.get('stats') or {}).items() if k.lower() in STATS}
    place = PLACES.get(i.get('category'))
    outil = re.match(r'(THEORETICAL_HOE_|MELON_DICER|PUMPKIN_DICER|CACTUS_KNIFE|COCO_CHOPPER|FUNGI_CUTTER)', i['id'])
    if i.get('tier') in ('SPECIAL', 'UNOBTAINABLE', 'ADMIN') or not (place and s or outil or i['id'] in ('FARMER_BOOTS', 'RANCHERS_BOOTS')): continue
    p = {'n': i['name'], 'e': place or 'outil', 'r': i.get('tier', 'COMMON'), 's': s}
    if c := [condition(r) for r in i.get('requirements', [])]: p['c'] = c
    if i.get('soulbound'): p['l'] = 1
    pieces[i['id']] = p

# Niveaux : XP totale et ce que chaque niveau ouvre (accès, créatures, recettes), sans les bonus répétés à chaque niveau.
REPETES = re.compile(r'^\+[\d,.]+%?\W*(Health|Defense|Strength|Intelligence|Crit|Ability|Magic|Coins|SkyBlock|Hunting|Pet)|Coins$|SkyBlock XP$|COMING SOON|   (Grants|Deal|Earn|Potions)|^\+Gain', re.I)
niveaux = {}
for k, s in skills['skills'].items():
    l = [int(x['totalExpRequired']) for x in s['levels']]
    o = {x['level']: u for x in s['levels'] if (u := [re.sub(r'\s+', ' ', re.sub('[\ue000-\uf8ff]|§.', '', y)).strip(' +') for y in x['unlocks'] if not REPETES.search(re.sub('[\ue000-\uf8ff]', '', y))])}
    niveaux[k] = {'n': s['name'], 'x': l, 'o': o}

# Familiers : stats au niveau 100 (200 pour le Rose Dragon) et textes, valeurs remplacées.
FAMILIERS = 'ELEPHANT MOOSHROOM_COW RABBIT ROSE_DRAGON SLUG HEDGEHOG BEE PIG MOLE SILVERFISH ARMADILLO SCATHA BAL GLACITE_GOLEM GOBLIN MITHRIL_GOLEM ENDERMITE SNAIL FLYING_FISH SQUID DOLPHIN AMMONITE HERMIT_CRAB REINDEER BABY_YETI MEGALODON SPINOSAURUS OCELOT MONKEY FROG SLOTH JADE_DRAGON PENGUIN SEAL BAT'.split()
RARETES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC']
nums, familiers = json.load(open(NEU / 'constants/petnums.json')), {}
for f in FAMILIERS:
    for r, nom in enumerate(RARETES):
        n, fic = nums.get(f, {}).get(nom), NEU / f'items/{f};{r}.json'
        if not n or not fic.exists(): continue
        haut = max((k for k in n if k.isdigit()), key=int)
        d = json.load(open(fic))
        s = {STATS[k.lower()]: v for k, v in n[haut]['statNums'].items() if k.lower() in STATS}
        t = re.sub(r'\{(\d+)\}', lambda m: f"{n[haut]['otherNums'][int(m[1])]:g}" if int(m[1]) < len(n[haut]['otherNums']) else '?', ' '.join(re.sub('§.', '', x) for x in d['lore'] if x))
        familiers[f'{f};{r}'] = {'s': s, 'v': int(haut), 'o': n[haut]['otherNums'], 't': t}

sortie = {'date': datetime.datetime.fromtimestamp(items['lastUpdated'] / 1000, datetime.timezone.utc).strftime('%Y-%m-%d'), 'pieces': pieces, 'niveaux': niveaux, 'familiers': {k: {'s': v['s'], 'v': v['v'], 'o': v['o']} for k, v in familiers.items()}}
f = ROOT / 'data' / 'metiers.js'
f.write_text("// Généré par scripts/metiers.py d'après l'API d'Hypixel et le dépôt NotEnoughUpdates, ne pas modifier à la main.\nwindow.METIERS=" + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n')
if '--voir' in sys.argv or len(sys.argv) > 4:
    for k, v in familiers.items(): print(k, v['v'], v['s'], '|', v['t'][:420])
print(len(pieces), 'pièces,', len(familiers), 'familiers,', f.stat().st_size // 1000, 'ko ; conditions non reconnues :', inconnus or 'aucune')
