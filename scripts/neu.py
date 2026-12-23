# Lecture des armures de NotEnoughUpdates-REPO
import json,glob,re,os,sys
def load(p):
    o={}
    for f in glob.glob(p+'/items/*.json'):
        try:d=json.load(open(f))
        except Exception: continue
        l=[re.sub('§.','',x) for x in d.get('lore',[])]
        t=next((x for x in reversed(l) if re.search(r'\b(HELMET|CHESTPLATE|LEGGINGS|BOOTS)\b',x) and x==x.upper()),None)
        if not t: continue
        s={}
        for x in l:
            m=re.match(r'^(Health|Defense|Intelligence|Strength|Crit Damage|Crit Chance|Speed|Ability Damage|Ferocity|Bonus Attack Speed|Mining Fortune|Mining Speed|Farming Fortune|Sea Creature Chance|Magic Find|True Defense): \+?([\d.,]+)',x)
            if m:s[m[1]]=float(m[2].replace(',',''))
        i=[k for k,x in enumerate(l) if re.search('Bonus:',x)]
        txt=' '.join(l[i[0]:]).split('This item can')[0].strip() if i else ''
        o[d['internalname']]=dict(name=re.sub('§.','',d['displayname']),stats=s,bonus=txt,lore=l)
    return o
