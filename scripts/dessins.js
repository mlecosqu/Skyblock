// Objets légendaires dessinés en 32 x 32 (style adopté par Moran le 28 décembre 2026). Dessins à nous : formes par polygones, ombrées et cernées par le code.
// Couleurs et formes : nos choix, d'après le nom, le texte du jeu et la recette ; Hyperion d'après une capture de Moran. Ne jamais recopier les pixels d'un pack.
// Repère « en biais » : u le long de la diagonale (0 = bas à gauche, 62 = pointe), v en travers. node scripts/dessins.js [planche.png] les écrit dans assets/icones.js, puis node scripts/guides.js. Un nouvel objet : l'ajouter ici.
const N=32;
const dans=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const interp=(pts,u)=>{for(let i=1;i<pts.length;i++)if(u<=pts[i][0]){const[a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(u-a)/(c-a)}return -1};
const CRANE=['.kkkkkkkk.','khhhggggdk','khggggggdk','kgeegggeek'.replace('ggge','ggee').slice(0,10),'kgeeggeedk','kggggggddk','.kgkkkkdk.','.kwkwkwkk.','..kkkkkk..'];
CRANE[2]='kgegggggek';CRANE[3]='kgEeggeEdk';CRANE[4]='kggekkegdk';CRANE[5]='kdggkkggdk';
function toile(){
  const g=Array.from({length:N},()=>Array(N).fill(null)),P=(x,y,c)=>{if(x>=0&&y>=0&&x<N&&y<N)g[y][x]=c};
  // Une couche : les cases du test, cernées, teintées par une couleur, une gamme [cerne, sombre, moyen, clair] ou une fonction.
  const couche=(test,teinte,contour)=>{const s=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x+(31-y),v=x-(31-y);if(test(u,v,x,y))s.push([x,y,u,v])}const K=new Set(s.map(([x,y])=>x+','+y)),a=(x,y)=>K.has(x+','+y),M=Array.isArray(teinte)?teinte:null,cerne=contour===undefined?M?.[0]:contour;
    if(cerne)for(const[x,y]of s)for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(!a(x+i,y+j))P(x+i,y+j,cerne);
    for(const[x,y,u,v]of s)P(x,y,M?(!a(x-1,y)||!a(x,y-1)?(!a(x+1,y)||!a(x,y+1)?M[2]:M[3]):!a(x+1,y)||!a(x,y+1)?M[1]:M[2]):typeof teinte==='string'?teinte:teinte(u,v,x,y,a))};
  const biais=(p,t,c)=>couche((u,v)=>dans(p,Math.abs(v)+.01,u+.01),t,c),face=(p,t,c)=>couche((u,v,x,y)=>dans(p,Math.abs(x-15.5),y+.5),t,c);
  const grille=(x,y,l,C)=>l.forEach((r,j)=>[...r].forEach((c,i)=>c!=='.'&&P(x+i,y+j,C[c])));
  return{g,P,couche,biais,face,grille}}
const crane=(t,x,y,M,E)=>t.grille(x,y,CRANE,{k:M[0],h:M[3],g:M[2],d:M[1],e:E[1],E:E[2],w:'e9edf2'});
const joyau=(t,cx,cy,r,E,c)=>t.couche((u,v,x,y)=>Math.abs(x-cx)+Math.abs(y-cy)<=r,(u,v,x,y)=>x<=cx&&y<=cy?E[2]:x>cx&&y>cy?E[0]:E[1],c);
function lame(o){
  const t=toile(),M=o.metal,L=o.lame,b0=o.debut??20,axe=o.axe||(()=>0),w=u=>interp(o.profil,u)+(o.dents?o.dents(u):0);
  t.couche((u,v)=>u>=b0&&w(u)>0&&Math.abs(v-axe(u))<=w(u),(u,v0)=>{const v=v0-axe(u),b=w(u),r=b-Math.abs(v),h=Math.abs(v);
    if(o.coeur){const c=o.coeur(u,v,b);if(c)return c}
    if(v<0)return r<1.6?L[5]:r<3.2?L[4]:h<=2?L[1]:(u*3-v0)%22<4?L[5]:L[3];
    return r<1.6?L[3]:r<3.2?L[2]:h<=2?L[1]:L[2]},L[0]);
  for(const p of o.ailes)t.biais(p,M);
  t.couche((u,v)=>u>=4&&u<=17&&Math.abs(v)<=2,(u,v)=>(u+(v>0?1:0))%5<2?o.cuir[2]:v<0?o.cuir[1]:o.cuir[0],M[0]);
  joyau(t,2.5,28.5,2.1,o.oeil,M[0]);
  if(o.garde)o.garde(t);else crane(t,6,17,M,o.oeil);
  return t.g}
