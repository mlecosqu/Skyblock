"""Dessins plats des objets, 32 x 32 en « pixels détaillés » (style choisi par Moran le 28 décembre 2026) : écrit la partie « formes » d'assets/icones.js.

    python3 scripts/formes.py            écrit assets/icones.js et assets/icones-plus.js (demande numpy, scipy et pillow)

Dessins originaux, faits de polygones ombrés par le code. Aucune texture de Mojang ou d'Hypixel : le jeu est regardé comme modèle, jamais recopié.
Deux sources : ESQUISSES (petits dessins en lettres, agrandis et mis en volume) et les fonctions @forme, dessinées à la main, qui l'emportent.
Matières : A B C couleurs de l'objet ; M bois, S acier, Y or, W blanc, K noir, R rouge, V vert, P bleu. Six tons par matière, de 0 (contour) à 5 (éclat)."""
import math, os, re
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as flou

# a b c : reflet clair ; x y z : creux sombre. « ^ » : seule la moitié gauche est écrite. « . » : vide.
ESQUISSES = {
    'epee': '|.............AAA|............AaAA|...........AaAA|..........AaAA|.........AaAA|........AaAA|.......AaAA|..BB..AaAA|..BBBAaAA|...BBBAA|...BBBB|..MMBBBB|.MMM..BB|BBM|BB',
    'dague': '||||...........AAA|..........AaAA|.........AaAA|........AaAA|....BB.AaAA|....BBBaAA|.....BBBA|....MMBBB|...MMM.BB|..BMM|..BB',
    'katana': '|..............AA|.............AaA|............AaA|...........AaA|..........AaA|.........AaA|........AaA|.......AaA|......AaA|...B.AaA|...BBaA|....BB|...MMBB|..MM|.MM',
    'houe': '|......AAAA|.....AAAAAA|.........MAA|.........MMM|........MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..MMM|.MMM|.MM',
    'faux': '|...AAAAAA|..AAaaaAAAA|.AAA....AAMM|.AA......MMM|.A......MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..MMM|.MMM|.MM',
    'pioche': '|....AAAAA|...AaaaAAAM|.......AAMMMA|........MMMAA|.......MMMAaA|......MMM.AaA|.....MMM..AaA|....MMM...AaA|...MMM....AAA|..MMM......A|.MMM|.MM',
    'hache': '|......AAA|.....AaAAA|....AaAAAAM|....AAAAAMMM|.....AAAMMMA|......AMMMAAA|......MMMAAAA|.....MMM.AAA|....MMM...A|...MMM|..MMM|.MMM|.MM',
    'pelle': '|............AAA|...........AaAAA|..........AaAAAA|..........AAAAAA|..........MAAAA|.........MMMAA|........MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..MMM|.MMM|.MM',
    'arc': '|.......AAAAAA|.....AAAAA.AAA|....AAA....S|...AAA....S|..AAA....S|..AA....S|.AAA...S|.AA...S|.AA..S|.AA.S|.AAS|.AS|.AAA|..A',
    'fleche': '|.............AAA|............AAAA|...........MAAA|..........MMMA|.........MMM|........MMM|.......MMM|......MMM|.....MMM|.W..MMM|WWWMMM|WWWMM|.WWWW|..WWW|...W',
    'canne': '|.............AA|............AAA|...........AAAs|..........AAA.s|.........AAA..s|........AAA...s|.......AAA....s|......AAA.....s|.....AAA......s|....AAA......BB|..SAAA.......BB|..SSA|.AAS|AAA|AA',
    'baton': '|............AAA|...........AAAA|..........AAAA|.........AAAA|........AAAA|.......AAAA|......AAAA|.....AAAA|....AAAA|...AAAA|..AAAA|.AAAA|.AAA|',
    'tige': '|............AAA|...........AaAA|..........AaAA|.........AaAA|........AaAA|......BBaAA|......BBAA|.....AaBB|....AaABB|...AaAA|..AaAA|.AaAA|.AAA|',
    'sceptre': '|..........BBBB|.........BBAABB|.........BAaAAB|.........BAAAAB|.........BBAABB|.........MBBBB|........MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..BBM|.BBB|.BB',
    'perceuse': '|.............AA|............AaA|...........AaAA|..........AaAA|.........AaAA|...BBBB.AaAA|..BBbBBBAAA|..BbCCBBBA|.BBCcCCBB|.BBCCCCBB|.BBBCCBBB|..BBBBBB|.KKBBBB|KKK|KK',
    'gantelet': '|....AAAAAA|...AaAAAAAA|..AaABBABBAA|..AAABBABBAA|..AAAAAAAAAA|..AABBABBABA|AA.ABBABBABA|AaAAAAAAAAAA|AAAAAAAAAAAA|.AAAAAAAAAA|..AAAAAAAA|...CCCCCC|...CcCCCC|...CCCCCC',
    'ciseaux': '|..SSS......SSS|..SsSS....SSsS|...SsSS..SSsS|....SsSSSSsS|.....SsSSsS|......SSSS|......SSSS|.....RRSSRR|....RRR..RRR|...RR.R..R.RR|...R..R..R..R|...RRRR..RRRR|....RR....RR',
    'casque': '^||..AAAAAA|.AAaaaAA|.AaAAAAA|.AAAAAAA|.AAAAAAA|.AAAABBB|.AAAB...|.AAA....|.AAA....|.AA.....',
    'plastron': '^|..AA....|.AAAA...|AAAAAB..|AaAAAABB|AaAAAAAA|AAAAAAAA|.AAaAAAA|...AAAAA|...AaAAA|...AAAAA|...AAAAA|...AAAAA|...ABBBB',
    'jambieres': '^||..BBBBBB|..AAAAAA|..AaAAAA|..AaAAAA|..AaAAAA|..AAAAA.|..AaAA..|..AaAA..|..AAAA..|..AAAA..|..AAAA..|..BBBB..',
    'bottes': '^||||||..AAAA..|..AaAA..|..AaAA..|..AAAA..|.AAAAA..|AAaAAA..|AAAAAA..|BBBBBB..',
    'pomme': '|.........MM|........MM|........M.VV|....AAAAMAVV|...AaaAAAAAA|..AaaAAAAAAA|..AaAAAAAAAA|..AaAAAAAAAA|..AAAAAAAAAA|..AAAAAAAAAA|...AAAAAAAA|...AAAAAAAA|....AAA.AA',
    'pain': '||..........AAA|.........AaaAA|.......AAaAAAA|......AaaBAAAA|.....AaAABAAA|....AaBAAAAA|...AaAABAAA|..AaBAAAAA|..AaABAAA|..AAAAAA|...AAA',
    'carotte': '|............VV|.........V..VV|.........VVVVVV|.........AVVV|.......AAAAVV|......AaaAAA|.....AaAAAA|....AaABAA|...AaAAAA|..AaABAA|..AAAAA|.AAAA|.AA',
    'patate': '|||.......AAAA|.....AAaaAAA|....AaaAAAAAA|...AaAAAABAAA|...AaABAAAAAA|..AaAAAAAAAA|..AaAAAAABAA|..AABAAAAAA|..AAAAAAAA|...AAAAAA',
    'tranche': '||.............V|............VBV|...........ABVV|..........AABV|.........AAABV|........AaAABV|.......AaKABVV|......AaAAABV|.....AaKAABVV|....AaAAABVV|....BAKABBV|....VBBBVV|.....VVVV',
    'gateau': '^|||...WWWWW|.WWWRWWW|WWWWWWRW|WWRWWWWW|WWWWWWWW|AWWAWWWA|AAAAAAAA|AaAAAAAA|AAAAAAAA|BBBBBBBB|.BBBBBBB',
    'tarte': '||||....AAAAAA|..AAaaaaaAAA|.AaaBBBaBBBAA|AaaBBBBBBBBBAA|AaBBBBBBBBBBAA|AAABBBBBBBAAA|MAAAAAAAAAAMM|.MMMMMMMMMMM|..MMMMMMMM',
    'biscuit': '|||.....AAAAA|...AAaaaAAAA|..AaaBAAAABAA|..AaAAAABAAAA|.AaABAAAAAAABA|.AaAAAABAABAAA|.AAABAAAAAAAA|..AAAAABAABAA|...AAAAAAAAA|.....AAAAA',
    'viande': '||......AAAAA|....AAAaaAAAA|...AaaAABBAAAA|..AaaAABWWBAAA|..AaAAABWWBAAA|.AAaAAAABBAAAA|.AAAAAAAAAAACC|.CAAAAAAAACCC|.CCCAAAACCC|..CCCCCCC',
    'cuisse': '||........AAAA|......AAaaAAA|.....AaaAAAAAA|.....AaAAAAAAA|....AaAAAAAAAA|....AaAAAAAAA|....AAAAAAAAA|....AAAAAAAA|....WAAAAAA|...WWWAA|.WWWW|.WWW|..W',
    'gigot': '||.....AAAAAA|...AAaaaAAAAA|..AaaAAAAAAAAA|..AaAACCCAAAAA|..AaACBBBCAAAA|..AAACBBBCAAA|...AAACCCAAA|...AAAAAAAA|....WWAAAA|...WWW|..WWW|..WW',
    'oeuf': '^|||......AA|.....AaA|....AaaA|...AaaAA|...AaAAA|...AAAAA|...AAAAA|...AAAAA|....AAAA|.....AAA',
    'bol': '^|||||.BBBBBBB|MBCBBBCB|MMBBBBBB|.MMMMMMM|.MMMMMMM|..MMMMMM|...MMMMM|....MMMM',
    'poisson': '||........BBB|......AAAAAA|....AAaaaaAAA|...AaaAAAAAKAA|..AaaAAAAAAAAA|B.AaAAAAABAAAA|BBAAAAAAABAAA|BBAAAAAAAAAA|BBBAACCCCC|BBB.ACCC|BBBB.BB|..BB',
    'exotique': '|||.......BBBB|.B....AAWWAAA|.BB..AaaWWAAAA|.BBBAaaAWWAAKAA|..BBAaAAWWAAAAA|..BBAAAAWWAAAA|.BBBAAAAWWAAA|.BB..AAAWWAA|.B.....BBB',
    'globe': '^|...C....|...CAAAA|.C.AaaAA|..AaaAAA|CAAaAAAA|.AAAKAAA|.AAAAAAB|CAAAAAAB|..BBBBBB|.C.BBBBB|....CBBB|...C...C',
    'lingot': '|||||......AAAAAAA|.....AaaaaaaAA|....AaaaaaaAAA|...AaaaaaaAAAA|..AaaaaaaAAAAA|..AAAAAAAAAAA|..AAAAAAAAAA|..AAAAAAAAA',
    'pepite': '|||||.......AAA|......AaaAA|....AAaAAAA|...AaaAAAAA|...AaAAAAAA|...AAAAAAA|....AAAA',
    'diamant': '|||....AAAAAAAA|...AaaAaaAaAA|..AaaAaaaaAaAA|..AAAAAAAAAAAA|...AaAaaAAAAA|....AaAaAAAA|.....AaAAAA|......AAAA|.......AA',
    'emeraude': '^||.....AAA|....AaaA|...AaAAx|...AaAxx|...AaAxx|...AaAxx|...AaAxx|...AAAxx|....AAAx|.....AAA',
    'brut': '||......AAA|....AAaaAA|...AaaaAAAA|..AaaAAAAxAA|..AaAAAxxAAA|.AaAAAxAAAAAA|.AAAxAAAaaAAA|.AAxAAAaAAAxA|..AAAAAAAAAA|...AAA.AAA',
    'taille': '||||....AAAAAAAA|...AaaaaaaaaA|..AaaaaaaaaAxA|.AAAAAAAAAAAxxA|..AaaAAAAxxxxA|...AaaAAAxxxA|....AaaAAxxA|.....AaaxxA|......AaxA|.......AA',
    'pur': '|....AAAAAAAA|...AaaaaaaaAA|..AabbaaaaAAxA|.AabaaaaaAAAxxA|.AabaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaAAAAAAAxxxA|.AAAxxxxxxxxxxA|..AAxxxxxxxxxA|...AxxxxxxxxA|....AAAAAAAA',
    'parfait': '|.......BB|......BaaB|..B..BaaaaB..B|...BBabbaaABB|...BabbaaaAAB|..BabbaaaAAAxB|.BaabaaaAAAAxxB|BaaaaaaAAAAAxxxB|.BaaaaAAAAAxxxB|..BaaAAAAAxxxB|...BAAAAAxxxB|...BBAAAxxxBB|..B..BAxxxB..B|......BxxB|.......BB',
    'charbon': '|||......AAA|....AAaaAAA|...AaaAAAAAA|..AaAAAxxAAA|..AaAAxxAAAAA|..AAAAAAAaAAA|...AAxAAAAAA|...AAAxxAAA|....AAAAA',
    'poudre': '|||||.......A|......AaA..A|..A..AaaAA|....AaaAAAA|...AaAAaAAAA|..AaAAAAAAxAA.A|.AaAAxAAaAAAAA|.AAAAAAAAAAxAA|..AAAAAAAAAAA',
    'tas': '||||.......A..A|....A.AAaA|.....AaAAAA.A|..A.AaAxAAAA|...AaAAAAaAA|.A.AAAaAxAAA.A|...AAxAAAAAA|..A..AAAAA|......A...A',
    'quartz': '|............A|...........AAA|..........AaAA|.........AaAA|...A....AaAA|..AAA..AaAA|..AaAAAaAA|..AaaAaAAAA|...AaaAAAaAA|...AAAAAAAAAA|....AAAA.AAA|.....AA',
    'silex': '|||........AA|......AAaA|.....AaaAA|....AaaAAA|....AaAAAA|...AaAAAA|...AaAAAA|...AAAAA|..AAAAAA|..AAAA',
    'ficelle': '|...........A|...........A|..........A|......AAAA|....AA|...A|...A...AA|....AAA..A|..........A|........AA|...AAAAA|..A|..A|...AA',
    'pelote': '|||....AAAAAA|...AaaAAxAAA|..AaAAxAAAxAA|..AaxAAAxAAAA|..AAAAxAAAxAA|..AxAAAAxAAAA|..AAAxAAAAxAA|...AAAxAAAAA|....AAAAAA..A|............AA',
    'plume': '|............AA|..........AAaAA|.........AaaAAA|.......AAaASAAA|......AaaSSAAA|.....AaaSAAAA|.....AaSSAAA|....AaSAAAA|....ASSAAA|....SSAA|...SS|..SS|.SS',
    'cuir': '|||..AA....AA|.AAaAAAAAAAA|.AaaaAAAAAAAA|..AaAAAAAAAA|..AaAAAAAAAA|...AAAAAAAA|..AAAAAAAAA|..AAAAAAAAAA|.AAAA..AAAAA|.AAA.....AA',
    'boule': '^|||....AAAA|...AaaAA|..AaaAAA|..AaAAAA|..AAAAAA|..AAAAAA|..AAAAAA|...AAAAA|....AAAA',
    'perle': '^|||....AAAA|...AaaBB|..AaaBBB|..AaBBCC|..ABBCCC|..ABBCCC|..AABBCC|...AABBB|....AAAA',
    'oeil': '^||....AAAA|..AAaaAA|.AaaBBBB|.AaBBBBK|.ABBcBKK|.ABBBBKK|.AABBBBK|..AABBBB|...AAAAA|.....AAA',
    'os': '|...........AA|...........AaA|.........AAaAAA|.........AaAAAA|..........AaAA|.........AaA|........AaA|.......AaA|......AaA|..AAAaA|.AaAaA|.AAaAA|..AAAA|...AA',
    'larme': '^|||.......A|.......A|......Aa|......Aa|.....Aaa|....AaaA|....AaAA|....AAAA|.....AAA',
    'etoile': '^|.......A|.......A|......Aa|......Aa|.AAAAaaa|..AaaaaA|...AaaAA|....AaAA|...AaAAA|...AAAAA|..AAAA..|..AA....',
    'briquette': '||||||...AAAAAAAAAA|..AaaaaaaaaAA|.AaaaaaaaaAAA|.AAAAAAAAAAAA|.AAAAAAAAAAA|',
    'papier': '||....WWWWWWWWW|....WwwwwwwwWW|....WwKKKKKwW|...WwwwwwwwwW|...WwKKKKwwWW|...WwwwwwwwW|..WwKKKKKwWW|..WwwwwwwwwW|..WWWWWWWWWW',
    'livre': '||...AAAAAAAA|..AaaaaaaAAA|..AaAAAAAAAAK|..AaABBBBAAAWK|..AaABBBBAAAWK|..AaAAAAAAAAWK|..AaAAAAAAAAWK|..AaAAAAAAAAWK|..AAAAAAAAAAWK|..AWWWWWWWWWWK|..AAAAAAAAAAAK|...KKKKKKKKKK',
    'enchante': '||...AAAAAAAA|..AaaaaaaAAA|..AaAAAAAAAAK|..AaRABBARAAWK|..AaRRBBRRAAWK|..AaAARRAAAAWK|..AaAARRAAAAWK|..AaARAARAAAWK|..AAAAAAAAAAWK|..AWWWWWWWWWWK|..AAAAAAAAAAAK|...KKKKKKKKKK',
    'carte': '|.BBBBBBBBBBBBBB|.BbbbbbbbbbbbBB|.BbVVVVbPPPPbBB|.BbVVVVVPPPPbBB|.BbVVAVVVPPPbBB|.BbVVVVVVPPPbBB|.BbbVVVVPPPPbBB|.BbPPPPPPVVPbBB|.BbPPPPPVVVVbBB|.BbPPRPPVVVVbBB|.BbPPPPPPVVbbBB|.BbbbbbbbbbbbBB|.BBBBBBBBBBBBBB',
    'parchemin': '|..MMMMMMMMMMMM|..MBBBBBBBBBBM|...BbbbbbbbbB|...BbAAAAAAbB|...BbbbbbbbbB|...BbAAAAbbbB|...BbbbbbbbbB|...BbAAAAAAbB|...BbbbbRRbbB|...BbbbbRRbbB|..MBBBBBBBBBBM|..MMMMMMMMMMMM',
    'ble': '|............A|.....A.....AaA|....AaA...AaAA|....AAaA.AaAA|.A...AAaAaAA|AaA...AAaAA|AAaA..AaAA|.AAaAAaAAAA|..AAAaAAAaAA|...AaAAA.AA|..AaAA|.AaA|.AA',
    'graine': '||||...AA....AA|..AaA...AaA|..AA.....AA|......AA|.....AaA...AA|..AA.AA...AaA|.AaA......AA|.AA....AA|......AaA|......AA',
    'roseau': '|...A....AA|..AaA..AAaA|...AaA.AaA|...AaA.AaA.A|...AxA.AxAAa|...AaA.AaA.AA|...AaA.AaA.AaA|...AaAAAaA.AaA|...AxAaAxA.AxA|...AaA.AaA.AaA|...AaA.AaAAAaA|...AAA.AAA.AAA',
    'verrue': '||...AAA|..AaaAA..AAA|..AaAAA.AaaAA|..AAAAA.AaAAA|...AAA..AAAAA|.....AAA.AAA|....AaaAA|....AaAAA..AA|.AA.AAAAA.AaAA|AaAA.AAA..AAAA|AAAA.......AA|.AA',
    'champignon': '^||||....AAAA|..AAaaBB|.AaaBAAA|.AaAAAAA|.AAAABBA|..AAAAAA|......WW|......WW|......WW|......WW|',
    'fleur': '||.....AAA|....AaaAA|...AaaBAAA|...AAaBBAA|....AAAAA|.....AAA|......V|......V.VV|...VV.VVVV|...VVVVV|.....VV|......V',
    'tournesol': '|....AAAAA|...AaaAaAA|..AaaCCCaAA|..AACCCCCAA|..AaCCCCCaA|..AACCCCCAA|...AaCCCAA|....AAAAA|......V|...V..V..V|...VVVVVVV|....VVVVV|......V|......V',
    'rosier': '|....AA...AA|...AaaA.AaaA|...AAAAVAAAA|..V.AAVVVAAV|..VVVVVVAAVV|...VVAAVAaaAV|..VVAaaAVAAVV|.VVVAAAAVVVV|..VVVAAVVVVVV|...VVVVVVVV|.....VVVV|......VV|......VV',
    'pousse': '|.....AAAA|...AAaaAAAA|..AaaAAAAAAA|..AaAAxAAaAA|.AAAAAAAAAAAA|.AAxAAaAAxAAA|..AAAAAAAAAA|...AAAMMAAA|......MM|......MM|.....MMM',
    'liane': '|..A....A..A|..AA..AaA.A|.AaA...A..AA|..A...A..AaA|..AA.AA...A|...A..AA.AA|..AaA..A..A|...A..AaA.AA|..AA...A.AaA|..A...AA..A|..AA..A...AA|.AaA..AA..A|..A....A',
    'nenuphar': '|||||...AAAAAA|..AaaAAAAAAA|.AaaAAxAAA|.AaAAAAxA|.AAAxxxxxAAAA|.AAAAAxAAAAAA|..AAAxAAAAAA|...AAAAAAA',
    'toile': '|W.....W.....W|.W....W....W|..W...W...W|...WWWWWWW|...WW.W.WW|WWWW.WWW.WWWW|...W.WWW.W|...WW.W.WW|...WWWWWWW|..W...W...W|.W....W....W|W.....W.....W',
    'buisson': '|...A......A|...AA...A.AA|.A..A..AA.A|.AA.AA.A.AA.A|..AA.A.AAA.AA|...AAAAA.AAA|.AA..AAA.AA|..AAA.AAAA|....AAAAA|......AAA|......AA|......AA',
    'patte': '|.....AAA|....AaaAA|....AaAAAA|....AAAAAA|.....AAAAA|......AAAA|......AAAA|......AAAAA|.....AAAAAA|...AAaaAAAA|..AaaAAAAAA|..AAAAAAAA',
    'eclat': '||..........AAA|........AAaAA|.......AaaAAA|......AaaAAA|.....AaaAAxA|....AaaAAxx|...AaaAAxxA|...AaAAxxA|..AAAAxxA|..AAAxAA|..AAAA',
    'cristaux': '|......A|.....AaA...A|.....AaA..AaA|.....AaAx.AaA|..A..AaAx.AAx|.AaA.AaAxAaAx|.AaAxAaAxAaAx|.AaAxAaAxAAxx|.AAAxAAAxAAxx|..AAAAAAxAAx|...AAAAAAAA',
    'etiquette': '||.S|S.S|S..S|.S.BBBBBBBB|..SBbbbbbbbB|..BSbAAAAAAbB|..BbbbbbbbbbB|...BbAAAAbbB|....BbbbbbbB|.....BBBBBBB',
    'laisse': '|.....AAAA|....AA..AA|....A....AA|....AA...AA|.....AA.AA|......AAA|.....AAAA|....AA..AA|...AA....AA|..AA......A|.AA.....AAA|.A......A.A|........AAA',
    'seau': '|||...SSSSSSSS|..SsAAAAAAAS|.SsAaaAAAAAAS|.SSsAAAAAAASS|.SSSssssssSSS|..SsSSSSSSS|..SsSSSSSSS|...SsSSSSS|...SsSSSSS|...SSSSSSS',
    'fiole': '^|.....MMM|.....MMM|......WW|......W.|.....WW.|....WW..|...WWAAA|...WaaAA|...WaAAA|...WAAAA|...WWAAA|....WWWW',
    'boussole': '^|||....AAAA|..AAaaaA|.AAaWWWW|.AaWWWWW|.AaWWWRR|.AaWWWWW|.AAAWWWW|..AAAAAA|....AAAA',
    'montre': '|......AAA|....AA...AA|....AAAAAAA|...AAaaaaAAA|..AAaBBCCCaAA|..AaBBBCCCCAA|..AaBBWCCWCAA|..AaBBBCCCCAA|..AAaBBCCCAAA|...AAAAAAAAA|....AAAAAAA',
    'fusee': '|...........RR|..........RRRR|.........RWWRR|........RWWRR|.......RRRRR|......WWRRR|.....RWWWR|.....RRWW|....SRRR|...S|..S|..S',
    'disque': '|||....KKKKKK|..KKkkkkKKKK|.KKkKKKKKKKKK|.KkKKKAAAKKKK|.KkKKKAWAKKKK|.KKKKKAAAKKKK|.KKKKKKKKKKKK|..KKKKKKKKKK|....KKKKKK',
    'cle': '|...AAAA|..AaaaAA|..Aa..AA|..Aa..AA|..AAAAAA|...AAAAA|......AaA|.......AaA|........AaA|.......AAAaA|........AAAaA|.........AAAA|..........AA',
    'coeur': '^|||..AAA...|.AaaAA..|AaaAAAA.|AaAAAAAA|AaAAAAAA|AAAAAAAA|.AAAAAAA|..AAAAAA|...AAAAA|....AAAA|.....AAA|......AA',
    'orbe': '^||....BBBB|..BBAAAA|.BBAaaAA|.BAaaAAA|.BAaAAAA|.BAAAAAA|.BAAAAAA|.BBAAAAA|..BBAAAA|...BBBBB|..YYYYYY|..YYYYYY',
    'anneau': '^|......BB|.....BbB|.....BBB|......AA|...AAAAA|..AAaAAA|.AAA....|.AaA....|.AA.....|.AA.....|.AAA....|..AAA...|...AAAAA|.....AAA',
    'talisman': '^|..S.....|..S.....|...S....|....S...|.....SAA|....AAAA|...AAaAA|..AAaBBB|..AaABbB|..AaABBB|..AAABBB|...AAAAA|....AAAA|......AA',
    'artefact': '^|......BB|....AABb|...AAABB|..AAaAAA|AAAaAABB|.AAaABbB|.AAaABBB|AAAAABBB|..AAAABB|..AAAAAA|...AAAAA|....AA.A',
    'ceinture': '||||||AAAAAAAAAAAAAAAA|AaaaaBBBBBBaaaaA|AAAAABbbbBBAAAAA|AAxAABAAAABAAxAA|AAAAABBBBBBAAAAA|.AAAABBBBBBAAAA',
    'cape': '^|...BBB..|..BBBBBB|..AAABBB|..AaAAAA|.AAaAAAA|.AAaAAAA|.AaAAAxA|.AaAAAxA|.AaAxAxA|AAaAxAAA|AAAAxAAA|AAAAAAAA|A.AAA.AA',
    'collier': '^|..AA....|.AA.....|.AA.....|.AA.....|.AAA....|..AAA...|...AAA..|....AAAA|......BB|.....BbB|.....BbB|.....BBB|......BB',
    'gants': '||..AA.AA|..AAAAA...AA.AA|A.AaAAA...AAAAA|AAAaAAA...AAAaA.A|.AAaAAA.AAAAAaAAA|..AAAAA.AAAAAAAA|..AAAAA...AAAAA|..BBBBB...AAAAA|..BBBBB...BBBBB|..........BBBBB',
    'sac': '^|....MMM.|.....MMM|....AAAA|.....YYY|....AAAA|...AAaAA|..AAaAAA|.AAaAAAA|.AaAABBB|.AaABBBB|.AaABBBB|.AAAABBB|.AAAAAAA|..AAAAAA',
    'bonbon': '|||A..........A|AA..AAAAA..AA|AAAAaaBBAAAAA|.AAaaBBBAABAA|.AAaBBBAABBAA|AAAABBAAABAAA|AA..AAAAA..AA|A..........A',
    'dent': '|||...AA|..AaaAA|..AaaaAAA|..AaaaAAAAA|...AaaaAAAAA|....AaaAAAAAA|......AAAAAAA|........AAAAA|..........AAA|............A',
    'corne': '|............AA|...........AaA|..........AaAA|..........AaA|.........AaAA|........AaABA|...AAA.AaABA|..AaaAAaABAA|..AaAAABAAA|..AAABAAAA|...AAAAA',
    'engrenage': '^|......AA|..A...AA|.AAAAAAA|..AAaaaA|..AaaAAA|..AaABBB|AAAaBB..|AAAaBB..|..AAABBB|..AAAAAA|.AAAAAAA|..A...AA|......AA',
    'puce': '^|...S..S.|...S..S.|.AAAAAAA|SAaaaaaA|.AaBBBBB|SAaBbbbB|.AaBbBBB|.AaBBBBB|SAaBBBBB|.AAAAAAA|SAAAAAAA|...S..S.|...S..S.',
    'batterie': '^|.....SSS|.....SSS|...KKKKK|...KkKKK|...AAAAA|...AaaAA|...AaAAA|...AaAAA|...AAAAA|...KKKKK|...KkKKK|...KKKKK',
    'bouquet': '|..AA..BB..AA|.AaaABbbBAaaA|.AAAABBBBAAAA|..AABBAABBAA|...VBAaaABV|...VVAAAAVV|....VVAAVV|.....VVVV|......WW|.....WWWW|.....VVVV|....VV..VV',
    'telephone': '^||....KKKK|....KAAA|....KAaa|....KAaA|....KAAA|....KAAA|....KKKK|....KBKB|....KKKK|....KBKB|....KKKK|....KKKK',
    'chalumeau': '|......A|......AA|.....AaA|...A.AaaA|...AAaBaAA|..AaaaBBaA|..AaaBBBaA|..AaBBbBBaA|..AaBbbbBaA|..AABbbbBAA|...AABBBAA|.....AAA',
    'ballon': '^|.....AAA|...AAaaA|...AaaAA|...AaAAA|...AAAAA|...AAAAA|....AAAA|.....AAA|......AA|.......A|.......S|.......S|.......S',
    'masque': '^||..AAAAAA|.AAaaaAA|.AaAAAAA|.AaKKKAA|.AAKKKAA|.AAAAAAA|.AAAAAAB|..AAAABB|..AAAAAA|...AAAAA|....AAAA',
    'des': '^||.AAAAAAA|.Aaaaaaa|.AaKKaaa|.AaKKaaa|.AaaaaaK|.AaaaaaK|.AaKKaaa|.AaKKaaa|.Aaaaaaa|.AAAAAAA',
    'plat': '|||||..AAAAAAAAAA|.AaaaaaaaaaAA|AaaaaaaaaaaAAA|AAAAAAAAAAAAAA|AxAAxAAxAAxAAA|.AAAAAAAAAAAA',
}

S, N = 8, 256
LUM = np.array([-.55, -.7, .62]); LUM /= np.linalg.norm(LUM)
yy, xx = np.mgrid[0:N, 0:N]; X, Y = (xx + .5) / S, (yy + .5) / S


class Dessin:
    """Couches empilées : (masque, matière, ton de 0 à 1, séparation avec ce qui est dessous)."""
    def __init__(s): s.l, s.eclats = [], []

    def masque(s, p):
        if not isinstance(p, list): return p
        im = Image.new('L', (N, N)); ImageDraw.Draw(im).polygon([(a * S, b * S) for a, b in p], fill=255); return np.array(im) > 0

    def plat(s, p, m, t, pente=(0, 0), bord=False):
        """Facette : un ton, avec une pente légère."""
        k = s.masque(p)
        if k.any(): s.l.append((k, m, np.clip(t + pente[0] * (X - X[k].mean()) + pente[1] * (Y - Y[k].mean()), 0, .999), bord))
        return s

    def vol(s, p, m, w=3, base=.58, k=.6, pente=0, bord=True, plus=0, doux=.35):
        """Volume : bords arrondis sur w pixels, lumière en haut à gauche."""
        q = s.masque(p); d = edt(q) / S; h = flou(np.sqrt(np.clip(1 - (1 - np.clip(d / w, 0, 1)) ** 2, 0, 1)) * w, S * doux)
        gy, gx = np.gradient(h, 1 / S); n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
        s.l.append((q, m, np.clip(base + k * (n @ LUM - LUM[2]) + pente * (16 - Y) / 32 + plus, 0, .999), bord)); return s

    def eclat(s, x, y, t=1): s.eclats.append((x, y, t)); return s

    def rendre(s):
        """32 x 32 cases : '' ou matière + ton."""
        mat, ton, idx = np.full((32, 32), '', object), np.zeros((32, 32), int), np.full((32, 32), -1)
        for j, (q, m, v, _) in enumerate(s.l):
            c = q.reshape(32, S, 32, S).mean((1, 3)); t = (v * q).reshape(32, S, 32, S).mean((1, 3)) / np.maximum(c, 1e-6); on = c >= .5
            mat[on], ton[on], idx[on] = m, np.floor(t * 6).astype(int)[on].clip(0, 5), j
        a = np.pad(idx >= 0, 1); bord = (idx >= 0) & ~(a[:-2, 1:-1] & a[2:, 1:-1] & a[1:-1, :-2] & a[1:-1, 2:])
        fin = ton.copy(); fin[bord] = 0
        for y in range(31):
            for x in range(31):
                j = idx[y, x]
                if j >= 0 and s.l[j][3] and not bord[y, x] and any(0 <= idx[q] < j for q in ((y + 1, x), (y, x + 1))): fin[y, x] = min(fin[y, x], 1)
        r = [[f'{mat[y, x]}{fin[y, x]}' if idx[y, x] >= 0 else '' for x in range(32)] for y in range(32)]
        for x, y, t in s.eclats:
            for d in range(-t, t + 1):
                for q in ((y + d, x), (y, x + d)):
                    if 0 <= q[0] < 32 and 0 <= q[1] < 32 and (r[q[0]][q[1]] or abs(d) < t): r[q[0]][q[1]] = 'W5' if abs(d) < t else 'W4'
        return r


