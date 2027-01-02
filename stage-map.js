// Клуб, западная половина. Сцена «Орбита»: высокий подиум с языком в зал, круглые столики вокруг шестов, бар «Пасть» под балконом.
// Вторая сцена («Трилистник», шесты 4..6) стоит в club-map.js, но настил, столики и прожекторы делают одни и те же заготовки отсюда.
import {chain,T,RX,RY,RZ} from './kit.js';import {LOW} from './zones.js';import {HALL as HP} from './hallplan.js';const PI=Math.PI,H=PI/2;
// пол клуба на метр ниже зала, сцена метровая: её настил вровень с полом главного зала (y). deck: высота сцены над полом клуба
// шест: x, z, верх. A: круглый нос к залу, B: круг на языке, P: задняя площадка [z0,z1,полуширина], st: боковые ступени [z0,z1]
export const STAGE={x:-7.2,y:LOW.y+1,deck:1,poles:[[-7.2,9.1,5.55],[-7.2,11.15,6.32],[-8.45,13.05,6.6],[-5.95,13.05,6.6],[4.4,10.15,6.6],[5.7,12.4,6.6],[3.1,12.4,6.6]],A:[9.1,1.65],B:[11.15,1.35],P:[11.95,14.05],neck:.8,tier:2.0,st:[12.55,13.65]};STAGE.P.push(2.35);
// все шесты: семь в клубе и четыре на подиумах главного холла [x, z, верх, высота настила]
export const POLES=[...STAGE.poles.map(p=>[...p,STAGE.y]),...HP.pods.map(([x,z])=>[x,z,HP.podTop,HP.podY])];
// бар: середина, кривая передней кромки, верх стойки
export const FANG={x:-7.2,hx:2.65,y:1.13,back:16.45,zf:x=>15.55+.45*Math.pow((x+7.2)/2.65,2)};
// вторая сцена: три круга вокруг середины, шест в центре каждого
export const TRI={x:4.4,z:11.65,d:1.5,r:1.3,r0:1.22};
const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k/4;};
// контур сцены: точки [x от оси, z], против часовой, если смотреть сверху
export function outline(q=0){const{A,B,P,neck}=STAGE,rt=[],c=(z,[z0,r])=>{const d=r*r-(z-z0)*(z-z0);return d>0?Math.sqrt(d):0;};
  for(let i=0;i<=8;i++){const a=H*i/8;rt.push([A[1]*Math.sin(a),A[0]-A[1]*Math.cos(a)]);}
  for(let z=A[0]+.15;z<P[0]-.06;z+=.15)rt.push([smax(smax(c(z,A),c(z,B),.16),neck,.16),z]);
  const r=.34;for(const[cz,a0]of[[P[0]+r,-H],[P[1]-r,0]])for(let i=0;i<=5;i++){const a=a0+H*i/5;rt.push([P[2]-r+Math.cos(a)*r,cz+Math.sin(a)*r]);}
  const L=[...rt.slice(1),...rt.slice(1).reverse().map(([x,z])=>[-x,z])];L.unshift(rt[0]);if(!q)return L;
  return push(L,q);}
const push=(L,q)=>q?L.map((p,i)=>{const a=L[(i+L.length-1)%L.length],b=L[(i+1)%L.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[p[0]+dz/l*q,p[1]-dx/l*q];}):L;
// контур «Трилистника» от его середины
export function outline3(q=0){const{d,r,r0}=TRI,L=[],n=90;for(let i=0;i<n;i++){const a=i*2*PI/n,u=[Math.sin(a),-Math.cos(a)];let m=r0;for(const k of[0,2,4]){const w=k*PI/3,c=u[0]*Math.sin(w)-u[1]*Math.cos(w)*1,e=r*r-d*d*(1-c*c);if(c>0&&e>0)m=smax(m,d*c+Math.sqrt(e),.5);}L.push([u[0]*m,u[1]*m]);}return push(L,q);}
export function stageHall(K,{C,mug}){
const{at,box,boxAt,soft,lathe,cyl,tube,rod,ring,grid,extrude,on,rivet,rivets,decal,light,solid,seat,bottle,pick,rr,R}=K,{plant,octo}=K.toys,range=(n,f)=>{for(let i=0;i<n;i++)f(i);};K.reseed(5300);
const{x:SX,y:SY,deck:DH,poles,A,B,P,neck,tier,st}=STAGE,D=LOW.y,low=f=>at(T(0,D,0),f),VIO='#4a3a6e',PLUM='#5c2f52',NAVY='#2c3558',BR=C.brass,disc=(r,h0,h1)=>range(6,i=>at(RY(i*PI/6),()=>solid(-r*.966,r*.966,h0,h1,-r*.259,r*.259)));
// ═════════ сцена ═════════
// настил по контуру: короб, доски, тонированный борт с заклёпками, кожаный кант и светящиеся нити
const deck=(line,pal,g)=>{const flat=(q)=>line(q).map(([x,z])=>[x,-z]),loop=(q,y)=>line(q).map(([x,z])=>[x,y,z]);
  at(chain(T(0,.44,0),RX(-H)),()=>extrude('hull',flat(-.12),.88,{c:'#1c1922',a:.3,d:.4}));
  at(chain(T(0,DH-.04,0),RX(-H)),()=>extrude('wood',flat(.03),.08,{c:[.36,.27,.34],a:.22,d:2.2}));
  const O=line(-.06),S=[0];for(let i=0;i<O.length;i++){const p=O[i],q=O[(i+1)%O.length];S.push(S[i]+Math.hypot(q[0]-p[0],q[1]-p[1]));}const LL=S[O.length],n=Math.round(LL/.42),pt=s=>{s=((s%LL)+LL)%LL;let i=0;while(S[i+1]<s)i++;const p=O[i],q=O[(i+1)%O.length],k=(s-S[i])/(S[i+1]-S[i]);return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];};
  range(n,i=>{const a=pt(LL*i/n),b=pt(LL*(i+1)/n),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);at(chain(T((a[0]+b[0])/2,0,(a[1]+b[1])/2),RY(Math.atan2(-dz,dx))),()=>{boxAt('metal',0,.45,0,[l-.025,.72,.05],{c:pal[i%3],a:.18,b:.014,d:.9});boxAt('leather',0,.885,.005,[l+.01,.1,.06],{c:'#221a28',a:.3,b:.012,d:.5});});});
  tube('glowJ',loop(-.01,.822),.013,6,{c:g[0],a:.5,closed:true});tube('glowJ',loop(-.02,.05),.017,6,{c:g[1],a:.5,closed:true});tube('metal',loop(.035,DH-.012),.014,6,{c:BR,a:.3,closed:true});};