const NOIR=['0b0c11','1f222b','363b48','656d80'];
const aile=[[3,18],[10,16],[17,20],[22,28],[23,38],[18,29],[12,24],[3,24]],plume=[[8,20],[14,22],[17,27],[17,34],[13,28],[8,25]],griffe=[[3,13],[12,12],[8,16],[3,18]];
const V={
HYPERION:{nom:'Hyperion',metal:NOIR,lame:['052238','0b4a78','1f7fd0','49b2ff','a4e6ff','ffffff'],cuir:['20242e','343a48','1f7fd0'],oeil:['1f7fd0','6fe0ff','ffffff'],
 profil:[[20,5],[28,5],[33,9],[39,8],[43,6],[47,7.5],[62,0]],ailes:[plume,aile,griffe],
 coeur:(u,v,b)=>{const h=Math.abs(v);if(u<27)return null;const d=Math.abs(u-35)*.9+h;if(d<=2)return'ffffff';if(d<=4)return'7ff0ff';if(d<=5.5)return'052238';if(h<=1&&u>39&&u<58)return u%9<6?'e9fdff':'7ff0ff';if(h<=2&&u>39&&u<56)return'0b4a78';return null}},
VALKYRIE:{nom:'Valkyrie',metal:['1c1206','7a4d12','cf9428','ffe28a'],lame:['2c0d18','7c1230','b9c6d6','dfe8f2','f6faff','ffffff'],cuir:['4a0f1c','7c1a2c','cf9428'],oeil:['a3122c','ff4a4a','ffd0c0'],
 profil:[[20,6],[30,6],[45,7],[62,0]],ailes:[[[3,18],[10,16],[18,19],[24,27],[27,36],[21,30],[22,35],[17,28],[17,33],[12,26],[12,30],[8,23],[3,24]],griffe],
 coeur:(u,v,b)=>{const h=Math.abs(v);if(u<27)return null;const d=Math.abs(u-31)*.8+h;if(d<=1.6)return'ffd0c0';if(d<=4)return'ff4a4a';if(h<=1&&u<54)return'e0263c';if(h<=2&&u<52)return'7c1230';return null}},
SCYLLA:{nom:'Scylla',metal:NOIR,lame:['04241d','0c5a45','1d9c6c','43d18c','a8ffc9','f4fff2'],cuir:['20242e','343a48','1d9c6c'],oeil:['1d9c6c','7dffa6','ffffff'],
 profil:[[20,5],[27,6],[36,7],[48,6],[62,0]],dents:u=>u>26&&u<54?((54-u)%9)/9*4-1:0,ailes:[[[3,17],[9,14],[17,17],[21,23],[19,33],[17,26],[13,22],[8,23],[3,24]],[[3,13],[14,13],[8,16],[3,18]]],
 coeur:(u,v)=>{const h=Math.abs(v);if(u<27)return null;if(h<=1&&u<56)return(u%9)<4?'f4fff2':'7dffa6';if(h<=2&&u<54)return'0c5a45';return null}},
ASTRAEA:{nom:'Astraea',metal:['1a1220','4a3d5c','8b7fa3','d9d0ea'],lame:['3d0c34','8a2470','d95fae','f593cc','ffd0ea','ffffff'],cuir:['4a3d5c','6d5f84','d95fae'],oeil:['d95fae','ff9fdc','ffffff'],
 profil:[[20,6],[28,7],[36,11],[43,11],[51,6.5],[62,0]],ailes:[[[3,18],[11,15],[19,18],[23,24],[21,34],[16,27],[12,30],[9,24],[3,24]],griffe],
 coeur:(u,v,b)=>{const h=Math.abs(v),du=Math.abs(u-40);if(u<27)return null;const e=Math.min(du*.35+h,h*.35+du);if(e<=1.9&&du+h<8)return'ffffff';if(e<=3.2&&du+h<10)return'ffb9e2';if(du+h<=9&&h<8)return'8a2470';if(h<=1&&u<57)return'ffe6f5';return null}},
};
const FER=['1d212b','4c5768','8593a6','c9d5e2'],OR=['4a2606','a8620c','eaa71f','ffe272'];
Object.assign(V,{
GIANTS_SWORD:{metal:FER,lame:['191d26','333c4b','66748a','8d9bb0','c4d0de','f3f8fc'],cuir:['4a2c18','7a4c2a','c9d5e2'],oeil:['66748a','c4d0de','ffffff'],debut:17,
 profil:[[17,11],[22,14],[46,14],[62,0]],dents:u=>u===29||u===30?-2.5:u===41?-2:0,ailes:[[[0,11],[15,11],[17,15],[15,19],[0,19]]],
 garde:t=>joyau(t,7.5,23.5,2.6,['5a1a1a','c23a2c','ffb09a'],'1d212b'),
 coeur:(u,v,b)=>{const h=Math.abs(v);if(u<22||u>54)return null;if(h<=1)return'333c4b';if(h<=3&&(u%10===4||u%10===5))return'333c4b';if(v>5&&v<9&&u>30&&u<38&&(u+v)%8<2)return'333c4b';return null}},
MIDAS_SWORD:{metal:OR,lame:['4a2606','a8620c','e39a17','f8c63a','ffe98c','fffbe0'],cuir:['7a1230','a81f42','ffe272'],oeil:['a3122c','ff4a5e','ffd0d0'],
 profil:[[20,5],[26,8],[31,5],[38,7],[43,5],[49,6],[62,0]],ailes:[[[3,17],[9,13],[18,14],[21,27],[16,20],[14,29],[10,21],[7,28],[3,23]]],
 garde:t=>{t.couche((u,v,x,y)=>Math.hypot(x-10.5,y-20.5)<=4.4,OR);joyau(t,10.5,20.5,3.1,['a3122c','ff4a5e','ffd0d0'],'4a2606')},
 coeur:(u,v)=>{const h=Math.abs(v);if(u<27||u>55)return null;const d=Math.abs((u-28)%11-5)+h;if(d<=1)return'ffd0d0';if(d<=2.5)return'e0263c';return h<1?'a8620c':null}},
ASPECT_OF_THE_DRAGON:{metal:['140a1e','35204d','5f3d86','a27fd0'],lame:['1a0626','4d1a72','8b36c4','bb62f0','e6b0ff','ffffff'],cuir:['35204d','5f3d86','ffc93a'],oeil:['c4731a','ffc93a','fff3b0'],
 profil:[[20,6],[30,7],[44,7],[62,0]],dents:u=>u>27&&u<53&&(u%8)<3?2.5-(u%8):0,ailes:[[[3,17],[12,12],[22,13],[28,27],[23,24],[21,33],[16,25],[13,33],[8,24],[3,24]]],
 garde:t=>t.grille(6,17,['..kkkkkk..','.khhggggk.','khyyyyyygk','kyyokkoyyk','kyYokkoyyk','kyyokkoyyk','kgyyyyyydk','.kggggddk.','..kkkkkk..'],{k:'140a1e',h:'a27fd0',g:'5f3d86',d:'35204d',y:'ffc93a',Y:'fff3b0',o:'d8741a'}),
 coeur:(u,v)=>{const h=Math.abs(v);if(u<27||u>57)return null;if(h<=1)return u%7<3?'fff3b0':'ffc93a';return h<=2?'4d1a72':null}},
SHADOW_FURY:{metal:['08070c','23202e','413b52','7a708f'],lame:['08070c','15121d','2c2738','443c57','7a708f','a89dbd'],cuir:['4a0d18','8a1a2a','23202e'],oeil:['9c1226','ff3b4a','ffc4b0'],debut:18,
 profil:[[18,5],[50,6],[62,0]],axe:u=>-4*Math.sin(Math.PI*(u-18)/44),ailes:[[[2,16],[10,14],[14,20],[9,19],[7,24],[2,22]]],garde:t=>joyau(t,9.5,21.5,2.6,['9c1226','ff3b4a','ffc4b0'],'08070c'),
 coeur:(u,v,b)=>b-v<1.2?'ffc4b0':b-v<2.6?'ff3b4a':b-v<3.8?'9c1226':null,plus:t=>{for(const[x,y]of[[11,13],[10,11],[14,10],[13,8],[17,7],[16,5],[19,4],[12,9],[21,3],[15,8]]){t.P(x,y,(x+y)%2?'413b52':'23202e')}}},
LIVID_DAGGER:{metal:['160c20','3d2358','6d43a0','ad84de'],lame:['1c1030','5d4a8a','9a90c0','cfcae8','f1eeff','ffffff'],cuir:['3d2358','6d43a0','ff4a6a'],oeil:['a8173a','ff4a6a','ffd0da'],
 profil:[[20,5],[34,7],[46,6],[58,0]],axe:u=>-5*Math.sin(Math.PI*(u-20)/38),ailes:[[[3,17],[9,13],[17,13],[13,19],[17,27],[9,22],[3,23]]],
 garde:t=>crane(t,6,17,['160c20','3d2358','6d43a0','ad84de'],['a8173a','ff4a6a','ffd0da']),
 coeur:(u,v,b)=>u>26&&u<52&&Math.abs(v)<=1?(u%8<4?'ff4a6a':'a8173a'):null},
});
const dessins=Object.fromEntries(Object.entries(V).map(([k,o])=>{const g=lame(o);if(o.plus){o.plus({P:(x,y,c)=>{if(!g[y][x])g[y][x]=c}})}return[k,g]}));
// Sceptre de l'esprit : manche en os et chauve-souris fantôme.
{const t=toile(),A=['0b2436','1f6a94','49b4dc','b4f0ff'],B=['1d1a22','7a6c58','b9a888','ece0c4'],b=(p,m)=>t.couche((u,v,x,y)=>dans(p,Math.abs(x-19.5),y+.5),m);
 t.couche((u,v)=>u>=2&&u<=36&&Math.abs(v)<=2+(u%9===0?1:0),B);joyau(t,2.5,28.5,2.1,['1f6a94','6fe0ff','ffffff'],'1d1a22');
 b([[2,11],[5,6],[11.5,1],[11.9,13],[9.5,10.5],[8.5,16],[6,12.5],[4.5,18],[2,15]],A);b([[1,7],[2,1.5],[4.5,4],[4.5,8]],A);b([[0,5],[4,5.5],[5,9],[4.5,16],[2,20],[0,21]],A);
 for(const s of[-1,1]){t.P(s<0?17:22,9,'ffffff');t.P(s<0?17:22,10,'ffffff');t.P(s<0?18:21,10,'ffffff');t.P(s<0?18:21,13,'ffffff');}for(const x of[18,19,20,21])t.P(x,12,'0b2436');
 for(const[x,y]of[[10,20],[29,19],[26,22],[14,2],[25,1]])t.P(x,y,'6fe0ff');dessins.BAT_WAND=t.g}