# Outils de tracé, dans une grille de 32 x 32, y vers le bas.
def rot(p, deg, o=(16, 16), e=1):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); return [(o[0] + e * (x * c - y * s), o[1] + e * (x * s + y * c)) for x, y in p]
def ell(cx, cy, rx, ry=None, a0=0, a1=360, n=48): return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + (ry or rx) * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def sym(p): return [(32 - x, y) for x, y in p]
def sym2(p): return p + sym(p)[::-1]
def trait(pts, w):
    a, b = [], []
    for i, (x, y) in enumerate(pts):
        p, q = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; dx, dy = q[0] - p[0], q[1] - p[1]; n = math.hypot(dx, dy) or 1; e = w(i / (len(pts) - 1)) if callable(w) else w
        a.append((x - dy / n * e, y + dx / n * e)); b.append((x + dy / n * e, y - dx / n * e))
    return a + b[::-1]
def bez(p, n=40):
    r = []
    for i in range(n + 1):
        q, t = [*p], i / n
        while len(q) > 1: q = [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(q, q[1:])]
        r.append(q[0])
    return r
def iso(cx, cy, w, h):
    """Trois faces d'un cube vu comme dans l'inventaire ; chaque face prend (u0, v0, u1, v1) entre 0 et 1."""
    T, D, G, M = (cx, cy - w / 2), (cx + w, cy), (cx - w, cy), (cx, cy + w / 2)
    def face(a, b, c): return lambda u, v, U, Z: [(a[0] + (b[0] - a[0]) * s + (c[0] - a[0]) * t, a[1] + (b[1] - a[1]) * s + (c[1] - a[1]) * t) for s, t in ((u, v), (U, v), (U, Z), (u, Z))]
    return face(G, T, M), face(G, M, (G[0], G[1] + h)), face(M, D, (M[0], M[1] + h))


def esquisse(t):
    """Petit dessin de 16 x 16 en lettres, agrandi, lissé, puis ombré matière par matière."""
    l = t[1:].split('|') if t[0] == '^' else t.split('|')
    if t[0] == '^': l = [(r := q.ljust(8, '.')[:8]) + r[::-1] for q in l]
    g = np.array([list(q.ljust(16, '.')[:16]) for q in (l + [''] * 16)[:16]]); d = Dessin(); haut = np.vectorize(lambda c: 'ABC'['xyz'.index(c)] if c in 'xyz' else c.upper())(g)
    grand = lambda m: np.kron(m, np.ones((2 * S, 2 * S))).astype(float)
    flous = {m: flou(grand(haut == m), S * .62) for m in set(haut.flat) - {'.'}}; tout = sum(flous.values()) > .47
    qui = np.array(list(flous))[np.argmax(np.array(list(flous.values())), 0)]
    relief = flou(grand(np.char.islower(g) & ~np.isin(g, list('xyz'))) * .17 - grand(np.isin(g, list('xyz'))) * .2, S * .5)
    ed = Dessin().vol(tout, 'A', 4)
    for m in flous:
        q = tout & (qui == m); d.vol(q, m, 1.6, .56, .34, bord=False); k, mm, v, b = d.l[-1]; d.l[-1] = (k, mm, np.clip(v + (ed.l[0][2] - .58) * .75 + relief, 0, .999), b)
    return d


FORMES = {}
def forme(*noms):
    def f(g):
        for n in noms: d = Dessin(); g(d, n) if g.__code__.co_argcount > 1 else g(d); FORMES[n] = d
        return g
    return f

# ---- Armes et outils ----
def lame(d, A, L=20, l=3.4, m='A', y0=2):
    """Lame à deux facettes : claire à gauche, sombre à droite."""
    d.plat(A([(-l, y0), (-l, -L + 4), (0, -L), (0, y0)]), m, .8, (0, -.004), True); d.plat(A([(l, y0), (l, -L + 4), (0, -L), (0, y0)]), m, .5, (0, -.006), True)

@forme('epee')
def _(d):
    A = lambda p: rot(p, 45, (12, 20)); lame(d, A, 24, 2.7); d.plat(A([(-.5, 1), (-.5, -17), (.6, -17), (.6, 1)]), 'A', .38)
    d.vol(A([(-1.2, 4), (1.2, 4), (1.2, 11), (-1.2, 11)]), 'M', 1.4, .5); d.vol(A(ell(0, 12, 2)), 'B', 2, .6, .8)
    d.vol(A([(-6.6, .4), (-5, 2), (5, 2), (6.6, .4), (7, 3), (4.6, 5), (-4.6, 5), (-7, 3)]), 'B', 1.8, .62, .7); d.plat(A([(0, 1.6), (1.7, 3.4), (0, 5.2), (-1.7, 3.4)]), 'B', .93)

@forme('dague')
def _(d):
    A = lambda p: rot(p, 45, (13.5, 18.5)); d.plat(A([(-3, 2), (-3.6, -5), (0, -17), (0, 2)]), 'A', .8, (0, -.01), True); d.plat(A([(3, 2), (3.6, -5), (0, -17), (0, 2)]), 'A', .48, (0, -.01), True)
    d.plat(A([(-.6, 1), (-.6, -10), (.6, -10), (.6, 1)]), 'A', .3); d.vol(A([(-1.4, 3), (1.4, 3), (1.4, 10), (-1.4, 10)]), 'M', 1.4, .5); d.vol(A(ell(0, 11, 2.1)), 'B', 2, .6, .8)
    d.vol(A([(-5.6, 3), (-4, 1), (4, 1), (5.6, 3), (4, 4.6), (-4, 4.6)]), 'B', 1.6, .62, .7)

@forme('katana')
def _(d):
    p = bez([(10, 21), (17, 16.5), (24, 10), (30, 1.6)]); d.vol(trait(p, lambda t: 1.9 * (1 - t) ** .25), 'A', 1.6, .66, .8); d.plat(trait(p[:34], .45), 'A', .92)
    d.vol(trait([(10, 22), (2.4, 29.4)], 1.5), 'K', 1.4, .62, .7)
    for t in (.2, .5, .8): d.plat(ell(10 - 7.6 * t, 22 + 7.4 * t, .85), 'B', .75)
    d.vol(rot([(-4, -1.2), (4, -1.2), (4, 1.2), (-4, 1.2)], 45, (10.4, 21.4)), 'B', 1.3, .66, .7)

@forme('necron')
def _(d):
    A = lambda p: rot(p, 45, (14.6, 17.4), 1.12)
    d.plat(A([(-3.6, 3), (-4.6, -8), (-3.4, -13.5), (0, -20), (0, 3)]), 'A', .84, (0, -.004), True); d.plat(A([(3.6, 3), (4.6, -8), (3.4, -13.5), (0, -20), (0, 3)]), 'A', .56, (0, -.008), True)
    d.plat(A([(-1.6, 3), (-1.8, -9), (0, -14.5), (1.8, -9), (1.6, 3)]), 'A', .2, (0, -.02))
    for y in (-9.5, -5.5, -1.5): d.plat(A([(0, y - 1.5), (1.05, y), (0, y + 1.5), (-1.05, y)]), 'A', .95)
    d.vol(A([(-1.4, 5), (1.4, 5), (1.3, 13), (-1.3, 13)]), 'B', 1.6, .5)
    d.vol(A([(0, 1.6), (3.5, 2.2), (6.5, -.6), (8.4, -3), (8, 2.2), (5, 5.6), (1.6, 6.2), (-1.6, 6.2), (-5, 5.6), (-8, 2.2), (-8.4, -3), (-6.5, -.6), (-3.5, 2.2)]), 'B', 2, .52, .8)
    d.vol(A(ell(0, 14, 2.1)), 'B', 2, .58, .8); d.vol(A([(0, 1.4), (2, 3.8), (0, 6.4), (-2, 3.8)]), 'A', 1.6, .76, .6); d.eclat(27, 4)

@forme('claymore')
def _(d):
    A = lambda p: rot(p, 45, (11.5, 20.5)); d.plat(A([(-4.4, 1), (-5.2, -17), (0, -25), (0, 1)]), 'A', .74, (0, -.004), True); d.plat(A([(4.4, 1), (5.2, -17), (0, -25), (0, 1)]), 'A', .48, (0, -.006), True)
    d.plat(A([(-1.2, 1), (-1.4, -16), (0, -19), (1.4, -16), (1.2, 1)]), 'A', .26); d.vol(A([(-1.3, 4), (1.3, 4), (1.3, 12), (-1.3, 12)]), 'M', 1.4, .45); d.vol(A(ell(0, 12.6, 2)), 'B', 2, .6, .8)
    d.vol(A([(-8, -1.4), (-6, 1), (6, 1), (8, -1.4), (8, 3.4), (5, 5), (-5, 5), (-8, 3.4)]), 'B', 2, .6, .7)

def corde(d, a, b): d.plat(trait([a, b], .55), 'W', .52)
@forme('arc')
def _(d):
    corde(d, (5.4, 28), (28, 5.4)); p = bez([(5, 29), (2.4, 17), (7.4, 7.4), (17, 2.4), (29, 5)]); d.vol(trait(p, lambda t: 1.2 + 1.5 * math.sin(math.pi * t)), 'A', 2.4, .58, .85)
    for i in (0, 40): d.vol(ell(*p[i], 1.9), 'B', 1.8, .62, .7)
    for i in (12, 28): d.vol(ell(p[i][0], p[i][1], 1.7), 'B', 1.5, .62, .7)
    d.vol(trait(p[16:25], 2.6), 'B', 2, .6, .7)

@forme('terminator')
def _(d):
    Z = lambda p: [(16.6 + (x - 16) * .9, 16.6 + (y - 16) * .9) for x, y in p]
    d.plat(Z(trait([(6.4, 27), (27, 6.4)], .55)), 'S', .6); d.plat(Z(trait([(8, 8), (24.5, 24.5)], .62)), 'W', .5); d.plat(Z([(28.6, 28.6), (22.4, 26.8), (26.8, 22.4)]), 'B', .6, (-.06, -.06), True)
    a = bez([(5, 29), (1.5, 17), (7, 7), (17, 1.5), (29, 5)]); d.vol(Z(trait(a, lambda t: 1.5 + 1.9 * math.sin(math.pi * t))), 'A', 2.6, .56, .85)
    for q, g in ((a[0], -22), (a[40], 112)): d.vol(Z(rot([(-1.8, 1.4), (0, -6.4), (2.4, 1)], g, q)), 'B', 1.5, .66, .7)
    for t, g in ((11, -78), (29, -12)): d.vol(Z(rot([(-1.9, 1), (0, -5), (1.9, 1)], g, (a[t][0] - .6, a[t][1] - .6))), 'B', 1.4, .7, .7)
    d.vol(Z(rot([(-2.2, 0), (0, -3), (2.2, 0), (0, 3)], -45, a[20])), 'B', 1.7, .7, .8)

@forme('juju')
def _(d):
    corde(d, (6, 28.5), (28.5, 6)); p = bez([(4.6, 29), (3, 18), (8, 8), (18, 3), (29, 4.6)]); d.vol(trait(p, lambda t: 1.3 + 1.9 * math.sin(math.pi * t)), 'A', 2.4, .6, .8)
    d.vol(trait(p[:13], lambda t: 1.6 + 1.2 * t), 'B', 2, .56, .8); d.vol(trait(p[28:], lambda t: 2.8 - 1.4 * t), 'B', 2, .56, .8)
    for i in (15, 26): d.plat(trait([(p[i][0] - 2.4, p[i][1] - 2.4), (p[i][0] + 2, p[i][1] + 2)], .5), 'A', .3)
    d.vol(ell(p[20][0], p[20][1], 3.1), 'C', 3, .66, .8); d.plat(ell(p[20][0], p[20][1], 1.2), 'K', .2)

def manche(d, a=(3.4, 28.6), b=(23, 9), m='M', w=1.35): d.vol(trait([a, b], w), m, 1.4, .58, .8)
@forme('pioche')
def _(d):
    manche(d, b=(24, 8)); p = bez([(7.6, 6.4), (17, .6), (31.4, .6), (31.4, 15), (25.6, 24.4)]); d.vol(trait(p, lambda t: .7 + 2.3 * math.sin(math.pi * t) ** .6), 'A', 2.2, .6, .85)
    d.vol(rot([(-2.4, -2.6), (2.4, -2.6), (2.4, 2.6), (-2.4, 2.6)], 45, (23.6, 8.4)), 'B', 2, .6, .7)
@forme('hache')
def _(d):
    manche(d, b=(23.4, 5.4)); d.vol([(20, 4), (12.6, 3.4), (8.8, 7.4), (8.6, 13.4), (11.6, 17.4), (15.4, 14), (18.6, 13.6), (23.4, 9)], 'A', 3, .58, .85)
    d.plat([(12.6, 4.6), (9.8, 7.8), (9.6, 13.2), (11.6, 15.8), (12.2, 14.6), (11.3, 12.6), (11.4, 8.4), (13.6, 5.6)], 'A', .92)
    d.vol([(22, 3.6), (26.6, 1.8), (30, 5.2), (28.4, 10), (24, 9)], 'A', 2, .5, .7); d.vol(rot([(-2, -3), (2, -3), (2, 3), (-2, 3)], 45, (21.6, 7.4)), 'B', 1.6, .6, .7)
@forme('pelle')
def _(d):
    manche(d, b=(21, 11)); A = lambda p: rot(p, 45, (21.6, 10.4)); d.vol(A([(-4.6, 2.6), (-5, -5), (-2.6, -10), (0, -12), (2.6, -10), (5, -5), (4.6, 2.6)]), 'A', 3, .58, .85); d.plat(A([(-.7, 1), (-.7, -7), (.7, -7), (.7, 1)]), 'A', .36)
    d.vol(A([(-2, 1.6), (2, 1.6), (1.8, 5.6), (-1.8, 5.6)]), 'B', 1.6, .6, .7)
@forme('houe')
def _(d):
    manche(d, b=(24, 8)); d.vol([(26.6, 3.4), (18, 2), (10.6, 3.6), (8.8, 8.6), (13, 8), (19.6, 8.2), (25, 10)], 'A', 2.6, .6, .85); d.vol(rot([(-2.2, -2.6), (2.2, -2.6), (2.2, 2.6), (-2.2, 2.6)], 45, (24.4, 7.6)), 'B', 2, .6, .7)
@forme('faux')
def _(d):
    manche(d, a=(4, 29), b=(25.4, 5.4)); p = bez([(27.4, 5), (17, -1), (5, 3), (2.6, 16.6)]); d.vol(trait(p, lambda t: 3 * (1 - t) ** .6 + .2), 'A', 2.6, .6, .85); d.vol(ell(25.4, 5.8, 2.8), 'B', 2.4, .6, .7)
@forme('fleche')
def _(d):
    manche(d, a=(5, 27), b=(25, 7), w=.95); d.plat([(30.4, 1.6), (21.6, 5), (25, 7)], 'A', .84, (0, 0), True); d.plat([(30.4, 1.6), (27, 10.4), (25, 7)], 'A', .5, (0, 0), True)
    for k in (0, 3): d.vol([(4.6 + k, 26 - k), (1.4 + k, 24 - k), (4.2 + k, 20.8 - k), (7.8 + k, 23 - k)], 'W', 1.4, .62, .6); d.vol([(6 + k, 27.4 - k), (8 + k, 30.6 - k), (11.2 + k, 27.8 - k), (9 + k, 24.2 - k)], 'W', 1.4, .45, .6)
@forme('canne')
def _(d):
    d.plat(trait(bez([(29.4, 3), (30.4, 12), (28, 22)]), .5), 'W', .55); d.vol(trait([(2.6, 29.4), (29.4, 2.6)], lambda t: 1.7 - .8 * t), 'A', 1.5, .58, .85); d.vol(trait([(2.6, 29.4), (8.4, 23.6)], 2.1), 'M', 1.8, .5, .7)
    d.vol(ell(12.6, 21.4, 3.3), 'S', 3, .58, .8); d.plat(ell(12.6, 21.4, 1.2), 'K', .4); d.vol(ell(27.8, 23.6, 2.6, 3), 'B', 2.4, .62, .8); d.plat(ell(27.4, 22.4, .9), 'W', .9)
@forme('baton')
def _(d):
    d.vol(trait([(4, 28), (28, 4)], 2.2), 'A', 2, .58, .9)
    for t in (.2, .5, .78): x, y = 4 + 24 * t, 28 - 24 * t; d.plat(trait([(x - 1.6, y - 1.6), (x + 1.8, y + 1.8)], .5), 'A', .3)
@forme('tige')
def _(d):
    d.vol(trait([(4, 28), (28, 4)], 2.3), 'A', 2, .62, .9); d.plat(trait([(6, 25), (25, 6)], .5), 'B', .9)
    for t in (.12, .5, .88): x, y = 4 + 24 * t, 28 - 24 * t; d.vol(rot([(-3.2, -1.3), (3.2, -1.3), (3.2, 1.3), (-3.2, 1.3)], 45, (x, y)), 'B', 1.3, .56, .7)
@forme('sceptre')
def _(d):
    manche(d, a=(3.6, 28.4), b=(21, 11), w=1.4); A = lambda p: rot(p, 45, (22.6, 9.4)); d.vol(A(ell(0, 10, 2.2, 1.4)), 'B', 1.3, .6, .7); d.vol(ell(4, 28, 2), 'B', 1.8, .6, .7)
    for s in (1, -1): d.vol(A([(s * x, y) for x, y in ((0, 6), (5.4, 4), (7.4, -2), (5, -8), (4.4, -2), (2.4, 1.6))]), 'B', 1.7, .58, .7)
    d.vol(A(ell(0, -2.4, 4.2)), 'A', 4, .66, .8); d.eclat(22, 8)
@forme('midas')
def _(d):
    manche(d, a=(3.6, 28.4), b=(21, 11), m='A', w=1.7); A = lambda p: rot(p, 45, (21.6, 10.4))
    for y in (8, 14): d.vol(A([(-2.8, y), (2.8, y), (2.8, y + 2), (-2.8, y + 2)]), 'A', 1.2, .66, .7)
    d.vol(A([(-6, 4), (-7.4, -3), (-4, -10), (-3.4, -4), (0, -12), (3.4, -4), (4, -10), (7.4, -3), (6, 4), (0, 6)]), 'A', 2.4, .6, .9); d.vol(A([(0, -4.6), (2.4, -1), (0, 2.6), (-2.4, -1)]), 'B', 2, .66, .8); d.eclat(27, 6)
@forme('vide')
def _(d):
    manche(d, a=(3.4, 28.6), b=(21, 11), m='B', w=1.6); A = lambda p: rot(p, 45, (21.6, 10.4))
    for y in (6.6, 12): d.plat(A([(-2.4, y), (2.4, y), (2.4, y + 1.4), (-2.4, y + 1.4)]), 'A', .7)
    d.vol(A([(-3, 4), (-8, 1), (-6.4, -5), (-2.6, -4), (0, -12), (2.6, -4), (6.4, -5), (8, 1), (3, 4)]), 'B', 2.2, .56, .85); d.vol(A([(0, -8.4), (2.2, -2), (0, 2.6), (-2.2, -2)]), 'A', 1.8, .7, .8); d.vol(ell(4, 28, 2.3), 'A', 2, .62, .8)
@forme('perceuse')
def _(d):
    A = lambda p: rot(p, 45, (15, 17)); d.plat(A([(-4, 0), (0, -20), (0, 0)]), 'C', .5, (0, 0), True); d.plat(A([(-4, 0), (0, -20), (4, 0)]), 'S', .62, (-.1, 0), True)
    for y in (-3, -7, -11): d.plat(A([(-4 - y * .2, y - 1), (4 + y * .2, y + 1), (4 + y * .2, y + 2.2), (-4 - y * .2, y + .2)]), 'S', .25)
    d.vol(A([(-5.4, -1), (5.4, -1), (6, 3), (5, 10), (-5, 10), (-6, 3)]), 'A', 3, .6, .8); d.vol(A(ell(0, 4.6, 2.8)), 'B', 2.6, .66, .8); d.vol(A([(-2, 9.6), (2, 9.6), (2, 15), (-2, 15)]), 'K', 1.8, .6, .7)
@forme('gantelet')
def _(d):
    d.vol([(9, 21), (23, 21), (24.6, 30), (7.4, 30)], 'C', 3, .56, .8); d.vol([(8, 13), (24, 13), (25, 22), (7.6, 22.6)], 'A', 4, .58, .8); d.vol([(3, 14), (8.6, 12), (9.6, 20), (5.6, 21)], 'A', 2, .5, .7)
    for k in range(4): d.vol([(7.6 + k * 4.2, 3.6 + abs(k - 1.4) * .9), (11.4 + k * 4.2, 3.6 + abs(k - 1.4) * .9), (11.6 + k * 4.2, 14), (7.4 + k * 4.2, 14)], 'A', 1.8, .62, .8); d.vol(ell(9.6 + k * 4.2, 14.4, 1.5), 'B', 1.4, .68, .8)

# ---- Armures ----
CORPS = [(9, 5.6), (12.5, 4.6), (13.5, 8), (16, 9.4), (18.5, 8), (19.5, 4.6), (23, 5.6), (24.6, 14), (23.4, 20), (24, 28.6), (16, 30.2), (8, 28.6), (8.6, 20), (7.4, 14)]
def epaules(d, m='A', b='B'):
    for q, t in ((lambda p: p, .62), (sym, .48)): d.vol(q([(9, 4.6), (4, 6.4), (1.4, 12.6), (2.4, 18.6), (7.6, 18.4), (9.8, 13), (11, 6.4)]), m, 3, t, .8); d.plat(q([(2.1, 15.4), (8.6, 15), (8, 17.2), (2.4, 17.4)]), b, t)
@forme('plastron')
def _(d):
    d.vol(CORPS, 'A', 3.4, .58, .8, .3); d.plat([(12.8, 5.4), (16, 9), (19.2, 5.4), (20.4, 6), (16, 11.2), (11.6, 6)], 'B', .62, (-.04, 0)); epaules(d)
    d.plat([(15.5, 11.4), (16.5, 11.4), (16.5, 24), (15.5, 24)], 'A', .3); d.vol([(9, 14), (14.6, 15.4), (14.6, 19.4), (9.6, 18.6)], 'A', 2, .68, .7); d.vol([(23, 14), (17.4, 15.4), (17.4, 19.4), (22.4, 18.6)], 'A', 2, .54, .7)
    d.vol([(8.2, 23.6), (16, 25), (23.8, 23.6), (24, 27), (16, 28.4), (8, 27)], 'B', 1.6, .58, .7); d.vol([(14.2, 24), (17.8, 24), (17.8, 28.6), (14.2, 28.6)], 'B', 1.5, .8, .6)
@forme('ecailles')
def _(d):
    d.vol(CORPS, 'A', 3.2, .6, .8, .3); d.vol([(12.2, 11), (16, 12.6), (19.8, 11), (20.4, 18), (19, 28), (16, 29.4), (13, 28), (11.6, 18)], 'B', 2, .66, .6, .2)
    for y in (16.6, 20.6, 24.6): d.plat([(11.9, y - 1), (16, y + .6), (20.1, y - 1), (20.1, y), (16, y + 1.6), (11.9, y)], 'B', .28)
    for q, t in ((lambda p: p, .64), (sym, .5)):
        d.vol(q([(8.6, 5), (3.6, 7), (1.2, 13), (2, 19), (7.4, 18.6), (9.6, 13), (10.6, 7)]), 'A', 3, t, .8); d.plat(q([(2, 14.6), (8.6, 14.2), (8.2, 15.3), (1.9, 15.8)]), 'M', .4)
        d.vol(q([(8.8, 6.4), (5.6, 5.8), (2.6, .8), (7, 2.6), (10.2, 4.6)]), 'B', 1.6, .66, .7); d.plat(q([(8.3, 24.4), (12.6, 26), (12.8, 28.9), (8, 27.6)]), 'M', .5)
    d.vol([(16, 10.6), (18.6, 13.4), (16, 17), (13.4, 13.4)], 'C', 2, .66, .8)
@forme('casque')
def _(d):
    d.vol([(9, 27), (4.6, 24), (3.6, 14), (6.6, 7), (12, 3.6), (20, 3.6), (25.4, 7), (28.4, 14), (27.4, 24), (23, 27), (21.6, 17), (10.4, 17)], 'A', 4.4, .6, .85, .2)
    d.plat([(9.6, 17.6), (22.4, 17.6), (22, 25), (18, 21), (14, 21), (10, 25)], 'K', .1); d.vol([(3.6, 13.6), (28.4, 13.6), (28.2, 18), (3.8, 18)], 'B', 1.9, .6, .7); d.vol([(14.4, 2.4), (17.6, 2.4), (18, 23), (16, 25.4), (14, 23)], 'A', 1.6, .74, .7)
@forme('jambieres')
def _(d):
    d.vol([(7, 5), (25, 5), (26.4, 17), (26, 29.6), (18.6, 29.6), (17.6, 17), (16, 14.4), (14.4, 17), (13.4, 29.6), (6, 29.6), (5.6, 17)], 'A', 3, .58, .85, .2)
    for q, t in ((lambda p: p, .68), (sym, .54)): d.vol(q([(7, 16.6), (13, 16.6), (12.6, 22), (9.8, 23.6), (7, 22)]), 'A', 2, t, .8); d.vol(q([(5.8, 26), (13.6, 26), (13.4, 29.8), (5.8, 29.8)]), 'B', 1.6, t - .04, .7)
    d.vol([(6.8, 3), (25.2, 3), (25.6, 8), (6.4, 8)], 'B', 1.9, .6, .7); d.vol([(13.6, 2.6), (18.4, 2.6), (18.4, 8.6), (13.6, 8.6)], 'B', 1.6, .82, .7)
@forme('bottes')
def _(d):
    for x, t in ((0, .6), (14.6, .54)):
        q = lambda p: [(a + x, b) for a, b in p]
        d.vol(q([(4.4, 8), (13, 8), (13, 18.6), (15.6, 21), (15.6, 26.4), (2, 26.4), (2, 21.6), (4.8, 18.6)]), 'A', 3, t, .85, .2); d.vol(q([(1.4, 24.6), (16.2, 24.6), (16.2, 28.2), (1.4, 28.2)]), 'B', 1.6, t, .7); d.vol(q([(3.6, 6.4), (13.8, 6.4), (13.8, 10.4), (3.6, 10.4)]), 'B', 1.7, t + .06, .7); d.plat(q([(6, 13), (11.6, 13), (11.6, 14.2), (6, 14.2)]), 'A', .3)
@forme('masque')
def _(d):
    d.vol([(16, 29.4), (8.4, 25), (4.2, 16), (4.4, 6.4), (10, 3.8), (16, 5), (22, 3.8), (27.6, 6.4), (27.8, 16), (23.6, 25)], 'A', 4.4, .6, .85, .2)
    for q in (lambda p: p, sym): d.plat(q([(7, 11.6), (13.4, 13.8), (12.6, 17.4), (8.4, 16.6)]), 'K', .1); d.plat(q([(8.6, 13), (10.4, 13.8), (10.2, 15.8), (8.8, 15.4)]), 'B', .85)
    d.vol([(16, 13), (18, 20.4), (16, 21.8), (14, 20.4)], 'A', 1.5, .72, .7); d.plat([(11, 23.4), (21, 23.4), (18.6, 26), (13.4, 26)], 'B', .5); d.vol([(16, 4.4), (18.2, 7.6), (16, 11), (13.8, 7.6)], 'B', 1.8, .66, .8)
@forme('gants')
def _(d):
    for x, y, t in ((0, 0, .62), (13.6, 4, .54)):
        q = lambda p: [(a + x, b + y) for a, b in p]
        d.vol(q([(5.4, 12), (5, 4.6), (7.4, 4), (8.4, 9), (8.8, 2.8), (11.4, 2.8), (11.6, 9), (12.8, 4), (15, 4.8), (14.8, 14), (14, 20), (6, 20), (1.6, 14.4), (3, 12)]), 'A', 2.2, t, .8); d.vol(q([(5, 18.6), (15, 18.6), (15.6, 24.4), (4.6, 24.4)]), 'B', 2, t, .7)
@forme('cape')
def _(d):
    d.vol([(9, 4), (23, 4), (27.6, 17), (30, 29), (25.4, 27.2), (21, 30), (16, 27.4), (11, 30), (6.6, 27.2), (2, 29), (4.4, 17)], 'A', 4, .58, .8, .25)
    for a, b in ((12, 9.6), (16, 16.4), (20, 22.6)): d.plat([(a, 8), (a + 1, 8), (b + 1, 27), (b - .4, 27)], 'A', .28)
    d.vol([(7.4, 4), (16, 7.6), (24.6, 4), (25.6, 8), (16, 12), (6.4, 8)], 'B', 2, .6, .7); d.vol(ell(16, 8.4, 2.4), 'Y', 2.2, .7, .8)

# ---- Bijoux ----
@forme('talisman')
def _(d):
    d.plat(trait(bez([(6, 1), (8, 10), (16, 13)]), .8), 'S', .6); d.plat(trait(bez([(26, 1), (24, 10), (16, 13)]), .8), 'S', .45); d.vol(ell(16, 11.4, 2), 'A', 1.8, .7, .8)
    d.vol(ell(16, 20.6, 9.6), 'A', 2.6, .6, .9); d.vol(ell(16, 20.6, 6.4), 'B', 5, .58, .75); d.plat([(16, 15.8), (19.4, 20.6), (16, 25.4), (12.6, 20.6)], 'B', .82, (-.05, -.05)); d.eclat(12, 17, 1)
@forme('anneau')
def _(d):
    a = ell(16, 20, 10.4, 9.6); m = d.masque(a) & ~d.masque(ell(16, 20.4, 6.8, 6.2)); d.vol(m, 'A', 1.9, .6, .95); d.vol([(10.4, 11), (21.6, 11), (19.4, 14), (12.6, 14)], 'A', 1.5, .66, .7)
    d.plat([(11, 6), (16, 1.6), (21, 6), (16, 12.4)], 'B', .1, bord=True)
    for p, t in (([(11, 6), (16, 1.6), (16, 6)], .92), ([(16, 1.6), (21, 6), (16, 6)], .7), ([(11, 6), (16, 6), (16, 12.4)], .6), ([(16, 6), (21, 6), (16, 12.4)], .38)): d.plat(p, 'B', t)
@forme('artefact')
def _(d):
    t, g, r = iso(16, 9.6, 13, 14.2); d.plat(t(0, 0, 1, 1), 'A', .88, bord=True); d.plat(g(0, 0, 1, 1), 'A', .64, (0, -.014), True); d.plat(r(0, 0, 1, 1), 'A', .42, (0, -.012), True)
    d.plat(t(.16, .16, .84, .84), 'K', .4); d.plat(t(.3, .3, .7, .7), 'A', .95)
    for F, a in ((g, .3), (r, .15)):
        d.plat(F(.17, .17, .83, .83), 'K', a); d.plat(F(.4, 0, .6, 1), 'A', .76 if F is g else .5); d.plat(F(0, .4, 1, .6), 'A', .76 if F is g else .5)
        for e, m, q in ((.34, 'K', .05), (.24, 'B', .8 if F is g else .6)): d.plat([F(.5, .5 - e, .5, .5)[0], F(.5 + e, .5, .5, .5)[0], F(.5, .5 + e, .5, .5)[0], F(.5 - e, .5, .5, .5)[0]], m, q, (-.06, -.06))
@forme('collier')
def _(d):
    p = bez([(5, 2), (2, 20), (30, 20), (27, 2)]); d.vol(trait(p, 1.1), 'A', 1.2, .62, .9)
    for i in range(3, 39, 5): d.vol(ell(*p[i], 1.7), 'A', 1.5, .66, .85)
    d.vol([(16, 13.4), (22, 19.4), (16, 30), (10, 19.4)], 'A', 1.8, .56, .8); d.plat([(16, 15.6), (20, 19.6), (16, 27), (12, 19.6)], 'B', .6, bord=True); d.plat([(16, 15.6), (12, 19.6), (16, 20.4)], 'B', .92); d.plat([(16, 20.4), (20, 19.6), (16, 27)], 'B', .4)
@forme('ceinture')
def _(d):
    d.vol([(0.6, 12), (31.4, 12), (31.4, 21.4), (.6, 21.4)], 'A', 2.6, .58, .8, .3); d.plat([(1.6, 14), (30.4, 14), (30.4, 14.8), (1.6, 14.8)], 'A', .85); d.plat([(1.6, 18.8), (30.4, 18.8), (30.4, 19.6), (1.6, 19.6)], 'A', .3)
    for x in (4, 26.6): d.vol(ell(x, 16.7, 1.4), 'B', 1.3, .7, .8)
    m = d.masque([(8.6, 9), (23.4, 9), (23.4, 24.4), (8.6, 24.4)]) & ~d.masque([(12, 12.6), (20, 12.6), (20, 20.8), (12, 20.8)]); d.vol(m, 'B', 1.7, .64, .85); d.vol([(12.6, 15.6), (24, 15.6), (24, 17.8), (12.6, 17.8)], 'B', 1.1, .8, .6)

