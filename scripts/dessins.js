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
MIDAS_SWORD:{metal:OR,lame:['4a2606','b8720f','eaa21a','ffd04a','fff0a0','ffffff'],cuir:['6b3a10','8f5418','ffe272'],oeil:['c4801a','ffd84a','ffffff'],
 profil:[[20,5],[26,7],[44,7],[62,0]],ailes:[[[3,17],[9,13],[18,14],[21,27],[16,20],[14,29],[10,21],[7,28],[3,23]]],
 garde:t=>{t.couche((u,v,x,y)=>Math.hypot(x-10.5,y-20.5)<=5.2,OR);t.couche((u,v,x,y)=>Math.hypot(x-10.5,y-20.5)<=3.6,(u,v)=>v<0?'ffe272':'f0b52a','a8620c');t.grille(9,18,['.aa.','a..a','a...','a...','a..a','.aa.'],{a:'7a4308'})},
 coeur:(u,v)=>{const h=Math.abs(v);if(u<27||u>54)return null;const k=(u-28)%9;if(h<=2&&k>=0&&k<=4&&Math.abs(k-2)+h<=3)return k===2&&h<=1?'fff6c0':'a8620c';return null}},
ASPECT_OF_THE_DRAGON:{metal:['140a1e','35204d','5f3d86','a27fd0'],lame:['1a0626','4d1a72','8b36c4','bb62f0','e6b0ff','ffffff'],cuir:['35204d','5f3d86','ffc93a'],oeil:['c4731a','ffc93a','fff3b0'],
 profil:[[20,6],[30,7],[44,7],[62,0]],dents:u=>u>27&&u<53&&(u%8)<3?2.5-(u%8):0,ailes:[[[3,17],[12,12],[22,13],[28,27],[23,24],[21,33],[16,25],[13,33],[8,24],[3,24]]],
 garde:t=>t.grille(6,17,['..kkkkkk..','.khhggggk.','khyyyyyygk','kyyokkoyyk','kyYokkoyyk','kyyokkoyyk','kgyyyyyydk','.kggggddk.','..kkkkkk..'],{k:'140a1e',h:'a27fd0',g:'5f3d86',d:'35204d',y:'ffc93a',Y:'fff3b0',o:'d8741a'}),
 coeur:(u,v)=>{const h=Math.abs(v),f=u*7%5;if(u<26||u>58)return null;if(h<=1)return'fff3b0';if(h<=2+(f>2?1:0))return'ffb52e';if(h<=3+(f>1?1:0)&&u<54)return'f0561c';return null}},
SHADOW_FURY:{metal:['08070c','23202e','413b52','7a708f'],lame:['08070c','15121d','2c2738','443c57','7a708f','a89dbd'],cuir:['4a0d18','8a1a2a','23202e'],oeil:['9c1226','ff3b4a','ffc4b0'],debut:18,
 profil:[[18,5],[50,6],[62,0]],axe:u=>-4*Math.sin(Math.PI*(u-18)/44),ailes:[[[2,16],[10,14],[14,20],[9,19],[7,24],[2,22]]],garde:t=>joyau(t,9.5,21.5,2.6,['9c1226','ff3b4a','ffc4b0'],'08070c'),
 coeur:(u,v,b)=>b-v<1.2?'ffc4b0':b-v<2.6?'ff3b4a':b-v<3.8?'9c1226':null,plus:t=>{for(const[x,y]of[[11,13],[10,11],[14,10],[13,8],[17,7],[16,5],[19,4],[12,9],[21,3],[15,8]]){t.P(x,y,(x+y)%2?'413b52':'23202e')}}},
LIVID_DAGGER:{metal:['160c20','3d2358','6d43a0','ad84de'],lame:['1c1030','5d4a8a','9a90c0','cfcae8','f1eeff','ffffff'],cuir:['2a1840','4a2d70','ff4a6a'],oeil:['a8173a','ff4a6a','ffd0da'],debut:18,court:1,
 profil:[[18,5],[28,6],[38,5],[48,0]],axe:u=>-2.5*Math.sin(Math.PI*(u-18)/30),ailes:[[[3,15],[13,17],[14,21],[3,20]]],
 garde:t=>joyau(t,9,22,2,['a8173a','ff4a6a','ffd0da'],'160c20'),
 coeur:(u,v,b)=>b-v<1.4&&u>20?'ff4a6a':u>23&&u<40&&Math.abs(v)<=1?'5d4a8a':null,
 plus:t=>{for(const[x,y,n]of[[3,17,7],[8,8,8],[17,27,8],[24,20,6]])for(let q=0;q<n;q++)t.P(x+q,y-q,q<2?'e0ccf4':'ad84de')}},
