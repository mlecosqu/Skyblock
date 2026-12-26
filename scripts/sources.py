"""Écrit data/sources.js : emplacement de chaque objet porté, reforges, gemmes et bonus de niveau, pour « comment maxer une stat ».
Les stats elles-mêmes sont lues dans data/descriptions.js (relancer descriptions.py avant).

    python3 -I scripts/sources.py <notenoughupdates-repo> <items.json de l'API>
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEU = Path(sys.argv[1])
nu = lambda s: re.sub('§.', '', s)
lire = lambda f: json.loads((NEU / 'constants' / f).read_text())
api = {i['id']: i for i in json.load(open(sys.argv[2]))['items']}
textes = json.loads((ROOT / 'data' / 'descriptions.js').read_text().split('window.DESCRIPTIONS=', 1)[1].rstrip(';\n'))['d']

# Emplacements. Bracelet et gants partagent la même place, les chapeaux-accessoires celle du casque. Tout le reste se tient en main.
PLACES = {'HELMET': 'casque', 'HATCESSORY': 'casque', 'CHESTPLATE': 'plastron', 'LEGGINGS': 'jambieres', 'BOOTS': 'bottes', 'NECKLACE': 'collier', 'CLOAK': 'cape', 'BELT': 'ceinture', 'GLOVES': 'gants', 'BRACELET': 'gants', 'ACCESSORY': 'accessoire'}
MAIN = 'SWORD LONGSWORD BOW WAND AXE HOE PICKAXE DRILL GAUNTLET SHOVEL SPADE SHEARS ROD WEAPON TOOL VACUUM NET'.split()
RANG = r'(?:VERY )?(?:COMMON|UNCOMMON|RARE|EPIC|LEGENDARY|MYTHIC|DIVINE|SPECIAL|SUPREME|ULTIMATE)'
places, inconnus, plus = {}, {}, {}
VIDE = r'(This item can be reforged|Right-click|Gemstones:|Consumed on use|Pet Items can boost|You can only have 1 Ultimate|\W*Co-op Soulbound|\W*Soulbound|Cosmetic|Bonus (?:Defense|Speed): 0)'
net = lambda t: re.sub(r'\s+', ' ', re.sub(r'[\ue000-\uf8ff☯❣☠]', '', t)).strip()
def blocs(lignes):  # stats une par ligne, effets regroupés par paragraphe, conditions à part (comme scripts/descriptions.py)
    effets, demande, b = [], [], []
    for x in [*map(net, lignes), '']:
        if x and not re.match(VIDE + '|' + RANG + '( |$)', x):
            if x.startswith('Requires '): demande.append(x[9:].rstrip('.'))
            elif re.match(r"[A-Z][\w' ]{2,28}: [+-][\d.,]+%?$", x): effets.append(x)
            else: b.append(x)
        elif not x and b: effets.append(' '.join(b)); b = []
    return [effets, demande]
for p in sorted((NEU / 'items').glob('*.json')):
    i = p.stem
    if '_GENERATOR_' in i or i.startswith(('PET_SKIN_', 'DYE_')) or i not in textes and (i not in api or ';' in i) or api.get(i, {}).get('tier') == 'UNOBTAINABLE' or api.get(i, {}).get('origin') == 'RIFT':
        continue
    lignes = [nu(x) for x in json.loads(p.read_text())['lore']]
    fin = next((m[1] for x in reversed(lignes) if (m := re.search(rf'\b{RANG} (?:DUNGEON )?([A-Z][A-Z ]+?)(?: a)?$', x.strip()))), None)
    if re.search(r';\d$', i) and fin == 'PET': place = 'familier'
    elif not fin: continue
    else: place = {**PLACES, 'PET ITEM': 'objet-familier', 'POWER STONE': 'pouvoir'}.get(fin) or ('main' if fin.split()[-1] in MAIN else None)
    if place and re.search(r'Purchased by:', ' '.join(lignes)): continue  # exemplaire unique, vendu une seule fois
    if place and i not in textes:
        x = blocs(lignes)
        if not x[0]: continue
        plus[i] = [net(nu(json.loads(p.read_text())['displayname'])), *x]
    if place: places.setdefault(place, []).append(i)
    else: inconnus[fin] = inconnus.get(fin, 0) + 1

# Reforges : à la rareté la plus haute où l'on trouve des objets courants (légendaire), pour chaque type.
MOTS = {'crit_chance': 'Crit Chance', 'bonus_attack_speed': 'Attack Speed'}
nom = lambda k: MOTS.get(k.lower(), k.replace('_', ' ').title())
reforges = []
for v in [*lire('reforges.json').values(), *lire('reforgestones.json').values()]:
    s = v.get('reforgeStats') or {}
    s = s.get('LEGENDARY') or s.get('MYTHIC') or {}
    s = {nom(k): x for k, x in s.items() if isinstance(x, (int, float)) and x > 0}
    if s and isinstance(v['itemTypes'], str): reforges.append([v['reforgeName'], v['itemTypes'], s, v.get('internalName', '')])

# Attributs (texte du niveau 1, 10 niveaux) et potions au plus haut niveau : [objet, nom, texte, objet du bazar].
def texte(i):
    return ' '.join(nu(x).strip() for x in json.loads((NEU / 'items' / f'{i}.json').read_text())['lore'])
propre = lambda t: re.sub(r'\s+', ' ', re.sub(r'[^\x20-\x7e]', ' ', t)).strip()
eclats = []
for a in lire('attribute_shards.json')['attributes']:
    if (NEU / 'items' / f"{a['internalName']}.json").exists() and (m := re.search(r'((?:Grants|Increases|Gain) .*?\.)(?: |$)(?!\d)', propre(texte(a['internalName'])))):
        eclats.append([a['bazaarName'], a['displayName'] + ' Shard', m[1]])
hautes = {}
for p in (NEU / 'items').glob('POTION_*;*.json'):
    n, k = p.stem.rsplit(';', 1)
    if n != 'POTION_DUNGEON' and int(k) > hautes.get(n, 0): hautes[n] = int(k)
potions = [[f'{n}_{k}', propre(nu(json.loads((NEU / 'items' / f'{n};{k}.json').read_text())['displayname'])), m[1]] for n, k in sorted(hautes.items()) if (m := re.search(r'((?:Grants|Increases|Gain) .*?\.)(?: |$)(?!\d)', propre(texte(f'{n};{k}'))))]

gemmes = {k: [v['statName'], v['stats']['PERFECT'].get('LEGENDARY'), v['stats']['FINE'].get('LEGENDARY')] for k, v in lire('gemstones.json')['gemstoneTypes'].items() if 'PERFECT' in v['stats']}
# NEU garde l'ancienne valeur du Citrine, moitié trop basse : wiki, et +32 lu en jeu sur une hache légendaire à deux Perfect Citrine (26 décembre 2026).
if gemmes['CITRINE'][1] == 8: gemmes['CITRINE'][1:] = [16, 10]
f = ROOT / 'data' / 'sources.js'
f.write_text('// Généré par scripts/sources.py, ne pas modifier à la main.\nwindow.SOURCES=' + json.dumps({'places': {k: ','.join(v) for k, v in places.items()}, 'reforges': reforges, 'gemmes': gemmes, 'eclats': eclats, 'potions': potions, 'plus': plus}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(plus), 'objets absents des descriptions :', ' '.join(plus)); print( len(eclats), potions[:12], len(potions))
print({k: len(v) for k, v in places.items()}, len(reforges), 'reforges', gemmes, f.stat().st_size // 1000, 'ko')
print('sans place :', inconnus)
print(sorted({k for r in reforges for k in r[2]}))
print(sorted({r[1] for r in reforges}))
