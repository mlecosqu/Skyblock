"""Écrit data/figures.js : le mob de Minecraft derrière chaque créature du jeu, sa tenue, son arme et sa monture, d'après NEU. À relancer après monstres.py et bestiaire.py :
python3 scripts/figures.py <neu>
NEU ne dit pas à quoi ressemblent les personnages à skin et les têtes posées sur un support : ils sont décrits dans MAIN, à la main, d'après leur nom. Aucun skin n'est lu."""
import glob, json, os, re, subprocess, sys
RACINE, NEU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'), sys.argv[1]
nu = lambda s: re.sub(r'\s+', ' ', re.sub('§.|[\ue000-\uf8ff]', '', s)).strip()
ENTITES = {'Player': 'joueur', 'Zombie': 'zombie', 'Drowned': 'noye', 'Pigman': 'piglin', 'Skeleton': 'squelette', 'Stray': 'glace', 'Bogged': 'marais', 'Parched': 'desseche', 'WitherSkeleton': 'squelnoir', 'Enderman': 'ender', 'Creeper': 'creeper', 'Spider': 'araignee', 'CaveSpider': 'araignee2', 'Blaze': 'blaze', 'Breeze': 'brise', 'Slime': 'gelee', 'MagmaCube': 'magma', 'Ghast': 'ghast', 'Eisengolem': 'golem', 'Snowman': 'neige', 'Villager': 'villageois', 'Witch': 'sorciere', 'Wolf': 'loup', 'Fox': 'renard', 'Ocelot': 'chat', 'Rabbit': 'lapin', 'Cow': 'vache', 'Mooshroom': 'champivache', 'Pig': 'cochon', 'Sheep': 'mouton', 'Chicken': 'poulet', 'Horse': 'cheval', 'Goat': 'chevre', 'Panda': 'panda', 'Armadillo': 'tatou', 'Sniffer': 'renifleur', 'Turtle': 'tortue', 'Frog': 'grenouille', 'Tadpole': 'tetard', 'Axolotl': 'axolotl', 'Squid': 'pieuvre', 'GlowSquid': 'pieuvre,1f7a78,6af0d8', 'Dolphin': 'dauphin', 'Cod': 'morue', 'Salmon': 'saumon', 'TropicalFish': 'tropical', 'Pufferfish': 'globe', 'Guardian': 'gardien', 'Nautilus': 'nautile', 'Bat': 'chauve', 'Parrot': 'perroquet', 'Phantom': 'phantom', 'Vex': 'vex', 'Allay': 'allay', 'Bee': 'abeille', 'Shulker': 'shulker', 'Silverfish': 'argent', 'SiNelverfish': 'argent', 'Endermite': 'mite', 'Dragon': 'dragon', 'Wither': 'wither', 'Strider': 'strider', 'Hoglin': 'hoglin', 'Creaking': 'grincheux'}
# Skins, têtes sur un support et familles que NEU ne relie à aucun mob : notre choix d'après le nom et la description du jeu.
MAIN = {k.strip(): v for k, v in (l.split('=', 1) for l in open(os.path.join(RACINE, 'scripts/figures-main.txt'), encoding='utf-8').read().splitlines() if '=' in l and not l.startswith('#'))}
MATIERES = [('leather', 'a06540'), ('chainmail', '8e9399'), ('iron', 'd8dce0'), ('gold', 'f5cf3a'), ('diamond', '4fd8d0'), ('packed_ice', 'a0c0ea'), ('obsidian', '2a1f42')]
OUTILS = [(r'BOW$', 'arc.8a5f34'), (r'PICKAXE', 'pioche'), (r'AXE', 'hache'), (r'HOE', 'faux'), (r'BONE$', 'os.e8e6d6'), (r'ROD$', 'canne'), (r'BOOK', 'livre.8a4a2c'), (r'STAFF', 'baton.d23b32'), (r'^STICK$|MATCH', 'baton.8a6234'), (r'NETHER_STAR', 'etoile.e6f0d8'), (r'SWORD|CUTLASS', 'epee')]
COUL = [('DIAMOND', '4fd8d0'), ('GOLD|PIGMAN', 'f5cf3a'), ('IRON|CUTLASS', 'd8dce0'), ('STONE', '8e9094'), ('WOOD', 'a5824e'), ('CONJURING', '5a4ad0'), ('RAGNAROCK', 'e0601a'), ('WITHER', '34363c')]