ATOMSPLIT_KATANA:{metal:['0a0612','2a1840','4a2d70','9a6cd8'],lame:['0a0612','3a1460','7a2ad0','c05aff','f0b8ff','ffffff'],cuir:['14101c','241c34','9a4aff'],oeil:['7a2ad0','d080ff','ffffff'],debut:16,
 profil:[[16,3],[54,3],[62,0]],axe:u=>-4*Math.sin(Math.PI*(u-16)/46),ailes:[[[0,13],[6,13],[6,17],[0,17]]],garde:()=>{},coeur:(u,v)=>v>0?'1a0c2c':null,
 plus:t=>{const c=(a,b,r,k,i)=>{for(let q=0;q<80;q++){const w=q/80*2*Math.PI,x=Math.cos(w)*a,y=Math.sin(w)*b;t.P(Math.round(20+(x*Math.cos(r)-y*Math.sin(r))),Math.round(12+(x*Math.sin(r)+y*Math.cos(r))),i)}};c(12,5,.15,0,'f07aff');c(12,5,1.4,0,'9a4aff')}},
AXE_OF_THE_SHREDDED:{metal:['0e1410','2c3a2c','54684e','9cb48c'],lame:['1a0808','5a1414','a82420','8fa08c','d8e4d0','ffffff'],cuir:['2a1a10','4a3020','a82420'],oeil:['2f8a3a','7dff6a','e0ffd0'],
 profil:[[20,5],[26,9],[36,9],[40,6],[46,9],[52,6],[62,0]],ailes:[[[3,16],[10,15],[15,21],[9,21],[3,23]]],garde:t=>joyau(t,9.5,21.5,2.8,['2f8a3a','7dff6a','e0ffd0'],'0e1410'),
 coeur:(u,v,b)=>{const h=Math.abs(v);if(u<26||u>56)return null;if(h<=1)return'2c3a2c';if(b-h<2.4&&u%7<3)return'a82420';return null},
 plus:t=>{for(let q=0;q<44;q++){const w=2.75+q/44*1.75,x=Math.round(17+Math.cos(w)*15.5),y=Math.round(15+Math.sin(w)*15.5);if(q%5<4)t.P(x,y,q%2?'7dff6a':'c8ffb8')}}},
});
const dessins=Object.fromEntries(Object.entries(V).map(([k,o])=>{const g=lame(o);if(o.plus){o.plus({P:(x,y,c)=>{if(x>=0&&y>=0&&x<N&&y<N&&!g[y][x])g[y][x]=c}})}return[k,g]}));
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
// Gamme tirée de la couleur du cuir donnée par le jeu : [cerne, sombre, moyen, clair].
const gam=h=>{const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),m=(f,b=0)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*f+b))).toString(16).padStart(2,'0')).join('');return[m(.2,8),m(.58),m(.95),m(1,64)]};
const ACIER=['100d14','2c2834','4f495c','8f879e'],OS=['5a4a30','b8a884','ece2c4','ffffff'];
const eclair=(t,x,y,c,k)=>t.grille(x,y,['...kkkk.','..kcck..','.kcck...','kccckkk.','.kkkcck.','..kcck..','.kcck...','.kkk....'],{k,c});
// Chaque seigneur Wither a sa couleur (jeu) et un motif tiré de ce que son armure apporte.
const SEIGNEURS={
 POWER:{c:['e7413c','e75c3c','e76e3c'],m:ACIER,e:['c4731a','ffc23a','fff3b0'],cornes:1},
 WISE:{c:['1793c4','17a8c4','1cd4e4'],m:['0a1a2c','1d3f63','3b6d9c','8fc4ea'],e:['e0a81a','ffe85a','ffffff'],eclair:1},
 TANK:{c:['45413c','65605a','88837e'],m:OR,e:['c4801a','ffd84a','ffffff'],plaques:1},
 SPEED:{c:['4a14b7','5d2fb9','8969c8'],m:['1a0f30','4a4460','a8a0c4','f0ecff'],e:['b04af0','f0a0ff','ffffff'],ailes:1},
 '':{c:['17171c','17171c','17171c'],m:['000000','3a3a44','6a6a78','a8a8b8'],e:['5a6a7a','c8d8e8','ffffff']}};
