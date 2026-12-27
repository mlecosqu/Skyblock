"""Écrit data/reforges.js : reforges de base et pierres (stats par rareté, pose, effet), objets qu'on peut reforger avec leur type et leur rareté.

Usage : python3 -I scripts/reforges.py <dossier NotEnoughUpdates-REPO>, après l'importateur."""
import json, re, sys
from pathlib import Path

NEU, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
R = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE']
MOTS = {'bonus_attack_speed': 'Attack Speed', 'ability_damage': 'Ability Damage'}
nu = lambda s: re.sub('§.', '', s)
propre = lambda s: re.sub(r'\s+', ' ', re.sub(r'[\ue000-\uf8ff❁☠✦❈❤✯☯☘♨❄᠅⸎☂α]', '', nu(s))).strip()
nom = lambda k: MOTS.get(k.lower(), k.replace('_', ' ').title())
# Type écrit sur l'objet -> genre du site.
GENRE = {'HELMET': 'casque', 'CHESTPLATE': 'plastron', 'LEGGINGS': 'jambieres', 'BOOTS': 'bottes', 'NECKLACE': 'collier', 'CLOAK': 'cape', 'BELT': 'ceinture', 'GLOVES': 'gants', 'BRACELET': 'gants', 'SWORD': 'epee', 'SLAYER SWORD': 'epee', 'LONGSWORD': 'epee',
         'BOW': 'arc', 'FISHING ROD': 'canne', 'PICKAXE': 'pioche', 'DRILL': 'pioche', 'GAUNTLET': 'pioche', 'AXE': 'hache', 'FARMING TOOL': 'ferme', 'VACUUM': 'aspirateur', 'FISHING NET': 'filet'}

objets, sans, sorts = {}, [], []
for f in sorted((NEU / 'items').glob('*.json')):
    j = json.loads(f.read_text()); lore = [nu(x).strip() for x in j.get('lore') or []]
    if not lore: continue
    m = re.search(r'(VERY SPECIAL|SPECIAL|UNCOMMON|COMMON|RARE|EPIC|LEGENDARY|MYTHIC|DIVINE)(?: DUNGEON)? ([A-Z ]+?)(?: a)?$', lore[-1])
    if not m or m[2] not in GENRE: continue
    # Aspirateurs et filets : pas de mention dans le texte, mais des pierres existent pour eux.
    if GENRE[m[2]] not in ('aspirateur', 'filet') and not any('can be reforged' in x for x in lore): sans.append(j['internalname']); continue
    # Arme à sorts : au moins 50 d'Intelligence, et une capacité qui coûte de la mana ou plus d'Intelligence que de Strength (notre choix), donc jugée sur les sorts au départ.
    t = ' '.join(lore); n, fo = (int(x[1].replace(',', '')) if (x := re.search(k + r': \+([\d,]+)', t)) else 0 for k in ('Intelligence', 'Strength'))
    if GENRE[m[2]] in ('epee', 'arc') and n >= 50 and ('Mana Cost' in t or n > fo): sorts.append(j['internalname'])
    objets.setdefault(GENRE[m[2]], []).append(j['internalname'] + ':' + str(R.index(m[1]) if m[1] in R else 5))

l = []
for f in ('reforges.json', 'reforgestones.json'):
    for v in json.loads((NEU / 'constants' / f).read_text()).values():
        s, stats, a = v.get('reforgeStats') or {}, {}, v.get('reforgeAbility')
        for i, r in enumerate(R):
            for k, x in (s.get(r) or {}).items():
                if isinstance(x, (int, float)) and x: stats.setdefault(nom(k), [0] * 7)[i] = int(x) if x == int(x) else x
        e = {'n': v['reforgeName'], 't': v['itemTypes'] if isinstance(v['itemTypes'], str) else v['itemTypes']['internalName'], 's': stats}
        if v.get('nbtModifier'): e['m'] = v['nbtModifier']
        if set(v['requiredRarities']) < set(R): e['r'] = [R.index(x) for x in v['requiredRarities'] if x in R]
        if a: e['a'] = propre(a if isinstance(a, str) else a.get('LEGENDARY') or list(a.values())[-1])
        if 'internalName' in v:
            c = set((v.get('reforgeCosts') or {}).values())
            e['i'] = v['internalName']; e['c'] = c.pop() if len(c) == 1 else None
            if m := re.search(r'Requires Mining Skill (\d+)', nu(' '.join(json.loads((NEU / 'items' / (v['internalName'] + '.json')).read_text())['lore']))): e['q'] = int(m[1])
        l.append(e)
f = ROOT / 'data' / 'reforges.js'
f.write_text('// Généré par scripts/reforges.py, ne pas modifier à la main.\nwindow.REFORGES=' + json.dumps({'l': l, 'o': {k: ','.join(v) for k, v in objets.items()}, 'sorts': sorts}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(sorts), 'armes à sorts', sorts)
print(len(l), 'reforges', {k: len(v) for k, v in objets.items()}, f.stat().st_size // 1000, 'ko ; sans la mention :', len(sans), sans[:40])
print('pose inconnue', [x['n'] for x in l if 'i' in x and not x['c']], 'sans stats', [x['n'] for x in l if not x['s']], 'raretés', [(x['n'], x['r']) for x in l if 'r' in x], sorted({k for x in l for k in x['s']}))
