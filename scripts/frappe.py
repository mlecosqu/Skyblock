"""Écrit data/frappe.js : bonus de dégâts des enchantements d'arme, lus dans les livres de NotEnoughUpdates.
Usage : python3 scripts/frappe.py <notenoughupdates-repo>. Sert au calcul des dégâts contre les créatures de slayer (assets/spots-calc.js)."""
import json, re, sys
from pathlib import Path

# Type de créature visé par chaque slayer, d'après le wiki (page Slayer). '' : melee, 'arc' : arc.
TYPES = {'Undead': 'zombie', 'Arthropod': 'spider', 'Animal': 'wolf', 'Ender': 'enderman', 'Infernal': 'blaze'}
res = {}
for f in Path(sys.argv[1], 'items').glob('*;*.json'):
    nom, niv = f.stem.rsplit(';', 1)
    try: d = json.loads(f.read_text(encoding='utf-8'))
    except ValueError: continue
    if d.get('itemid') != 'minecraft:enchanted_book': continue
    # Bane of Arthropods IV : NEU écrit « §20% », la couleur mange le 2.
    t = re.sub(r'\s+', ' ', re.sub('§.', '', re.sub('by §20%', 'by 20%', ' '.join(d['lore']))))
    t = re.sub(r'[^\x20-\x7e]', '', t); t = re.sub(' +', ' ', t)
    m = re.search(r'Increases damage dealt to ([A-Za-z, ]+?) mobs by ([\d.]+)%', t)
    if m: vise = [TYPES[x] for x in re.findall('[A-Z][a-z]+', m[1]) if x in TYPES]
    elif m := re.search(r'Increases (melee damage dealt|bow damage) by ()([\d.]+)%?(?! for)', t): vise = ['arc' if 'bow' in m[1] else 'melee']
    else: continue
    if vise and ' for the first' not in t: res.setdefault(nom.lower(), {'t': vise, 'v': {}})['v'][int(niv)] = float(m[m.lastindex])
for x in res.values(): x['v'] = [x['v'].get(i, 0) for i in range(max(x['v']) + 1)]
corps = json.dumps(dict(sorted(res.items())), separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')
Path('data/frappe.js').write_text('// Généré par scripts/frappe.py, ne pas modifier à la main. Bonus de dégâts (%) par niveau d\'enchantement, source : NotEnoughUpdates. t : slayers visés, melee ou arc.\nwindow.FRAPPE = ' + corps + ';\n', encoding='utf-8')
print(len(res), 'enchantements')