const NOIRE=['000000','15151b','2a2a34','50505f'];
for(const[k,o]of Object.entries(SEIGNEURS)){
 const id=p=>(k?k+'_':'')+'WITHER_'+p,[C,J,B]=k?o.c.map(gam):[NOIRE,NOIRE,NOIRE],K=o.m;
 dessins[id('CHESTPLATE')]=plastron(C,t=>{
  for(const y of[21,24,27])t.face([[0,y],[8,y-1.5],[8,y+.5],[0,y+2]],K,null);
  if(o.cornes){t.face([[9,9],[12,1],[13.5,1],[13,9]],K);t.face([[12,10],[15.9,4],[15.9,12]],K)}
  if(o.ailes){t.face([[9,9],[15.9,1],[15.9,5],[13,9]],K)}
  t.face(o.plaques?[[5,6],[12,4],[15.9,7],[15.9,19],[10,19],[8,13]]:[[5,7],[12,6],[15.9,10],[15.9,17],[11,18],[9,13]],C);
  t.face(o.plaques?[[9,16],[15.9,16],[15.9,19],[10,19]]:[[10,13.5],[15.9,13.5],[15.9,15.5],[10,15.5]],K,null);
  if(o.plaques)t.face([[0,10],[6,10],[6,16],[0,22]],K);
  crane(t,11,11,k==='TANK'?C:K,o.e);if(o.eclair){eclair(t,1,9,o.e[1],C[0]);eclair(t,23,9,o.e[1],C[0])}});
 {const t=toile();if(o.cornes)t.face([[9,10],[14,0],[15.5,0],[13,13]],K);if(o.ailes)t.face([[10,14],[15.9,3],[15.9,9],[13,13],[15.5,14],[12,18]],K);
  t.face([[0,4],[8,4],[12,8],[12.5,20],[11,28],[6,28],[6,19],[0,19]],C);t.face([[0,1],[2.5,2],[2.5,13],[0,15]],K);t.face(o.plaques?[[2.5,8],[13.4,8],[13.4,13],[2.5,13]]:[[3,10.5],[12.4,8],[12.4,10],[3,13]],K);
  t.face([[1.5,17.6],[9.6,14],[9.6,18],[4,20.6]],(u,v,x,y)=>y<16?o.e[2]:y>18?o.e[0]:o.e[1],C[0]);t.face([[0,19],[6,20],[6,27],[0,27]],NOIRE);for(let x=11;x<=20;x+=2)for(const y of[22,23,25])t.P(x,y,'c8ccd6');
  if(o.eclair)eclair(t,12,1,o.e[1],C[0]);dessins[id('HELMET')]=t.g}
 {const t=toile();t.face([[0,3],[9.5,3],[11.5,30],[3,30],[1.6,14],[0,14]],J);t.face([[0,3],[9.6,3],[9.9,7],[0,7]],K);t.face([[3.4,16],[10,16],[10,20.5],[6.7,22.5],[3.4,20.5]],K);t.face([[3.2,27],[11,27],[11,29],[3.2,29]],K,null);
  joyau(t,15.5,5.5,o.plaques?3.2:2.5,o.e,C[0]);if(o.ailes)t.face([[10,17],[15.9,11],[15,17],[10,20]],K);if(o.eclair){eclair(t,5,14,o.e[1],J[0]);eclair(t,19,14,o.e[1],J[0])}dessins[id('LEGGINGS')]=t.g}
 {const t=toile();if(o.ailes)t.face([[12,12],[15.9,4],[15.9,16],[12,19]],K);t.face([[2,7],[10,7],[10,18],[14.5,22],[14.5,27],[2,27]],B);t.face([[1.6,6],[10.8,6],[10.8,10],[1.6,10]],K);t.face([[2,25],[14.9,25],[14.9,28],[2,28]],K);
  t.face(o.plaques?[[3,13],[11,13],[13,20],[3,20]]:[[3.4,14],[9,14],[9,17.4],[3.4,17.4]],K);if(o.cornes)t.face([[12,20],[15.9,15],[15.4,23]],K);if(o.eclair){eclair(t,4,13,o.e[1],B[0]);eclair(t,20,13,o.e[1],B[0])}dessins[id('BOOTS')]=t.g}
}
// Dragon supérieur : or et jaune du jeu, bottes orange, cornes et sourcils menaçants.
{const J=gam('f2df11'),R=gam('f25d18'),D=['8a1420','ff4a3c','ffd6b8'],ecailles=(t,f)=>t.couche((u,v,x,y)=>f(x,y)&&((x+(y>>1&1)*2)%4===0||y%2===0&&(x+(y>>1&1)*2)%4===1),J[1],null);
 dessins.SUPERIOR_DRAGON_CHESTPLATE=plastron(J,t=>{ecailles(t,(x,y)=>y>=17&&y<=26&&Math.abs(x-15.5)<8);t.face([[8,8],[11,0],[13,0],[12.5,9]],OS);t.face([[12,10],[15.9,3],[15.9,11]],OS);t.face([[5,7],[12,6],[15.9,10],[15.9,18],[13,16.5],[11,18.5],[9,13]],J);t.face([[0,27],[9,26],[9.5,28.5],[0,29.5]],R);joyau(t,15.5,15.5,4.1,D,J[0])});
 {const t=toile();t.face([[7,9],[12,0],[14,0],[12,12]],OS);t.face([[11,14],[15.9,9],[15.9,12],[12.5,18]],OS);t.face([[0,5],[8,6],[12,11],[12,19],[8,22],[7,29],[0,30]],J);ecailles(t,(x,y)=>y>6&&y<11&&Math.abs(x-15.5)<7);
  t.face([[1.5,16],[10.5,10],[10.5,13],[2,18]],R);t.face([[2.6,18.6],[9,14.6],[9,17.4],[5,20]],(u,v,x,y)=>Math.abs(Math.abs(x-15.5)-6)<1?'2a0a00':y<17?'ffffff':'ff4a3c',J[0]);t.face([[2,24],[4,23],[4,25],[2,25.6]],J[0],null);for(const x of[10,12,19,21])t.P(x,28,'ffffff');for(let x=10;x<=21;x++)t.P(x,27,J[0]);dessins.SUPERIOR_DRAGON_HELMET=t.g}
 {const t=toile();t.face([[0,3],[9.5,3],[11.5,30],[3,30],[1.6,14],[0,14]],J);ecailles(t,(x,y)=>y>9&&y<28&&Math.abs(x-15.5)<9&&Math.abs(x-15.5)>3.4);t.face([[0,3],[9.6,3],[9.9,7],[0,7]],R);t.face([[8,16],[13.5,13],[11,21]],OS);joyau(t,15.5,5.5,2.5,D,J[0]);dessins.SUPERIOR_DRAGON_LEGGINGS=t.g}
 {const t=toile();t.face([[2,7],[10,7],[10,18],[14.5,22],[14.5,27],[2,27]],R);t.face([[1.6,6],[10.8,6],[10.8,10],[1.6,10]],J);t.face([[2,26],[5,26],[4.4,30],[2.4,28.5]],OS);t.face([[6.5,26],[9.5,26],[9,30],[7,28.5]],OS);t.face([[11,26],[14.6,26],[14.6,30],[11.6,28.5]],OS);t.face([[10,13],[15,8],[12,18]],OS);dessins.SUPERIOR_DRAGON_BOOTS=t.g}}