// Terminator : un grand arc à cornes, bandé, trois flèches parallèles posées sur la corde.
{const t=toile(),M=['0b0b10','2a2833','4c4959','9a96ae'],c=u=>-13+Math.pow(Math.abs(u-31)/27,2)*15;
 t.couche((u,v)=>u>=4&&u<=58&&Math.abs(v-c(u))<=5.8-Math.abs(u-31)/9,M);
 for(const p of[[[12,-4],[6,-14],[18,-10]],[[50,-4],[56,-14],[44,-10]]])t.couche((u,v)=>dans(p,u+.01,v+.01),M);
 for(const u0 of[17,45])t.couche((u,v)=>Math.abs(u-u0)<=1.5&&Math.abs(v-c(u0))<=3.5,'ff3b3b','6e0f18');
 const corde=u=>5+(1-Math.abs(u-31)/27)*9;t.couche((u,v)=>u>=5&&u<=57&&Math.abs(v-corde(u))<=1,'ff5a5a',null);
 for(const[u0,a,b]of[[21,-19,11],[41,-19,11],[31,-27,15]]){t.couche((u,v)=>Math.abs(u-u0)<=1&&v>=a+4&&v<=b,(u,v)=>v>b-4?'ff3b3b':u<u0+1?'f4ead0':'c9b285',null);t.couche((u,v)=>v>=a&&v<=a+5&&Math.abs(u-u0)<=(v-a)*.7+.5,(u)=>u<=u0?'ffffff':'aab4c4','0b0b10')}
 joyau(t,(31-6)/2-.0,31-(31+6)/2,2.4,['a3122c','ff3b3b','ffd0c0'],'0b0b10');dessins.TERMINATOR=t.g}