at(T(SX,D,0),()=>{
  deck(outline,[VIO,NAVY,PLUM],['#ff6ab8','#5a8cff']);
  // мягкое кольцо вокруг носа: ступень и подставка для ног
  at(T(0,0,A[0]),()=>{const a0=H+.52,a1=H-.52+2*PI,k=13;lathe('hull',[[tier-.07,0],[tier-.07,.36],[A[1]-.1,.36]],40,{c:'#17141b',a:.3,a0,a1,d:.4});range(k,i=>{const p=a0+(a1-a0)*i/k+.006,q=a0+(a1-a0)*(i+1)/k-.006;lathe('leather',[[A[1]-.04,.09],[tier,.09],[tier,.30],[tier-.03,.375],[tier-.1,.415],[A[1]-.04,.415]],5,{c:i%2?PLUM:VIO,a:.35,a0:p,a1:q});for(const y of[.13])range(3,j=>{const w=p+(q-p)*(j+.5)/3;at(chain(T(Math.cos(w)*tier,y,Math.sin(w)*tier),RY(H-w),RX(H)),()=>lathe('metal',[[.019,0],[.015,.011],[0,.016]],6,{c:BR,a:.2}));});});at(chain(T(0,.05,0),RX(H)),()=>ring('glowJ',tier-.03,.016,44,6,{c:'#b06aff',a:.5,from:a0,to:a1}));disc(tier,0,.415);disc(A[1],0,DH);});
  at(T(0,0,B[0]),()=>disc(B[1],0,DH));solid(-neck,neck,0,DH,A[0]+1.2,P[0]+.2);solid(-P[2]+.3,P[2]-.3,0,DH,P[0],P[1]);solid(-P[2],P[2],0,DH,P[0]+.3,P[1]-.3);
  // ступеньки сбоку, со стороны танцпола: сзади проход к бару
  at(chain(T(P[2],0,(st[0]+st[1])/2),RY(H)),()=>{const w=st[1]-st[0];range(3,i=>{const F=boxAt('hull',0,(.75-i*.25)/2,.13+i*.26,[w,.75-i*.25,.26],{c:'#2a2530',a:.35,b:.015,d:.6});boxAt('glowJ',0,.75-i*.25-.03,.262+i*.26,[w-.1,.016,.008],{c:'#ff8fb0',a:.45,b:0});rivets(F.Z,.05,.3,.013);solid(-w/2,w/2,0,.75-i*.25,i*.26,.26+i*.26);});});
});
// шесты: светящийся диск в полу, полированная труба, фланец наверху
poles.forEach(([x,z,top],i)=>{const c=['#ff6ab8','#5ab8ff','#b06aff','#ffb060','#ffb45a','#5ff0dc','#ff6a8a'][i];at(T(x,SY,z),()=>{at(chain(T(0,.002,0),RX(-H)),()=>ring('metal',.62,.012,40,5,{c:BR,a:.25}));at(chain(T(0,.006,0),RX(H)),()=>ring('glowJ',.50,.013,40,6,{c,a:.45}));lathe('metal',[[.19,0],[.18,.02],[.09,.035],[.045,.06],[.026,.1]],24,{c:'#b8b4aa',a:.2});range(6,k=>at(T(Math.cos(k*PI/3)*.15,.024,Math.sin(k*PI/3)*.15),()=>cyl('metal',.013,.012,6,{c:'#8a867c',b:.002})));tube('metal',[[0,.08,0],[0,2,0],[0,3.4,0],[0,top-SY,0]],.0225,14,{c:'#d9d6cd',a:.05,d:1});});at(T(x,top-.1,z),()=>lathe('metal',[[.026,-.12],[.05,-.06],[.16,0],[.16,.1]],20,{c:'#b8b4aa',a:.2}));solid(x-.05,x+.05,SY,2.8,z-.05,z+.05);});
// ═════════ фермы, прожекторы, экран ═════════
K.marks.spots=[];const head=(p,q,c,w=0,an=.42)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]];at(T(...p),()=>{K.along([0,0,0],d,()=>{lathe('hull',[[.05,-.17],[.1,-.14],[.118,.07],[.107,.07],[0,.03]],16,{c:C.black,a:.35});at(T(0,.045,0),()=>cyl('glow',.097,.01,16,{c,a:.5,b:0}));});rod('metal',[0,0,0],[0,.16,0],.012,5,{c:C.dark,d:.3});});if(w)light('spot',[p[0],p[1]-.05,p[2]],c,w,{d,an,r:.09});K.marks.spots.push({p,q,c});};
const truss=(a,b,y,z)=>{for(const dy of[0,.24])rod('metal',[a,y+dy,z],[b,y+dy,z],.022,7,{c:C.steel,a:.4});range(22,i=>{const x=a+(b-a)*i/22;rod('metal',[x,y+(i%2)*.24,z],[x+(b-a)/22,y+((i+1)%2)*.24,z],.009,4,{c:C.steel,d:.3});});for(const x of[a+.4,b-.4])rod('metal',[x,y+.24,z],[x,6.58,z],.012,5,{c:C.dark,d:.3});};
const TZ=B[0]+.95;truss(-10.7,-3.9,5.95,TZ);truss(-10.7,-3.9,5.95,13.75);
at(T(SX,5.5,A[0]),()=>{for(const[r,y]of[[1.72,0],[1.44,0],[1.58,.22]])at(chain(T(0,y,0),RX(H)),()=>ring('metal',r,.02,44,6,{c:C.steel,a:.4}));range(24,i=>{const a=i*PI/12,b=(i+.5)*PI/12,q=(r,w,y)=>[Math.cos(w)*r,y,Math.sin(w)*r];rod('metal',q(1.72,a,0),q(1.58,b,.22),.008,4,{c:C.steel,d:.3});rod('metal',q(1.44,a,0),q(1.58,b,.22),.008,4,{c:C.steel,d:.3});rod('metal',q(1.44,a,0),q(1.72,a,0),.008,4,{c:C.steel,d:.3});});
  for(const s of[-1,1]){rod('metal',[s*1.3,.2,-.9],[s*1.3,.42,-.9],.012,5,{c:C.dark,d:.3});rod('metal',[s*1.42,.2,.75],[s*1.42,.86,.75],.014,5,{c:C.dark,d:.3});}for(let i=0;i<4;i++){const w=PI*.25+i*H;rod('metal',[Math.cos(w)*1.44,0,Math.sin(w)*1.44],[0,.02,0],.012,5,{c:C.steel,d:.3});}
  // вывеска перед проёмом клуба, видна из зала и с мостков
  at(T(0,.18,7.06-A[0]),()=>{boxAt('hull',0,0,0,[4.0,1.04,.09],{c:C.dark,a:.35,b:.02});at(chain(T(0,0,-.045),RY(PI)),()=>decal('wOrb',3.9,.975,{mat:'glowU'}));at(T(0,0,.045),()=>decal('wOrb',3.9,.975,{mat:'glowU'}));for(const s of[-1,1])rod('metal',[s*1.7,.5,0],[s*1.7,1.25,0],.014,6,{c:C.steel});});});
