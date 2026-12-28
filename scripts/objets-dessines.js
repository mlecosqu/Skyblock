// ESSAI, pas encore utilisé par le site (demande de Moran, 28 décembre 2026) : objets dessinés à la main, 16 x 16, une silhouette par objet.
// Dessins à nous, faits d'après le nom, le texte du jeu et l'objet Minecraft de base. Ne pas ouvrir la texture d'un pack pour dessiner le même objet. Une capture donnée par Moran sert à connaître couleurs et forme générale, jamais à recopier des pixels.
// Planche : node scripts/objets-dessines.js <image.png> [zoom]. Exporte { ID: [palette, 16 lignes] }.
// Vue en biais : u le long de la diagonale (0 = bas à gauche), v en travers (négatif = haut à gauche).
const G=()=>Array.from({length:16},()=>Array(16).fill('.'));
const pose=(g,x,y,c)=>{if(c!=='.'&&x>=0&&y>=0&&x<16&&y<16)g[y][x]=c==='_'?'.':c};
const diag=(g,u,v,s)=>[...s].forEach((c,i)=>{const w=v+2*i;if((u+w)%2)throw Error('parité '+u+' '+s);pose(g,(u+w)/2,15-(u-w)/2,c)});
const lignes=(g,o)=>{for(const[k,s]of Object.entries(o)){const[a,b]=k.split('-').map(Number);for(let u=a;u<=(b??a);u++){const l=s.split('/'),t=l.length>1?l[u%2]:s;diag(g,u,-(t.length-1),t)}}return g};
const patch=(g,x,y,l)=>l.forEach((r,j)=>[...r].forEach((c,i)=>pose(g,x+i,y+j,c)));
const plein=l=>{const g=G();patch(g,0,0,l);return g};
const arc=(g,creux,s,a=3,b=27)=>{for(let u=a;u<=b;u++){const c=creux(u);let v=Math.round(c);if((v+u)%2)v--;diag(g,u,v,s(u))}};
const R={};const add=(n,p,g)=>R[n]=[p,g.map(r=>r.join(''))];
let g;
g=lignes(G(),{0:'k',1:'kk','2-6':'khk/gg',7:'kggk',8:'kghgk',9:'kggwwggk',10:'khgkekghk',11:'khk.oo.khk',12:'kgk.olo.kgk',13:'kk.olbo.kk',14:'lwb',15:'olbo',16:'olwbo',17:'owlbco',18:'wlObc',19:'olwbco',20:'wlObc',21:'olwbco',22:'wlObc',23:'olwbco',24:'olwbo',25:'olbo',26:'lwb',27:'owlo',28:'owo',29:'oo'});
add('HYPERION',{k:'14151a',g:'30333b',h:'5d636f',w:'ffffff',e:'9fdcff',o:'0a3f5c',O:'0f6f9c',l:'a5e2ff',b:'55b4f8',c:'2f86d8'},g);
g=lignes(G(),{0:'y',1:'kk','2-6':'kpk/vp',7:'khgk',8:'khyhk',9:'khhgghgk',10:'khhkmkhgk',11:'khgkmvkhgk',12:'kg..lmv..gk',13:'k.k.kmvk.k.k','14-26':'lmv/kmvk',27:'klmk',28:'klk',29:'kk'});for(const u of[15,19,23]){diag(g,u,3,'pk');diag(g,u+1,4,'k')}
add('ASPECT_OF_THE_DRAGON',{k:'1a1024',p:'4c2470',v:'8440bd',m:'c777f7',l:'f6d6ff',g:'3a3444',h:'6d6480',y:'ffc93a'},g);
g=lignes(G(),{0:'c',1:'kk','2-6':'knk/tn',7:'kttk',8:'klctk',9:'klkkck',10:'kckctk'.slice(0,5),11:'kttk','12-17':'lct/klck',18:'kkk','20-23':'lct/klck',24:'kkk',26:'klk',27:'klck',28:'klk',29:'kk'});diag(g,16,8,'c');diag(g,21,-7,'c');diag(g,23,5,'t');diag(g,19,5,'l');
add('ASPECT_OF_THE_END',{k:'0c2529',n:'1f4a4c',t:'1b8582',c:'3fe3c9',l:'d4fff4'},g);
g=lignes(G(),{0:'v',1:'kk','2-14':'kwk/xw',15:'kppk',16:'kpvpk',17:'kpvvpk',18:'kpvbvpk',19:'kmvbbvpk',20:'kvbbbvk',21:'kmvbbvpk',22:'kmvbvpk',23:'klmvpk',24:'klmvk',25:'klmk',26:'klk',27:'kk'});diag(g,20,-2,'l');diag(g,8,-4,'vmv');diag(g,7,-3,'vmmv');
add('ASPECT_OF_THE_VOID',{k:'140b22',p:'43216f',v:'7c42d2',m:'b78cff',l:'f1e6ff',b:'07040d',w:'5d4d78',x:'8a78a8'},g);
g=lignes(G(),{0:'k',1:'kk','2-5':'kbk/cb',6:'kgk',7:'kgmdgk',8:'kgmmmddgk',9:'kgddddgk','10-22':'kwlmmdk/wlmndd',23:'kwlmdk',24:'kwlmk',25:'kwlk',26:'kwk',27:'kk'});diag(g,14,4,'._');diag(g,18,-6,'_k');diag(g,17,-5,'k');
add('GIANTS_SWORD',{k:'20242d',d:'5a6476',m:'8c99ab',n:'717e91',l:'bfcbd8',w:'f4f8fc',b:'5a3820',c:'94623a',g:'3c434f'},g);
g=G();[[3,-1,'rk'],[4,-2,'krk'],[5,-1,'kk'],[6,-2,'khk'],[7,-1,'ih'],[8,-2,'khk'],[9,-1,'ih'],[10,-4,'kkhkk'],[11,-5,'krssrk'],[12,-6,'k.kwk.k'],[13,-3,'wlsk'],[14,-4,'kwlsk'],[15,-3,'wlsk'],[16,-4,'kwlsk'],[17,-3,'wlsk'],[18,-4,'kwlsk'],[19,-5,'kwlsk'],[20,-6,'kwlsk'],[21,-5,'wlsk'],[22,-6,'kwlk'],[23,-7,'kwlk'],[24,-6,'kwk'],[25,-5,'kk']].forEach(x=>diag(g,...x));
add('LIVID_DAGGER',{k:'1b1322',h:'66308c',i:'a865d6',s:'8486a3',l:'c9cce0',w:'ffffff',r:'e23a58'},g);
g=lignes(G(),{0:'r',1:'kk','2-7':'khk/rh',8:'krbrk',9:'kbbbbk',10:'kk.b.kk','11-26':'gbr/kbqk',27:'kgqk',28:'kqk',29:'kk'});[[13,-5,'bk'],[14,-6,'b'],[17,-5,'gk'],[18,-6,'b'],[17,-9,'b'],[22,-4,'bk'],[23,-7,'g'],[20,-8,'b']].forEach(x=>diag(g,...x));
add('SHADOW_FURY',{k:'0c0a12',b:'2a2536',g:'57506a',r:'d8203a',q:'ff8a66',h:'5e1424'},g);
g=lignes(G(),{0:'y',1:'kk','2-15':'kwk/rR'});for(const u of[4,5,8,9,12,13])diag(g,u,u%2?-1:0,u%2?'rR':'r');for(const u of[3,7,11,15])diag(g,u,-1,'wW');
patch(g,4,1,['.kkkk.','kYwyyk','kwyyyk','kyyyYk','.kyYk.','..kk..']);patch(g,10,6,['.kkkk.','kbcbbk','kcbbbk','kbbbBk','.kbBk.','..kk..']);patch(g,8,0,['..kkkk..','.krprrk.','kprrrrrk','krrrrrRk','krrrrRRk','.krrRRk.','..kRRk..','...kk...']);
add('BONZO_STAFF',{k:'2b1420',r:'e8303e',R:'a3182f',p:'ffb3b0',w:'fff4ea',W:'d9c6bd',y:'ffcf33',Y:'d8901a',b:'3a8cf0',B:'2258b8',c:'bfe4ff'},g);
g=lignes(G(),{0:'c',1:'kk','2-15':'ksk/ts'});patch(g,4,1,['k.........k.','bk..k.k..kb.','cbk.kbk.kbB.','kcbkcbbkbBk.','.kcbwbwbBk..','..kkbbBkk...','....kBk.....','.....k......']);
add('BAT_WAND',{k:'10202e',b:'3f8fb8',B:'275d80',c:'9fe8fb',w:'ffffff',s:'8a7860',t:'cdbd9c'},g);
g=lignes(G(),{1:'kk',2:'kmk',3:'kwmk',4:'kmk',5:'kk',6:'kdk',7:'md',8:'kmmdk',9:'kmlrRmdk',10:'klkmRdkdk',11:'lk.kmdk.km',12:'k..lmd..k','13-26':'wmd/klmk',27:'kwmk',28:'kwk',29:'kk'});for(const u of[16,21]){diag(g,u,u%2?-5:-4,u%2?'klwmdk':'klwmk');}
add('MIDAS_SWORD',{k:'5b3308',d:'b26d10',m:'eeac20',l:'ffdc5a',w:'fff8cf',r:'ff6a78',R:'bd1f3a'},g);
g=lignes(G(),{0:'k',1:'kk','2-20':'ksk/ts'});lignes(g,{16:'k...........k',17:'kl..........dk',18:'klk.......kdk',19:'kwmk....kmdk',20:'kwmkkskkmdk',21:'kwlkgGkmdk',22:'kwlmgmmdk',23:'kwlgGmdk',24:'kwlgmdk',25:'kwlmdk',26:'kkkkk'});diag(g,8,-2,'kek');diag(g,9,-1,'eE');diag(g,10,-2,'kek');
add('STONK_PICKAXE',{k:'4a2c0a',d:'b8780f',m:'eab127',l:'ffdf62',w:'fffbd4',s:'7c4f2c',t:'a9744a',g:'8effa8',G:'1fae55',e:'efe9b0',E:'c5bd7e'},g);
g=lignes(G(),{0:'k',1:'kk','2-26':'ksk/ts',27:'kk'});[[11,-9,'kk'],[12,-10,'kwk'],[13,-11,'kwlk'],[14,-12,'kwlk'],[15,-13,'kwlmk'],[16,-14,'kwlmdkk'],[17,-13,'kwlmdmd'],[18,-12,'kwlmmd'],[19,-11,'kwlmkk'],[20,-10,'kwlk'],[21,-9,'kwlk'],[22,-8,'kwk'],[23,-7,'kk'],[16,2,'vVk'],[17,3,'vvk'],[18,4,'vVk'],[19,3,'kVk'],[8,-6,'vVk'],[9,-5,'vv'],[10,-4,'Vk'],[7,-5,'kV']].forEach(x=>diag(g,...x));
add('TREECAPITATOR_AXE',{k:'3a2410',d:'b8780f',m:'eab127',l:'ffdf62',w:'fffbd4',s:'6e4526',t:'a26c40',v:'7bd04a',V:'3c8a2e'},g);
// Arcs : la corde suit la diagonale, le bois bombe vers le haut à gauche.
const bombe=(p,f)=>u=>-p+Math.pow(Math.abs(u-15)/12,2)*f;
g=G();for(let u=3;u<=27;u++)diag(g,u,u%2?3:2,u%2?'e':'E');arc(g,bombe(11,12),u=>'klmk',3,27);for(const u of[8,15,22]){const v=Math.round(bombe(11,12)(u));diag(g,u,(v+u)%2?v-3:v-2,'rk')}
patch(g,1,1,['kkkk','kbwk','kwRk','kkkk'].map(r=>r));diag(g,15,-7,'gGgGg');diag(g,14,2,'w');diag(g,16,2,'w');
add('JUJU_SHORTBOW',{k:'24122e',l:'c79a62',m:'7f5230',e:'7dff9a',E:'35c46a',r:'f04a7a',b:'f6eeda',w:'ffffff',R:'a03bd0',g:'e8dcc0',G:'9a8a70'},g);
g=G();for(let u=3;u<=27;u++)diag(g,u,u%2?3:2,u%2?'r':'q');arc(g,bombe(11,12),u=>'khgk',3,27);
[[6,-8,'kh'],[7,-9,'khg'],[11,-13,'kh'],[19,-11,'kh'],[23,-7,'khg'],[24,-6,'kh']].forEach(x=>diag(g,...x));diag(g,15,-11,'krrgk');diag(g,14,-10,'qrk');diag(g,16,-10,'qrk');for(const v of[-7,-5,-3,-1,1])diag(g,15,v,'s');
add('TERMINATOR',{k:'141218',h:'8b8798',g:'474352',r:'ff3b3b',q:'ffb199',s:'d9d4e4'},g);
add('WITHER_RELIC',{k:'121016',g:'3b3943',h:'6d6a78',d:'25232c',y:'ffd24a',Y:'c4861a',w:'ffffff',b:'6fe6ff'},plein(['......kyyk......','.....ky..Yk.....','......kyYk......','...kkkkkkkkkk...','..khhhhhhgggdk..','.khhgggggggggdk.','.khgggggggggddk.','.kgggggggggggdk.','.kgwwwggggwwwdk.','.kgbbwggggwbbdk.','.kgggggkkgggddk.','.kdgggggggggddk.','..kwkwwkwkwwkk..','..kdkgdkgkdgk...','...kkkkkkkkk....','................']));
add('POWER_WITHER_CHESTPLATE',{k:'2b0d12',d:'8d1d25',m:'d43a33',l:'ff8166',g:'2d2a35',h:'625d6d',s:'c4bfd0',e:'ffe07a',E:'f0982e'},plein(['.s............s.','khk..........khk','khhkkk....kkkhhk','klmhlmkkkkmmhmdk','klmmhmsggsmhmmdk','kmmdlmhgghmmmddk','kddklmmhhmmdkddk','.kk.klmkkmdk.kk.','....klkeekdk....','....klkeEkdk....','....klmkkmdk....','....kmsggsdk....','....klmhhmdk....','....kmsggsdk....','....kgghhggk....','....kkkkkkkk....']));
add('SUPERIOR_DRAGON_CHESTPLATE',{k:'59380a',d:'b97f12',m:'efc01f',l:'fff07a',w:'fffdf0',r:'ff5a3c',R:'a81f28',s:'d9cfb0'},plein(['w..............w','sk............ks','kwk.kk....kk.kwk','klmkmmkkkkmmkmdk','klmmlmmddmmmmmdk','kmdmlldmmdmmddmk','kkmkklmrRmdkkdkk','..k.klrrRRdk.k..','....klmRRmdk....','....kldmmddk....','....klmddmdk....','....kldmmddk....','....klmddmdk....','....kwswwswk....','....kmdkkdmk....','....kkk..kkk....']));
add('SUMMONING_EYE',{k:'1c0b2b',p:'4d2080',v:'7b38bd',m:'b266f0',l:'e2b8ff',w:'ffffff',e:'ff9df2',b:'12061c'},plein(['.......v........','..v...kkkk...v..','....kkpvvpkk....','...kvmmmmmvpk...','..kvmllllmmvpk..','.kvmlwbbblmmvpk.','.kvmlbbebbmmvpk.','kpvmlbeeebmmvppk','kpvmmbeeebmmvppk','.kpvmbbebbmvvpk.','.kpvvmbbbmvvppk.','..kpvvvvvvvppk..','...kppvvvpppk...','....kkppppkk....','..v...kkkk..v...','................']));
add('RECOMBOBULATOR_3000',{k:'1d1f29',s:'8a93a6',l:'d3dae6',d:'555d70',r:'7a3208',o:'c8620f',w:'fff2a8',y:'ffc02e',c:'5ff0d0'},plein(['.kk..........kk.','kcck.kkkkkk.kcck','.kkkkllllsskkkk.','.kllllsssssssdk.','.klskkkkkkkksdk.','.klskrrwyrrksdk.','kklskrwwyyrksdkk','kylskwwwyyyksdyk','kylskrrwyrrksdyk','kklskrrwyrrksdkk','.klskrrooRrksdk.'.replace('R','r'),'.klskkkkkkkksdk.','.klsscsycssdddk.','.kssssssddddddk.','..kkkkkkkkkkkk..','...kdk....kdk...']));
add('BOOSTER_COOKIE',{k:'4a2712',l:'f0bd78',m:'d18d48',d:'9c5f2a',c:'4b2614',C:'6e3b20',a:'5ce8ff',A:'2b9fd8',p:'ff7ae0',P:'b83fc0'},plein(['.....kkkkk......','...kklllmmk.....','..kllCcmmmk.kk..','.kllmccmpPmkmdk.','.klmmmmmPmmmmdk.','kllpPmmmaAmmCcdk','klmmPmmmAAmmccdk','klmmmCcmmmmmmmdk','klmmmccmmmpPmddk','kmmmmmmmmmmPmddk','.kmaAmmmCcmmmdk.','.kmmAmmmccmaddk.','..kdmmpPmmmmdk..','...kkdmPmddkk...','.....kkkkkk.....','................']));
module.exports=R;
if(require.main===module){const fs=require('fs'),z=+process.argv[3]||12,c=7,ids=Object.keys(R),W=16*z+16,L=Math.ceil(ids.length/c),b=Buffer.alloc(W*c*W*L*3);
for(let y=0;y<W*L;y++)for(let x=0;x<W*c;x++){const k=(y/W|0)*c+(x/W|0),i=((x%W)-8)/z|0,j=((y%W)-8)/z|0,r=R[ids[k]];let h=(x/W|0)+(y/W|0)&1?'aab4c0':'98a3b0';if(r&&(x%W)>=8&&(y%W)>=8&&i<16&&j<16){const q=r[1][j][i]||'.';if(q!=='.'){if(!r[0][q])throw Error(ids[k]+' '+q+' '+r[1][j]);h=r[0][q]}}const t=(y*W*c+x)*3;for(let e=0;e<3;e++)b[t+e]=parseInt(h.slice(e*2,e*2+2),16)}
fs.writeFileSync(process.argv[2]+'.ppm',Buffer.concat([Buffer.from(`P6 ${W*c} ${W*L} 255\n`),b]));require('child_process').execFileSync('python3',['-c',`from PIL import Image;Image.open('${process.argv[2]}.ppm').save('${process.argv[2]}')`]);for(const[n,[,l]]of Object.entries(R))l.forEach((r,j)=>r.length!==16&&console.log(n,j,r.length))}
