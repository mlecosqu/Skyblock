"""Complète les conditions des recettes (data/flips.js, data/jeu.js) et écrit data/usages.js.

    python3 -I scripts/conditions.py <neu>

À lancer après flips.py et descriptions.py. NotEnoughUpdates écrit une condition à trois endroits (crafttext, slayer_req, reputation_req) et en oublie quelques-unes
que l'API d'Hypixel donne dans ses collections : sans ce passage, le site disait « aucune condition » à tort.
usages.js : ce qu'il faut pour porter ou utiliser un objet, d'après le texte du jeu.
Affiche ce qui se contredit et ce qui n'est pas reconnu : à lire à chaque passage.
"""
import collections, json, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT, NEU = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
SLAYERS = {'EMAN': 'Enderman', 'SPIDER': 'Spider', 'ZOMBIE': 'Zombie', 'WOLF': 'Wolf', 'BLAZE': 'Blaze', 'VAMPIRE': 'Vampire'}
ROMAINS = ['', *'I II III IV V VI VII VIII IX X XI XII XIII XIV XV'.split()]
nu = lambda s: re.sub('§.', '', s or '').strip()
ident = lambda x: re.sub(r'-(\d+)$', r':\1', x)
def lu(f):
    return json.loads(subprocess.check_output(['node', '-e', 'global.window={};global.L=(f,e)=>f;require(process.argv[1]);console.log(JSON.stringify(Object.values(window)[0]))', str(ROOT / 'data' / f)], text=True))

fiches = {ident(j['internalname']): j for j in (json.load(open(p)) for p in (NEU / 'items').glob('*.json'))}
par_nom = collections.defaultdict(set)
for i, j in fiches.items(): par_nom[nu(j['displayname']).lower()].add(i)
with urllib.request.urlopen('https://api.hypixel.net/v2/resources/skyblock/collections', timeout=60) as r: api = json.load(r)['collections']
collec = {}
for g in api.values():
    for c in g['items'].values():
        for t in c['tiers']:
            for u in t['unlocks']:
                m = re.match(r'(.+?)(?: Dwarven Forge)? Recipes?$', u); ids = par_nom.get(m[1].lower(), set()) if m else set()
                if len(ids) == 1: collec[next(iter(ids))] = f"{c['name']} {ROMAINS[t['tier']]}"

# slayer_req est souvent périmé (22 niveaux sur 46 contredisaient crafttext le 27 décembre 2026 ; les tableaux du wiki ont donné raison à crafttext) :
# il ne sert qu'à combler un vide, et chaque ajout se vérifie sur les pages « <Type> Slayer » du wiki. TRANCHES : niveaux corrigés d'après ces tableaux.
TRANCHES = {'TARANTULA_FANG': 'Spider Slayer 4', 'AATROX_BATPHONE': 'Zombie Slayer 3', 'MOLTEN_POWDER': 'Blaze Slayer 2', 'DROPLET_WISP;1': 'Blaze Slayer 1'}

def condition(i):
    j, l = fiches.get(i, {}), []
    if j.get('slayer_req'):
        n, v = j['slayer_req'].rsplit('_', 1); l.append(f'{SLAYERS[n]} Slayer {v}')
    if j.get('reputation_req'):
        n, v = j['reputation_req'].split(':'); l.append(f'{n.title()} Reputation {int(v)}')
    return l or ([collec[i]] if i in collec else [])

for f, cle in (('flips.js', 'recettes'), ('jeu.js', 'recettes')):
    d = lu(f); req, plus, ecarts = d['req'], {}, []
    for i in d[cle]:
        l = condition(i); vieux = req.get(i)
        if not l or i in TRANCHES: continue
        autres = [x for x in l if not vieux or 'Reputation' in x and x not in vieux]
        if autres: plus[i] = ' & '.join([vieux] * bool(vieux) + autres)
        elif not any(x in vieux.split(' & ') or x.split()[-1].isdigit() and int(x.split()[-1]) < len(ROMAINS) and re.sub(r'\d+$', lambda y: ROMAINS[int(y[0])], x) in vieux.split(' & ') for x in l): ecarts.append((i, vieux, l))
    plus |= {i: c for i, c in TRANCHES.items() if i in d[cle] and req.get(i) != c}
    if plus:
        code = '''const fs=require('fs'),f=process.argv[1],w=global.window={};require(f);const [k]=Object.keys(w),d=w[k];Object.assign(d.req,JSON.parse(process.argv[2]));d.req=Object.fromEntries(Object.entries(d.req).sort((a,b)=>a[0]<b[0]?-1:1));
        fs.writeFileSync(f,fs.readFileSync(f,'utf8').split('\\n')[0]+'\\nwindow.'+k+'='+JSON.stringify(d)+';\\n');'''
        subprocess.run(['node', '-e', code, str(ROOT / 'data' / f), json.dumps(plus)], check=True)
        subprocess.run(['node', str(ROOT / 'scripts' / 'compacter.js'), f[:-3]], check=True)
    print(f, len(plus), 'conditions ajoutées :', plus, '\n  à vérifier :', ecarts)

usages = {i: ', '.join(x[1]) for i, x in sorted(lu('descriptions.js')['d'].items()) if x[1]}
(ROOT / 'data' / 'usages.js').write_text('// Généré par scripts/conditions.py, ne pas modifier à la main. Ce qu\'il faut pour porter ou utiliser un objet, texte du jeu.\nwindow.USAGES=' + json.dumps(usages, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(usages), 'conditions d\'usage', (ROOT / 'data' / 'usages.js').stat().st_size // 1000, 'ko')