# ---- Gemmes ----
def facettes(d, P, T, tons, table, m='A'):
    d.plat(P, m, .05, bord=True)
    for k in range(len(P)): d.plat([P[k], P[(k + 1) % len(P)], T[(k + 1) % len(P)], T[k]], m, tons[k])
    d.plat(T, m, table, (-.02, -.03))
@forme('diamant', 'taille')
def _(d, n):
    D = [(8, 5), (24, 5), (30.4, 12), (16, 29.6), (1.6, 12)]; d.plat(D, 'A', .1, bord=True)
    for p, t in (([(8, 5), (11, 12), (1.6, 12)], .72), ([(8, 5), (16, 5), (11, 12)], .95), ([(16, 5), (21, 12), (11, 12)], .8), ([(16, 5), (24, 5), (21, 12)], .6), ([(24, 5), (30.4, 12), (21, 12)], .44), ([(1.6, 12), (11, 12), (16, 29.6)], .6), ([(21, 12), (30.4, 12), (16, 29.6)], .3)): d.plat(p, 'A', t)
    d.plat([(11, 12), (21, 12), (16, 29.6)], 'A', .7, (-.03, -.02)); d.eclat(7, 8, 2 if n == 'diamant' else 1)
@forme('emeraude')
def _(d): facettes(d, [(12, 2.4), (20, 2.4), (25.4, 9), (25.4, 23), (20, 29.6), (12, 29.6), (6.6, 23), (6.6, 9)], [(13.4, 7.4), (18.6, 7.4), (21, 11), (21, 21), (18.6, 24.6), (13.4, 24.6), (11, 21), (11, 11)], [.9, .6, .42, .25, .25, .4, .68, .95], .62); d.plat([(11, 11), (13.4, 7.4), (17, 7.4), (11, 16)], 'A', .9)
@forme('parfait')
def _(d):
    facettes(d, [(11, 2.4), (21, 2.4), (28, 9.4), (28, 22.6), (21, 29.6), (11, 29.6), (4, 22.6), (4, 9.4)], [(13, 8), (19, 8), (22.4, 11.6), (22.4, 20.4), (19, 24), (13, 24), (9.6, 20.4), (9.6, 11.6)], [.84, .62, .44, .28, .25, .4, .56, .93], .64)
    d.plat([(9.6, 11.6), (13, 8), (17.4, 8), (9.6, 17.4)], 'A', .9); d.plat([(22.4, 16.4), (22.4, 20.4), (19, 24), (15.4, 24)], 'A', .48); d.eclat(8, 7, 2); d.eclat(24, 25, 1)
@forme('pur')
def _(d): facettes(d, [(16, 2.6), (27, 9), (27, 23), (16, 29.4), (5, 23), (5, 9)], [(16, 8.6), (21.6, 12), (21.6, 20), (16, 23.4), (10.4, 20), (10.4, 12)], [.66, .42, .26, .36, .6, .93], .68); d.eclat(9, 9, 1)
@forme('eclat')
def _(d):
    P = [(21, 2), (26.6, 8), (18, 25), (9.4, 30), (6.4, 23.4)]; d.plat(P, 'A', .05, bord=True)
    for p, t in (([(21, 2), (6.4, 23.4), (13.4, 21)], .84), ([(21, 2), (13.4, 21), (20, 10)], .95), ([(21, 2), (26.6, 8), (20, 10)], .62), ([(20, 10), (26.6, 8), (18, 25), (13.4, 21)], .44), ([(13.4, 21), (18, 25), (9.4, 30)], .28), ([(13.4, 21), (6.4, 23.4), (9.4, 30)], .6)): d.plat(p, 'A', t)
@forme('brut')
def _(d):
    P = [(10, 5), (20, 3.6), (28.4, 11), (29, 21), (21, 28), (9, 27.4), (3, 19), (4.4, 10)]; c = (15, 14); d.plat(P, 'A', .05, bord=True)
    for k, t in enumerate((.92, .66, .44, .28, .3, .46, .6, .8)): d.plat([P[k], P[(k + 1) % 8], c], 'A', t)
    d.plat([(10, 9.6), (18, 8.6), (21.6, 15), (16, 20), (9.6, 17.4)], 'A', .7, (-.02, -.03)); d.plat([(10, 9.6), (15, 9), (10, 14.4)], 'A', .9)
def pointe(d, x, y, l, h, a=0, m='A'):
    A = lambda p: rot(p, a, (x, y)); d.plat(A([(-l, 0), (-l, -h + l * 1.6), (0, -h), (l, -h + l * 1.6), (l, 0)]), m, .05, bord=True); d.plat(A([(-l, 0), (-l, -h + l * 1.6), (0, -h), (-.3, 0)]), m, .82, (0, -.012)); d.plat(A([(l, 0), (l, -h + l * 1.6), (0, -h), (-.3, 0)]), m, .48, (0, -.012))
@forme('cristaux')
def _(d):
    pointe(d, 9, 26, 2.8, 14, -24); pointe(d, 23.4, 26, 3, 16, 22); pointe(d, 15.4, 28, 4, 26, -2); pointe(d, 20.4, 29, 2.6, 12, 12); pointe(d, 10.6, 29, 2.6, 10, -12); d.eclat(14, 8, 1)
@forme('quartz')
def _(d): pointe(d, 9.4, 26, 3, 16, -16); pointe(d, 17, 28.6, 4.2, 27, 10); pointe(d, 24, 28.6, 2.6, 12, 24)
@forme('etoile')
def _(d):
    P = [(16 + (14.6 if k % 2 == 0 else 6.2) * math.sin(math.pi * k / 5), 17 - (14.6 if k % 2 == 0 else 6.2) * math.cos(math.pi * k / 5)) for k in range(10)]; d.plat(P, 'A', .05, bord=True)
    for k in range(10): d.plat([P[k], P[(k + 1) % 10], (16, 17)], 'A', .5 + .4 * math.cos(math.pi * (k * 36 + 18 + 50) / 180) * (1 if k % 2 else .9) + (.12 if k % 2 else -.05))
    d.vol(ell(16, 17, 2.6), 'A', 2.4, .86, .5)
@forme('coeur')
def _(d): d.vol([(16, 29)] + bez([(16, 29), (-6, 13), (6, -3), (16, 8.4)]) + bez([(16, 8.4), (26, -3), (38, 13), (16, 29)]), 'A', 6, .6, .95); d.plat(ell(9.6, 9.6, 2.4, 1.7), 'A', .93); d.plat(ell(7.4, 13.6, .9), 'A', .93)

# ---- Matières ----
@forme('lingot', 'briquette')
def _(d, n):
    BL, BR, FR, FL, l, f1, f2 = (8.4, 11.4), (23.2, 5.6), (27.4, 11), (12, 17.2), (1.8, 17.6), (9.4, 27.4), (30.6, 19); d.plat([l, BL, BR, FR, f2, f1], 'A', .05, bord=True)
    d.plat([BL, FL, f1, l], 'A', .62, (0, -.014)); d.plat([FL, FR, f2, f1], 'A', .42, (-.012, -.012)); d.plat([BL, BR, FR, FL], 'A', .8, (-.01, -.01))
    c = lambda t, u: tuple((BL[k] * (1 - t) + BR[k] * t) * (1 - u) + (FL[k] * (1 - t) + FR[k] * t) * u for k in (0, 1))
    if n == 'lingot': d.plat([c(.14, .22), c(.86, .22), c(.86, .78), c(.14, .78)], 'A', .6); d.plat([c(.14, .22), c(.86, .22), c(.86, .44), c(.14, .44)], 'A', .42)
    d.plat(trait([FL, FR], .5), 'A', .95); d.plat(trait([FL, f1], .4), 'A', .85)
@forme('pepite')
def _(d): d.vol([(6, 19), (9, 11), (16, 7), (22, 9), (26.6, 15), (24, 23), (16, 26), (8.6, 24.6)], 'A', 5, .6, .9); d.vol([(9, 16), (12, 10.6), (17.6, 9.4), (19, 14), (14, 18.6)], 'A', 3, .74, .7); d.vol([(18, 17), (23.6, 15.6), (23, 21), (17.6, 23)], 'A', 2, .54, .8); d.eclat(12, 12, 1)
@forme('charbon')
def _(d):
    P = [(8, 8), (17, 4.6), (26, 8.6), (29, 17), (24, 26), (13, 27.6), (4.4, 22), (3.6, 14)]; d.plat(P, 'A', .05, bord=True); c, e = (12.6, 14.6), (20, 18)
    for p, t in (([P[0], P[1], c], .82), ([P[1], e, c], .66), ([P[1], P[2], e], .52), ([P[2], P[3], e], .38), ([P[3], P[4], e], .26), ([P[4], P[5], e], .3), ([P[5], c, e], .5), ([P[5], P[6], c], .4), ([P[6], P[7], c], .58), ([P[7], P[0], c], .74)): d.plat(p, 'A', t)
@forme('poudre')
def _(d):
    d.vol([(2, 26.6), (6, 21), (10.4, 15), (15.6, 9.4), (20.6, 14), (25.6, 20.4), (30, 26.6), (24, 28.6), (8, 28.6)], 'A', 6, .6, .85, .3)
    for i, (x, y) in enumerate(((11, 20), (17, 16), (21, 22), (14, 25), (24.6, 25.4), (7, 25))): d.plat(ell(x, y, 1), 'A', .9 if i % 2 else .3)
    for x, y in ((6, 13), (24.6, 9.6), (11, 6.6)): d.plat(ell(x, y, 1.1), 'A', .62)
@forme('tas')
def _(d):
    for x, y, r in ((9, 21, 4.6), (22, 22, 4.8), (15.6, 24, 4.4), (12.6, 15.6, 4.2), (20, 14.6, 4), (15.6, 19, 4.2)): d.vol([(x + r * (1 + .16 * math.sin(k * 2.3 + x)) * math.cos(k * .7854), y + r * .92 * math.sin(k * .7854)) for k in range(8)], 'A', 3.2, .62, .9)
    for x, y in ((4.6, 13.6), (27, 11), (17, 6.6)): d.vol(ell(x, y, 1.6), 'A', 1.5, .64, .8)
@forme('silex')
def _(d):
    P = [(20.6, 2.6), (26, 10), (22.6, 20), (15, 29.4), (7.4, 26), (9, 14.6)]; d.plat(P, 'A', .05, bord=True)
    for p, t in (([P[0], P[5], (15, 17)], .8), ([P[0], P[1], (15, 17)], .54), ([P[1], P[2], (15, 17)], .36), ([P[2], P[3], (15, 17)], .28), ([P[3], P[4], (15, 17)], .46), ([P[4], P[5], (15, 17)], .66)): d.plat(p, 'A', t)
@forme('alveole')
def _(d):
    r = 5.3; w = r * math.sqrt(3); hexa = lambda x, y, q: [(x + q * math.cos(math.radians(60 * k + 30)), y + q * math.sin(math.radians(60 * k + 30))) for k in range(6)]
    c = [(16 - w / 2, 7.2), (16 + w / 2, 7.2), (16 - w, 15.2), (16, 15.2), (16 + w, 15.2), (16 - w / 2, 23.2), (16 + w / 2, 23.2)]; m = np.zeros((N, N), bool)
    for x, y in c: m |= d.masque(hexa(x, y, r + .5))
    d.vol(m, 'A', 1.6, .72, .7)
    for k, (x, y) in enumerate(c): d.plat(hexa(x, y, r - 1.7), 'A' if k == 3 else 'B', (.52, .4, .46, .9, .36, .22, .4)[k], (.04, .06)); d.plat([(x - 2.6, y - 1.6), (x, y - 3.1), (x, y - 2), (x - 2.6, y - .4)], 'B', .1 if k != 3 else .5)
    d.vol(trait([(20.6, 24), (20.8, 27.4), (20.8, 29.4)], lambda t: 1.3 + .7 * t), 'A', 1.8, .7, .7)
@forme('cuir')
def _(d): d.vol([(5, 6), (10, 8), (16, 7), (22, 8), (27, 5), (28.6, 10), (25, 15), (25.4, 20), (29, 26), (23, 27.4), (19, 24.6), (13, 24.6), (9, 28), (3.4, 25.4), (6.6, 19), (6.4, 14), (3, 10)], 'A', 3, .58, .85, .2); d.plat(trait(bez([(9.6, 11.6), (16, 14), (22, 11)]), .5), 'A', .34); d.plat(trait([(16, 13), (16, 21.6)], .5), 'A', .4)
@forme('plume', 'kismet')
def _(d, n):
    p = bez([(28.6, 2.6), (18, 5), (9.6, 13), (5, 27)]); d.vol(trait(p, lambda t: .4 + 6.2 * math.sin(math.pi * min(1, t * 1.12)) ** .7 * (1 - t * .45)), 'A', 4, .6, .8)
    for i in range(8, 32, 5): x, y = p[i]; d.plat([(x, y), (x + 5.4, y + .6), (x + 5, y + 1.8)], 'A', .3); d.plat([(x, y), (x - 1, y - 5.6), (x + .4, y - 5)], 'A', .9 if n == 'kismet' else .42)
    d.plat(trait(p[3:] + [(3, 30)], .62), 'B' if n == 'kismet' else 'S', .7)
    if n == 'kismet': d.eclat(26, 5, 1); d.eclat(24, 22, 1)
@forme('os')
def _(d):
    m = d.masque(trait([(8.6, 23.4), (23.4, 8.6)], 2.4))
    for x, y in ((5.6, 22), (10, 26.4), (22, 5.6), (26.4, 10)): m |= d.masque(ell(x, y, 3.6))
    d.vol(m, 'A', 3, .6, .9)
@forme('dent')
def _(d): d.vol(bez([(4, 9), (9, 2), (17, 6), (30, 12), (27, 29)]) + bez([(27, 29), (22, 20), (12, 20), (4, 9)]), 'A', 4.4, .62, .9); d.vol([(3, 8), (8, 3.6), (13, 7), (7.4, 14.6)], 'M', 2.4, .5, .7)
@forme('oeuf')
def _(d):
    d.vol([(16 + (10.6 - 1.8 * math.cos(t)) * math.sin(t) * .98, 17 - 13.4 * math.cos(t)) for t in np.linspace(0, 2 * math.pi, 60)], 'A', 8, .6, .8)
    for x, y, r in ((11, 12, 1.6), (19.6, 9.6, 1.2), (21.4, 19, 1.9), (12.6, 22.4, 1.7), (16.6, 16, 1)): d.plat(ell(x, y, r), 'A', .36)
@forme('perle')
def _(d): d.vol(ell(16, 16, 12), 'A', 9, .58, .85); d.vol(ell(16, 16, 8), 'B', 6, .56, .7); d.vol(ell(17, 17, 4.4), 'C', 4, .4, .5); d.plat(ell(11, 10, 2.2, 1.6), 'W', .9)
@forme('boule')
def _(d): d.vol(ell(16, 17, 11.4), 'A', 9, .6, .9); d.plat(ell(11.4, 11.4, 2, 1.5), 'A', .95)
@forme('orbe')
def _(d):
    d.vol([(8, 25), (24, 25), (27, 30), (5, 30)], 'Y', 2, .58, .8); d.vol(ell(16, 14.6, 12.4), 'A', 9, .56, .9); d.plat(trait(bez([(8.6, 19), (15, 23), (23.6, 17)]), .9), 'A', .78); d.plat(trait(bez([(12, 15), (16, 18), (21, 12)]), .7), 'A', .88); d.plat(ell(10.8, 9.4, 2.3, 1.6), 'W', .95); d.vol([(7, 23), (25, 23), (23.6, 26.6), (8.4, 26.6)], 'Y', 1.7, .72, .7)
@forme('oeil', 'invocation')
def _(d, n):
    if n == 'invocation':
        for a in range(30, 390, 60): d.vol(rot([(-2.4, -10.5), (0, -15.6), (2.4, -10.5)], a), 'A', 1.5, .62, .7)
    d.vol(ell(16, 16, 12.4), 'A', 9, .54, .8); d.vol(ell(16, 16, 8.4, 7.6), 'B', 6, .6, .6); d.plat(ell(16, 16, 5.6), 'B', .84, (-.03, -.05))
    d.plat([(16, 8.6), (18.1, 12.6), (18.5, 16), (18.1, 19.4), (16, 23.4), (13.9, 19.4), (13.5, 16), (13.9, 12.6)], 'K', .1); d.plat(ell(11.4, 10.6, 1.9, 1.5), 'W', .95)
@forme('ficelle')
def _(d): d.vol(trait(bez([(25, 3), (34, 16), (2, 8), (4, 18), (6, 28), (30, 18), (20, 29)], 60), 1.25), 'A', 1.2, .68, .8)
@forme('laisse')
def _(d): m = d.masque(ell(20.6, 9, 7, 6.4)) & ~d.masque(ell(20.6, 9, 4, 3.6)); d.vol(m, 'A', 1.5, .62, .9); d.vol(trait(bez([(16, 13), (12, 20), (4, 18), (4.6, 28), (14, 30), (18, 26)]), 1.5), 'A', 1.4, .6, .9); d.vol(ell(15.6, 14.2, 2.4), 'A', 2, .7, .8)
@forme('pelote')
def _(d):
    d.vol(ell(15.6, 15.6, 12), 'A', 9, .58, .85)
    for a, b, c in (((5, 11), (15, 6), (25.6, 11)), ((4.6, 16), (15, 11), (27, 16)), ((6, 21), (16, 17), (26, 21)), ((9, 6.6), (9, 16), (13, 26.6)), ((21, 5.6), (18, 15), (21.6, 26))): d.plat(trait(bez([a, b, c]), .5), 'A', .34)
    d.vol(trait(bez([(24, 24), (30, 27), (26, 30), (20, 29.6)]), 1), 'A', 1, .66, .8)

# ---- Livres et papiers ----
def livre(d):
    d.vol([(6, 27.6), (4.6, 5.6), (7, 3), (25, 3), (25, 24.6), (8, 24.6)], 'A', 2, .58, .8); d.plat([(7.4, 24.4), (26, 24.4), (26, 28.4), (7.4, 28.4)], 'W', .72, (0, .06)); d.plat([(7.4, 26), (26, 26), (26, 26.8), (7.4, 26.8)], 'W', .42)
    d.vol([(5, 25), (5, 29.6), (27.4, 29.6), (27.4, 28), (7.4, 28), (7, 25)], 'A', 1, .45, .6); d.plat([(7.6, 4), (8.8, 4), (8.8, 23.6), (7.6, 23.6)], 'A', .3)
    for q in ((21.4, 3.6, 0), (21.4, 20.6, 1)): d.vol([(q[0], q[1]), (q[0] + 3.4, q[1]), (q[0] + 3.4, q[1] + 3.4), (q[0], q[1] + 3.4)], 'B', 1.2, .66, .7)
@forme('livre')
def _(d): livre(d); d.vol([(11.6, 8.4), (20.4, 8.4), (20.4, 13.4), (11.6, 13.4)], 'B', 1.5, .66, .7)
@forme('enchante')
def _(d): livre(d); d.vol([(16, 6.6), (20.8, 13.6), (16, 20.6), (11.2, 13.6)], 'B', 2, .62, .8); d.plat([(16, 9.8), (18.4, 13.6), (16, 17.4), (13.6, 13.6)], 'B', .95)
@forme('papier')
def _(d):
    d.vol([(8, 3), (21, 3), (26, 8), (26, 29), (8, 29)], 'W', 2, .74, .5); d.plat([(21, 3), (21, 8), (26, 8)], 'W', .42, bord=True)
    for y, x in ((11, 22.6), (14.6, 20), (18.2, 22.6), (21.8, 18)): d.plat([(11, y), (x, y), (x, y + 1.3), (11, y + 1.3)], 'K', .62)
@forme('parchemin')
def _(d):
    d.vol([(6.4, 5), (25.6, 5), (24.6, 16), (25.6, 27), (6.4, 27), (7.4, 16)], 'B', 3, .64, .5)
    for y, x in ((10.4, 21.6), (13.6, 19), (16.8, 21.6)): d.plat([(10.4, y), (x, y), (x, y + 1.2), (10.4, y + 1.2)], 'A', .42)
    for y in (4.6, 27.4): d.vol([(4, y - 2.2), (28, y - 2.2), (28, y + 2.2), (4, y + 2.2)], 'B', 2, .6, .9); d.vol(ell(3.4, y, 1.9), 'A', 1.6, .62, .8); d.vol(ell(28.6, y, 1.9), 'A', 1.6, .5, .8)
    d.vol(ell(19.6, 22, 2.9), 'R', 2.4, .62, .8)
@forme('carte')
def _(d):
    d.vol([(2.6, 5), (11, 3), (20.6, 5.4), (29.4, 3.4), (29.4, 27), (20.6, 29), (11, 26.6), (2.6, 28.6)], 'B', 2, .64, .5); d.plat([(4.8, 7), (11, 5.4), (20.6, 7.8), (27.2, 6), (27.2, 25), (20.6, 26.6), (11, 24.2), (4.8, 26)], 'P', .66)
    d.plat([(6, 9), (11, 8), (15.6, 11), (13, 16), (8, 17), (6, 14)], 'V', .68); d.plat([(18, 17), (24, 14.6), (26.4, 18), (24, 23), (19, 22.6)], 'V', .62); d.plat([(20, 9), (24, 8.6), (23.6, 11), (20.6, 11.4)], 'V', .56)
    for x, t in ((11, .4), (20.6, .55)): d.plat([(x - .5, 4), (x + .5, 4), (x + .5, 28), (x - .5, 28)], 'B', t)
    d.vol(rot([(-3, -.9), (3, -.9), (3, .9), (-3, .9)], 45, (15.6, 17)), 'A', .9, .66, .6); d.vol(rot([(-3, -.9), (3, -.9), (3, .9), (-3, .9)], -45, (15.6, 17)), 'A', .9, .66, .6)
@forme('disque')
def _(d):
    d.vol(ell(16, 16, 13.4), 'K', 2, .6, .7)
    for r, t in ((10.6, .42), (9.4, .64), (7.6, .42)): d.plat(ell(16, 16, r), 'K', t)
    d.plat([(16, 16), (5, 8), (9, 4.6)], 'K', .82); d.plat([(16, 16), (27, 24), (23, 27.4)], 'K', .8); d.vol(ell(16, 16, 5), 'A', 3, .62, .8); d.plat(ell(16, 16, 1.2), 'W', .8)
@forme('etiquette')
def _(d): d.vol([(9, 12), (14, 7), (30, 13), (26.6, 27.6), (9.6, 21.4)], 'B', 2.4, .62, .7); d.plat(ell(13, 13, 1.6), 'K', .2); d.plat(trait([(16, 15.6), (25.6, 19)], .7), 'A', .4); d.plat(trait([(15, 19), (23, 22)], .7), 'A', .4); d.vol(trait(bez([(13, 13), (8, 1), (0, 8), (6, 16)]), .9), 'S', .9, .62, .8)

# ---- Contenants et technique ----
@forme('fiole', 'potion_dieu')
def _(d, n):
    d.vol([(13, 8), (19, 8), (19, 13), (13, 13)], 'W', 2, .66, .7); d.vol(ell(16, 20, 10.4), 'W', 3, .6, .8); m = d.masque(ell(16, 20, 8.6)) & (Y > 16)
    if n == 'potion_dieu':
        for k, c in enumerate('RYVPB'): d.plat(m & (Y > 16 + k * 2.6), c, .66, (-.02, 0))
    else: d.vol(m, 'A', 6, .6, .8); d.plat(m & (Y < 17.4), 'A', .9); d.plat(ell(19.6, 22.6, 1.1), 'A', .92); d.plat(ell(15.6, 25, .9), 'A', .86)
    d.plat([(9.4, 15), (11, 13.6), (11.4, 20), (9.6, 23)], 'W', .95); d.vol([(12, 6), (20, 6), (20, 9), (12, 9)], 'S', 1.4, .62, .8); d.vol([(13, 2), (19, 2), (18.6, 6.6), (13.4, 6.6)], 'M', 1.8, .6, .8)
    if n == 'potion_dieu': d.eclat(25, 8, 2); d.eclat(5, 12, 1)
@forme('sac')
def _(d):
    d.vol([(11, 9.6), (21, 9.6), (27.6, 18), (28.4, 26), (24, 30), (8, 30), (3.6, 26), (4.4, 18)], 'A', 6, .58, .85, .2); d.vol([(9.6, 2.6), (13, 4.4), (16, 2.4), (19, 4.4), (22.4, 2.6), (20.4, 9), (11.6, 9)], 'A', 2, .64, .8); d.vol([(10, 7.6), (22, 7.6), (22, 11), (10, 11)], 'Y', 1.6, .64, .8)
    d.vol([(10.6, 17), (21.4, 17), (21.4, 26), (16, 27.6), (10.6, 26)], 'B', 2, .62, .7); d.plat([(10.6, 17), (21.4, 17), (16, 21.6)], 'B', .8, bord=True); d.vol(ell(16, 21.4, 1.4), 'Y', 1.2, .8, .7)
@forme('seau')
def _(d):
    d.plat(trait(ell(16, 11, 11, 9, 180, 360), .7), 'S', .5); d.vol([(5, 10), (27, 10), (24, 28), (20, 30), (12, 30), (8, 28)], 'S', 5, .56, .85); d.plat([(7, 17), (25.4, 17), (25.2, 18.4), (7.2, 18.4)], 'S', .32); d.vol(ell(16, 10.4, 11.6, 4), 'S', 1.6, .66, .7); d.vol(ell(16, 10.6, 9, 2.7), 'A', 2.4, .62, .6); d.plat(ell(12.6, 10, 2.6, .8), 'A', .92)
@forme('bol')
def _(d):
    d.vol([(2.6, 14), (29.4, 14), (26, 23), (20, 28), (12, 28), (6, 23)], 'M', 5, .58, .85); d.vol(ell(16, 13.6, 13.6, 4.8), 'M', 1.6, .68, .7); d.vol(ell(16, 13.8, 11, 3.3), 'B', 2.4, .6, .6)
    for x, y in ((10.6, 13), (16.6, 14.6), (21.4, 12.8)): d.vol(ell(x, y, 1.9, 1.3), 'C', 1.2, .68, .7)
@forme('puce')
def _(d):
    for k in range(4):
        for a in (0, 90, 180, 270): d.plat(rot([(-9.6 + k * 5.4, -14.6), (-7.4 + k * 5.4, -14.6), (-7.4 + k * 5.4, -9), (-9.6 + k * 5.4, -9)], a), 'Y', .7 if a in (0, 270) else .5)
    d.vol([(4.6, 4.6), (27.4, 4.6), (27.4, 27.4), (4.6, 27.4)], 'A', 2, .58, .8); d.vol([(10, 10), (22, 10), (22, 22), (10, 22)], 'K', 1.8, .62, .7); d.vol([(12.6, 12.6), (19.4, 12.6), (19.4, 19.4), (12.6, 19.4)], 'B', 2, .7, .7)
    for p in ([(7, 7), (7, 12), (10, 15)], [(25, 7), (20, 7), (18, 10)], [(25, 25), (25, 20), (22, 18)], [(7, 25), (12, 25), (14, 22)]): d.plat(trait(p, .45), 'A', .9)
@forme('engrenage')
def _(d):
    P = []
    for k in range(8):
        for a, r in ((-15, 10.6), (-10, 14.6), (10, 14.6), (15, 10.6)): t = math.radians(k * 45 + a); P.append((16 + r * math.cos(t), 16 + r * math.sin(t)))
    d.vol(d.masque(P) & ~d.masque(ell(16, 16, 3)), 'A', 2.4, .58, .9); d.vol(d.masque(ell(16, 16, 7.4)) & ~d.masque(ell(16, 16, 3)), 'B', 1.9, .64, .85)
@forme('batterie')
def _(d): d.vol([(13, 1.6), (19, 1.6), (19, 6), (13, 6)], 'Y', 1.6, .64, .8); d.vol([(7.6, 4.6), (24.4, 4.6), (24.4, 30), (7.6, 30)], 'K', 3, .6, .8); d.vol([(8, 10), (24, 10), (24, 25), (8, 25)], 'A', 5, .64, .8); d.plat([(17.6, 11.4), (12, 18.6), (15.6, 18.6), (14.4, 23.6), (20, 16.4), (16.6, 16.4)], 'W', .95)
@forme('telephone')
def _(d):
    d.vol([(21, 1), (23, 1), (23, 6), (21, 6)], 'K', 1, .66, .8); d.vol([(7.6, 4), (24.4, 4), (24.4, 30), (7.6, 30)], 'A', 2.6, .58, .85); d.vol([(10, 7), (22, 7), (22, 17.6), (10, 17.6)], 'K', 1, .3, .4); d.plat([(10.8, 7.8), (21.2, 7.8), (21.2, 16.8), (10.8, 16.8)], 'P', .66, (-.03, -.03))
    for y in (20.4, 23.4, 26.4):
        for x in (10.4, 14.8, 19.2): d.plat([(x, y), (x + 2.4, y), (x + 2.4, y + 1.8), (x, y + 1.8)], 'B', .85)
@forme('cle')
def _(d):
    d.vol(d.masque(ell(9.4, 9.4, 7)) & ~d.masque(ell(9.4, 9.4, 3)), 'A', 2, .62, .95); d.vol(trait([(14, 14), (28.4, 28.4)], 1.6), 'A', 1.5, .62, .9)
    for x in (21, 25.6): d.vol(rot([(0, -1.4), (5.4, -1.4), (5.4, 1.4), (0, 1.4)], -45, (x, x)), 'A', 1.3, .6, .8)
@forme('boussole')
def _(d): d.vol(ell(16, 16, 13), 'A', 2.6, .6, .95); d.plat(ell(16, 16, 9.8), 'W', .72, (.02, .02), True); d.plat([(22.6, 9.4), (17.8, 17.8), (14.2, 14.2)], 'R', .62, bord=True); d.plat([(9.4, 22.6), (17.8, 17.8), (14.2, 14.2)], 'K', .66, bord=True); d.vol(ell(16, 16, 1.5), 'Y', 1.3, .8, .6)
@forme('montre')
def _(d): d.vol(ell(16, 4, 3), 'A', 1.6, .6, .8); d.vol(ell(16, 17.6, 12.6), 'A', 2.6, .62, .95); d.plat(ell(16, 17.6, 9.4), 'B', .68, bord=True); d.plat(d.masque(ell(16, 17.6, 9.4)) & (Y > 17.6), 'C', .56); d.vol(ell(12, 14, 2.3), 'Y', 2, .8, .5); d.plat(ell(20, 21, 1.6), 'W', .85); d.plat(trait([(16, 17.6), (16, 11)], .6), 'K', .2); d.plat(trait([(16, 17.6), (20.6, 19)], .6), 'K', .2)
@forme('chalumeau')
def _(d):
    d.vol([(16, 30)] + bez([(16, 30), (2, 28), (5, 17), (12, 11), (13, 2)]) + bez([(13, 2), (22, 6), (20, 12), (22.4, 14), (24, 11), (32, 26), (16, 30)]), 'A', 5, .6, .7, -.2); d.vol([(16, 28.4)] + bez([(16, 28.4), (6, 26), (12, 18), (15, 12)]) + bez([(15, 12), (22, 18), (26, 26), (16, 28.4)]), 'B', 4, .66, .5); d.plat(ell(16, 24.6, 3, 3.6), 'W', .92)
@forme('des')
def _(d):
    t, g, r = iso(16, 9.6, 12.6, 13.6); d.plat(t(0, 0, 1, 1), 'A', .88, bord=True); d.plat(g(0, 0, 1, 1), 'A', .64, bord=True); d.plat(r(0, 0, 1, 1), 'A', .42, bord=True)
    for F, l in ((t, ((.5, .5),)), (g, ((.25, .25), (.75, .75), (.5, .5))), (r, ((.25, .25), (.75, .75), (.25, .75), (.75, .25)))):
        for u, v in l: d.plat(F(u - .1, v - .1, u + .1, v + .1), 'K', .1)

# ---- Nourriture et plantes ----
@forme('pomme')
def _(d): d.vol([(16, 9.6)] + bez([(16, 9.6), (24, 4), (32, 12), (28, 28), (20, 30.6), (16, 28.6)]) + bez([(16, 28.6), (12, 30.6), (4, 28), (0, 12), (8, 4), (16, 9.6)]), 'A', 7, .6, .9); d.plat(ell(10, 14, 2, 2.8), 'A', .93); d.vol(trait(bez([(16, 10.4), (15.6, 6), (18, 2)]), 1), 'M', 1, .5, .8); d.vol([(17, 7), (20, 3), (26, 2.6), (23, 7)], 'V', 1.8, .64, .8)
@forme('pain')
def _(d):
    d.vol(trait([(8, 23.6), (24, 8.4)], lambda t: 6 + 1.6 * math.sin(math.pi * t)), 'A', 6, .6, .9); d.vol(ell(8.4, 23, 5.6), 'A', 5, .54, .7, bord=False)
    for t in (.12, .42, .72): x, y = 8 + 16 * t, 23.6 - 15.2 * t; d.plat(trait(bez([(x - 4, y - 3), (x + 1, y - 2), (x + 3, y + 3)]), .9), 'B', .4); d.plat(trait(bez([(x - 3.4, y - 4), (x + 2, y - 3), (x + 4, y + 2)]), .5), 'A', .93)
