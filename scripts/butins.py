"""Régénère data/butins.js : tables de butin des créatures citées dans data/taches.js.

    python3 scripts/butins.py <neu>

Sources : NotEnoughUpdates-REPO ; poids des créatures de pêche, coffres de Kuudra et terriers de Diana relevés à la main sur le wiki le 25 décembre 2026 (PECHE, KUUDRA, DIANA).
Une ligne : [objet, quantité, chance en %, 1 si le Magic Find ne joue pas]. Un butin sans probabilité chiffrée est compté à part, jamais estimé.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
cles = json.loads(subprocess.check_output(['node', '-e', 'global.window={};require(process.argv[1]);console.log(JSON.stringify([...new Set(window.TACHES.map(t=>t.k).filter(Boolean))]))', str(ROOT / 'data' / 'taches.js')], text=True))
eclats = {a['internalName']: a['bazaarName'] for a in json.load(open(NEU / 'constants' / 'attribute_shards.json'))['attributes']}
prix = json.loads(re.search(r'window\.PRIX=(.*);', (ROOT / 'data' / 'prix.js').read_text()).group(1))['p']


def ident(i):
    if i in eclats:
        return eclats[i]
    m = re.fullmatch(r'(.+);(\d+)', i)
    if m and f'ENCHANTMENT_{m[1]}_{m[2]}' in prix:
        return f'ENCHANTMENT_{m[1]}_{m[2]}'
    return re.sub(r'-(\d+)$', r':\1', i)


RARETES = [5000, 2875, 1500, 500, 100, 25]
lieu = lambda *noms: dict(zip(noms, RARETES))
EAU_CHAUDE = lieu('Frog Man', 'Inkling', 'Snapping Turtle', 'Manta Ray', 'Blue Ringed Octopus', 'Wiki Tiki')
LAVE_CHAUDE = lieu('Fried Chicken', 'Volcanic Snail', 'Fireproof Witch', 'Magma Pillar', 'Fiery Scuttler', 'Ragnarok')
BAYOU = lieu('Trash Gobbler', 'Dumpster Diver', 'Banshee', 'Bayou Sludge', 'Alligator', 'Titanoboa')
LAVE = {'Magma Slug': 1600, 'Moogma': 1200, 'Lava Leech': 600, 'Pyroclastic Worm': 400, 'Lava Flame': 360, 'Fire Eel': 280, 'Taurus': 160, 'Thunder': 40, 'Lord Jawbus': 8}
# Hotspot : 15 % de base, + 20 avec le Hotspot Hook, + 20 avec le Hotspot Bait.
PECHE = {
    'PECHE_HUB': [(1, lieu('Sea Walker', 'Sea Archer', 'Sea Leech', 'Outpost Protector', 'Hub Guardian', 'Water Hydra'))],
    'PECHE_BAYOU': [(1, BAYOU)], 'PECHE_BAYOU_HOTSPOT': [(0.55, EAU_CHAUDE), (0.45, BAYOU)],
    'PECHE_LAVE': [(1, LAVE)], 'PECHE_LAVE_HOTSPOT': [(0.55, LAVE_CHAUDE), (0.45, LAVE)],
    'PECHE_GALATEA': [(1, lieu('Bogged', 'Wetwing', 'Tadgang', 'Ent', 'The Loch Emperor', 'Nessie'))],
    'PECHE_HOLLOWS': [(1, {'Flaming Worm': 1})],
    'PECHE_HIVER': [(1, lieu('Frozen Steve', 'Frosty', 'Grinch', 'Nutcracker', 'Yeti', 'Reindrake'))],
    'PECHE_ATOLL': [(1, lieu('Atoll Croaker', 'Lotus Guardian', 'gorF', 'Drowned Captain', 'Puddle Jumper', 'Frog Prince'))],
    'PECHE_TORRHUS': [(1, lieu('Haggard', 'Brineling', 'Sprawl', 'Torrid', 'Silkbreeze', 'Giant Isopod'))],
}
# Les livres « Vitality » gardent leurs anciens identifiants (« Mana »).
# Coffre payant de Kuudra, deux emplacements, poids de chaque ligne.
e = lambda **k: {'SHARD_' + a: b for a, b in k.items()}
ARMURES = {f'{s}_{p}': 2.875 for s in ('AURORA', 'CRIMSON', 'FERVOR', 'HOLLOW', 'TERROR') for p in ('HELMET', 'CHESTPLATE', 'LEGGINGS', 'BOOTS')}
ECLATS = [e(BEZAL=4.5), e(MAGMA_SLUG=3.75), e(KADA_KNIGHT=3.05, WITHER_SPECTER=3.05, MATCHO=3.05, LAVA_FLAME=2.5), e(FIRE_EEL=1.9, FLARE=1.9, BARBARIAN_DUKE_X=1.9, HELLWISP=1.55, XYZ=1.25), e(ANANKE=0.05, DAEMON=0.5, LORD_JAWBUS=0.5, MOLTENFISH=0.5, CINDER_BAT=0.65, TAURUS=0.65)]
PLUS1 = [{}, {}, {'BURNING_KUUDRA_CORE': 0.1, 'MANDRAA': 0.8}, {'BURNING_KUUDRA_CORE': 0.3, 'MANDRAA': 1}, {'BURNING_KUUDRA_CORE': 0.5, 'MANDRAA': 1.2, 'HELLSTORM_STAFF': 0.1, 'TORMENTOR': 0.1, 'ANANKE_FEATHER': 0.2625}]
T3, T4 = {'KUUDRA_TEETH:5': 10, 'ESSENCE_CRIMSON:500': 10}, {'KUUDRA_TEETH:25': 1, 'ESSENCE_CRIMSON:2500': 1, 'HEAVY_PEARL:3': 10}
PLUS2 = [{}, {}, T3, {**T3, **T4}, {**T3, **T4, 'KUUDRA_TEETH:100': 0.1, 'ESSENCE_CRIMSON:10000': 0.1, 'HEAVY_PEARL:10': 1, 'NETHER_FORTRESS_BOSS_TRAVEL_SCROLL': 1.5, 'KUUDRA_MANDIBLE': 3}]
KUUDRA = {}
for n in range(5):
    ec = {a: b for t in ECLATS[:n + 1] for a, b in t.items()}
    un = {'RUNIC_STAFF': 0.7, 'HOLLOW_WAND': 0.7, **{'MOLTEN_' + p: [0.8, 0.9, 1, 1.1, 1.2][n] for p in ('BELT', 'CLOAK', 'BRACELET', 'NECKLACE')}, **ec, **PLUS1[n], **ARMURES}
    livre = [0.02, 0.11, 0.2, 0.29, 0.38][n]
    deux = {**{f'ENCHANTMENT_{v}_{n + 1}': 16.5 for v in ('STRONG_MANA', 'HARDENED_MANA', 'FEROCIOUS_MANA', 'MANA_VAMPIRE')}, 'WHEEL_OF_FATE': [2.2, 2.8, 3.4, 4, 4.6][n], 'ENCHANTMENT_ULTIMATE_INFERNO_1': livre, 'ENCHANTMENT_ULTIMATE_FATAL_TEMPO_1': livre, 'KUUDRA_TENTACLE': 16, **{a: b * 2 for a, b in ec.items()}, **PLUS2[n]}
    KUUDRA[f'KUUDRA_{n + 1}'] = [un, deux]
# Objets garantis, donnés par le wiki au seul niveau 5 : moyenne de 3 à 4 dents et de 1 à 2 éclats.
GARANTI = {'KUUDRA_5': [['ESSENCE_CRIMSON', 2000, 100, 1], ['KUUDRA_TEETH', 3.5, 100, 1], ['SHARD_KRAKEN', 1.5, 100, 1]]}
# Un terrier de Diana, Deific Spade et griffon légendaire : 67,5 % de créatures (poids du wiki), bas de la fourchette pour chaque butin rare.
mob = lambda part, chance: round(67.5 * part / 100 * chance / 100, 6)
DIANA = [['GRIFFIN_FEATHER', 1, 14.11, 1], ['MYTHOS_FRAGMENT', 1, 2.1, 1], ['BRAIDED_GRIFFIN_FEATHER', 1, 0.007, 1], ['DAEDALUS_STICK', 1, mob(6.96, 0.3)], ['ENCHANTMENT_ULTIMATE_CHIMERA_1', 1, mob(1.3, 2)], ['BRAIN_FOOD', 1, mob(1.3, 0.5)], ['HILT_OF_REVELATIONS', 1, mob(17.39, 0.5)]]


def creatures():
    r = {}
    for f in (NEU / 'items').glob('*_SC.json'):
        d = json.load(open(f))
        r[re.sub('§.', '', d['displayname']).split(' (')[0]] = next((x['drops'] for x in d.get('recipes', []) if x['type'] == 'drops' and x['drops']), None)
    return r


def pool(parts, sc):
    # Butins d'une prise moyenne. Les butins certains sont réunis en une quantité moyenne ; les autres gardent leur chance.
    surs, rares, flous = {}, {}, []
    for part, poids in parts:
        for nom, p in poids.items():
            w = part * p / sum(poids.values())
            for d in sc[nom]:
                i, _, q = d['id'].partition(':')
                c = re.fullmatch(r'([\d.]+)%', str(d.get('chance', '')))
                if not c or (i in eclats):
                    flous.append(ident(i))
                elif float(c[1]) == 100:
                    surs[ident(i)] = surs.get(ident(i), 0) + w * float(q or 1)
                else:
                    cle = ident(i), float(q or 1)
                    rares[cle] = rares.get(cle, 0) + w * float(c[1])
    return [[[i, round(q, 5), 100] for i, q in surs.items()] + [[i, q, float(f'{c:.4g}')] for (i, q), c in rares.items()], sorted(set(flous))]


sortie = {}
for k in cles:
    if k in PECHE:
        sortie[k] = pool(PECHE[k], creatures())
        continue
    if k in KUUDRA:
        lignes = {}
        for slot in KUUDRA[k]:
            for i, p in slot.items():
                lignes[i] = lignes.get(i, 0) + 100 * p / sum(slot.values())
        sortie[k] = [GARANTI.get(k, []) + [[i.partition(':')[0], int(i.partition(':')[2] or 1), float(f'{c:.4g}'), 1] for i, c in lignes.items()], []]
        continue
    if k == 'DIANA':
        sortie[k] = [DIANA, []]
        continue
    r = next(r for r in json.load(open(NEU / 'items' / f'{k}.json'))['recipes'] if r['type'] == 'drops' and r['drops'])
    connus, inconnus = [], []
    for d in r['drops']:
        i, _, q = d['id'].partition(':')
        c = re.fullmatch(r'([\d.]+)%', str(d.get('chance', '')))
        if i.startswith('SKYBLOCK_'):
            continue
        # Un éclat certain vient d'un piège ou d'un lasso (chasse), pas du combat.
        if c and not (float(c[1]) == 100 and i in eclats):
            connus.append([ident(i), float(q or 1), float(c[1])])
        else:
            inconnus.append(ident(i))
    sortie[k] = [connus, inconnus]
source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h'], text=True).strip()
(ROOT / 'data' / 'butins.js').write_text('// Généré par scripts/butins.py, ne pas modifier à la main.\nwindow.BUTINS=' + json.dumps({'source': source, 'b': sortie}, separators=(',', ':')) + ';\n')
print(len(sortie), 'tables')