light('area',[SX,5.66,6.86],'#ff9ab8',34,{d:[0,-.4,-1],sx:3.6,sy:.7});light('area',[SX,5.66,7.28],'#ff9ab8',14,{d:[0,-.6,1],sx:3.4,sy:.6});
const G=SY+.9;head([-8.7,5.38,A[0]-.7],[-7.2,G,A[0]],'#ffc4dc',190);head([-5.7,5.38,A[0]-.7],[-7.2,G,A[0]],'#c0ccff',150);head([-7.2,5.38,A[0]+1.55],[-7.2,G,A[0]+.1],'#d8b0ff',90);
head([-8.6,5.8,TZ],[-7.2,G,B[0]],'#bfe0ff',170);head([-5.8,5.8,TZ],[-7.2,G,B[0]],'#ffbcd8',110);head([-9.7,5.8,TZ],[-8.45,G,13.05],'#dcc0ff',170);head([-4.7,5.8,TZ],[-5.95,G,13.05],'#ffd8b0',170);head([-7.2,5.8,TZ],[-7.2,G,13.1],'#c0ccff',80);
light('area',[SX,6.4,12.1],'#8a78ff',120,{d:[0,-1,0],sx:7,sy:4.0});
// экран над задней площадкой: картинку рисует show.js
at(chain(T(SX,5.80,13.60),RY(PI),RX(.14)),()=>{const w=3.4,h=1.28;boxAt('hull',0,0,-.06,[w+.16,h+.16,.1],{c:C.dark,a:.35,b:.02});for(const s of[-1,1]){boxAt('hull',s*(w/2+.05),0,0,[.07,h+.17,.1],{c:'#6a4a9a',a:.35,b:.015});boxAt('hull',0,s*(h/2+.05),0,[w+.17,.07,.1],{c:'#6a4a9a',a:.35,b:.015});}K.marks.stagetv={m:chain(K.mat(),T(0,0,.0)).slice(),w,h};light('area',[0,0,.2],'#a08cff',46,{d:[0,-.2,1],sx:w-.2,sy:h-.2});});
for(const s of[-1,1])rod('metal',[SX+s*1.2,6.07,13.62],[SX+s*1.2,6.07,13.75],.022,6,{c:C.steel});
// ═════════ столики ═════════
const late=[],keep=f=>{const n=K.seats.length;f();late.push(...K.seats.splice(n));};
const tub=(x,z,ax,az,c)=>at(chain(T(x,0,z),RY(Math.atan2(ax-x,az-z))),()=>{range(4,i=>at(T(Math.cos(i*H+.8)*.24,0,Math.sin(i*H+.8)*.24),()=>lathe('metal',[[0,0],[.018,0],[.026,.1],[0,.1]],8,{c:BR})));lathe('leather',[[0,.09],[.32,.09],[.35,.14],[.35,.36],[.32,.43],[.2,.455],[0,.46]],22,{c,a:.4});
  const a0=-PI-.55,a1=.55;lathe('leather',[[.30,.30],[.40,.32],[.415,.5],[.41,.68],[.385,.745],[.345,.75],[.32,.70],[.305,.46],[.30,.30]],22,{c,a:.4,a0,a1});for(const s of[a0,a1])at(T(Math.cos(s)*.357,.53,Math.sin(s)*.357),()=>lathe('leather',[[0,-.22],[.052,-.2],[.056,0],[.052,.18],[.03,.215],[0,.22]],10,{c,a:.45}));
  range(13,i=>{const w=a0+(a1-a0)*(i+.5)/13;at(chain(T(Math.cos(w)*.413,.37,Math.sin(w)*.413),RY(H-w),RX(H)),()=>lathe('metal',[[.013,0],[.01,.008],[0,.011]],6,{c:BR,a:.2}));});solid(-.33,.33,0,.45,-.33,.33);solid(-.36,.36,0,.74,-.4,-.26);seat(0,.47,.02,0);});