// Les quatre reliques des géants.
{const t=toile(),E=['0a2238','1f7fd0','6fe0ff','ffffff'];t.couche((u,v,x,y)=>Math.hypot(x-15.5,y-15.5)<=13,['14161d','4c5768','8593a6','c9d5e2']);t.couche((u,v,x,y)=>dans([[2,15.5],[9,9.5],[15.5,7.5],[22,9.5],[29,15.5],[22,21.5],[15.5,23.5],[9,21.5]],x+.01,y+.01),(u,v,x,y)=>y<11?'c4d8e8':'ffffff','14161d');
 t.couche((u,v,x,y)=>Math.hypot(x-15.5,y-15.5)<=6.4,(u,v,x,y)=>{const d=Math.hypot(x-15.5,y-15.5);return d<2?'ffffff':d<3.6?E[2]:d<5.4?E[1]:'0b4a78'},E[0]);for(let x=23;x<32;x++){t.P(x,15,'ffffff');t.P(x,16,'6fe0ff')}for(const[x,y]of[[5,7],[26,7],[5,24],[26,24]])t.P(x,y,'14161d');dessins.GIANT_FRAGMENT_LASER=t.g}
{const t=toile(),C=['2a1a0c','6b4524','a8743c','dcae6c'],P=['1c1f26','4a505c','7c8494','bcc4d0'];const corde=(x0,y0,x1,y1)=>t.couche((u,v,x,y)=>{const l=Math.hypot(x1-x0,y1-y0),k=((x-x0)*(x1-x0)+(y-y0)*(y1-y0))/l;return k>=0&&k<=l&&Math.abs((x-x0)*(y1-y0)-(y-y0)*(x1-x0))/l<=1.1},(u,v,x,y)=>(x+y)%4<2?C[3]:C[2],C[0]);
 corde(16,15,7,6);corde(16,15,26,10);corde(16,15,14,26);for(const[x0,y0,r]of[[6,6,5.2],[25.5,9.5,5.2],[14,25.4,5.2]]){t.couche((u,v,x,y)=>Math.hypot(x-x0,y-y0)<=r,P);t.couche((u,v,x,y)=>Math.hypot(x-x0,y-y0)<=r&&Math.abs(x-x0+(y-y0)*.3)<1,'6b4524',null)}t.couche((u,v,x,y)=>Math.hypot(x-16,y-15)<=2.6,C);dessins.GIANT_FRAGMENT_BIGFOOT=t.g}
{const t=toile(),A=['083a42','168a98','3fd4dc','c8ffff'];t.biais([[0,14],[2.6,14],[2.6,41],[0,41]],(u,v)=>u%6<2?'3b2413':v<0?'a86c3a':'7a4a24','1c1008');t.biais([[0,2],[5,6],[5,10],[2.6,14],[0,14]],A);t.biais([[0,37],[13,37],[17,34],[17,43],[13,42],[0,42]],A);joyau(t,20,11,2.6,['168a98','8ff4f4','ffffff'],A[0]);t.biais([[0,43],[8,43],[8,50],[5,48],[4,54],[1,50],[0,58]],['083a42','4c8a94','a8dce0','f0ffff']);dessins.GIANT_FRAGMENT_DIAMOND=t.g}
{const t=toile(),P=['5a1038','c23a86','ff6fb8','ffc4e2'],z=(p,m,c)=>t.couche((u,v,x,y)=>dans(p,x+.5,y+.5),m,c);z([[3,20],[6,9],[14,3],[23,5],[29,13],[29,23],[22,29],[9,29]],P);z([[6,10],[14,4],[17,12],[10,17]],'ffc4e2',null);z([[14,4],[23,6],[25,13],[17,12]],'ff9ace',null);z([[17,12],[25,13],[28,22],[20,24]],'d9509a',null);z([[10,17],[17,12],[20,24],[10,28]],'ff6fb8',null);
 for(const[x,y]of[[9,10],[10,9],[10,10],[11,10],[10,11],[21,8],[14,20],[15,19],[24,17]])t.P(x,y,'ffffff');for(const[x,y]of[[13,23],[14,24],[15,24],[16,25],[22,19],[22,20],[23,21]])t.P(x,y,P[0]);dessins.GIANT_FRAGMENT_BOULDER=t.g}
