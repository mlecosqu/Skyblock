"""Charge la page a la taille d'un telephone : erreurs JS, largeur, stuffs par etage. pip install playwright && playwright install chromium"""
from pathlib import Path
from playwright.sync_api import sync_playwright
U=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_timeout(500)
    for n in range(8):
        g.click(f'[data-n="{n}"][data-l="0"]');g.wait_for_timeout(60);print(g.inner_text('#ptit'),'|',g.evaluate("[...document.querySelectorAll('.cp[open] .pc b')].map(x=>x.textContent).join(' + ')"))
    g.click('#tocalc');g.wait_for_timeout(300);assert g.is_visible('#pieces');assert g.evaluate('document.documentElement.scrollWidth')<=390;assert not er,er
    print('ok');b.close()
