"""Verifie data/prix.json contre src/data.js. Echoue sur une erreur, avertit sur un doute."""
import json,sys
from datetime import datetime,timezone
from pathlib import Path
from prices import METHODE,ROOT,pieces
METHODES={METHODE,'achat_immediat_min','bazaar','artisanat','manuel'}
MINIMUM=100 # un releve normal donne un prix a plus de 200 pieces : en dessous, il est casse

def verifier(d,ids,maintenant=None):
    er=[];av=[];vus=set();ids=set(ids);maintenant=maintenant or datetime.now(timezone.utc)
    def date(s,ou):
        try:return datetime.strptime(s,'%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc)
        except (TypeError,ValueError):er.append(f'{ou} : date illisible {s!r}')
    t=date(d.get('releve_le'),'releve')
    if t:
        h=(maintenant-t).total_seconds()/3600
        if h>3:av.append(f'releve vieux de {h:.0f} h')
        if h<-1:er.append('releve date dans le futur')
    for x in d['prix']:
        i=x.get('id')
        if i not in ids:er.append(f'{i} : piece inconnue')
        if i in vus:er.append(f'{i} : en double')
        vus.add(i);date(x.get('releve_le'),i)
        if x.get('methode') not in METHODES:er.append(f"{i} : methode {x.get('methode')!r} hors liste")
        for p,n in(('prix','nb_annonces'),('prix_ameliore','nb_ameliorees')):
            v,k=x.get(p),x.get(n)
            if type(k) is not int or k<0:er.append(f'{i} : {n} invalide')
            elif v is None:
                if k:er.append(f'{i} : {k} annonces mais {p} absent')
            elif type(v) is not int or v<=0:er.append(f'{i} : {p} invalide {v!r}')
            elif not k:er.append(f'{i} : {p} sans annonce')
        if x.get('echangeable') is False and x.get('prix') is not None:er.append(f'{i} : non echangeable mais avec un prix')
    if ids-vus:er.append('pieces absentes : '+', '.join(sorted(ids-vus)))
    ok=sum(x.get('prix') is not None for x in d['prix'])
    if ok<MINIMUM:er.append(f'seulement {ok} pieces avec un prix')
    av.append(f"{len(d['prix'])-ok} pieces sans prix, {sum(0<(x.get('nb_annonces') or 0)<3 for x in d['prix'])} avec moins de 3 annonces")
    return er,av
if __name__=='__main__':
    er,av=verifier(json.loads((ROOT/'data'/'prix.json').read_text(encoding='utf-8')),pieces())
    for x in av:print('attention :',x)
    for x in er:print('ERREUR :',x)
    sys.exit(1 if er else print('data/prix.json valide'))