// Plastrons, vus de face.
const plastron=(M,suite)=>{const t=toile();t.face([[0,9],[6,8],[10,11],[9.2,20],[10,29],[0,29]],M);suite(t);t.couche((u,v,x,y)=>dans([[0,5],[4.6,5],[3.6,10],[0,12]],Math.abs(x-15.5),y+.5),()=>null,M[0]);return t.g};
dessins.POWER_WITHER_CHESTPLATE=plastron(['2a070c','7d141d','c62f2b','ff7a5c'],t=>{const K=['100d14','2c2834','4f495c','8f879e'];
 for(const y of[21,24,27])t.face([[0,y],[8,y-1.5],[8,y+.5],[0,y+2]],K,null);t.face([[9,9],[12,1],[13.5,1],[13,9]],K);t.face([[12,10],[15.9,4],[15.9,12]],K);
 t.face([[5,7],[12,6],[15.9,10],[15.9,17],[11,18],[9,13]],['2a070c','7d141d','c62f2b','ff7a5c']);t.face([[10,13.5],[15.9,13.5],[15.9,15.5],[10,15.5]],K,null);crane(t,11,11,K,['c4731a','ffc23a','fff3b0'])});
dessins.SUPERIOR_DRAGON_CHESTPLATE=plastron(['4a2c04','b9780f','f2bf1d','fff27a'],t=>{const B=['5a4a30','b8a884','ece2c4','ffffff'];
 t.couche((u,v,x,y)=>y>=17&&y<=27&&Math.abs(x-15.5)<8&&((x+(y>>1&1)*2)%4===0||y%2===0&&(x+(y>>1&1)*2)%4===1),'b9780f',null);
 t.face([[8,8],[11,0],[13,0],[12.5,9]],B);t.face([[12,10],[15.9,3],[15.9,11]],B);t.face([[5,7],[12,6],[15.9,10],[15.9,18],[13,16.5],[11,18.5],[9,13]],['4a2c04','b9780f','f2bf1d','fff27a']);
 t.face([[0,27],[9,26],[9.5,28.5],[0,29.5]],['4a2c04','8a1420','d8342e','ff8a6a']);joyau(t,15.5,15.5,4.1,['8a1420','ff4a3c','ffd6b8'],'4a2c04')});
