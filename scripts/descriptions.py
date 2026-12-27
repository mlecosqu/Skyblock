"""Régénère data/descriptions.js : effet, stats et conditions de chaque objet, d'après le texte affiché en jeu.

    python3 -I scripts/descriptions.py <neu>

Source : NotEnoughUpdates-REPO. À lancer après scripts/accessoires.py (les noms connus du site viennent des autres fichiers).
d : identifiant -> [stats et effets, conditions]. Familiers : valeurs au niveau maximum.
e : enchantement -> [nom, plus haut niveau, effet à ce niveau, conditions, origines, objets concernés].
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
nu = lambda s: re.sub(r'\s+', ' ', re.sub(r'§.|[\ue000-\uf8ff]|[☯❣☠]', '', re.sub('⸎ ?(§.)*(Soulflow)?', ' Soulflow ', s))).replace('Soulflow .', 'Soulflow.').strip()
def lu(f):
    # Par node : certains fichiers se déplient au chargement (scripts/compacter.js).
    return json.loads(subprocess.check_output(['node', '-e', 'global.window={};global.L=(f,e)=>f;require(process.argv[1]);console.log(JSON.stringify(Object.values(window)[0]))', str(ROOT / 'data' / f)], text=True))

connus = set(lu('jeu.js')['noms']) | set(lu('flips.js')['noms']) | set(lu('accessoires.js')['noms'])
INCONNU = '\0'  # valeur absente des sources : la ligne est retirée
RARETE = r'(VERY )?(COMMON|UNCOMMON|RARE|EPIC|LEGENDARY|MYTHIC|DIVINE|SPECIAL|SUPREME|ULTIMATE)( |$)'
VIDE = r'(This item can be reforged|Right-click to (add this pet|toggle|view recipes)|Click to |Gemstones:|Enabled:|Internalized:|Combinable in Anvil|You can only have 1 Ultimate|Use this on an item|Collection Item|\W*Co-op Soulbound|\W*Soulbound|Cosmetic|Minion Fuel$|Brewing Ingredient$|Gear Score:|\[?Lvl )'
nums = json.load(open(NEU / 'constants' / 'petnums.json'))
out, sans, enchants = {}, 0, {}
for f in sorted((NEU / 'items').glob('*;*.json')):
    j = json.load(open(f))
    lore = [nu(l) for l in j.get('lore', [])]
    if not lore or lore[0] != 'Combinable in Anvil': continue
    base, n = f.stem.split(';')
    if base in enchants and enchants[base][1] >= int(n): continue
    blocs = [[]]
    for l in lore[1:]: blocs.append([]) if not l else blocs[-1].append(l)
    blocs = [b for b in blocs if b]
    liste = lambda t: next(([x.lstrip('- ') for x in b[1:]] for b in blocs if b[0] == t), [])
    texte = [' '.join(b[1:] if k == 0 else b) for k, b in enumerate(b for b in blocs if not re.match(r'(Sources|Applied To|Requirements):|You can only have 1|(VERY )?(COMMON|UNCOMMON|RARE|EPIC|LEGENDARY|MYTHIC|SPECIAL)', b[0]))]
    enchants[base] = [re.sub(r' (?:[IVX]+|\d+)$', '', blocs[0][0]), int(n), [t for t in texte if t and not re.search(r'^Sources?:|^Conflicts:|cannot be combined|for Tier ', t)], liste('Requirements:'), liste('Sources:'), liste('Applied To:')]
for f in sorted((NEU / 'items').glob('*.json')):
    i = re.sub(r'-(\d+)$', r':\1', f.stem)
    if i not in connus or '_GENERATOR_' in i or i.startswith(('PET_SKIN_', 'DYE_')):
        continue
    j = json.load(open(f))
    lore, pet = [nu(l) for l in j.get('lore', [])], ';' in i and 'PET' in ' '.join(j.get('lore', [])[-1:]).upper()
    if lore and i.split(';')[0] in nums and re.search(r';\d$', i):
        lore, pet = lore[1:], True
        n = nums.get(i.split(';')[0], {}).get(next((r for k, r in enumerate(['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC']) if str(k) == i.split(';')[-1]), ''), {}).get('100')
        val = lambda m: INCONNU if not n else f"{n['otherNums'][int(m[1])]:g}" if m[1].isdigit() and int(m[1]) < len(n['otherNums']) else f"{n['statNums'][m[1]]:g}" if m[1] in n.get('statNums', {}) else INCONNU
        lore = [re.sub(r'\{(\w+)\}', val, l) for l in lore]
    lore = [l for l in lore if not re.match(RARETE, l.replace('a ', '', 1) if l.startswith('a ') else l)]
    effets, demande = [], []
    blocs = [[]]
    for l in lore:
        blocs.append([]) if not l else blocs[-1].append(l)
    for b in blocs:
        if not b: continue
        if re.match('(Sources|Applied To):', b[0]): continue
        if b[0] == 'Requirements:': demande += [x.lstrip('- ') for x in b[1:]]; continue
        b = [x for x in b if not re.match(VIDE, x)]
        for x in [x for x in b if re.match(r'Requires ', x)]: demande.append(x[9:].rstrip('.'))
        b = [x for x in b if not re.match(r'Requires ', x)]
        if not b: continue
        titre = pet and len(b) > 1 and not re.match(r'[^:]+: [+-]?[\d\0]', b[0])
        lignes = [b[0] + ':'] if titre else []
        for x in b[1:] if titre else b:
            seule = re.match(r"[A-Z][\w' ]{2,28}: [+-]?[\d\0]", x) or x.startswith(('Ability:', 'Full Set Bonus', 'Tiered Bonus'))
            if lignes and not seule and not re.match(r"[A-Z][\w' ]{2,28}: [+-]?[\d\0]", lignes[-1]): lignes[-1] += ' ' + x
            else: lignes.append(x)
        effets += lignes
    effets = [x for x in effets if INCONNU not in x]
    if effets or demande: out[i] = [effets, demande]
    else: sans += 1
source = subprocess.check_output(['git', '-C', str(NEU), 'log', '-1', '--format=%h'], text=True).strip()
(ROOT / 'data' / 'descriptions.js').write_text('// Généré par scripts/descriptions.py, ne pas modifier à la main.\nwindow.DESCRIPTIONS=' + json.dumps({'source': source, 'd': out, 'e': enchants}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(enchants), 'enchantements,', len(out), 'objets décrits,', sans, 'sans effet ni condition')
