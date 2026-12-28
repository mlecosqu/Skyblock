// ESSAI, pas encore utilisé par le site. Couleurs et formes : nos choix, d'après la relique qui fabrique chaque lame ; bleu et garde noire de l'Hyperion d'après une capture de Moran.
// Les lames de Necron, 32 x 32 : même poignée, même crâne de Wither, une lame et des ailes par variante.
const N=32,hex=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const dans=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const interp=(pts,u)=>{for(let i=1;i<pts.length;i++)if(u<=pts[i][0]){const[a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(u-a)/(c-a)}return -1};
const CRANE=['.kkkkkkkk.','khhhggggdk','khggggggdk','kgeegggeek'.replace('ggge','ggee').slice(0,10),'kgeeggeedk','kggggggddk','.kgkkkkdk.','.kwkwkwkk.','..kkkkkk..'];
CRANE[2]='kgegggggek';CRANE[3]='kgEeggeEdk';CRANE[4]='kggekkegdk';CRANE[5]='kdggkkggdk';
function lame(o){
  const g=Array.from({length:N},()=>Array(N).fill(null)),P=(x,y,c)=>{if(x>=0&&y>=0&&x<N&&y<N)g[y][x]=c};
  const couche=(test,teinte,contour)=>{const s=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x+(31-y),v=x-(31-y);if(test(u,v,x,y))s.push([x,y,u,v])}const K=new Set(s.map(([x,y])=>x+','+y)),a=(x,y)=>K.has(x+','+y);
    for(const[x,y]of s)for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(!a(x+i,y+j))P(x+i,y+j,contour);
    for(const[x,y,u,v]of s)P(x,y,teinte(u,v,x,y,a))};
  const M=o.metal,relief=(x,y,a)=>!a(x-1,y)||!a(x,y-1)?(!a(x+1,y)||!a(x,y+1)?M[2]:M[3]):!a(x+1,y)||!a(x,y+1)?M[1]:M[2];
  // Lame
  const w=u=>interp(o.profil,u)+(o.dents?o.dents(u):0),L=o.lame;
  couche((u,v)=>u>=20&&w(u)>0&&Math.abs(v)<=w(u),(u,v)=>{const b=w(u),r=b-Math.abs(v),h=Math.abs(v);
    if(o.coeur){const c=o.coeur(u,v,b);if(c)return c}
    if(v<0)return r<1.6?L[5]:r<3.2?L[4]:h<=2?L[1]:(u*3-v)%22<4?L[5]:L[3];
    return r<1.6?L[3]:r<3.2?L[2]:h<=2?L[1]:L[2]},L[0]);
  // Ailes de la garde, des deux côtés
  for(const p of o.ailes)couche((u,v)=>dans(p,Math.abs(v),u),(u,v,x,y,a)=>relief(x,y,a),M[0]);
  if(o.nerf)for(const[u,v]of o.nerf)for(const s of[-1,1]){const x=(u+s*v)/2,y=31-(u-s*v)/2;P(Math.round(x),Math.round(y),o.oeil[1])}
  // Poignée et pommeau
  couche((u,v)=>u>=4&&u<=17&&Math.abs(v)<=2,(u,v)=>(u+(v>0?1:0))%5<2?o.cuir[2]:v<0?o.cuir[1]:o.cuir[0],M[0]);
  couche((u,v,x,y)=>Math.abs(x-2.5)+Math.abs(y-28.5)<=2.1,(u,v,x,y)=>x<=2&&y<=28?o.oeil[2]:x>=3&&y>=29?o.oeil[0]:o.oeil[1],M[0]);
  // Crâne de Wither
  const C={k:M[0],h:M[3],g:M[2],d:M[1],e:o.oeil[1],E:o.oeil[2],w:'e9edf2'};CRANE.forEach((l,j)=>[...l].forEach((c,i)=>c!=='.'&&P(6+i,17+j,C[c])));
  if(o.plus)o.plus(P);
  return g}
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
module.exports={lame,V};
if(require.main===module){const fs=require('fs'),{chromium}=require('playwright');
const svg=g=>`<svg viewBox="0 0 32 32" shape-rendering="crispEdges">${g.flatMap((l,y)=>l.map((c,x)=>c?`<rect x="${x}" y="${y}" width="1" height="1" fill="#${c}"/>`:'')).join('')}</svg>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1240,height:400},deviceScaleFactor:2});
await p.setContent(`<style>body{margin:0;padding:20px;font:600 20px system-ui,sans-serif;background:#fff;color:#17242a;display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.g{background:#dde7e1;border-radius:10px;padding:12px}.g svg{display:block;width:100%}.t{display:flex;gap:8px;margin-top:8px}.t i{padding:6px;border-radius:6px;background:#e4ece7}.t i+i{background:#182823}.t svg{display:block;width:32px}.t i:nth-child(3) svg{width:64px}</style>${Object.values(V).map(o=>{const s=svg(lame(o));return`<div>${o.nom}<div class="g">${s}</div><div class="t"><i>${s}</i><i>${s}</i><i>${s}</i></div></div>`}).join('')}`);await p.screenshot({path:process.argv[2],fullPage:true});await b.close()})()}