@forme('carotte')
def _(d):
    for a, b in (((22, 9), (20, 1)), ((23, 9), (26, 1.6)), ((23.4, 9.6), (30.6, 5.6))): d.vol(trait([a, b], lambda t: 1.6 - .9 * t), 'V', 1.4, .62, .9)
    d.vol([(18, 7.6), (24.6, 13.6), (19, 21), (10, 27.4), (2.6, 29.6), (5, 22), (11, 13)], 'A', 5, .62, .9)
    for x, y in ((17.6, 14), (13, 17), (10.6, 22.6), (16, 20)): d.plat(trait([(x - 1.8, y - 1.4), (x + 1.2, y + 1.2)], .5), 'B', .45)
@forme('patate')
def _(d):
    d.vol(bez([(6, 20), (4, 8), (17, 3), (30, 5), (30, 16)]) + bez([(30, 16), (29, 27), (17, 30), (7, 30), (6, 20)]), 'A', 7, .6, .9)
    for x, y in ((13, 13), (22, 12), (18, 20), (11.6, 21.6), (24, 18.6)): d.plat(ell(x, y, 1.3, .9), 'B', .4)
@forme('piment')
def _(d):
    p = bez([(21, 9), (27, 17), (20, 27), (9, 29), (2.4, 27.6)]); d.vol(trait(p, lambda t: 6.2 * (1 - t) ** .62 + .25), 'A', 5, .6, .8); d.plat(trait(bez([(20, 11), (23.4, 18), (17, 25), (8, 27.6)])[4:34], .55), 'A', .4); d.plat(trait(bez([(16.4, 11), (18.4, 17), (14.4, 22)]), .8), 'A', .92)
    d.vol([(13.6, 9.6), (17, 5.6), (22, 4.6), (26.6, 7), (28, 11.4), (24.6, 10), (22.4, 12.6), (20, 9.8), (16.6, 12)], 'V', 2, .6, .8); d.vol(trait(bez([(21.4, 7), (21.4, 3), (25.6, 1.6)]), 1.35), 'V', 1.3, .66, .7)
@forme('tranche')
def _(d):
    d.vol([(28, 3.6)] + bez([(28, 3.6), (34, 20), (22, 32), (4, 27)]), 'V', 2, .6, .8); d.plat([(27.4, 5)] + bez([(27.4, 5), (31, 19), (20, 28.6), (5.6, 25.6)]), 'B', .82); d.plat([(26, 6)] + bez([(26, 6), (28.6, 18), (19, 25.6), (7.4, 24)]), 'A', .66, (-.03, -.03))
    for x, y in ((22, 12.6), (18, 17), (23, 18.4), (13.6, 21.4), (18.4, 22.4)): d.plat(ell(x, y, .8, 1.1), 'K', .2)
@forme('gateau')
def _(d):
    d.vol([(3, 14), (29, 14), (29, 25), (24, 28.6), (8, 28.6), (3, 25)], 'A', 4, .58, .8); d.vol([(3, 20), (29, 20), (29, 22.4), (3, 22.4)], 'B', 1.2, .6, .6); d.vol(ell(16, 11.6, 13.6, 6), 'W', 4, .7, .6)
    d.vol([(2.6, 11.6), (29.4, 11.6), (29.4, 15), (27, 18), (24.6, 15.6), (21.4, 19), (18, 16), (14.6, 19.4), (11, 16), (8, 18.6), (5, 15.6), (2.6, 17)], 'W', 2, .66, .6, bord=False)
    for x, y in ((9, 10), (16, 8), (23, 10), (13, 13), (20, 13.4)): d.vol(ell(x, y, 1.6, 1.4), 'R', 1.3, .66, .8)
@forme('biscuit')
def _(d):
    d.vol(ell(16, 16.4, 13.4, 12.8), 'A', 7, .62, .8)
    for x, y, q in ((10, 10, 2.1), (18, 8.4, 1.7), (23.6, 13.4, 2.1), (14.6, 16.6, 2.3), (8.2, 18.6, 1.6), (20.6, 20.6, 2.2), (13.4, 24, 1.7), (24.8, 20, 1.1)): d.vol(ell(x, y, q, q * .92), 'B', 1.6, .55, .9)
    for x, y in ((13.6, 12.4), (20, 14.6), (17.2, 24.4), (9.6, 14.4)): d.plat(ell(x, y, .8), 'A', .94)
@forme('bonbon')
def _(d):
    d.vol([(9, 13), (2, 8), (1, 15), (3.4, 17), (1, 23), (9, 19)], 'B', 2.4, .6, .8); d.vol([(23, 13), (30, 8), (31, 15), (28.6, 17), (31, 23), (23, 19)], 'B', 2.4, .5, .8); d.vol(ell(16, 16, 8.4), 'A', 6, .6, .9)
    for a in (0, 90, 180, 270): d.plat(rot(trait(bez([(1, 1), (5, 1), (6, 6)]), lambda t: .3 + 1.2 * t), a), 'B', .7, (-.03, -.03))
    d.plat(ell(12.6, 11.6, 1.6, 1.1), 'W', .95)
@forme('viande')
def _(d): d.vol(bez([(4, 20), (2, 6), (16, 2), (31, 4), (30, 16)]) + bez([(30, 16), (29, 28), (16, 30), (6, 30), (4, 20)]), 'C', 4, .6, .7); d.vol(bez([(7, 19), (5, 8), (16, 5), (28, 6), (27, 15)]) + bez([(27, 15), (26, 25), (16, 26), (8, 27), (7, 19)]), 'A', 5, .6, .75, bord=False); d.vol(ell(20.6, 12.4, 3.2, 2.8), 'W', 2.4, .66, .7); d.plat(trait(bez([(10, 20), (14, 12), (16, 10)]), .7), 'B', .7); d.plat(trait(bez([(14, 23), (20, 20), (24, 18)]), .7), 'B', .62)
@forme('poisson')
def _(d):
    d.vol([(9, 16), (1.6, 8), (2.6, 16), (1, 25), (9.6, 19)], 'B', 2.4, .56, .8); d.vol([(12, 9.6), (18, 3.6), (22.6, 9.6)], 'B', 2, .58, .8); d.vol(bez([(7, 17), (13, 3), (27, 7), (30.6, 16)]) + bez([(30.6, 16), (27, 27), (13, 27), (7, 17)]), 'A', 5.4, .6, .85)
    d.plat(bez([(10, 19.6), (18, 23), (29, 18.6)]) + bez([(29, 18.6), (24, 24.6), (15, 24), (10, 19.6)]), 'C', .72, (0, -.03)); d.vol([(16, 18), (22, 18), (16, 23.6)], 'B', 1.5, .6, .7); d.vol(ell(25.4, 13.6, 2), 'W', 1.6, .85, .4); d.plat(ell(25.8, 13.8, 1), 'K', .1)
    for x in (13, 16.6, 20): d.plat(trait(bez([(x, 10.6), (x + 2, 13.4), (x, 16.4)]), .45), 'A', .36)
@forme('champignon')
def _(d):
    d.vol([(12, 16), (20, 16), (21, 27), (19, 30), (13, 30), (11, 27)], 'W', 3.4, .62, .8); d.vol([(2.6, 18)] + bez([(2.6, 18), (3, 2), (29, 2), (29.4, 18)]) + bez([(29.4, 18), (16, 22), (2.6, 18)]), 'A', 7, .6, .85)
    for x, y, r in ((9, 12, 2.4), (17, 7.6, 2.3), (23.4, 13.6, 2.2), (15.6, 15.4, 1.6)): d.vol(ell(x, y, r, r * .86), 'B', 1.8, .68, .6)
@forme('fleur')
def _(d):
    d.vol(trait(bez([(16, 14), (17.4, 22), (15.4, 31)]), 1.1), 'V', 1.1, .6, .8); d.vol(bez([(16, 27), (22, 27), (26, 19)]) + bez([(26, 19), (18, 20), (16, 27)]), 'V', 1.8, .58, .8); d.vol(bez([(16, 28.6), (9, 29), (6, 22)]) + bez([(6, 22), (14, 22), (16, 28.6)]), 'V', 1.8, .64, .8)
    for a in range(0, 360, 72): x, y = 16 + 5.6 * math.sin(math.radians(a)), 10 - 5.6 * math.cos(math.radians(a)); d.vol(ell(x, y, 4), 'A', 3.2, .62, .85)
    d.vol(ell(16, 10, 2.9), 'B', 2.4, .7, .8)
@forme('pousse')
def _(d):
    d.vol(trait(bez([(16, 30.4), (15, 22), (16.6, 13)]), 1.2), 'M', 1.2, .6, .8)
    for p in (((16, 22), (6, 24), (2.4, 13)), ((16, 20), (27, 22), (30, 11)), ((16.4, 15), (6, 13), (9, 2)), ((16.6, 15), (26, 12), (22, 1.6))): a, b, c = p; e = ((a[0] + c[0]) * .8 - b[0] * .6, (a[1] + c[1]) * .8 - b[1] * .6); d.vol(bez([a, b, c]) + bez([c, e, a]), 'A', 2.6, .62, .9); d.plat(trait([((a[0] * 3 + c[0]) / 4, (a[1] * 3 + c[1]) / 4), ((a[0] + c[0] * 3) / 4, (a[1] + c[1] * 3) / 4)], .4), 'A', .34)
@forme('graine')
def _(d):
    for x, y, a in ((9, 9, 20), (21, 7.6, -30), (16, 16, 10), (7.4, 21, -35), (24.6, 18.6, 25), (16.6, 26, -10)): d.vol(rot([(0, -4.4), (2.4, -1), (2.4, 1.8), (0, 3.4), (-2.4, 1.8), (-2.4, -1)], a, (x, y)), 'A', 2, .62, .9)
@forme('verrue')
def _(d):
    for x, y, r in ((8.6, 24, 4.4), (22.6, 25, 4), (15.6, 18.6, 4.8), (24.6, 14, 4.2), (8, 12, 4.4), (16.6, 7, 4)): d.vol(ell(x, y, r), 'A', 3.6, .6, .95); d.plat(ell(x - 1.3, y - 1.5, .9), 'A', .92)
@forme('ble')
def _(d):
    for x0, x1, h in ((14, 6, 6), (18, 26, 5), (16, 16, 2)):
        p = bez([(16, 30.6), (x0, 20), (x1, h + 4)]); d.vol(trait(p, .8), 'A', .8, .5, .7)
        for i in range(16, 41, 5): x, y = p[i]; d.vol(ell(x - 1.6, y - 1, 1.7, 2.2), 'A', 1.5, .68, .8); d.vol(ell(x + 1.6, y - 1, 1.7, 2.2), 'A', 1.5, .52, .8)
        d.vol(ell(x1, h + 1, 1.5, 2.6), 'A', 1.4, .7, .8)
    d.vol([(12.6, 23), (19.4, 23), (19.4, 25.6), (12.6, 25.6)], 'R', 1.2, .62, .7)
@forme('larme')
def _(d): d.vol([(16, 2)] + bez([(16, 2), (20, 11), (27, 17), (26, 30), (16, 30)]) + bez([(16, 30), (6, 30), (5, 17), (12, 11), (16, 2)]), 'A', 6, .62, .9); d.plat(ell(11.6, 19.6, 1.7, 2.6), 'W', .95)
@forme('roseau')
def _(d):
    for x, y, t in ((7.6, 6, .6), (24.4, 9, .5), (16, 2, .64)):
        d.vol([(x - 2.4, y), (x + 2.4, y), (x + 2.4, 30), (x - 2.4, 30)], 'A', 2.3, t, .9)
        for k in range(int(y) + 5, 29, 7): d.plat([(x - 2.6, k), (x + 2.6, k), (x + 2.6, k + 1.2), (x - 2.6, k + 1.2)], 'A', .22)
    d.vol(bez([(16, 14), (22, 11), (23, 4)]) + bez([(23, 4), (18, 6), (16, 14)]), 'A', 1.6, .7, .8); d.vol(bez([(16, 21), (10, 18), (11, 11)]) + bez([(11, 11), (15, 14), (16, 21)]), 'A', 1.6, .66, .8)
@forme('patte')
def _(d):
    d.vol([(12, 2), (22, 2), (23, 14), (20.6, 20), (10, 20), (11, 12)], 'A', 4, .6, .85); d.vol(ell(15, 24, 10.6, 6), 'A', 5, .6, .85, bord=False)
    for x in (8, 14, 20): d.vol([(x - 1.6, 26), (x + 1.6, 26), (x, 31)], 'W', 1.3, .7, .7)
@forme('portail')
def _(d):
    d.vol([(5, 30)] + bez([(5, 30), (3, -6), (29, -6), (27, 30)]), 'K', 3, .68, .9); m = d.masque([(9, 30)] + bez([(9, 30), (8, 0), (24, 0), (23, 30)])); d.plat(m, 'A', .56, bord=True)
    for r, t in ((7, .4), (5.4, .72), (3.4, .5), (1.8, .95)): d.plat(m & d.masque(ell(16, 18, r, r * 1.35)), 'A', t)
    d.eclat(12, 11, 1); d.eclat(20, 25, 1)
@forme('lanterne_or')
def _(d):
    m = d.masque(ell(16, 5, 4.4, 3.6)) & ~d.masque(ell(16, 5, 2.4, 1.8)); d.vol(m, 'S', 1.2, .6, .8); d.vol([(9, 7), (23, 7), (25, 11), (7, 11)], 'S', 1.8, .6, .8); d.vol([(8.6, 10.6), (23.4, 10.6), (23.4, 26), (8.6, 26)], 'A', 6, .68, .8)
    for x in (8.6, 15.2, 21.8): d.plat([(x, 10.6), (x + 1.6, 10.6), (x + 1.6, 26), (x, 26)], 'S', .3)
    d.plat(ell(16, 18.4, 3.4, 4.2), 'W', .95); d.vol([(7, 25.4), (25, 25.4), (26, 29.6), (6, 29.6)], 'S', 1.8, .56, .8)

@forme('feve')
def _(d): d.vol(bez([(5, 24), (3, 10), (16, 1), (30, 5), (28, 14)]) + bez([(28, 14), (24, 26), (12, 31), (5, 24)]), 'A', 7, .6, .9); d.plat(trait(bez([(9, 23), (14, 18), (17, 14), (24, 8)]), .7), 'A', .3)


# ==== Lot 1 : un dessin par objet connu (demande de Moran, 28 décembre 2026 : « fais-les tous »). Formes tirées du nom et de la description. ====
def rc(a, b, c, e): return [(a, b), (c, b), (c, e), (a, e)]
def hexa(cx, cy, r, a=0): return [(cx + r * math.cos(math.radians(60 * k + a)), cy + r * math.sin(math.radians(60 * k + a))) for k in range(6)]
def etoile(cx, cy, R, r, n=5): return [(cx + (r if k % 2 else R) * math.sin(math.pi * k / n), cy - (r if k % 2 else R) * math.cos(math.pi * k / n)) for k in range(2 * n)]
def anneau(d, cx, cy, R, r, m, w=1.4, base=.6, k=.85, f=1): d.vol(d.masque(ell(cx, cy, R, R * f)) & ~d.masque(ell(cx, cy, r, r * f)), m, w, base, k)

# Donjons, slayers, essences
@forme('essence')
def _(d):
    d.vol(bez([(16, 1.6), (17, 10), (29, 15), (26, 24)]) + bez([(26, 24), (22, 32), (10, 32), (6, 24)]) + bez([(6, 24), (3, 15), (15, 10), (16, 1.6)]), 'A', 7, .52, .9)
    d.plat(trait(bez([(9.6, 22), (12, 13), (24, 16), (20.6, 23)]), lambda t: 1.4 - .7 * t), 'A', .9); d.plat(trait(bez([(20.6, 23), (18, 28), (13, 25), (15.4, 21)]), lambda t: 1 - .4 * t), 'A', .78); d.eclat(16, 9, 1)
@forme('maitre1', 'maitre2', 'maitre3', 'maitre4', 'maitre5')
def _(d, n):
    P, c = etoile(16, 15.4, 15, 6.6), (16, 15.4); d.plat(P, 'A', .05, bord=True)
    for k in range(10): d.plat([P[k], P[(k + 1) % 10], c], 'A', (.55 + .36 * math.cos(math.pi * (k * 36 + 68) / 180)) + (.1 if k % 2 else -.04))
    d.vol(ell(16, 16, 5.2), 'B', 4.6, .6, .8)
    k = int(n[-1])
    for i in range(k): x = 16 + (i - (k - 1) / 2) * 4.4; d.vol([(x, 25.8), (x + 2, 28), (x, 30.4), (x - 2, 28)], 'B', 1.4, .72, .7)
@forme('frag_dragon')
def _(d):
    P = [(7, 6), (15, 2.4), (25, 6), (28.6, 14), (25, 24), (17, 30), (9.6, 26), (4, 15.6)]; d.vol(P, 'A', 3.4, .56, .8)
    for y in range(3):
        for x in range(3 + y % 2):
            cx, cy = 9.4 + x * 6.4 - (y % 2) * 3 + y * .8, 9.4 + y * 6; d.vol([(cx - 2.8, cy - 2), (cx + 2.8, cy - 2), (cx + 2.2, cy + 2), (cx, cy + 4.2), (cx - 2.2, cy + 2)], 'A', 1.7, .66 - .05 * x, .8)
    d.eclat(9, 7, 1)
@forme('visceres')
def _(d):
    for i, (p, w) in enumerate((([(5, 15), (4, 3), (19, 2), (20, 12)], 3.6), ([(20, 12), (21, 21), (7, 14), (8, 23)], 3.6), ([(8, 23), (11, 33), (28, 29), (25, 18)], 3.6), ([(25, 18), (24, 11), (30, 10), (27, 5)], 2.8))): d.vol(trait(bez(p), w), 'A', 2.8, .6 - .03 * i, .9)
    for x, y in ((8, 11), (14, 17.6), (21, 26)): d.plat(ell(x, y, 1.4, .8), 'A', .95)
    d.plat(ell(23, 13, 1.6), 'B', .3); d.plat(ell(12, 26, 1.5), 'B', .3)
@forme('soie')
def _(d):
    d.vol(rc(7, 2.6, 25, 7), 'M', 1.8, .6, .8); d.vol(rc(7, 25, 25, 29.4), 'M', 1.8, .54, .8); d.vol([(9, 6.6), (23, 6.6), (24.6, 16), (23, 25.4), (9, 25.4), (7.4, 16)], 'A', 5, .62, .8)
    for y in range(9, 25, 3): d.plat([(8, y + 1.2), (24, y - .6), (24, y + .3), (8, y + 2.1)], 'A', .34 if y % 2 else .9)
    d.plat(trait(bez([(23, 20), (31, 21), (27, 28), (30, 30.6)]), .55), 'A', .7)
@forme('dent_requin')
def _(d):
    d.vol([(4, 5), (10, 7), (16, 5.6), (22, 7), (28, 5), (27, 12), (22, 14), (16, 13), (10, 14), (5, 12)], 'B', 3, .56, .8); P = [(6.4, 11), (11, 13), (16, 12), (21, 13), (25.6, 11), (22.6, 21), (16.6, 30.6), (9.8, 21)]
    d.plat(P, 'A', .05, bord=True); d.plat([(6.8, 11.6), (16, 12.6), (16.6, 30), (10, 21)], 'A', .86, (0, -.008)); d.plat([(25.2, 11.6), (16, 12.6), (16.6, 30), (22.4, 21)], 'A', .56, (0, -.01))
    for k in range(4): d.plat([(8.4 + k * 1.7, 17 + k * 3), (10 + k * 1.7, 17.4 + k * 3), (9.6 + k * 1.7, 19 + k * 3)], 'A', .3); d.plat([(24 - k * 1.8, 17 + k * 3), (22.4 - k * 1.8, 17.4 + k * 3), (22.8 - k * 1.8, 19 + k * 3)], 'A', .2)
@forme('dents')
def _(d):
    d.vol(bez([(1.6, 8), (8, 2), (24, 2), (30.4, 8)]) + bez([(30.4, 8), (29, 16), (3, 16), (1.6, 8)]), 'B', 3.4, .56, .8)
    for i, (x, h) in enumerate(((5, 9), (10.4, 15), (16, 12), (21.6, 17), (27, 10))): d.vol([(x - 2.7, 10), (x + 2.7, 10), (x + 1.6, 10 + h * .6), (x, 11 + h), (x - 1.6, 10 + h * .6)], 'A', 2, .7 - .03 * i, .8)
@forme('griffe')
def _(d):
    for i, (a, b) in enumerate((((25, 3), 0), ((27, 11), 5), ((26, 20), 10))): d.vol(trait(bez([a, (a[0] - 10, a[1] - 3), (a[0] - 20, a[1] + 2), (a[0] - 21, a[1] + 10)]), lambda t: 3.2 * (1 - t) ** .7 + .2), 'A', 2.6, .66 - .05 * i, .9)
    d.vol([(23, .8), (30, 3), (31, 14), (29.6, 25), (23.6, 24), (24.6, 13)], 'B', 3, .56, .8)
@forme('catalyseur')
def _(d):
    d.vol([(16, 2), (20, 8), (28, 8), (25, 15), (30, 21), (22, 23), (18, 30), (13, 24), (4, 25), (8, 17), (2, 11), (11, 9)], 'B', 2.4, .5, .8); d.vol(ell(16, 16, 7.4), 'A', 6, .6, .9); d.plat(trait(bez([(11, 17), (13, 10), (22, 12), (20, 19)]), .9), 'A', .94); d.eclat(13, 13, 1)
@forme('coeur_vif')
def _(d):
    for p, w, m in (([(13, 10), (10, 6), (12, 3), (10, 1.6)], 2, 'B'), ([(18, 9), (18, 5), (22, 5), (23, 1.6)], 2.4, 'A'), ([(22, 11), (26, 9), (27, 6), (30, 6.4)], 1.8, 'B')): d.vol(trait(bez(p), w), m, 1.8, .6, .8)
    d.vol(bez([(6, 14), (7, 5), (17, 7), (19, 10)]) + bez([(19, 10), (30, 8), (31, 22), (17, 30.6)]) + bez([(17, 30.6), (10, 29), (4, 22), (6, 14)]), 'A', 7, .58, .95)
    for p in ([(9, 13), (13, 18), (12, 22), (16, 27)], [(12, 17), (18, 17), (20, 21), (23, 21)]): d.plat(trait(bez(p), .7), 'B', .42)
    d.plat(ell(11, 12.6, 2.2, 1.4), 'A', .95)
@forme('coeur_meca')
def _(d):
    d.vol([(16, 30)] + bez([(16, 30), (-6, 14), (5, -2), (16, 8.4)]) + bez([(16, 8.4), (27, -2), (38, 14), (16, 30)]), 'S', 4, .54, .9); d.vol(hexa(16, 15, 6.4), 'K', 2, .6, .7); d.vol(ell(16, 15, 4), 'A', 3.4, .72, .8)
    for x, y in ((7, 10), (25, 10), (16, 25)): d.vol(ell(x, y, 1.5), 'S', 1.3, .74, .8)
    d.plat(trait([(16, 21), (16, 24)], .7), 'A', .8); d.plat(trait([(10, 13), (7, 12)], .6), 'A', .8); d.plat(trait([(22, 13), (25, 12)], .6), 'A', .8)
@forme('ame')
def _(d):
    d.vol(bez([(17, 1), (12, 8), (28, 12), (26, 22)]) + bez([(26, 22), (25, 32), (7, 32), (6, 22)]) + bez([(6, 22), (5, 14), (13, 12), (17, 1)]), 'A', 6, .6, .9); d.vol(bez([(9, 13), (6, 9), (9, 6), (7, 3)]) + bez([(7, 3), (12, 7), (11, 10), (9, 13)]), 'A', 1.6, .64, .7)
    d.vol(ell(16, 22, 7, 6.4), 'A', 5, .8, .5, bord=False)
    for x in (12.6, 19.6): d.plat(ell(x, 21, 1.5, 2.2), 'K', .15)
    d.plat(ell(16, 26, 1.6, 1.1), 'K', .15)
@forme('flux')
def _(d):
    for i, p in enumerate(([(3, 24), (6, 6), (24, 4), (27, 15)], [(27, 15), (28, 27), (10, 28), (10, 18)], [(10, 18), (11, 10), (20, 11), (19, 18)])): d.vol(trait(bez(p), lambda t: (1.2 + 2.8 * math.sin(math.pi * (.15 + .7 * t)))), 'A', 2.8, .58 + .08 * i, .85)
    d.vol(ell(16.6, 18, 3), 'A', 2.6, .84, .5)
    for x, y in ((5, 5), (27, 26), (4, 29)): d.vol(ell(x, y, 1.6), 'A', 1.4, .74, .7)
@forme('boite_vers')
def _(d):
    for i, p in enumerate(([(10, 14), (6, 5), (12, 2), (9, 7)], [(16, 14), (14, 6), (20, 5), (17, 1.6)], [(22, 14), (21, 7), (28, 9), (27, 4)])): d.vol(trait(bez(p), 1.7), 'A', 1.6, .64 - .03 * i, .8)
    d.vol([(5, 12.6), (27, 12.6), (26, 29.6), (6, 29.6)], 'S', 6, .6, .85); d.vol(ell(16, 13, 11.4, 2.6), 'S', 1.6, .74, .7); d.plat(ell(16, 13.2, 9, 1.5), 'K', .12); d.plat([(5.6, 18), (26.4, 18), (26.2, 25.4), (5.8, 25.4)], 'R', .6, (-.02, 0)); d.plat(trait(bez([(10, 23), (13, 18), (18, 25), (22, 20)]), 1), 'W', .85)
@forme('shuriken')
def _(d):
    for k in range(4):
        A = lambda p: rot(p, 90 * k + 18, (16, 16)); d.plat(A([(-4, -3), (0, -15.4), (0, 0)]), 'A', (.88, .7, .5, .74)[k], bord=True); d.plat(A([(4, -3), (0, -15.4), (0, 0)]), 'A', (.6, .4, .3, .5)[k], bord=True)
    d.vol(ell(16, 16, 4.6), 'A', 2, .62, .8); d.plat(ell(16, 16, 2.2), 'B', .5)
@forme('masque_crane')
def _(d):
    d.vol(bez([(5, 18), (1, 1), (31, 1), (27, 18)]) + [(23, 22), (22.4, 29.6), (9.6, 29.6), (9, 22)], 'A', 6, .62, .85)
    for q in (lambda p: p, sym): d.plat(q([(7.4, 13), (13.6, 14.6), (13, 19.4), (8.6, 19)]), 'K', .1); d.plat(q(ell(11, 17, 1.2)), 'B', .75)
    d.plat([(16, 18.6), (17.8, 22.4), (14.2, 22.4)], 'K', .1)
    for x in (12, 15.4, 18.8): d.plat(rc(x, 25, x + 1, 29), 'K', .15)
@forme('lunettes')
def _(d):
    d.vol(trait(bez([(1, 11), (4, 6), (28, 6), (31, 11)]), 1.6), 'M', 1.5, .5, .8)
    for x, t in ((9.4, .64), (22.6, .54)): d.vol(ell(x, 17, 7.6), 'B', 2.4, t, .85); d.vol(ell(x, 17, 4.9), 'A', 4, .62, .8); d.plat(trait([(x - 2.6, 17.4), (x + .6, 14)], .8), 'W', .9)
    d.vol(rc(14.4, 15, 17.6, 18), 'B', 1.3, .7, .7)
@forme('monocle')
def _(d):
    anneau(d, 14, 13, 11.6, 8.2, 'B', 1.9); d.vol(ell(14, 13, 8.4), 'A', 6, .62, .8); d.plat(trait([(9, 14), (14, 8)], 1), 'W', .92); d.plat(trait([(12.6, 17), (18, 11)], .6), 'W', .8)
    for t in range(6): a = t / 5; d.vol(ell(24.6 + 3 * math.sin(a * 3), 16.6 + 13 * a, 1.35), 'B', 1.2, .68, .8)
@forme('dague_blaze')
def _(d):
    A = lambda p: rot(p, 45, (13, 19)); d.vol(A([(-3, 2), (-5.6, -5), (-2.8, -6), (-4.4, -12), (-1.2, -11.6), (.8, -20), (2.4, -12), (5, -13.4), (3.6, -7), (6, -6), (3, 2)]), 'A', 2.6, .6, .9); d.plat(A([(-1, 1), (-1.4, -7), (.6, -13), (1.6, -7), (1, 1)]), 'B', .88)
    d.vol(A(rc(-1.5, 3, 1.5, 11)), 'K', 1.4, .6, .7); d.vol(A([(-6, 1), (6, 1), (4.6, 4.6), (-4.6, 4.6)]), 'K', 1.8, .66, .7); d.vol(A(ell(0, 12, 2.2)), 'A', 2, .6, .8)
@forme('epee_geante')
def _(d):
    A = lambda p: rot(p, 45, (9.4, 22.6)); d.plat(A([(-6.4, 1), (-6.4, -20), (0, -29), (0, 1)]), 'A', .8, (0, -.004), True); d.plat(A([(6.4, 1), (6.4, -20), (0, -29), (0, 1)]), 'A', .5, (0, -.006), True); d.plat(A(rc(-1, -20, 1, 1)), 'A', .32)
    for y in (-15, -7): d.plat(A([(-6.4, y), (-3.4, y + 1), (-6.4, y + 2.4)]), 'A', .1); d.plat(A([(6.4, y - 3), (4, y - 2), (6.4, y - .6)]), 'A', .1)
    d.vol(A(rc(-8.4, 0, 8.4, 3.4)), 'B', 1.8, .6, .8); d.vol(A(rc(-1.5, 3, 1.5, 9)), 'M', 1.4, .5); d.vol(A(ell(0, 9.6, 2.2)), 'B', 2, .6, .8)
@forme('epee_courbe')
def _(d):
    p = bez([(10, 21.6), (13, 10), (22, 8), (29.6, 2)]); d.vol(trait(p, lambda t: 3.4 * (1 - t) ** .5 + .2), 'A', 2.4, .62, .9); d.plat(trait(p[4:30], .6), 'A', .36)
    for t in (12, 20, 27): x, y = p[t]; d.vol([(x - 2.6, y - 1), (x - 4.4, y - 5), (x + 1, y - 2.4)], 'A', 1.4, .66, .7)
    d.vol(rot(rc(-6.4, -1.6, 6.4, 1.6), 45, (10, 22)), 'B', 1.6, .6, .8); d.vol(trait([(9.4, 22.6), (4, 28)], 1.5), 'K', 1.4, .62, .7); d.vol(ell(3.6, 28.4, 2.2), 'B', 2, .62, .8)
@forme('epee_glace')
def _(d):
    A = lambda p: rot(p, 45, (11.4, 20.6)); d.plat(A([(-3, 2), (-6, -4), (-3.8, -8), (-5.6, -14), (-3, -17), (0, -26), (0, 2)]), 'A', .84, (0, -.004), True); d.plat(A([(3, 2), (6, -6), (3.8, -9), (5.2, -16), (2.6, -18), (0, -26), (0, 2)]), 'A', .54, (0, -.006), True)
    d.plat(A([(-1, 1), (-1.6, -9), (0, -18), (1.4, -8), (1, 1)]), 'W', .8); d.vol(A([(-7.4, -1.6), (-5, 1), (5, 1), (7.4, -1.6), (6, 4.4), (-6, 4.4)]), 'B', 1.8, .58, .8); d.vol(A(rc(-1.4, 4, 1.4, 11)), 'K', 1.4, .6, .7); d.vol(A(hexa(0, 12.4, 2.4)), 'A', 2, .66, .8); d.eclat(26, 5, 1)
@forme('hache_double')
def _(d):
    manche(d, a=(3.4, 28.6), b=(25, 7), w=1.5); A = lambda p: rot(p, 45, (20.4, 11.6))
    for s, t in ((-1, .66), (1, .5)): d.vol(A([(s * x, y) for x, y in ((0, -5), (6, -9), (11.4, -9.6), (12.8, 0), (10.6, 8), (6, 6), (0, 3))]), 'A', 3, t, .85); d.plat(A([(s * x, y) for x, y in ((10.6, -8.6), (11.8, 0), (10, 6.8), (10.4, 0))]), 'A', .93 if s < 0 else .72)
    d.vol(A(rc(-2.4, -7, 2.4, 5)), 'B', 1.9, .62, .8); d.vol(A([(-1.8, -7), (0, -12), (1.8, -7)]), 'B', 1.4, .7, .7); d.vol(A(ell(0, -1, 1.7)), 'A', 1.5, .8, .6)
@forme('boomerang')
def _(d):
    d.vol(trait(bez([(3, 27), (6, 2), (12, 4), (29, 5)]), lambda t: 2.4 + 1.4 * math.sin(math.pi * t)), 'A', 3, .62, .9)
    for x, y in ((2.6, 25.6), (5, 28.8), (28, 2.8), (29, 7)): d.vol(ell(x, y, 2.5), 'A', 2.2, .64, .85)
    d.plat(trait(bez([(6.4, 20), (8, 9), (12, 8), (21, 7)]), .6), 'A', .34); d.vol(ell(9.4, 9.8, 2.2), 'B', 1.8, .66, .8)