// Cœur du Terminator : une sphère mécanique à œil rouge.
{const t=toile(),M=['14121c','3a3548','6b6480','b0a8c8'];t.couche((u,v,x,y)=>Math.hypot(x-15.5,y-15.5)<=13,M);t.couche((u,v,x,y)=>Math.abs(Math.hypot(x-15.5,y-15.5)-11)<.6&&(x+y)%3,'14121c',null);t.face([[0,1],[4,1],[4,6],[0,6]],['14121c','4a1a7a','8a3fd0','d0a0ff']);t.face([[0,26],[4,26],[4,30],[0,30]],['14121c','4a1a7a','8a3fd0','d0a0ff']);t.face([[11,12],[14.9,12],[14.9,19],[11,19]],['14121c','4a1a7a','8a3fd0','d0a0ff']);
 t.couche((u,v,x,y)=>Math.hypot(x-15.5,y-15.5)<=7.5,'2a0608','14121c');t.couche((u,v,x,y)=>Math.hypot(x-15.5,y-15.5)<=5.6,(u,v,x,y)=>{const d=Math.hypot(x-15.5,y-15.5);return d<2?'fff0d0':d<3.8?'ff6a3a':'d81a24'},'7a0c14');t.P(12,11,'ffffff');t.P(11,12,'ffffff');dessins.JUDGEMENT_CORE=t.g}
