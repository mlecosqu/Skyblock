"""Charge la page a la taille d'un telephone, sans puis avec prix : erreurs JS, largeur, stuffs, budget.
pip install playwright && playwright install chromium. CHROMIUM=chemin pour un navigateur deja installe, PHOTOS=dossier pour des captures."""
import json,os,sys,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(ROOT/'scripts'))
from prices import METHODE,pieces
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
sv=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=sv.serve_forever,daemon=True).start()
# faux prix : Storm inconnu, casque Wise Dragon peu fiable
def faux(i):
    p,n=(1+sum(map(ord,i))%40)*1000000,9
    if i.startswith('WISE_WITHER'):p,n=None,0
    if i.startswith('WISE_DRAGON'):p=1000000
    if i=='WISE_DRAGON_HELMET':n=2
    return {'id':i,'prix':p,'methode':METHODE,'nb_annonces':n,'prix_ameliore':320000 if p is None else None,'nb_ameliorees':3 if p is None else 0,'echangeable':True,'releve_le':'2026-12-23T10:00:00Z'}
PRIX=json.dumps({'releve_le':'2026-12-23T10:00:00Z','prix':[faux(i) for i in pieces()]})
PH=os.environ.get('PHOTOS')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    def page(url,**k):
        g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,**k);er=[];g.on('pageerror',lambda e:er.append(str(e)))
        g.route('**/fonts.googleapis.com/**',lambda r:r.abort());g.goto(url);g.wait_for_timeout(500);return g,er
    large=lambda g:g.evaluate('document.documentElement.scrollWidth')
    # sans prix
    g,er=page((ROOT/'index.html').as_uri())
    for n in range(8):
        g.click(f'[data-n="{n}"][data-l="0"]');g.wait_for_timeout(60);print(g.inner_text('#ptit'),'|',g.evaluate("[...document.querySelectorAll('.cp[open] .pc b')].map(x=>x.textContent).join(' + ')"))
    assert not g.is_visible('#tbud') and 'Prix' not in g.inner_text('#pan')
    g.click('#tocalc');g.wait_for_timeout(300);assert g.is_visible('#pieces') and not g.is_visible('#bud');assert large(g)<=390;assert not er,er
    # avec prix
    for theme in('light','dark'):
        g,er=page(f'http://127.0.0.1:{sv.server_port}/index.html',color_scheme=theme)
        g.route('**/data/prix.json',lambda r:r.fulfill(body=PRIX,content_type='application/json'));g.reload();g.wait_for_timeout(500)
        photo=lambda n:PH and g.screenshot(path=f'{PH}/{theme}-{n}.png',full_page=True)
        pret=lambda:g.wait_for_function("!document.querySelector('#cmp3').textContent.includes('Calcul')&&document.querySelectorAll('#tree image').length===24")
        assert 'Total' in g.inner_text('#plist') and 'Prix des pièces' in g.inner_text('#cmp3') and 'relevés le' in g.inner_text('#pan')
        assert large(g)<=390;photo('arbre-sans-budget')
        g.fill('#tbud','20');g.wait_for_timeout(500);pret()
        t=g.evaluate("[...document.querySelectorAll('#cmp3 tbody tr')].find(r=>r.cells[0].textContent.startsWith('Prix')).innerText");print('budget 20 M :',t.replace('\n',' '))
        assert all(float(x.split()[0].replace(',','.'))<=20 for x in t.split('\t')[1:]),t
        photo('arbre-budget')
        c=g.locator('.cp[open] input[data-h]').first;h=c.get_attribute('data-h');c.check();g.wait_for_timeout(100);pret()
        assert "Tu l'as" in g.inner_text('#plist') and g.evaluate("document.activeElement.dataset.h!==undefined||document.activeElement===document.body")
        g.reload();g.wait_for_timeout(700);pret();assert g.input_value('#tbud')=='20' and h in g.evaluate('localStorage.stuffarbre')
        g.goto(g.url.split('#')[0]+'#calculateur');g.wait_for_timeout(500);assert g.input_value('#bud')=='20' and 'Total' in g.inner_text('#total');assert large(g)<=390;photo('calculateur')
        g.fill('#bud','0');g.wait_for_timeout(700);assert 'ne tient dans ce budget' in g.inner_text('#pieces');assert large(g)<=390
        g.check('#om');g.wait_for_timeout(400);assert g.locator('#pieces .piece').count()==4 and '0' in g.inner_text('#total')
        g.goto(g.url.split('#')[0]+'#arbre');g.wait_for_timeout(900);photo('arbre-budget-0')
        assert not er,er
    print('ok');b.close()