@forme('fouet')
def _(d):
    d.vol(trait(bez([(9, 23), (22, 12), (4, 2), (18, 3)]), lambda t: 2.3 - .3 * t), 'A', 1.8, .62, .9); d.vol(trait(bez([(18, 3), (33, 4), (28, 18), (20, 17)]), lambda t: 2 - .4 * t), 'A', 1.6, .62, .9); d.vol(trait(bez([(20, 17), (15, 18), (20, 25), (28, 27)]), lambda t: 1.6 - .3 * t), 'A', 1, .6, .8)
    d.vol(trait([(3, 29), (10, 22)], 2.2), 'B', 1.9, .52, .8)
    for t in (.25, .6): d.plat(rot(rc(-2.4, -.6, 2.4, .6), 45, (3 + 7 * t, 29 - 7 * t)), 'A', .8)
    d.vol(etoile(28, 27, 3.6, 1.7, 4), 'A', 1.4, .75, .7)
@forme('baton_clown')
def _(d):
    manche(d, a=(3.4, 28.6), b=(19, 13), m='B', w=1.6)
    for t in (.2, .45, .7): d.plat(rot(rc(-2, -.8, 2, .8), 45, (3.4 + 15.6 * t, 28.6 - 15.6 * t)), 'W', .8)
    for x, y in ((14, 6), (25.6, 18), (15, 14)): d.vol(ell(x, y, 3.4), 'R', 2.8, .6, .8)
    d.vol(ell(21.4, 10.4, 7.4), 'W', 5, .68, .7); d.vol(ell(21, 11.4, 1.8), 'R', 1.7, .66, .8)
    for x in (18, 24): d.plat(ell(x, 8, 1.1, 1.7), 'K', .1)
    d.plat(trait(bez([(17.4, 13.6), (19, 16.6), (23, 16.6), (25, 13.6)]), .7), 'R', .5)
@forme('baton_glace')
def _(d):
    manche(d, a=(3.4, 28.6), b=(20, 12), m='B', w=1.5); c = (21.4, 10.6)
    for k in range(6): a = math.radians(60 * k + 15); x, y = c[0] + 9.6 * math.cos(a), c[1] + 9.6 * math.sin(a); d.vol(trait([c, (x, y)], lambda t: 2.4 - 1 * t), 'A', 1.6, .74, .8); m = (c[0] + 6 * math.cos(a), c[1] + 6 * math.sin(a)); d.vol(rot([(-2.8, 1), (0, -1.6), (2.8, 1), (0, .2)], 60 * k + 105, m), 'A', 1, .78, .6)
    d.vol(hexa(*c, 3.4), 'A', 2.6, .84, .6); d.eclat(24, 8, 1)
@forme('baton_gyro')
def _(d):
    manche(d, a=(3.4, 28.6), b=(17, 15), m='K', w=1.6); m = d.masque(rot(ell(0, 0, 11, 4.4), -45, (20.6, 11.4))) & ~d.masque(rot(ell(0, 0, 8.8, 2.7), -45, (20.6, 11.4))); d.vol(ell(20.6, 11.4, 5.6), 'A', 5, .5, .9); d.vol(m, 'B', 1.1, .66, .8)
    m = d.masque(rot(ell(0, 0, 11, 4.4), 45, (20.6, 11.4))) & ~d.masque(rot(ell(0, 0, 8.8, 2.7), 45, (20.6, 11.4))); d.vol(m, 'B', 1.1, .58, .8); d.plat(ell(20.6, 11.4, 2.4), 'K', .05); d.eclat(18, 8, 1)
@forme('baton_coeur')
def _(d):
    manche(d, a=(3.4, 28.6), b=(19, 13), w=1.5); d.vol(trait(bez([(6, 27), (13, 25), (12, 17), (19, 14)]), .9), 'V', .9, .6, .8); A = lambda p: rot(p, 45, (20.6, 11))
    d.vol(A([(0, 7)] + bez([(0, 7), (-14, -2), (-6, -12), (0, -5)]) + bez([(0, -5), (6, -12), (14, -2), (0, 7)])), 'A', 4, .62, .9); d.plat(A(ell(-3.4, -3.6, 1.6, 1.2)), 'A', .95)
@forme('orbe_pouvoir')
def _(d):
    d.vol([(9, 27), (23, 27), (25, 30.6), (7, 30.6)], 'S', 1.6, .6, .8); d.vol(trait([(16, 24), (16, 28)], 1.6), 'S', 1.4, .6, .8); d.vol(ell(16, 14, 9.6), 'A', 8, .56, .95); d.plat(ell(16, 14, 4.6), 'A', .8); d.plat(ell(16, 14, 2.4), 'A', .97)
    m = d.masque(rot(ell(0, 0, 15, 5), -18, (16, 14))) & ~d.masque(rot(ell(0, 0, 12.6, 3.3), -18, (16, 14))); m[:int(12.6 * S), int(6 * S):int(26 * S)] = False; d.vol(m, 'B', 1.2, .7, .8); d.eclat(12, 8, 1)
@forme('noyau_feu')
def _(d):
    P = [(10, 4), (21, 3), (28.6, 11), (28, 22), (20, 29), (9, 27.6), (3, 19), (4, 10)]; d.vol(P, 'B', 4, .5, .8)
    for p in ([(10, 4), (12, 11), (6, 14), (3.6, 19)], [(21, 3), (19, 9), (25, 14), (28, 21)], [(12, 11), (19, 9)], [(9, 27), (13, 21), (20, 22), (20, 29)], [(6, 14), (13, 21)], [(25, 14), (20, 22)]): d.plat(trait(p, 1.05), 'A', .72)
    d.vol(ell(16, 15.6, 4.6), 'A', 4, .74, .7); d.plat(ell(15.4, 15, 1.8), 'W', .92)

# Minage, forge
@forme('plaque')
def _(d):
    P = [(3, 12), (21, 3), (30, 13), (12, 23)]; d.vol([(3, 12), (12, 23), (30, 13), (30, 18), (12, 28.6), (3, 17)], 'A', 1.6, .42, .6); d.plat(P, 'A', .7, (-.012, -.02), True); d.plat(trait([(3.6, 12.2), (20.8, 3.6)], .5), 'A', .95)
    d.plat([(8.6, 12.4), (19.6, 6.9), (24.6, 12.6), (13.2, 18.4)], 'A', .52, (-.01, -.02))
    for x, y in ((6.4, 12.4), (20.4, 5.4), (26.6, 12.8), (12.4, 20.2)): d.vol(ell(x, y, 1.35, 1.1), 'A', 1.1, .84, .8)
@forme('lingots')
def _(d):
    def l(x, y, t):
        a = [(x, y + 3.6), (x + 3, y - .6), (x + 12, y - .6), (x + 15, y + 3.6), (x + 15, y + 9), (x, y + 9)]; d.plat(a, 'A', .05, bord=True); d.plat([a[0], a[1], a[2], a[3]], 'A', .82 + t, (-.012, 0)); d.plat([a[0], a[3], a[4], a[5]], 'A', .5 + t, (-.012, -.02)); d.plat(rc(x + 4, y + 5.4, x + 11, y + 7), 'A', .3 + t)
    l(8.4, 9.6, .06); l(.2, 20, -.02); l(16.6, 20, -.08); d.eclat(13, 11, 2)
@forme('minerai_brut')
def _(d):
    P = [(8, 7), (17, 3.6), (26.6, 8), (29.6, 18), (24, 27), (13, 28.6), (4, 23), (3, 14)]; d.vol(P, 'K', 5, .74, .8)
    for q in ([(8, 9), (14, 7), (15.6, 12), (10, 14.6)], [(18, 13), (25, 11), (27, 17), (21, 20)], [(8, 18), (14, 17.4), (16.4, 23), (10, 25)], [(19, 23), (23, 21.6), (23, 25)]): d.vol(q, 'A', 2, .68, .9)
    d.eclat(11, 10, 1)
@forme('melange')
def _(d):
    for x, y, r, m in ((9, 11, 6, 'R'), (22.6, 10, 6.4, 'P'), (15.8, 20, 6.6, 'V'), (6.4, 23, 5, 'Y'), (25.4, 22.6, 5.4, 'A')):
        h = hexa(x, y, r, 12); d.plat(h, m, .05, bord=True)
        for k, t in enumerate((.42, .3, .5, .72, .95, .66)): d.plat([h[k], h[(k + 1) % 6], (x, y)], m, t)
        d.plat(hexa(x, y, r * .5, 12), m, .78)
@forme('gemme_lustree')
def _(d):
    P = [(10, 2.6), (22, 2.6), (29, 11), (26, 23), (16, 29.6), (6, 23), (3, 11)]; T = [(12, 8), (20, 8), (23.6, 13), (21.6, 20), (16, 23.6), (10.4, 20), (8.4, 13)]; facettes(d, P, T, [.92, .62, .42, .28, .4, .6, .82], .66); d.plat([(9, 13), (12.4, 8.6), (17, 8.6), (10.6, 18)], 'W', .8); d.eclat(23, 7, 2); d.eclat(9, 24, 1)
@forme('joyau')
def _(d):
    d.vol(hexa(16, 16, 15, 30), 'B', 2.4, .6, .9); P = hexa(16, 16, 10.6, 30); d.plat(P, 'A', .05, bord=True)
    for k, t in enumerate((.36, .28, .5, .74, .95, .62)): d.plat([P[k], P[(k + 1) % 6], (16, 16)], 'A', t)
    d.plat(hexa(16, 16, 5, 30), 'A', .74, (-.03, -.03))
    for k in range(6): d.vol(ell(16 + 12.9 * math.cos(math.radians(60 * k + 30)), 16 + 12.9 * math.sin(math.radians(60 * k + 30)), 1.3), 'B', 1.1, .85, .7)
    d.eclat(13, 12, 1)
@forme('moteur')
def _(d):
    t, g, r = iso(16, 13, 12.6, 11); d.plat(t(0, 0, 1, 1), 'S', .8, bord=True); d.plat(g(0, 0, 1, 1), 'S', .56, (0, -.012), True); d.plat(r(0, 0, 1, 1), 'S', .36, (0, -.012), True)
    for v in (.18, .5, .82): d.plat(g(.12, v - .08, .88, v + .06), 'K', .3); d.plat(r(.12, v - .08, .88, v + .06), 'A', .62)
    for x, y in ((9.6, 11), (16, 8), (22.4, 11), (16, 14)): d.vol(rc(x - 2.3, y - 6, x + 2.3, y), 'A', 2, .62, .9); d.vol(ell(x, y - 6, 2.3, 1.2), 'A', 1, .88, .5)
@forme('reservoir')
def _(d):
    d.vol([(6, 9), (9, 6), (20, 6), (26, 11), (26, 28), (24, 30), (8, 30), (6, 28)], 'A', 3.6, .6, .85); d.vol([(19, 4.6), (22, 1.6), (28.6, 7.6), (25.6, 10.6)], 'S', 1.6, .64, .8); m = d.masque(rc(8, 2.6, 17, 7.4)) & ~d.masque(rc(10.4, 4.8, 14.8, 7.6)); d.vol(m, 'A', 1.4, .54, .8)
    for p in ([(9.4, 11.4), (22.6, 26.4)], [(22.6, 11.4), (9.4, 26.4)]): d.plat(trait(p, .9), 'A', .34)
    d.vol(ell(16, 19, 4.6), 'B', 3.6, .66, .8)
@forme('baril')
def _(d):
    d.vol([(6, 5), (26, 5), (27.4, 16), (26, 28), (6, 28), (4.6, 16)], 'A', 8, .56, .85); d.vol(ell(16, 5.4, 10, 3), 'A', 2, .72, .7); d.plat(ell(16, 5.4, 7.6, 1.8), 'A', .4); d.plat(ell(19, 5.4, 1.8, .9), 'K', .1)
    for y in (10, 22): d.vol([(5, y), (27, y), (27.2, y + 2.6), (4.8, y + 2.6)], 'S', 1.2, .6, .8)
    d.vol(bez([(16, 13), (20, 17), (20, 21), (16, 21)]) + bez([(16, 21), (12, 21), (12, 17), (16, 13)]), 'K', 1.8, .4, .8)
@forme('poignee')
def _(d):
    A = lambda p: rot(p, 45, (16, 16)); d.vol(A(rc(-2.4, -8, 2.4, 13)), 'M', 2.2, .54, .9)
    for y in (-5, -.6, 3.8, 8.2): d.plat(A([(-2.6, y + 1), (2.6, y - 1), (2.6, y + .4), (-2.6, y + 2.4)]), 'A', .8)
    d.vol(A([(-9, -11), (-5, -8.6), (5, -8.6), (9, -11), (8, -5.6), (3.4, -4.4), (-3.4, -4.4), (-8, -5.6)]), 'A', 2, .62, .85); d.vol(A(ell(0, 14.4, 3)), 'A', 2.6, .62, .85); d.vol(A([(0, -11), (2.8, -7.4), (0, -3.8), (-2.8, -7.4)]), 'B', 2, .72, .8)
@forme('cle_ornee')
def _(d):
    m = d.masque(ell(9.6, 9.6, 8.4)) & ~d.masque(etoile(9.6, 9.6, 5.6, 3, 4)); d.vol(m, 'A', 2.2, .62, .9); d.vol(trait([(15, 15), (28.4, 28.4)], 2), 'A', 1.8, .58, .9)
    d.vol([(22, 25), (18.4, 28.6), (20.6, 30.8), (24.4, 27.4)], 'A', 1.5, .54, .8); d.vol([(26, 21.4), (29, 18.4), (31, 20.6), (28.2, 23.6)], 'A', 1.5, .54, .8); d.vol(rot(rc(-3.4, -1.3, 3.4, 1.3), 135, (16.4, 16.4)), 'B', 1.2, .66, .8); d.vol(ell(9.6, 9.6, 2.2), 'B', 1.9, .7, .8)
@forme('cle_crane')
def _(d):
    d.vol(trait([(13, 13), (28.4, 28.4)], 2), 'A', 1.8, .58, .9); d.vol([(22, 25), (18.4, 28.6), (20.6, 30.8), (24.4, 27.4)], 'A', 1.5, .54, .8); d.vol([(26, 21.4), (29, 18.4), (31, 20.6), (28.2, 23.6)], 'A', 1.5, .54, .8)
    A = lambda p: rot(p, -45, (9.6, 9.6)); d.vol(A(bez([(-7, 3), (-10, -12), (10, -12), (7, 3)]) + [(4, 5), (4, 8.6), (-4, 8.6), (-4, 5)]), 'A', 4.6, .66, .85)
    for x in (-3.2, 3.2): d.plat(A(ell(x, -.6, 1.9, 2)), 'K', .08)
    d.plat(A([(0, 2), (1.2, 4), (-1.2, 4)]), 'K', .1)
@forme('radar')
def _(d):
    d.vol(rc(4, 3, 28, 29.4), 'S', 2.4, .5, .8); d.vol(ell(16, 14, 9.8), 'K', 2, .4, .7)
    for r in (8.4, 5.2, 2): d.plat(d.masque(ell(16, 14, r)) & ~d.masque(ell(16, 14, r - .9)), 'A', .5)
    d.plat([(16, 14)] + ell(16, 14, 8.4, None, -80, -30, 12), 'A', .8); d.plat(ell(11.6, 16.6, 1.2), 'A', .95); d.plat(ell(19, 18.6, 1), 'R', .7)
    for x in (8, 13.4, 18.8): d.vol(rc(x, 25.4, x + 3, 27.6), 'A' if x < 9 else 'S', 1, .72, .7)
@forme('ecran_casse')
def _(d):
    d.l.extend(FORMES['radar'].l)
    for p in ([(19, 3), (16, 8), (20, 12), (14, 17), (18, 21), (15, 29)], [(20, 12), (27, 10)], [(14, 17), (7, 19)]): d.plat(trait(p, .8), 'W', .75)
@forme('fossile')
def _(d):
    d.vol([(7, 4), (22, 2.6), (30, 11), (28.6, 23), (19, 30), (6, 27), (2, 15)], 'B', 4, .52, .8); p = [(16.4 + (1 + r * .0265) * math.cos(math.radians(r)), 16 + (1 + r * .0245) * math.sin(math.radians(r))) for r in range(0, 400, 12)]
    d.vol(trait(p, lambda t: .7 + 1.5 * t), 'A', 1.6, .7, .9)
@forme('fromage')
def _(d):
    d.plat([(2, 17), (22, 6), (30, 14), (30, 25), (2, 27)], 'A', .05, bord=True); d.plat([(2, 17), (22, 6), (30, 14)], 'A', .84, (-.008, 0)); d.plat([(2, 17), (30, 14), (30, 25), (2, 27)], 'A', .56, (-.01, -.01))
    for x, y, r in ((8, 21.4, 2.4), (17, 19.4, 1.8), (24, 20.6, 2.8), (14.6, 24, 1.4), (19, 12, 1.8)): d.plat(ell(x, y, r, r * .85), 'B', .34, (0, .1)); d.plat(ell(x + .4, y + .7, r * .55, r * .4), 'B', .62)
@forme('carte_graphique')
def _(d):
    d.vol([(2, 8), (30, 8), (30, 23), (2, 23)], 'K', 2.6, .7, .8); d.vol(rc(.6, 5, 3.4, 29), 'S', 1.2, .66, .7); d.plat(rc(7, 23, 22, 26), 'Y', .6)
    for x in range(8, 22, 2): d.plat(rc(x, 23, x + .8, 26), 'K', .2)
    for x in (10.4, 22.4):
        d.vol(ell(x, 15.6, 5.8), 'S', 1.4, .5, .7); d.plat(ell(x, 15.6, 4.7), 'K', .15)
        for k in range(5): d.plat(rot([(0, 0), (-1.5, -4.6), (1.6, -4.2)], 72 * k, (x, 15.6)), 'S', .62 - .07 * k)
        d.vol(ell(x, 15.6, 1.5), 'A', 1.2, .74, .7)
    d.plat(rc(4, 9.4, 29, 10.2), 'A', .8)
@forme('console')
def _(d):
    d.vol([(7, 2), (25, 2), (26, 3), (26, 28), (23, 30.4), (7, 30.4), (6, 29), (6, 3)], 'S', 2.8, .64, .8); d.vol(rc(8.6, 5, 23.4, 16.6), 'K', 1.4, .6, .6); d.plat(rc(10.4, 6.6, 21.6, 15), 'A', .66, (-.02, -.02)); d.plat([(16, 7.6), (19, 11), (16.6, 14), (13.4, 11.6)], 'V', .4)
    d.plat(rc(8.6, 21.6, 14.6, 23.6), 'K', .3); d.plat(rc(10.6, 19.6, 12.6, 25.6), 'K', .3); d.vol(ell(19, 24, 1.8), 'R', 1.5, .62, .8); d.vol(ell(22.8, 20.8, 1.8), 'R', 1.5, .62, .8)

# Bouteilles, récipients
def bouteille(d, m='A', c=.52): d.vol([(12.4, 8), (19.6, 8), (19.6, 12)] + bez([(19.6, 12), (29.6, 14), (30, 30), (22, 30)]) + bez([(10, 30), (2, 30), (2.4, 14), (12.4, 12)]), m, 5, c, .8); d.vol(rc(11, 5.4, 21, 8.6), 'W', 1.4, .6, .7); d.vol([(12.6, 1.4), (19.4, 1.4), (18.8, 6), (13.2, 6)], 'M', 1.7, .56, .8); d.plat(trait(bez([(8, 23), (7, 18), (9, 15.6), (11.6, 14.4)]), .8), 'W', .9)
@forme('foudre_bouteille')
def _(d): bouteille(d); d.plat([(18.6, 13), (11, 21.6), (15.4, 21.8), (12.6, 28.4), (21.4, 19.6), (16.8, 19.4), (20.6, 13.6)], 'Y', .9, bord=True)
@forme('tornade_bouteille')
def _(d):
    bouteille(d)
    for y, a, b, t in ((14.6, 9.4, 22.6, .95), (18, 10.6, 21, .74), (21.4, 12.6, 20.4, .92), (24.6, 14, 18.6, .7), (27.4, 15.4, 17.6, .9)): d.plat(ell((a + b) / 2, y, (b - a) / 2, 1.3), 'W', t, bord=True)
@forme('pluie_bouteille')
def _(d):
    bouteille(d); d.vol(ell(12.6, 18, 3) , 'W', 2.4, .6, .8); d.vol(ell(19.4, 18, 3), 'W', 2.4, .56, .8); d.vol(ell(16, 16.6, 3.6), 'W', 3, .68, .8, bord=False)
    for x, y in ((11.6, 23), (15.6, 24.6), (19.6, 23)): d.plat(trait([(x + .6, y), (x - .6, y + 3)], .7), 'P', .8)
@forme('bouteille_vide')
def _(d): bouteille(d, 'W', .62); d.plat(ell(17, 22, 6.4, 5), 'W', .5)
@forme('flacon_poison')
def _(d):
    d.vol([(10, 12), (22, 12), (27, 18), (27, 28), (24, 30.4), (8, 30.4), (5, 28), (5, 18)], 'A', 4.6, .56, .85); d.vol(rc(12.4, 5, 19.6, 12.4), 'W', 1.8, .56, .7); d.vol(rc(11.4, 1.6, 20.6, 6), 'K', 1.8, .62, .7)
    d.vol(ell(16, 20, 4.6, 4.2), 'W', 3, .72, .7); d.plat(rc(13.6, 22.6, 18.4, 26), 'W', .7); d.plat(ell(14.2, 20.2, 1.3), 'K', .1); d.plat(ell(17.8, 20.2, 1.3), 'K', .1); d.plat(rc(15.6, 23.6, 16.4, 26), 'K', .15)
@forme('pot_miel')
def _(d):
    d.vol(bez([(8, 9), (1, 14), (3, 30), (10, 30)]) + bez([(22, 30), (29, 30), (31, 14), (24, 9)]), 'M', 6, .6, .9); d.vol([(6, 6), (26, 6), (26.6, 10.6), (22.6, 12), (21.6, 18.6), (19, 18.6), (18, 12.6), (13, 12.6), (12, 15.6), (9.6, 15.4), (8.6, 11.6), (5.4, 10.6)], 'A', 2.2, .66, .9); d.vol(ell(16, 5.6, 9.6, 2.8), 'A', 2, .8, .6)
    d.vol(trait([(20, 6), (28, 1)], 1.1), 'M', 1, .5, .8); d.plat(hexa(15.6, 23.4, 3.8), 'A', .74, bord=True)
@forme('chaudron_or')
def _(d):
    d.vol([(5, 8), (27, 8), (24.6, 18), (19, 21.6), (18, 25.6), (23, 28), (23, 30.6), (9, 30.6), (9, 28), (14, 25.6), (13, 21.6), (7.4, 18)], 'A', 3.6, .62, .9); d.vol(ell(16, 8, 11, 3), 'A', 1.6, .74, .7); d.plat(ell(16, 8.2, 8.6, 1.8), 'B', .5, (0, -.1))
    for x in (10, 16, 22): d.vol([(x, 12), (x + 1.9, 14.6), (x, 17.2), (x - 1.9, 14.6)], 'B', 1.4, .72, .8)
@forme('bocal')
def _(d):
    d.vol(bez([(10, 6), (-3, 12), (3, 30.6), (12, 30.6)]) + bez([(20, 30.6), (29, 30.6), (35, 12), (22, 6)]), 'W', 3, .72, .7); d.plat(d.masque(ell(16, 19.6, 11, 9.4)) & (Y > 13.6), 'P', .62, (-.01, -.02)); d.vol(rc(8.6, 3, 23.4, 6.8), 'W', 1.6, .7, .7)
    d.vol(ell(15, 20, 5, 3.4), 'A', 2.6, .64, .8); d.vol([(19, 20), (24.4, 16.4), (24.4, 23.6)], 'A', 1.6, .54, .8); d.plat(ell(12.2, 19, .9), 'K', .1); d.plat(trait([(7.6, 18), (9.4, 13)], .8), 'W', .95)
@forme('arrosoir')
def _(d):
    m = d.masque(ell(17, 11, 9.4, 8.6)) & ~d.masque(ell(17, 11, 6.8, 6)) & (Y < 14); d.vol(m, 'B', 1.4, .6, .8); d.vol(trait([(10, 24), (2.6, 11)], 1.8), 'A', 1.7, .6, .85); d.vol([(.4, 11.6), (5, 7.6), (7, 10), (2, 14)], 'B', 1.6, .66, .8)
    d.vol([(9, 12.6), (27, 12.6), (28.6, 29.6), (7.6, 29.6)], 'A', 5, .6, .9); d.plat([(8.8, 16), (27.4, 16), (27.6, 18), (8.6, 18)], 'B', .7); d.vol(bez([(18, 19.6), (22, 23), (22, 27), (18, 27)]) + bez([(18, 27), (14, 27), (14, 23), (18, 19.6)]), 'P', 2.4, .74, .8)

# Mer, marais, animaux
@forme('appat')
def _(d):
    m = d.masque(ell(16, 23, 7.6)) & ~d.masque(ell(16, 23, 5.2)); m &= ~((X > 15) & (Y < 22) & (X < 26) | (X < 11) & (Y < 21)); d.vol(trait([(22.2, 3), (22.2, 23)], 1.3), 'S', 1.2, .64, .8); d.vol(d.masque(ell(16, 22.6, 7.5)) & ~d.masque(ell(16, 22.6, 4.9)) & (Y > 22), 'S', 1.2, .6, .8)
    d.vol([(8.5, 24), (6, 17.6), (12, 21)], 'S', 1.2, .7, .8); anneau(d, 22.2, 3.6, 2.8, 1.3, 'S', 1); d.vol(ell(12.4, 14.6, 7.6, 6.8), 'A', 5, .62, .9)
    for x, y in ((9, 12), (14, 17), (15.6, 11.4)): d.vol(ell(x, y, 1.4), 'B', 1.2, .7, .7)
@forme('ecaille')
def _(d):
    d.vol(bez([(16, 1.6), (34, 6), (30, 24), (16, 30.6)]) + bez([(16, 30.6), (2, 24), (-2, 6), (16, 1.6)]), 'A', 5, .6, .9)
    for r, t in ((10.6, .36), (7.4, .88), (4.4, .36)): m = d.masque(ell(16, 19.4 - r * .5, r, r * 1.1)) & ~d.masque(ell(16, 19 - r * .5 - 1, r - .2, r * 1.1)); d.plat(m, 'A', t)
    d.eclat(10, 9, 2)
@forme('tentacule')
def _(d):
    p = bez([(22, 31), (32, 14), (4, 24), (9, 8)]) + bez([(9, 8), (12, -1), (23, 2), (18, 10)]); d.vol(trait(p, lambda t: 5.2 * (1 - t) ** .8 + 1), 'A', 4, .58, .95)
    for i in (6, 14, 22, 30, 40, 50, 60): x, y = p[i]; r = 1.9 * (1 - i / 82) + .5; d.vol(ell(x - 1.6 * (1 - i / 82), y + .6, r, r * .85), 'B', 1.2, .72, .7)
@forme('oursin')
def _(d):
    for k in range(16): a = math.radians(22.5 * k + 6); d.plat([(16 + 7 * math.cos(a - .18), 16 + 7 * math.sin(a - .18)), (16 + 15.4 * math.cos(a), 16 + 15.4 * math.sin(a)), (16 + 7 * math.cos(a + .18), 16 + 7 * math.sin(a + .18))], 'A', .56 - .24 * math.sin(a + .7), bord=True)
    d.vol(ell(16, 16, 8.6), 'A', 7, .54, .95)
    for x, y in ((12, 12), (18, 11), (14, 18), (20, 17.6), (17, 22)): d.plat(ell(x, y, 1.1), 'B', .8)
@forme('escargot')
def _(d):
    d.vol(bez([(1.6, 28.6), (4, 22), (24, 28), (25, 13)]) + bez([(25, 13), (31, 12), (32, 20), (28, 28.6)]), 'B', 2.8, .62, .8); d.vol(trait([(27, 14), (25.6, 8.6)], .8), 'B', .8, .6, .7); d.vol(trait([(29, 14), (31, 9)], .8), 'B', .8, .6, .7); d.vol(ell(13.6, 15.4, 10.6), 'A', 6, .58, .95)
    p = [(13.6 + (1 + r * .017) * math.cos(math.radians(r)), 15.4 + (1 + r * .017) * math.sin(math.radians(r))) for r in range(0, 500, 12)]; d.plat(trait(p, .7), 'A', .28)
@forme('membrane')
def _(d):
    d.vol([(4, 4), (12, 7), (20, 5), (28.6, 3), (26.4, 12), (29, 20), (25, 29), (17, 26), (9, 29.6), (2.6, 26), (6, 17), (3, 11)], 'A', 2.2, .6, .8, .1)
    for i, p in enumerate(([(5, 5), (12, 12), (15, 18), (17, 26)], [(28, 4), (20, 11), (13, 18), (3.6, 26)], [(5, 12), (14, 11), (20, 15), (28, 20)], [(12, 7), (13, 14), (10, 20), (9, 29)])): d.plat(trait(bez(p), .65), 'A', .3 if i % 2 else .92)
@forme('filet')
def _(d):
    d.vol(trait([(3, 29), (12, 20)], 1.7), 'M', 1.5, .56, .8); m = d.masque(rot(ell(0, 0, 11.4, 9.6), -45, (20, 12)))
    g = ((X + Y) % 4.6 < 1.1) | ((X - Y) % 4.6 < 1.1); d.plat(m & g, 'W', .7, (-.01, -.02)); d.vol(m & ~d.masque(rot(ell(0, 0, 9.4, 7.6), -45, (20, 12))), 'A', 1.3, .62, .85)
@forme('aile')
def _(d):
    for i, (x, y, l, a) in enumerate(((8, 24, 13, 80), (9, 20, 17, 66), (10, 16, 20, 52), (11, 12, 21, 38))): d.vol(rot([(-2.6, 0), (-3, -l * .7), (0, -l), (3, -l * .7), (2.6, 0)], a, (x, y + 3)), 'A', 2.2, .54 + .05 * i, .85)
    d.vol(bez([(3, 29), (1, 14), (10, 4), (24, 3)]) + bez([(24, 3), (15, 10), (13, 20), (3, 29)]), 'A', 3, .72, .8); d.plat(trait(bez([(5, 25), (5, 14), (11, 8), (20, 5)]), .6), 'A', .95)

# Récoltes, jardin, cuisine
@forme('caisse_carottes')
def _(d):
    for i, x in enumerate((8, 13.4, 18.8, 24)):
        for k in (-1.4, 0, 1.4): d.vol(trait([(x, 9), (x + k * 1.5, 2 + abs(k))], .9), 'V', .9, .6, .8)
        d.vol([(x - 2.8, 9), (x + 2.8, 9), (x + 2, 18), (x - 2, 18)], 'A', 2.2, .64 - .03 * i, .9)
    d.vol(rc(2.6, 14, 29.4, 30), 'M', 2, .56, .8)
    for y in (19, 24.4): d.plat(rc(3, y, 29, y + 1), 'M', .2)
    for x in (3, 26): d.vol(rc(x, 13.4, x + 3.2, 30.4), 'M', 1.4, .66, .8)
@forme('cropie')
def _(d):
    d.vol([(4, 16), (28, 16), (24.6, 28.6), (7.4, 28.6)], 'M', 3, .6, .85); d.vol(bez([(2, 17), (3, 3), (29, 3), (30, 17)]), 'A', 5, .64, .9)
    for x in (4, 9, 14, 19, 24): d.vol(ell(x + 2, 17, 2.7, 2.2), 'A', 2, .7, .8)
    for x, y, m in ((10, 10, 'V'), (17, 7.6, 'R'), (22, 11.6, 'V'), (14.6, 12.6, 'R')): d.vol(ell(x, y, 1.9, 1.5), m, 1.4, .68, .8)
@forme('courge_ete')
def _(d):
    d.vol(bez([(19, 6), (13, 12), (-3, 18), (5, 27)]) + bez([(5, 27), (14, 36), (30, 26), (24, 7)]), 'A', 7, .62, .95); d.vol([(18.6, 7), (20, 1.4), (24, 1), (24.8, 7.4)], 'V', 1.8, .56, .8)
    for p in ([(20, 8), (18, 14), (6, 18), (9, 28)], [(22.6, 8), (24, 16), (18, 22), (17, 30)]): d.plat(trait(bez(p), .55), 'A', .4)
@forme('fermento')
def _(d):
    d.vol(ell(16, 18.4, 12.6, 11.6), 'A', 8, .56, .95)
    for x, y, r in ((9, 16, 2.6), (16, 12.6, 2), (21.6, 18, 3), (13.4, 23.6, 2.4), (21, 25, 1.7)): d.vol(ell(x, y, r), 'B', 2, .72, .8)
    d.vol(trait(bez([(16, 8), (15, 4), (18, 3), (19, .8)]), 1.3), 'M', 1.2, .56, .8); d.vol(bez([(17, 6), (20, 1), (27, 2), (28, 6)]) + bez([(28, 6), (24, 9), (20, 9), (17, 6)]), 'V', 2, .62, .8)
