"""Releve les prix de l'hotel des ventes et ecrit data/prix.json. Sans cle, sans dependance.

Prix d'une piece = mediane des 3 a 5 achats immediats les moins chers, piece nue seulement.
Une piece amelioree (etoiles, recombobulateur, potato books, gemme posee ou emplacement ouvert, enchantement ultime, skin, teinture)
est relevee a part : son prix n'est pas comparable. Aucune annonce = null, jamais 0.
Sort en erreur sans rien ecrire si le releve est incomplet."""
import base64,gzip,json,re,struct,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
from pathlib import Path
from statistics import median
ROOT=Path(__file__).resolve().parent.parent
API='https://api.hypixel.net/v2/'
METHODE='achat_immediat_mediane'

def pieces():
    """Identifiants des pieces de src/data.js."""
    t=(ROOT/'src'/'data.js').read_text(encoding='utf-8')
    return [x[0] for x in json.loads(re.search(r'const RAW=(\[.*?\n\]);',t,re.S)[1])]

def lire(chemin,essais=4):
    for n in range(essais):
        try:
            q=urllib.request.Request(API+chemin,headers={'Accept-Encoding':'gzip','User-Agent':'price-reader/1.0'})
            with urllib.request.urlopen(q,timeout=45) as r:
                b=r.read()
                if r.headers.get('Content-Encoding')=='gzip':b=gzip.decompress(b)
            d=json.loads(b)
            if not d.get('success'):raise ValueError('reponse sans success')
            return d
        except Exception as e:
            if n==essais-1:raise RuntimeError(f'{chemin} : {e}') from e
            time.sleep(2**n)

def nbt(b):
    """Lit un NBT Java (gros-boutiste) et rend le contenu de la racine."""
    p=0
    def n(f):
        nonlocal p
        v=struct.unpack_from('>'+f,b,p)[0];p+=struct.calcsize('>'+f);return v
    def s():
        nonlocal p
        l=n('H');v=b[p:p+l].decode('utf-8','replace');p+=l;return v
    def val(t):
        nonlocal p
        if t in(1,2,3,4,5,6):return n('bhiqfd'[t-1])
        if t==7:l=n('i');p+=l;return b[p-l:p]
        if t==8:return s()
        if t==9:t2=n('b');return [val(t2) for _ in range(n('i'))]
        if t==10:
            o={}
            while(t2:=n('b')):k=s();o[k]=val(t2)
            return o
        if t in(11,12):return [n('iq'[t-11]) for _ in range(n('i'))]
        raise ValueError(f'type NBT {t}')
    t=n('b');s();return val(t)

def attributs(annonce):
    b=annonce['item_bytes']
    if isinstance(b,dict):b=b['data']
    o=nbt(gzip.decompress(base64.b64decode(b)))['i'][0].get('tag',{}).get('ExtraAttributes',{})
    return o

def amelioree(a):
    """Reforge et enchantements ordinaires ne comptent pas : presque toutes les annonces en ont."""
    return any(a.get(k) for k in('upgrade_level','dungeon_item_level','rarity_upgrades','hot_potato_count','art_of_war_count','gems','skin','dye_item')) \
        or any(k.startswith('ultimate_') for k in a.get('enchantments') or {})

def resume(prix):
    """(prix, nombre d'annonces) : mediane des 5 moins cheres au plus."""
    return (int(median(sorted(prix)[:5])) if prix else None,len(prix))

def telecharger():
    """Toutes les annonces d'un meme releve. L'API se rafraichit chaque minute : on recommence si ca tombe au milieu."""
    for _ in range(4):
        a=lire('skyblock/auctions?page=0')
        try:
            with ThreadPoolExecutor(4) as x:ps=[a,*x.map(lambda n:lire(f'skyblock/auctions?page={n}'),range(1,a['totalPages']))]
        except RuntimeError as e:print('releve recommence :',e,file=sys.stderr);continue
        if len({p['lastUpdated'] for p in ps})==1:return a['lastUpdated'],[x for p in ps for x in p['auctions']]
        print('releve recommence : pages de deux moments differents',file=sys.stderr)
    raise RuntimeError('pas de releve complet')

def calculer(annonces,ids,maj,lies=()):
    """maj : heure du releve en millisecondes. lies : pieces non echangeables."""
    nues={i:[] for i in ids};plus={i:[] for i in ids};vus=set();ko=0
    for x in annonces:
        if not x.get('bin') or x.get('claimed') or x['end']<=maj or x['starting_bid']<=0 or x['uuid'] in vus:continue
        vus.add(x['uuid'])
        try:a=attributs(x)
        except Exception:ko+=1;continue
        if a.get('id') in nues:(plus if amelioree(a) else nues)[a['id']].append(x['starting_bid'])
    if ko>len(vus)*.02:raise RuntimeError(f'{ko} annonces illisibles sur {len(vus)} : le format a change ?')
    h=datetime.fromtimestamp(maj/1000,timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ');l=[]
    for i in ids:
        p,n=resume(nues[i]);q,m=resume(plus[i]);lie=i in lies
        if lie:p,n,q,m=None,0,None,0
        l.append({'id':i,'prix':p,'methode':METHODE,'nb_annonces':n,'prix_ameliore':q,'nb_ameliorees':m,'echangeable':not lie,'releve_le':h})
    return {'releve_le':h,'prix':l}

def main():
    ids=pieces();objets={x['id']:x for x in lire('resources/skyblock/items')['items']}
    if inconnus:=[i for i in ids if i not in objets]:print('absentes de l\'API :',', '.join(inconnus),file=sys.stderr)
    maj,an=telecharger();d=calculer(an,ids,maj,{i for i in ids if objets.get(i,{}).get('soulbound')})
    f=ROOT/'data'/'prix.json';f.parent.mkdir(exist_ok=True)
    f.write_text('{"releve_le":'+json.dumps(d['releve_le'])+',"prix":[\n'+',\n'.join(json.dumps(x) for x in d['prix'])+'\n]}\n',encoding='utf-8')
    print(f"{len(an)} annonces, {sum(x['prix'] is not None for x in d['prix'])} pieces sur {len(ids)} avec un prix, releve {d['releve_le']}")
if __name__=='__main__':
    try:main()
    except RuntimeError as e:sys.exit(f'echec : {e}')
