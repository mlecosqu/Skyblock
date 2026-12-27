"""Écrit data/mes-stats.js : de quoi recalculer les stats d'un joueur (page « Mes stats »).
Usage : python3 scripts/messtats.py <copie de NotEnoughUpdates-REPO> [skills.json]
Sources : API officielle (resources/skyblock/skills) pour les métiers, NEU pour les slayers, enchantements, attributs et familiers.
Un bonus qui dépend d'une situation n'est jamais compté : il va dans « cond », et la page le dit."""
import json, pathlib, re, subprocess, sys, urllib.request
NEU, ICI = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent
lire = lambda n: json.loads((NEU / 'constants' / f'{n}.json').read_text())
if len(sys.argv) > 2: API = json.loads(pathlib.Path(sys.argv[2]).read_text())
else: API = json.load(urllib.request.urlopen('https://api.hypixel.net/v2/resources/skyblock/skills', timeout=30))
STATS = ['Health Regen', 'Health', 'True Defense', 'Defense', 'Strength', 'Intelligence', 'Crit Chance', 'Crit Damage', 'Attack Speed', 'Ferocity', 'Ability Damage', 'Vitality', 'Mending', 'Swing Range', 'Speed', 'Magic Find', 'Pet Growth', 'Mining Speed', 'Mining Fortune', 'Mining Spread', 'Gemstone Spread', 'Ore Fortune', 'Block Fortune', 'Dwarven Metal Fortune', 'Gemstone Fortune', 'Pristine', 'Farming Fortune', 'Bonus Pest Chance', 'Overbloom', 'Sweep', 'Foraging Fortune', 'Fig Fortune', 'Mangrove Fortune', 'Helix Fortune', 'Timber', 'Fishing Speed', 'Sea Creature Chance', 'Double Hook Chance', 'Trophy Chance', 'Treasure Chance', 'Heat Resistance', 'Cold Resistance', 'Respiration', 'Pressure Resistance', 'Tracking', 'Hunting Fortune', 'Charm Chance', 'Breaking Power', 'Fear'] + [f'{x} Wisdom' for x in ('Combat', 'Farming', 'Fishing', 'Mining', 'Foraging', 'Enchanting', 'Alchemy', 'Carpentry', 'Runecrafting', 'Taming', 'Social', 'Hunting')]
N = '(' + '|'.join(sorted(STATS, key=len, reverse=True)) + ')'
propre = lambda s: re.sub(r'\s+', ' ', re.sub('[\ue000-\uf8ff❣]', '', re.sub('§.', '', s))).strip()
SEUL = re.compile(rf'^(?:Grants|Gain|Increases your|Increases) (?:a )?\+?([\d.]+)%? {N}(?:,? and \+?([\d.]+)%? {N})?\.?$')
def fixe(t):
    """Stats données sans condition par une phrase du jeu, ou None."""
    m = SEUL.match(t)
    if not m: return None
    r = {m[2]: float(m[1])}
    if m[4]: r[m[4]] = r.get(m[4], 0) + float(m[3])
    return {k: int(v) if v == int(v) else v for k, v in r.items()}
rond = lambda v: int(v) if v == int(v) else round(v, 3)

# Métiers : total de chaque stat à chaque niveau (rang 0 = niveau 0).
metiers = {}
for k, s in API['skills'].items():
    tot, cours = {}, {}
    for i, l in enumerate(s['levels'], 1):
        assert l['level'] == i
        for u in l['unlocks']:
            t = propre(u)
            if (m := re.match(rf'^\+([\d.]+)%? {N}$', t)): cours[m[2]] = cours.get(m[2], 0) + float(m[1])
            elif (m := re.search(rf'Grants \+(?:[\d.,]+➜)?([\d.,]+)%? {N}\b', t)): cours[m[2]] = float(m[1].replace(',', ''))
        for x, v in cours.items(): tot.setdefault(x, [0] * i).append(rond(v))
    if tot: metiers[k] = tot
assert metiers['FARMING']['Farming Fortune'][1] == 4 and metiers['MINING']['Defense'][15] == 16, metiers['MINING']['Defense'][15]

# Slayers : data/slayers.js (wiki), contrôlé avec NEU pour les zombies.
CODE = "process.argv.length;globalThis.document={documentElement:{lang:'en'}};global.window={};global.L=(a,b)=>b;require('./data/slayers.js');console.log(JSON.stringify(Object.fromEntries(window.SLAYERS.l.map(s=>[s.id,s.n.map(x=>x[1])]))))"
slayers = {}
for k, l in json.loads(subprocess.check_output(['node', '-e', CODE], cwd=ICI)).items():
    tot = {}
    for n, t in enumerate(l, 1):
        for v, x in re.findall(rf'\+([\d.]+)%? {N}', t, re.I):
            x = next(y for y in STATS if y.lower() == x.lower()); tot.setdefault(x, [0] * 10)
            for j in range(n, 10): tot[x][j] = rond(tot[x][j] + float(v))
    if tot: slayers[k] = tot
assert slayers['zombie']['Health'][9] == 34, slayers

