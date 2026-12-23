"""Assemble src/ en un seul index.html et precalcule les stuffs de l'arbre (sinon ~10 s de chargement sur telephone)."""
import re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
rd=lambda n:(ROOT/'src'/n).read_text(encoding='utf-8')
h,data,eng,u,tj=map(rd,('head.html','data.js','engine.js','ui.js','tree.js'))
ty=re.search(r'const TY=\{.*?\};',tj)[0]
tp=re.search(r'const bigs=.*?;\n',tj)[0]+re.search(r'const topt=.*?;\n',tj)[0]
js='let rich=false,kuu=false;'+data+eng+ty+tp+'''const R={};for(rich of[false,true])for(kuu of[false,true])for(let n=0;n<8;n++)R[[n,rich,kuu]]=three(topt(n)).map(r=>[r.map(v=>[v.p.id,v.rf,v.gm]),r.pw.n,r.pw.t]);console.log(JSON.stringify(R))'''
pre=subprocess.run(['node','-'],input=js,capture_output=True,text=True,encoding='utf-8',check=True).stdout.strip()
i=u.rindex('}</script>')
(ROOT/'index.html').write_text(h+data+eng+'const PRE='+pre+';\n'+u[:i]+tj+u[i:],encoding='utf-8')
print('index.html ecrit')