// La poignée de Necron, seule : celle des cinq lames, sans lame.
{const t=toile(),M=NOIR,E=['8a1a14','ff4a2e','ffd0a0'];t.biais([[0,8],[3,8],[3,34],[0,34]],(u,v)=>(u+(v>0?1:0))%6<2?'7a1a16':v<0?'3b4050':'262a36',M[0]);joyau(t,3.5,27.5,3.2,E,M[0]);t.biais([[3,34],[10,30],[17,33],[23,44],[14,40],[8,42],[3,40]],M);crane(t,14,8,M,E);dessins.NECRON_HANDLE=t.g}
// Bâtons et baguettes : un manche en biais, une tête selon le sort.
const manche=(t,M,a,b,l=2)=>t.couche((u,v)=>u>=a&&u<=b&&Math.abs(v)<=l+(u%10===0?1:0),(u,v)=>v<0?M[3]:v>0?M[1]:M[2],M[0]);
{const t=toile();manche(t,OR,3,40);joyau(t,2.5,28.5,2.1,['c4801a','ffd84a','ffffff'],OR[0]);t.biais([[0,34],[8,36],[13,44],[15,56],[9,50],[7,46],[0,44]],OR);
 t.couche((u,v,x,y)=>Math.hypot(x-23.5,y-8.5)<=5,(u,v,x,y)=>Math.hypot(x-22.5,y-7.5)<2?'fff6c0':Math.hypot(x-23.5,y-8.5)<3.6?'ffb52e':'f0701c','7a2606');for(const[x,y,c]of[[14,14,'ffb52e'],[13,15,'f0701c'],[13,16,'f0701c'],[18,17,'ffb52e'],[18,18,'f0701c'],[29,2,'fff6c0'],[20,1,'ffd84a'],[31,10,'ffd84a']])t.P(x,y,c);dessins.MIDAS_STAFF=t.g}
{const t=toile(),B=['1c2a3c','3f5f80','6f94b8','b0d0ea'],G=['0f4468','3f9fd8','8fdcff','f0fcff'];manche(t,B,3,34);joyau(t,2.5,28.5,2.1,['3f9fd8','8fdcff','ffffff'],B[0]);for(const[a,b]of[[0,60],[9,54],[-9,54]])t.couche((u,v)=>u>=30&&u<=b&&Math.abs(v-a*(u-28)/22)<=Math.max(0,(b-u)/5+.5),G);
 for(const[x,y]of[[29,12],[30,15],[17,1],[13,3],[27,18],[30,8],[21,2]]){t.P(x,y,'c8f0ff')}dessins.ICE_SPRAY_WAND=t.g}
{const t=toile(),B=['2a1a10','5a3a20','8a5c34','c08c54'],R=['5a0a1c','c21a3c','ff4a62','ffb0b8'];manche(t,B,3,36);t.biais([[0,30],[9,32],[14,42],[10,56],[11,43],[7,37],[0,37]],B);
 t.grille(17,3,['.kkk.kkk..','kaaakaabk.','kaWaaaabbk','kaWaaabbbk','kaaaaabbbk','.kaaabbbk.','..kabbbk..','...kbbk...','....kk....'],{k:R[0],a:R[2],b:R[1],W:'ffffff'});for(const[x,y]of[[13,8],[28,16],[14,17]]){t.P(x,y,'7dff8a');t.P(x-1,y,'7dff8a');t.P(x+1,y,'7dff8a');t.P(x,y-1,'7dff8a');t.P(x,y+1,'7dff8a')}dessins.WAND_OF_ATONEMENT=t.g}
// Fleur : une rose qui part en chasse.
{const t=toile(),V=['0c3014','1f6b2c','3fa848','90e088'],R=['4a0618','a8122c','e8304a','ff8a98'];manche(t,V,2,34,1);t.biais([[1,12],[9,16],[11,24],[5,22],[1,18]],V);t.couche((u,v,x,y)=>Math.hypot(x-20.5,y-10.5)<=9.4+1.2*Math.cos(5*Math.atan2(y-10.5,x-20.5)),R);
 t.couche((u,v,x,y)=>{const a=Math.atan2(y-10.5,x-20.5),d=Math.hypot(x-20.5,y-10.5);return d<8.6&&Math.abs((d-a*1.1+20)%3.45)<1},R[1],null);t.couche((u,v,x,y)=>Math.hypot(x-20.5,y-10.5)<=1.8,'ffd0d4',null);for(const[x,y]of[[8,8],[6,11],[9,4],[29,22],[25,24]])t.P(x,y,'ff8a98');dessins.FLOWER_OF_TRUTH=t.g}
// Faux : lame en croissant et âmes récoltées.
{const t=toile(),B=['120e14','3a2c30','5e4a4c','94807e'],L=['0c1a1c','3a5a5e','8fb4b4','e8ffff'],z=(p,m,c)=>t.couche((u,v,x,y)=>dans(p,x+.5,y+.5),m,c);t.couche((u,v,x,y)=>Math.abs((x-22)+(y-6)*.62)<=1.3&&y>=4&&y<=31,B);z([[25,4],[19,1],[11,2],[4,7],[1,15],[7,10],[14,8.5],[22,10]],L);z([[23,2],[28,1],[30,6],[26,9],[21,8]],B);t.P(26,4,'5affc8');t.P(26,5,'5affc8');
 for(const[x,y]of[[9,17],[24,21]]){t.couche((u,v,X,Y)=>Math.hypot(X-x,Y-y)<=2.6||X===x&&Y>y&&Y<y+6,(u,v,X,Y)=>Y<y?'c8fff0':'5ae8c0','0c4a40');t.P(x-1,y,'0c4a40');t.P(x+1,y,'0c4a40')}dessins.REAPER_SCYTHE=t.g}
// Casque du Warden : lourd, d'un seul bloc, une fente et un cœur mort-vivant.
{const t=toile(),M=['14181e','3c4650','6c7a86','b4c4cc'],V=['0e3a1c','2fa84c','8aff9a'];t.face([[9,10],[15.9,2],[15.9,14],[12,17]],OS);t.face([[0,2],[8,3],[12.4,9],[13,29],[0,29]],M);t.face([[0,2],[2.4,2],[2.4,28],[0,28]],['14181e','54606c','8d9ca8','d0dce2']);t.face([[2,14],[11,12],[11,16.4],[2,17.4]],'0a0c10',M[0]);t.face([[4,14.6],[8.4,13.6],[8.4,15.6],[4,16.4]],V[2],null);
 for(const y of[21,24])t.face([[4.6,y],[10,y],[10,y+1.6],[4.6,y+1.6]],'14181e',null);for(const[x,y]of[[4,10],[27,10],[4,27],[27,27]])t.P(x,y,'d0dce2');joyau(t,15.5,7.5,2.8,V,M[0]);dessins.WARDEN_HELMET=t.g}