# Perks des boutiques d'essence qui donnent une stat partout (wiki, pages Essence Shops, 27 décembre 2026) ; coûts : NEU.
ESS = {'permanent_health': ['WITHER', {'Health': 2}], 'permanent_defense': ['WITHER', {'Defense': 1}], 'permanent_speed': ['WITHER', {'Speed': 1}], 'permanent_intelligence': ['WITHER', {'Intelligence': 2}], 'permanent_strength': ['WITHER', {'Strength': 1}],
       'unbreaking': ['GOLD', {'Vitality': 1}], 'extreme_pressure': ['FOREST', {'Pressure Resistance': 3}], 'lumberjack': ['FOREST', {'Foraging Fortune': 2}], 'frozen_skin': ['ICE', {'Cold Resistance': 1}]}
shops = lire('essenceshops'); essences = {k: [f'ESSENCE_{e}', shops[f'ESSENCE_{e}'][k]['name'], v, shops[f'ESSENCE_{e}'][k]['costs']] for k, (e, v) in ESS.items()}
# Valeurs de départ (wiki, page Stats) et points de réglage de Maxwell (page Maxwell).
BASE = {'Health': 100, 'Crit Chance': 30, 'Crit Damage': 50, 'Speed': 100, 'Health Regen': 100, 'Vitality': 100, 'Mending': 100, 'Swing Range': 3, 'Sea Creature Chance': 20, 'Trophy Chance': 150, 'Treasure Chance': 100, 'Respiration': 30, 'Timber': 100}
MAX = {'Attack Speed': 100, 'Ferocity': 500, 'Speed': 400, 'Magic Find': 500, 'Charm Chance': 100, 'Swing Range': 15, 'Double Hook Chance': 100}
REGLAGE = {'health': ['Health', 5], 'defense': ['Defense', 1], 'walk_speed': ['Speed', 1.5], 'strength': ['Strength', 1], 'critical_damage': ['Crit Damage', 1], 'critical_chance': ['Crit Chance', .2], 'attack_speed': ['Attack Speed', .3], 'intelligence': ['Intelligence', 2]}
TROUVE = [[int(k), v['magic_find']] for k, v in lire('bonuses')['pet_rewards'].items()]

# Enchantements : stats fixes par niveau, d'après le texte du livre.
ench = {}
for f in (NEU / 'items').glob('*;*.json'):
    m = re.match(r'^([A-Z_]+);(\d+)$', f.stem)
    if not m: continue
    d = json.loads(f.read_text())
    if d.get('itemid') != 'minecraft:enchanted_book': continue
    t = propre(' '.join(d['lore'])).split(' Sources:')[0].split(' Applied To:')[0]
    x = re.match(r'^(?:Combinable in Anvil )?.+? [IVXL]+ ((?:Grants|Gain|Increases) .+)$', t)
    if x and (v := fixe(x[1])): ench.setdefault(m[1].lower(), {})[m[2]] = v

# Attributs : valeur au niveau 1, multipliée par le niveau. Ceux qui dépendent d'une situation sont listés à part.
attributs, cond, SRC = {}, {}, json.loads((ICI / 'data/sources.js').read_text().split('window.SOURCES=', 1)[1].rstrip().rstrip(';'))
textes = {i: t for i, n, t in SRC['eclats']}
for a in lire('attribute_shards')['attributes']:
    t = textes.get(a['bazaarName'])
    if not t: continue
    k = re.sub('[^a-z]+', '_', a['abilityName'].lower()).strip('_')
    v = fixe(t)
    if k == 'ultimate_dna': v = {'Mining Fortune': 1, 'Farming Fortune': 1, 'Foraging Fortune': 1}
    if k == 'crop_bug': v = {'Overbloom': 1}
    if v: attributs[k] = [a['bazaarName'], a['abilityName'], a['rarity'], v]
    elif (m := re.search(rf'\+[\d.]+%? {N}\b', t)): cond[k] = [a['bazaarName'], a['abilityName'], t, a['rarity']]

# Familiers : stats aux niveaux 1 et 100 (200 pour les dragons), par rareté.
R = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC']; fam = {}
nom = lambda k: 'Attack Speed' if k == 'BONUS_ATTACK_SPEED' else k.title().replace('_', ' ')
for i, p in lire('petnums').items():
    for rar, n in p.items():
        if rar not in R or '1' not in n: continue
        h = next((x for x in ('200', '100') if x in n), None)
        if not h: continue
        s = {nom(k): [n['1']['statNums'].get(k, 0), v] for k, v in n[h]['statNums'].items() if nom(k) in STATS}
        if s: fam.setdefault(i, {})[R.index(rar)] = s if h == '100' else {**s, '_': 200}

out = {'stats': STATS, 'metiers': metiers, 'slayers': slayers, 'ench': ench, 'attributs': attributs, 'cond': cond, 'familiers': fam, 'essences': essences, 'base': BASE, 'max': MAX, 'reglage': REGLAGE, 'trouve': TROUVE}
(ICI / 'data/mes-stats.js').write_text('// Généré par scripts/messtats.py, ne pas modifier à la main.\nwindow.MES_STATS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print({k: len(v) for k, v in out.items()}, slayers)