// Relique de Wither : les trois têtes, sous un anneau d'or.
{const t=toile(),M=['0b0a10','24222d','413e4e','7b778c'],E=['2f8fdc','6fe6ff','ffffff'];
 t.couche((u,v,x,y)=>{const d=Math.hypot(x-15.5,y-4);return d<=4&&d>=2.1},OR);
 t.face([[10,14],[15.9,13],[15.9,23],[11,25]],M);t.face([[0,7],[8,7],[11,10],[11.5,20],[9,24],[8,30],[0,30]],M);t.face([[0,8],[9,8],[11.8,11],[11.8,12.5],[0,11.5]],OR,null);
 t.face([[2.6,18.4],[9.6,14],[9.6,18],[5,20.6]],(u,v,x,y)=>y<16?E[2]:y>18?E[0]:E[1],M[0]);t.face([[0,20],[1.8,22.6],[0,23]],M[0],null);
 t.face([[13,17],[15.9,15.5],[15.9,18]],E[1],null);for(let x=8;x<=23;x++)for(const y of[25,26,27])t.P(x,y,x%3===2||y===25&&x%3===0?M[0]:y===27&&x%3?'aab4c4':'f0f4f8');dessins.WITHER_RELIC=t.g}
// Recombobulator : une machine dont l'écran pousse la rareté vers le haut.
{const t=toile(),M=['151a24','434c5e','8290a6','d5dfeb'],C=['0f5a56','2fc9b4','b6fff0'];
 t.face([[9,1],[13,1],[13,5],[9,5]],['151a24','0f5a56','2fc9b4','b6fff0']);t.face([[10,4],[12,4],[12,8],[10,8]],M);t.face([[12,13],[15.9,13],[15.9,21],[12,21]],OR);t.face([[8,28],[12,28],[12,31],[8,31]],M);
 t.face([[0,6],[12,6],[13.5,8],[13.5,27],[12,29],[0,29]],M);t.face([[0,9],[9.6,9],[9.6,23.4],[0,23.4]],(u,v,x,y)=>y<13?'c8620f':y<18?'99420a':'6b2a06',M[0]);
 t.face([[0,10],[6.6,16],[2.6,16],[2.6,22.4],[0,22.4]],(u,v,x,y)=>x<15?'fff6b8':x<17?'ffd23a':'f0a01c','6b2a06');
 for(const[x,c]of[[6,'ff5a4a'],[9,'ffd23a'],[12,'5af08a']]){t.P(x,26,c);t.P(x+1,26,c)}for(let x=17;x<=25;x+=2)t.P(x,26,M[0]);dessins.RECOMBOBULATOR_3000=t.g}
