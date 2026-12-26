#!/usr/bin/env python3
"""Montage d'un tutoriel muet : coupe les passages ratés, ajoute les textes à l'écran, retire le son, écrit la description.

python3 scripts/montage.py videos/golemforge.json film.mp4 minutes.txt dossier-de-sortie

minutes.txt, une ligne par repère, dans le temps du film d'origine :
  1 0:05            le trajet vers la fairy soul n° 1 commence à 0:05
  coupe 1:20 1:35   passage à retirer
  fin 9:40          facultatif, arrêt du film
  flou 0:03 0:14 0 825 670 190   floute un rectangle (x y largeur hauteur, en 1920 x 1080) : chat, pseudo
Le film commence au premier repère. Les chapitres de la description suivent le film monté.
"""
import json, pathlib, re, subprocess, sys, tempfile

def secondes(t):
    if not re.fullmatch(r'\d+(:\d{1,2}){0,2}(\.\d+)?', t): raise SystemExit(f'Temps illisible : {t}')
    s = 0.0
    for x in t.split(':'): s = s * 60 + float(x)
    return s

def lire(texte, n):
    """Repères du film d'origine -> (débuts, coupes, fin, flous). Refuse un oubli ou un désordre plutôt que de deviner."""
    debuts, coupes, fin, flous = {}, [], None, []
    for ligne in texte.splitlines():
        m = ligne.split('#')[0].split()
        if not m: continue
        if m[0] == 'coupe' and len(m) == 3: coupes.append((secondes(m[1]), secondes(m[2])))
        elif m[0] == 'flou' and len(m) == 7 and all(x.isdigit() for x in m[3:]): flous.append((secondes(m[1]), secondes(m[2]), *map(int, m[3:])))
        elif m[0] == 'fin' and len(m) == 2: fin = secondes(m[1])
        elif m[0].isdigit() and len(m) == 2: debuts[int(m[0])] = secondes(m[1])
        else: raise SystemExit(f'Ligne illisible : {ligne}')
    if sorted(debuts) != list(range(1, n + 1)): raise SystemExit(f'Il faut un repère pour chaque numéro de 1 à {n}.')
    l = [debuts[k] for k in range(1, n + 1)]
    if any(b <= a for a, b in zip(l, l[1:])): raise SystemExit('Les repères ne sont pas dans l\'ordre du film.')
    coupes.sort()
    if any(b <= a for a, b in coupes) or any(c[0] < p[1] for p, c in zip(coupes, coupes[1:])): raise SystemExit('Une coupe est vide ou en chevauche une autre.')
    return l, coupes, fin, flous

def garder(debut, fin, coupes):
    morceaux, a = [], debut
    for x, y in coupes:
        if y <= a or x >= fin: continue
        if x > a: morceaux.append((a, x))
        a = y
    if a < fin: morceaux.append((a, fin))
    return morceaux

def place(t, morceaux):
    """Temps d'origine -> temps du film monté."""
    s = 0.0
    for a, b in morceaux:
        if t < a: return s
        if t <= b: return s + t - a
        s += b - a
    return s

def minute(s): s = int(s); return f'{s // 3600}:{s // 60 % 60:02}:{s % 60:02}' if s >= 3600 else f'{s // 60}:{s % 60:02}'
def temps_ass(s): c = round(s * 100); return f'{c // 360000}:{c // 6000 % 60:02}:{c // 100 % 60:02}.{c % 100:02}'

def textes(fiche, debuts, total):
    n = len(debuts); l = []; tout = fiche.get('total', n)
    for k, a in enumerate(debuts):
        b = debuts[k + 1] if k + 1 < n else total; ou, dit = fiche['points'][k]
        l.append(f'Dialogue: 0,{temps_ass(a)},{temps_ass(b)},Num,,0,0,0,,{k + 1}/{tout}')
        l.append(f'Dialogue: 0,{temps_ass(a)},{temps_ass(b)},Texte,,0,0,0,,{dit}\\N{{\\fs38}}X {ou.split()[0]}   Y {ou.split()[1]}   Z {ou.split()[2]}')
    return """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: Num,DejaVu Sans,64,&H00C87AF0,&H00201410,&H00000000,-1,1,5,0,7,50,50,40
Style: Texte,DejaVu Sans,50,&H00FFFFFF,&H50201410,&H50201410,-1,4,0,16,8,300,300,120
[Events]
Format: Layer, Start, End, Style, MarginL, MarginR, MarginV, Effect, Text
""".replace('Style, MarginL', 'Style, Name, MarginL') + '\n'.join(l) + '\n'

def description(fiche, debuts):
    l = [fiche['intro'], '']
    # YouTube : le premier chapitre doit être à 0:00.
    for k, a in enumerate(debuts): l.append(f"{minute(a if k else 0)} #{k + 1} {fiche['points'][k][1]} ({fiche['points'][k][0]})")
    return '\n'.join(l + ['', 'Not affiliated with or endorsed by Hypixel or Mojang.']) + '\n'

def main(fiche, film, minutes, sortie):
    fiche = json.loads(pathlib.Path(fiche).read_text('utf8')); sortie = pathlib.Path(sortie); sortie.mkdir(parents=True, exist_ok=True)
    duree = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film], check=True, capture_output=True, text=True).stdout)
    n, m = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', film], check=True, capture_output=True, text=True).stdout.strip().strip(',').split('/')); ips = min(60, round(n / m))
    debuts, coupes, fin, flous = lire(pathlib.Path(minutes).read_text('utf8'), len(fiche['points']))
    fin = min(fin or duree, duree)
    if debuts[-1] >= fin: raise SystemExit('Le dernier repère est après la fin du film.')
    morceaux = garder(debuts[0], fin, coupes); d = [place(t, morceaux) for t in debuts]; total = sum(b - a for a, b in morceaux)
    for k, (a, b) in enumerate(zip(d, d[1:] + [total])):
        if b - a < 10: print(f'Attention : n° {k + 1} dure {b - a:.0f} s. YouTube demande 10 secondes au moins par chapitre.')
    with tempfile.TemporaryDirectory() as t:
        (pathlib.Path(t) / 'textes.ass').write_text(textes(fiche, d, total), 'utf8')
        choix = '+'.join(f'between(t,{a},{b - 0.001})' for a, b in morceaux)
        filtre = f'[0:v]fps={ips},scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:-1:-1'
        # Flou avant les coupes : ses temps sont ceux du film d'origine, comme le reste de minutes.txt.
        for k, (a, b, x, y, w, h) in enumerate(flous): filtre += f"[a{k}];[a{k}]split[b{k}][c{k}];[c{k}]crop={w}:{h}:{x}:{y},boxblur=24:3[d{k}];[b{k}][d{k}]overlay={x}:{y}:enable='between(t,{a},{b})'"
        filtre += f",select='{choix}',setpts=N/{ips}/TB,ass=textes.ass[v]"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(pathlib.Path(film).resolve()), '-filter_complex', filtre, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str((sortie / 'video.mp4').resolve())], check=True, cwd=t)
    (sortie / 'description.txt').write_text(fiche['titre'] + '\n\n' + description(fiche, d), 'utf8')
    print(f'Film monté : {minute(total)}, dans {sortie}')

if __name__ == '__main__':
    if len(sys.argv) != 5: raise SystemExit(__doc__)
    main(*sys.argv[1:])
