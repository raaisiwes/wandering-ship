// Клуб, западная половина: внизу сцена, столики и бар (stage-map.js), над баром лаунж с панорамным окном. Восточная половина в club-map.js.
import {chain,T,RX,RY,RZ} from './kit.js';import {stageHall} from './stage-map.js';import {clubHall} from './club-map.js';import {LOW} from './zones.js';import {CLUBPAL} from './hallplan.js';const PI=Math.PI,H=PI/2;
export const UPX=3.7; // откуда начинается лестница из клуба на балкон
export const WING={x0:-12,x1:-2.5,z0:8.3,z1:18.6,h:6.6,y:3.8,lz:14.3,bx:-10.4};
// крыльцо у проёма в стене wallX: площадка до a[0], ступени до a[1], поперёк a[2]..a[3]; s: куда смотрит стена (-1 западная, 1 восточная)
export function porch(K,Q,[pa,pb,z0,z1],s,wallX,c='#5ff0dc'){const{at,boxAt,solid,light}=K,{steps,neonRail,panels,C}=Q,D=LOW.y,w=z1-z0,zc=(z0+z1)/2,n=Math.round(Math.abs(pb-pa)/.27)+1;
  const a=Math.min(pa,wallX),b=Math.max(pa,wallX);boxAt('tread',(a+b)/2,-.02,zc,[b-a-.01,.04,w-.01],{b:.006,f:'Y',a:.4,d:1.5});solid(a-.02,b+.02,D,0,z0,z1);
  at(chain(T(pa,0,zc),RY(s*-H)),()=>steps(w,-D,n,Math.abs(pb-pa)/(n-1),{c:[c,'#ffb45a']}));const t=Math.abs(pb-pa)/(n-1),m=t/2,r=-D/n,A=pa+s*m,B=pb-s*m;K.ramps.push({ax:0,a0:B,a1:A,b0:z0,b1:z1,y0:D,y1:0,well:1});
  // борта со стороны клуба: сплошная стенка под площадкой и щёки ступеней
  for(const[z,q]of[[z0,1],[z1,-1]]){boxAt('hull',(a+b)/2,D/2-.02,z-q*.02,[b-a,-D-.04,.04],{c:C.dark,a:.45,b:.006,d:.7});
    at(T(0,0,z-q*.02),()=>{const P=[[pa,D],[pa,-.03]];for(let i=0;i<n-1;i++)P.push([pa-s*i*t,-(i+1)*r-.03],[pa-s*(i+1)*t,-(i+1)*r-.03]);P.push([pb,D]);const L=s>0?P:[...P].reverse();K.extrude('hull',L,.04,{c:C.dark,a:.45,d:.7});});
    neonRail(wallX-s*.06,0,z+q*.05,pa,0,z+q*.05,c);neonRail(pa,0,z+q*.05,pb,D+r,z+q*.05,c);}
  light('area',[pb-s*.5,D+.9,zc],c,10,{d:[-s*.6,-1,0],sx:.5,sy:w-.3});}
