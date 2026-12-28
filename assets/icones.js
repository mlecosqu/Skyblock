// Icônes des objets : dessins originaux de 16 x 16 pixels ombrés par le code, blocs et têtes en cubes vus comme dans l'inventaire.
// Aucune texture de Mojang ou d'Hypixel : seuls le type d'objet, la couleur du cuir et le reflet viennent de data/icones.js.
// Partie pure (spec, peindre) testée par tests/icones.test.js. Une « spec » est un texte : « dessin,couleur A,couleur B,couleur C,reflet ».
const Icones = (() => {
  // A B C : couleurs de l'objet, ombrées d'office. a b c : reflet clair ; x y z : creux sombre. M bois, S acier, Y or, W blanc, K noir, R rouge, V vert, P bleu.
  // « ^ » : dessin symétrique, seule la moitié gauche est écrite. « . » : vide.
  const D = {
    epee: '|.............AAA|............AaAA|...........AaAA|..........AaAA|.........AaAA|........AaAA|.......AaAA|..BB..AaAA|..BBBAaAA|...BBBAA|...BBBB|..MMBBBB|.MMM..BB|BBM|BB',
    dague: '||||...........AAA|..........AaAA|.........AaAA|........AaAA|....BB.AaAA|....BBBaAA|.....BBBA|....MMBBB|...MMM.BB|..BMM|..BB',
    katana: '|..............AA|.............AaA|............AaA|...........AaA|..........AaA|.........AaA|........AaA|.......AaA|......AaA|...B.AaA|...BBaA|....BB|...MMBB|..MM|.MM',
    houe: '|......AAAA|.....AAAAAA|.........MAA|.........MMM|........MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..MMM|.MMM|.MM',
    faux: '|...AAAAAA|..AAaaaAAAA|.AAA....AAMM|.AA......MMM|.A......MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..MMM|.MMM|.MM',
    pioche: '|....AAAAA|...AaaaAAAM|.......AAMMMA|........MMMAA|.......MMMAaA|......MMM.AaA|.....MMM..AaA|....MMM...AaA|...MMM....AAA|..MMM......A|.MMM|.MM',
    hache: '|......AAA|.....AaAAA|....AaAAAAM|....AAAAAMMM|.....AAAMMMA|......AMMMAAA|......MMMAAAA|.....MMM.AAA|....MMM...A|...MMM|..MMM|.MMM|.MM',
    pelle: '|............AAA|...........AaAAA|..........AaAAAA|..........AAAAAA|..........MAAAA|.........MMMAA|........MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..MMM|.MMM|.MM',
    arc: '|.......AAAAAA|.....AAAAA.AAA|....AAA....S|...AAA....S|..AAA....S|..AA....S|.AAA...S|.AA...S|.AA..S|.AA.S|.AAS|.AS|.AAA|..A',
    fleche: '|.............AAA|............AAAA|...........MAAA|..........MMMA|.........MMM|........MMM|.......MMM|......MMM|.....MMM|.W..MMM|WWWMMM|WWWMM|.WWWW|..WWW|...W',
    canne: '|.............AA|............AAA|...........AAAs|..........AAA.s|.........AAA..s|........AAA...s|.......AAA....s|......AAA.....s|.....AAA......s|....AAA......BB|..SAAA.......BB|..SSA|.AAS|AAA|AA',
    baton: '|............AAA|...........AAAA|..........AAAA|.........AAAA|........AAAA|.......AAAA|......AAAA|.....AAAA|....AAAA|...AAAA|..AAAA|.AAAA|.AAA|',
    tige: '|............AAA|...........AaAA|..........AaAA|.........AaAA|........AaAA|......BBaAA|......BBAA|.....AaBB|....AaABB|...AaAA|..AaAA|.AaAA|.AAA|',
    sceptre: '|..........BBBB|.........BBAABB|.........BAaAAB|.........BAAAAB|.........BBAABB|.........MBBBB|........MMM|.......MMM|......MMM|.....MMM|....MMM|...MMM|..BBM|.BBB|.BB',
    perceuse: '|.............AA|............AaA|...........AaAA|..........AaAA|.........AaAA|...BBBB.AaAA|..BBbBBBAAA|..BbCCBBBA|.BBCcCCBB|.BBCCCCBB|.BBBCCBBB|..BBBBBB|.KKBBBB|KKK|KK',
    gantelet: '|....AAAAAA|...AaAAAAAA|..AaABBABBAA|..AAABBABBAA|..AAAAAAAAAA|..AABBABBABA|AA.ABBABBABA|AaAAAAAAAAAA|AAAAAAAAAAAA|.AAAAAAAAAA|..AAAAAAAA|...CCCCCC|...CcCCCC|...CCCCCC',
    ciseaux: '|..SSS......SSS|..SsSS....SSsS|...SsSS..SSsS|....SsSSSSsS|.....SsSSsS|......SSSS|......SSSS|.....RRSSRR|....RRR..RRR|...RR.R..R.RR|...R..R..R..R|...RRRR..RRRR|....RR....RR',
    casque: '^||..AAAAAA|.AAaaaAA|.AaAAAAA|.AAAAAAA|.AAAAAAA|.AAAABBB|.AAAB...|.AAA....|.AAA....|.AA.....',
    plastron: '^|..AA....|.AAAA...|AAAAAB..|AaAAAABB|AaAAAAAA|AAAAAAAA|.AAaAAAA|...AAAAA|...AaAAA|...AAAAA|...AAAAA|...AAAAA|...ABBBB',
    jambieres: '^||..BBBBBB|..AAAAAA|..AaAAAA|..AaAAAA|..AaAAAA|..AAAAA.|..AaAA..|..AaAA..|..AAAA..|..AAAA..|..AAAA..|..BBBB..',
    bottes: '^||||||..AAAA..|..AaAA..|..AaAA..|..AAAA..|.AAAAA..|AAaAAA..|AAAAAA..|BBBBBB..',
    pomme: '|.........MM|........MM|........M.VV|....AAAAMAVV|...AaaAAAAAA|..AaaAAAAAAA|..AaAAAAAAAA|..AaAAAAAAAA|..AAAAAAAAAA|..AAAAAAAAAA|...AAAAAAAA|...AAAAAAAA|....AAA.AA',
    pain: '||..........AAA|.........AaaAA|.......AAaAAAA|......AaaBAAAA|.....AaAABAAA|....AaBAAAAA|...AaAABAAA|..AaBAAAAA|..AaABAAA|..AAAAAA|...AAA',
    carotte: '|............VV|.........V..VV|.........VVVVVV|.........AVVV|.......AAAAVV|......AaaAAA|.....AaAAAA|....AaABAA|...AaAAAA|..AaABAA|..AAAAA|.AAAA|.AA',
    patate: '|||.......AAAA|.....AAaaAAA|....AaaAAAAAA|...AaAAAABAAA|...AaABAAAAAA|..AaAAAAAAAA|..AaAAAAABAA|..AABAAAAAA|..AAAAAAAA|...AAAAAA',
    tranche: '||.............V|............VBV|...........ABVV|..........AABV|.........AAABV|........AaAABV|.......AaKABVV|......AaAAABV|.....AaKAABVV|....AaAAABVV|....BAKABBV|....VBBBVV|.....VVVV',
    gateau: '^|||...WWWWW|.WWWRWWW|WWWWWWRW|WWRWWWWW|WWWWWWWW|AWWAWWWA|AAAAAAAA|AaAAAAAA|AAAAAAAA|BBBBBBBB|.BBBBBBB',
    tarte: '||||....AAAAAA|..AAaaaaaAAA|.AaaBBBaBBBAA|AaaBBBBBBBBBAA|AaBBBBBBBBBBAA|AAABBBBBBBAAA|MAAAAAAAAAAMM|.MMMMMMMMMMM|..MMMMMMMM',
    biscuit: '|||.....AAAAA|...AAaaaAAAA|..AaaBAAAABAA|..AaAAAABAAAA|.AaABAAAAAAABA|.AaAAAABAABAAA|.AAABAAAAAAAA|..AAAAABAABAA|...AAAAAAAAA|.....AAAAA',
    viande: '||......AAAAA|....AAAaaAAAA|...AaaAABBAAAA|..AaaAABWWBAAA|..AaAAABWWBAAA|.AAaAAAABBAAAA|.AAAAAAAAAAACC|.CAAAAAAAACCC|.CCCAAAACCC|..CCCCCCC',
    cuisse: '||........AAAA|......AAaaAAA|.....AaaAAAAAA|.....AaAAAAAAA|....AaAAAAAAAA|....AaAAAAAAA|....AAAAAAAAA|....AAAAAAAA|....WAAAAAA|...WWWAA|.WWWW|.WWW|..W',
    gigot: '||.....AAAAAA|...AAaaaAAAAA|..AaaAAAAAAAAA|..AaAACCCAAAAA|..AaACBBBCAAAA|..AAACBBBCAAA|...AAACCCAAA|...AAAAAAAA|....WWAAAA|...WWW|..WWW|..WW',
    oeuf: '^|||......AA|.....AaA|....AaaA|...AaaAA|...AaAAA|...AAAAA|...AAAAA|...AAAAA|....AAAA|.....AAA',
    bol: '^|||||.BBBBBBB|MBCBBBCB|MMBBBBBB|.MMMMMMM|.MMMMMMM|..MMMMMM|...MMMMM|....MMMM',
    poisson: '||........BBB|......AAAAAA|....AAaaaaAAA|...AaaAAAAAKAA|..AaaAAAAAAAAA|B.AaAAAAABAAAA|BBAAAAAAABAAA|BBAAAAAAAAAA|BBBAACCCCC|BBB.ACCC|BBBB.BB|..BB',
    exotique: '|||.......BBBB|.B....AAWWAAA|.BB..AaaWWAAAA|.BBBAaaAWWAAKAA|..BBAaAAWWAAAAA|..BBAAAAWWAAAA|.BBBAAAAWWAAA|.BB..AAAWWAA|.B.....BBB',
    globe: '^|...C....|...CAAAA|.C.AaaAA|..AaaAAA|CAAaAAAA|.AAAKAAA|.AAAAAAB|CAAAAAAB|..BBBBBB|.C.BBBBB|....CBBB|...C...C',
    lingot: '|||||......AAAAAAA|.....AaaaaaaAA|....AaaaaaaAAA|...AaaaaaaAAAA|..AaaaaaaAAAAA|..AAAAAAAAAAA|..AAAAAAAAAA|..AAAAAAAAA',
    pepite: '|||||.......AAA|......AaaAA|....AAaAAAA|...AaaAAAAA|...AaAAAAAA|...AAAAAAA|....AAAA',
    diamant: '|||....AAAAAAAA|...AaaAaaAaAA|..AaaAaaaaAaAA|..AAAAAAAAAAAA|...AaAaaAAAAA|....AaAaAAAA|.....AaAAAA|......AAAA|.......AA',
    emeraude: '^||.....AAA|....AaaA|...AaAAx|...AaAxx|...AaAxx|...AaAxx|...AaAxx|...AAAxx|....AAAx|.....AAA',
    brut: '||......AAA|....AAaaAA|...AaaaAAAA|..AaaAAAAxAA|..AaAAAxxAAA|.AaAAAxAAAAAA|.AAAxAAAaaAAA|.AAxAAAaAAAxA|..AAAAAAAAAA|...AAA.AAA',
    taille: '||||....AAAAAAAA|...AaaaaaaaaA|..AaaaaaaaaAxA|.AAAAAAAAAAAxxA|..AaaAAAAxxxxA|...AaaAAAxxxA|....AaaAAxxA|.....AaaxxA|......AaxA|.......AA',
    pur: '|....AAAAAAAA|...AaaaaaaaAA|..AabbaaaaAAxA|.AabaaaaaAAAxxA|.AabaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaaAAAAAAAxxA|.AaaAAAAAAAxxxA|.AAAxxxxxxxxxxA|..AAxxxxxxxxxA|...AxxxxxxxxA|....AAAAAAAA',
    parfait: '|.......BB|......BaaB|..B..BaaaaB..B|...BBabbaaABB|...BabbaaaAAB|..BabbaaaAAAxB|.BaabaaaAAAAxxB|BaaaaaaAAAAAxxxB|.BaaaaAAAAAxxxB|..BaaAAAAAxxxB|...BAAAAAxxxB|...BBAAAxxxBB|..B..BAxxxB..B|......BxxB|.......BB',
    charbon: '|||......AAA|....AAaaAAA|...AaaAAAAAA|..AaAAAxxAAA|..AaAAxxAAAAA|..AAAAAAAaAAA|...AAxAAAAAA|...AAAxxAAA|....AAAAA',
    poudre: '|||||.......A|......AaA..A|..A..AaaAA|....AaaAAAA|...AaAAaAAAA|..AaAAAAAAxAA.A|.AaAAxAAaAAAAA|.AAAAAAAAAAxAA|..AAAAAAAAAAA',
    tas: '||||.......A..A|....A.AAaA|.....AaAAAA.A|..A.AaAxAAAA|...AaAAAAaAA|.A.AAAaAxAAA.A|...AAxAAAAAA|..A..AAAAA|......A...A',
    quartz: '|............A|...........AAA|..........AaAA|.........AaAA|...A....AaAA|..AAA..AaAA|..AaAAAaAA|..AaaAaAAAA|...AaaAAAaAA|...AAAAAAAAAA|....AAAA.AAA|.....AA',
    lapis: '||||......AAA|....AAaaAA|...AaaAAAAA|...AaAYAAAAA|..AAAAAAAYAA|..AAYAAAAAAA|..AAAAAYAAA|...AAAAAAA|.....AAA',
    silex: '|||........AA|......AAaA|.....AaaAA|....AaaAAA|....AaAAAA|...AaAAAA|...AaAAAA|...AAAAA|..AAAAAA|..AAAA',
    ficelle: '|...........A|...........A|..........A|......AAAA|....AA|...A|...A...AA|....AAA..A|..........A|........AA|...AAAAA|..A|..A|...AA',
    pelote: '|||....AAAAAA|...AaaAAxAAA|..AaAAxAAAxAA|..AaxAAAxAAAA|..AAAAxAAAxAA|..AxAAAAxAAAA|..AAAxAAAAxAA|...AAAxAAAAA|....AAAAAA..A|............AA',
    plume: '|............AA|..........AAaAA|.........AaaAAA|.......AAaASAAA|......AaaSSAAA|.....AaaSAAAA|.....AaSSAAA|....AaSAAAA|....ASSAAA|....SSAA|...SS|..SS|.SS',
    cuir: '|||..AA....AA|.AAaAAAAAAAA|.AaaaAAAAAAAA|..AaAAAAAAAA|..AaAAAAAAAA|...AAAAAAAA|..AAAAAAAAA|..AAAAAAAAAA|.AAAA..AAAAA|.AAA.....AA',
    boule: '^|||....AAAA|...AaaAA|..AaaAAA|..AaAAAA|..AAAAAA|..AAAAAA|..AAAAAA|...AAAAA|....AAAA',
    perle: '^|||....AAAA|...AaaBB|..AaaBBB|..AaBBCC|..ABBCCC|..ABBCCC|..AABBCC|...AABBB|....AAAA',
    oeil: '^||....AAAA|..AAaaAA|.AaaBBBB|.AaBBBBK|.ABBcBKK|.ABBBBKK|.AABBBBK|..AABBBB|...AAAAA|.....AAA',
    os: '|...........AA|...........AaA|.........AAaAAA|.........AaAAAA|..........AaAA|.........AaA|........AaA|.......AaA|......AaA|..AAAaA|.AaAaA|.AAaAA|..AAAA|...AA',
    larme: '^|||.......A|.......A|......Aa|......Aa|.....Aaa|....AaaA|....AaAA|....AAAA|.....AAA',
    etoile: '^|.......A|.......A|......Aa|......Aa|.AAAAaaa|..AaaaaA|...AaaAA|....AaAA|...AaAAA|...AAAAA|..AAAA..|..AA....',
    briquette: '||||||...AAAAAAAAAA|..AaaaaaaaaAA|.AaaaaaaaaAAA|.AAAAAAAAAAAA|.AAAAAAAAAAA|',
    papier: '||....WWWWWWWWW|....WwwwwwwwWW|....WwKKKKKwW|...WwwwwwwwwW|...WwKKKKwwWW|...WwwwwwwwW|..WwKKKKKwWW|..WwwwwwwwwW|..WWWWWWWWWW',
    livre: '||...AAAAAAAA|..AaaaaaaAAA|..AaAAAAAAAAK|..AaABBBBAAAWK|..AaABBBBAAAWK|..AaAAAAAAAAWK|..AaAAAAAAAAWK|..AaAAAAAAAAWK|..AAAAAAAAAAWK|..AWWWWWWWWWWK|..AAAAAAAAAAAK|...KKKKKKKKKK',
    enchante: '||...AAAAAAAA|..AaaaaaaAAA|..AaAAAAAAAAK|..AaRABBARAAWK|..AaRRBBRRAAWK|..AaAARRAAAAWK|..AaAARRAAAAWK|..AaARAARAAAWK|..AAAAAAAAAAWK|..AWWWWWWWWWWK|..AAAAAAAAAAAK|...KKKKKKKKKK',
    carte: '|.BBBBBBBBBBBBBB|.BbbbbbbbbbbbBB|.BbVVVVbPPPPbBB|.BbVVVVVPPPPbBB|.BbVVAVVVPPPbBB|.BbVVVVVVPPPbBB|.BbbVVVVPPPPbBB|.BbPPPPPPVVPbBB|.BbPPPPPVVVVbBB|.BbPPRPPVVVVbBB|.BbPPPPPPVVbbBB|.BbbbbbbbbbbbBB|.BBBBBBBBBBBBBB',
    parchemin: '|..MMMMMMMMMMMM|..MBBBBBBBBBBM|...BbbbbbbbbB|...BbAAAAAAbB|...BbbbbbbbbB|...BbAAAAbbbB|...BbbbbbbbbB|...BbAAAAAAbB|...BbbbbRRbbB|...BbbbbRRbbB|..MBBBBBBBBBBM|..MMMMMMMMMMMM',
    ble: '|............A|.....A.....AaA|....AaA...AaAA|....AAaA.AaAA|.A...AAaAaAA|AaA...AAaAA|AAaA..AaAA|.AAaAAaAAAA|..AAAaAAAaAA|...AaAAA.AA|..AaAA|.AaA|.AA',
    graine: '||||...AA....AA|..AaA...AaA|..AA.....AA|......AA|.....AaA...AA|..AA.AA...AaA|.AaA......AA|.AA....AA|......AaA|......AA',
    roseau: '|...A....AA|..AaA..AAaA|...AaA.AaA|...AaA.AaA.A|...AxA.AxAAa|...AaA.AaA.AA|...AaA.AaA.AaA|...AaAAAaA.AaA|...AxAaAxA.AxA|...AaA.AaA.AaA|...AaA.AaAAAaA|...AAA.AAA.AAA',
    verrue: '||...AAA|..AaaAA..AAA|..AaAAA.AaaAA|..AAAAA.AaAAA|...AAA..AAAAA|.....AAA.AAA|....AaaAA|....AaAAA..AA|.AA.AAAAA.AaAA|AaAA.AAA..AAAA|AAAA.......AA|.AA',
    feve: '|||.........AAA|......AAAaAA|....AAaaAAAAA|...AaaAAAAxAA|...AaAAAxxAAA|..AaAAxxAAAA|..AAAxAAAAA|..AAAAAAA|...AAAA',
    champignon: '^||||....AAAA|..AAaaBB|.AaaBAAA|.AaAAAAA|.AAAABBA|..AAAAAA|......WW|......WW|......WW|......WW|',
    fleur: '||.....AAA|....AaaAA|...AaaBAAA|...AAaBBAA|....AAAAA|.....AAA|......V|......V.VV|...VV.VVVV|...VVVVV|.....VV|......V',
    tournesol: '|....AAAAA|...AaaAaAA|..AaaCCCaAA|..AACCCCCAA|..AaCCCCCaA|..AACCCCCAA|...AaCCCAA|....AAAAA|......V|...V..V..V|...VVVVVVV|....VVVVV|......V|......V',
    rosier: '|....AA...AA|...AaaA.AaaA|...AAAAVAAAA|..V.AAVVVAAV|..VVVVVVAAVV|...VVAAVAaaAV|..VVAaaAVAAVV|.VVVAAAAVVVV|..VVVAAVVVVVV|...VVVVVVVV|.....VVVV|......VV|......VV',
    pousse: '|.....AAAA|...AAaaAAAA|..AaaAAAAAAA|..AaAAxAAaAA|.AAAAAAAAAAAA|.AAxAAaAAxAAA|..AAAAAAAAAA|...AAAMMAAA|......MM|......MM|.....MMM',
    liane: '|..A....A..A|..AA..AaA.A|.AaA...A..AA|..A...A..AaA|..AA.AA...A|...A..AA.AA|..AaA..A..A|...A..AaA.AA|..AA...A.AaA|..A...AA..A|..AA..A...AA|.AaA..AA..A|..A....A',
    nenuphar: '|||||...AAAAAA|..AaaAAAAAAA|.AaaAAxAAA|.AaAAAAxA|.AAAxxxxxAAAA|.AAAAAxAAAAAA|..AAAxAAAAAA|...AAAAAAA',
    toile: '|W.....W.....W|.W....W....W|..W...W...W|...WWWWWWW|...WW.W.WW|WWWW.WWW.WWWW|...W.WWW.W|...WW.W.WW|...WWWWWWW|..W...W...W|.W....W....W|W.....W.....W',
    buisson: '|...A......A|...AA...A.AA|.A..A..AA.A|.AA.AA.A.AA.A|..AA.A.AAA.AA|...AAAAA.AAA|.AA..AAA.AA|..AAA.AAAA|....AAAAA|......AAA|......AA|......AA',
    patte: '|.....AAA|....AaaAA|....AaAAAA|....AAAAAA|.....AAAAA|......AAAA|......AAAA|......AAAAA|.....AAAAAA|...AAaaAAAA|..AaaAAAAAA|..AAAAAAAA',
    eclat: '||..........AAA|........AAaAA|.......AaaAAA|......AaaAAA|.....AaaAAxA|....AaaAAxx|...AaaAAxxA|...AaAAxxA|..AAAAxxA|..AAAxAA|..AAAA',
    cristaux: '|......A|.....AaA...A|.....AaA..AaA|.....AaAx.AaA|..A..AaAx.AAx|.AaA.AaAxAaAx|.AaAxAaAxAaAx|.AaAxAaAxAAxx|.AAAxAAAxAAxx|..AAAAAAxAAx|...AAAAAAAA',
    etiquette: '||.S|S.S|S..S|.S.BBBBBBBB|..SBbbbbbbbB|..BSbAAAAAAbB|..BbbbbbbbbbB|...BbAAAAbbB|....BbbbbbbB|.....BBBBBBB',
    laisse: '|.....AAAA|....AA..AA|....A....AA|....AA...AA|.....AA.AA|......AAA|.....AAAA|....AA..AA|...AA....AA|..AA......A|.AA.....AAA|.A......A.A|........AAA',
    seau: '|||...SSSSSSSS|..SsAAAAAAAS|.SsAaaAAAAAAS|.SSsAAAAAAASS|.SSSssssssSSS|..SsSSSSSSS|..SsSSSSSSS|...SsSSSSS|...SsSSSSS|...SSSSSSS',
    fiole: '^|.....MMM|.....MMM|......WW|......W.|.....WW.|....WW..|...WWAAA|...WaaAA|...WaAAA|...WAAAA|...WWAAA|....WWWW',
    boussole: '^|||....AAAA|..AAaaaA|.AAaWWWW|.AaWWWWW|.AaWWWRR|.AaWWWWW|.AAAWWWW|..AAAAAA|....AAAA',
    montre: '|......AAA|....AA...AA|....AAAAAAA|...AAaaaaAAA|..AAaBBCCCaAA|..AaBBBCCCCAA|..AaBBWCCWCAA|..AaBBBCCCCAA|..AAaBBCCCAAA|...AAAAAAAAA|....AAAAAAA',
    fusee: '|...........RR|..........RRRR|.........RWWRR|........RWWRR|.......RRRRR|......WWRRR|.....RWWWR|.....RRWW|....SRRR|...S|..S|..S',
    disque: '|||....KKKKKK|..KKkkkkKKKK|.KKkKKKKKKKKK|.KkKKKAAAKKKK|.KkKKKAWAKKKK|.KKKKKAAAKKKK|.KKKKKKKKKKKK|..KKKKKKKKKK|....KKKKKK',
    cle: '|...AAAA|..AaaaAA|..Aa..AA|..Aa..AA|..AAAAAA|...AAAAA|......AaA|.......AaA|........AaA|.......AAAaA|........AAAaA|.........AAAA|..........AA',
    coeur: '^|||..AAA...|.AaaAA..|AaaAAAA.|AaAAAAAA|AaAAAAAA|AAAAAAAA|.AAAAAAA|..AAAAAA|...AAAAA|....AAAA|.....AAA|......AA',
    orbe: '^||....BBBB|..BBAAAA|.BBAaaAA|.BAaaAAA|.BAaAAAA|.BAAAAAA|.BAAAAAA|.BBAAAAA|..BBAAAA|...BBBBB|..YYYYYY|..YYYYYY',
    anneau: '^|......BB|.....BbB|.....BBB|......AA|...AAAAA|..AAaAAA|.AAA....|.AaA....|.AA.....|.AA.....|.AAA....|..AAA...|...AAAAA|.....AAA',
    talisman: '^|..S.....|..S.....|...S....|....S...|.....SAA|....AAAA|...AAaAA|..AAaBBB|..AaABbB|..AaABBB|..AAABBB|...AAAAA|....AAAA|......AA',
    artefact: '^|......BB|....AABb|...AAABB|..AAaAAA|AAAaAABB|.AAaABbB|.AAaABBB|AAAAABBB|..AAAABB|..AAAAAA|...AAAAA|....AA.A',
    ceinture: '||||||AAAAAAAAAAAAAAAA|AaaaaBBBBBBaaaaA|AAAAABbbbBBAAAAA|AAxAABAAAABAAxAA|AAAAABBBBBBAAAAA|.AAAABBBBBBAAAA',
    cape: '^|...BBB..|..BBBBBB|..AAABBB|..AaAAAA|.AAaAAAA|.AAaAAAA|.AaAAAxA|.AaAAAxA|.AaAxAxA|AAaAxAAA|AAAAxAAA|AAAAAAAA|A.AAA.AA',
    collier: '^|..AA....|.AA.....|.AA.....|.AA.....|.AAA....|..AAA...|...AAA..|....AAAA|......BB|.....BbB|.....BbB|.....BBB|......BB',
    gants: '||..AA.AA|..AAAAA...AA.AA|A.AaAAA...AAAAA|AAAaAAA...AAAaA.A|.AAaAAA.AAAAAaAAA|..AAAAA.AAAAAAAA|..AAAAA...AAAAA|..BBBBB...AAAAA|..BBBBB...BBBBB|..........BBBBB',
    sac: '^|....MMM.|.....MMM|....AAAA|.....YYY|....AAAA|...AAaAA|..AAaAAA|.AAaAAAA|.AaAABBB|.AaABBBB|.AaABBBB|.AAAABBB|.AAAAAAA|..AAAAAA',
    bonbon: '|||A..........A|AA..AAAAA..AA|AAAAaaBBAAAAA|.AAaaBBBAABAA|.AAaBBBAABBAA|AAAABBAAABAAA|AA..AAAAA..AA|A..........A',
    dent: '|||...AA|..AaaAA|..AaaaAAA|..AaaaAAAAA|...AaaaAAAAA|....AaaAAAAAA|......AAAAAAA|........AAAAA|..........AAA|............A',
    corne: '|............AA|...........AaA|..........AaAA|..........AaA|.........AaAA|........AaABA|...AAA.AaABA|..AaaAAaABAA|..AaAAABAAA|..AAABAAAA|...AAAAA',
    engrenage: '^|......AA|..A...AA|.AAAAAAA|..AAaaaA|..AaaAAA|..AaABBB|AAAaBB..|AAAaBB..|..AAABBB|..AAAAAA|.AAAAAAA|..A...AA|......AA',
    puce: '^|...S..S.|...S..S.|.AAAAAAA|SAaaaaaA|.AaBBBBB|SAaBbbbB|.AaBbBBB|.AaBBBBB|SAaBBBBB|.AAAAAAA|SAAAAAAA|...S..S.|...S..S.',
    batterie: '^|.....SSS|.....SSS|...KKKKK|...KkKKK|...AAAAA|...AaaAA|...AaAAA|...AaAAA|...AAAAA|...KKKKK|...KkKKK|...KKKKK',
    bouquet: '|..AA..BB..AA|.AaaABbbBAaaA|.AAAABBBBAAAA|..AABBAABBAA|...VBAaaABV|...VVAAAAVV|....VVAAVV|.....VVVV|......WW|.....WWWW|.....VVVV|....VV..VV',
    telephone: '^||....KKKK|....KAAA|....KAaa|....KAaA|....KAAA|....KAAA|....KKKK|....KBKB|....KKKK|....KBKB|....KKKK|....KKKK',
    chalumeau: '|......A|......AA|.....AaA|...A.AaaA|...AAaBaAA|..AaaaBBaA|..AaaBBBaA|..AaBBbBBaA|..AaBbbbBaA|..AABbbbBAA|...AABBBAA|.....AAA',
    ballon: '^|.....AAA|...AAaaA|...AaaAA|...AaAAA|...AAAAA|...AAAAA|....AAAA|.....AAA|......AA|.......A|.......S|.......S|.......S',
    masque: '^||..AAAAAA|.AAaaaAA|.AaAAAAA|.AaKKKAA|.AAKKKAA|.AAAAAAA|.AAAAAAB|..AAAABB|..AAAAAA|...AAAAA|....AAAA',
    des: '^||.AAAAAAA|.Aaaaaaa|.AaKKaaa|.AaKKaaa|.AaaaaaK|.AaaaaaK|.AaKKaaa|.AaKKaaa|.Aaaaaaa|.AAAAAAA',
    plat: '|||||..AAAAAAAAAA|.AaaaaaaaaaAA|AaaaaaaaaaaAAA|AAAAAAAAAAAAAA|AxAAxAAxAAxAAA|.AAAAAAAAAAAA',
  };
  const FIXES = { M: '9a6b3a', S: 'b4bcc6', Y: 'f2b824', W: 'eef1f4', K: '3a3f48', R: 'd23b32', V: '4c9a3a', P: '4a8fd6' };
  const TEINTS = ['1f2126', 'b3312c', '3b7a1e', '6b4423', '2f55b5', '8a3bc0', '2f8a9c', 'a8adb3', '5a5f66', 'e07a9c', '55c02c', 'e6c935', '6ba4e0', 'c755c7', 'ee7f22', 'f0f2f4'], LAINES = [...TEINTS].reverse();
  const h2 = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const rvb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), vers = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  // Ombres vers le bleu nuit, lumières vers le blanc chaud, comme sur les dessins du jeu.
  const ton = (c, n) => n < 0 ? vers(c, [22, 14, 40], [0, 0.2, 0.42, 0.66][-n]) : vers(c, [255, 252, 235], [0, 0.24, 0.5][n]);
  function plat(nom, coul, px) {
    let l = D[nom] || D.eclat; const sym = l[0] === '^'; l = (sym ? l.slice(1) : l).split('|');
    if (sym) l = l.map(r => { r = r.padEnd(8, '.').slice(0, 8); return r + [...r].reverse().join(''); });
    const g = (x, y) => { const c = l[y]?.[x]; return !c || c === '.' ? '' : c; };
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const c = g(x, y); if (!c) continue;
      const creux = 'xyz'.includes(c), haut = creux ? 'ABC'['xyz'.indexOf(c)] : c.toUpperCase(), base = coul[haut] || rvb(FIXES[haut]);
      const gauche = !g(x - 1, y), dessus = !g(x, y - 1), droite = !g(x + 1, y), dessous = !g(x, y + 1), bord = gauche || dessus || droite || dessous;
      let t = 0;
      if ((gauche && droite) || (dessus && dessous)) t = -1; else if (droite || dessous) t = -3; else if (bord) t = -2;
      else if (creux) t = -1; else if (c !== haut) t = 2; else if (!g(x - 1, y - 1) || !g(x - 2, y) || !g(x, y - 2)) t = 1; else if (!g(x + 1, y + 1) || !g(x + 2, y) || !g(x, y + 2)) t = -1;
      else t = h2(x, y, 7) < 0.25 ? -1 : 0;
      px(x, y, ton(base, t));
    }
  }
  // Visages de 8 x 8 : A peau, B museau ou bec, C cheveux ou oreilles, W blanc de l'œil, K pupille.
  const F = {
    bete: 'CAAAAAACAAAAAAAAAAAAAAAAAKWAAWKAAAAAAAAAAABBBBAAAABKKBAAAABBBBAA', oiseau: 'AAAAAAAAAAAAAAAAAKWAAWKAAAAAAAAAAABBBBAAAABBBBAAAACCCCAAAACCCCAA',
    insecte: 'CAAAAAACACAAAACAAAAAAAAABBKAAKBBBBBAABBBABBAABBAAAAAAAAAAACCCCAA', arai: 'AAAAAAAAAABAABAAABAAAABAAAABBAAAABBAABBAABKAAKBAAAAAAAAAACACCACA',
    crane: 'AAAAAAAAAAAAAAAAAAAAAAAAAKKAAKKAAKKAAKKAAAAKKAAAAKAKAKAKAAAAAAAA', creeper: 'AAAAAAAAACAAAACAAKKAAKKAAKKAAKKAAAAKKAAAAAKKKKAAAAKKKKAAAAKAAKAA',
    fantome: 'AAAAAAAAAAAAAAAAACAAAACAAKKAAKKAABAAAABAAAAAAAAAAAKKKKAAAAAAAAAA', ender: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBcAAcBBAAAAAAAAAAAAAAAAAAAAAAAA',
    dragon: 'BAAAAAABAAAAAAAAABAAAABAAAAAAAAACCKAAKCCCCAAAACCAABAABAAWAWAAWAW', humain: 'CCCCCCCCCCCCCCCCCAAAAAACAAAAAAAAAWBAABWAAAAaaAAAAACCCCAAAACAACAA',
    poisson: 'CCCCCCCCAACCCCAAAAAAAAAAWKAAAAKWWWAAAAWWAAAAAAAAABKKKKBABBBBBBBB', golem: 'AAAACAAAAAAAAACAACAAAAAAAACCCCAAABKAAKBAAAAaaAAAAAABBAAACAABBAAA',
    esprit: 'aAAAAAAaAAaAAaAAAAAAAAAAAWWAAWWAAWBAABWAAAAAAAAAACAWWACACCACCACC', ver: 'AACCCCAAAACCCCAAAACCCCAABKACCAKBAAAAAAAAAACCCCAACAWWWWACCCCCCCCC',
    minion: 'CCCCCCCCCaCCCCaCCAAAAAACAAAAAAAAAWKAAKWAAAAAAAAAAAABBAAACAAAAAAC', serpent: 'AAAAAAAAACAAAACAAAAAAAAABKAAAAKBAAAAAAAAAAKAAKAACAAAAAACBBBRRBBB',
    zombie: 'aaaaaaaaaaaAAaaaAAAAAAAAAAAAAAAAAKKAAKKAAAAaaAAAAAaaaaAAAAAAAAAA', squelette: 'AAAAAAAAAAAAAAAAAAAAAAAAAaaAAaaAAKKAAKKAAAAKKAAAAAAAAAAAAKKKKKKA', piglin: 'AAABBAAAAABBBBAAAABBBAAAAAAAAAAAAKWAAWKAAAaaaaAAAAKaaKAAAAAAAAAA',
    sorciere: 'kKKKKKKkKKKKKKKKCVVYYVVCCCAAAACCCWBAABWCAAAaaAAAAAAaaAAAAAaaakAA', villageois: 'AAAAAAAAAAAAAAAAAAAAAAAAABBBBBBAAWVAAVWAAAAaaAAAAAAaaAAAAAAaaAAA', blaze: 'AABAABAABAAAAAABAAABBAAABBAAAABBAKKAAKKAAAAAAAAAAbbbbbbAAAbAAbAA',
    magma: 'aAAAAAAabbbbbbbbAAAAAAAACCbAAbCCCbbAAbbCbbbbbbbbAAAAAAAAbbbbbbbb', slime: 'AAAAAAAAABBBBBBAAKKBBKKAAKKBBKKAABBBBBBAABBBKBBAABBBBBBAAAAAAAAA', ghast: 'AAAAAAAAAAAaAAAAAAAAAAAAAKKAAKKAAaAAAAaAAAAKKAAAAAKKKKAAAAAAAAAA',
    wither: 'AAAAAAAAACAAAACAAAAAAAAAAWWAAWWAABWAAWBAAAACCAAAAWCWWCWAAAAAAAAA', loup: 'BAAAAAABBBAAAABBAAAAAAAAAWKAAKWAAAAAAAAAAABKKBAAAABBBBAAAAbbbbAA', renard: 'KAAAAAAKAAAAAAAAAAAAAAAAWKAAAAKWAAAAAAAABBBKKBBBBBBBBBBBABBBBBBA',
    chat: 'BAAAAAABAABAABAAAAAAAAAAAVKAAKVAAAAAAAAACCCRRCCCACCCCCCAAACCCCAA', lapin: 'ABAAAABAABAAAABAAAAAAAAAAAAAAAAAKWAAAAWKAAARRAAAABBBBBBAAABBBBAA', vache: 'CAABBAACAAABBAAAAAABBAAAKWABBAWKAAABBAAAAABBBBAAABBKKBBAABBBBBBA',
    cochon: 'AAAAAAAAAAAAAAAAAAAAAAAAKWAAAAWKAABBBBAAAAKBBKAAAABBBBAAAAAAAAAA', mouton: 'AAAAAAAAAAAAAAAAAABBBBAAAKWBBWKAABBBBBBAABBCCBBAAABCCBAAAAAAAAAA', cheval: 'ABAAAABAAABBBBAAAAABBAAAAAABBAAAKWAAAAWKAAAAAAAAAAAAAAAAAAKAAKAA',
    chevre: 'CCAAAACCCCAAAACCAAAAAAAAAKAAAAKAAAAAAAAAAAAAAAAAAAKBBKAAAABBBBAA', panda: 'BBAAAABBBAAAAAABAAAAAAAAABBAABBABKWAAWKBABAKKABAAAAAAAAAAAAKKAAA', ours: 'CAAAAAACAAAAAAAAAAAAAAAAAKAAAAKAAAAAAAAAAABKKBAAAABBBBAAAAAAAAAA',
    elephant: 'AAAAAAAAAAAAAAAABAAAAAABBKAAAAKBBAABBAABBAAAAAABACABBACAACAAAACA', singe: 'AAAAAAAAAAAAAAAAABBAABBABBBBBBBBABKBBKBAABBBBBBAABBaaBBAAABBBBAA', rat: 'BBAAAABBBBAAAABBAAAAAAAAAKAAAAKAAAAAAAAAAACAACAAAAABBAAAAAAAAAAA',
    chauve: 'ABAAAABAABAAAABAAAAAAAAAAAAAAAAAAKWAAWKAAAABBAAAAWKKKKWAAAAAAAAA', phantom: 'AAAAAAAAABAABAAAAAAAAAAAAAAABAAACCCAACCCCCCAACCCAABAAAAAAAAAAAAA', grenouille: 'AAAAAAAAKWAAAAWKKKAAAAKKAAAAAAAAAAAAAAAACCCCCCCCBBBBBBBBBBBBBBBB',
    tortue: 'AAAAAAAAABAABAAAAAAAAAAAAKAAAAKAAAAAAAAAAAAAAAAACCCCCCCCACCCCCCA', pieuvre: 'AAAAAAAAABAAABAAAAAAAAAAWWWAAWWWWKKAAKKWWKKAAKKWAAABBAAAAAAAAAAA', gardien: 'AABAABAAAAAAAAAAAAccccAAAcWWWWcAAcWRRWcAAcWWWWcAAAccccAABAAAAAAB',
    dauphin: 'AAAAAAAAAAAAAAAAAAAAAAAAKAAAAAAKAAAAAAAAAAAAAAAABBaaaaBBBBBBBBBB', crocodile: 'ABAABAABAAAAAAAAWKAAAAKWAAAAAAAAAAAAAAAAAKAAAAKAWCWCCWCWCCCCCCCC', abeille: 'AAAAAAAAAAAAAAAAKKAAAAKKKWAAAAWKKKAAAAKKAAAAAAAAABBAABBABBBBBBBB',
    pingouin: 'AAAAAAAAAAAAAAAAABBAABBABBKBBKBBBBBCCBBBBBBCCBBBABBBBBBAAAAAAAAA', shulker: 'BBBBBBBBBAAAAAABBAAAAAABBBBBBBBBkCCCCCCkkKWCCWKkBBBBBBBBBAAAAAAB', hoglin: 'AABBBBAAAAAAAAAAKWAAAAWKAAAAAAAACAAAAAACCAaaaaACCAKAAKACAAAAAAAA',
    courge: 'BBBBBBBBBbBBbBBbBKKBBKKBBKKBBKKBBBBKKBBBBKBBBBKBBKKKKKKBBBKBBKBB',
    casque: 'AaaaaaaAAAAAAAAAAAAAAAAABBBBBBBBAKKAAKKAAAAAAAAACAAAAAACCCAAAACC', simple: 'AaaaaaAAaAAAAAAAaAABBAAAaABbBBAAaABBBBAAaAABBAAAAAAAAAAAAAAAAAAA',
  };
  // Une face de cube : rend une couleur, ou null pour un trou. f : 0 dessus, 1 gauche, 2 droite.
  const bruit = (c, x, y, s, force = 1) => ton(c, 0).map(v => v * (1 + (h2(x, y, s) - 0.5) * 0.28 * force));
  const cadre = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
  const T = {
    bruit: (x, y, f, c) => bruit(h2(x >> 1, y >> 1, 3) < 0.22 ? ton(c.A, -1) : c.A, x, y, f),
    lisse: (x, y, f, c) => bruit(c.A, x, y, f, 0.35),
    laine: (x, y, f, c) => bruit((x + (y >> 1) * 3) % 5 === 0 ? ton(c.A, -1) : c.A, x, y, f, 0.5),
    pave: (x, y, f, c) => { let m = 99, n = 99, k = 0; for (let i = 0; i < 9; i++) { const cx = (i % 3) * 6 + h2(i, 1) * 4, cy = (i / 3 | 0) * 6 + h2(i, 2) * 4, d = Math.hypot(x - cx, y - cy); if (d < m) { n = m; m = d; k = i; } else if (d < n) n = d; } return bruit(ton(c.A, n - m < 1.3 ? -2 : h2(k, 9) < 0.4 ? 1 : 0), x, y, f, 0.7); },
    brique: (x, y, f, c) => { const r = y >> 2, j = y % 4 === 3 || (x + (r % 2) * 4) % 8 === 7; return bruit(j ? c.B || ton(c.A, -2) : c.A, x, y, f, 0.8); },
    minerai: (x, y, f, c) => { const k = [[3, 3], [10, 2], [6, 8], [12, 9], [2, 12], [9, 13]].some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) < 2.6 - h2(a, b)); return bruit(k ? (h2(x, y, 5) < 0.4 ? ton(c.A, 1) : c.A) : c.B || rvb('7f7f7f'), x, y, f); },
    metal: (x, y, f, c) => ton(c.A, x === 0 || y === 0 ? 2 : x === 15 || y === 15 ? -2 : y % 5 === 4 ? -1 : (x + y) % 11 < 2 ? 1 : 0),
    planches: (x, y, f, c) => bruit(y % 4 === 3 ? ton(c.A, -2) : (y >> 2) % 2 === (x === 7 ? 0 : 2) ? ton(c.A, -2) : h2(x >> 2, y, 4) < 0.3 ? ton(c.A, -1) : c.A, x, y, f, 0.5),
    buche: (x, y, f, c) => { if (f) return bruit(h2(x, y >> 2, 6) < 0.35 ? ton(c.A, -2) : c.A, x, y, f); const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return d > 7 ? c.A : ton(c.B, (d | 0) % 2 ? -1 : 0); },
    herbe: (x, y, f, c) => bruit(!f || y < 2 + h2(x, 1) * 3 ? c.A : c.B, x, y, f),
    foin: (x, y, f, c) => f ? bruit(y === 3 || y === 4 || y === 11 || y === 12 ? rvb('a8402c') : h2(x, 0, 3) < 0.4 ? ton(c.A, -1) : c.A, x, y, f) : bruit((Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) | 0) % 3 === 2 ? ton(c.A, -1) : c.A, x, y, f),
    pasteque: (x, y, f, c) => bruit((x + (h2(0, y) < 0.3 ? 1 : 0)) % 4 < 2 ? c.A : c.B, x, y, f),
    cotes: (x, y, f, c) => !f && Math.hypot(x - 7.5, y - 7.5) < 1.8 ? c.B : bruit((f ? x : Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) | 0) % 4 === 3 ? ton(c.A, -2) : c.A, x, y, f, 0.6),
    lanterne: (x, y, f, c) => { if (f === 1) { const m = Math.abs(x - 7.5), o = (y > 3 && y < 8 && m > 2 && m < 6 && m - 2 < y - 3) || (y > 9 && y < 13 && m < 6 && !(y === 10 && (x % 4) < 2)); if (o) return c.C || rvb('ffe27a'); } return T.cotes(x, y, f, c); },
    cactus: (x, y, f, c) => f ? bruit(x % 4 === 1 ? ton(c.A, -2) : x % 4 === 3 && y % 4 === 1 ? rvb('e8edd0') : c.A, x, y, f, 0.6) : bruit(cadre(x, y) ? ton(c.A, -2) : ton(c.A, 1), x, y, f, 0.6),
    glace: (x, y, f, c) => ton(c.A, (x - y + 40) % 13 === 0 || (x + y * 2) % 19 === 0 ? 2 : h2(x >> 2, y >> 2, f) < 0.4 ? 1 : 0),
    verre: (x, y, f, c) => cadre(x, y) ? ton(c.A, 1) : (x - y === 3 || x - y === 4) && x > 4 && x < 9 ? ton(c.A, 2) : null,
    coffre: (x, y, f, c) => f === 1 && x > 6 && x < 9 && y > 4 && y < 9 ? rvb('d5d8dc') : cadre(x, y) || (f && y === 5) ? ton(c.A, -3) : bruit(y % 4 === 3 ? ton(c.A, -1) : c.A, x, y, f, 0.5),
    etabli: (x, y, f, c) => f ? T.planches(x, y, f, { A: ton(c.A, -1) }) && (y < 3 || x === 0 || x === 15 ? ton(c.A, -2) : f === 1 && ((x > 2 && x < 6 && y > 4 && y < 12) || (x > 9 && x < 13 && y > 5 && y < 9)) ? rvb('9aa3ac') : T.planches(x, y, f, c)) : cadre(x, y) || x === 5 || x === 10 || y === 5 || y === 10 ? ton(c.A, -2) : ton(rvb('c8935a'), h2(x, y) < 0.3 ? -1 : 0),
    four: (x, y, f, c) => f === 1 && x > 3 && x < 12 && y > 7 && y < 14 ? (y > 11 ? rvb(h2(x, y) < 0.5 ? 'ff9a2e' : 'd9481c') : rvb('24262b')) : f === 1 && y === 5 && x > 2 && x < 13 ? ton(c.A, -3) : bruit(cadre(x, y) ? ton(c.A, -2) : c.A, x, y, f, 0.7),
    bibli: (x, y, f, c) => !f || y % 8 < 1 || y % 8 === 7 ? T.planches(x, y, 0, c) : x === 0 || x === 15 ? ton(c.A, -1) : ton(rvb(['b5382f', '3f63b8', '3f8a44', '8a4bb0', 'c99a35'][h2(x >> 1, y >> 3, 8) * 5 | 0]), x % 2 ? -1 : 0),
    eponge: (x, y, f, c) => h2(x >> 1, y >> 1, f + 11) < 0.24 ? ton(c.A, -2) : bruit(c.A, x, y, f),
    gelee: (x, y, f, c) => cadre(x, y) ? ton(c.A, -1) : x > 3 && x < 12 && y > 3 && y < 12 ? ton(c.A, x === 4 || y === 4 ? 2 : -1) : ton(c.A, 1),
    pois: (x, y, f, c) => [[3, 3], [11, 4], [6, 10], [13, 12], [1, 13]].some(([a, b]) => Math.hypot(x - a, y - b) < 1.9) ? rvb('ece3d2') : bruit(c.A, x, y, f, 0.7),
    feuilles: (x, y, f, c) => h2(x, y, f + 20) < 0.1 ? null : bruit(h2(x >> 1, y >> 1, f) < 0.35 ? ton(c.A, -2) : c.A, x, y, f),
    brillant: (x, y, f, c) => bruit(h2(x >> 1, y >> 1, f + 4) < 0.4 ? ton(c.A, 2) : h2(x, y, 2) < 0.2 ? ton(c.A, -2) : c.A, x, y, f, 0.6),
    lampe: (x, y, f, c) => cadre(x, y) || x === 7 || y === 7 ? ton(c.B || c.A, -2) : ton(c.A, (x + y) % 5 === 0 ? 2 : 0),
    machine: (x, y, f, c) => cadre(x, y) ? ton(c.A, -2) : f === 1 && Math.hypot(x - 7.5, y - 7.5) < 4 ? (Math.hypot(x - 7.5, y - 7.5) < 2.4 ? rvb('25282e') : c.B || ton(c.A, 1)) : bruit(c.A, x, y, f, 0.6),
    livraison: (x, y, f, c) => (f ? x > 5 && x < 10 : (x > 5 && x < 10) || (y > 5 && y < 10)) ? ton(c.B, 0) : cadre(x, y) ? ton(c.A, -2) : bruit(c.A, x, y, f, 0.4),
    tnt: (x, y, f, c) => f && y > 5 && y < 11 ? (y === 8 && x % 4 !== 3 ? rvb('2a2a2a') : rvb('ece7df')) : !f && (x % 5 === 2 && y % 5 === 2) ? rvb('8a8178') : bruit(x % 4 === 3 ? ton(c.A, -2) : c.A, x, y, f, 0.5),
    tete: (x, y, f, c, visage) => { const k = f === 1 ? F[visage][(y >> 1) * 8 + (x >> 1)] : 'A', h = visage === 'courge' ? (f === 1 ? k : 'B') : visage === 'sorciere' ? (f === 0 || f === 2 && y < 5 ? 'K' : k) : visage === 'humain' || visage === 'minion' ? (f === 0 ? 'C' : f === 2 && y < 6 + h2(x >> 1, 2) * 4 ? 'C' : k) : k, m = h.toUpperCase(), b = c[m] || rvb(m === 'K' ? '15171c' : m === 'W' ? 'f4f6f8' : FIXES[m] || '888888'); return m === 'K' || m === 'W' ? b : bruit(h !== m ? ton(b, 1) : b, x >> 1, y >> 1, f, 0.75); },
  };
  function cube(nom, coul, e, visage, px) {
    const R = 22 * e, H = 24 * e, X = 24, Y = 24 - (R + H) / 2;
    for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) {
      const u = (i + 0.5 - X) / R, v = j + 0.5 - Y; if (Math.abs(u) >= 1) continue;
      const pres = [], h = v / (R / 2), a = (h + u) / 2, b = (h - u) / 2;
      if (a >= 0 && a < 1 && b >= 0 && b < 1) pres.push([0, a, b, 1]);
      else if (u < 0) { const w = (v - R / 2 - (R / 2) * (u + 1)) / H; if (w >= 0 && w < 1) pres.push([1, u + 1, w, 0.86]); }
      else { const w = (v - R + (R / 2) * u) / H; if (w >= 0 && w < 1) pres.push([2, u, w, 0.62]); }
      for (const [f, s, t, l] of pres) { const c = T[nom](s * 16 | 0, t * 16 | 0, f, coul, visage); if (c) px(i, j, c.map(z => z * l)); }
    }
  }
  // Rend { n: côté en pixels, d: octets RVBA }.
  // <dessins> objets légendaires en 32 x 32, écrits par scripts/dessins.js, ne pas modifier ici
  const LEGENDES = {
    HYPERION: '052238 0b0c11 ffffff 49b2ff 363b48 e9fdff 1f7fd0 0b4a78 656d80 1f222b a4e6ff 7ff0ff 6fe0ff 343a48 e9edf2 20242e|.28a3.8b.17a3c2da.6beb.13a3c3fgda.5beb.12a2c4hf3da.4bijb.11ac3k2hlf2da.4biejb.11ack2dhl3hda.4bijb.b.8a2ck2dhf2lhd2a.3biejb2eb.5a2c3kdhf3hgda.4biejbijb.4ac3k3hf3hg2da.4biejbjb.3a2c2k2d2hl2fhg2d2a.4biejbjb.2ac2k2d3hfl2hg3da.4bie2jbjb.2ack2a6fhg3d2a.4bie2jbjb.2ackdal4ahg2d2a2.5bie2jbe2b.ackdalc2lag3da.7be5bjb.ackdalc2lag2d2a.8bie4b2ac2khal4ag2da.9bie5bc2k2ha6gd2a.9bie3b8h2g5da.10bejebi3e4jbg5da.11b5eme5mbd6a.10bei3becme2mcjbda5.12be3be2mb2mejba.18be2bje2b2e2jb4.4b2.11b2nbeb4jbebieb4ieb.3b.6bn2bobobob2e2bei4jb.b3eb.4bg2p2b6e4b8i2eb.4b2ngp2be2jbe5i8ejb.4bcmbg2b2e2jbie11j2b.4bc2m2b2.2bejbej3e4j4b2.5bm2g2b.4beb5ej3b4.8bmgb.6b.5b4.13b2.28',
    VALKYRIE: '1c1206 2c0d18 cf9428 ffffff dfe8f2 b9c6d6 ffe28a 7a4d12 f6faff e0263c 7c1230 ff4a4a ffd0c0 7c1a2c e9edf2 4a0f1c a3122c|.4a.24b2.4aca.21b2deb.3aca.18b3d2feb.2agha2.15b2d3ifeb.3aghaca.11b3d3ijkfeb.2agc2gha.10bd3i2kj3eb.3agc2ha.11bdi3kj3feb.3agc2ha2.9bdi2ekj3ke2b.3agc2haca.7bdi2dkj3kfeb.4agc3gha.6bd2iekj3kf2eb.3agc5ha.5bd2iekj3kf2eb.4agc5ha.4bd2iekj3kf3eb.4agc7a.2bd2iekj3kf3e2b.4ac7ha.bd2iekjljkf3eb2.6agc4ha.bd2il4jkf2e2b.8ac5habd2i2lm2lkf2e2b.10agc5adi2klm2lf2e2b.11agc3a8l3fe2b.12achcag3c4haf2e2b.13a5clc5lafe2b.13acg3acmlc2lmhae2b.15ac3ac2la2lchaeb.17ac2ahc2a2c2hab.a2.16a2naca4haca2gca4.12an2aoaoaoa2cg2c2g3ca.a2.7ac2p2a6c8ha3gca.5a2ncp2ac2hac10g3ha4.2amlac2a2c2hagc13g2c2a2m2l2a2.2achach2c11h2a2.al2q2a.4aca4chc4h5a2.4alqa.6a.4a2ch3a5.7a2.14a4.10',
    SCYLLA: '04241d f4fff2 43d18c 1d9c6c a8ffc9 0c5a45 7dffa6 0b0c11 363b48 656d80 1f222b ffffff 343a48 e9edf2 20242e|.29a2.27a3bca.23a3b3dca.19a4b5dca.19ab2e4fgb2ca.7h.12ae2c2fg3c2a.6hih.9a3bc2fg3fca.5h2ih.7a3b3e2fb2gfdca.4hj2kh.6ab3e3bfb3fd2ca.3hjikh.8ae2c3fg2bfd3a.3hji2kh.7a2bc3fg3fd4a.3hji2kh.5a2b3ecfbg2fd2cdca.3hji2kh.4ab3e2cfb3fd2ca2ca.3hji2kh.3ab2e2c2fgb2fd3ca.a.4hji4h.3aec3fg3fd4ca.6hji5h2.ab3fg3fd4ca.7hi6jihbe2fb2gfd2c2dca.7h2ji4h8bfd3ca2ca.7ih3i2hj3i4khd3c2a.a.8hijih3igi5ghd3ca.12hi2j2hilgi2glkhcdc2a.13hi3hi2gh2gikha2ca.15hi2hki2h2i2kh.2a.17h2mhih4khih.19hm2hnhnhnh2kh.8h.9hd2o2h6i3h.5h2ih.7h2mdo2hi2khi5h5jih.7hlghd2h2i2khi5j5kh.7hl2g2h2.2hi3hi9kh.7hg2d2h.4hikhki7kh.9hgdh.6hih2ik6h.11h2.8hih8.10',
    ASTRAEA: '3d0c34 ffffff f593cc ffd0ea d95fae 1a1220 ffe6f5 8b7fa3 8a2470 d9d0ea 4a3d5c ffb9e2 ff9fdc 6d5f84 e9edf2|.28a3.25a4b2ca.20a4b4deca.6f.9a4b4d3g2eca.5fhf.7ab4d4big3ca.4f2jkf.6ab2d3c4ig3eca.3fj2hkf.5ab2d2c5ig3ieca.2fjh2kf.5ab2dli7lgie2ca.fjh3kf.5abd2il2i3l2i2e2ca.2fjh3kf3.2ab2dcilbl3blie3ca.2fjh4j2hf.abdbci2lb3li2e3ca.2jh7kf.abdcbi2lb3li2e3ca.2jh7kfab2dc2i2lb3li2e2ca.3h8kfabdc3ilbl3blie2ca.3fjh5kf.abdc2i2l2i3l2ie2ca.3fh6kfabd2bigli7lec2a.4fjh6fd2cig3ie7c2a.5fjh4f8gie7c2a.6fhk2hfj3h4kfe6c3a.8f5hmh5mfe3c4a2.8fhj3fhbmh2mbkfec3a3.11fh3fh2mf2mhkfca3.15fh2fkh2f2h2kfa.f4.14f2nfhf4kfhf2j3hf.13fn2fofofof2hj2h3kf.2f3.7fe2k2f6h7kf3j2hf.5f2nek2fh2kfh9j3hkf.5fbmfe2f2h2kfjh11kf.5fb2m2f2.2fhkfjh11kf.5fm2e2f.4fhfhk2h8kf.7fmef.6f.f3hkh3k3f.9f2.12f2hk2f3.8',
    GIANTS_SWORD: '191d26 f3f8fc c4d0de 66748a 333c4b 8d9bb0 1d212b c9d5e2 8593a6 ffb09a c23a2c 5a1a1a 7a4c2a 4a2c18 ffffff 4c5768|.16a15.16ab13cda.14ab2c10e3da.13ab2c2f3b2f3e4fa.12abac2f6b2e5fa.11ab2cbf8e5dfa.10ab2c2fcbf5e5d2fa.9ab2c2f4b2fe6d3fa.8ab2c2f7be5d4fa.7a2bc2bf7e5d5fa.6aba2cf2b2f4e6d5fa.5ab2cb2f4b2fe5d7fa.4ab2c2fcf5e6d8fa.3ab2c2b2f6e5d9fag3abc2f3b2f3e5d10fah2igbcf6b2e6d9f2ahi3gcf7e5d8fdf2a.hi4gbf4e6d3ed6afa.2hi5gb2f2e5d4ed5f2a.3hi6gfbe5d5ed4f2a.4i8ge6d9f2a.5gi6g3e3d7fd2f2a.7gi4gjkg2ed8faf2a.9gi2gj2k2g2d9a3.11g3k2l2gigd7f2a.12gh2gklgi3gd5f2a.12g2mhng2i5gd3f2a.12gocgh2gi7gf3a.12go2c2g3i8ga2.13gc2d2g.2gi8g.15gcdg.4gi6pg.16g2.6gip5g.14',
    MIDAS_SWORD: '4a2606 fffbe0 f8c63a e39a17 ffe98c ffd0d0 a8620c e0263c eaa71f ffe272 ff4a5e a3122c a81f42 7a1230|.29a2.27a3bca.23a3b3dca.22ab3efdca.22ab2e3f2ca.21abe2g3d2ca.20ab2eg4dca.19a2b2eg5dca.4a.13ab3eh3g2dc2a.3aia.3a.7ab2e2ghfhgd2ca.4aia.2aia.5abe2cg2h3dc2a.4ajga3jga.5abecg5dc2a.5jigaj2ga.5abe2g5dc2a.6ji2ji2ga.a4b2eg5d2ca.7ji5ga3iab2egf2g2d2c2a.7ji4gaj3gaebg2f2gd3ca.8ji5jia6g4d2c2a.9i7aj2a2jiag2dc2a2.10ai5ajiafkai2adc2a.13aji3ajaf2k2agadca.14aig3a2f3k3a5.15a6k3l3a2jia.19ajak2l2agaga2.18a2i2aklaigaga.2a2.14am2aiga2g2aiga3jia.12aj2n2a6igaj3ga.12a2mjn2a.aji4ji2ga.12afkaj2a.2aji7ga.11af2k2a2.3aji6ga4.9ak2l2a.4aigi6j2i2a.9akla.6a2i7ga2.11a2.9aig5a.11',
    ASPECT_OF_THE_DRAGON: '1a0626 ffffff bb62f0 4d1a72 fff3b0 ffc93a 140a1e e6b0ff 5f3d86 a27fd0 35204d 8b36c4 d8741a c4731a|.29a2.28a2bca.25a2dec2a.21a4bdfe2a.6g.14ahb3df3da.g.2g2ig.11a2b2c2def2da.2ig2j2kg.9a2b2h3de3dca.2igji2kg.8ab3h2cdf2edca.3j2i3kg.g2.5abc3bdf3dlca.3ji3kg3jig.3ab2hc2de2fdl2ca.3ji3kgj2ikg.a2b2h2cdfe2dl2cla.3ji4ji3kgab3h2cdf3dl3ca.4ji7kg.abc4def2dl3ca.5ji7kg.abhc2de3dl3c2a.5ji7kgabh2cdf2edl4ca.6ji7kgbh2bdf3dl3c3a.6ji7kgbhcde2fdl3c2a2.7ji7g6e2dl3c2a.9ji6gj2i4gdl4ca.10ik3i2gjf6igl2c3a.10g4ikgf2mg2mf2glca3.15g3femg2mf2gca.2g3.15gf2mg2mf2g5j2ig.13g2if6kgj4i2kg.12gi2gi4k2gi6kg.12gf2k2g6i7kg5.7g2ifk2g.gji8kg2j3ig.5gefgf2g.2gi10j2i2kg.5ge2f2g2.4gji12kg.5gf2n2g.5gji11kg.7gfng.6gji10kg2.8g2.7gik11i2g.5',
    SHADOW_FURY: '08070c a89dbd 9c1226 ff3b4a ffc4b0 7a708f 443c57 15121d 413b52 23202e 8a1a2a 4a0d18|.24a7.21a4b4cdea.19ab3f4cdea.19ab2f2gh3d2ea.18ab2fgh4cdea.18abf2gh4cdea.18abf2gh4c2dea.17abf2bh4cd2ea.17ab2fh5cd2ea.17ab2fgh3c2de2a.18abfgh3c2dea2.17iabf2h3c2dea.19abf2h3c2dea.20abfh4cdea.14a.5abf2h3cdea.14aia.3ab2fh3cdea.15afia3iafh3cd2ea.15afjaf2i2ah3cdea.16afifi3jah2cdea.17ai6a2hcdea.19aiji2aedacdea.20a2iae2d2a3.23a2d2c2afia.21akjadcai4a.19ak2lja2i3ja.19aj2l2jai4ja.18a2kjl2a.afija2.17aedaj2a.2ai3fia.15ae2d2a2.4aij3ia.14ad2c2a.6a5.16adca.29a2.28',
    LIVID_DAGGER: '1c1030 ffffff f1eeff cfcae8 ff4a6a 9a90c0 5d4a8a a8173a 160c20 6d43a0 ad84de 3d2358 ffd0da e9edf2|.82a11.20ab8cd2a.17a2b2c4e2fd2a.17ab2c2dg2e2f2da.17ab2c2dgh3gfda.17abc2d2gehgf2d2a.16abc2dg2e2gf3da.11i.4ab2cd2ghegf2d2a.11iji.3abcb2gh2gf2d2a.12iji.2ab2cdgehgf2d2a.13iji.2abcdge2gf3da.13ikli.2abcdgegf3da.14ikj2iabcbgh2f3da.12i4kjliabcdh2gf2d2a.12k4j4ibcgegf3da.13kj6i8fda.14j6ik3j4lia.15ij5ijej5eia.16ijl3ijmej2emli.18i5j2ei2ejli.22ilj2i2j2li.21ijiji4li2.20ij2ininini2ji2.17ie2l2i6j2kji4.12i2jel2i.ikj6kj3i.10imeie2i.2ikj4l3i3.10im2e2i2.3ikj3li3.13ie2h2i.4ij4li.16iehi.6ij3li.17i2.8ijl2i.15',
    BAT_WAND: '0b2436 49b4dc 6fe0ff b4f0ff 1f6a94 ffffff 1d1a22 ece0c4 b9a888 7a6c58|.8a.22a.7aba.7a.4a.2c.4ab.7adba2.2c.aba.2aba.4a2de.7adbdba.2adea.2adba.2ad2be.7adb4a.a10.adb3e.7adb5a2d7ba2db4e.7adb6adb6eadb5e.7adb5adb9ab5e.7adb5adb8eab5e.7adb5adbfb4fbeab5e.7adbeb3adbf2b2f2beab3ebe.7adeadb2adb8eab2eabe.7aba2dbeadb2a4b2eaebea2b.8a.adea2db2fb2fb2ea2dea.a.10adea2db8ea2bea.12abagab9ea.aba.13ah2a2db6ea2.2a.14ghia2b7ea2.16ghi3a2b5ea2.16ghi3j2gab3ea.6c.10ghci2jg2.2abea.17ghi3jg.5a2.17ghi3jg.13c.10ghi3jg.23g2hi3jg.23gh2i3jg.24g2i3jg.24gfcgijg.24gf2c2gjg.24gc2e2g2.25g2ceg.28g3.28',
    TERMINATOR: '0b0b10 9a96ae 4c4959 ffffff aab4c4 6e0f18 ff3b3b 2a2833 c9b285 f4ead0 ff5a5a ffd0c0 a3122c|.11a2.5ab2ca.11a2.6adea4fabc3a7.3adea3.3ad2e3agfc3hab5ca.2ad2e3a.2a2d2eag3fc2hac7a.2ad2ea.a2bad2aifg3fh2ach6c.2ad2aiab2cadaj2ifg3fah2a6k.2adaj2ic4ac2j2ifgfa4.5k2.3a.aj2ic7j2ifa.9k2.4abcj2ic5h2j2i.9k2.5abc2j2ic3ha2.j2i.8k2.2a3bc4j2ia3.4j2i.6k2.2adea3c4jalga.5j2i.5k2.2ad2e3ac3al2g2a.5j2i.3k2.4ad2eac4ag2m2a.6j2i.2k2.4ad2aic3ha2gmai.7j2gk2.5adaj2icha.2a2j2i.7g3k.5a2gfj2iha.5j2i.7g2.6fg3fj2i.7j2i.6k2.5a2fg3fj2i.7j2i.4k2.6b2cfg3fj2i.7j2i.3k2.6bc2hfgfa.j2i.7j2i.k2.7bc2hafa.3j2i.7j2gk2.7ch3aha.4j2i.7g3.8a4cha.5j2i.5k2g2.9abc2ha.6j2g.2k4.11abcha.8g3k3.13abcha.8kg2k.15abcha.6k4.17abcha.4k4.19ac2ha.2k4.22achak4.25ack3.24',
    POWER_WITHER_CHESTPLATE: '100d14 4f495c 8f879e 2c2834 2a070c ff7a5c c62f2b 7d141d ffc23a fff3b0 e9edf2|.3a.24a.5aba.22aba.4acba.20acda.4acda.20acda.2a.acda.6e8.6acda.aba2ce4.3e.8e.3e4da2bcbaef3ge4.8e4f3geacdcdefg4f2ge.8egf2g5ecdcefg6he2.8e2g8edefg6hege.8egefg7efg7heg2e.6eg2eg9fg6heg3ae2.2e2ag3eg7hfg5heg3ac3e2b2dag3efg5hc5bheg3abib5iag3egc5b2d5eg4abjib2ijdag4ebd5fg4heg4ab2ia2ibdag4efg4hgh2g2heg4adb2a2b2dag4eg3h3e3ghe2fg4aba4dag4he2ghe3.3e2.efg4akakaka2g4he.e2.9efg5a6g5he.12efc4bg6c4bhe.12efbd4c6d5he.12efg5bd5g5he.11efgc4bg6c4bg2e.10efgbd4c6d5ghe.10efg6bd5g6he.10efgc4bg6c4bghe.10efgbd4c6d5ghe.10egh6bd5h7e.11e20.70',
    SUPERIOR_DRAGON_CHESTPLATE: '5a4a30 ffffff ece2c4 b8a884 4a2c04 fff27a f2bf1d b9780f ffd6b8 ff4a3c 8a1420 ff8a6a d8342e|.2abca.20abca.4abc2a.18abcda.4abcda.18abcda.2a.abcda.18abcda.aca2bc3a.4e8.4abc2da2c2a2be4.3e.8e.3e4da2cbcaef3ge4.8e4f3geabdbcefg4f2ge.8egf2g5ecdbefg6he2.8e2g8edefg6hege.8egefg7efg7heg2e.6eg2eg9fg6heg4e2.2e2g4eg7hfg5heg6e4g6efg5hfg5heg5ei2j2eg5eg6hfg4heg5ei3j3eg5efg4hfg4heg4ei4j4eg4efg4hfh3gheg4ej4k4eg4eg2h4ge3ge2fhg3ej3k3ehg3he2ge3ge.3e.efg2h2gej2k2ehg2h3e.e.3e.6efg2hg3ejkehg3hghe.12efh2g2h2ge2hg2h2g2he.12efhg3hg3hg3hg3he.12efg2h2g2h2g2h2g2h3e.11efg3hg3hg3hg3hg3e.10efgh2g2h2g2h2g2h2g3he.10efe5hg3hg3e5he.10e2l4me8l4me2.10e2lm4l8m4ke2.10e2mk17e2.11e20.70',
    WITHER_RELIC: '4a2606 ffe272 eaa71f a8620c 0b0a10 7b778c 413e4e 24222d ffffff 6fe6ff 2f8fdc f0f4f8 aab4c4|.13a6.25ab2c2bca.24abda2cda.23abda.2abca.22abda.2abda.22acda.2abda.19e16.15ef15ge.13eb17ce.11ebc19e.9ebc21e.8cd22c.4e3.efg20he.e3f2ge2feg18ehe2f2gfg2fe2ie2g14e2ie2fg2hfg3e2i3eg12ei3e2g3hj2g2e2j4e2g8e2j4e2g2j4g2e2j6eg6ej6e2g2j2fg3efej6eg4ej6eheg3hfg3efge2k3eg6ek3e2gheg3hfg3efg3e3g8e3g3heg3hfg3eg10e2g9heg3hg4heg8e4g7hefg3hegh3e2fg16he2fh3e.e3ge2fg16he2ge3.5e.efe2le2le2le2le2lehe.e.10egel2el2el2el2el2ehe.13e2lmelmelmelmelme2.14efg14he.14egh15e.15e16.40',
    RECOMBOBULATOR_3000: '151a24 b6fff0 2fc9b4 0f5a56 d5dfeb 8290a6 434c5e c8620f 6b2a06 ffd23a fff6b8 f0a01c 4a2606 ffe272 99420a eaa71f a8620c ff5a4a 5af08a|.3a4.18a4.5ab3ca.16ab3ca.4abc2da.16abc2da.4aba2da.16aba2da.4a2efa2.16a2efa2.5a26.6ae23fa.5aef25a.4aef2a20f2ga.4aefah9i2h9afga.4aefah8ij2ih8afga.4aefah7ikj2lih7afga.2m2aefah6ik2j2l2ih6afgam2n2aefao5ik3j2l3io5afganpnpaefao4ik4j2l4io4afgapqnpaefao3ik5j2l5io3afgapqnpaefao4i3k2j2l2i3o4afgapqnpaefao6ik2j2l2io6afgapqnpaefai7k2j2l2i7afgapqnpaefai7k2j2l2i7afgapqpqaefai7k2j2l2i7afgaq2m2aefai7k2j2l2i7afgam2.2aefai20afga.4aef2a20f2ga.4aef24ga.4aef24ga.4aef2r2fj2fs2f3afafafafaf2ga.4af25ga.5afg23a.6a26.6afg3a.14afg3a.7a4.16a4.4',
    NECRON_BLADE: '14161d eef2f6 858fa3 5b6374 b9c2d0 333946 0b0c11 363b48 656d80 1f222b ffffff 343a48 e9edf2 20242e|.28a3.26a3b2ca.22a3b4dca.20a2b4eadc2a.19ab3e3a3ca.20abe2cfa3dca.18a2be2cfa3dc2a.16a2b3ecfa3fdca.8g.7ab3e3fa3fd2ca.7ghg.4a2b2e2c2fa3fd2c2a.7ghg.3ab2e2c3fa3fd3ca.7gijg.3abe2b2cfa3fd3c2a.7gijg.3abec3fa3fd2c2a2.7gihjg.3abec2fa3fd3ca.9gihjg.3abecfa3fd3c2a.9gih3g.ab2efa3fd4ca.10gih4gb2e2a3fd4c2a.10gih2g8afd5ca.11gh2gi3h4jgd5ca.11g3hgheh5egc6a.10ghi2g2hkeh2ekjgca5.12gh3gh2eg2ehjga.18gh2gjh2g2h2jg.20g2lghg4jghg.19gl2gmgmgmg2h2g6.12gd2n2g6h3i4h2g.10g2ldn2gh2gh7j2g2.10gkegd2g2h2jghj5g2.11gk2e2g2.2ghjg7.13ge2d2g.4ghg.20gedg.6g.22g2.28',
  };
  // </dessins>
  const depliees = {};
  // Peint en 96 x 96 (trois points par case) : net en grand, propre en petit.
  function legende(id) {
    if (depliees[id]) return depliees[id];
    const [c, t] = LEGENDES[id].split('|'), C = c.split(' ').map(rvb), n = 96, d = new Uint8ClampedArray(n * n * 4); let k = 0;
    for (const [, x, r] of t.matchAll(/([a-zA-Z.])(\d*)/g)) for (let m = +r || 1; m--; k++) if (x !== '.') {
      const v = C[x > 'Z' ? x.charCodeAt(0) - 97 : x.charCodeAt(0) - 39];
      for (let j = 0; j < 9; j++) { const i = (((k >> 5) * 3 + (j / 3 | 0)) * n + (k & 31) * 3 + j % 3) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; }
    }
    return depliees[id] = { n, d };
  }
  function peindre(spec) {
    if (spec.startsWith('legende:')) return legende(spec.split(/[:,]/)[1]);
    const [forme, A, B, C, reflet] = spec.split(','), [nom, visage] = forme.split(':'), plein = !!T[nom], n = plein ? 48 : 16, d = new Uint8ClampedArray(n * n * 4);
    const coul = { A: rvb(A || 'c3c9d1') }; coul.B = B ? rvb(B) : ton(coul.A, -1); coul.C = C ? rvb(C) : ton(coul.A, -2);
    const px = (x, y, c) => {
      if (reflet) { const z = plein ? 3 : 1, k = ((x / z | 0) * 2 + (y / z | 0) + 60) % 17; c = vers(c, k < 4 ? [196, 120, 255] : [128, 64, 204], k < 4 ? 0.42 : 0.14); }
      const i = (y * n + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    };
    plein ? cube(nom, coul, nom === 'tete' ? 0.78 : 1, visage, px) : plat(nom, coul, px);
    return { n, d };
  }

  // Type d'objet Minecraft vers dessin. « nom,A,B,C ».
  const BOIS = { bois: '8a6a3a', pierre: '8d8d8d', fer: 'd6dade', or: 'f5cf3a', diamant: '45d3c8', netherite: '4b4549', cuivre: 'd0764a' }, MAT = {};
  for (const [m, k] of [['wooden', 'bois'], ['stone', 'pierre'], ['iron', 'fer'], ['golden', 'or'], ['diamond', 'diamant'], ['netherite', 'netherite'], ['copper', 'cuivre']]) for (const [t, f] of [['sword', 'epee'], ['axe', 'hache'], ['pickaxe', 'pioche'], ['shovel', 'pelle'], ['hoe', 'houe']]) MAT[`${m}_${t}`] = `${f},${BOIS[k]}`;
  for (const [m, c] of [['leather', 'a06540'], ['chainmail', '8e949c'], ['iron', 'd6dade'], ['golden', 'f2cf45'], ['diamond', '4bd6cb'], ['netherite', '4b4549']]) for (const [t, f] of [['helmet', 'casque'], ['chestplate', 'plastron'], ['leggings', 'jambieres'], ['boots', 'bottes']]) MAT[`${m}_${t}`] = `${f},${c}`;
  LAINES.forEach((c, i) => { const s = i ? ':' + i : ''; MAT['wool' + s] = `laine,${c}`; MAT['stained_glass' + s] = MAT['stained_glass_pane' + s] = `verre,${c}`; MAT['stained_hardened_clay' + s] = `lisse,${vHex(c, '9a5a3a', 0.45)}`; MAT['carpet' + s] = `plat,${c}`; MAT['banner' + s] = `cape,${TEINTS[i]},9a6b3a`; });
  TEINTS.forEach((c, i) => { MAT['dye' + (i ? ':' + i : '')] = `tas,${c}`; });
  function vHex(a, b, k) { return vers(rvb(a), rvb(b), k).map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); }
  ['a5824e', '6b4c2a', 'd0bc85', 'ab7a50', 'b85d32', '45301a'].forEach((c, i) => { MAT['planks' + (i ? ':' + i : '')] = `planches,${c}`; });
  [['6b5232', 'b8945a'], ['3b2914', '7a5a34'], ['dad8cf', 'c9b57c'], ['5a4a1e', 'ab7a50']].forEach((c, i) => { MAT['log' + (i ? ':' + i : '')] = `buche,${c}`; });
  Object.assign(MAT, { log2: 'buche,6b665c,b85d32', 'log2:1': 'buche,3a2a16,5a4024' });
  ['4a8a2c', '3a5f3a', '6a9a48', '3f9a1e'].forEach((c, i) => { MAT['leaves' + (i ? ':' + i : '')] = `feuilles,${c}`; MAT['sapling' + (i ? ':' + i : '')] = `pousse,${c}`; });
  Object.assign(MAT, eclate(`leaves2=feuilles,6f9a2e;leaves2:1=feuilles,2f6a1a;sapling:4=pousse,8aa84a;sapling:5=pousse,2f6a1a;bow=arc,8a5f34;arrow=fleche,b9c0c8;fishing_rod=canne,8a5f34,d23b32;carrot_on_a_stick=canne,8a5f34,f08a24;stick=baton,8a6234;blaze_rod=tige,f5b32a,ffe07a;shears=ciseaux
apple=pomme,d8282a;golden_apple=pomme,f5cf3a;bread=pain,c08a3a,8a5a22;carrot=carotte,f58a1e,c4600f;golden_carrot=carotte,f5cf3a,c79a1e;potato=patate,d9ad52,a87c2c;baked_potato=patate,e0b04a,8a5a1e;poisonous_potato=patate,b8c25a,7a9a2e;melon=tranche,e0382e,d8e8a0;speckled_melon=tranche,f0b52e,ffe89a;cake=gateau,c98a4a,8a5a2c;pumpkin_pie=tarte,d89a4e,c96a1c;cookie=biscuit,c98a4a,5a3418
beef=viande,d8453c,e88a80,f0b0a4;cooked_beef=viande,8a5230,b88a5a,6a3c20;porkchop=viande,f09a98,f8c4c0,f6d4d0;cooked_porkchop=viande,d0a05e,ecd0a0,b8844a;chicken=cuisse,f0c0a8;cooked_chicken=cuisse,c47a38;mutton=gigot,d0403a,e88a80,f4d0c8;cooked_mutton=gigot,9a5a34,c89060,6a3c20;rabbit=cuisse,e8a898;cooked_rabbit=cuisse,b87444;rotten_flesh=cuir,a8583a,6a7a34;rabbit_foot=patte,c49a68;rabbit_hide=cuir,b98a5a;leather=cuir,a85a2c
fish=poisson,8a9a94,6a8078,c8b49a;fish:1=poisson,a84a44,5a7a5c,d8a09a;fish:2=exotique,f07a20,d05a10;fish:3=globe,e8c43c,f0ead0,c49a20;cooked_fish=poisson,a8906a,7a6444,d8c49a;cooked_fish:1=poisson,d08850,9a5a30,e8b48a;egg=oeuf,e6d4a4;sugar=poudre,eef0f4;mushroom_stew=bol,c49a6a,d23b32,8a5a3a;rabbit_stew=bol,c4803a,b8702c,e8b45a;bowl=bol,8a6234,6a4822,6a4822
iron_ingot=lingot,d8dade;gold_ingot=lingot,f8cf3a;copper_ingot=lingot,d8774a;gold_nugget=pepite,f8cf3a;brick=briquette,b85a44;netherbrick=briquette,4a2028;diamond=diamant,4fe0d8;emerald=emeraude,2fd060;coal=charbon,34373d;coal:1=charbon,4a4038;redstone=tas,d81e14;glowstone_dust=tas,f5c842;gunpowder=poudre,7a7d82;blaze_powder=poudre,f5a01e;quartz=quartz,ece6e0;flint=silex,44474d;prismarine_shard=eclat,6aa89c;prismarine_crystals=cristaux,b8dcd0;clay_ball=boule,a4aab8;slime_ball=boule,7cc868;snowball=boule,f2f8fa;magma_cream=perle,e08a1e,c8b83a,7a8a2a
string=ficelle,e4e8ec;feather=plume,eef0f2;bone=os,e8e6d6;ghast_tear=larme,cfe4e8;nether_star=etoile,e6f0d8;ender_pearl=perle,1e6a5a,2a8a74,0f3a34;ender_eye=oeil,5a9a4a,9ad070,d8f0a0;spider_eye=oeil,8a1e2c,d23b4a,f0a0a0;fermented_spider_eye=oeil,8a5a44,c8786a,e8c0a0;nether_wart=verrue,a8202a;reeds=roseau,8cc860;wheat=ble,dcb84a;wheat_seeds=graine,4fa034;pumpkin_seeds=graine,e8dca0;melon_seeds=graine,5a4430;web=toile;vine=liane,3f8a2a;waterlily=nenuphar,2f8a2c;deadbush=buisson,8a5f2a;tallgrass=buisson,5a9a34;cactus=cactus,4a9034
red_mushroom=champignon,d2302a,f0ece4;brown_mushroom=champignon,a07850,b89068;yellow_flower=fleur,f5d42e,f0a818;red_flower=fleur,d8281e,3a1a18;red_flower:1=fleur,2fa8e8,8ad4f8;red_flower:2=fleur,b868e8,f0d0ff;red_flower:3=fleur,eceff4,f0d848;red_flower:4=fleur,d84030,f08070;red_flower:5=fleur,e88830,f8c070;red_flower:6=fleur,eceef0,c0d0c8;red_flower:7=fleur,eca0c8,f8d8e8;red_flower:8=fleur,f0f2f4,f5d42e;double_plant=tournesol,f5cb28,,7a4a1e;double_plant:1=rosier,c890d8;double_plant:3=buisson,6aa040;double_plant:4=rosier,d0202c;double_plant:5=rosier,e8a8d4
paper=papier;book=livre,8a4a2c,c89a5a;writable_book=livre,8a4a2c,eef1f4;written_book=livre,8a4a2c,f2b824;enchanted_book=enchante,8a4a2c,f2b824,,1;map=carte,d0302a,e6d8ae;filled_map=carte,d0302a,e6d8ae;name_tag=etiquette,8a7a5a,e8dcb8;lead=laisse,b0885a;bucket=seau,4a4f58;water_bucket=seau,3568d8;lava_bucket=seau,f0701a;milk_bucket=seau,f4f6f8;potion=fiole,d050c8;experience_bottle=fiole,a8e03a;glass_bottle=fiole,c8dce8;dragon_breath=fiole,d060c0;compass=boussole,8a9098;clock=montre,f0c02e,6ab0f0,20306a;fireworks=fusee;firework_charge=boule,6a6d74;tripwire_hook=cle,a8a49a
stone=lisse,868686;cobblestone=pave,8a8a8a;mossy_cobblestone=pave,6f8a5c;stonebrick=brique,8a8a8a;stonebrick:2=brique,808080;stone_slab=plat,a0a0a0;wooden_slab=plat,a5824e;dirt=bruit,8a6240;grass=herbe,6aa83c,8a6240;mycelium=herbe,8a7484,8a6240;gravel=bruit,8c8682;sand=bruit,dfd2a0;sand:1=bruit,c0682c;sandstone=metal,dccf9c;red_sandstone=metal,b8622a;end_stone=pave,dfe0a4;netherrack=bruit,7a3434;soul_sand=eponge,5a4436;obsidian=brillant,2a1f42;clay=lisse,a2a8b6;brick_block=brique,a05444,b8a498;nether_brick=brique,3a1a20,200c10;snow=lisse,f2f9fb;snow_layer=plat,f2f9fb;ice=glace,8fb8f4;packed_ice=glace,a0c0ea;hardened_clay=lisse,9a5c42;prismarine=pave,64a496;sea_lantern=lampe,d8eee6,8ab4aa;glowstone=brillant,d8a040;redstone_lamp=lampe,8a4a28,5a2a18;lit_redstone_lamp=lampe,f0c070,8a5a30
iron_block=metal,dcdcdc;gold_block=metal,f8d63a;diamond_block=metal,62e4dc;emerald_block=metal,3ad46a;lapis_block=metal,2a52b0;redstone_block=metal,c81c0c;coal_block=metal,24262a;quartz_block=metal,ece8e2;slime=gelee,78c866;sponge=eponge,cfc84a;sponge:1=eponge,a0a03a;hay_block=foin,d0a81e;melon_block=pasteque,7a9a22,4a6a18;pumpkin=lanterne,e0841c,6a7a2a,5a2a08;lit_pumpkin=lanterne,e0841c,6a7a2a;brown_mushroom_block=pois,94704e;red_mushroom_block=pois,c42a24;glass=verre,dcecf0;glass_pane=verre,dcecf0;chest=coffre,b07a2e;trapped_chest=coffre,b07a2e;ender_chest=coffre,24383c;crafting_table=etabli,a8783e;furnace=four,8a8a8a;bookshelf=bibli,a5824e;dropper=machine,8a8a8a;dispenser=machine,8a8a8a;piston=machine,8a8a8a,a5824e;sticky_piston=machine,8a8a8a,7cc868;jukebox=machine,8a5a3a;noteblock=machine,8a5a3a;command_block=machine,b8845a,d8b48a;mob_spawner=verre,2f4456;beacon=lampe,7ae8e0,cfe8ec;tnt=tnt,d8402c;enchanting_table=metal,5a1e2c;anvil=machine,55585e;daylight_detector=plat,b8a080;hopper=seau,34373d;cauldron=seau,3568d8
coal_ore=minerai,2a2c30;iron_ore=minerai,d8af93;gold_ore=minerai,f8d63a;diamond_ore=minerai,5ae4dc;emerald_ore=minerai,2fd060;lapis_ore=minerai,2a52b0;redstone_ore=minerai,d81e14;quartz_ore=minerai,ece6e0,7a3434
skull=tete:crane,c8c8c0;skull:1=tete:crane,50535a;skull:2=tete:humain,5a8a4a,20242a,4a7a3c;skull:4=tete:creeper,62b850,,4a9a3a;wooden_pressure_plate=plat,a5824e;stone_pressure_plate=plat,8a8a8a;light_weighted_pressure_plate=plat,f8d63a;heavy_weighted_pressure_plate=plat,dcdcdc;torch=baton,8a6234;redstone_torch=baton,a83a2a;lever=baton,8a6234;armor_stand=baton,b08a58;bed=plat,b82a24;minecart=seau,5a5f66;boat=bol,a5824e,6a4822,6a4822;saddle=cuir,a85a2c;painting=carte,d0302a,b08a58;item_frame=etabli,b08a58;iron_horse_armor=plastron,d6dade;golden_horse_armor=plastron,f5cf3a;diamond_horse_armor=plastron,45d3c8;repeater=puce,a8a8a8,d23b32;comparator=puce,a8a8a8,d23b32;trapdoor=planches,8a6234;ladder=planches,a5824e;fence=planches,a5824e;fence_gate=planches,a5824e;flower_pot=bol,a85a3c,6a4430,6a4430;cobblestone_wall=pave,8a8a8a;quartz_stairs=metal,ece8e2;brewing_stand=fiole,a8adb3;chorus_fruit=pomme,9a6a9a;totem_of_undying=masque,f2c83a,3a9a5a`));
  function eclate(t) { return Object.fromEntries(t.split(/[;\n]/).map(x => { const k = x.indexOf('='); return [x.slice(0, k), x.slice(k + 1)]; })); }
  const DISQUES = ['f2b824', '4aa84a', 'd05a2a', 'c43a3a', '6ac03a', '9a5ad0', 'd070d8', '3a3f48', 'e8eaec', '4ac0c0', '8a8f98', '3a7ad8'];

  // Créatures (familiers, éclats, minions) : mob de base (un corps de modeles-mobs.js) puis ses trois premières couleurs. Le premier mot trouvé dans l'identifiant l'emporte.
  const CREATURES = eclate(`WITHER_SKELETON=squelnoir,44464a,2a2c30;SKELETOR=squelnoir,9a9ea4,6a6e74;SKELETON_HORSE=chevalos,d4d4ca,9a9a90;SPIDER_JOCKEY=araignee,463a34,e02a2a,8a7a6a;SKELETON|SKULL|SEA_ARCHER=squelette,d2d2c8,8a9a9c;CREEPER=creeper,5cb84c,8ad87a;ENDERMITE|TERMITE=mite,4a2e5e,7a4a90;SILVERFISH=argent,a4a8ae,6a7076;ENDERMAN|ZEALOT|VOIDLING|XYZ=ender,24202c,e07af8,a83ad8;LAPIS=joueur,3a62c4,2447a0,3a62c4;ZOMBIE|GHOUL|REVENANT|SOLDIER|ZOMBUDDY=zombie,5f9a4c,3f6a34,2f8f8c;DROWNED=noye,5aa898,2e6a68,4a7a6a;HAGGARD=glace,c4ccca,6a7f88;PIGMAN|PIGLIN=piglin,e89a90,7aa04a,e0a098;WITCH=sorciere,d2a486,5a3a7a,2e2230;GROUNDHOG|WOODCHUCK=rat,8a6240,c8a47a,5a3e26;HEDGEHOG=rat,8a6a48,e0c8a0,4a3420;HOGLIN=hoglin,b86a50,8a7a4a,e8dcc0;PIG|HOG=cochon,f2aaa4,e08a86
BLACK_CAT|PANTHER=chat,34363e,22242a,4a4c54;OCELOT|CAT=chat,ecc060,8a5a20,f6e6b8;LION=chat,d8a04a,8a5424,f0d8a0;TIGER=chat,ec8a28,2a2420,f6ead8;HOUND=loup,8a5a3a,5a3a24;WOLF|SVEN|PACKMASTER|FENLORD|SOUL_OF|FOLF=loup,d4d0cc,b0a498;RED_PANDA=renard,b84a24,f6ead8,3a201a;FIREFOX|FOX=renard,e27a2e,f6eee2,3a2a24;PANDA=panda,f2f2f0,2a2a2e;GRIZZLY|BEAR=ours,7a5030,b08a60,4a2e1a;YETI=ours,eef4f6,b8ccd8,d0dee6;SHEEP|WOOL=mouton,f0ece6,d8b8a0,e8b0a0;MOOSHROOM=champivache,b02a26,e8dcd0,c8bcae;COW|TAURUS|CRETAN_BULL|MINOTAUR=vache,4a342a,e8e2da,b0a89a;KING_MINOS|MINOS=joueur,b87c50,e8e4dc,8a5a34;GOAT=chevre,ece8e0,c0b4a4,8a8076;HORSE=cheval,9a6234,4a2c18;REINDEER|STAG=cheval,8a5c38,d0b090;RABBIT|BUNBUN|CHOCOBUN=lapin,b08a60,e8dcc8,7a5a3a;ELEPHANT=elephant,8e98a4,6a747e,f0ece0;MAMMOTH=elephant,7a4a2c,5a3420,f0ece0;GIRAFFE=girafe,e8c050,9a6020,5a3a18;SLOTH=singe,a48a6a,d8c8a8,5a4430;MONKEY=singe,7a5030,e0b890,5a3820;RAT|MOLE|FERRET|RACCOON=rat,7a6a62,d8a09a,5a4c48;BADGER|WOLVERINE=ours,4a4644,ece8e2,2a2826;ARMADILLO|PANGOLIN|ANTEATER=tatou,a8705a,c89a80,7a4a3a;SEAL=dauphin,b8c0c8,e4e8ec,9aa4ae;MIMIC=zombie,5f9a4c,3f6a34,a06540
BAL$=magma,4a1a14,f07a18,f8d040;BAT$|BAT_|MURKBAT=chauve,4c3a2e,8a6a54,3a2a24;CHICKEN=poulet,f4f4f2,f0b030,d8302a;PENGUIN|PUFFIN=pingouin,262e3a,f2f4f6,f0a030;PARROT|MACAW|TOUCAN|PARAKEET=perroquet,d8302a,3a6ad8,f0c030;BLUE_JAY|BLUEBIRD|HUMMINGBIRD=perroquet,3a8ae0,2a5ab0,e8f0f8;OWL=rapace,a07a4c,e8b040,e8dcc0;CROW|VULTURE|CONDOR|MURDERWING=rapace,2a2a34,8a8478,3a3a48;PHOENIX=rapace,e8501e,f8d850,f8a030;EAGLE|FALCON|HAWK|GRIFFIN|HARPY|SPARROW|SEAGULL|HERON|KIWI|DODO|WOODPECKER=rapace,7a5030,f0b830,ece4d4;WETWING=poulet,f4f4f2,f0b030,d8302a;PHAN|WING=phantom,4a5a9a,6a7ac0,9af050
CAVESPIDER|CAVE_SPIDER=araignee2,1c4654,e02a2a,5a8a94;TARANTULA|ARACHNE|BLACK_WIDOW|SPIDER=araignee,463a34,e02a2a,8a7a6a;BEE|HONEY|HIVE=abeille,f0b838,4a2e20,dfeef4;MOSQUITO=moustique,8a7a6a,4a3a34,3a302c;DRAGONFLY=libellule,3a9ab0,2a4a5a,2a3a40;FLITTER|MOTH|FIREFLY|BUTTERFLY=papillon,8a5a34,c89a6a,4a2a18;FLY=mouche,4a4e56,8a2a24,2a2c30;ORCHID_MANTIS=mante,f0a8c8,d87aa8,a84a7a;MANTIS|MANTID=mante,7ab84a,4a8a2c,3f6a24;CRICKET|LOCUST=sauterelle,6aa03a,4a7a2a,3a5a20;ANT=fourmi,7a3424,4a1e16,2e1812;LOUSE|ISOPOD|ROCKMITE=cloporte,7a7e88,5a5e68,4a4e56;LADYBUG=coleoptere,d8302a,1e1a1c,2a2024;BEETLE|BUG|TICK|PEST|CROPEETLE|MITE=coleoptere,5a7a34,2a2a24,3a3024
GOLDEN_DRAGON=dragon,c8a028,f8e8a0,f8f0c0;JADE_DRAGON=dragon,3aa06a,a8e8c0,e8f8c0;ROSE_DRAGON=dragon,d85a8a,f8c8d8,f8f0a0;DRAGON|WYVERN|DRAKE|DRACONIC|TIAMAT=dragon,2a262e,8a8890,d860f0;SAURUS|TROODON|DINO=dino,6a8a4a,3a5228,e8e0c0;BLAZE|FLARE|FLAME|CINDER|EMBER|FIRE|TORRID|MOLT|BURNING|DAEMON|PYRE=blaze,f8c030,b86a14,c8841a;MAGMA_CUBE|MAGMA=magma,4a1a14,f07a18,f8d040;GHAST=ghast,f2f2f0;SLIME|SLUDGE|GLOOM=gelee,86d870,5aa84a;SPIRIT|GHOST|WISP|SOUL|SPECTER|MIST|SYCOPHANT|SHADE=spectre,d8ecf4,7ab0c8;WITHER=wither,3a3a40,6a6a78,1c1c20;GUARDIAN=gardien,5f9284,d87a38,3f6a60;SQUID|KRAKEN|LUMISQUID=pieuvre,2f4a66,6a8aa0;JELLYFISH=meduse,e08ad0,b05ab0,f8d8f4;WHALE=dauphin,3a6a9a,d8e4ec,2a4e74;DOLPHIN=dauphin,8296ac,dfe6ec,6a7e94;MEGALODON|SHARK|LEVIATHAN=requin,6a86a0,e4ecf0,4a6478;SALMON=saumon,b83a34,8a9a78,7a6a4c;PUFFERFISH|SPIKE=globe,e8c040,f4ecd8,c8962a;FLYING_FISH=tropical,4a9ad8,f0f4f8,e8c040;TROPICAL|CLOWN|KOI|GOLDFIN|SUN_FISH=tropical,f07a20,f6f4f0,e0a020;AXOLOTL=axolotl,f8bcd0,e05a8a,f0a0bc;NESSIE=renifleur,4a7a8a,3a9a8a,a8d8c8;EEL|MORAY=serpent,3a7a8a,1e4a5a,c8e0d0;COD|FISH|PIRANHA|STINGRAY|TIDE|SEA_|WATER|CASCADE=morue,7a9aa0,c8d8d4,4a7078
CRAB|SHRIMP|LOBSTER=crabe,d8502c,8a2a18,f8d050;TURTLE|TORTOISE|LEATHERBACK|SHELL=tortue,5a9a44,3a7034,d8cc90;FROG|TOAD|NEWT|TADGANG|BULLFROG|TREEFROG=grenouille,7ab84a,e8ecc0,4a8a24;SNAKE|SERPENT|COBRA|PYTHON|VIPER|HYDRA|BASILISK|BOA|NAGA|JORMUNG|CUBOA=serpent,5a8a3a,3a5a26,e0d080;CROCODILE|ALLIGATOR|CAIMAN|GECKO|IGUANA|LIZARD|CHAMELEON|KOMODO|SALAMANDER|CHUCKWALLA=crocodile,5a7a3a,3a5626,d8d0a0;SNAIL=escargot,c8a070,7a3a24,f0d8a0;SLUG|LEECH=limace,b8a04a,8a7430,e0cc80;SCATHA=verdur,2a2e44,1a1c2c,c8d8f0;WORM|MAGGOT=ver,c88a78,a8685a,e0a898
AMMONITE=nautile,b88a68,f0d8b8,8a5a3c;EERIE=spectre,8a6ac0,4a2a80;SNOWMAN|JERRY_SNOW=neige,f2f8fa,e08a24,6a4a2c;COPPER_GOLEM=golem,d8774a,5aa890;GOLD_GOLEM=golem,f2c43a,c08a1a;MITHRIL=golem,6ac8b8,3a8a7e;IRON_GOLEM|GOLEM|PROTECTOR|MEGALITH|ROCK|STONE|QUAKE|DEFENDER|GLACITE|DRONE=golem,d4cec4,6a8a4a;GOBLIN|NILBOG=joueur,5a8a44,3a6a2c,4a7a3a;TIKI=tiki,a8703a,e8c030,d0402c;JERRY|VILLAGER|HERMIT=villageois,d8a07a,7a5238,4a3020;KUUDRA|INFERNO|TENEBRIS|LORD=magma,3a120e,f8a020,f8e060;TREE|ENT|TRUNK|BARK|SYLVAN|BRAMBLE|BAMB|FLORA|LEAF|VERDANT|LOTUS|GROVE|THORN|TIMESTALK=grincheux,6a5a50,8a7a6a,f8902a;BIRRIES|BERRY=tetard,6a4a34,3a2a20;HIDEON=shulker,9a6a9a,7a4a7a,e8e0b0;LAVA|HELL=magma,4a1a14,f07a18,f8d040;GOLD|TREASURE|GIMMIEGOLD=golem,f2c43a,c08a1a;CHILL|ICE|CRYO|BLIZZARD|SNOW|FROST|POLARIS|ARCTIC|FLUFF=spectre,b8dcf4,6aa8d8;STAR|GALAXY|LUNAR|STARBORN|AERO|FLASH|BOLT|THUNDER|TEMPEST|AZURE=spectre,8a9af0,5a62c0`);
  const MOTS = Object.entries(CREATURES).flatMap(([k, v]) => k.split('|').map(m => [new RegExp(/[$^_]/.test(m) ? m : `(^|_)${m}|${m}(_|$)`), v]));
  const creature = i => MOTS.find(m => m[0].test(i))?.[1];
  // Tête d'icône : le visage de la créature, sinon celui d'une cousine.
  const COUSINES = eclate('joueur=humain;momie|desseche|noye=zombie;glace|marais=squelette;squelnoir=squelette;araignee|araignee2=arai;gelee=slime;champivache|vache=vache;chevalos|cheval|girafe=cheval;chevalzombie=cheval;ours|tatou=ours;renifleur|elephant=elephant;coleoptere|cerfvolant|mouche|moustique|papillon|libellule|sauterelle|mante|fourmi|cloporte=insecte;argent|mite=ver;limace|escargot=ver;verdur=ver;dauphin|requin=dauphin;morue|saumon|tropical|globe=poisson;axolotl|tetard=grenouille;crocodile|dino=crocodile;rapace|poulet=oiseau;perroquet=oiseau;pieuvrette|meduse|nautile=pieuvre;crabe=insecte;tiki=masque;spectre|vex|allay|brise=esprit;grincheux=ender;neige|citrouille=courge;pingouin=pingouin'), PARENTE = Object.fromEntries(Object.entries(COUSINES).flatMap(([k, v]) => k.split('|').map(x => [x, v])));
  const visage = v => { const [m, ...c] = v.split(';')[0].split(','), f = F[m] ? m : F[PARENTE[m]] ? PARENTE[m] : 'simple'; return `tete:${f},${c.slice(0, 3).join(',')}`; };
  // Minions : un personnage aux couleurs de la ressource.
  const MINIONS = eclate('ACACIA=b85d32;BIRCH=d0bc85;CACTUS=4a9034;CARROT=f58a1e;CLAY=a2a8b6;COAL=34373d;COBBLESTONE=8a8a8a;COCOA=8a5228;COPPER=d8774a;DARK_OAK=45301a;DIAMOND=4fe0d8;EMERALD=2fd060;ENDER_STONE=dfe0a4;FISHING=3f8ad0;FLOWER=e05a8a;GLOWSTONE=f5c842;GOLD=f8cf3a;GRAVEL=8c8682;HARD_STONE=6a6d74;ICE=8fb8f4;IRON=d8dade;JUNGLE=ab7a50;LAPIS=2a52b0;LILY_PAD=2f8a2c;MELON=7a9a22;MITHRIL=5ab8b0;MUSHROOM=c42a24;MYCELIUM=8a7484;NETHER_WARTS=a8202a;OAK=a5824e;OBSIDIAN=3a2a5a;POTATO=d9ad52;PUMPKIN=e0841c;QUARTZ=ece6e0;RED_SAND=c0682c;REDSTONE=d81e14;SAND=dfd2a0;SNOW=f2f9fb;SPONGE=cfc84a;SPRUCE=6b4c2a;SUGAR_CANE=8cc860;SUNFLOWER=f5cb28;WHEAT=dcb84a;VAMPIRE=8a1e2c;INFERNO=e0601a');
  const GEMMES = eclate('RUBY=e8303c;AMBER=f59a1e;SAPPHIRE=3f86f0;JADE=4ad06a;AMETHYST=a850e8;TOPAZ=f5dc3a;JASPER=f05ab0;OPAL=eef0f8;AQUAMARINE=3ac8e8;CITRINE=c87820;ONYX=4a4a58;PERIDOT=6a9a2a'), QUALITES = { ROUGH: 'brut', FLAWED: 'eclat', FINE: 'taille', FLAWLESS: 'pur', PERFECT: 'parfait' };
  const RARETES = ['b8c0c8', '5ad05a', '4a72f0', 'a83ad0', 'f5a81e', 'f07ae0', '4ae0e8'];
  const TEINTES = [[/SUPERIOR|GOLD|MIDAS|MONEY|COIN|TREASURE|HONEY|HAY|WHEAT|TOPAZ|GLOWSTONE|CROWN|SUN|BEE|CHEESE|DIVAN/, 'f2c234'], [/EMERALD|JADE|LUSH|CLOVER|FERMENTO|HELIANTHUS|VINE|LEAF|LEAFY|FOREST|FLORID|GRASS|GREEN|BAYOU|CROP|GARDEN|TOXIC|SLIME|OOZE|CACTUS|COMPOST|EVERGREEN|VENOM|POISON/, '4aa63c'], [/DIAMOND|AQUAMARINE|PRISMARINE|MITHRIL|LUMIES|TITANOBOA|TEAL/, '4fd0cc'], [/ICE|GLACI|FROZEN|FROST|SNOW|WINTER|CRYO|YETI|ICY|BLIZZARD/, 'a4d4f4'], [/VAMPIRE|REDSTONE|RUBY|BLOOD|OVERFLUX|RED_|_RED|ROSE|HEART|CRIMSON|REVENANT|CAYENNE|FLESH|PIGMAN/, 'd23a38'], [/LAPIS|SAPPHIRE|MANA|WATER|OCEAN|SEA_|SHARK|FISH|DOLPHIN|HYDRA|DIVER|BLUE|SQUID|INK|STORM|WISE|TIDE|DEEP/, '3f78d8'], [/PLASMA|AMETHYST|ENDER|EYE|END_|SOUL|PURPLE|VOID|NULL|MAGIC|JUDGEMENT|OBSIDIAN|ARACHNE|WITCH|SPOOK|SHADOW|DARK|TERROR|WARDEN/, '8a4ad8'], [/COAL|OIL|WITHER|NECRON|BLACK|ONYX|GOLDOR|SPIDER|TARANTULA|BAT_/, '4c515a'], [/MAGMA|BLAZE|MOLTEN|LAVA|FIRE|FLAM|INFERNO|HELL|BURN|HOT|EMBER|KUUDRA|SCORCH|ORANGE|PUMPKIN|CARROT|AMBER|COPPER|UMBER|HELIX|PHOENIX|VOLCAN/, 'ee7a24'], [/PINK|CANDY|CHERRY|JASPER|LOTUS|BLOSSOM|BONBON|FLOWER|FAIRY/, 'ee7ab4'], [/IRON|SILVER|QUARTZ|BONE|SILK|WEB|WOOL|FEATHER|SUGAR|TOOTH|TITANIUM|PEARL|WHITE|CLOUD|HOLY|WOLF|SVEN|MOON|TUNGSTEN|SKELETON/, 'c8d0d8'], [/WOOD|STICK|LEATHER|HIDE|POTATO|COCOA|CHOCOLATE|CACAO|BROWN|DIRT|FIG|MANGROVE|WALNUT|COFFEE|BRONZE/, '9a6438'], [/COBBLE|STONE|GRAVEL|FLINT|SAND|ANDESITE|FOSSIL|ROCK|PEBBLE/, '949aa0'], [/BEEF|PORK|MUTTON|WART|STALK|MEAT/, 'c4504a']];
  // Forme devinée d'après l'identifiant, quand le jeu montre un dessin d'Hypixel ou une tête.
  const FORMES = [
    // Le nom trompe : la forme suit le type écrit par le jeu (arc, épée, ceinture…).
    [/^(BINGBOW|SOULS_REBOUND|SPIDER_QUEENS_STINGER)$/, 'arc'], [/^(BONE_REAVER|EARTH_SHARD|WITHER_CLOAK|BINGOLIBUR)$/, 'epee'], [/^SILVER\w*_KARAMBIT$/, 'dague'], [/^BINGONIMBUS_2000$/, 'pioche'], [/^TRIBAL_SPEAR$/, 'baton'], [/^(ASPECT_OF_THE_LEECH_\d|BINGO_BLASTER|HOPE_OF_THE_RESISTANCE)$/, 'sceptre'], [/^MAGMA_LORD_GAUNTLET$/, 'collier'], [/^(MANGROVE_VINE|THE_PRIMORDIAL)$/, 'ceinture'], [/^(PEST_VEST|GOLDEN_FLEECE)$/, 'cape'], [/^REAPER_MASK$/, 'masque'],
   [/BOOK|CODEX|GRIMOIRE|ENCYCLOPED|_DUMMIES|STUDIES|THESIS/, 'livre'], [/SACK|BACKPACK|POUCH|BASKET|BAG_/, 'sac'], [/TALISMAN|LOCKET|CHARM|BADGE|MEDAL|CREST|SIGIL|PENDANT|AMULET|BROOCH|EMBLEM|ODDITY|MEMENTO/, 'talisman'], [/(^|_)RING(_|$)|_BAND$/, 'anneau'], [/ARTIFACT|RELIC|IDOL|STATUE|TROPHY|_SEAL/, 'artefact'], [/BELT|HARNESS/, 'ceinture'], [/CLOAK|CAPE|SCARF|BANNER|BANDANA|TORN_CLOTH/, 'cape'], [/NECKLACE|COLLAR|CHOKER/, 'collier'], [/GAUNTLET|FLAMING_FIST|KNUCKLE/, 'gantelet'], [/GLOVE|BRACELET|GRIPPER|HANDWARMER|MITTEN/, 'gants'], [/PHONE/, 'telephone'], [/SCROLL|BLUEPRINT|DRAFT|MAP$|TICKET|LETTER|NOTES|_CARD|CONTRACT|INVITATION|DEGREE|RULES|SCRIPTURES|STATEMENT|_SCRAP/, 'parchemin'],
    [/DRILL_ENGINE|_ENGINE|TRANSMITTER|HILT|HANDLE|ALLOY_CORE|NOZZLE|GEAR|SCANNER|REACTOR|SPRAYONATOR|VACUUM|INVERTER/, 'engrenage'], [/FUEL_TANK|BATTERY|CAPACITOR|BARREL|CANISTER|_FLUX$/, 'batterie'], [/_CHIP|COMPUTER|MONITOR|RADAR|RADIO|CIRCUIT|SWITCH|FTX_|AUTO_RECOMB|RECOMBOB|MODIFIER|STEREO/, 'puce'], [/DRILL|GEMSTONE_GAUNTLET/, 'perceuse'], [/PICKAXE|PICK$|STONK/, 'pioche'], [/KATANA/, 'katana'], [/DAGGER|_FOIL|_KNIFE|FANG$|SHURIKEN/, 'dague'], [/SCYTHE|REAPER|SICKLE/, 'faux'], [/HOE|TILLING/, 'houe'], [/_AXE|AXE_|CHOPPER|DICER|CUTTER|CLEAVER|TREECAPITATOR|HATCHET/, 'hache'], [/SHOVEL|SPADE/, 'pelle'], [/SWORD|BLADE$|CLAYMORE|HYPERION|ASTRAEA|SCYLLA|VALKYRIE|ASPECT_OF|SABER/, 'epee'], [/_BOW|LONGBOW|SHORTBOW|TERMINATOR/, 'arc'], [/ARROW/, 'fleche'], [/_ROD$|ROD_OF|SHREDDER|WHIP|SINKER|HOOK/, 'canne'], [/STAFF|WAND|SCEPTER|SCEPTRE|HELLSTORM/, 'sceptre'],
    [/BOOTS|SHOES|SLIPPERS/, 'bottes'], [/LEGGINGS|PANTS/, 'jambieres'], [/CHESTPLATE|TUNIC|HOODIE/, 'plastron'], [/MASK|GOGGLES|MONOCLE/, 'masque'], [/HELMET|HAT$|_HAT|HOOD|CROWN|HEAD$|VISOR/, 'casque'],
    [/_LOG|LOG_|TENDER_WOOD|HARDENED_WOOD/, 'buche'], [/_CHEST$|BOX_OF|COFFER/, 'coffre'], [/GIFT|PRESENT|BUNDLE/, 'livraison'], [/TNT|BOB_OMB/, 'tnt'], [/BLOCK$|_CUBE$|CUBE_/, 'metal'], [/CHAIR|TABLE|BENCH|SHELVES|DRESSER|CABINET|SOFA|DESK/, 'etabli'], [/BARN_SKIN|GREENHOUSE_SKIN|HOUSE|_CRYSTAL_SKIN/, 'etabli'],
    [/FOUR_LEAF|HERB|LEAF|SPROUT|SAPLING|SEAGRASS|SEAWEED|ROOT|BUSH|TREE/, 'pousse'], [/BOUQUET/, 'bouquet'], [/BLOOM|FLOWER|ROSE|POPPY|LOTUS|HELIANTHUS|LILAC|ALOE|BLOSSOM|TULIP|DAISY/, 'fleur'], [/STALK|WARTS?$/, 'verrue'], [/SEEDS|BEANS|KERNEL|LARVA|WORMS/, 'graine'], [/SHROOM|FUNGUS|SPORE|AGARICUS|CAP_|_CAP$/, 'champignon'], [/VINE|THORNS|TENTACLE/, 'liane'], [/COMPOST|DUNG|POWDER|DUST|ASHE|ASHES|FLOUR|ZEST|SULPHUR|SPRINKLES/, 'poudre'],
    [/BAIT|LUMIES|GLISTENING|SCALE|SCUTE/, 'pelote'], [/YARN|SPOOL|FIBER|SILK|WOOL|FLEECE|FURBALL|FLUFF/, 'pelote'], [/STRING|ROPE|LASSO|LEASH|KNOT|WEB/, 'laisse'], [/EGG|SPAWN|OVOID/, 'oeuf'], [/OMELETTE|PIE$|PIZZA|CAKE|MUFFIN/, 'gateau'], [/COOKIE|CHIP$|WAFFLE/, 'biscuit'], [/CANDY|BONBON|LOLLIPOP|GUMBALL|SWEET/, 'bonbon'], [/BREAD|BURGER|SANDWICH/, 'pain'], [/BERRY|FRUIT|APPLE|SQUASH|GOURD|CROPIE|FERMENTO|BUILDER_|WALNUT|COCONUT|LEMON/, 'pomme'], [/FLESH|MEAT|GABAGOOL|FEAST|RIB|TISSUE|VISCERA|TONGUE|LIVER/, 'viande'], [/THE_FISH|FISH|SHARK_FIN|SARDINE|MINNOW|CHUM/, 'poisson'], [/SKIN$|HIDE|PELT|LEATHER|MEMBRANE|HUSK/, 'cuir'],
    [/BUCKET|CAULDRON|TANKARD/, 'seau'], [/BOTTLE|FLASK|POTION|VIAL|JAR|JUICE|TONIC|COFFEE|DRINK|WAX|OIL|INJECTOR|DISTILLATE|MIXIN|BLOOD$|SALIVA|POT_OF|PERFUME|ELIXIR|TEA$|EXTRACT|PUDDLE|INK_SPLAT|ADHESIVE|CUP_OF|GELATIN|EYEDROPS|BREW|ESSENCE/, 'fiole'], [/BOWL|SOUP|STEW|CHALICE|URN/, 'bol'],
    [/TOOTH|CLAW|TALON|TEETH|FANG|MANDIBLE|STINGER/, 'dent'], [/HORN/, 'corne'], [/FEATHER|WING|QUILL/, 'plume'], [/BONE|FLEXBONE/, 'os'], [/SKULL|HEAD|PERSONALITY|MINIBOSS|_BOSS|_MONSTER|_CREATURE|PLUSH/, 'tete'], [/HEART|SOUL|SPIRIT/, 'coeur'], [/BALLOON/, 'ballon'], [/FIRE|FLAME|CAMPFIRE|CANDLE|INFERNO_FUEL/, 'chalumeau'], [/DICE/, 'des'], [/KEY/, 'cle'], [/STAR$|STAR_|MASTER_STAR|NUCLEUS|ATOM/, 'etoile'], [/ORB|PEARL|SPHERE|BALL|EYE|CORE|MOONSTONE|LANTERN/, 'orbe'], [/PLATE$|_PLATE|SLAB|PLATTER/, 'plat'],
    [/INGOT|_ALLOY|UMBER|TUNGSTEN|TITANIUM|MITHRIL|IRIDIUM|CRIMSONITE|METAL|REFINED|BAR$/, 'lingot'], [/CHUNK|HUNK|STONE|GEODE|ORE$|FOSSIL|LUMP|ROCK/, 'charbon'], [/JEWEL|GEM|DIAMOND|OPAL|ONYX|CRYSTAL|SHARD|FRAGMENT|GLACITE|AMBER|JADERALD/, 'eclat'], [/PEBBLE|NUGGET|COIN|BIT$|COPPER|TOKEN|DOUBLOON|PRIZE|CASH|PROMOTION/, 'pepite'],
    [/BOOSTER|CAPSULE|ENHANCER|OVERCLOCKER|SYNTHESIZER|SUPPRESSOR|SYSTEM|REFLECTOR|DIAGNOSTICS/, 'puce'], [/MOTOR|LASER|LENS|APPARATUS|TOOL|HELM$|TRAP$/, 'engrenage'], [/DIPPER|STICK|RULER|SWATTER/, 'baton'], [/_LINE$/, 'laisse'], [/NETTING|RETIA|_NET$/, 'toile'], [/ICEBERG/, 'glace'], [/HOPPER|MINECART|INFINIPOT/, 'seau'], [/RAIL/, 'planches'], [/PUMPKIN/, 'lanterne'], [/CACTUS/, 'cactus'], [/CARROT/, 'carotte'], [/POTATO|HASHBROWN|FRIES/, 'patate'], [/WHEAT/, 'ble'], [/SUGAR_CANE/, 'roseau'], [/MELON/, 'tranche'], [/GRASS|IVY|PLANT|HYACINTH|LILY|MANDRAA/, 'pousse'], [/PRISM|STARFALL|ITE$|HELIX|BAUBLE/, 'cristaux'], [/TUBA/, 'corne'], [/PAINTING|BROCHURE|POSTCARD|SIGN$|CONTRABAND/, 'parchemin'], [/BRINE|WATER|DEW|PLASMA|PAINT|OOZE|JELLY|VITAMIN|SAMPLE|SUBSTANCE|MILK|POT$|REPELLENT|ERASER|POLISH|TUNING|CATALYST|BUBBLES|RESIDUE|ECTOPLASM/, 'fiole'], [/SNOWGLOBE|CORNEA/, 'orbe'], [/CUTLASS/, 'epee'], [/VEST/, 'plastron'], [/COMPASS/, 'boussole'], [/ABILITY|ULTIMATE/, 'etoile'], [/CRAB|ESCARGOT|LEECH|KOI|URCHIN/, 'exotique'], [/BRAIN|GUTS/, 'viande']];
  const FORME_CAT = { bijou: 'talisman', epee: 'epee', arc: 'arc', casque: 'casque', plastron: 'plastron', jambieres: 'jambieres', bottes: 'bottes', outil: 'pioche', canne: 'canne', baton: 'sceptre', gemme: 'eclat', parchemin: 'parchemin', sac: 'sac' };
  const eclater = d => { const r = {}; for (const [k, l] of Object.entries(d || {})) for (const i of l.split(',')) r[i] = k; return r; };
  let lu = null, source = null;
  const RARE = { COMMON: 0, UNCOMMON: 1, RARE: 2, EPIC: 3, LEGENDARY: 4, MYTHIC: 5, DIVINE: 6 }, BLOCS = new Set(['buche', 'coffre', 'livraison', 'tnt', 'metal', 'etabli']);
  // apparences : window.APPARENCES. rang : rareté de l'objet, qui colore ce dont on ignore la couleur. cat : catégorie de data/flips.js.
  // Un objet dessiné à la main garde sa couleur en second : l'armure d'un personnage s'en sert.
  function spec(i, apparences, rang, cat) {
    const s = deviner(i, apparences, rang, cat), nu = i.replace(/^STARRED_/, '');
    return Object.hasOwn(LEGENDES, nu) ? `legende:${nu},${s.split(',')[1] || ''}` : s;
  }
  function deviner(i, apparences, rang, cat) {
    if (source !== apparences) { source = apparences; lu = { m: eclater(apparences?.m), c: eclater(apparences?.c), g: new Set((apparences?.g || '').split(',')), x: new Set((apparences?.x || '').split(',')), p: new Set((apparences?.p || '').split(',')) }; }
    const R = RARETES[RARE[rang] || 0], gemme = i.match(/^(ROUGH|FLAWED|FINE|FLAWLESS|PERFECT)_(\w+)_GEM$/), nu = i.replace(/^STARRED_/, '');
    // Son nom affiché est « Necklace » : l'identifiant du jeu dit « Gloves ».
    if (nu === 'VENGEFUL_MONARCH_GLOVES') return 'collier,c8ced6,f2c234';
    if (/^ENCHANTMENT_/.test(i)) return `enchante,8a4a2c,${/ULTIMATE/.test(i) ? 'f07ae0' : 'f2b824'},,1`;
    if (gemme && GEMMES[gemme[2]]) return `${QUALITES[gemme[1]]},${GEMMES[gemme[2]]},ffffff`;
    if (/_RUNE/.test(i)) return `taille,${(TEINTES.find(x => x[0].test(i)) || [0, R])[1]}`;
    if (/_GENERATOR_\d+$/.test(i)) { const n = i.replace(/_GENERATOR_\d+$/, ''), c = MINIONS[n]; return c ? `tete:minion,f0c49a,c07850,${c}` : visage(creature(n) || `golem,${R}`); }
    if (/^SHARD_|^ATTRIBUTE_SHARD_/.test(i)) { const v = creature(i.replace(/^(ATTRIBUTE_)?SHARD_/, '')); return v ? visage(v) : `cristaux,${R}`; }
    if (/^POTION_.*;\d+$/.test(i)) return `fiole,${(TEINTES.find(x => x[0].test(i)) || [0, 'd050c8'])[1]}`;
    if (/;\d+$/.test(i) && lu.p.size > 1 && !lu.p.has(i.split(';')[0])) return `enchante,8a4a2c,${/^ULTIMATE/.test(i) ? 'f07ae0' : 'f2b824'},,1`;
    if (/;\d$/.test(i) || /^PET_SKIN_/.test(i)) return visage(creature(i.replace(/^PET_SKIN_|;\d$/g, '')) || `simple,${R}`);
    const mat = lu.m[i] || lu.m[nu], c = lu.c[i] || lu.c[nu], libre = !mat || mat === 'tete' || mat === 'paper' && (lu.x.has(i) || lu.x.has(nu)) || lu.x.has(i) || lu.x.has(nu), g = lu.g.has(i) ? '1' : '';
    const fin = s => { const l = s.split(','); while (l.length < 4) l.push(''); l[4] = l[4] || g; return l.join(',').replace(/,+$/, ''); };
    if (/^record_/.test(mat)) return `disque,${DISQUES[(mat.charCodeAt(7) + mat.length) % 12]}`;
    if (mat && !libre) {
      let s = MAT[mat] || MAT[mat.split(':')[0]];
      if (/spawn_egg/.test(mat)) s = `oeuf,${R}`;
      if (/_stairs$|_fence$|_fence_gate$|_door$/.test(mat)) s = `planches,${{ birch: 'd0bc85', spruce: '6b4c2a', jungle: 'ab7a50', acacia: 'b85d32', dark: '45301a' }[mat.split('_')[0]] || 'a5824e'}`;
      if (s) { if (c && /^leather/.test(mat)) s = s.split(',')[0] + ',' + c; if (/^potion/.test(mat)) s = `fiole,${TEINTES.find(x => x[0].test(i))?.[1] || 'd050c8'}`; return fin(s); }
    }
    if (/^(DYE_|.*_DYE$)/.test(i)) return `tas,${c || R}`;
    const base = nu.replace(/^ENCHANTED_/, ''), t = c || TEINTES.find(x => x[0].test(base))?.[1] || R;
    // Une version enchantée d'un objet connu garde son dessin.
    if (libre && base !== nu && lu.m[base] && !lu.x.has(base) && lu.m[base] !== 'tete') { const l = deviner(base, apparences, rang, cat).split(','); while (l.length < 4) l.push(''); l[4] = '1'; return l.join(','); }
    if (mat === 'tete' && /_HELMET$|_HOOD$/.test(i)) return fin(`tete:casque,${t}`);
    let f = FORMES.find(x => x[0].test(base))?.[1] || FORME_CAT[cat];
    if (!f && mat && mat !== 'paper' && MAT[mat]) return fin(MAT[mat]);
    if (f === 'tete') { const v = creature(i); return fin(v ? visage(v) : `tete:simple,${t}`); }
    if (!f && mat === 'tete') { const v = creature(base); return fin(v ? visage(v) : `tete:simple,${t}`); }
    if (!f) f = 'brut';
    // Outil ou armure au dessin propre à Hypixel : la matière du jeu, et une garde de la couleur du nom.
    const vrai = mat && MAT[mat]?.split(',');
    if (vrai && (vrai[0] === f || (f === 'dague' || f === 'katana' || f === 'faux' || f === 'epee' || f === 'hache') && /_(sword|axe|hoe)$/.test(mat)) && f !== 'canne' && f !== 'perceuse') return fin(`${f},${c || vrai[1]},${t === R ? 'f2b824' : t}`);
    const deux = { talisman: ['f2b824', t], anneau: ['f2b824', t], artefact: [t, 'f2b824'], ceinture: ['7a4a2c', t], collier: ['c8ced6', t], sceptre: [t, 'f2b824'], perceuse: ['c8ced6', t, '34373d'], canne: ['8a5f34', t], sac: [t, 'e8d8b0'], parchemin: [t, 'ead9ae'], telephone: [t, '9aa4ae'], livraison: [t, 'f2c234'], buche: [t === R ? '6b5232' : t, 'c89a62'], epee: [t, 'f2b824'], puce: ['3a7a4a', t], bol: ['8a6234', t], engrenage: ['a8b0ba', t], orbe: [t, '4c515a'], chalumeau: ['ee7a24', 'f8dc4a'], livre: [t, 'f2b824'], bouquet: [t, 'f2c234'], fleur: [t, 'f8e070'], champignon: [t, 'f0ece4'], os: ['e8e6d6'], corne: ['d8cca8', '9a8a64'], plume: [t], pain: ['c08a3a', '8a5a22'], viande: ['c4504a', 'e8a098', 'f0c8bc'], etabli: ['a8783e'], coffre: ['b07a2e'] }[f] || [t];
    return fin(f + ',' + deux.join(','));
  }
  // Navigateur : une image par spec, gardée en mémoire.
  const images = new Map(), toiles = {}, n16 = s => T[s.split(/[,:]/)[0]] || s.startsWith('legende:') ? ' cube' : '';
  function image(s) {
    let u = images.get(s);
    if (!u) { const { n, d } = peindre(s), k = toiles[n] ??= Object.assign(document.createElement('canvas'), { width: n, height: n }).getContext('2d', { willReadFrequently: true }); k.putImageData(new ImageData(d, n, n), 0, 0); images.set(s, u = k.canvas.toDataURL()); } // une seule toile, relue sans passer par la carte graphique
    return `<svg class="ic${n16(s)}" viewBox="0 0 16 16" aria-hidden="true"><image href="${u}" width="16" height="16"/></svg>`;
  }
  const objet = (i, rang, cat) => image(spec(i, window.APPARENCES, rang, cat));
  return { raretes: RARE, spec, peindre, image, objet, creature: n => image(visage(creature(n) || 'simple,b8c0c8')), creatureDe: creature, tete: v => image(visage(v)), couleur: rvb, ton, bruit: h2, formes: Object.keys(D), cubes: Object.keys(T), visages: F, types: MAT, creatures: CREATURES, legendes: Object.keys(LEGENDES) };
})();
if (typeof module === 'object') module.exports = Icones;