const round=(x,z,o={})=>{const hh=o.h||.62,r=o.r||.34;at(T(x,0,z),()=>{lathe('metal',[[0,0],[r*.62,0],[r*.6,.02],[.05,.045],[.028,.09],[.028,hh-.06],[.07,hh-.035],[0,hh-.03]],20,{c:'#6a665e',a:.3});cyl('wood',r,.036,30,{c:[.34,.22,.24],a:.25,d:1.6});at(T(0,hh-.036,0),()=>cyl('wood',r,.036,30,{c:[.34,.22,.24],a:.25,d:1.6}));at(chain(T(0,hh-.018,0),RX(H)),()=>ring('metal',r+.003,.011,30,6,{c:BR,a:.25}));at(chain(T(0,hh-.05,0),RX(H)),()=>ring('glowJ',r-.05,.008,28,5,{c:o.c||'#ff7ab8',a:.4}));
    // лампа-грибок и стаканы
    at(T(.02,hh,.0),()=>{cyl('metal',.045,.012,14,{c:BR});cyl('metal',.008,.13,6,{c:BR});at(T(0,.12,0),()=>lathe('glowJ',[[.075,0],[.06,.035],[.03,.055],[0,.06]],16,{c:o.l||'#ffb478',a:.42}));});light('point',[0,hh+.24,0],o.l||'#ffb478',7,{r:.07});(o.g||[]).forEach(([a,c])=>{mug(Math.cos(a)*r*.62,hh,Math.sin(a)*r*.62,c);});solid(-r*.8,r*.8,0,hh,-r*.8,r*.8);});};