export function wing(K,Q){const{C,panels,wall,mug,grateFloor,rail,stairs,garland,floor,cage}=Q;
const{at,box,boxAt,soft,lathe,cyl,tube,pipe,rod,hang,ring,extrude,rivets,decal,light,solid,seat,bottle,pick,rr,R,grid}=K,{plant,toy,octo,lantern,books,cushion,flat,hexBolt}=K.toys;
const range=(n,f)=>{for(let i=0;i<n;i++)f(i);},{x0,x1,z0,z1,h,y:Y,lz,bx}=WING,w=x1-x0,D=LOW.y;K.reseed(5100);K.clean=.4;
const wood=[.86,.66,.5];
// ═════════ коробка ═════════
at(wall.W(x0,D,z1),()=>panels(z1-z0,h-D,[[z1-11.55,Y-D,z1-10.45,Y-D+2.15],[z1-10.3,-D,z1-9.05,2.3-D]],{mx:2.6,pal:CLUBPAL}));
const WL=[-10.6,-4.4,D+.95,D+2.85],WU=[-10.9,-3.6,4.62,6.2];
at(wall.S(x1,D,z1),()=>panels(w,h-D,[[x1-WL[1],WL[2]-D,x1-WL[0],WL[3]-D],[x1-WU[1],WU[2]-D,x1-WU[0],WU[3]-D]],{mx:2.4,pal:CLUBPAL}));
at(wall.N(x0,5.9,z0),()=>panels(w,h-5.9,[],{my:3,pal:CLUBPAL}));
at(chain(T(x0,h,z0),RX(H)),()=>panels(w,z1-z0,[],{pal:[C.dark,C.grey,C.dark,C.teal],d:.6,mx:3.4,my:3.2}));
solid(x0-.4,x0,D-.1,Y,z0,9.05);solid(x0-.4,x0,D-.1,Y,10.3,z1);solid(x0-.4,x0,D-.1,-.1,9.05,10.3);solid(x0-.4,x0,2.3,Y,9.05,10.3);solid(x0-.4,x0,Y,h,z0,10.45);solid(x0-.4,x0,Y,h,11.55,z1);solid(x0-.4,x0,Y+2.15,h,10.45,11.55);solid(x0,x1,D-.1,h,z1,z1+.4);
at(T(0,D,0),()=>{floor(x0,x1,LOW.foot-.02,lz,{d:1.1});floor(x0,x1,lz,z1,{d:1.1,wood:[1.0,.8,.62]});});
// крыльцо у двери в игровую: площадка на высоте зала и ступени вниз, к сцене
porch(K,Q,LOW.west,-1,x0);
// портал: толстая рама, полосы, вывеска
for(const x of[-11.62,8.5]){const F=boxAt('hull',x,(5.9+D)/2,8.02,[.3,5.9-D,.62],{c:C.yel,a:.4,b:.03});rivets(F.z,.06,.3,.024);rivets(F.Z,.06,.3,.02);}
boxAt('hull',-11.87,(6.65+D)/2,8.15,[.34,6.65-D,.42],{c:C.red,a:.45,b:.02,d:.6}); // угол между залом и пристройкой: раньше тут была щель наружу
{const F=boxAt('hull',-1.56,6.02,8.02,[20.42,.34,.66],{c:C.yel,a:.4,b:.03});rivets(F.z,.06,.3,.024);}
// балки потолка и трубы
for(const z of[9.9,13.2,16.4])boxAt('hull',(x0+x1)/2,h-.14,z,[w,.28,.22],{c:z===13.2?C.org:C.dark,a:.4,b:.02,d:.7});
pipe('hull',[[x0+.05,6.2,8.75],[11.45,6.2,8.75]],.13,{c:C.teal,a:.4,fl:2.2});pipe('metal',[[x0+.12,6.35,8.6],[x0+.12,6.35,z1-.1]],.05,{c:C.copper,a:.4,seg:8,fl:1.9});
// ─── окна ───
function win([a,b,c,d],n){const W=b-a,Hh=d-c;at(chain(T((a+b)/2,(c+d)/2,z1),RY(PI)),()=>{
  for(const s of[-1,1]){const F=boxAt('hull',s*(W/2+.03),0,-.03,[.2,Hh+.28,.36],{c:C.org,a:.4,b:.025});rivets(F.Z,.05,.3,.018);const G=boxAt('hull',0,s*(Hh/2+.03),-.03,[W+.24,.2,.36],{c:C.org,a:.4,b:.025});rivets(G.Z,.05,.3,.018);}
  range(n-1,i=>boxAt('hull',-W/2+W*(i+1)/n,0,-.08,[.09,Hh,.16],{c:C.dark,a:.4}));
  range(n,i=>at(T(-W/2+W*(i+.5)/n,0,-.1),()=>grid('paneX',1,1,(s,t)=>({p:[(s-.5)*(W/n-.07),(t-.5)*(Hh-.05),0],n:[0,0,1],u:s,v:t}),1,1,{})));grid('paneV',1,1,(s,t)=>({p:[(s-.5)*W,(t-.5)*Hh,-.2],n:[0,0,1],u:s,v:t}),1,1,{});});
  light('area',[(a+b)/2,(c+d)/2,z1-.02],'#a78fe0',W*Hh*13,{d:[0,-.1,-1],sx:W-.3,sy:Hh-.2});}
win(WL,4);win(WU,5);
const late=stageHall(K,{C,mug});
// ═════════ верхний ярус ═════════
grateFloor(x0,bx,7.56,lz,Y);rail(bx,7.56,bx,lz,Y);rail(bx,lz,x1,lz,Y,{k:2});rail(x1,lz,x1,17.27,Y,{k:1});
boxAt('hull',(x0+x1)/2,Y-.1,(lz+z1)/2,[w,.17,z1-lz],{c:C.dark,a:.5,b:0,d:.3});{const F=boxAt('hull',x1+.02,Y-.12,(lz+z1)/2,[.1,.26,z1-lz+.06],{c:C.org,a:.4,b:.015}).X;rivets(F,.05,.3,.018);}for(const z of[lz+.02,17.2]){boxAt('hull',x1-.02,(Y-.2+D)/2,z,[.2,Y-.2-D,.2],{c:C.org,a:.45,b:.02,d:.5});solid(x1-.12,x1+.08,D,Y-.2,z-.1,z+.1);}boxAt('hull',x1-.02,(Y+h)/2,lz+.02,[.16,h-Y,.16],{c:C.org,a:.45,b:.02,d:.5});solid(x1-.1,x1+.06,Y,h,lz-.06,lz+.1);{const F=boxAt('hull',(x0+x1)/2,Y-.12,lz+.03,[w,.26,.1],{c:C.org,a:.4,b:.015}).z;rivets(F,.05,.3,.018);at(chain(T(-7.2,Y-.12,lz-.022),RY(PI)),()=>decal('stripe',7.2,.17));}
{let x=x0;while(x<x1-.05){const q=Math.min(x1-x,rr(.2,.29));boxAt('wood',x+q/2,Y-.012,(lz+z1)/2+.04,[q-.006,.024,z1-lz-.08],{c:[rr(.88,1.05),rr(.66,.8),rr(.48,.6)],b:.003,f:'YxX',d:1});x+=q;}}
at(chain(T(x0,Y-.19,lz),RX(H)),()=>panels(w,z1-lz,[],{pal:[C.dark,C.dark,C.grey],d:.7,mx:2.6,my:2.4}));solid(x0,x1,Y-.2,Y,lz,z1);
at(T(UPX,D,17.9),()=>stairs({n:24,l:UPX-x1,h:Y-D}));K.ramps.push({ax:0,a0:UPX-.14,a1:x1,b0:17.28,b1:18.52,y0:D,y1:Y}); // лестница вдоль южной стены, уже в восточной половине
for(const z of[9.4,12.9])at(T(x0,Y-.18,z),()=>extrude('hull',[[0,0],[1.4,0],[1.3,-.12],[.12,-1.0],[0,-1.0]],.07,{c:C.org,a:.5,d:.7}));
// ═════════ мебель ═════════
const cushy=(x,y,z,c,s=.42,q=0)=>at(chain(T(x,y,z),RZ(q),RX(-.4)),()=>cushion(c,s));
const bean=(x,z,ry,c)=>at(chain(T(x,0,z),RY(ry)),()=>{lathe('leather',[[0,0],[.34,0],[.45,.1],[.44,.24],[.3,.34],[0,.36]],20,{c,a:.45});at(chain(T(0,.42,-.2),RX(-.35)),()=>soft('leather',[.72,.56,.32],.15,{c,a:.45}));solid(-.38,.38,0,.4,-.4,.38);seat(0,.4,.08,0);});
const low=(r,hh=.36)=>{cyl('wood',r,.05,30,{c:wood,d:1.3});at(T(0,-hh,0),()=>{range(3,i=>{const a=i*2.09;rod('wood',[Math.cos(a)*r*.7,0,Math.sin(a)*r*.7],[Math.cos(a)*r*.5,hh,Math.sin(a)*r*.5],.028,8,{c:[.6,.42,.32]});});});solid(-r*.8,r*.8,-hh,.05,-r*.8,r*.8);};
const spider=(pts,y0)=>{for(let i=0;i<pts.length-1;i++){const P=hang(pts[i],pts[i+1],.26,.006,{n:18,c:'#d8cba8'});P.forEach((p,k)=>{if(k%2)at(T(p[0],p[1]-.045,p[2]),()=>lathe('glow',[[0,-.03],[.02,-.015],[.022,0],[.01,.025]],6,{c:pick(['#ffc890','#ffc890','#ffb0b8','#ffe0b0']),a:.42}));});}void y0;};
at(wall.W(x0+.1,1.0,14.55),()=>at(RZ(.03),()=>decal('tour',.62,.87)));at(wall.W(x0+.1,.95,11.75),()=>at(RZ(-.03),()=>decal('nocat',.55,.77)));
// ─── наверху ───
at(T(0,Y,0),()=>{
  flat(-8.3,16.6,-.08,'wRug2',3.4,3.4,.008);flat(-4.7,17.3,.3,'rug',1.9,1.9,.008);
  // лежанки из поддонов с матрасами: буквой «П» к окну
  const pal=(x,z,ry,L,c,c2)=>at(chain(T(x,0,z),RY(ry)),()=>{range(3,i=>boxAt('wood',0,.05,-.36+i*.36,[L,.08,.12],{c:wood}));range(Math.round(L/.22),i=>boxAt('wood',-L/2+.11+i*.22,.11,0,[.17,.03,.92],{c:[.95,.76,.58],d:.8}));const n=Math.round(L/.95),q=L/n;range(n,i=>{const u=(i-(n-1)/2)*q;at(T(u,.24,.02),()=>soft('leather',[q-.02,.22,.9],.09,{c:i%2?c2:c,a:.45}));at(chain(T(u,.52,-.34),RX(-.28)),()=>soft('leather',[q-.08,.44,.22],.1,{c:i%2?c:c2,a:.45}));seat(u,.38,.12,0);});solid(-L/2,L/2,0,.36,-.46,.46);});
  pal(-8.3,14.95,0,2.9,'#8f6a78','#7f5c6c');pal(-11.4,16.6,H,2.8,'#6a7f8a','#5c7079');
  cushy(-9.3,.5,14.9,'#d8c8a8',.46,.2);cushy(-7.3,.5,14.95,'#5f8f88',.42,-.2);cushy(-11.35,.5,15.7,'#c98a5a',.44,.15);cushy(-11.3,.5,17.5,'#d8c8a8',.42,-.1);
  bean(-10.0,17.75,PI-.5,'#8a5a52');bean(-8.4,17.95,PI,'#5a7a72');bean(-6.8,17.7,PI+.5,'#8a7448');
  at(T(-8.4,.3,16.4),()=>{low(.6,.3);at(T(0,.05,0),()=>lantern('#ffbe80',14));mug(.32,.05,.12,'#d8a860');at(T(-.3,.05,.15),()=>octo('#c9a05a',.6));at(chain(T(-.12,.052,-.32),RX(-H),RZ(.3)),()=>decal('draw1',.32,.24));});
  // гамак между стеной и стойкой
  at(T(-4.15,0,16.35),()=>{rod('metal',[-1.35,0,0],[-1.35,2.7,0],.035,8,{c:C.brass,a:.35});solid(-1.4,-1.3,0,2.7,-.05,.05);rod('metal',[1.56,0,0],[1.56,2.2,0],.035,8,{c:C.brass,a:.35});solid(1.51,1.61,0,2.2,-.05,.05);grid('leather',14,6,(s,t)=>{const x=-1.05+s*2.35,z=(t-.5)*.9*(.35+.65*Math.sin(PI*s)),y=.62+1.05*Math.pow(Math.abs(s-.5)*2,2)+.22*Math.pow(Math.abs(t-.5)*2,2);return{p:[x,y,z],n:[-(s-.5)*1.2,1,-(t-.5)*1.1].map((v,_,a)=>v/Math.hypot(...a)),u:x,v:z};},2.6,.9,{c:'#b98a6a',a:.3});grid('leather',14,6,(s,t)=>{s=1-s;const x=-1.05+s*2.35,z=(t-.5)*.9*(.35+.65*Math.sin(PI*s)),y=.612+1.05*Math.pow(Math.abs(s-.5)*2,2)+.22*Math.pow(Math.abs(t-.5)*2,2);return{p:[x,y,z],n:[(s-.5)*1.2,-1,(t-.5)*1.1].map((v,_,a)=>v/Math.hypot(...a)),u:x,v:z};},2.6,.9,{c:'#a87a5c',a:.3});
    for(const s of[-1,1])range(5,i=>rod('cable',[s<0?-1.05:1.3,1.66,(i-2)*.07],[s<0?-1.35:1.62,1.92,0],.006,4,{c:'#d8cba8',a:0,d:.3}));solid(-.7,.95,0,.55,-.3,.3);seat(.12,.72,0,0);});
  // подзорная труба, книги, проигрыватель
  at(chain(T(-5.25,0,17.95),RY(PI+.25)),()=>{for(let i=0;i<3;i++){const a=i*2.09+.5;rod('wood',[Math.cos(a)*.36,0,Math.sin(a)*.36],[Math.cos(a)*.04,1.08,Math.sin(a)*.04],.016,6,{c:[.8,.6,.42]});}at(chain(T(0,1.24,.22),RX(-H+.35)),()=>lathe('metal',[[0,0],[.028,0],[.04,.08],[.04,.36],[.05,.38],[.05,.68],[.065,.7],[.065,.95],[.055,.95],[.05,.86],[0,.85]],16,{c:C.brass,a:.3}));solid(-.2,.2,0,1.2,-.2,.2);});
  at(chain(T(-2.6,0,15.35),RY(-H)),()=>{boxAt('wood',0,.36,.2,[1.3,.68,.4],{c:wood,b:.015});range(2,i=>boxAt('plain',-.32+i*.64,.36,.402,[.56,.56,.01],{c:'#1c1a1a',b:0}));range(22,i=>boxAt('plain',-.56+i*.024,.34,.4,[.012,.46,.02],{c:pick(['#8a4a3a','#4a6a72','#b8985a','#5a4a6a','#d8cba8']),b:0,d:.4}));at(T(.1,.7,.2),()=>{boxAt('hull',0,.05,0,[.5,.1,.38],{c:C.teal,a:.3});at(T(-.05,.1,0),()=>cyl('plain',.15,.01,26,{c:'#141416',a:.1}));at(T(-.05,.111,0),()=>cyl('plain',.05,.003,16,{c:'#c96a4a',b:0}));rod('metal',[.18,.13,-.12],[.05,.125,.08],.005,5,{c:C.steel});});at(T(-.42,.7,.2),()=>plant(.09,.15,C.org,{n:16,l:.34,w:.05,dr:2}));solid(-.65,.65,0,.8,0,.4);});
  at(T(-11.55,0,14.8),()=>{plant(.22,.4,C.teal,{n:26,l:1.2,w:.15,up:1.05,dr:1.0});solid(-.24,.24,0,.8,-.24,.24);});at(T(-11.6,0,18.2),()=>{plant(.2,.36,C.cream,{n:22,l:1.0,w:.13,up:1.0,dr:1.1});solid(-.22,.22,0,.8,-.22,.22);});at(T(-3.95,0,18.3),()=>{plant(.16,.3,C.org,{n:18,l:.7,w:.1});solid(-.2,.2,0,.6,-.2,.2);});
  for(const[x,z]of[[-10.1,14.62],[-6.55,14.62],[-4.3,14.62]])at(T(x,0,z),()=>lantern('#ffbe80',9));
  spider([[x0+.1,2.6,14.5],[-9.7,2.7,16.4],[x0+.1,2.6,18.4]]);spider([[-9.7,2.7,16.4],[-7.2,2.72,14.5],[-4.9,2.7,16.4],[x1-.02,2.62,lz+.1]]);spider([[-9.7,2.7,16.4],[-7.2,2.72,18.4],[-4.9,2.7,16.4]]);
  at(wall.W(x0+.1,1.75,16.9),()=>at(RZ(.03),()=>decal('wA1',.8,.6)));at(wall.W(x0+.1,1.55,15.95),()=>at(RZ(-.04),()=>decal('wA3',.6,.45)));
  light('area',[-7.6,2.62,16.4],'#ffcda0',62,{d:[0,-1,0],sx:5.4,sy:2.6});light('point',[-3.4,2.2,17.6],'#ffb884',12,{r:.12});
});
// ─── балкон к жилому отсеку ───
at(T(0,Y,0),()=>{for(const z of[10.35,11.65])boxAt('hull',-12.2,1.08,z,[.5,2.16,.12],{c:C.yel,a:.4,b:.015});boxAt('hull',-12.2,2.2,11,[.5,.12,1.42],{c:C.yel,a:.4,b:.015});at(chain(T(x0+.08,2.52,11),RY(H)),()=>decal('wOts',1.4,.7,{mat:'glowU'}));light('area',[x0+.3,2.1,11],'#a8e0d8',10,{d:[1,-.6,0],u:[0,0,1],sx:1.2,sy:.2});
  at(T(-11.68,0,9.0),()=>{plant(.18,.34,C.org,{n:20,l:.85,w:.11,up:1.0,dr:1.2});solid(-.18,.18,0,.7,-.18,.18);});});
cage(x0+.06,2.2,12.6,H,'#ffcf9c',24);cage(x0+.06,5.7,13.4,H,'#ffcf9c',18);
garland([bx,4.95,8.2],[bx,4.95,lz],.4,10);
K.puff(-11.8,6.1,9.1,[1,-.3,0],{k:.4});
clubHall(K,Q);
return late;
}
