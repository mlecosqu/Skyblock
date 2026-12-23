'''Regenere src/data.js depuis la base communautaire (vendor/neu, voir README).'''
import json,re,sys
from pathlib import Path
from neu import load
ROOT=Path(__file__).resolve().parent.parent
R=str(ROOT/'vendor'/'neu')+'/'
if not Path(R+'items').is_dir():sys.exit('Base absente : git clone --depth 1 https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git vendor/neu')
n=load(R[:-1]);gc=json.load(open(R+'constants/gemstonecosts.json'));ess=json.load(open(R+'constants/essencecosts.json'))
rom={'I':1,'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7};ku={'Basic':1,'Hot':2,'Burning':3,'Fiery':4,'Infernal':5}
out=[]
for k,v in n.items():
    last=v['lore'][-1];txt=' '.join(v['lore']);s=v['stats'];name=v['name'].replace('⚚','').strip()
    dung='DUNGEON' in txt
    if not(dung or k in ess) or 'SPECIAL' in last or 'Master Mode' in txt or name.endswith(' Head') or k.startswith('STARRED'):continue
    slot=re.search('(HELMET|CHESTPLATE|LEGGINGS|BOOTS)',next(x for x in reversed(v['lore']) if re.search('HELMET|CHESTPLATE|LEGGINGS|BOOTS',x)))[1]
    req=[re.sub(r'^\W+','',x) for x in v['lore'] if 'Requires' in x]
    f=c=q=sl=ct=0
    for x in req:
        m=re.search(r'Catacombs Floor (\w+)',x);f=rom.get(m[1],9) if m else f
        m=re.search(r'Combat Skill (\d+)',x);c=int(m[1]) if m else c
        m=re.search(r'Kuudra (\w+) Tier',x);q=ku[m[1]] if m else q
        m=re.search(r'Slayer (\d+)',x);sl=int(m[1]) if m else sl
        m=re.search(r'Catacombs Skill (\d+)',x);ct=int(m[1]) if m else ct
    d=json.load(open(R+'items/'+k+'.json'));m=re.search(r'color:(\d+)',d['nbttag']);mat=next((c for w,c in [('diamond','#4fe0d8'),('gold','#f2c83a'),('iron','#d5dadd'),('chainmail','#8f999e'),('leather','#a06540')] if w in d['itemid']),None);col='#%06x'%int(m[1]) if m else mat
    b=v['bonus'];
    b=re.sub(r'\s*(❣|☠).*','',b);b=re.split(r' (?:COMMON|RARE|EPIC|LEGENDARY|MYTHIC) ',b)[0][:220]
    out.append([k,name,'HCLB'['HELMET CHESTPLATE LEGGINGS BOOTS'.split().index(slot)],int(s.get('Intelligence',0)),int(s.get('Ability Damage',0)),int(s.get('Health',0)),int(s.get('Defense',0)),f,c,q,sl,ct,col,b,next((u.split('/w/')[1] for u in d.get('info',[]) if u.startswith('https://hypixelskyblock.minecraft.wiki/w/')),''),next((c for w,c in [('MYTHIC','m'),('LEGENDARY','l'),('EPIC','e'),('UNCOMMON','u'),('RARE','r')] if w in last),'c'),''.join({'SAPPHIRE':'S','RUBY':'R','AMETHYST':'A','COMBAT':'C','DEFENSIVE':'D','UNIVERSAL':'U'}.get(re.sub(r'_\d','',g),'') for g in gc.get(k,{}))])
print(len(out),file=sys.stderr);
for x in out:
    if not x[8] and not x[7] and not x[9] and not x[10]:print('noreq',x[1],x[3:7],file=sys.stderr)
open(ROOT/'src'/'data.js','w',encoding='utf-8').write('const RAW=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in out)+'\n];\n')

C=R+'constants/';rf=json.load(open(C+'reforges.json'));rs=json.load(open(C+'reforgestones.json'));gm=json.load(open(C+'gemstones.json'))['gemstoneTypes']
O=['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHIC','DIVINE'];T=[]
def add(n,st,stone,slot='',ad=0):T.append([n,stone,slot,ad,[[int(st.get(o,{}).get(q,0)) for q in('intelligence','health','defense')] for o in O]])
for n in ['Wise','Smart','Titanic','Heavy']:add(n,rf[n]['reforgeStats'],0)
for k,sl,ad in [('NECROMANCER_BROOCH','',0),('RED_SCARF','C',5),('GIANT_TOOTH','',0),('SADAN_BROOCH','',0),('RARE_DIAMOND','',0),('RED_NOSE','H',0)]:add(rs[k]['reforgeName'],rs[k]['reforgeStats'],1,sl,ad)
G={a:{q:[gm[b]['stats'][q.upper()].get(o,gm[b]['stats'][q.upper()]['MYTHIC']) for o in O] for q in('Fine','Flawless','Perfect')} for a,b in(('S','SAPPHIRE'),('R','RUBY'),('A','AMETHYST'))}
open(ROOT/'src'/'data.js','a',encoding='utf-8').write('const RF='+json.dumps(T)+';\nconst GM='+json.dumps(G)+';\n')