@forme('omelette')
def _(d):
    d.vol(ell(16, 20.6, 15, 9.4), 'W', 2.6, .66, .8); d.plat(ell(16, 20, 11.6, 6.6), 'W', .5); d.vol(bez([(4.6, 21), (5, 5), (27, 4), (27.6, 20)]) + bez([(27.6, 20), (20, 26), (9, 26), (4.6, 21)]), 'A', 5, .64, .9)
    d.plat(trait(bez([(5.6, 20.4), (12, 24), (21, 23.4), (27, 19.4)]), .8), 'A', .3)
    for x, y in ((11, 14), (16.6, 11.4), (21.6, 15), (15.6, 18)): d.vol(ell(x, y, 1.6, 1.2), 'B', 1.2, .66, .8)
@forme('oeuf_gobelin')
def _(d):
    d.vol(bez([(16, 1.6), (24, 3), (30, 18), (25, 25)]) + bez([(25, 25), (20, 32), (12, 32), (7, 25)]) + bez([(7, 25), (2, 18), (8, 3), (16, 1.6)]), 'A', 7, .6, .95)
    for x, y, r in ((11, 11, 2.2), (19.6, 8.6, 1.6), (21, 17.6, 2.8), (12, 21, 2.6), (19, 26, 1.6)): d.plat(ell(x, y, r, r * .9), 'B', .4, (-.05, -.05))
    d.plat(ell(11.4, 7.6, 1.6, 2), 'A', .95)
@forme('trefle')
def _(d):
    d.vol(trait(bez([(16, 16), (16, 24), (19, 27), (21, 31)]), 1.2), 'A', 1.1, .44, .8)
    for k in range(4): A = lambda p: rot(p, 90 * k + 45, (16, 14)); d.vol(A([(0, 0)] + bez([(0, 0), (-13, -5), (-6, -17), (0, -10)]) + bez([(0, -10), (6, -17), (13, -5), (0, 0)])), 'A', 3, (.6, .5, .54, .7)[k], .9); d.plat(A(trait([(0, -1), (0, -8)], .5)), 'A', .92)
@forme('tablette')
def _(d):
    A = lambda p: rot(p, 24, (16, 16)); d.vol(A(rc(-9, -14, 9, 8)), 'A', 1.8, .56, .8)
    for i in range(3):
        for j in range(4): x, y = -8 + 5.6 * i, -13 + 5.2 * j; d.vol(A(rc(x, y, x + 4.7, y + 4.4)), 'A', 1.6, .64, .85)
    d.vol(A([(-9.6, 3), (-6, 1.6), (-3, 3.4), (0, 1.6), (3, 3.4), (6, 1.6), (9.6, 3), (9.6, 14), (-9.6, 14)]), 'B', 1.8, .62, .8); d.plat(A(rc(-9.4, 8, 9.4, 10)), 'Y', .8)
@forme('puce_jardin')
def _(d):
    d.vol([(6, 4), (26, 4), (28, 6), (28, 26), (26, 28), (6, 28), (4, 26), (4, 6)], 'A', 2, .56, .8)
    for k in (8, 13, 18, 23): d.plat(rc(1.4, k, 4, k + 1.8), 'Y', .7); d.plat(rc(28, k, 30.6, k + 1.8), 'Y', .5)
    d.vol(rc(8, 8, 24, 24), 'K', 1.8, .64, .7); d.vol(bez([(16, 21), (8, 19), (9, 11), (10, 10)]) + bez([(10, 10), (16, 11), (17, 16), (16, 21)]), 'A', 2, .78, .8); d.vol(bez([(16, 21), (15, 14), (19, 11), (23, 11)]) + bez([(23, 11), (24, 17), (21, 20), (16, 21)]), 'A', 2, .64, .8); d.plat(trait([(16, 16), (16, 23)], .6), 'A', .92)

# Objets divers
@forme('piece')
def _(d):
    d.vol(ell(17.4, 17, 13, 13.6), 'A', 2, .4, .7); d.vol(ell(15, 16, 13, 13.6), 'A', 2.2, .64, .9); d.plat(ell(15, 16, 9.6, 10.2), 'A', .5, (-.01, -.02)); d.vol(etoile(15, 16, 7.4, 3.6), 'A', 2, .76, .8); d.eclat(9, 8, 1)
@forme('pieces')
def _(d):
    for x, n, b in ((9.4, 4, 28), (22, 6, 29), (15.4, 2, 30)):
        for k in range(n): y = b - 3.2 * k; d.vol([(x - 6.6, y - 3), (x + 6.6, y - 3), (x + 6.6, y), (x + 4, y + 1.6), (x - 4, y + 1.6), (x - 6.6, y)], 'A', 1.6, .5, .8); d.vol(ell(x, y - 3, 6.6, 2.4), 'A', 1.4, .76, .8)
        d.plat(ell(x, b - 3.2 * n + .2, 3.6, 1.1), 'B', .56)
@forme('billet')
def _(d):
    A = lambda p: rot(p, -24, (16, 16)); m = d.masque(A(rc(-14.6, -8, 14.6, 8)))
    for x in (-14.6, 14.6): m &= ~d.masque(A(ell(x, 0, 3)))
    d.vol(m, 'B', 1.8, .7, .7); d.plat(A(rc(-10.4, -5.6, 5.6, 5.6)), 'B', .52); d.plat(A(etoile(-2.4, 0, 5, 2.4)), 'A', .66, (-.03, -.03), True)
    for y in (-6, -3, 0, 3, 6): d.plat(A(rc(7.4, y - .7, 8.4, y + .8)), 'A', .3)
@forme('bout_papier')
def _(d):
    d.vol([(6, 5), (13, 3), (16, 6), (22, 2.6), (27.6, 5), (25.6, 11), (28.6, 16), (25, 20), (27, 27), (20, 25.6), (16, 29.6), (12, 26), (5, 28.6), (7, 21), (3.4, 15), (7, 11)], 'B', 1.6, .7, .8)
    for y, a, b in ((9, 10, 22), (13, 9, 20), (17, 10, 24), (21, 10, 17)): d.plat(trait([(a, y + 1), (b, y - .6)], .6), 'A', .4)
    d.vol(ell(21, 22, 2.8), 'R', 2, .54, .8)
@forme('sac_dos')
def _(d):
    m = d.masque(ell(16, 5.6, 5, 4.6)) & ~d.masque(ell(16, 5.6, 2.9, 2.6)); d.vol(m, 'M', 1.2, .54, .8)
    for q in (lambda p: p, sym): d.vol(q([(6.6, 14), (2, 17), (2, 26), (6.6, 28)]), 'A', 2.2, .5, .8)
    d.vol(bez([(6, 16), (5, 3), (27, 3), (26, 16)]) + [(27, 28), (24, 30.4), (8, 30.4), (5, 28)], 'A', 4.4, .6, .9); d.vol(bez([(5.6, 14), (6, 3), (26, 3), (26.4, 14)]) + bez([(26.4, 14), (20, 19), (12, 19), (5.6, 14)]), 'A', 3.4, .72, .8); d.vol(rc(8.6, 20.6, 23.4, 28.4), 'A', 2.2, .64, .8)
    for x in (10, 20): d.vol(rc(x - .2, 9, x + 2.2, 20.6), 'M', 1, .54, .8); d.vol(rc(x - .8, 16.4, x + 2.8, 19.6), 'Y', 1.2, .72, .8)
    d.vol(rc(14.4, 22, 17.6, 25), 'Y', 1.2, .7, .8)
@forme('bougie')
def _(d):
    d.vol(ell(16, 27.4, 11, 3.4), 'S', 2, .56, .8); d.vol([(10.6, 12), (21.4, 12), (21.8, 27), (10.2, 27)], 'A', 4, .66, .9); d.vol([(10.4, 12), (13, 10.4), (19, 10.6), (21.6, 12), (21.4, 17), (19.6, 18.4), (18.4, 14.6), (14.6, 14.6), (13.4, 20), (11.4, 20)], 'A', 1.6, .8, .7)
    d.plat(rc(15.5, 8, 16.5, 11.4), 'K', .1); d.vol(bez([(16, .4), (22, 6), (19, 10), (16, 10)]) + bez([(16, 10), (13, 10), (10, 6), (16, .4)]), 'B', 3, .7, .8); d.plat(ell(16, 7.4, 1.3, 2), 'W', .92)
@forme('flamme')
def _(d):
    d.vol(bez([(17, .8), (16, 9), (30, 12), (28, 22)]) + bez([(28, 22), (26, 33), (6, 33), (4, 22)]) + bez([(4, 22), (4, 16), (8, 14), (8, 8)]) + bez([(8, 8), (13, 12), (16, 8), (17, .8)]), 'A', 5, .6, .9)
    d.vol(bez([(17, 12), (17, 17), (24, 18), (22.6, 24)]) + bez([(22.6, 24), (21, 32), (10, 32), (9, 24)]) + bez([(9, 24), (10, 19), (16, 19), (17, 12)]), 'B', 4, .72, .8, bord=False); d.plat(ell(16, 26, 3, 3.6), 'W', .92)
@forme('bombe')
def _(d):
    d.vol(ell(15, 19, 11.6), 'K', 8, .52, 1); d.vol(rot(rc(-3.4, -3, 3.4, 2), 40, (22.4, 10.4)), 'S', 1.8, .6, .8); d.plat(trait(bez([(24, 8.4), (27, 3), (28, 6), (30, 4)]), .8), 'M', .6); d.plat(etoile(29, 4, 3.6, 1.6, 4), 'A', .85, bord=True)
    for x in (11, 17.4): d.plat(ell(x, 18, 1.5, 3), 'W', .92)
    for x in (9.4, 20): d.vol(ell(x, 29.6, 3.6, 1.9), 'A', 1.6, .66, .8)
@forme('allumettes')
def _(d):
    for i, (a, b) in enumerate((((8, 29), (6, 6)), ((13.6, 30), (15, 4)), ((20, 29.6), (25, 7)))): d.vol(trait([a, b], 1.3), 'M', 1.2, .66 - .03 * i, .8); d.vol(ell(b[0], b[1], 2.7, 3.6), 'A', 2.2, .62, .9)
@forme('corde_roulee')
def _(d):
    for i, y in enumerate((25, 20.4, 15.8)):
        d.vol(ell(15, y, 12.6 - i * .4, 5), 'A', 2.6, .5 + .07 * i, .9)
        for x in range(5, 27, 4): d.plat(trait([(x, y + 4.4 - abs(x - 15) * .17), (x + 1.8, y + 1.6 - abs(x - 15) * .12)], .5), 'A', .28)
    d.plat(ell(15, 15, 7, 2.2), 'K', .15); d.vol(trait(bez([(24, 14), (33, 8), (24, 2), (19, 5)]), 1.7), 'A', 1.5, .66, .8)
@forme('boule8')
def _(d): d.vol(ell(16, 16, 14), 'K', 10, .5, 1); d.vol(ell(14.6, 14, 6.6), 'W', 3, .76, .6); anneau(d, 14.6, 11.4, 2.7, 1.1, 'K', 1, .3, .5); anneau(d, 14.6, 16.2, 3, 1.2, 'K', 1, .3, .5)
@forme('ballon_plage')
def _(d):
    for k, m in enumerate('RWPWYW'): d.plat([(12, 11)] + ell(16, 16, 14, None, 60 * k + 10, 60 * k + 70, 10), m, .66 - .16 * math.sin(math.radians(60 * k + 10)), (-.008, -.012))
    q = d.masque(ell(16, 16, 14)); d.plat(q & ~d.masque(ell(15, 15, 13.6)), 'K', .3); d.vol(ell(12, 11, 2), 'W', 1.6, .8, .5); d.eclat(9, 8, 1)
@forme('botte')
def _(d): d.vol([(9, 3), (20, 3), (20.4, 15), (24, 18), (29.6, 20.6), (30.4, 26), (7, 26), (7.6, 14)], 'A', 4.4, .58, .9); d.vol(rc(6.6, 25.4, 30.6, 29), 'M', 1.6, .44, .8); d.vol(rc(8, 1.8, 21, 6.4), 'A', 1.9, .7, .8); [d.plat(trait([(15.4, y), (20.4, y + 1)], .6), 'W', .7) for y in (9, 12, 15)]; d.vol([(10, 17), (14.6, 16), (15, 21), (10.6, 21.6)], 'B', 1.4, .6, .8)
@forme('pendentif_brise')
def _(d):
    d.plat(trait(bez([(5, 1), (7, 9), (14, 12)]), .9), 'A', .74); d.plat(trait(bez([(27, 1), (25, 9), (18, 12)]), .9), 'A', .5)
    for p, t in (([(14, 11), (6, 17), (8, 26), (14, 30), (12.4, 24), (15, 20), (12, 16)], .62), ([(18.4, 11.6), (26, 17), (24.6, 25), (18, 30.4), (16.4, 25), (19, 21), (16, 16)], .52)): d.vol(p, 'A', 2, t, .9)
    d.plat([(12.6, 17.6), (9, 20), (11.6, 26), (12.2, 23), (13.6, 20.4)], 'B', .8, bord=True); d.plat([(18, 17), (22.6, 20), (19, 27), (18.4, 24.4), (20.4, 21)], 'B', .5, bord=True)
@forme('boucle')
def _(d):
    d.vol(rc(.8, 11, 9, 21), 'M', 2, .52, .8); m = d.masque([(8, 5), (25, 5), (28, 8), (28, 24), (25, 27), (8, 27), (5, 24), (5, 8)]) & ~d.masque(rc(10, 10, 23, 22)); d.vol(m, 'A', 2.4, .62, .95); d.vol(trait([(8, 16), (20, 19)], 1.4), 'A', 1.3, .74, .8)
    d.plat(trait([(22, 4), (20, 7), (23, 9), (21, 12)], .7), 'K', .1); d.vol([(27, 19), (31, 22), (28, 25)], 'A', 1.3, .5, .8)
@forme('couronne')
def _(d):
    d.vol([(3, 7), (9, 14), (11, 4.6), (16, 11), (21, 4.6), (23, 14), (29, 7), (27, 27), (5, 27)], 'A', 3, .64, .95); d.vol([(4.6, 22), (27.4, 22), (27, 28.4), (5, 28.4)], 'A', 1.8, .58, .9)
    for x, y in ((3, 6.4), (11, 3.8), (21, 3.8), (29, 6.4)): d.vol(ell(x, y, 2), 'B', 1.8, .7, .85)
    for x, r in ((9, 1.7), (16, 2.6), (23, 1.7)): d.vol([(x, 25.2 - r), (x + r, 25.2), (x, 25.2 + r), (x - r, 25.2)], 'B', 1.6, .74, .85)
    d.vol([(16, 13), (18.6, 16.6), (16, 20.2), (13.4, 16.6)], 'B', 2, .72, .85); d.eclat(8, 17, 1)
@forme('paratonnerre')
def _(d):
    d.vol(trait([(6, 29), (19, 11)], 1.5), 'A', 1.4, .6, .9); d.vol(ell(20, 9.6, 3.4), 'A', 3, .64, .95); d.vol(trait([(21, 8), (25.6, 1.6)], lambda t: 1.4 - t), 'A', 1.2, .7, .8)
    for t in (.15, .5): x, y = 6 + 13 * t, 29 - 18 * t; d.vol(rot(rc(-3.4, -1.2, 3.4, 1.2), 36, (x, y)), 'A', 1.1, .56, .9)
    d.plat([(28.6, 9), (22, 17), (25.6, 17.2), (20.6, 26), (30, 15), (26.4, 14.8), (30, 9.6)], 'Y', .9, bord=True); d.plat([(10, 4), (6, 9.6), (8.4, 9.8), (5, 15), (12, 8.4), (9.6, 8.2), (12, 4.4)], 'Y', .9, bord=True)
@forme('lance')
def _(d):
    d.vol(trait([(2.6, 29.4), (22, 10)], 1.4), 'M', 1.3, .58, .85); A = lambda p: rot(p, 45, (22, 10)); d.plat(A([(-3.6, 0), (0, -12.4), (0, 2)]), 'A', .82, bord=True); d.plat(A([(3.6, 0), (0, -12.4), (0, 2)]), 'A', .5, bord=True); d.vol(A(rc(-2, 1, 2, 4)), 'B', 1.4, .6, .8)
    for s in (-1, 1): d.vol(A([(s * 1.4, 4), (s * 5.4, 9), (s * 2.6, 12), (s * .6, 7)]), 'B', 1.6, .62, .8)
@forme('burin')
def _(d): A = lambda p: rot(p, 45, (16, 16)); d.vol(A([(-2, -3), (2, -3), (3.2, -14), (-3.2, -14)]), 'S', 1.9, .64, .95); d.plat(A([(-3.2, -14), (3.2, -14), (2.6, -18), (-2.6, -18)]), 'S', .9, bord=True); d.vol(A([(-3.4, -3.6), (3.4, -3.6), (4, 11), (2.6, 14.6), (-2.6, 14.6), (-4, 11)]), 'A', 3, .58, .95); d.vol(A(rc(-3.8, -5, 3.8, -2)), 'B', 1.4, .64, .8); d.vol(A(rc(-4, 8.6, 4, 10.8)), 'B', 1.2, .64, .8)
@forme('livres')
def _(d):
    for i, (x, y, m) in enumerate(((3, 21.6, 'A'), (6, 14, 'B'), (4, 6.4, 'A'))): d.vol(rc(x, y, x + 22, y + 7.4), m, 2, .56 + .04 * i, .8); d.plat(rc(x + 5, y + 1.8, x + 22.4, y + 5.6), 'W', .72, (0, -.06)); d.plat(rc(x + 5, y + 3.4, x + 22, y + 4), 'W', .4); d.plat(rc(x + 1.6, y + .6, x + 3, y + 6.8), 'Y', .7)


# ==== Lot 2 : tous les objets restants (demande de Moran, 28 décembre 2026 : « finis tous les dessins »). Écrit dans assets/icones-plus.js, chargé seulement si une page en a besoin. ====
# Beaucoup de ces formes portent un emblème : « forme:emblème », un autre dessin réduit de moitié ou un visage, posé par assets/icones.js (ANCRES).
AVANT = set(FORMES)
def cerf(d, m, x, y, r): d.vol(ell(x, y, r), m, r, .74, .8)

# Bijoux
@forme('medaille')
def _(d):
    d.vol([(9, 1), (14, 1), (18, 9), (13, 11)], 'C', 1.4, .6, .8); d.vol([(23, 1), (18, 1), (14, 9), (19, 11)], 'C', 1.4, .5, .8)
    d.vol(ell(16, 19.4, 11.6), 'A', 2.6, .62, .95); d.vol(ell(16, 19.4, 8.8), 'B', 1.6, .5, -.5)
@forme('chevaliere')
def _(d): anneau(d, 16, 21, 10, 6.6, 'A', 2, .6, .95); d.vol(ell(16, 11.6, 10.4, 10), 'A', 2.4, .64, .95); d.vol(ell(16, 11.6, 8, 7.6), 'B', 1.5, .5, -.5)
@forme('insigne')
def _(d):
    d.vol([(16, .8), (20.4, 4.4), (27.6, 4.4), (27.6, 11.6), (31.2, 16), (27.6, 20.4), (27.6, 27.6), (20.4, 27.6), (16, 31.2), (11.6, 27.6), (4.4, 27.6), (4.4, 20.4), (.8, 16), (4.4, 11.6), (4.4, 4.4), (11.6, 4.4)], 'A', 2.8, .6, .95)
    d.vol(ell(16, 16, 9.4), 'B', 1.6, .5, -.5)
    for x, y in ((6.4, 6.4), (25.6, 6.4), (6.4, 25.6), (25.6, 25.6)): cerf(d, 'C', x, y, 1.6)
@forme('relique')
def _(d):
    for s in (0, 1):
        for i, p in enumerate(([(10, 12), (.6, 4), (3, 14)], [(10, 17), (.8, 12), (4, 20)], [(11, 22), (2.4, 20), (7, 26)])): d.vol(sym(p) if s else p, 'C', 1.6, .7 - .05 * i, .9)
    d.vol([(16, 1), (24, 6), (25, 20), (16, 31), (7, 20), (8, 6)], 'A', 2.6, .62, .95); d.vol(ell(16, 15, 8), 'B', 1.6, .5, -.5); d.vol(ell(16, 27, 1.8), 'C', 1.6, .74, .8)
@forme('sacoche')
def _(d):
    d.vol(bez([(8, 9), (-2, 20), (4, 32), (16, 31)]) + bez([(16, 31), (28, 32), (34, 20), (24, 9)]), 'A', 6, .58, .9); d.vol([(9, 1.6), (13, 3.4), (16, 1.4), (19, 3.4), (23, 1.6), (22, 8), (10, 8)], 'A', 2.6, .68, .9); d.vol(rc(8, 7.4, 24, 10.6), 'B', 1.6, .66, .9)
    d.vol(trait(bez([(20, 9), (26, 11), (25, 17)]), .8), 'B', .8, .6, .8); cerf(d, 'B', 25, 18, 1.5)
# Améliorations de minions, de familiers, portails de l'île, cristaux d'île
@forme('borne')
def _(d):
    d.vol([(4, 12), (28, 12), (30, 30), (2, 30)], 'A', 3, .56, .8); d.vol([(16, .8), (22, 5), (20, 11.6), (12, 11.6), (10, 5)], 'B', 2.6, .72, .9); d.vol([(3, 11), (29, 11), (29.6, 14), (2.4, 14)], 'A', 1.4, .74, .8); d.eclat(14, 5, 1)
@forme('socle')
def _(d):
    d.plat([(16, 1), (26, 12), (16, 25)], 'A', .5, (0, -.01), True); d.plat([(16, 1), (6, 12), (16, 25)], 'A', .78, (0, -.01), True); d.vol([(7, 23), (25, 23), (28, 30.6), (4, 30.6)], 'B', 2.4, .58, .85); d.vol(rc(8.6, 21.4, 23.4, 24.6), 'B', 1.4, .72, .8)
@forme('maison')
def _(d):
    d.vol(rc(5, 14, 27, 30.4), 'B', 2, .6, .6); d.vol([(16, 1), (31, 14.6), (28, 17.4), (16, 7), (4, 17.4), (1, 14.6)], 'A', 2, .62, .9); d.vol([(16, 6), (26, 15), (6, 15)], 'B', 2, .7, .5, bord=False)
@forme('serre')
def _(d):
    d.vol([(4, 30.4), (4, 14)] + bez([(4, 14), (5, 1), (27, 1), (28, 14)]) + [(28, 30.4)], 'W', 2, .74, .5); d.vol([(6, 28.6), (6, 14)] + bez([(6, 14), (7, 4), (25, 4), (26, 14)]) + [(26, 28.6)], 'B', 3, .62, .7)
    for x in (10.6, 21.4): d.plat(rc(x - .6, 5, x + .6, 29), 'W', .8)
    d.plat(rc(5, 13.4, 27, 14.6), 'W', .8); d.vol(rc(2.6, 27.4, 29.4, 31), 'A', 1.5, .6, .8)
@forme('plan')
def _(d):
    d.vol([(3, 5), (27, 2), (29, 26), (5, 29.6)], 'P', 2, .52, .4)
    for k in range(1, 5): d.plat(trait([(3 + k * .4, 5 + k * 5), (27 + k * .4, 2 + k * 5)], .28), 'P', .78); d.plat(trait([(3 + k * 4.8, 5 - k * .6), (5 + k * 4.8, 29.6 - k * .7)], .28), 'P', .78)
    d.vol(trait([(1.8, 5.6), (28.2, 2.4)], 1.8), 'A', 1.6, .66, .8)
@forme('fragment')
def _(d):
    P = [(5, 6), (13, 2), (20, 4), (28, 3), (30, 14), (27, 20), (29, 27), (20, 30), (13, 27), (5, 29.6), (2, 20), (4.6, 13)]; d.vol(P, 'A', 3.4, .56, .95); d.plat([(20, 4), (18, 9), (22, 12), (28, 3)], 'A', .82); d.plat([(5, 29.6), (9, 23), (13, 27)], 'A', .28); d.plat(trait([(30, 14), (25, 15), (27, 20)], .5), 'A', .2)
@forme('rune')
def _(d): d.vol([(10, 2), (22, 2), (29.6, 9), (30, 22), (23, 30), (9, 30), (2, 22), (2.4, 9)], 'S', 4, .5, .9); d.vol([(11.6, 5.4), (20.4, 5.4), (26.4, 11), (26.4, 21), (20.6, 26.8), (11.4, 26.8), (5.6, 21), (5.6, 11)], 'K', 1.4, .5, -.5); d.plat(ell(16, 16, 9), 'B', .3)
# Boissons et flacons
@forme('flacon')
def _(d): d.vol(rc(11.6, 1, 20.4, 5.6), 'M', 1.8, .62, .9); d.vol([(12, 5), (20, 5), (20, 9), (28, 12), (28, 28), (25.6, 31), (6.4, 31), (4, 28), (4, 12), (12, 9)], 'W', 2.6, .74, .6); d.vol([(6, 14), (26, 14), (26, 27.4), (24.6, 29.2), (7.4, 29.2), (6, 27.4)], 'A', 3, .56, .8); d.plat(rc(7.4, 12, 9, 26), 'W', .97)
@forme('tasse')
def _(d):
    for x in (11, 17): d.plat(trait(bez([(x, 8), (x - 4, 5), (x + 4, 3.6), (x, .6)]), .7), 'W', .8)
    anneau(d, 24.6, 19, 6, 3.4, 'A', 1.3, .6, .9); d.vol([(4, 11), (24, 11), (23, 28), (20, 30.4), (8, 30.4), (5, 28)], 'A', 4, .62, .9); d.vol(ell(14, 11.4, 10, 3), 'A', 1, .78, .6); d.vol(ell(14, 11.6, 8.2, 2), 'B', 1.4, .5, .7)
@forme('gobelet')
def _(d): d.vol(trait([(18, 9), (22, .8), (26, 1.6)], .9), 'R', .9, .66, .8); d.vol([(6, 9), (26, 9), (23, 31), (9, 31)], 'A', 4, .62, .9); d.vol([(5, 6.6), (27, 6.6), (27.6, 11), (4.4, 11)], 'W', 1.8, .72, .8); d.plat([(7.2, 16), (24.8, 16), (24, 23), (8, 23)], 'B', .62, (-.02, 0), True)
@forme('canette')
def _(d): d.vol([(8, 4), (24, 4), (25.6, 7), (25.6, 27), (24, 30.6), (8, 30.6), (6.4, 27), (6.4, 7)], 'A', 5, .58, 1); d.vol(ell(16, 4, 8, 2.4), 'S', 1.4, .74, .7); d.plat(ell(16, 3.6, 2.6, 1), 'S', .3); d.plat([(17.6, 9), (10, 19), (15, 19), (13, 27), (22, 15.6), (17, 15.6), (20, 9)], 'B', .82, (0, 0), True)
@forme('chope')
def _(d):
    anneau(d, 24, 18, 6.4, 3.6, 'B', 1.4, .6, .9); d.vol([(4, 7), (23, 7), (24, 30.4), (3, 30.4)], 'A', 4, .58, .9)
    for y in (11, 25): d.vol(rc(3.4, y, 23.8, y + 2.8), 'B', 1.3, .64, .8)
    for x, y, r in ((6, 6, 3.4), (12, 4.6, 4), (19, 6, 3.8)): d.vol(ell(x, y, r), 'W', 3, .76, .6)
# Gâteaux et confiseries
@forme('gateau_nappe')
def _(d):
    d.vol(rc(4, 14, 28, 29), 'B', 3, .6, .7); d.plat(rc(4, 21, 28, 23), 'W', .8); d.vol(ell(16, 10.4, 13, 5), 'A', 3, .7, .8, bord=False); d.vol([(3, 10), (29, 10), (29, 18)] + bez([(29, 18), (27, 24), (25, 17)]) + bez([(25, 17), (22, 15), (21, 19)]) + bez([(21, 19), (18.6, 25), (16.6, 18)]) + bez([(16.6, 18), (14, 15), (13, 19)]) + bez([(13, 19), (10, 25), (8, 17)]) + bez([(8, 17), (5, 23), (3, 18)]), 'A', 2, .6, .8, bord=False)
    d.vol(rc(2, 28, 30, 31), 'S', 1.3, .7, .8); d.vol(rc(15, 1.6, 17, 9), 'C', 1, .7, .8); d.plat([(16, -.6), (17.6, 2), (16, 3.4), (14.4, 2)], 'Y', .95)
@forme('petit_gateau')
def _(d):
    d.vol([(6, 17), (26, 17), (23, 31), (9, 31)], 'B', 3, .58, .8)
    for x in (10.4, 14.4, 18.4, 22): d.plat(trait([(x, 18), (x + (16 - x) * .16, 30.6)], .45), 'B', .25)
    d.vol(ell(16, 16, 12, 5), 'A', 4, .58, .9); d.vol(ell(16, 10.4, 8.8, 4.8), 'A', 4, .64, .9); d.vol(ell(16, 5.6, 5, 4), 'A', 3.4, .7, .9); cerf(d, 'C', 16.4, 2.6, 2.4)
    for x, y in ((9, 16), (14, 12), (20, 9.6), (23, 16)): d.plat(ell(x, y, .9), 'C', .8)
@forme('sucre_orge')
def _(d):
    p = bez([(12, 31), (13, 14), (14, 0), (25, -1), (27, 12)]); d.vol(trait(p, 2.6), 'W', 2.4, .74, .8); m = d.masque(trait(p, 2.6))
    for y in range(-6, 40, 6): d.plat(m & d.masque([(0, y + 4), (32, y - 10), (32, y - 7), (0, y + 7)]), 'A', .6)
@forme('ourson')
def _(d):
    for x in (9.4, 22.6): d.vol(ell(x, 5, 3.2), 'A', 2.6, .6, .9)
    for x in (6.6, 25.4): d.vol(ell(x, 18, 3, 4), 'A', 2.6, .56, .9)
    for x in (10.6, 21.4): d.vol(ell(x, 27.6, 4, 3.4), 'A', 3, .56, .9)
    d.vol(ell(16, 20.6, 8.6, 8.4), 'A', 6, .62, .9); d.vol(ell(16, 9.4, 8.6, 7.4), 'A', 6, .66, .9); d.plat(ell(16, 11.6, 3, 2.2), 'A', .92)
    for x in (12.4, 19.6): d.plat(ell(x, 8.4, 1.1), 'A', .1)
@forme('pain_epice')
def _(d):
    d.vol(rc(2, 13, 30, 18.6), 'A', 2.6, .6, .8)
    for x in (10.4, 21.6): d.vol(ell(x, 27, 3.6, 4.4), 'A', 3, .58, .8)
    d.vol(rc(9, 13, 23, 26), 'A', 4, .62, .7, bord=False); d.vol(ell(16, 8, 7), 'A', 5, .66, .8)
    for x in (13.4, 18.6): d.plat(ell(x, 7, 1), 'W', .9)
    d.plat(trait(bez([(12.6, 10), (16, 13), (19.4, 10)]), .5), 'W', .9)
    for y in (16.6, 21): cerf(d, 'R' if y < 18 else 'V', 16, y, 1.5)
    for x in (3.4, 27.4): d.plat(rc(x, 13.6, x + 1.2, 18), 'W', .9)
@forme('cornet')
def _(d):
    d.vol([(8, 15), (24, 15), (16, 31.4)], 'B', 3, .6, .8)
    for k in range(3): d.plat(trait([(10 + k * 4, 16), (18 + k * 1.6, 26 - k * 3)], .35), 'B', .3); d.plat(trait([(22 - k * 4, 16), (14 - k * 1.6, 26 - k * 3)], .35), 'B', .3)
    d.vol(ell(11, 11.6, 5.8), 'A', 4.6, .6, .9); d.vol(ell(21, 11.6, 5.8), 'C', 4.6, .58, .9); d.vol(ell(16, 6, 5.4), 'W', 4.4, .72, .8)
@forme('gommes')
def _(d): d.vol(ell(16, 12, 11, 10.8), 'W', 3, .8, .5); [d.vol(ell(x, y, 2.7), m, 2.3, .64, .9) for x, y, m in ((11, 8, 'R'), (17, 6, 'Y'), (22, 10, 'P'), (9.6, 14, 'V'), (15.6, 12.4, 'B'), (21, 16, 'R'), (15, 18, 'Y'))]; d.vol([(7, 21.4), (25, 21.4), (28, 31), (4, 31)], 'A', 3, .6, .9); d.vol(rc(13, 24.6, 19, 28.4), 'S', 1.2, .74, .8)
@forme('frites')
def _(d):
    for i, (x, y, e) in enumerate(((7, 6, -1), (11, 2, 0), (15, 5, 0), (19, 1.4, 0), (23, 5, 1), (13, 8, 0), (21, 8, 0))): d.vol([(x - 1.4 + e, y), (x + 1.6 + e, y), (x + 1.4, 22), (x - 1.4, 22)], 'B', 1.3, .7 - .03 * i, .9)
    d.vol([(4, 12)] + bez([(4, 12), (12, 20), (20, 20), (28, 12)]) + [(25, 31), (7, 31)], 'A', 3, .58, .9)