// Last Breath : arc de Livid, une flèche qui fend une armure, souffle clair.
{const t=toile(),M=['160c20','3d2358','6d43a0','ad84de'],c=u=>-13+Math.pow(Math.abs(u-31)/27,2)*15,corde=u=>5+(1-Math.abs(u-31)/27)*9;t.couche((u,v)=>u>=4&&u<=58&&Math.abs(v-c(u))<=4.6-Math.abs(u-31)/10,M);t.couche((u,v)=>dans([[12,-4],[4,-16],[19,-10]],u+.01,v+.01)||dans([[50,-4],[58,-16],[43,-10]],u+.01,v+.01),M);
 for(const u0 of[24,38])t.couche((u,v)=>Math.abs(u-u0)<=1.5&&Math.abs(v-c(u0))<=3.5,'8ff0ff','160c20');t.couche((u,v)=>u>=5&&u<=57&&Math.abs(v-corde(u))<=1,'4fb4d4',null);t.couche((u,v)=>Math.abs(u-31)<=1&&v>=-20&&v<=15,(u,v)=>v>10?'8ff0ff':u<32?'f0fcff':'9ccfe0',null);t.couche((u,v)=>v>=-27&&v<=-21&&Math.abs(u-31)<=(v+27)*.8+.5,(u)=>u<=31?'ffffff':'8ff0ff','160c20');
 for(const s of[-1,1])t.couche((u,v)=>v>=-25&&v<=3&&Math.abs(u-31-s*(5+Math.sin(v/3)*2))<=.8&&(v+40)%9<6,'8ff0ff',null);dessins.LAST_BREATH=t.g}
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
// Fonction de chaque objet et ce que le dessin en montre (demande de Moran, 28 décembre 2026 : partir de la fonction). Sources : texte du jeu (NEU) ; W = page du wiki lue ce jour-là. Un dessin sans ligne ici est refusé par les tests.
const ROLES={
NECRON_BLADE:'Base des quatre lames, +50 % contre les Withers (W) : crâne de Wither, acier encore éteint',
HYPERION:'Lame de mage, Intelligence ; Hyperion, titan de la lumière (W) ; faite avec le L.A.S.R.\'s Eye : œil et rayon de lumière',
VALKYRIE:'Lame de Berserk, Strength et Ferocity ; les valkyries (W) : ailes dorées, cœur rouge',
SCYLLA:'Lame d\'Archer, coups critiques ; monstre marin (W) : lame verte dentée, gardes en crochets',
ASTRAEA:'Lame de Tank, Defense et True Defense ; déesse de la justice (W) : lame large comme un bouclier, étoile',
GIANTS_SWORD:'Longsword des géants, frappe le sol (W) : lame énorme, ébréchée',
MIDAS_SWORD:'Bonus selon le prix payé à la Dark Auction, roi Midas (W) : tout en or, pièce en garde, aucun rubis',
ASPECT_OF_THE_DRAGON:'Donnée par les dragons, souffle un cône de feu (W) : ailes, œil de dragon, flammes dans la lame',
SHADOW_FURY:'Téléporte vers cinq ennemis (W) : lame noire, traînée d\'ombre',
LIVID_DAGGER:'Dague lancée, plus forte dans le dos (W) : lame courte, traînée de lancer',
BAT_WAND:'Lance une chauve-souris guidée (W) ; lapis et Spirit Wing : manche et chauve-souris bleue',
TERMINATOR:'Shortbow, trois flèches et un rayon (W) ; Judgement Core : arc, trois flèches, œil rouge',
WITHER_RELIC:'Accessoire, 25 % de dégâts en moins des Withers (W) : tête de Wither sous un anneau d\'or',
RECOMBOBULATOR_3000:'Monte la rareté d\'un cran, une seule fois (W) : machine et flèche vers le haut',
NECRON_HANDLE:'Ingrédient de la Necron\'s Blade (W) : la poignée des lames, sans lame',
GIANT_FRAGMENT_LASER:'Relique du géant L.A.S.R., pour Hyperion et Storm (W) : œil qui tire un rayon',
GIANT_FRAGMENT_BIGFOOT:'Relique de Bigfoot, pour Scylla et Maxor ; « difficile à lancer » (W) : bola à trois pierres',
GIANT_FRAGMENT_DIAMOND:'Relique du géant de diamant, pour Valkyrie et Necron ; poignée de la plus grande épée (W) : garde en diamant, lame cassée',
GIANT_FRAGMENT_BOULDER:'Relique du géant rose, pour Astraea et Goldor (W) : rocher rose vif',
JUDGEMENT_CORE:'Cœur du Terminator, donné par le Voidgloom Seraph ; rappelle les sphères de Portal (W) : sphère mécanique, œil rouge, violet de l\'End',
ATOMSPLIT_KATANA:'Katana contre les Endermen, Ferocity (jeu) : lame violette, orbites d\'atome',
AXE_OF_THE_SHREDDED:'Épée lancée contre les Undead, soigne à chaque coup (W) : lame déchiquetée, gemme verte, arc de lancer',
REAPER_SCYTHE:'Récolte les âmes des monstres tués (jeu) : faux et deux âmes',
MIDAS_STAFF:'Vague d\'or fondu (jeu) : bâton d\'or, or en fusion',
ICE_SPRAY_WAND:'Cône de glace qui fige (jeu) : gerbe de glace',
WAND_OF_ATONEMENT:'Soigne 120 de vie par seconde (jeu) : cœur et croix vertes',
FLOWER_OF_TRUTH:'Lance une rose qui rebondit (W) : grande rose',
LAST_BREATH:'Arc de Livid, réduit la Defense (W) : arc violet, souffle clair autour de la flèche',
WARDEN_HELMET:'Divise la Speed par deux contre des dégâts, Zombie Slayer (W) : casque massif, gemme verte',
};
for(const[k,q]of Object.entries({POWER:'Necron : Strength et Crit Damage, cornes et rouge du jeu',WISE:'Storm : Intelligence, éclairs et bleu du jeu',TANK:'Goldor : Health et Defense, plaques épaisses, gris du jeu',SPEED:'Maxor : Speed et flèches, ailes et violet du jeu','':'Armure de base des seigneurs Wither, noire dans le jeu'}))for(const p of['HELMET','CHESTPLATE','LEGGINGS','BOOTS'])ROLES[(k?k+'_':'')+'WITHER_'+p]='Armure contre les Withers. '+q+' (W)';
for(const p of['HELMET','CHESTPLATE','LEGGINGS','BOOTS'])ROLES['SUPERIOR_DRAGON_'+p]='Armure du Superior Dragon, jaune et bottes orange du jeu, sourcils menaçants (W) : cornes, écailles, griffes';
const ABC='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
// Une ligne par objet : couleurs, puis les cases de gauche à droite, une lettre par couleur suivie du nombre de répétitions.
const coder=g=>{const c=[...new Set(g.flat().filter(Boolean))],t=g.flat().map(x=>x?ABC[c.indexOf(x)]:'.').join('');if(c.length>52)throw Error('trop de couleurs');return c.join(' ')+'|'+t.replace(/(.)\1+/g,(m,x)=>x+m.length)};
if(require.main===module){const fs=require('fs'),f=require('path').join(__dirname,'../assets/icones.js'),a=fs.readFileSync(f,'utf8'),b=a.replace(/(\/\/ <dessins>[^\n]*\n)[\s\S]*?( *\/\/ <\/dessins>)/,(m,x,y)=>x+'  const LEGENDES = {\n'+Object.entries(dessins).map(([k,g])=>`    ${k}: '${coder(g)}',\n`).join('')+'  };\n'+y);if(b===a&&!a.includes('HYPERION: '))throw Error('repère introuvable');fs.writeFileSync(f,b);console.log(Object.keys(dessins).length+' dessins')}
module.exports=dessins;Object.defineProperty(dessins,'ROLES',{value:ROLES});
if(require.main===module&&process.argv[2]){const{chromium}=require('playwright');
const svg=g=>`<svg viewBox="0 0 32 32" shape-rendering="crispEdges">${g.flatMap((l,y)=>l.map((c,x)=>c?`<rect x="${x}" y="${y}" width="1" height="1" fill="#${c}"/>`:'')).join('')}</svg>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:400},deviceScaleFactor:1.5});
await p.setContent(`<style>body{margin:0;padding:16px;font:600 14px system-ui,sans-serif;background:#fff;color:#17242a;display:grid;grid-template-columns:repeat(5,1fr);gap:12px}.g{background:#dde7e1;border-radius:10px;padding:10px;position:relative}.g svg{display:block;width:100%}.g i{position:absolute;right:6px;bottom:6px;background:#182823;border-radius:5px;padding:4px}.g i svg{width:32px}</style>${Object.entries(dessins).map(([k,g])=>`<div>${k}<div class="g">${svg(g)}<i>${svg(g)}</i></div></div>`).join('')}`);await p.screenshot({path:process.argv[2],fullPage:true});await b.close()})()}