const VE=['#5a3f86','#7a3558','#34507e'];
const set=(x,z,pole,ch,o)=>{round(x,z,o);const[px,pz]=poles[pole];ch.forEach(([a,b],i)=>tub(a,b,(x*1.2+px)/2.2,(z*1.2+pz)/2.2,VE[(i+pole)%3]));};
const stool=(x,z,yaw,c)=>at(T(x,0,z),()=>{cyl('metal',.19,.03,20,{c:'#3a3638',a:.4});cyl('metal',.03,.64,10,{c:C.steel});at(chain(T(0,.24,0),RX(H)),()=>ring('metal',.15,.012,20,6,{c:BR}));at(T(0,.64,0),()=>{lathe('leather',[[0,0],[.18,0],[.205,.03],[.205,.07],[.17,.1],[0,.11]],22,{c,a:.4});at(T(0,.012,0),()=>lathe('metal',[[.19,0],[.212,.012],[.19,.024]],22,{c:BR}));});solid(-.15,.15,0,.72,-.15,.15);seat(0,.74,0,yaw);});
// светодиодная колонна: от пола до балкона
const led=(x,z)=>at(T(x,0,z),()=>{boxAt('hull',0,2.3,0,[.4,4.6,.4],{c:'#17141c',a:.3,b:.02,d:.6});solid(-.21,.21,0,4.6,-.21,.21);for(const f of[PI,H,-H,0])at(RY(f),()=>range(5,i=>range(39,j=>{const u=(i-2),v=j/38,e=Math.abs(((j*.5+Math.abs(u)*2)%8)-4);if(e<.8&&j>2)return;boxAt('glowJ',u*.066,.22+j*.111,.203,[.036,.05,.006],{f:'Z',b:0,c:v+e*.08<.5?'#ff4fa8':v<.8?'#a05aff':'#4a7aff',a:.38});})));for(const y of[.09,4.5])boxAt('hull',0,y,0,[.5,.18,.5],{c:C.org,a:.45,b:.02,d:.5});light('area',[0,2.1,-.3],'#c060ff',20,{d:[0,0,-1],sx:.34,sy:3.6});});
low(()=>{
set(-10.45,7.98,0,[[-11.05,8.55],[-10.95,7.4]],{g:[[2.2,'#d8a860'],[4,'#c86a90']]});
set(-4.9,10.5,1,[[-4.1,10.62],[-4.5,9.8],[-4.64,11.28]],{g:[[.5,'#54c0b2'],[5.4,'#d8a860'],[4.1,'#a86ad8']],l:'#ff9ac8'});
set(-10.8,11.5,1,[[-11.46,11.05],[-11.4,12.05]],{g:[[3.6,'#c86a90'],[1.9,'#54c0b2']],l:'#a8c0ff'});
set(-10.85,13.45,2,[[-11.5,13.05],[-11.42,13.98]],{g:[[4.6,'#d8a860'],[1.6,'#a86ad8']]});
// высокий столик у стены и бочки
round(-11.15,16.25,{h:1.04,r:.33,l:'#ff9a70',g:[[4.4,'#d8a860'],[1.4,'#e0a040']]});
stool(-11.15,15.62,0,PLUM);stool(-11.15,16.88,PI,PLUM);
for(const[x,z,y]of[[-11.55,18.1,0],[-10.78,18.16,0],[-11.18,18.12,.72]])at(T(x,y,z),()=>{lathe('wood',[[0,0],[.27,0],[.33,.2],[.345,.36],[.33,.52],[.27,.72],[0,.72]],22,{c:[.62,.42,.32],a:.4});for(const[v,r]of[[.08,.296],[.24,.34],[.48,.34],[.64,.296]])at(T(0,v,0),()=>lathe('metal',[[r,-.022],[r+.008,-.022],[r+.008,.022],[r,.022]],22,{c:'#4a4642',a:.5}));solid(-.3,.3,0,.72,-.3,.3);});
// ═════════ бар «Пасть» ═════════
{const{x:X,hx,y:top,back,zf}=FANG,N=14,TEAL='#2c6f6a',TEAL2='#357f74',GUM='#6e2024',LIP='#97302f',IV='#e4dabd',xs=i=>X-hx+2*hx*i/N,curve=(q,y,n=28)=>Array.from({length:n+1},(_,i)=>{const x=X-hx+2*hx*i/n,g=.9*(x-X)/hx/hx,l=Math.hypot(1,g);return[x+g/l*q,y,zf(x)-q/l];});
  // место на передней кромке: +z к гостю
  const seg=(i,f)=>{const a=xs(i),b=xs(i+1),za=zf(a),zb=zf(b),dx=b-a,dz=zb-za;at(chain(T((a+b)/2,0,(za+zb)/2),RY(Math.atan2(dz,-dx))),()=>f(Math.hypot(dx,dz)));};
  const tooth=(x,y,z,h,r,up,q=0)=>at(chain(T(x,y,z),[1,0,0,0,0,1,0,0,0,0,.6,0],RZ(q),up?T(0,0,0):RX(PI)),()=>lathe('plain',[[0,0],[r*.94,0],[r,h*.12],[r*.8,h*.42],[r*.46,h*.74],[r*.15,h*.96],[0,h]],9,{c:IV,a:.62,d:1.2}));
  range(N,i=>seg(i,L=>{boxAt('hull',0,.54,-.05,[L+.03,1.04,.1],{c:GUM,a:.4,b:.012,d:.8});boxAt('hull',0,.05,-.03,[L+.03,.1,.12],{c:'#141216',b:.01,d:.4});range(2,k=>{const h=rr(.5,.66)*(i===2||i===N-3?1.15:1);tooth((k-.5)*L*.5,.2,.035,h,rr(.078,.094),1,rr(-.06,.06));});}));
  tube('leather',curve(.03,.19),.062,8,{c:LIP,a:.35});tube('leather',curve(.04,top-.13),.05,8,{c:LIP,a:.35});tube('metal',curve(.24,.21),.018,8,{c:BR,a:.3});range(5,i=>{const p=curve(.24,.21,4)[i],q=curve(.0,.21,4)[i];rod('metal',p,q,.012,6,{c:BR});});
  // столешница: тёмный лак, латунная кромка, розовая нить под ней
  {const f=curve(.13,0),P2=[...f.map(p=>[p[0],-p[2]]),[X+hx+.02,-back],[X-hx-.02,-back]];at(chain(T(0,top-.035,0),RX(-H)),()=>extrude('wood',P2,.07,{c:[.40,.20,.17],a:.22,d:2.4}));}
  tube('metal',curve(.135,top-.03),.026,8,{c:BR,a:.25});tube('glowJ',curve(.09,top-.085),.012,6,{c:'#ff5a5a',a:.5});light('area',[X,top-.1,15.2],'#ff6a5a',16,{d:[0,-1,-.3],sx:4.6,sy:.05});
  boxAt('hull',X,.53,back-.02,[2*hx,1.04,.05],{c:'#2a2428',a:.4,b:.01,d:.6});for(const[a,b,z0]of[[-hx,-1.6,15.8],[-1.6,1.6,15.62],[1.6,hx,15.8]])solid(X+a,X+b,0,top,z0-.1,back+.02);
  // язык: свешивается со стойки и ложится ковриком
  {const Z=15.55,path=[[top+.012,Z+.3],[top+.014,Z+.02],[top+.002,Z-.16],[top-.12,Z-.215],[.62,Z-.2],[.24,Z-.235],[.07,Z-.34],[.018,Z-.55],[.014,Z-.85],[.012,Z-1.1]],m=path.length-1,W=.34,wd=t=>t<.78?W:W*Math.sqrt(Math.max(.0004,1-Math.pow((t-.78)/.225,2)));
    grid('leather',10,m*2,(s,t)=>{const u=t*m,i=Math.min(m-1,Math.floor(u)),k=u-i,p=path[i],q=path[i+1],a=(s-.5)*2,y=p[0]+(q[0]-p[0])*k,z=p[1]+(q[1]-p[1])*k,dy=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dy,dz),bump=.022*(1-a*a)-.02*Math.exp(-a*a*60);return{p:[X+a*wd(t),y-dz/l*bump,z+dy/l*bump],n:[a*.25,-dz/l,dy/l].map((v,_,r)=>v/Math.hypot(...r)),u:a*W,v:t*2.6,c:[[122,34,42],[84,20,30],[142,48,52]][Math.abs(a)<.13?1:Math.abs(a)>.86?1:Math.floor(t*31)%5===2?2:0].map(v=>v/255)};},.7,2.6,{c:'#7a222a',a:.45,d:1.0});for(const s of[-1,1])at(T(X+s*.0,.03,Z-.92),()=>lathe('metal',[[0,0],[.03,0],[.03,.012],[.014,.026],[0,.03]],12,{c:BR}));}
  // верхняя челюсть: козырёк из клёпаной чешуи, губа, клыки, глаза, вывеска
  range(N,i=>seg(i,L=>{at(chain(T(0,3.07,.02),RX(-.2)),()=>{const F=boxAt('hull',0,0,0,[L+.05,1.0,.09],{c:i%2?TEAL:TEAL2,a:.42,b:.018,d:.8}).Z;rivets(F,.05,.3,.015);});range(2,k=>tooth((k-.5)*L*.5,2.55,.15,rr(.24,.36),rr(.062,.08),0,rr(-.05,.05)));}));
  for(const s of[-1,1])at(T(X+s*2.22,2.56,zf(X+2.22)-.17),()=>tooth(0,0,0,.62,.13,0,s*.07));tube('leather',curve(.13,2.57),.085,10,{c:LIP,a:.35});tube('leather',curve(.02,3.56),.06,8,{c:TEAL,a:.4});
  // лоб над козырьком: бар ушёл вниз, до балкона ещё метр. Крупная чешуя внахлёст и гребень
  range(N,i=>seg(i,L=>{at(chain(T(0,4.02,-.07),RX(-.05)),()=>{const F=boxAt('hull',0,0,0,[L+.05,1.06,.09],{c:i%2?TEAL2:TEAL,a:.45,b:.018,d:.8}).Z;rivets(F,.05,.3,.015);});for(const[y,z]of[[3.86,-.005],[4.3,-.025]])at(chain(T(0,y,z),RX(-.05)),()=>extrude('hull',[[-L/2,.2],[-L/2,0],[-L/4,-.13],[0,-.02],[L/4,-.13],[L/2,0],[L/2,.2]],.05,{c:i%2?TEAL:TEAL2,a:.4,d:.8}));}));
  boxAt('hull',X,2.62,16.12,[2*hx+.1,.06,1.0],{c:'#241f24',a:.35,b:.01,d:.6});boxAt('hull',X,3.55,16.62,[2*hx+.1,1.9,.06],{c:'#2a2428',a:.4,b:.01,d:.5});boxAt('glowJ',X,2.585,16.1,[4.6,.02,.05],{c:'#ffc080',a:.45,b:0});light('area',[X,2.55,16.05],'#ffb878',70,{d:[0,-1,0],sx:4.7,sy:.3});
  for(const s of[-1,1])at(chain(T(X+s*1.62,3.12,zf(X+1.62)-.2),RY(PI-s*.32)),()=>{lathe('hull',[[.0,-.1],[.36,-.1]],4,{c:C.dark,a:.3});at(RX(H),()=>{lathe('hull',[[.34,-.06],[.39,-.02],[.38,.07],[.31,.1],[.29,.06]],26,{c:C.yel,a:.4});lathe('glow',[[.3,.05],[.26,.13],[.16,.19],[0,.215]],22,{c:'#ffc93a',a:.40});});at([1,0,0,0,0,1,0,0,0,0,.5,.19],()=>lathe('plain',[[0,-.2],[.045,-.1],[.06,0],[.045,.1],[0,.2]],10,{c:'#120c10',a:.1}));
    at(chain(T(0,.2,.1),RZ(-s*.28)),()=>boxAt('hull',0,.05,.05,[.8,.13,.24],{c:TEAL,a:.4,b:.03}));light('point',[0,0,.55],'#ffc850',9,{r:.2});});
  at(chain(T(X,3.1,zf(X)-.27),RY(PI),RX(.06)),()=>{boxAt('hull',0,0,-.03,[1.84,.84,.07],{c:C.dark,a:.35,b:.02});at(T(0,0,.008),()=>decal('kFang',1.76,.77,{mat:'glowW'}));});light('area',[X,3.0,15.0],'#ff6a7a',20,{d:[0,-.5,-1],sx:1.7,sy:.6});
  // щёки с шарнирами и поршнями
  for(const s of[-1,1]){const x=X+s*(hx+.09);boxAt('hull',x,2.3,16.2,[.14,4.56,.95],{c:TEAL,a:.42,b:.025,d:.8});solid(x-.07,x+.07,0,4.5,15.72,16.68);at(chain(T(x+s*.07,1.86,16.1),RZ(-s*H)),()=>{lathe('hull',[[0,0],[.42,0],[.42,.06],[.34,.09],[0,.09]],28,{c:C.org,a:.45});lathe('metal',[[0,.09],[.13,.09],[.13,.15],[.08,.18],[0,.18]],8,{c:C.steel});range(8,k=>at(T(Math.cos(k*PI/4)*.3,.088,Math.sin(k*PI/4)*.3),()=>cyl('metal',.028,.024,6,{c:C.steel,b:.004})));});
    rod('metal',[x+s*.13,.5,15.86],[x+s*.13,1.5,15.8],.05,10,{c:C.dark});rod('metal',[x+s*.13,1.45,15.8],[x+s*.13,2.72,15.74],.028,10,{c:'#cfcabd'});
    boxAt('hull',x,.56,17.62,[.08,1.1,1.86],{c:GUM,a:.4,b:.015,d:.6});boxAt('wood',x,1.13,17.62,[.16,.045,1.9],{c:[.40,.20,.17],b:.012});solid(x-.06,x+.06,0,1.15,16.6,18.6);}
  // за стойкой: шкаф с холодильниками, полки с бутылками на фоне окна
  boxAt('hull',X,.46,18.33,[5.3,.92,.46],{c:'#2a2428',a:.4,b:.015,d:.6});const TB=boxAt('wood',X,.945,18.31,[5.36,.05,.54],{c:[.40,.20,.17],a:.25,b:.01,d:1.2}).Y;solid(X-2.68,X+2.68,0,.97,18.05,18.6);
  range(5,i=>at(chain(T(X-2.12+i*1.06,.47,18.095),RY(PI)),()=>{boxAt('plain',0,0,-.004,[.94,.74,.012],{c:'#0c1016',b:0});for(let k=0;k<3;k++)at(T(0,-.24+k*.235,.006),()=>decal('mCans',.86,.1075,{mat:'glowW',rep:[(i+k)%2*.5,(i+k)%2*.5+.5]}));for(const s of[-1,1]){boxAt('metal',s*.47,0,.012,[.03,.78,.03],{c:'#8a867c',b:.004});boxAt('metal',0,s*.38,.012,[.94,.03,.03],{c:'#8a867c',b:.004});}boxAt('metal',.4,.02,.05,[.02,.3,.02],{c:BR,b:.004});light('area',[0,0,.05],'#8fc0ff',5,{d:[0,0,1],sx:.8,sy:.6});}));
  const COL=['#c23a2a','#e08a2a','#3f9a8a','#4a6ac8','#a04a9a','#d8b03a','#6aa84a','#c85a7a','#3aa0c0','#8a3a2a'];
  for(const[k,y]of[1.42,1.9,2.38].entries()){boxAt('metal',X,y,18.36,[5.1,.022,.2],{c:'#a9a498',a:.2,b:.004,d:.8});boxAt('glowJ',X,y-.018,18.27,[5.0,.012,.012],{c:['#ff7a5a','#ff5ab0','#7a8cff'][k],a:.45,b:0});range(19,i=>{if((i*7+k*3)%11!==4)bottle(X-2.34+i*.26+rr(-.03,.03),y+.012,18.37+rr(-.02,.02),(i*3+k*2)%5,COL[(i*3+k*5)%10],1);});}
  for(const u of[-2.55,-1.28,0,1.28,2.55])rod('metal',[X+u,.97,18.44],[X+u,2.86,18.44],.014,8,{c:BR});light('area',[X,1.2,18.15],'#ff9a6a',24,{d:[0,.2,-1],sx:4.8,sy:.4});light('area',[X,2.1,18.1],'#ff8ac0',20,{d:[0,-.1,-1],sx:4.8,sy:.5});
  range(12,i=>{if(i%4!==1)bottle(X-2.4+i*.43+rr(-.05,.05),.97,18.36+rr(-.05,.03),(i*2)%5,COL[(i*7+2)%10],1);});on(TB,1.9,-.05,0,()=>at(RX(H),()=>{boxAt('hull',0,.17,0,[.36,.34,.3],{c:C.org,a:.35,b:.02});for(const s of[-1,1])rod('metal',[s*.08,.2,.15],[s*.08,.2,.21],.014,6,{c:C.steel});at(T(0,.34,0),()=>cyl('metal',.1,.06,16,{c:BR}));}));on(TB,-1.0,-.05,0,()=>at(RX(H),()=>octo('#c9806a',.8)));
  // на стойке: пивная башня, стопки, лампа, щипцы для льда
  at(T(X-1.75,top,16.12),()=>{lathe('metal',[[0,0],[.09,0],[.07,.03],[.045,.06],[.045,.3],[0,.3]],18,{c:BR,a:.25});at(chain(T(0,.32,0),RZ(H)),()=>at(T(0,-.24,0),()=>cyl('metal',.045,.48,14,{c:BR})));range(3,i=>at(T(-.16+i*.16,.32,-.05),()=>{rod('metal',[0,0,0],[0,0,-.07],.012,6,{c:C.steel});rod('metal',[0,0,-.07],[0,-.07,-.075],.01,6,{c:C.steel});at(T(0,.05,-.02),()=>lathe('plain',[[0,0],[.014,0],[.022,.09],[.016,.13],[0,.135]],10,{c:['#b8302a','#e8d8b0','#2f7a72'][i],a:.3}));}));boxAt('metal',0,.008,-.16,[.5,.016,.16],{c:'#4a4642',b:.004});});
  at(T(X+1.9,top,16.2),()=>{range(5,i=>{const a=i*1.26;lathe;at(T(Math.cos(a)*.07,0,Math.sin(a)*.07),()=>mug(0,0,0,pick(['#c9a04a','#8a5a80','#4f8a86'])));});});at(T(X+2.3,top,16.1),()=>{cyl('metal',.05,.014,14,{c:BR});cyl('metal',.009,.2,6,{c:BR});at(T(0,.18,0),()=>lathe('glowJ',[[.09,0],[.07,.045],[.035,.07],[0,.075]],16,{c:'#ff8a5a',a:.42}));light('point',[0,.34,0],'#ff9a6a',9,{r:.08});});at(T(X-2.35,top,16.1),()=>{lathe('metal',[[0,0],[.075,0],[.1,.15],[.108,.16],[.094,.155],[.07,.02],[0,.02]],18,{c:'#b8b4aa',a:.25});range(7,i=>boxAt('plain',Math.cos(i)*.045,.13+.012*(i%3),Math.sin(i*2)*.045,[.035,.03,.035],{c:'#d8ecf4',b:.006,d:.4}));});
  [-2.15,-1.4,-.66,.66,1.4,2.15].forEach((u,i)=>{const f=()=>stool(X+u,zf(X+u)-.42,0,i%2?PLUM:LIP);i<2?f():keep(f);});}
for(const s of[-1,1])led(FANG.x+s*(FANG.hx+(s>0?1.25:.5)),14.72);
});
for(const z of[14.42,15.2])boxAt('glowJ',FANG.x,3.565,z,[6.2,.016,.03],{c:'#c05aff',a:.42,b:0});light('area',[FANG.x,3.5,14.7],'#c878ff',60,{d:[0,-1,0],sx:6.4,sy:.6});light('point',[-3.2,3.0,16.6],'#ffb884',12,{r:.12});light('point',[-11.2,3.1,16.4],'#ff9a90',12,{r:.12});
low(()=>{
// ═════════ уголок кошки за баром: лежанка, миски, когтеточка ═════════
at(T(-3.15,0,17.55),()=>{lathe('leather',[[0,.02],[.27,.02],[.33,.05],[.35,.13],[.31,.19],[.25,.16],[.23,.08],[0,.06]],24,{c:'#a8766a',a:.4});at(T(0,.07,0),()=>lathe('leather',[[0,0],[.22,0],[.2,.03],[0,.045]],18,{c:'#e2d6c4',a:.5}));K.marks.catbed=K.world(0,.12,0);});
at(chain(T(-2.95,0,16.45),RY(-H)),()=>{for(const[x,c,f]of[[-.16,'#b8583f','#7a5236'],[.16,'#4f7f8a','#9fc4cc']])at(T(x,0,0),()=>{lathe('metal',[[0,.006],[.07,.006],[.115,.0],[.1,.055],[.09,.055],[.075,.02],[0,.02]],22,{c,a:.3});if(x>0)at(T(0,.036,0),()=>cyl('plain',.083,.004,18,{c:f,a:0,b:0}));});boxAt('leather',0,.004,0,[.72,.008,.38],{c:'#5a5248',a:.5,b:.002});K.marks.catbowl=K.world(-.16,.02,0);K.marks.catwater=K.world(.16,.04,0);});
at(T(-2.92,0,15.35),()=>{boxAt('wood',0,.025,0,[.5,.05,.42],{c:[.86,.66,.5]});cyl('cable',.055,.95,14,{c:'#b89a6a',a:0,d:1});at(T(0,.95,0),()=>{boxAt('wood',0,.02,0,[.4,.04,.36],{c:[.86,.66,.5]});at(T(0,.06,0),()=>soft('leather',[.38,.05,.34],.024,{c:'#a8766a'}));});solid(-.2,.2,0,1.0,-.2,.2);K.marks.catpost=K.world(0,1.03,0);});
at(T(-4.05,0,18.2),()=>{plant(.2,.38,C.teal,{n:22,l:1.0,w:.13,up:1.05,dr:1.1});solid(-.22,.22,0,.8,-.22,.22);});
});
K.club={deck,disc,head,truss,tub,round,set,stool,led,VIO,PLUM,NAVY,BR};
return late;}
