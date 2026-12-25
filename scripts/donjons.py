"""Régénère data/donjons.js : pièces utilisables en donjon (stats nues, conditions, étoiles), d'après l'API officielle.

    python3 scripts/donjons.py [items.json déjà téléchargé]
"""
import datetime, json, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if len(sys.argv) > 1:
    api = json.load(open(sys.argv[1]))
else:
    q = urllib.request.Request('https://api.hypixel.net/v2/resources/skyblock/items', headers={'User-Agent': 'carnet-skyblock'})
    api = json.load(urllib.request.urlopen(q, timeout=60))

PLACES = {'HELMET': 'casque', 'CHESTPLATE': 'plastron', 'LEGGINGS': 'jambieres', 'BOOTS': 'bottes', 'NECKLACE': 'collier', 'CLOAK': 'cape', 'BELT': 'ceinture', 'GLOVES': 'gants', 'BRACELET': 'gants',
          'SWORD': 'arme', 'LONGSWORD': 'arme', 'BOW': 'arme', 'WAND': 'arme', 'SHORTBOW': 'arme'}
EQUIPEMENT = {'NECKLACE', 'CLOAK', 'BELT', 'GLOVES', 'BRACELET'}
# Objets utiles en donjon sans être des pièces de donjon (soins, déplacement, aides).
UTILES = set('WAND_OF_HEALING WAND_OF_MENDING WAND_OF_RESTORATION WAND_OF_ATONEMENT ASPECT_OF_THE_END ASPECT_OF_THE_VOID GYROKINETIC_WAND GLOOMLOCK_GRIMOIRE DUNGEONBREAKER JERRY_STAFF TRIBAL_SPEAR REVIVE_STONE'.split())
pieces, inconnus = {}, set()


def condition(r):
    t = r['type']
    if t == 'SKILL': return ['skill', r['skill'], r['level']]
    if t == 'DUNGEON_SKILL': return ['cata', r['level']]
    if t == 'DUNGEON_TIER': return ['etage', ('M' if r['dungeon_type'].startswith('MASTER') else 'F') + str(r['tier'])]
    if t == 'SLAYER': return ['slayer', r['slayer_boss_type'], r['level']]
    if t == 'DUNGEON_BOSS_COLLECTION': return ['boss', r.get('boss') or r.get('boss_type'), r.get('amount')]
    if t == 'KUUDRA_COMPLETION': return ['kuudra', r['kuudra_tier']]
    inconnus.add(t)
    return ['autre', t]


for i in api['items']:
    place = 'utile' if i['id'] in UTILES else PLACES.get(i.get('category'))
    if not place or not (place == 'utile' or i['category'] in EQUIPEMENT or i.get('dungeon_item') or i.get('dungeon_item_conversion_cost')):
        continue
    p = {'n': i['name'], 'e': place, 'r': i.get('tier'), 's': i.get('stats') or {}}
    if place == 'arme': p['a'] = i['category']
    # Conditions pour porter l'objet, puis conditions propres au donjon.
    if c := [condition(r) for r in i.get('requirements', [])]: p['c'] = c
    if c := [condition(r) for r in i.get('catacombs_requirements', [])]: p['cd'] = c
    if d := i.get('dungeon_item_conversion_cost'): p['d'] = [d['essence_type'], d['amount']]
    # Une étoile = liste de [essence, quantité] ; le reste (objets, coins) est gardé tel quel.
    if u := i.get('upgrade_costs'):
        p['u'] = [[[f"ESSENCE_{x['essence_type']}", x['amount']] if x['type'] == 'ESSENCE' else [x.get('item_id') or 'SKYBLOCK_COIN', x.get('amount') or x.get('coins')] for x in e] for e in u]
    if i.get('soulbound'): p['l'] = 1
    # Profite du bonus des Catacombs (objet de donjon, d'origine ou transformé).
    if i.get('dungeon_item') or i.get('dungeon_item_conversion_cost'): p['g'] = 1
    pieces[i['id']] = p

sortie = {'date': datetime.datetime.fromtimestamp(api['lastUpdated'] / 1000, datetime.timezone.utc).strftime('%Y-%m-%d'), 'pieces': pieces}
f = ROOT / 'data' / 'donjons.js'
f.write_text("// Généré par scripts/donjons.py d'après l'API d'Hypixel, ne pas modifier à la main.\nwindow.DONJONS=" + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(pieces), 'pièces,', f.stat().st_size // 1000, 'ko ; conditions non reconnues :', inconnus or 'aucune')