@forme('burger')
def _(d):
    d.vol([(3, 23), (29, 23), (28, 28), (25, 30), (7, 30), (4, 28)], 'A', 2.6, .56, .8); d.vol(rc(2.4, 18.6, 29.6, 23.6), 'M', 2.2, .4, .8); d.plat([(3, 17), (29, 17), (25, 20.6), (21, 18.4), (17, 22), (13, 18.4), (8, 20.8)], 'Y', .84, (0, 0), True); d.vol(trait(bez([(2, 16), (9, 20), (12, 12), (17, 17), (22, 20), (24, 13), (30, 16)]), 1.4), 'V', 1.3, .66, .8)
    d.vol([(2.6, 14)] + bez([(2.6, 14), (4, 1), (28, 1), (29.4, 14)]), 'A', 5, .64, .9)
    for x, y in ((10, 7), (15, 5), (21, 7), (17, 9.6), (25, 10.6), (7, 11)): d.plat(ell(x, y, .9, .6), 'W', .9)
@forme('sandwich')
def _(d): d.vol([(2, 24), (28, 14), (30, 18), (4, 29)], 'A', 2, .56, .8); d.vol(trait(bez([(3, 22), (10, 24), (14, 15), (20, 19), (26, 18), (29, 12)]), 1.5), 'V', 1.4, .66, .8); d.vol([(2.6, 20.6), (28.6, 10.6), (29, 13.4), (3, 23.6)], 'B', 1.4, .6, .8); d.vol([(3, 16), (20, 3), (29, 9.6), (3.4, 20.6)], 'A', 3, .7, .8)
@forme('oeuf_plat')
def _(d): d.vol(bez([(3, 18), (0, 6), (16, 2), (24, 6)]) + bez([(24, 6), (36, 12), (28, 26), (20, 27)]) + bez([(20, 27), (10, 33), (5, 26), (3, 18)]), 'W', 3, .78, .6); d.vol(ell(16, 16, 6.2), 'A', 5, .66, .9)
# Fruits et légumes
@forme('banane')
def _(d):
    for i, p in enumerate(([(8, 4), (4, 20), (14, 28), (28, 26)], [(8, 4), (12, 16), (20, 21), (30, 17)])): d.vol(trait(bez(p), lambda t: .8 + 3.2 * math.sin(math.pi * min(1, .12 + .84 * t))), 'A', 3, .6 + .06 * i, .9)
    d.vol(rc(6, 1, 10, 6), 'M', 1.4, .5, .8)
@forme('mais')
def _(d):
    d.vol(bez([(16, 1), (24, 4), (24, 24), (16, 28)]) + bez([(16, 28), (8, 24), (8, 4), (16, 1)]), 'A', 5, .62, .8)
    for y in range(4, 26, 3):
        for x in (12, 16, 20): d.plat(ell(x, y + (x % 8) * .3, 1.4, 1.1), 'A', .9 if x < 18 else .68)
    d.vol(bez([(16, 31), (4, 28), (2, 16), (5, 8)]) + bez([(5, 8), (9, 20), (12, 26), (16, 31)]), 'V', 2.6, .62, .9); d.vol(bez([(16, 31), (28, 28), (30, 16), (27, 8)]) + bez([(27, 8), (23, 20), (20, 26), (16, 31)]), 'V', 2.6, .5, .9)
@forme('baies')
def _(d):
    d.vol(trait(bez([(16, 14), (14, 8), (19, 5), (18, 1)]), .9), 'M', .9, .56, .8)
    for s in (0, 1): p = bez([(17, 8), (22, 1), (30, 3), (31, 6)]) + bez([(31, 6), (25, 11), (19, 11), (17, 8)]); d.vol(sym(p) if s else p, 'B', 2, .6, .9)
    for x, y, r in ((9, 15, 4.8), (22, 15, 4.8), (15.6, 18, 5), (10.6, 24, 4.8), (21, 24.6, 4.8)): d.vol(ell(x, y, r), 'A', 4, .6, .95); d.plat(ell(x - 1.4, y - 1.6, 1), 'A', .97)
@forme('oignon')
def _(d):
    for p in ([(16, 10), (15, 5), (10, 4), (9, 1)], [(16, 10), (17, 5), (22, 5), (22, .6)]): d.vol(trait(bez(p), 1.2), 'V', 1.2, .62, .8)
    d.vol(bez([(16, 6), (19, 11), (32, 12), (29, 23)]) + bez([(29, 23), (26, 31), (6, 31), (3, 23)]) + bez([(3, 23), (0, 12), (13, 11), (16, 6)]), 'A', 7, .6, .9)
    for x in (9, 22): d.plat(trait(bez([(16, 9), (x, 15), (x, 22), (16, 29)]), .4), 'A', .34)
    d.plat(trait([(16, 29), (14, 31.6)], .5), 'M', .5); d.plat(trait([(16, 29), (18.4, 31.6)], .5), 'M', .5)
@forme('laitue')
def _(d):
    for i, (x, y, r) in enumerate(((8, 11, 7), (24, 11, 7), (7, 21, 6.4), (25, 21, 6.4), (16, 8, 7), (16, 25, 6.4))): d.vol(ell(x, y, r), 'A', 4, .5 + .03 * (i % 3), .9)
    d.vol(ell(16, 17, 8.4, 9), 'A', 6, .74, .8); [d.plat(trait(bez([(16, 25), (16, 18), (x, 11)]), .5), 'W', .8) for x in (11, 16, 21)]
@forme('betterave')
def _(d):
    for p in ([(16, 13), (13, 7), (7, 6), (6, 1)], [(16, 13), (16, 7), (15, 4), (16, .6)], [(16, 13), (19, 7), (25, 7), (26, 2)]): d.vol(trait(bez(p), lambda t: .8 + 1.8 * t), 'V', 1.6, .62, .9)
    d.vol(bez([(16, 11), (30, 10), (29, 25), (17, 27)]) + [(16, 31.6)] + bez([(15, 27), (3, 25), (2, 10), (16, 11)]), 'A', 6, .58, .95)
@forme('agrume')
def _(d): d.vol(ell(16, 18, 12.6, 12), 'A', 8, .6, .9); [d.plat(ell(x, y, .7), 'A', .36) for x, y in ((10, 22), (15, 26), (21, 23), (24, 17), (19, 14))]; d.vol(trait([(16, 7.4), (16.6, 3)], 1), 'M', 1, .5, .8); d.vol(bez([(16.4, 6), (20, -1), (28, 1), (29, 4)]) + bez([(29, 4), (24, 9), (19, 8), (16.4, 6)]), 'V', 2, .62, .9)
@forme('rondelle')
def _(d):
    d.vol(ell(16, 16, 14), 'A', 3, .56, .9); d.vol(ell(16, 16, 11.4), 'B', 3, .74, .5); d.vol(ell(16, 16, 3.4), 'W', 2.6, .8, .5)
    for a in range(0, 360, 36): x, y = 16 + 6 * math.cos(math.radians(a)), 16 + 6 * math.sin(math.radians(a)); d.plat(ell(x, y, 1, 1), 'K', .2)
@forme('coco')
def _(d): d.vol(ell(16, 17, 13.4, 13), 'M', 5, .46, .9); d.vol(ell(16, 14, 10.4, 7.4), 'W', 2, .8, .5); d.vol(ell(16, 15, 7.6, 5), 'A', 3, .72, -.4); d.vol(trait([(19, 15), (25, 1)], 1), 'R', 1, .66, .8)
@forme('noix')
def _(d): d.vol(bez([(16, 2), (30, 3), (31, 26), (16, 30)]) + bez([(16, 30), (1, 26), (2, 3), (16, 2)]), 'A', 8, .6, .8); d.plat(trait(bez([(16, 2), (13, 11), (19, 21), (16, 30)]), .7), 'A', .2); [d.plat(trait(bez(p), .5), 'A', .34) for p in ([(6, 9), (12, 12), (7, 17), (12, 22)], [(25, 8), (20, 12), (27, 17), (21, 23)], [(9, 5), (13, 8)])]
@forme('plante')
def _(d):
    d.vol(rc(8, 23, 24, 27), 'M', 1.6, .62, .8); d.vol([(9, 26), (23, 26), (21, 31.4), (11, 31.4)], 'M', 2.4, .52, .8)
    for i, p in enumerate(([(16, 24), (4, 22), (1, 12)], [(16, 24), (28, 22), (31, 12)], [(16, 24), (8, 14), (8, 2)], [(16, 24), (24, 14), (24, 2)], [(16, 24), (17, 12), (16, 0)])): d.vol(trait(bez(p), lambda t: .5 + 3 * math.sin(math.pi * (.1 + .88 * t))), 'A', 2.2, .56 + .04 * i, .9)
    for x, y in ((8, 9), (24, 9), (16, 5.6), (4, 15), (28, 15)): cerf(d, 'B', x, y, 1.7)
# Meubles
@forme('chaise')
def _(d):
    d.vol([(7, 2), (21, 1), (22, 17), (8, 18)], 'A', 2, .6, .8); [d.plat(rc(x, 4, x + 1.2, 16), 'A', .3) for x in (11.4, 16.4)]
    for x, y in ((6.4, 30), (20, 31.4), (25.6, 27)): d.vol(rc(x - 1.2, 19, x + 1.6, y), 'A', 1.2, .46, .8)
    d.vol([(6, 17), (22, 16), (28.6, 20), (28.6, 22.6), (12, 24.4), (5, 20)], 'B', 1.8, .68, .8)
@forme('transat')
def _(d): d.vol(trait([(4, 30), (24, 17)], 1), 'M', 1, .56, .8); d.vol(trait([(28, 30), (10, 17)], 1), 'M', 1, .48, .8); d.vol([(9, 1), (22, 1), (24, 14), (30, 22), (15, 25), (11, 15)], 'A', 2, .64, .8); [d.plat([(9 + k * 4.4, 1), (11 + k * 4.4, 1), (13 + k * 4.4, 14.4), (17.4 + k * 5, 24.4 - k), (15 + k * 5, 24.8 - k), (11 + k * 4.4, 15)], 'B', .72) for k in range(3)]
@forme('banc')
def _(d):
    for x in (5, 24): d.vol(rc(x, 18, x + 3, 30), 'A', 1.4, .44, .8)
    for y in (4, 9.4): d.vol(rc(2, y, 30, y + 4), 'A', 1.5, .64, .8)
    for x in (4, 25): d.vol(rc(x, 3, x + 3, 18), 'B', 1.4, .56, .8)
    d.vol([(3, 15), (29, 15), (31, 21), (1, 21)], 'A', 1.8, .7, .8)
@forme('table')
def _(d):
    for x in (5, 24): d.vol(rc(x, 13, x + 3, 30.4), 'B', 1.4, .5, .8)
    d.vol([(6, 6), (26, 6), (31, 12), (1, 12)], 'A', 2, .74, .6); d.vol(rc(1, 11.4, 31, 15.4), 'A', 1.5, .5, .8)
@forme('etagere')
def _(d):
    d.vol(rc(3, 1.6, 29, 30.4), 'A', 2, .56, .8)
    for y in (4, 12.6, 21.2): d.plat(rc(5.4, y, 26.6, y + 7), 'A', .12)
    for x, y, m, h in ((6, 4, 'R', 6), (9, 4, 'P', 5), (12, 4, 'V', 6.4), (21, 4, 'B', 4), (7, 12.6, 'B', 5), (18, 12.6, 'Y', 6), (21, 12.6, 'R', 6), (9, 21.2, 'V', 5), (12, 21.2, 'Y', 6), (20, 21.2, 'P', 5)): d.vol(rc(x, y + 7 - h, x + 2.8, y + 7), m, 1.2, .62, .8)
@forme('commode')
def _(d):
    d.vol(rc(3, 5, 29, 28.4), 'A', 2, .56, .8); d.vol(rc(1.6, 2.4, 30.4, 6.4), 'A', 1.4, .72, .8); [d.vol(rc(x, 27, x + 3, 31), 'A', 1.2, .4, .8) for x in (4, 25)]
    for y in (8.4, 18): d.vol(rc(5.4, y, 26.6, y + 8), 'B', 1.6, .64, .7); cerf(d, 'Y', 12, y + 4, 1.3); cerf(d, 'Y', 20, y + 4, 1.3)
@forme('lit')
def _(d): d.vol(rc(1.6, 6, 5, 28), 'M', 1.6, .6, .8); d.vol(rc(27.6, 15, 30.6, 28), 'M', 1.6, .5, .8); d.vol(rc(4, 17, 28, 25), 'A', 3, .6, .8); d.vol([(5, 12), (13, 12), (14, 18), (5, 18)], 'W', 2.4, .8, .6); d.plat(rc(14, 17.6, 16, 24.6), 'B', .8)
@forme('canape')
def _(d):
    [d.vol(rc(x, 27, x + 3, 31), 'M', 1.2, .5, .8) for x in (5, 24)]; d.vol([(4, 8), (7, 5), (25, 5), (28, 8), (28, 22), (4, 22)], 'A', 3, .6, .9); d.plat(rc(15.6, 7, 16.6, 18), 'A', .28); d.vol(rc(5, 17, 16, 24), 'B', 2.4, .68, .8); d.vol(rc(16, 17, 27, 24), 'B', 2.4, .62, .8)
    [d.vol(rc(x, 13, x + 5.4, 28.4), 'A', 2.6, .64, .9) for x in (.8, 25.8)]; d.vol(rc(5.6, 23.4, 26.4, 28.4), 'A', 2, .5, .8)
@forme('tabouret')
def _(d): [d.vol([(x, 12), (x + 2.6, 12), (x + 2.6 + e, 31), (x + e, 31)], 'B', 1.2, .5, .8) for x, e in ((7, -2.6), (22, 2.6), (14.6, 0))]; d.vol(ell(16, 9, 13, 6), 'A', 4, .66, .9)
@forme('lampadaire')
def _(d): d.vol(rc(14.8, 12, 17.2, 29), 'S', 1.2, .5, .9); d.vol(ell(16, 29, 7, 2.4), 'S', 1.6, .56, .8); d.vol([(10, 1.6), (22, 1.6), (28, 15), (4, 15)], 'A', 3, .72, .8); d.plat(rc(5, 13.4, 27, 15), 'B', .5)
@forme('cheminee')
def _(d):
    d.vol(rc(3, 6, 29, 30.6), 'A', 2, .54, .7); [d.plat(rc(3.6 + (r % 2) * 3 + c * 6.6, 8 + r * 4, 9 + (r % 2) * 3 + c * 6.6, 11 + r * 4), 'A', .7 - .06 * (c % 2)) for r in range(5) for c in range(4) if 3.6 + (r % 2) * 3 + c * 6.6 < 24]; d.vol(rc(1, 3, 31, 7.4), 'M', 1.6, .66, .8)
    d.plat([(8, 30)] + bez([(8, 30), (7, 11), (25, 11), (24, 30)]), 'K', .12, (0, 0), True); d.vol(bez([(10, 29), (8, 20), (15, 21), (15, 14)]) + bez([(15, 14), (22, 18), (24, 24), (21, 29)]), 'C', 3, .6, .7); d.plat(ell(16, 26, 2.6, 3.2), 'Y', .92); d.vol(trait([(9, 29), (23, 29)], 1.3), 'M', 1.2, .4, .8)
@forme('statue')
def _(d):
    d.vol(rc(5, 26, 27, 31), 'B', 1.8, .56, .8); d.vol([(11, 13), (21, 13), (23, 26.4), (9, 26.4)], 'A', 3, .58, .9); d.vol(trait([(11, 14), (6, 20), (9, 24)], 1.8), 'A', 1.7, .64, .9); d.vol(trait([(21, 14), (26, 11), (26, 4)], 1.8), 'A', 1.7, .5, .9); d.vol(ell(16, 8, 5.6), 'A', 4.4, .66, .9)
    for x in (14, 18.4): d.plat(ell(x, 8, .8), 'A', .15)
@forme('tableau')
def _(d): d.vol(rc(1.6, 4, 30.4, 28), 'A', 2, .62, .95); d.vol(rc(4.4, 7, 27.6, 25), 'B', 1.4, .6, .3); d.plat(rc(5, 18, 27, 24.6), 'V', .6); d.plat([(5, 19), (12, 10), (17, 18), (21, 13), (27, 19)], 'P', .5); cerf(d, 'Y', 22.6, 10.4, 2)
@forme('parasol')
def _(d):
    d.vol(rc(15, 8, 17, 31), 'M', 1, .6, .8); d.vol([(1, 16)] + bez([(1, 16), (4, 1), (28, 1), (31, 16)]) + bez([(31, 16), (16, 11), (1, 16)]), 'A', 5, .62, .9)
    for a, b in ((7, 11.6), (20.4, 25)): d.plat([(16, 3.4), (a, 14), (b, 13)], 'B', .72)
@forme('pot_fleur')
def _(d):
    for p in ([(16, 20), (14, 12), (8, 10)], [(16, 20), (17, 12), (16, 6)], [(16, 20), (19, 14), (25, 10)]): d.vol(trait(bez(p), .8), 'V', .8, .6, .8)
    for x, y in ((7, 9), (16, 5), (25.6, 9)):
        for a in range(0, 360, 72): d.vol(ell(x + 2.6 * math.cos(math.radians(a)), y + 2.6 * math.sin(math.radians(a)), 2), 'B', 1.6, .64, .8)
        cerf(d, 'Y', x, y, 1.5)
    d.vol(rc(6, 18, 26, 22.4), 'A', 1.8, .66, .8); d.vol([(8, 22), (24, 22), (21.6, 31), (10.4, 31)], 'A', 3.4, .54, .9)
@forme('brouette')
def _(d):
    for x, m in ((8, 'R'), (13, 'Y'), (18, 'P'), (22, 'R')): d.vol(ell(x, 10 - (x % 5), 3.2), m, 2.6, .64, .9)
    d.vol([(3, 12), (26, 12), (22, 23), (9, 23)], 'A', 2.6, .6, .9); d.vol(trait([(22, 19), (31, 13)], 1), 'M', 1, .6, .8); d.vol(trait([(20, 22), (23, 30)], 1), 'M', 1, .5, .8); d.vol(ell(8.6, 26, 5), 'K', 1.6, .6, .8); cerf(d, 'S', 8.6, 26, 2)
@forme('abreuvoir')
def _(d): d.vol([(1, 11), (31, 11), (28, 26), (4, 26)], 'A', 2.6, .56, .8); d.vol(ell(16, 11.6, 15, 4.4), 'A', 1.6, .72, .7); d.vol(ell(16, 11.8, 12.4, 2.8), 'B', 2, .68, .6); [d.vol(rc(x, 24, x + 3, 31), 'A', 1.3, .42, .8) for x in (5, 24)]
@forme('boule_neige')
def _(d):
    d.vol(ell(16, 14, 13, 13), 'P', 4, .8, .4); d.plat(d.masque(ell(16, 14, 11.6)) & d.masque(rc(0, 18, 32, 32)), 'W', .9); d.vol([(16, 4.6), (21.6, 19), (10.4, 19)], 'V', 3, .54, .9); [d.plat(ell(x, y, .8), 'W', .97) for x, y in ((8, 10), (22, 8), (24, 14), (9, 15), (13, 6))]
    d.vol([(6, 23.6), (26, 23.6), (29, 31), (3, 31)], 'A', 2.4, .58, .9)
@forme('television')
def _(d): d.vol(trait([(16, 7), (10, 1)], .7), 'S', .7, .7, .8); d.vol(trait([(16, 7), (23, .6)], .7), 'S', .7, .7, .8); d.vol(rc(2, 6.4, 30, 28.4), 'A', 4, .6, .9); d.vol(rc(5, 9.4, 22, 25.4), 'K', 2, .5, -.6); d.plat([(7, 11), (13, 11), (8, 19)], 'S', .8); cerf(d, 'B', 26, 12, 1.8); cerf(d, 'B', 26, 17.6, 1.8); [d.vol(rc(x, 28, x + 3, 31), 'K', 1.2, .5, .8) for x in (6, 23)]
@forme('radio')
def _(d): d.vol(trait([(23, 9), (28, .6)], .7), 'S', .7, .72, .8); d.vol(rc(1.6, 8, 30.4, 29), 'A', 3, .58, .9); d.vol(ell(10, 19, 6.4), 'K', 2, .56, .8); d.vol(ell(10, 19, 3), 'S', 2, .56, .8); d.vol(rc(18.6, 11.4, 28, 16), 'B', 1.4, .74, .5); [cerf(d, 'S', x, 23, 1.8) for x in (20.4, 26)]
@forme('ordinateur')
def _(d): d.vol(rc(2, 3, 30, 22.4), 'A', 2, .62, .8); d.vol(rc(4.6, 5.6, 27.4, 19.6), 'K', 1.6, .42, -.4); [d.plat(rc(6.6, 8 + k * 3, 6.6 + w, 9.2 + k * 3), 'B', .82) for k, w in enumerate((12, 7, 15, 9))]; d.vol(rc(13, 22, 19, 27), 'A', 1.4, .46, .8); d.vol(rc(6, 26.4, 26, 30.4), 'A', 1.6, .66, .8)
@forme('interrupteur')
def _(d): d.vol(rc(5, 14, 27, 30.4), 'S', 3, .56, .8); d.vol(ell(16, 19, 6, 3.4), 'K', 1.6, .5, -.5); d.vol(trait([(16, 19), (22, 6)], 1.4), 'S', 1.3, .74, .8); d.vol(ell(23, 5, 4), 'A', 3.4, .62, .95); cerf(d, 'B', 9, 27, 1.4)
# Armes et outils
def oblique(d): return lambda p: rot(p, 45, (16, 16))
@forme('hachoir')
def _(d): d.vol(trait([(3, 29), (15, 17)], 1.8), 'B', 1.7, .58, .9); d.vol([(12, 14), (22, 2), (30, 9), (30, 15), (19, 24)], 'A', 2.4, .62, .95); d.plat(trait([(20.4, 23), (30, 13.6)], .8), 'A', .95); d.plat(ell(22.4, 7, 1.3), 'K', .1)
@forme('fourche')
def _(d):
    A = oblique(d); d.vol(A(rc(-1.2, -4, 1.2, 20)), 'B', 1.1, .58, .9); d.vol(A(rc(-7, -6, 7, -3.4)), 'A', 1.2, .64, .9)
    for x in (-6, 0, 6): d.vol(A([(x - 1.2, -5), (x + 1.2, -5), (x + .6, -18), (x - .6, -18)]), 'A', 1.1, .68, .9)
@forme('masse')
def _(d):
    d.vol(trait([(3, 29), (18, 14)], 1.7), 'B', 1.6, .58, .9)
    for a in range(0, 360, 45): x, y = 21 + 9.4 * math.cos(math.radians(a)), 11 + 9.4 * math.sin(math.radians(a)); d.vol(trait([(21, 11), (x, y)], lambda t: 2.6 - 2.4 * t), 'A', 1.6, .7, .8)
    d.vol(ell(21, 11, 6.8), 'A', 5, .6, .95)
@forme('pieu')
def _(d): A = oblique(d); d.vol(A([(-3, 17), (3, 17), (3.4, -6), (0, -20), (-3.4, -6)]), 'A', 2.8, .6, .9); [d.vol(A(rc(-3.6, y, 3.6, y + 2.4)), 'B', 1.2, .6, .8) for y in (3, 8)]
@forme('rapiere')
def _(d):
    A = oblique(d); d.vol(A([(-1, 8), (1, 8), (.6, -20), (-.6, -20)]), 'A', .9, .7, .8); m = d.masque(ell(9.6, 22.4, 5.6)) & ~d.masque(ell(9.6, 22.4, 3.8)); d.vol(m, 'B', 1.1, .64, .9); d.vol(A(rc(-5, 6.6, 5, 8.6)), 'B', 1.1, .68, .9); d.vol(A(rc(-1.3, 9, 1.3, 18)), 'M', 1.2, .54, .9)
@forme('epee_flamme')
def _(d):
    A = oblique(d); d.vol(A(bez([(-3, 7), (-7, 0), (1, -6), (-4, -12)]) + bez([(-4, -12), (0, -18), (1, -20), (2, -21)]) + bez([(2, -21), (4, -12), (2, -9), (5, -4)]) + bez([(5, -4), (7, 2), (3, 5), (3, 7)])), 'A', 2.6, .64, .9); d.plat(A([(-.8, 6), (.8, 6), (.6, -13), (-.4, -13)]), 'B', .9)
    d.vol(A(rc(-6.4, 6.6, 6.4, 9.4)), 'B', 1.4, .56, .9); d.vol(A(rc(-1.6, 9, 1.6, 18)), 'K', 1.4, .6, .9)
@forme('epee_large')
def _(d): A = oblique(d); d.plat(A([(-4.4, 7), (0, 7), (0, -20), (-4.4, -14)]), 'A', .84, (0, 0), True); d.plat(A([(4.4, 7), (0, 7), (0, -20), (4.4, -14)]), 'A', .54, (0, 0), True); d.plat(A(rc(-.7, -13, .7, 6)), 'B', .62); d.vol(A([(-8, 6), (8, 6), (7, 9.6), (-7, 9.6)]), 'B', 1.7, .62, .9); d.vol(A(rc(-1.6, 9.4, 1.6, 16)), 'M', 1.5, .54, .9); d.vol(A(ell(0, 18, 2.6)), 'B', 2.2, .7, .9)
@forme('epee_dents')
def _(d):
    A = oblique(d); P = [(0, -20)]
    for k in range(6): P += [(4.6, -14 + k * 3.4), (2.6, -13 + k * 3.4)]
    d.vol(A(P + [(2.6, 7), (-2.6, 7)] + [(-x, y) for x, y in P[:0:-1]]), 'A', 2.2, .64, .95); d.vol(A([(-7, 4.6), (-5, 8), (5, 8), (7, 4.6), (6, 10), (-6, 10)]), 'B', 1.6, .6, .9); d.vol(A(rc(-1.6, 10, 1.6, 18.6)), 'B', 1.4, .48, .9)
@forme('couteau')
def _(d): A = oblique(d); d.vol(A([(-2.6, 4), (2.6, 4), (2.6, -9), (-2.6, -17)]), 'A', 2, .66, .95); d.vol(A(rc(-3.4, 3.4, 3.4, 5.4)), 'S', 1, .5, .8); d.vol(A([(-2, 5.4), (2, 5.4), (2.8, 15), (-1.6, 16)]), 'B', 1.9, .6, .9); [d.plat(A(ell(.2, y, .7)), 'S', .9) for y in (8, 12)]
@forme('tapette')
def _(d):
    d.vol(trait([(2, 30), (18, 14)], .9), 'B', .9, .6, .9); m = d.masque(rot(rc(-6.6, -9, 6.6, 7), 45, (21, 11))); d.vol(m, 'A', 2, .62, .7)
    for x in (-3.6, 0, 3.6):
        for y in (-6, -2.4, 1.2, 4.4): d.plat(rot(rc(x - .9, y - .9, x + .9, y + .9), 45, (21, 11)), 'A', .14)
@forme('hache_lourde')
def _(d): d.vol(trait([(3, 30), (23, 6)], 1.6), 'M', 1.5, .58, .9); d.vol([(14, 11)] + bez([(14, 11), (8, 8), (6, 3), (7, .8)]) + bez([(7, .8), (16, -1), (23, 1), (25, 4)]) + [(22, 9)], 'A', 2.4, .66, .95); d.vol([(20, 13)] + bez([(20, 13), (26, 18), (27, 24), (25, 27)]) + bez([(25, 27), (32, 22), (33, 12), (29, 7)]) + [(25, 7)], 'A', 2.4, .52, .95); d.vol(rot(rc(-3, -3.6, 3, 3.6), 40, (20.6, 9)), 'B', 2, .6, .9); d.vol(ell(4, 29, 2), 'B', 1.6, .6, .8)
@forme('pioche_gemme')
def _(d): d.vol(trait([(4, 29), (22, 9)], 1.7), 'B', 1.6, .56, .9); d.vol(bez([(6, 5), (14, -1), (24, 1), (28, 5)]) + bez([(28, 5), (32, 10), (32, 20), (27, 26)]) + bez([(27, 26), (27, 14), (20, 7), (6, 5)]), 'A', 2.4, .64, .95); d.vol(rot([(0, -4.4), (3.4, 0), (0, 4.4), (-3.4, 0)], 45, (22.4, 8.6)), 'C', 2.4, .74, .9); d.vol(ell(5, 28, 2), 'C', 1.6, .66, .9)
@forme('arc_court')
def _(d):
    d.plat(trait([(8, 3), (29, 24)], .4), 'W', .8); d.vol(trait(bez([(6, 2), (14, 3), (14, 10), (19, 13)]), lambda t: .8 + 1.6 * t), 'A', 1.8, .66, .9); d.vol(trait(bez([(30, 26), (29, 18), (22, 18), (19, 13)]), lambda t: .8 + 1.6 * t), 'A', 1.8, .54, .9); d.vol(trait([(16.4, 10.6), (21.4, 15.6)], 2.4), 'B', 2, .6, .9)
    d.vol(trait(bez([(6, 2), (3, 2), (2, 5)]), 1), 'B', 1, .7, .8); d.vol(trait(bez([(30, 26), (30, 29), (27, 30)]), 1), 'B', 1, .6, .8); d.plat(trait([(8, 24), (25, 7)], .5), 'M', .7); d.plat([(26, 6), (22, 6.6), (25.4, 10)], 'S', .9); d.plat([(6, 26), (6.4, 22.6), (9.6, 25.6)], 'B', .8)
@forme('arc_orne')
def _(d):
    d.plat(trait([(5, 9), (23, 27)], .4), 'W', .85); d.vol(trait(bez([(3, 10), (7, 0), (18, 1), (22, 10)]), lambda t: 1 + 1.8 * t), 'A', 2, .66, .95); d.vol(trait(bez([(22, 29), (32, 25), (31, 14), (22, 10)]), lambda t: 1 + 1.8 * t), 'A', 2, .52, .95)
    for p in ([(10, 2.6), (8, -.4), (14, 1.6)], [(29.4, 22), (32, 24), (30.6, 18)], [(17, 2.4), (18, -1), (21, 4)], [(29.6, 15), (33, 14), (28, 11)]): d.vol(p, 'B', 1, .7, .9)
    d.vol(ell(22, 10, 3.4), 'B', 2.8, .68, .95)
@forme('sceptre_orbe')
def _(d): d.vol(trait([(3, 30), (18, 14)], 1.4), 'B', 1.3, .56, .9); [d.vol(trait(bez(p), lambda t: 1.6 - 1.2 * t), 'B', 1.2, .66, .9) for p in ([(18, 14), (10, 10), (13, 3)], [(18, 14), (24, 22), (30, 17)])]; d.vol(ell(22, 10, 6.6), 'A', 5, .62, .95); d.plat(ell(19.8, 7.6, 1.6, 1.2), 'A', .97); d.eclat(28, 3, 1)
@forme('sceptre_cristal')
def _(d): d.vol(trait([(3, 30), (17, 15)], 1.5), 'B', 1.4, .56, .9); d.vol([(14, 13), (19, 18), (21, 15), (17, 11)], 'C', 1.4, .66, .9); d.plat(rot([(-4.4, 2), (0, 5), (0, -14), (-4.4, -7)], 45, (20, 12)), 'A', .86, (0, 0), True); d.plat(rot([(4.4, 2), (0, 5), (0, -14), (4.4, -7)], 45, (20, 12)), 'A', .5, (0, 0), True); d.eclat(27, 14, 1)
@forme('baguette')
def _(d): d.vol(trait([(3, 29), (20, 12)], 1), 'B', 1, .58, .9); d.vol(etoile(22.6, 9.4, 8.6, 3.8), 'A', 2.6, .68, .9); [d.plat(ell(x, y, .9), 'A', .9) for x, y in ((8, 8), (12, 4), (28, 22), (24, 25))]
@forme('sceptre_ailes')
def _(d):
    d.vol(trait([(4, 30), (19, 13)], 1.4), 'B', 1.3, .58, .9)
    for p in ([(18, 12), (5, 11), (3, 1), (13, 5)], [(20, 14), (21, 27), (31, 29), (27, 19)]): d.vol(p, 'C', 2.2, .68, .9)
    d.vol([(20, 1), (28, 4), (31, 12), (23, 17), (15, 9)], 'A', 3, .62, .95)
