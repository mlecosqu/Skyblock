"""Lecture des annonces et regles de prix, sur de fausses annonces (sans reseau)."""
import base64,gzip,struct,sys
from datetime import datetime,timezone
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'scripts'))
import prices,validate
def s(x):b=x.encode();return struct.pack('>H',len(b))+b
def tag(k,v):
    if isinstance(v,dict):return b'\x0a'+s(k)+corps(v)
    if isinstance(v,list):return b'\x09'+s(k)+b'\x0a'+struct.pack('>i',len(v))+b''.join(map(corps,v))
    if isinstance(v,str):return b'\x08'+s(k)+s(v)
    return b'\x03'+s(k)+struct.pack('>i',v)
def corps(o):return b''.join(tag(k,v) for k,v in o.items())+b'\0'
N=0
def an(id,prix,bin=True,end=2000,**a):
    global N;N+=1
    return {'uuid':str(N),'bin':bin,'claimed':False,'end':end,'starting_bid':prix,'item_name':'Trompeur','item_bytes':base64.b64encode(gzip.compress(tag('',{'i':[{'Count':1,'tag':{'ExtraAttributes':{'id':id,**a}}}]}))).decode()}
l=[an('A',p) for p in(100,200,300,400,500,9000)]+[an('A',5,upgrade_level=5),an('A',7,enchantments={'ultimate_wisdom':5}),an('A',1,bin=False),an('A',1,end=900),
   an('B',50,modifier='wise',enchantments={'growth':5}),an('B',70),an('LIE',10),an('AUTRE',10)]
l.append(dict(l[0])) # la meme annonce sur deux pages
d={x['id']:x for x in prices.calculer(l,['A','B','C','LIE'],1000,{'LIE'})['prix']}
assert (d['A']['prix'],d['A']['nb_annonces'])==(300,6),d['A']            # mediane des 5 moins cheres
assert (d['A']['prix_ameliore'],d['A']['nb_ameliorees'])==(6,2),d['A']   # comptees a part
assert (d['B']['prix'],d['B']['nb_annonces'])==(60,2),d['B']             # reforge et enchantements ordinaires = piece nue
assert d['C']['prix'] is None and d['C']['nb_annonces']==0,d['C']        # null, jamais 0
assert d['LIE']['prix'] is None and d['LIE']['echangeable'] is False,d['LIE']
try:prices.calculer([dict(an('A',1),item_bytes='xx')],['A'],1000);raise SystemExit('format casse non detecte')
except RuntimeError:pass
ids=prices.pieces();assert len(ids)==len(set(ids))>300
bon=prices.calculer([an(i,10) for i in ids],ids,1000);T=datetime(1970,1,1,tzinfo=timezone.utc)
assert not validate.verifier(bon,ids,T)[0]
for casse in({'prix':0},{'prix':None},{'id':'INCONNU'},{'id':ids[1]},{'methode':'pif'},{'echangeable':False}):
    assert validate.verifier({**bon,'prix':[{**bon['prix'][0],**casse},*bon['prix'][1:]]},ids,T)[0],casse
assert validate.verifier({**bon,'prix':[{**x,'prix':None,'nb_annonces':0} for x in bon['prix']]},ids,T)[0]
print('ok')
