// «Кувалда»: боксёрский зал в конце игрового коридора (координаты здесь местные, ship.js разворачивает его на место). Ринг, груши, скамьи, табло. Бой ведёт box.js.
import {chain,T,RX,RY,RZ} from './kit.js';const PI=Math.PI,H=PI/2;
export const RING={x:18.4,z:3.6,r:2.55,y:.72,rope:[.42,.76,1.1]};
export const GYM={x0:12.45,x1:23.6,z0:-1.8,z1:9,h:5.2};
export function arena(K,{C,panels,wall,mug,floor,drum,cage}){
const{at,box,boxAt,quad,soft,lathe,cyl,tube,pipe,rod,hang,ring,extrude,on,rivets,decal,light,solid,seat,pick,rr,R}=K,{plant,cushion,flat,books}=K.toys,range=(n,f)=>{for(let i=0;i<n;i++)f(i);};
const{x0,x1,z0,z1,h}=GYM,w=x1-x0,l=z1-z0;K.reseed(7100);K.clean=.5;const dz0=5-z0,dz1=6.9-z0;
const pal=[C.grey,C.dark,C.cream,'#8a4a42',C.grey];
floor(x0,x1,z0,z1,{d:1.0});
at(wall.W(x0,0,z1),()=>panels(l,h,[[z1-6.9,0,z1-5,2.6]],{pal}));at(wall.E(x1,0,z0),()=>panels(l,h,[[3.6,1.0,7.2,3.4]],{pal}));at(wall.N(x0,0,z0),()=>panels(w,h,[],{pal}));at(wall.S(x1,0,z1),()=>panels(w,h,[],{pal}));
at(chain(T(x0,h,z0),RX(H)),()=>panels(w,l,[],{pal:[C.dark,C.dark,C.grey],d:.6,mx:3.2,my:3.2}));
solid(x0-.1,x0,0,h,z0,5);solid(x0-.1,x0,0,h,6.9,z1);solid(12,x0,2.6,h,5,6.9);solid(11.4,x0,0,h,4.6,5);solid(11.4,x0,0,h,6.9,7.3);solid(x1,x1+.3,0,h,z0,z1);solid(x0,x1,0,h,z0-.3,z0);solid(x0,x1,0,h,z1,z1+.3);
// вход
for(const s of[-1,1]){const F=boxAt('hull',12.22,1.3,5.95+s*1.0,[.66,2.6,.16],{c:C.yel,a:.4,b:.02});rivets(F.x,.05,.26,.018);}{const F=boxAt('hull',12.22,2.66,5.95,[.66,.18,2.16],{c:C.yel,a:.4,b:.02});rivets(F.x,.05,.26,.018);}boxAt('tread',11.95,-.015,5.95,[1.1,.04,1.9],{b:.004,f:'Y'});for(const s of[-1,1])boxAt('hull',11.75,1.3,5.95+s*1.0,[.5,2.6,.14],{c:C.dark,a:.45,b:.01,d:.4});boxAt('hull',11.75,2.66,5.95,[.5,.16,2.14],{c:C.dark,a:.45,b:.01,d:.4});
at(chain(T(11.2,2.57,5.95),RY(-H)),()=>{boxAt('hull',0,0,-.03,[1.46,.4,.05],{c:C.dark,a:.35,b:.01});decal('wRing',1.4,.35,{mat:'glowU'});});light('area',[11.05,2.4,5.95],'#ffb090',10,{d:[-1,-.4,0],u:[0,0,1],sx:1.8,sy:.3});
// ─── ринг ───
at(T(RING.x,0,RING.z),()=>{const r=RING.r,y=RING.y,e=r+.42;
  boxAt('hull',0,y/2-.04,0,[e*2,y-.08,e*2],{c:'#5a2f30',a:.35,b:.03});for(const q of[0,1,2,3])at(RY(q*H),()=>{at(T(0,y/2-.02,e+.006),()=>decal('stripe',e*1.7,.16));range(5,i=>boxAt('hull',-e+.3+i*(e*2-.6)/4,y/2-.04,e+.02,[.08,y-.12,.05],{c:C.dark,a:.4}));});
  boxAt('leather',0,y-.03,0,[e*2-.04,.06,e*2-.04],{c:'#b9b2a2',a:.35,b:.02,d:1.6});at(chain(T(0,y+.003,0),RX(-H)),()=>decal('wOrb',2.6,.65));for(const q of[0,1,2,3])at(RY(q*H),()=>boxAt('leather',0,y+.001,r+.02,[r*2+.1,.004,.05],{c:'#8a3f3a',b:0,f:'Y'}));
  const col=['#8a3f3a','#e4ddd0','#3f5f86'];for(const[sx,sz,c]of[[-1,-1,'#9a443c'],[1,1,'#44648e'],[1,-1,'#d8d2c4'],[-1,1,'#d8d2c4']]){at(T(sx*(r+.14),0,sz*(r+.14)),()=>{cyl('hull',.06,y+1.24,14,{c:C.dark,a:.35});at(T(0,y+1.24,0),()=>lathe('metal',[[.07,0],[.05,.05],[0,.06]],14,{c:C.brass}));at(chain(T(-sx*.09,y+.76,-sz*.09),RY(Math.atan2(-sx,-sz))),()=>soft('leather',[.26,.98,.13],.055,{c,a:.35}));for(const v of RING.rope)rod('metal',[0,y+v,0],[-sx*.14,y+v,-sz*.14],.014,6,{c:C.steel});});solid(sx*(r+.14)-.14,sx*(r+.14)+.14,0,y+1.3,sz*(r+.14)-.14,sz*(r+.14)+.14);}
  RING.rope.forEach((v,i)=>{for(const q of[0,1,2,3])at(RY(q*H),()=>{const P=[];for(let k=0;k<=8;k++)P.push([-r+2*r*k/8,y+v-.012*Math.sin(PI*k/8),r+.03]);tube('leather',P,.021,8,{c:col[i],a:.3});});});
  // угловые табуреты
  for(const[s,c]of[[-1,'#9a443c'],[1,'#44648e']])at(T(s*(r-.42),y,s*(r-.42)),()=>{cyl('metal',.13,.02,14,{c:C.dark});cyl('metal',.022,.38,8,{c:C.steel});at(T(0,.38,0),()=>cyl('leather',.17,.05,20,{c,a:.3}));});
  for(const[sx,sz]of[[-1,0],[1,0]])range(2,i=>{const x=sx*(e+.2+i*.3),Hh=y*(2-i)/3;boxAt('tread',x,Hh-.03,sz,[.3,.06,1.1],{b:.008});boxAt('hull',x,(Hh-.06)/2,sz,[.26,Hh-.06,1.0],{c:C.dark,a:.4});solid(x-.15,x+.15,0,Hh,sz-.55,sz+.55);});
  solid(-e,e,0,y,-e,e);
  // светильник над рингом
  const L=1.9;for(const[a,b]of[[[-L,-L],[L,-L]],[[L,-L],[L,L]],[[L,L],[-L,L]],[[-L,L],[-L,-L]]]){rod('metal',[a[0],4.2,a[1]],[b[0],4.2,b[1]],.03,8,{c:C.steel});const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,al=Math.abs(a[0]-b[0])>.1;boxAt('hull',mx,4.13,mz,al?[2.6,.1,.34]:[.34,.1,2.6],{c:C.black,a:.35,b:.015});boxAt('glow',mx,4.07,mz,al?[2.4,.03,.2]:[.2,.03,2.4],{c:'#fff0d8',a:.7,b:.004});light('area',[mx,4.03,mz],'#ffecd4',42,{d:[-mx*.12,-1,-mz*.12],sx:al?2.4:.3,sy:al?.3:2.4});}for(const s of[-1,1])for(const q of[-1,1])rod('metal',[s*L,4.2,q*L],[s*L,h,q*L],.008,4,{c:C.steel,d:.3});
  {const o=K.world(0,0,0);K.marks.ring={x:+o[0].toFixed(3),z:+o[2].toFixed(3),y,r};}});
// ─── окно в космос ───
at(chain(T(x1,2.2,z0+5.4),RY(-H)),()=>{const W=3.6,Hh=2.4;for(const s of[-1,1]){const F=boxAt('hull',s*(W/2+.03),0,-.03,[.22,Hh+.3,.36],{c:C.org,a:.4,b:.025});rivets(F.Z,.05,.3,.018);const G=boxAt('hull',0,s*(Hh/2+.03),-.03,[W+.26,.22,.36],{c:C.org,a:.4,b:.025});rivets(G.Z,.05,.3,.018);}range(2,i=>boxAt('hull',-W/2+W*(i+1)/3,0,-.08,[.09,Hh,.16],{c:C.dark,a:.4}));range(3,i=>at(T(-W/2+W*(i+.5)/3,0,-.1),()=>K.grid('paneX',1,1,(s,t)=>({p:[(s-.5)*(W/3-.07),(t-.5)*(Hh-.05),0],n:[0,0,1],u:s,v:t}),1,1,{})));K.grid('paneV',1,1,(s,t)=>({p:[(s-.5)*W,(t-.5)*Hh,-.2],n:[0,0,1],u:s,v:t}),1,1,{});light('area',[0,0,-.05],'#a78fe0',90,{d:[0,-.1,1],sx:W-.3,sy:Hh-.2});});
// ─── груши: мешок и пневматическая, рисует box.js ───
const BG=[[14.3,0,.6],[14.3,0,2.7]];K.marks.bags=BG.map(p=>K.world(...p).map(v=>+v.toFixed(3)));for(const[x,,z]of BG){boxAt('hull',x-.7,3.45,z,[2.3,.12,.12],{c:C.org,a:.4,b:.015});rod('hull',[x-1.8,2.4,z],[x-.6,3.42,z],.03,6,{c:C.org});solid(x-.2,x+.2,.4,2.2,z-.2,z+.2);}
K.group('bag',()=>{lathe('leather',[[0,-1.98],[.14,-1.97],[.19,-1.9],[.2,-1.6],[.2,-.75],[.19,-.68],[.14,-.64],[0,-.62]],24,{c:'#6a3a34',a:.35});for(const v of[-1.72,-1.3,-.86])at(chain(T(0,v,0),RX(H)),()=>ring('leather',.2,.012,28,6,{c:'#2a2422'}));for(let i=0;i<4;i++)rod('metal',[Math.cos(i*H)*.13,-.64,Math.sin(i*H)*.13],[0,-.16,0],.007,5,{c:C.steel});rod('metal',[0,-.16,0],[0,0,0],.012,6,{c:C.steel});});
// скамьи для зрителей
for(const[x,z,ry]of[[18.4,8.35,PI],[18.4,-1.15,0]])at(chain(T(x,0,z),RY(ry)),()=>{boxAt('wood',0,.44,0,[4.4,.06,.42],{c:[.8,.6,.45]});for(const s of[-1.9,0,1.9])boxAt('hull',s,.21,0,[.08,.42,.36],{c:C.dark,a:.4});solid(-2.2,2.2,0,.47,-.21,.21);range(4,i=>seat(-1.5+i*1.0,.5,.04,0));});
// шкафчики, штанга, маты, плакаты
at(T(14.0,0,-1.55),()=>{range(4,i=>at(T(-1.0+i*.52,1.0,0),()=>{const F=box('hull',[.5,1.96,.44],{c:pick([C.grey,'#8a4a42',C.teal,C.grey]),a:.4,b:.015}).Z;range(4,k=>on(F,0,.78-k*.05,0,()=>boxAt('plain',0,0,.002,[.26,.012,.006],{c:'#0c0c0c',b:0})));on(F,.17,-.05,0,()=>boxAt('metal',0,0,.02,[.025,.14,.03],{c:C.steel}));}));solid(-1.3,.85,0,2,-.23,.23);});
at(T(22.6,0,-.9),()=>{const st={c:'#8d8b86',a:.35};for(const s of[-1,1]){boxAt('hull',s*.55,.55,0,[.08,1.1,.08],{c:C.dark,a:.4});boxAt('hull',s*.55,.04,0,[.1,.08,.7],{c:C.dark,a:.4});}rod('metal',[-.95,1.12,0],[.95,1.12,0],.016,8,st);for(const s of[-1,1])range(3,i=>at(chain(T(s*(.74+i*.055),1.12,0),RZ(H)),()=>cyl('hull',.24-i*.05,.045,24,{c:i?C.dark:'#7a3a34',a:.35})));boxAt('leather',0,.4,.5,[.34,.1,1.2],{c:'#3a3436',a:.4,b:.03});boxAt('hull',0,.18,.5,[.1,.34,1.0],{c:C.dark});solid(-1,1,0,1.2,-.3,.3);solid(-.2,.2,0,.46,-.1,1.1);});
at(T(13.2,0,8.4),()=>{drum(0,0,'#5f6d78',.88);at(T(0,.88,0),()=>{range(3,i=>mug(-.1+i*.1,0,(i%2)*.08,'#c4d4dc'));});});at(chain(T(14.3,0,8.75)),()=>{for(const[i,c]of[[0,'#8a3f3a'],[1,'#44648e'],[2,'#5a5a62']])at(chain(T(i*.5,1.5,0)),()=>{rod('metal',[0,.24,.18],[0,.24,.0],.01,5,{c:C.steel});for(const s of[-1,1])at(chain(T(s*.075,s*.02,-.02),RZ(s*.1)),()=>{lathe('leather',[[0,-.17],[.07,-.15],[.088,-.06],[.082,.03],[.055,.08],[.06,.17],[.052,.17]],16,{c,a:.3});});});});
at(wall.S(16.2,1.9,z1-.1),()=>decal('wP1',.7,1.05));at(wall.S(20.9,1.9,z1-.1),()=>decal('wP3',.7,1.05));at(wall.N(17.0,2.0,z0+.1),()=>decal('band',.62,.83));at(wall.N(20.2,3.1,z0+.1),()=>decal('bolt',3.0,1.0));at(wall.W(x0+.1,2.0,3.6),()=>decal('planet',1.35,.9));
flat(14.4,1.6,H,'stripe',3.4,.2,.004);boxAt('leather',14.4,.02,1.6,[2.0,.04,3.4],{c:'#4a525a',a:.4,b:.01});
pipe('hull',[[x0+.05,4.7,z0+.4],[x1-.05,4.7,z0+.4]],.14,{c:C.teal,a:.4,fl:2.2});pipe('hull',[[x0+.05,4.75,z1-.35],[x1-.05,4.75,z1-.35]],.1,{c:C.org,a:.4,fl:2.0});
cage(x0+.06,2.5,3.0,H,'#ffcf9c',26);cage(16,2.6,z0+.06,0,'#ffcf9c',22);cage(22.6,2.6,z1-.06,PI,'#ffcf9c',22);cage(x1-.06,2.6,8,-H,'#ffcf9c',18);light('area',[14.6,h-.1,3.4],'#ffe2c0',70,{d:[0,-1,0],sx:2,sy:6});light('area',[22.4,h-.1,3.4],'#d8e4f4',50,{d:[0,-1,0],sx:1.6,sy:6});
at(T(22.95,0,8.35),()=>{plant(.22,.4,C.cream,{n:22,l:1.0,w:.13,up:1.0,dr:1.1});solid(-.24,.24,0,.8,-.24,.24);});
// табло над рингом у дальней стены: рисует box.js
at(chain(T(x1-.12,4.25,3.6),RY(-H)),()=>{boxAt('hull',0,0,0,[2.6,.86,.12],{c:C.dark,a:.35,b:.02});K.marks.board={m:chain(K.mat(),T(0,0,.068)).slice(),w:2.4,h:.7};});
}