# Pêche, jardin, chasse
@forme('hamecon')
def _(d): anneau(d, 21, 5, 3.6, 1.8, 'A', 1, .66, .9); d.vol(trait(bez([(21, 8), (21, 22), (21, 33), (10, 30)]) + bez([(10, 30), (4, 28), (5, 19)]), 1.5), 'A', 1.4, .62, .95); d.vol([(5, 13), (9.4, 21), (3, 21)], 'A', 1.4, .7, .9); d.vol(ell(21, 14, 3), 'B', 2.4, .66, .9); d.vol([(22, 15), (30, 19), (25, 21)], 'B', 1.4, .6, .9)
@forme('bobine')
def _(d): d.vol(ell(16, 16, 14), 'B', 2.6, .56, .8); d.vol(ell(16, 16, 11), 'A', 3, .64, .8); [d.plat(d.masque(ell(16, 16, r + .5)) & ~d.masque(ell(16, 16, r)), 'A', .3) for r in (5.6, 7.6, 9.6)]; d.vol(ell(16, 16, 4), 'B', 2, .7, .8); d.plat(ell(16, 16, 1.4), 'K', .1); d.vol(trait(bez([(26, 20), (31, 24), (26, 28), (30, 31)]), .7), 'A', .7, .8, .6)
@forme('plomb')
def _(d): anneau(d, 16, 4.6, 3.6, 1.8, 'S', 1, .66, .9); d.vol(bez([(13.6, 7), (13, 13), (4, 16), (5, 23)]) + bez([(5, 23), (7, 32), (25, 32), (27, 23)]) + bez([(27, 23), (28, 16), (19, 13), (18.4, 7)]), 'A', 6, .58, .95); d.vol(ell(16, 21.4, 6.6), 'B', 1.6, .5, -.4)
@forme('caissette')
def _(d): d.vol([(2, 9), (30, 9), (28, 30), (4, 30)], 'A', 2.4, .58, .8); d.vol([(1, 4), (31, 4), (31, 10), (1, 10)], 'A', 2, .72, .8); [d.plat(rc(2.6, y, 29.4, y + .8), 'A', .25) for y in (16, 23)]; d.vol(rc(13.6, 7.4, 18.4, 12), 'S', 1.2, .74, .8); d.vol(ell(16, 20.4, 8), 'B', 1.4, .58, -.4)
@forme('gouvernail')
def _(d):
    for a in range(0, 180, 45): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); d.vol(trait([(16 - 15 * c, 16 - 15 * s), (16 + 15 * c, 16 + 15 * s)], 1.3), 'A', 1.2, .6, .9)
    anneau(d, 16, 16, 11, 7.8, 'A', 1.6, .62, .9); d.vol(ell(16, 16, 3.6), 'B', 2.8, .68, .9)
@forme('helice')
def _(d): d.vol(rc(1, 11.4, 14, 22), 'A', 3, .56, .9); d.plat(rc(3, 12, 4.4, 21.6), 'A', .28); d.plat(rc(8, 12, 9.4, 21.6), 'A', .28); d.vol(rc(13, 14.6, 20, 18.6), 'S', 1.6, .62, .9); d.vol(bez([(21, 15), (15, 4), (22, -1), (26, 4)]) + bez([(26, 4), (27, 10), (24, 14), (21, 15)]), 'B', 2.2, .68, .9); d.vol(bez([(21, 18), (15, 28), (22, 33), (26, 28)]) + bez([(26, 28), (27, 22), (24, 18), (21, 18)]), 'B', 2.2, .54, .9); d.vol(ell(22, 16.6, 3), 'S', 2.4, .7, .9)
@forme('entonnoir')
def _(d): d.vol([(1, 3), (31, 3), (31, 13), (24, 18), (24, 21), (20, 23), (20, 30), (12, 30), (12, 23), (8, 21), (8, 18), (1, 13)], 'A', 3, .56, .95); d.plat([(4, 5.4), (28, 5.4), (26, 9), (6, 9)], 'K', .12); d.vol([(16, 9.4), (20, 14), (16, 18.6), (12, 14)], 'B', 2, .72, .9)
@forme('cuillere_miel')
def _(d): d.vol(trait([(3, 29), (17, 15)], 1.2), 'M', 1.1, .62, .9); [d.vol(rot(ell(0, y, r, 1.7), 45, (20, 12)), 'M', 1.4, .6, .9) for y, r in ((5, 3.4), (1.6, 5), (-1.8, 5.4), (-5.2, 4.6), (-8.4, 3))]; d.vol(bez([(22, 14), (27, 16), (26, 24), (25, 29)]) + bez([(25, 29), (22, 26), (22, 20), (22, 14)]), 'A', 1.8, .68, .9)
@forme('lasso')
def _(d): anneau(d, 16, 9.6, 14, 11.2, 'A', 1.4, .64, .9, .6); d.vol(trait(bez([(24, 16), (18, 20), (10, 20), (9, 25)]) + bez([(9, 25), (9, 31), (18, 30), (24, 30)]), 1.4), 'A', 1.3, .6, .9); d.vol(rot(rc(-2, -2.6, 2, 2.6), 50, (24, 15.6)), 'B', 1.6, .66, .9)
@forme('aspirateur')
def _(d): d.vol(trait(bez([(9, 14), (4, 2), (18, -1), (25, 6)]), 1.4), 'K', 1.3, .62, .9); d.vol([(22, 5), (28, 4), (31, 13), (24, 15)], 'S', 1.6, .66, .9); d.vol(bez([(3, 24), (3, 10), (22, 10), (24, 24)]) + [(24, 28), (3, 28)], 'A', 4, .6, .95); d.vol(ell(14, 20, 4), 'B', 2.4, .7, .8); [d.vol(ell(x, 28, 2.8), 'K', 1.8, .56, .9) for x in (8, 20)]
@forme('pulverisateur')
def _(d): d.vol([(7, 12), (21, 12), (23, 30.6), (5, 30.6)], 'A', 4, .6, .9); d.vol(rc(10, 7, 18, 12.6), 'S', 1.6, .6, .8); d.vol([(8, 2), (22, 2), (22, 7), (8, 8)], 'B', 1.8, .64, .9); d.vol([(9, 7.6), (6, 12), (4, 11), (7, 6)], 'B', 1.1, .5, .8); [d.plat(ell(x, y, r), 'C', .8) for x, y, r in ((25, 3, 1), (28, 1.6, .9), (28.6, 5, 1), (25.6, 6.8, .9), (31, 3, .8))]; d.vol(rc(8.4, 18, 19.6, 26), 'W', 1.4, .8, .4); d.plat(ell(14, 22, 2.4), 'C', .6)
@forme('piege')
def _(d): d.vol(rc(2, 24, 30, 30), 'M', 2, .56, .8); d.vol([(3, 25), (5, 6), (27, 6), (29, 25)], 'A', 2, .58, .6); [d.plat(rc(x, 7, x + 2, 24), 'K', .1) for x in (8, 12.6, 17.2, 21.8)]; d.vol(rc(4, 3, 28, 7.4), 'A', 1.6, .72, .8); anneau(d, 16, 3, 3.4, 1.7, 'S', 1, .7, .8); d.vol(ell(16, 25, 3), 'B', 2.4, .7, .8)
@forme('laveuse')
def _(d): d.vol(rc(3, 2, 29, 30.4), 'A', 3, .64, .7); d.vol(rc(5, 4, 27, 8.4), 'S', 1.2, .56, .6); cerf(d, 'B', 23.6, 6.2, 1.3); d.vol(ell(16, 19, 8.6), 'S', 2, .56, .8); d.vol(ell(16, 19, 6.2), 'B', 4, .6, .8); d.plat(trait(bez([(11, 21), (14, 17), (18, 23), (21, 18)]), .7), 'W', .9)
@forme('capsule')
def _(d): d.vol(rc(9, 1.4, 23, 5.4), 'S', 1.6, .62, .9); d.vol(rc(6.4, 5, 25.6, 27), 'A', 4, .58, .8); d.vol(rc(9, 26.6, 23, 30.8), 'S', 1.6, .52, .9); d.vol(ell(16, 16, 7.6), 'B', 1.4, .5, -.4); d.plat(rc(7.6, 6, 9, 26), 'W', .95)
# Téléphones et teintures
@forme('clapet')
def _(d): d.vol([(7, 1.6), (25, 1.6), (25, 15), (7, 15)], 'A', 2.2, .64, .9); d.vol(rc(9.4, 3.8, 22.6, 13), 'B', 1.4, .6, .4); d.vol([(6, 16.4), (26, 16.4), (27, 30.6), (5, 30.6)], 'A', 2.2, .54, .9); d.vol(rc(6.4, 14.4, 25.6, 17), 'S', 1.1, .6, .9); [d.vol(rc(x, y, x + 3.2, y + 2.2), 'B', 1, .72, .6) for x in (8.6, 14.4, 20.2) for y in (19, 22.8, 26.6)]
@forme('teinture')
def _(d):
    d.vol([(5, 13), (27, 13), (25, 30.6), (7, 30.6)], 'S', 4, .6, .9); d.vol(ell(16, 13, 11.4, 4.2), 'S', 1.4, .76, .7); d.vol(ell(16, 13.2, 9.2, 2.8), 'A', 2, .7, .6); d.vol([(22, 13), (27.4, 13)] + bez([(27.4, 13), (28, 25), (23.4, 27), (23, 20)]) + bez([(23, 20), (20, 24), (19, 20), (19, 15)]), 'A', 2, .62, .9)
    d.vol(rc(8, 19.6, 18, 26.6), 'A', 1.4, .62, .7); d.vol(trait([(13, 13), (6, 1)], 1.3), 'M', 1.2, .62, .9); [d.vol(ell(x, y, r), 'A', 1.4, .7, .8) for x, y, r in ((21, 5, 2.4), (26, 7.6, 1.4), (15.4, 4, 1.3))]
# Coiffes
@forme('haut_de_forme')
def _(d): d.vol([(8, 2), (24, 2), (25, 23), (7, 23)], 'A', 5, .56, .95); d.vol(rc(7, 17, 25, 22), 'B', 2, .6, .9); d.vol(ell(16, 25, 15, 4), 'A', 2.6, .6, .9); d.plat(ell(16, 23.6, 8.6, 1.4), 'B', .35)
@forme('chapeau_pointu')
def _(d): d.vol([(19, 1), (24, 5), (21, 8), (25, 24), (7, 24), (12, 9)], 'A', 5, .56, .95); d.vol([(8.4, 18), (23.6, 18), (25, 23.4), (7, 23.4)], 'B', 2, .62, .9); d.vol(rc(13.6, 17.4, 18.6, 23.4), 'Y', 1.2, .72, .8); d.vol(ell(16, 26, 15.4, 4.2), 'A', 2.6, .6, .9)
@forme('chapeau_fete')
def _(d): d.vol([(16, 4), (26, 27), (6, 27)], 'A', 5, .6, .95); [d.plat(ell(x, y, r), 'B', .85) for x, y, r in ((15, 13, 1.4), (12, 20, 1.6), (19, 18, 1.6), (17, 24, 1.5), (23, 25, 1.2))]; d.vol(ell(16, 28, 11.6, 2.8), 'B', 2, .62, .8); [d.vol(ell(16 + 2.4 * math.cos(a), 4.4 + 2.4 * math.sin(a), 1.9), 'B', 1.5, .74, .8) for a in (0, 1.26, 2.5, 3.8, 5)]
@forme('chapeau_mou')
def _(d): d.vol(bez([(7, 21), (5, 5), (12, 1), (16, 6)]) + bez([(16, 6), (20, 1), (27, 5), (25, 21)]), 'A', 5, .58, .95); d.vol(rc(6.6, 16, 25.4, 21), 'B', 2, .62, .9); d.vol(bez([(1, 19), (8, 25), (24, 25), (31, 19)]) + bez([(31, 19), (28, 31), (4, 31), (1, 19)]), 'A', 2.6, .62, .9)
@forme('capuche')
def _(d): d.vol(bez([(16, 1), (32, 3), (31, 20), (28, 30.6)]) + bez([(28, 30.6), (20, 32), (12, 32), (4, 30.6)]) + bez([(4, 30.6), (1, 20), (0, 3), (16, 1)]), 'A', 5, .58, .95); d.vol(ell(16, 17.4, 8.6, 9.6), 'K', 3, .3, -.5); d.vol(trait([(12, 27), (11, 31.4)], .7), 'B', .7, .8, .6); d.vol(trait([(20, 27), (21, 31.4)], .7), 'B', .7, .8, .6)
@forme('bandana')
def _(d): d.vol(bez([(2, 13), (4, 1), (28, 1), (30, 13)]) + [(30, 18), (2, 18)], 'A', 5, .62, .95); d.vol(rc(1.6, 14, 30.4, 19), 'A', 1.6, .52, .8); [d.plat(ell(x, y, 1.3), 'B', .85) for x, y in ((9, 9), (16, 6.4), (23, 9), (16, 12), (7, 16.4), (25, 16.4))]; d.vol([(26, 17), (31.4, 28), (26, 26), (24, 30), (22, 19)], 'A', 2, .58, .9)

# Objets divers
@forme('tirelire')
def _(d):
    [d.vol(rc(x, 24, x + 4, 30.4), 'A', 1.6, .48, .8) for x in (8, 19)]; d.vol([(8, 10), (6, 3), (13, 7)], 'A', 1.6, .56, .8); d.vol(ell(15, 17, 12.4, 9.6), 'A', 7, .62, .9); d.vol(ell(4.6, 18, 3.6, 3.4), 'A', 2, .72, .8); [d.plat(ell(x, 18, .7), 'A', .15) for x in (3.6, 6)]; d.plat(ell(9.4, 14, 1), 'K', .1); d.plat(rc(13, 8.6, 20, 10), 'K', .1); d.vol(ell(20, 4, 3.4), 'Y', 2.4, .68, .9); d.vol(trait(bez([(27, 16), (31, 14), (29, 10)]), .8), 'A', .8, .6, .8)
@forme('liasse')
def _(d):
    for k in range(4): d.vol([(2, 22 - k * 3.6), (20, 27 - k * 3.6), (30, 19 - k * 3.6), (12, 14 - k * 3.6)], 'A', 1.4, .5 + .05 * k, .8); d.plat([(2, 22.4 - k * 3.6), (20, 27.4 - k * 3.6), (20, 29.6 - k * 3.6), (2, 24.6 - k * 3.6)], 'A', .84, (0, -.05), True); d.plat([(20, 27.4 - k * 3.6), (30, 19.4 - k * 3.6), (30, 21.6 - k * 3.6), (20, 29.6 - k * 3.6)], 'A', .4, (0, -.05), True)
    d.plat(ell(16, 9.8, 4, 2.6), 'A', .92); d.plat([(9, 13.2), (12.4, 14.2), (12.4, 27), (9, 26)], 'B', .7, (0, 0), True)
@forme('urne')
def _(d): d.vol([(11, 1.6), (21, 1.6), (21, 5), (11, 5)], 'A', 1.6, .66, .9); d.vol([(12.6, 4), (19.4, 4), (20, 9)] + bez([(20, 9), (32, 12), (28, 25), (20, 28)]) + [(12, 28)] + bez([(12, 28), (4, 25), (0, 12), (12, 9)]), 'A', 6, .58, .95); [d.vol(trait(bez(p), 1), 'A', 1, .62, .8) for p in ([(12, 5), (3, 5), (5, 13)], [(20, 5), (29, 5), (27, 13)])]; d.plat(d.masque(rc(4, 15, 28, 21)) & d.masque(ell(16, 18, 11.4, 9)), 'B', .66); d.vol(rc(10, 27.4, 22, 31), 'A', 1.6, .5, .9)
@forme('scrutin')
def _(d): d.vol([(11, 1), (21, 1), (21, 12), (11, 12)], 'W', 1.6, .8, .6); d.plat([(13, 5), (15, 7.6), (19, 3), (19, 5), (15, 9.8), (13, 7.4)], 'V', .6); d.vol([(3, 9), (29, 9), (31, 13), (1, 13)], 'A', 1.6, .74, .8); d.plat(rc(9, 10.4, 23, 12), 'K', .08); d.vol(rc(2.4, 12.6, 29.6, 30.6), 'A', 2.4, .56, .8); d.vol(etoile(16, 21.6, 6, 2.6), 'B', 1.8, .7, .8)
@forme('casse_tete')
def _(d):
    P = [(16, 1), (30, 8), (16, 15), (2, 8)]; d.plat([(2, 8), (16, 15), (16, 31), (2, 24)], 'K', .3, (0, 0), True); d.plat([(30, 8), (16, 15), (16, 31), (30, 24)], 'K', .2, (0, 0), True); d.plat(P, 'K', .3, (0, 0), True)
    for u in range(3):
        for v in range(3):
            c = 'RYVPWR'[(u * 2 + v) % 6]; a, b = u * 4.6 + .7, v * 5.2 + .8; d.plat([(2.4 + a, 9 + a * .5 + b), (6 + a, 10.8 + a * .5 + b), (6 + a, 14.4 + a * .5 + b), (2.4 + a, 12.6 + a * .5 + b)], c, .74); d.plat([(16.6 + a, 15.8 - a * .5 + b), (20.2 + a, 14 - a * .5 + b), (20.2 + a, 17.6 - a * .5 + b), (16.6 + a, 19.4 - a * .5 + b)], 'PRWYVP'[(u + v * 2) % 6], .5); x, y = 16 + (u - v) * 4.6, 3.6 + (u + v) * 2.3; d.plat([(x, y - 1.8), (x + 3.6, y), (x, y + 1.8), (x - 3.6, y)], 'WVRYPV'[(u * 2 + v * 3) % 6], .9)
@forme('nichoir')
def _(d): d.vol(rc(14.4, 24, 17.6, 31.4), 'M', 1.4, .5, .8); d.vol(rc(6, 11, 26, 26), 'B', 2, .62, .7); d.vol([(16, 1), (31, 13), (28, 16), (16, 7), (4, 16), (1, 13)], 'A', 2, .62, .9); d.plat(ell(16, 17, 3.6), 'K', .08, (0, 0), True); d.vol(rc(15.2, 21.4, 16.8, 25), 'M', .8, .7, .8)
@forme('ballon_sport')
def _(d): m = d.masque(ell(16, 16, 14.4)); d.vol(m, 'A', 9, .6, .95); [d.plat(m & d.masque(p), 'B', .4) for p in (trait([(1, 16), (31, 16)], .55), trait([(16, 1), (16, 31)], .55), trait(bez([(5, 4), (13, 12), (13, 20), (5, 28)]), .55), trait(bez([(27, 4), (19, 12), (19, 20), (27, 28)]), .55))]
@forme('sapin')
def _(d):
    d.vol(rc(14, 25, 18, 31), 'M', 1.6, .5, .8)
    for y, w in ((14, 13), (8, 10), (3, 7)): d.vol([(16, y - 3), (16 + w, y + 12), (16 - w, y + 12)], 'A', 4, .6 + (14 - y) * .01, .9)
    for x, y, m in ((9, 23, 'R'), (17, 22, 'Y'), (23, 24, 'P'), (12, 16, 'Y'), (20, 16, 'R'), (16, 10, 'P')): d.vol(ell(x, y, 1.4), m, 1.2, .72, .8)
    d.vol(etoile(16, 2.6, 3.4, 1.5), 'B', 1.2, .8, .7)
@forme('peluche')
def _(d):
    for s in (0, 1): d.vol(sym(ell(6, 19, 4.6, 3.4)) if s else ell(6, 19, 4.6, 3.4), 'A', 3, .56, .9)
    d.vol(ell(16, 22, 11.6, 9), 'A', 6, .6, .9); d.vol(ell(16, 24, 7.4, 6), 'B', 4, .7, .7); d.vol(ell(16, 10.6, 10, 8.6), 'A', 7, .64, .9); d.vol(ell(16, 13.6, 4.6, 3), 'B', 2.6, .74, .7)
    [d.plat(ell(x, 9, 1.4, 1.7), 'K', .08) for x in (11.4, 20.6)]; d.plat(ell(16, 12.4, 1.4, 1), 'K', .1); [d.plat(trait([(16, 3.4 + k * 1.8), (17.6, 3 + k * 1.8)], .3), 'A', .2) for k in range(3)]
@forme('marmite')
def _(d): d.vol(bez([(3, 11), (-1, 32), (33, 32), (29, 11)]), 'A', 6, .54, .95); d.vol(ell(16, 10.6, 14, 4.6), 'A', 2, .7, .8); d.vol(ell(16, 10.6, 11, 3), 'B', 2, .68, .7); [d.vol(ell(x, y, r), 'B', 1.6, .76, .7) for x, y, r in ((11, 8, 2.4), (18, 6.4, 3), (23, 9, 1.8), (15, 2.6, 1.6))]; [d.vol(rc(x, 27, x + 3, 31.4), 'A', 1.3, .44, .8) for x in (6, 23)]
@forme('trou_noir')
def _(d): anneau(d, 16, 16, 15.4, 11, 'B', 2, .6, .8, .5); d.vol(ell(16, 16, 9), 'K', 5, .2, -.4); d.plat(d.masque(ell(16, 16, 9.8)) & ~d.masque(ell(16, 16, 8.6)), 'A', .9); d.plat(d.masque(trait(bez([(1.4, 17), (8, 25), (24, 25), (30.6, 17)]), 1.6)), 'A', .84); [d.eclat(x, y, 1) for x, y in ((5, 5), (27, 26))]
@forme('atome')
def _(d):
    for a in (0, 60, 120): m = d.masque(rot(ell(0, 0, 14.4, 5.4), a)) & ~d.masque(rot(ell(0, 0, 12.8, 3.9), a)); d.vol(m, 'B', .9, .68, .8)
    d.vol(ell(16, 16, 4.6), 'A', 3.6, .66, .95); [cerf(d, 'A', x, y, 1.8) for x, y in ((30, 16), (9, 3.6), (9, 28.4))]
@forme('tesseract')
def _(d):
    C = [(6, 9), (16, 3), (26, 9), (26, 22), (16, 29), (6, 22)]; d.plat([C[0], C[1], C[2], (16, 15)], 'A', .84, (0, 0), True); d.plat([C[0], (16, 15), C[4], C[5]], 'A', .6, (0, 0), True); d.plat([C[2], C[3], C[4], (16, 15)], 'A', .4, (0, 0), True); I = [(16 + (x - 16) * .5, 16 + (y - 16) * .5) for x, y in C]
    d.vol(I, 'B', 3, .7, .8); [d.plat(trait([p, q], .4), 'W', .85) for p, q in zip(C, I)]
@forme('loupe')
def _(d): d.vol(trait([(20, 20), (29, 29.4)], 2), 'B', 1.8, .56, .9); d.vol(ell(13, 13, 11.4), 'S', 2, .6, .9); d.vol(ell(13, 13, 8.6), 'A', 5, .74, .5); d.plat(trait(bez([(7, 14), (7, 8), (13, 7)]), .8), 'W', .97)
@forme('ancre')
def _(d): anneau(d, 16, 5, 4, 2, 'A', 1.1, .64, .9); d.vol(rc(14.4, 8, 17.6, 29), 'A', 1.5, .6, .9); d.vol(rc(8, 10.6, 24, 13.6), 'A', 1.4, .66, .9); d.vol(trait(bez([(3, 20), (6, 31), (26, 31), (29, 20)]), 1.7), 'A', 1.6, .56, .9); [d.vol(p, 'A', 1.4, .66, .9) for p in ([(1, 23), (3, 15), (8, 21)], [(31, 23), (29, 15), (24, 21)])]; d.plat(ell(20, 27, 2, 1), 'B', .6); d.plat(ell(12, 12, 1.6, .8), 'B', .6)
@forme('cerveau')
def _(d):
    d.vol(bez([(16, 4), (4, -2), (-2, 14), (4, 22)]) + bez([(4, 22), (8, 30), (24, 30), (28, 22)]) + bez([(28, 22), (34, 14), (28, -2), (16, 4)]), 'A', 6, .62, .9); d.plat(trait(bez([(16, 4), (15, 12), (17, 18), (16, 27)]), .6), 'A', .2)
    [d.plat(trait(bez(p), .55), 'A', .32) for p in ([(5, 9), (10, 7), (8, 14), (13, 12)], [(4, 17), (9, 15), (9, 22), (14, 19)], [(27, 9), (22, 7), (24, 14), (19, 12)], [(28, 17), (23, 15), (23, 22), (18, 19)])]
@forme('organe')
def _(d): d.vol(bez([(10, 3), (28, -1), (33, 14), (26, 25)]) + bez([(26, 25), (20, 33), (8, 30), (10, 22)]) + bez([(10, 22), (19, 17), (3, 14), (10, 3)]), 'A', 6, .6, .95); d.vol(trait(bez([(13, 16), (6, 17), (6, 25), (2, 27)]), 1.4), 'B', 1.3, .62, .9); [d.plat(trait(bez(p), .5), 'B', .4) for p in ([(15, 7), (22, 8), (24, 15)], [(15, 26), (21, 24), (23, 18)])]
@forme('coquille')
def _(d): d.vol([(16, 30)] + bez([(16, 30), (4, 26), (-2, 10), (6, 5)]) + bez([(6, 5), (12, 0), (20, 0), (26, 5)]) + bez([(26, 5), (34, 10), (28, 26), (16, 30)]), 'A', 5, .62, .9); [d.plat(trait([(16, 28), (x, y)], .5), 'B', .4) for x, y in ((4, 10), (9.6, 5), (16, 3.4), (22.4, 5), (28, 10))]; d.vol([(11, 27), (21, 27), (22, 31), (10, 31)], 'A', 1.6, .6, .8)
@forme('sangsue')
def _(d): d.vol(trait(bez([(5, 26), (2, 8), (20, 32), (17, 12)]) + bez([(17, 12), (16, 2), (26, 3), (27, 9)]), lambda t: 1.6 + 3 * t), 'A', 3.4, .58, .95); d.vol(ell(27, 10.4, 4), 'B', 1.6, .5, -.4); [d.plat([(27 + 3.4 * math.cos(a) - .7, 10.4 + 3.4 * math.sin(a)), (27 + 3.4 * math.cos(a) + .7, 10.4 + 3.4 * math.sin(a)), (27 + 1.4 * math.cos(a), 10.4 + 1.4 * math.sin(a))], 'W', .95) for a in (0, 1.57, 3.14, 4.71)]
@forme('crabe')
def _(d):
    for s in (0, 1):
        F = sym if s else (lambda p: p); [d.vol(F(trait(bez(p), 1)), 'A', 1, .56, .8) for p in ([(9, 21), (3, 20), (1, 25)], [(10, 24), (5, 25), (4, 30)])]; d.vol(F(trait(bez([(8, 17), (3, 15), (4, 9)]), 1.4)), 'A', 1.3, .6, .8); d.vol(F([(1, 9), (1, 2), (4, 5), (8, 1), (9, 8), (5, 11)]), 'A', 1.8, .68, .9); d.vol(F(trait([(12.6, 15), (12, 10)], .7)), 'A', .7, .6, .8); d.plat(F(ell(12, 9, 1.4)), 'K', .1)
    d.vol(ell(16, 20.6, 9.4, 6.6), 'A', 5, .62, .95); d.plat(trait(bez([(12, 23), (16, 25.6), (20, 23)]), .5), 'B', .4)
@forme('neuf')
def _(d): d.vol([(4, 4), (24, 2), (29, 9), (29, 29), (5, 30)], 'W', 2, .78, .5); d.plat([(24, 2), (29, 9), (23, 9)], 'W', .5, (0, 0), True); d.vol(rc(8, 7, 19, 11), 'A', 1.2, .62, .7); [d.plat(rc(8, y, 25 - (y % 3) * 2, y + 1.2), 'K', .5) for y in (14, 17, 20)]; d.vol(ell(22, 25, 3.4), 'B', 2.4, .66, .9); d.plat([(20, 27), (22, 26), (24, 27), (24.4, 31.6), (22, 30), (19.6, 31.6)], 'B', .5)
@forme('marteau')
def _(d): d.vol(trait([(3, 30), (19, 14)], 1.8), 'B', 1.7, .58, .9); d.vol(rot([(-9, -5), (9, -5), (10, 4), (-10, 4)], 45, (21, 11)), 'A', 3, .6, .95); [d.plat(rot(rc(x, -5, x + 1.4, 4), 45, (21, 11)), 'C', .7) for x in (-6, 4.6)]
@forme('cloche_verre')
def _(d): d.vol([(4, 27)] + bez([(4, 27), (3, -2), (29, -2), (28, 27)]), 'W', 3, .76, .6); d.vol([(6.4, 26)] + bez([(6.4, 26), (6, 2), (26, 2), (25.6, 26)]), 'P', 3, .74, .4); d.vol(rc(2, 26, 30, 31), 'A', 2, .6, .9); d.vol(ell(16, 2.4, 2), 'A', 1.5, .7, .8); d.plat(trait(bez([(8, 21), (7.6, 12), (11, 7)]), .8), 'W', .98)
@forme('palette')
def _(d): d.vol(bez([(16, 3), (34, 2), (34, 20), (24, 19)]) + bez([(24, 19), (17, 19), (24, 29), (15, 29)]) + bez([(15, 29), (-3, 28), (-1, 5), (16, 3)]), 'A', 3, .64, .8); [d.vol(ell(x, y, 2.6), m, 2, .66, .9) for x, y, m in ((8, 11, 'R'), (14.6, 7.6, 'Y'), (22, 8, 'V'), (7, 18.6, 'P'), (11, 24, 'B'))]; d.plat(ell(26, 13.6, 1.8), 'K', .1)
@forme('nuee')
def _(d): [d.vol(ell(x, y, r), 'A', r * .8, t, .9) for x, y, r, t in ((9, 19, 7, .56), (23, 19.6, 7, .52), (16, 12, 8, .66), (16, 21, 7, .6))]; [d.plat(ell(x, y, 1), 'B', .9) for x, y in ((12, 11), (19, 14), (9, 19), (22, 20), (16, 23))]
@forme('tas_pierre')
def _(d):
    for x, y, r, t in ((9, 23, 7.6, .56), (23, 23.4, 7.4, .5), (16, 11, 8.4, .64)): d.vol([(x - r, y + 1), (x - r * .6, y - r * .8), (x + r * .3, y - r), (x + r, y - r * .2), (x + r * .8, y + r * .8), (x - r * .5, y + r * .9)], 'A', 3, t, .95); d.plat([(x - r * .3, y - r * .5), (x + r * .2, y - r * .6), (x, y - r * .1)], 'B', .8)
@forme('ampoule_soin')
def _(d): A = oblique(d); d.vol(A(rc(-5, 13, 5, 15.6)), 'S', 1.2, .62, .9); d.vol(A(rc(-1, 6, 1, 13)), 'S', 1, .6, .9); d.vol(A(rc(-3.6, -8, 3.6, 7)), 'W', 2.4, .78, .6); d.vol(A(rc(-2.6, -6.6, 2.6, 3)), 'A', 2, .6, .9); d.vol(A(rc(-4.6, 6, 4.6, 8)), 'S', 1, .7, .9); d.vol(A(rc(-.6, -19, .6, -8)), 'S', .6, .74, .8)
@forme('tuba')
def _(d): d.vol(bez([(16, 13), (13, 5), (6, 4), (3, 1)]) + bez([(3, 1), (12, -1), (26, -1), (29, 1)]) + bez([(29, 1), (25, 4), (21, 5), (20, 13)]), 'A', 3, .66, .95); d.vol(trait(bez([(18, 11), (18, 30), (6, 33), (6, 22)]) + bez([(6, 22), (6, 15), (13, 15), (13, 22)]), 2.2), 'A', 2, .58, .95); [d.vol(rc(20.6, y, 25, y + 2.6), 'B', 1.2, .68, .9) for y in (14, 18.4, 22.8)]; d.vol(trait([(13, 22), (24, 27)], 1.2), 'A', 1.2, .6, .9)
LOT2 = set(FORMES) - AVANT


def code(r):
    """Palette de la forme, puis suites « nombre de cases, numéro de couleur » ; un point pour le vide."""
    pal, s, n, avant = [], '', 0, None
    for c in [c for q in r for c in q] + [None]:
        if c == avant: n += 1; continue
        if avant is not None: s += (str(n) if n > 1 else '') + ('.' if avant == '' else chr(97 + pal.index(avant)) if pal.index(avant) < 26 else chr(65 + pal.index(avant) - 26))
        if c and c not in pal: pal.append(c)
        avant, n = c, 1
    return ''.join(pal) + ' ' + re.sub(r'\d*\.$', '', s)


if __name__ == '__main__':
    tout = {**{k: esquisse(v) for k, v in ESQUISSES.items() if k not in FORMES}, **FORMES}
    racine = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); f = os.path.join(racine, 'icones.js'); js = open(f, encoding='utf8').read()
    corps = {plus: ''.join(f"    {k}: '{code(d.rendre())}',\n" for k, d in sorted(tout.items()) if (k in LOT2) == plus) for plus in (False, True)}
    js, n = re.subn(r'(  // <formes>[^\n]*\n  const D = \{\n).*?(  \};\n  // </formes>)', lambda m: m[1] + corps[False] + m[2], js, flags=re.S); assert n == 1
    open(f, 'w', encoding='utf8').write(js)
    open(os.path.join(racine, 'icones-plus.js'), 'w', encoding='utf8').write("// Suite des dessins d'assets/icones.js, écrite par scripts/formes.py, ne pas modifier à la main. Chargée par icones.js la première fois qu'une page montre l'un d'eux.\n(d => typeof module === 'object' ? module.exports = d : Icones.ajouter(d))({\n" + corps[True] + "  });\n")
    print(len(tout), 'formes, dont', len(FORMES), 'dessinées à la main,', len(corps[False]) // 1024, 'ko et', len(corps[True]) // 1024, 'ko à part')
