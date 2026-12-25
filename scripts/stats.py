"""Régénère data/stats.js : pouvoirs de Maxwell, reforges, familiers et capacités des armes, d'après NotEnoughUpdates-REPO et l'API officielle.

    python3 -I scripts/stats.py <notenoughupdates-repo> <items.json de l'API>
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEU = Path(sys.argv[1])
nu = lambda s: re.sub('§.', '', s)
# Noms de stats ramenés à ceux des calculs (Calc.stats).
NOMS = {'Health': 'pv', 'Defense': 'def', 'Strength': 'force', 'Crit Damage': 'dc', 'Crit Chance': 'cc', 'Intelligence': 'int', 'Attack Speed': 'va', 'Ability Damage': 'dcap', 'Ferocity': 'fero', 'True Defense': 'vdef', 'Speed': 'vit', 'Damage': 'deg',
        'health': 'pv', 'defense': 'def', 'strength': 'force', 'crit_damage': 'dc', 'crit_chance': 'cc', 'intelligence': 'int', 'attack_speed': 'va', 'ability_damage': 'dcap', 'ferocity': 'fero', 'true_defense': 'vdef', 'damage': 'deg', 'speed': 'vit',
        'HEALTH': 'pv', 'DEFENSE': 'def', 'STRENGTH': 'force', 'CRIT_DAMAGE': 'dc', 'CRIT_CHANCE': 'cc', 'INTELLIGENCE': 'int', 'ATTACK_SPEED': 'va', 'BONUS_ATTACK_SPEED': 'va', 'ABILITY_DAMAGE': 'dcap', 'FEROCITY': 'fero', 'TRUE_DEFENSE': 'vdef', 'DAMAGE': 'deg', 'SPEED': 'vit'}
garde = lambda d: {NOMS[k]: v for k, v in d.items() if k in NOMS and v}
lire = lambda t: garde({n: float(v.replace(',', '')) for v, n in re.findall(r'([+-][\d.,]+)\s*[^\w\s]?\s*([A-Z][a-z]+(?: [A-Z][a-z]+)?)', t)})

# Pouvoirs sans pierre : stats de base, multipliées par 9,64 à 250 Accessory Power. Wiki, page Powers, lue le 25 décembre 2026.
DEPART = {'Fortuitous': (0, {'pv': 3.35, 'def': 1.2, 'force': 4.8, 'cc': 4.35, 'dc': 4.8}), 'Pretty': (0, {'pv': 1.65, 'def': 1.2, 'vit': .65, 'force': 4.8, 'int': 10.8, 'cc': .475, 'dc': 1.2}),
          'Protected': (0, {'pv': 11.75, 'def': 10.8, 'force': 2.4, 'cc': .475, 'dc': 1.2}), 'Simple': (0, {'pv': 5.02, 'def': 3.6, 'vit': 1.2, 'force': 3.6, 'int': 5.4, 'cc': 1.45, 'dc': 3.6}),
          'Warrior': (0, {'pv': 3.35, 'def': 1.2, 'force': 8.4, 'cc': 2.4, 'dc': 6}), 'Commando': (15, {'pv': 5.02, 'def': 2.4, 'force': 8.4, 'cc': .475, 'dc': 8.4}),
          'Disciplined': (15, {'pv': 5.02, 'def': 2.4, 'force': 7.2, 'cc': 1.45, 'dc': 7.2}), 'Inspired': (15, {'pv': 1.65, 'def': 1.2, 'force': 4.8, 'int': 16.2, 'cc': .95, 'dc': 3.6}),
          'Ominous': (15, {'pv': 5.02, 'vit': .95, 'force': 3.6, 'int': 6.1, 'cc': 1.45, 'dc': 3.6, 'va': .9}), 'Prepared': (15, {'pv': 12.4, 'def': 11.3, 'force': 1.95, 'cc': .4, 'dc': .95})}
pouvoirs = {n: {'s': {k: round(v * 9.64, 2) for k, v in s.items()}, 'u': {}, 'c': c} for n, (c, s) in DEPART.items()}
for f in sorted((NEU / 'items').glob('*.json')):
    j = json.loads(f.read_text())
    t = nu(' '.join(j['lore']))
    m = re.search(r'to unlock the (\w+) power\..*?At 250 Accessory Power: (.*?)(?:Unique Power Bonus: (.*?))?(?:❣ )?Requires Combat Skill (\d+)', t)
    if m:
        pouvoirs[m[1]] = {'i': j['internalname'], 's': lire(m[2]), 'u': lire(m[3] or ''), 'c': int(m[4])}

reforges = {}
base, pierres = (json.loads((NEU / 'constants' / f).read_text()) for f in ('reforges.json', 'reforgestones.json'))
for v in [*base.values(), *pierres.values()]:
    if not isinstance(v['itemTypes'], str) or not re.search('ARMOR|SWORD|BOW|EQUIPMENT|HELMET|CHESTPLATE|CLOAK|BELT', v['itemTypes']):
        continue
    s = {r: garde(x) for r, x in (v.get('reforgeStats') or {}).items()}
    s = {r: x for r, x in s.items() if x}
    if not s:
        continue
    a = v.get('reforgeAbility')
    a = nu(a if isinstance(a, str) else (a or {}).get('LEGENDARY', '')).strip()
    reforges[v['reforgeName']] = {'e': v['itemTypes'].replace('/ROD', ''), 's': s, **({'i': v['internalName']} if 'internalName' in v else {}), **({'a': a} if a else {}), **({'k': v['reforgeCosts']} if v.get('reforgeCosts') else {})}
    if 'internalName' in v:
        m = re.search(r'Requires Mining Skill (\d+)', nu(' '.join(json.loads((NEU / 'items' / (v['internalName'] + '.json')).read_text())['lore'])))
        if m: reforges[v['reforgeName']]['m'] = int(m[1])

familiers = {}
for k, v in json.loads((NEU / 'constants' / 'petnums.json').read_text()).items():
    x = v.get('LEGENDARY')
    if x and (NEU / 'items' / f'{k};4.json').exists():
        bas, haut = garde(x['1']['statNums']), garde(x['100']['statNums'])
        if haut: familiers[k] = {'b': bas, 'h': haut, 'o': [x['1'].get('otherNums', []), x['100'].get('otherNums', [])]}

# Armes : b = dégâts de base de la capacité, x = part de l'Intelligence, m = mana, t = attente en secondes ; f = secondes entre deux flèches (arcs courts).
armes, donjon = {}, json.loads((ROOT / 'data' / 'donjons.js').read_text().split('window.DONJONS=', 1)[1].rstrip(';\n'))['pieces']
for i in json.load(open(sys.argv[2]))['items']:
    p = NEU / 'items' / f"{i['id']}.json"
    if donjon.get(i['id'], {}).get('e') != 'arme' or not p.exists():
        continue
    t, x = nu(' '.join(json.loads(p.read_text())['lore'])), {}
    if 'Shortbow: Instantly' in t and (m := re.search(r'Shot Cooldown: ([\d.]+)s', t)): x['f'] = float(m[1])
    b, m, a = (i.get('stats') or {}).get('WEAPON_ABILITY_DAMAGE'), re.search(r'Mana Cost: ([\d,]+)', t), re.search(r'Mana Cost: [\d,]+\D{0,4}Cooldown: ([\d.]+)s', t)
    if not b and (d := re.search(r'(?:deals?|dealing) ([\d,.]+) damage', t, re.I)): b = float(d[1].replace(',', ''))
    if b and m and i.get('ability_damage_scaling'): x |= {'b': b, 'x': i['ability_damage_scaling'], 'm': int(m[1].replace(',', '')), 't': float(a[1]) if a else 0}
    if x: armes[i['id']] = x

f = ROOT / 'data' / 'stats.js'
f.write_text("// Généré par scripts/stats.py d'après NotEnoughUpdates-REPO et l'API d'Hypixel, ne pas modifier à la main.\nwindow.STATS=" + json.dumps({'pouvoirs': pouvoirs, 'reforges': reforges, 'familiers': familiers, 'armes': armes}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(pouvoirs), 'pouvoirs,', len(reforges), 'reforges,', len(familiers), 'familiers,', f.stat().st_size // 1000, 'ko')
print(armes)