def couleur(i, morceau, repli):
    if '#' in i: h = i.split('#')[1]; return h.lower().rjust(6, '0') if len(h) <= 6 else ''
    f = f'{NEU}/items/{i}.json'
    if not os.path.exists(f): m = i.lower()
    else:
        d = json.load(open(f)); m = d['itemid'].split(':')[1]; c = re.search(r'color:(\d+)', d.get('nbttag', ''))
        if c and 'leather' in m: return '%06x' % int(c[1])
        if m == 'skull': return repli if morceau == 'helmet' and i.endswith('_HELMET') else ''
    return next((v for k, v in MATIERES if k in m), '')

def decrire(e, mods, dessus=False):
    n, sup = ENTITES.get(e), []
    if not n: return None
    for m in mods or []:
        t = m['type']
        if t == 'equipment':
            p = {k: couleur(m[k], k, '') if k in m else '' for k in ('chestplate', 'leggings', 'feet')}; p = [couleur(m['helmet'], 'helmet', p['chestplate']) if 'helmet' in m else '', *p.values()]
            if any(p): sup.append('t=' + '.'.join(p).rstrip('.'))
            o = next((v for k, v in OUTILS if re.search(k, m.get('hand', ''))), None)
            if o: sup.append('m=' + (o if '.' in o else o + '.' + next((v for k, v in COUL if re.search(k, m['hand'])), '8e9094')))
        elif t == 'age' and m.get('baby'): sup.append('b=1')
        elif t == 'horse': n = {'skeleton': 'chevalos', 'zombie': 'chevalzombie'}.get(m.get('kind'), n)
        elif t == 'riding' and not dessus:
            r = decrire(m['entity'], m.get('modifiers'), True)
            if r: sup.append('s=' + r.replace(';', '!').replace(',', '_').replace('=', ':'))
    return ';'.join([n, *sup])

vus, skins = {}, set()
for f in sorted(glob.glob(f'{NEU}/items/*.json')):
    d = json.load(open(f))
    for r in d.get('recipes', []):
        e, mods = r.get('render'), None
        if not e: continue
        n = re.sub(r' \((Master Mode|Sea Creature|early floors|later floors)\)', '', nu(r.get('name') or d['displayname'])); n = re.sub(r' \[?Lv.*', '', n)
        if e.startswith('@'):
            p = e.split(':')[1]; p = f'{NEU}/' + (p if p.endswith('.json') else p + '.json')
            if not os.path.exists(p): continue
            j = json.load(open(p)); e, mods = j['entity'], j.get('modifiers')
        v = decrire(e.strip(), mods)
        if v and e.strip() == 'Player': skins.add(n)
        if v: vus.setdefault(n, v)
noms = json.loads(subprocess.run(['node', '-e', "global.window=global;for(const f of ['bestiaire','monstres','etages','slayers'])require('./data/'+f+'.js');console.log(JSON.stringify([...new Set([...BESTIAIRE.f.map(x=>x[0]),...Object.values(ETAGES).map(e=>e.b),...SLAYERS.l.map(s=>s.nom),...Object.keys(MONSTRES.m).filter(n=>MONSTRES.m[n].g!=='maire')])]))"], cwd=RACINE, capture_output=True, text=True, check=True).stdout)
grade = r'^(Blessed|Stalwart|Venerable|Exalted|Empyrean|Baby|Medium|Large|Bloated) | (I|II|III|IV|V|VI)$'
sortie, reste, manque = {}, [], []
for n in noms:
    b = re.sub(grade, '', n); v = MAIN.get(n) or MAIN.get(b)
    if not v: v = vus.get(n) or next((vus[k] for k in vus if re.sub(grade, '', k) == b), None); (reste.append(n) if v and (n in skins or b in skins) else None)
    # « + » : garde la tenue trouvée dans NEU et ne change que les couleurs ou les ajouts.
    elif v.startswith('+'): w = vus.get(n) or next((vus[k] for k in vus if re.sub(grade, '', k) == b), 'joueur'); v = ';'.join([v[1:].split(';')[0], *w.split(';')[1:], *v.split(';')[1:]])
    if v: sortie[n] = v
    else: manque.append(n)
open(os.path.join(RACINE, 'data/figures.js'), 'w', encoding='utf-8').write('// Généré par scripts/figures.py, ne pas modifier à la main.\nwindow.FIGURES=' + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(sortie), 'créatures,', len(noms), 'noms')
if reste: print('Skins sans couleurs choisies :', ', '.join(reste))
if manque: print('Aucun mob connu :', ', '.join(manque))
for k in MAIN:
    if k not in noms and not any(re.sub(grade, '', n) == k for n in noms): print('Nom inutile dans figures-main.txt :', k)