// La lame d'origine, avant la relique : même famille, acier éteint.
dessins.NECRON_BLADE=lame({...V.HYPERION,lame:['14161d','333946','5b6374','858fa3','b9c2d0','eef2f6'],cuir:['20242e','343a48','5b6374'],oeil:['5b6374','b9c2d0','ffffff'],ailes:[griffe,[[3,18],[9,16],[14,20],[17,29],[10,24],[3,24]]],coeur:(u,v)=>u>27&&u<56&&Math.abs(v)<=1?'14161d':null});
const ABC='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
// Une ligne par objet : couleurs, puis les cases de gauche à droite, une lettre par couleur suivie du nombre de répétitions.
const coder=g=>{const c=[...new Set(g.flat().filter(Boolean))],t=g.flat().map(x=>x?ABC[c.indexOf(x)]:'.').join('');if(c.length>52)throw Error('trop de couleurs');return c.join(' ')+'|'+t.replace(/(.)\1+/g,(m,x)=>x+m.length)};
if(require.main===module){const fs=require('fs'),f=require('path').join(__dirname,'../assets/icones.js'),a=fs.readFileSync(f,'utf8'),b=a.replace(/(\/\/ <dessins>[^\n]*\n)[\s\S]*?( *\/\/ <\/dessins>)/,(m,x,y)=>x+'  const LEGENDES = {\n'+Object.entries(dessins).map(([k,g])=>`    ${k}: '${coder(g)}',\n`).join('')+'  };\n'+y);if(b===a&&!a.includes('HYPERION: '))throw Error('repère introuvable');fs.writeFileSync(f,b);console.log(Object.keys(dessins).length+' dessins')}
module.exports=dessins;
if(require.main===module&&process.argv[2]){const{chromium}=require('playwright');
const svg=g=>`<svg viewBox="0 0 32 32" shape-rendering="crispEdges">${g.flatMap((l,y)=>l.map((c,x)=>c?`<rect x="${x}" y="${y}" width="1" height="1" fill="#${c}"/>`:'')).join('')}</svg>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:400},deviceScaleFactor:1.5});
await p.setContent(`<style>body{margin:0;padding:16px;font:600 14px system-ui,sans-serif;background:#fff;color:#17242a;display:grid;grid-template-columns:repeat(5,1fr);gap:12px}.g{background:#dde7e1;border-radius:10px;padding:10px;position:relative}.g svg{display:block;width:100%}.g i{position:absolute;right:6px;bottom:6px;background:#182823;border-radius:5px;padding:4px}.g i svg{width:32px}</style>${Object.entries(dessins).map(([k,g])=>`<div>${k}<div class="g">${svg(g)}<i>${svg(g)}</i></div></div>`).join('')}`);await p.screenshot({path:process.argv[2],fullPage:true});await b.close()})()}
