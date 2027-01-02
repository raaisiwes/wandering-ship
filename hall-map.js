// Главный холл: колонна с круглым баром, четыре подиума, балкон по кругу с фиолетовой нитью, кольцо больших экранов под потолком,
// две лестницы, столики с полукруглыми диванами. Размеры в hallplan.js.
import {chain,T,RX,RY,RZ} from './kit.js';import {HALL,pol,deg,reach} from './hallplan.js';import {neonCat,neonPlanet,neonGlass,neonHeart} from './neon.js';
const PI=Math.PI,H=PI/2,range=(n,f)=>{for(let i=0;i<n;i++)f(i);};
const{x:X,z:Z,y:Y,gal:G,band:G2}=HALL,B=HALL.bar;
const RUST='#7a4232',RUST2='#5e3630',PLUM='#4a3346',NIGHT='#2a2732',BRN='#6a4634',VIO='#a24bff',ORG='#ff8a3c',PINK='#ff4fa8',GRN='#2dff84';
export const RUSTY=[RUST,RUST2,'#553442',PLUM,'#3a2e3c',BRN,'#4a3a3c'];
// система координат на круге: +z смотрит от середины (out) или к середине (inn), начало на радиусе r
const out=(K,a,r,f)=>K.at(chain(T(X,0,Z),RY(H-a),T(0,0,r)),f),inn=(K,a,r,f)=>K.at(chain(T(X,0,Z),RY(-H-a),T(0,0,-r)),f);
// кусок цилиндра: лицом от середины, с o.in к середине
function band(K,mat,r,y0,y1,a0,a1,o={}){const n=o.n||Math.max(2,Math.round(Math.abs(a1-a0)*r/.55)),s_=o.in?-1:1,L=Math.abs(a1-a0)*r;return K.grid(mat,n,1,(s,t)=>{const a=a0+(a1-a0)*s;return{p:[X+Math.cos(a)*r,y0+(y1-y0)*t,Z+Math.sin(a)*r],n:[Math.cos(a)*s_,0,Math.sin(a)*s_],u:a*r,v:y0+(y1-y0)*t};},L,Math.abs(y1-y0),o);}
// кольцо в плоскости пола; r1 может быть функцией угла
function disc(K,mat,r0,r1,y,a0,a1,o={}){const R1=typeof r1==='function'?r1:()=>r1,n=o.n||Math.max(2,Math.round(Math.abs(a1-a0)*R1((a0+a1)/2)/.7)),up=o.down?-1:1,rm=R1((a0+a1)/2);return K.grid(mat,n,1,(s,t)=>{const a=a0+(a1-a0)*s,r=r0+(R1(a)-r0)*t,p=pol(a,r);return{p:[p[0],y,p[1]],n:[0,up,0],u:o.pol?a*r0:p[0],v:o.pol?r:p[1]};},Math.abs(a1-a0)*rm,Math.abs(rm-r0),o);}
const arc=(r,y,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n,p=pol(a,r);return[p[0],y,p[1]];});
// заклёпки на изогнутой ленте
function studs(K,ch,r,y,a0,a1,step,o={}){const n=Math.max(1,Math.round(Math.abs(a1-a0)*r/step)),s=o.in?-1:1;range(n,i=>{const a=a0+(a1-a0)*(i+.5)/n,c=Math.cos(a),q=Math.sin(a),p=pol(a,r);K.rivet({ch,o:[p[0],y,p[1]],U:[q*s,0,-c*s],V:[0,1,0],N:[c*s,0,q*s],w:1e6,h:1e6},0,0,o.r||.02);});}

// ═════════ стены, потолок, пол ═════════
export function shell(K,{C,panels,wall}){const{at,boxAt,light,tube,lathe,rod,box,rivets,on}=K,N=HALL.north,c=HALL.cut,cx=-N-c+2*0,zc=12-c,pal=RUSTY;void cx;
  const xc=c+N,o={pal,d:.8,plain:1,rs:.5,hi:5.2};                       // xc: где северная стена переходит в срезанный угол; zc: где срез приходит на боковую стену
  at(wall.N(-xc,0,N),()=>panels(2*xc,9,[[xc-8,1,xc+8,5.8]],o));
  at(wall.S(12,0,8),()=>panels(24,9,[[3.6,0,23.55,5.9]],o));
  at(wall.E(12,0,zc),()=>panels(8-zc,9,[[5-zc,0,6.9-zc,2.6],[-4.9-zc,3.8,-3.3-zc,6]],o));
  at(wall.W(-12,0,8),()=>panels(8-zc,9,[[2.4,0,5.2,2.8],[5.9,3.8,9.75,6.3],[11.65,3.8,12.75,5.9]],o));
  const L=(12-xc)*Math.SQRT2;at(chain(T(-12,0,zc),RY(PI/4)),()=>panels(L,HALL.top,[],o));at(chain(T(xc,0,N),RY(-PI/4)),()=>panels(L,HALL.top,[],o));
  const dk={pal:['#2e2830','#382c34','#3c2e30','#2a2a34'],d:.5,plain:1,my:3,mx:3.4,rs:1.6,hi:-1},q=PI/4;
  at(chain(T(-12,9,N),RX(q)),()=>panels(24,2.829,[],dk));at(chain(T(12,9,8),RY(PI),RX(q)),()=>panels(24,2.829,[],dk));at(chain(T(-12,9,8),RY(H),RX(q)),()=>panels(24,2.829,[],dk));at(chain(T(12,9,N),RY(-H),RX(q)),()=>panels(24,2.829,[],dk));
  at(chain(T(-12,11,N+2),RX(H)),()=>panels(24,20,[],dk));
  // лучи под потолком: широкая балка и оранжевая нить во всю длину
  range(12,i=>{const a=deg(15+i*30),R1=Math.min(reach(a)-.15,Math.abs(Math.cos(a))>.05?10.95/Math.abs(Math.cos(a)):99,Math.sin(a)>0?11/Math.sin(a):99,Math.sin(a)<0?-10.95/Math.sin(a):99),r0=1.5,m=(R1+r0)/2,l=R1-r0;
    out(K,a,0,()=>{const F=boxAt('hull',0,10.58,m,[.78,.56,l],{c:i%2?RUST2:'#4a3038',a:.5,b:.02,d:.5,f:'xXyz'});rivets(F.y,.07,1,.03);for(const s of[-1,1])boxAt('hull',s*.2,10.28,m,[.08,.07,l-.2],{c:'#1d1a20',a:.3,b:.006,d:.4});boxAt('glow',0,10.285,m,[.13,.025,l-.5],{c:ORG,a:.66,b:0});light('area',[0,10.2,m],'#ff9448',26,{d:[0,-1,0],u:[0,0,1],sx:l-.6,sy:.2,mood:1});
      // стойка на стене с прорезью
      if(reach(a)*Math.abs(Math.cos(a))<12.05){boxAt('hull',0,7.7,reach(a)-.16,[.56,3.0,.34],{c:RUST2,a:.5,b:.02,d:.5});boxAt('glow',0,7.7,reach(a)-.345,[.07,2.3,.02],{c:ORG,a:.55,b:0});}});});
  for(const r of[3.9,6.6]){lathe;K.at(T(X,0,Z),()=>lathe('hull',[[r+.17,10.62],[r+.17,10.2],[r-.17,10.2],[r-.17,10.62]],72,{c:'#3a2c34',a:.4,d:.35}));disc(K,'glow',r-.03,r+.03,10.19,0,2*PI,{down:1,n:72,c:ORG,a:.55});}
  // узкие светящиеся прорези в стенах второго этажа
  const slit=(m,n,h)=>at(m,()=>{boxAt('hull',0,0,.05,[n*.34+.16,h+.3,.1],{c:'#2a2028',a:.4,b:.02,d:.5});range(n,i=>boxAt('glow',(i-(n-1)/2)*.34,0,.102,[.085,h,.015],{c:ORG,a:.52,b:0}));light('area',[0,0,.2],'#ff8f45',10*n,{d:[0,-.15,1],u:[0,1,0],sx:h,sy:n*.3,mood:1});});
  for(const s of[-1,1]){const cxm=s*(12+xc)/2,czm=(zc+N)/2,ry=-s*PI/4;for(const[u,n]of[[-1.75,2],[1.75,2]])slit(chain(T(cxm,7.2,czm),RY(ry),T(u,0,.02)),n,2.2);slit(chain(T(cxm,2.15,czm),RY(ry),T(0,0,.02)),3,1.5);}
  slit(wall.W(-11.95,5.3,-8.6),3,1.6);slit(wall.W(-11.95,7.7,-1),4,1.5);slit(wall.E(11.95,7.7,-1.4),4,1.5);slit(wall.E(11.95,5.3,-9.2),3,1.6);slit(wall.W(-11.95,2.0,-9.3),2,1.5);slit(wall.E(11.95,2.0,-7.0),3,1.5);slit(wall.S(-3.4,7.3,7.95),3,1.3);slit(wall.S(3.4,7.3,7.95),3,1.3);
  // дуга-канал вокруг зала под потолком и провода
  K.at(T(X,0,Z),()=>{for(const[r,y,q,c]of[[9.35,9.75,.26,RUST],[9.95,9.5,.12,'#35545a']]){const a0=deg(150),a1=deg(390),P=arc(r,y,a0,a1,54).map(p=>[p[0]-X,p[1],p[2]-Z]);tube('hull',P,q,10,{c,a:.45,d:.4});range(17,i=>{const a=a0+(a1-a0)*(i+.5)/17;K.along([Math.cos(a)*r,y,Math.sin(a)*r],[-Math.sin(a),0,Math.cos(a)],()=>lathe('hull',[[q,-.06],[q*1.2,-.06],[q*1.2,.06],[q,.06]],10,{c:'#2c2830',a:.6,d:.4}));});}});
}
// пол: тёмные полированные плиты кругами вокруг стойки, между ними тонкие нити латуни
export function floorRing(K){const R_=[B.out-.5,4.75,6.75,G];
  disc(K,'plain',0,G,.001,0,2*PI,{n:72,c:'#100e13',a:.4,d:.12});
  for(let j=0;j<3;j++){const n=[14,18,24][j],g=.008;range(n,i=>{const a0=(i+j%2*.5)/n*2*PI+g/R_[j],a1=(i+1+j%2*.5)/n*2*PI-g/R_[j],v=.82+K.R()*.32,c=(j+i)%2?[.105*v,.085*v,.115*v]:[.135*v,.098*v,.105*v];disc(K,'metal',R_[j]+.012,R_[j+1]-.012,.004,a0,a1,{c,a:.52,d:1.5,pol:1,n:Math.max(3,Math.round(16/n*8/2))});});}
  for(const r of[4.75,6.75])disc(K,'metal',r-.018,r+.018,.0055,0,2*PI,{n:96,c:'#b98a3e',a:.4,d:.4});
  K.at(T(X,0,Z),()=>K.lathe('hull',[[G-.02,.002],[G-.01,.012],[G+.05,.012],[G+.06,.0]],96,{c:'#8a4a30',a:.5,d:.5}));}

// ═════════ балкон ═════════
const SA=deg(150),EA=deg(390),LA=[deg(154.5),deg(163.8)],LB=[LA[0]+PI,LA[1]+PI]; // настил до стен: с запада через север на восток; проходы к лестницам
const lim=a=>{const r=reach(a),p=pol(a,r);return Math.abs(p[0])<8.05&&p[1]<-15?Math.min(r,(HALL.north+.28-Z)/Math.sin(a)):r+.12;};
export function gallery(K,{C,rail,stairs,grateFloor}){const{at,boxAt,light,tube,rod,extrude,solid,rr,lathe}=K,tone=()=>{const v=rr(.8,1.08);return[.50*v,.44*v,.47*v];};
  const top=(r1,a0,a1)=>{disc(K,'tread',G+.05,r1,Y,a0+.0012,a1-.0012,{c:tone(),a:.45,d:1.1});disc(K,'hull',G+.02,r1,Y-.3,a0,a1,{c:K.pick(['#3a2c34','#33282f','#402f33']),a:.45,d:.9,down:1});};
  range(16,i=>top(lim,SA+(EA-SA)*i/16,SA+(EA-SA)*(i+1)/16));range(8,i=>top(G2,deg(30)+deg(120)*i/8,deg(30)+deg(120)*(i+1)/8));
  range(24,i=>{const a=SA+(EA-SA)*(i+.5)/24,R=Math.max(lim(a-.08),lim(a+.08));out(K,a,0,()=>solid(-R*.0875,R*.0875,Y-.4,Y,G*.9962,R));});
  range(12,i=>out(K,deg(30)+deg(120)*(i+.5)/12,0,()=>solid(-G2*.0875,G2*.0875,Y-.4,Y,G*.9962,G2*.998)));
  // обод: ржавая лента с заклёпками, поручень-кант сверху, фиолетовая нить снизу
  const rim=(r,a0,a1,s,inw)=>{const n=Math.round((a1-a0)/deg(30));range(n,i=>{const p=a0+(a1-a0)*i/n,q=a0+(a1-a0)*(i+1)/n,o={c:i%2?'#8a4a30':RUST,a:.55,d:.9,in:inw};const ch=band(K,'hull',r,Y-.42,Y+.035,p,q,o);studs(K,ch,r+(inw?-.003:.003),Y-.07,p,q,.34,{in:inw});studs(K,ch,r+(inw?-.003:.003),Y-.34,p,q,.34,{in:inw});
      const a=(p+q)/2;light('area',[pol(a,r+(inw?-.09:.09))[0],Y-.47,pol(a,r+(inw?-.09:.09))[1]],VIO,26*(q-p)/deg(30)*r/G,{d:[(inw?-1:1)*Math.cos(a)*.5,-1,(inw?-1:1)*Math.sin(a)*.5],u:[-Math.sin(a),0,Math.cos(a)],sx:(q-p)*r*.95,sy:.06,mood:1,sat:1});});
    const m=Math.round((a1-a0)*r/.5),cl=a1-a0>6.2;tube('hull',arc(r+(inw?-.01:.01),Y+.045,a0,a1,m),.035,7,{c:C.yel,a:.45,d:.6});tube('glow',arc(r+(inw?-.03:.03),Y-.455,a0,a1,m),.024,7,{c:VIO,a:.66});tube('hull',arc(r+(inw?.03:-.03),Y-.45,a0,a1,m),.045,6,{c:'#17141c',a:.3,d:.3});void cl;};
  rim(G,0,2*PI,1,true);rim(G2,deg(50),deg(150),-1,false);
  // радиальные балки снизу и кронштейны у стен
  range(24,i=>{const a=deg(7.5+i*15),R=a>deg(30)&&a<deg(150)?G2:Math.min(reach(a),14);out(K,a,0,()=>boxAt('hull',0,Y-.36,(G+R)/2,[.12,.14,R-G-.06],{c:'#2b2430',a:.5,b:.01,d:.45,f:'xXy'}));if(R>G2+.1)out(K,a,0,()=>at(chain(T(0,Y-.43,R),RY(H)),()=>extrude('hull',[[0,0],[1.5,0],[1.4,-.12],[.12,-1.0],[0,-1.0]],.08,{c:RUST,a:.5,d:.6})));});
  // перила
  const railArc=(r,a0,a1)=>{const n=Math.max(1,Math.round((a1-a0)*r/1.5));range(n,i=>{const p=pol(a0+(a1-a0)*i/n,r),q=pol(a0+(a1-a0)*(i+1)/n,r);rail(p[0],p[1],q[0],q[1],Y,{k:i});});};
  railArc(G+.06,LA[1],LB[0]);railArc(G+.06,LB[1],LA[0]+2*PI);railArc(G2-.06,deg(50),deg(150));
  {const p=pol(SA,G2-.06),q=pol(SA,reach(SA)*10/12);rail(p[0],p[1],q[0],q[1],Y);rail(q[0],q[1],-10,7.56,Y,{k:1});rail(-10,7.56,-10.4,7.56,Y);const e=pol(deg(30),reach(SA)*10/12);grateFloor(-12,-10,e[1]-.9,7.56,Y-.004);grateFloor(10,12,e[1]-.9,7.56,Y-.004);rail(10,5.6,10,6.2,Y);rail(10,7,10,7.5,Y);}
  // настил между дугой, восточным мостком и висячей площадкой
  {const P=[pol(deg(30),G2),pol(deg(37),G2),pol(deg(44),G2),pol(deg(50),G2),[6.45,3.78],[8.55,3.78],[9.6,5.6],[10,5.6],[10,1.76]];at(chain(T(0,Y-.05,0),RX(-H)),()=>extrude('tread',P.map(([x,z])=>[x,-z]),.1,{c:[.48,.42,.45],a:.45,d:1}));solid(6.5,10,Y-.2,Y,2.6,3.9);solid(8.3,10,Y-.2,Y,1.2,2.7);solid(8.55,10,Y-.2,Y,3.8,5.6);}
  // две лестницы: у западной стены и, напротив, у восточной
  const flight=()=>{at(chain(T(-7.6,0,-7),RY(H)),()=>stairs({c:'#2b3f5c'}));
    const P=[[-6.98,-1.6],[-6.98,-.3],...[0,.33,.67,1].map(t=>pol(LA[0]+(LA[1]-LA[0])*t,G+.02))];at(chain(T(0,Y-.06,0),RX(-H)),()=>extrude('tread',P.map(([x,z])=>[x,-z]),.12,{c:[.5,.44,.46],a:.45,d:1}));solid(-8.5,-6.98,Y-.2,Y,-1.62,-.3);
    for(const[a,b]of[[[-6.98,-1.6],[-6.98,-.3]],[[-6.98,-.3],P[2]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);at(chain(T((a[0]+b[0])/2,Y-.1,(a[1]+b[1])/2),RY(Math.atan2(-(b[1]-a[1]),b[0]-a[0]))),()=>{boxAt('hull',0,0,0,[L+.06,.28,.07],{c:RUST,a:.5,b:.01,d:.7});boxAt('glow',0,-.16,0,[L,.03,.03],{c:VIO,a:.6,b:0});});rail(a[0],a[1],b[0],b[1],Y,{k:2});}
    rod('hull',[-7.05,0,-.36],[-7.05,Y-.15,-.36],.055,10,{c:'#2b3f5c',a:.45});solid(-7.11,-6.99,0,Y-.2,-.42,-.3);
    for(const s of[-1,1])tube('glow',[[-7.6+s*.69,-.02,-6.95],[-7.6+s*.69,Y-.17,-1.62]],.012,6,{c:VIO,a:.5});light('area',[-7.6,1.5,-4.4],VIO,10,{d:[0,-1,.7],u:[1,0,0],sx:1.2,sy:3,mood:1,sat:1});
    at(chain(T(-7.6,.011,-7.45),RX(-H)),()=>K.decal('stripe2',1.24,.09,{rep:[0,.8]}));};
  flight();at(chain(T(0,0,2*Z),RY(PI)),flight);
  K.ramps.push({ax:1,a0:-7,a1:-1.6,b0:-8.22,b1:-6.98,y0:0,y1:Y},{ax:1,a0:-1,a1:-6.4,b0:6.98,b1:8.22,y0:0,y1:Y});
  // порог у окна: между настилом и рамой
  boxAt('hull',0,Y-.06,HALL.north+.34,[16.2,.34,.16],{c:RUST,a:.5,b:.015,d:.7});solid(-8.4,8.4,Y-.3,Y+1,HALL.north-.2,HALL.north+.34);
  void lathe;}

// ═════════ колонна, стойка, полки ═════════
export function bar(K,{C,mug,lamp}){const{at,box,boxAt,soft,lathe,cyl,tube,pipe,rod,ring,rivets,rivet,on,decal,light,solid,seat,bottle,pick,rr,R}=K,mid=f=>at(T(X,0,Z),f),DKP=['#3c2a5c','#46306a','#332650'];
  // колонна до потолка: ржавая обшивка, пояса, оранжевые полосы
  mid(()=>{lathe('hull',[[.98,0],[.98,3.2]],32,{c:RUST2,a:.5,d:.5});lathe('hull',[[.92,3.1],[.92,9.25]],32,{c:RUST,a:.62,d:1.1});lathe('hull',[[.92,9.2],[1.08,9.55],[1.55,10.35],[1.95,11]],32,{c:RUST2,a:.5,d:.8});
    for(const[y,h,r]of[[3.3,.26,1.02],[5.45,.3,1.03],[7.3,.18,.99],[9.15,.34,1.05]]){lathe('hull',[[.9,y-h/2],[r,y-h/2],[r,y+h/2],[.9,y+h/2]],32,{c:'#4a302c',a:.55,d:.8});range(20,i=>{const a=i*PI/10;at(chain(RY(a),T(0,y,r)),()=>at(RX(H),()=>cyl('metal',.026,.022,6,{c:'#8b8074',a:.5,b:0,d:.3})));});}});
  range(8,i=>{const a=deg(22.5+i*45);out(K,a,.92,()=>{for(const[y,h]of[[6.37,1.5],[8.22,1.42]]){boxAt('hull',0,y,.015,[.26,h+.14,.05],{c:'#2a1e20',a:.5,b:.012,d:.5});boxAt('glow',0,y,.045,[.10,h,.02],{c:ORG,a:.72,b:0});light('area',[0,y,.12],'#ff8f45',9,{d:[0,-.2,1],u:[0,1,0],sx:h,sy:.14,mood:1});}});});
  range(8,i=>out(K,deg(i*45),.95,()=>{boxAt('hull',0,6.4,.03,[.1,5.6,.09],{c:'#4a3030',a:.55,b:.012,d:.5});}));
  // козырёк над полками: тёмный диск, фиолетовая нить, тёплый свет вниз
  mid(()=>{lathe('hull',[[.95,2.92],[2.02,2.92],[2.1,2.97],[2.1,3.12],[2.02,3.18],[.95,3.2]],48,{c:'#2c2336',a:.35,d:1});});
  tube('glow',arc(2.125,3.045,0,2*PI,48).slice(0,48),.02,7,{c:VIO,a:.66,closed:true});disc(K,'glow',1.55,1.68,2.912,0,2*PI,{down:1,n:48,c:'#ffb070',a:.5});range(4,i=>{const a=deg(45+i*90),p=pol(a,1.75);light('area',[p[0],2.88,p[1]],'#ffb070',40,{d:[Math.cos(a)*.35,-1,Math.sin(a)*.35],u:[-Math.sin(a),0,Math.cos(a)],sx:2.2,sy:.3,mood:1});});
  // шкаф и полки кольцом, розовая подсветка за бутылками
  mid(()=>{lathe('hull',[[1.46,.02],[1.46,.9]],36,{c:'#2e2436',a:.35,d:.6});lathe('wood',[[.96,.97],[1.5,.97],[1.5,.91],[1.42,.9]],48,{c:[.44,.30,.28],a:.3,d:1});for(const y of[1.46,1.92,2.38])lathe('wood',[[.98,y-.03],[1.42,y-.03],[1.42,y],[.98,y]],48,{c:[.44,.30,.28],a:.3,d:.9});});
  for(const[y0,y1,c,a]of[[1.02,1.40,PINK,.30],[1.49,1.86,PINK,.34],[1.95,2.32,'#ff6ab0',.34],[2.41,2.90,'#c06aff',.30]])band(K,'glow',.995,y0,y1,0,2*PI,{n:40,c,a});
  range(4,i=>{const a=deg(i*90),p=pol(a,1.5);for(const y of[1.3,2.2])light('area',[p[0],y,p[1]],PINK,26,{d:[Math.cos(a),-.1,Math.sin(a)],u:[-Math.sin(a),0,Math.cos(a)],sx:2,sy:.5,mood:1,sat:1});});
  range(12,i=>out(K,deg(15+i*30),1.2,()=>boxAt('hull',0,1.93,.0,[.03,1.94,.42],{c:'#35283f',a:.35,b:.006,d:.5})));range(12,i=>out(K,deg(i*30),1.46,()=>{const F=box('hull',[.66,.74,.03],{c:DKP[i%3],a:.35,b:.01});void F;at(T(0,.46,0),()=>{const Q=boxAt('hull',0,0,.012,[.66,.72,.03],{c:DKP[i%3],a:.35,b:.01}).Z;if(Q){rivets(Q,.05,.28,.011);on(Q,.2,.05,0,()=>boxAt('metal',0,0,.018,[.03,.16,.02],{c:C.brass,b:.004}));}});}));
  const COL=['#ff9a3c','#ffc14d','#46e0a0','#3fd0ff','#ff5c84','#b06cff','#ff6a35','#d8ff5a','#5ff0dc','#ff4a4a'];
  for(const[k,y]of[.972,1.462,1.922,2.382].entries())range(36,i=>{if((i+.5)%3<1&&false)return;const d=(i+.5)*10,m=((d-15)%30+30)%30;if(m<3||m>27||R()<.06)return;const p=pol(deg(d+rr(-1,1)),1.27+rr(-.05,.06));bottle(p[0],y,p[1],Math.floor(R()*5),pick(COL),rr(.72,1.02));});
  // стойка: фиолетовые панели, две неоновые нити, тёмная столешница с латунным краем
  band(K,'hull',B.out-.26,.0,1.1,0,2*PI,{n:48,c:'#1a1622',a:.3,d:.4});
  range(B.n,i=>{const a=(i+.5)/B.n*2*PI;out(K,a,B.out-.245,()=>{const w=2*(B.out-.22)*Math.tan(PI/B.n)-.02;at(T(0,.55,0),()=>{const F=box('hull',[w,.80,.055],{c:DKP[i%3],a:.38,b:.016,d:1.3}).Z;rivets(F,.06,.27,.014);on(F,0,0,0,()=>{boxAt('hull',0,0,.006,[w-.3,.5,.014],{c:'#241b34',a:.35,b:.006});for(const s of[-1,1])boxAt('metal',s*(w/2-.24),0,.016,[.028,.46,.012],{c:'#6a5a8a',a:.35,b:.003});});});boxAt('hull',0,.055,-.02,[w+.03,.11,.06],{c:'#17131c',a:.35,b:.01,d:.5});});
    out(K,a,0,()=>solid(-(B.out*Math.tan(PI/B.n)),B.out*Math.tan(PI/B.n),0,B.y,B.in-.02,B.out-.06));});
  for(const[r,y]of[[B.out-.17,1.035],[B.out-.18,.085]]){tube('glow',arc(r,y,0,2*PI,72).slice(0,72),.021,7,{c:VIO,a:.70,closed:true});range(8,i=>{const a=deg(22.5+i*45),p=pol(a,r+.07);light('area',[p[0],y-.01,p[1]],VIO,y>.5?15:13,{d:[Math.cos(a),y>.5?-.7:-.25,Math.sin(a)],u:[-Math.sin(a),0,Math.cos(a)],sx:2.3,sy:.05,mood:1,sat:1});});}
  range(8,i=>{const a0=i*PI/4+.0006,a1=(i+1)*PI/4-.0006;disc(K,'wood',B.in+.02,B.out-.04,B.y,a0,a1,{c:[.40,.27,.26],a:.3,d:2,pol:1,n:8});});
  mid(()=>{lathe('hull',[[B.out-.04,B.y+.002],[B.out,B.y-.012],[B.out,B.y-.075],[B.out-.06,B.y-.10]],72,{c:'#1e1824',a:.3,d:.8});lathe('hull',[[B.out-.25,1.07],[B.in,1.07],[B.in,B.y],[B.in+.03,B.y+.002]],64,{c:'#1e1824',a:.3,d:.5});});tube('metal',arc(B.out-.002,B.y-.042,0,2*PI,72).slice(0,72),.02,7,{c:C.brass,a:.25,d:.8,closed:true});
  band(K,'hull',B.in+.04,0,1.08,0,2*PI,{n:40,in:1,c:'#2a2232',a:.35,d:.5});
  tube('metal',arc(B.out+.13,.2,0,2*PI,64).slice(0,64),.026,8,{c:C.steel,a:.35,d:.7,closed:true});range(16,i=>out(K,i/16*2*PI,0,()=>{rod('metal',[0,.2,B.out+.13],[0,.16,B.out-.2],.016,6,{c:C.steel});}));
  // краны, кружки, бутылки и мелочь на стойке
  for(const d of[62,242])out(K,deg(d),B.in+.36,()=>at(T(0,B.y,0),()=>{for(const x of[-.3,.3])at(T(x,0,0),()=>cyl('metal',.035,.32,10,{c:C.brass,a:.3}));pipe('metal',[[-.42,.32,0],[.42,.32,0]],.048,{c:C.brass,a:.3,seg:12});range(4,i=>at(T(-.3+i*.2,.32,0),()=>{pipe('metal',[[0,0,0],[0,0,-.13],[0,-.1,-.13]],.014,{c:C.steel,seg:7});at(T(0,.05,0),()=>{cyl('metal',.012,.1,6,{c:C.steel});at(T(0,.1,0),()=>cyl('hull',.022,.09,8,{c:['#b8402e','#2f8a86','#c89a30','#7a4ab0'][i],a:.2}));});}));}));
  range(12,i=>{const a=deg(8+i*30+rr(-5,5)),p=pol(a,B.out-rr(.18,.34));mug(p[0],B.y,p[1],pick(['#ffb347','#5ff0dc','#ff6f9a','#c08aff']));});for(const[d,k,c]of[[20,1,'#46e0a0'],[100,3,'#ff8a3a'],[146,0,'#ff5c84'],[215,2,'#3fd0ff'],[305,4,'#b06cff']]){const p=pol(deg(d),B.out-.42);bottle(p[0],B.y,p[1],k,c,.85);}
  const{toy,plate}=K.toys||{};K.marks.barTop=f=>f;void toy;void plate;
  // лампы-конусы на кольце над стойкой
  tube('hull',arc(2.95,3.12,0,2*PI,48).slice(0,48),.026,7,{c:'#1d1a20',a:.4,d:.5,closed:true});range(8,i=>out(K,deg(i*45),0,()=>rod('hull',[0,3.1,2.05],[0,3.12,2.95],.018,6,{c:'#1d1a20'})));range(8,i=>{const p=pol(deg(i*45),2.95);lamp(p[0],2.42,p[1],3.12,'#ffae60',40,.8);});
  // экраны на колонне: посередине большой, по бокам два и два поменьше, наклонены к гостям; такая же пятёрка с другой стороны
  K.marks.barTvs=[];for(const s of[0,1])for(const[d,w,y,r,k]of[[0,1.9,4.5,1.24,0],[46,1.12,4.42,1.22,1],[-46,1.12,4.42,1.22,2],[82,1.0,4.38,1.18,2],[-82,1.0,4.38,1.18,1]])out(K,deg(90+s*180-d),r,()=>at(chain(T(0,y,0),RX(.16)),()=>{const h=w*9/16;boxAt('hull',0,0,-.05,[w+.12,h+.12,.1],{c:'#1b181f',a:.3,b:.02,d:.7});for(const q of[-1,1]){boxAt('hull',q*(w/2+.035),0,.01,[.06,h+.14,.06],{c:'#35545a',a:.35,b:.01,d:.5});boxAt('hull',0,q*(h/2+.035),.01,[w+.14,.06,.06],{c:'#35545a',a:.35,b:.01,d:.5});}boxAt('hull',0,0,-.2,[.16,.16,.3],{c:'#2a2024',a:.5,d:.3});at(T(0,0,.004),()=>K.marks.barTvs.push({m:K.mat().slice(),w,h,k}));light('area',[0,0,.14],['#a0b8ff','#8affc0','#ffa0d8'][k],w*9,{d:[0,-.25,1],sx:w*.9,sy:h*.9,mood:1,sat:1});}));
  // имя корабля над козырьком с двух сторон
  for(const s of[0,1])out(K,deg(90+s*180),2.2,()=>at(T(0,3.48,0),()=>{boxAt('hull',0,0,-.03,[4.3,.62,.05],{c:C.black,a:.35,b:.012});for(const x of[-1.5,1.5])rod('hull',[x,-.28,-.04],[x*.9,-.34,-.5],.016,6,{c:'#1d1a20'});at(T(0,0,.004),()=>decal('sign',4.16,.468,{mat:'sign'}));light('area',[0,-.02,.2],'#ff3f7d',22,{d:[0,-.3,1],sx:3.6,sy:.3,mood:1,sat:1});}));
  // табуреты
  const stool=(a,i)=>out(K,a,B.seat,()=>{cyl('metal',.2,.035,18,{c:'#4a4650',a:.5,b:.008});cyl('metal',.032,.6,8,{c:C.steel});const P=[];for(let k=0;k<=48;k++){const q=k*2*PI/10;P.push([Math.cos(q)*.085,.06+k*.0108,Math.sin(q)*.085]);}tube('hull',P,.014,5,{c:['#7a3a8a','#b8402e','#2f6f7a'][i%3],a:.35,d:.6});at(T(0,.22,0),()=>at(RX(H),()=>ring('metal',.17,.011,20,5,{c:C.brass,d:.4})));at(T(0,.6,0),()=>{cyl('metal',.16,.03,16,{c:C.dark});at(T(0,.03,0),()=>lathe('leather',[[0,0],[.18,0],[.205,.03],[.205,.06],[.17,.09],[0,.1]],20,{c:['#6a2434','#33406a','#4a2f5e','#6a3a26'][i%4],a:.45}));});solid(-.16,.16,0,.7,-.16,.16);seat(0,.72,0,PI);});
  const A=[112.5,90,67.5,45,135,157.5,202.5];                // места 0..6: их знают жители и кошка
  K.slot(0,()=>A.forEach((d,i)=>stool(deg(d),i)));K.later(()=>[0,22.5,180,225,247.5,270,292.5,315,337.5].forEach((d,i)=>stool(deg(d),i+7)));
  mid(()=>solid(-1.45,1.45,0,3.3,-1.45,1.45));range(4,i=>at(chain(T(X,0,Z),RY(i*PI/4)),()=>solid(-.38,.38,0,1.1,-.9,.9)));}

// ═════════ кольцо экранов ═════════
export function screens(K,{C}){const{at,boxAt,light,tube,rod,rivets}=K,S=HALL.scr,st=2*PI/S.n,gap=.05;K.marks.hallscr=[];
  range(S.n,i=>{const a0=deg(90)+st*(i-.5)+gap,a1=deg(90)+st*(i+.5)-gap,a=(a0+a1)/2;K.marks.hallscr.push({a0,a1,k:i});
    // корпус: спина, верх и низ, по краям зелёные столбы
    band(K,'hull',S.r+.17,S.y0-.14,S.y1+.14,a0-.025,a1+.025,{c:i%2?'#2b2832':'#35282c',a:.45,d:.8});disc(K,'hull',S.r-.05,S.r+.17,S.y0-.14,a0-.025,a1+.025,{down:1,c:'#221f28',a:.4,d:.5});disc(K,'hull',S.r-.05,S.r+.17,S.y1+.14,a0-.025,a1+.025,{c:'#221f28',a:.4,d:.3});
    for(const[y0,y1]of[[S.y0-.14,S.y0],[S.y1,S.y1+.14]])band(K,'hull',S.r-.05,y0,y1,a0-.025,a1+.025,{in:1,c:'#1d1b22',a:.35,d:.6});
    for(const q of[a0-.02,a1+.02])inn(K,q,S.r+.06,()=>{boxAt('hull',0,(S.y0+S.y1)/2,-.02,[.2,S.y1-S.y0+.3,.24],{c:'#20262a',a:.4,b:.02,d:.6});boxAt('glow',0,(S.y0+S.y1)/2,.106,[.075,S.y1-S.y0-.1,.02],{c:GRN,a:.62,b:0});});
    for(const q of[.25,.75])out(K,a0+(a1-a0)*q,S.r+.08,()=>{rod('hull',[0,S.y1+.1,0],[0,10.95,0],.03,7,{c:'#1d1a20',d:.3});boxAt('hull',0,S.y1+.16,0,[.2,.1,.3],{c:RUST,a:.5,d:.3});});
    // спина: рёбра и заклёпки, их видно с балкона
    range(3,k=>out(K,a0+(a1-a0)*(k+.5)/3,S.r+.18,()=>{const F=boxAt('hull',0,(S.y0+S.y1)/2,.03,[.34,S.y1-S.y0-.1,.07],{c:k%2?RUST2:PLUM,a:.5,b:.014,d:.6});rivets(F.Z,.05,.42,.016);}));
    const p=pol(a,S.r-.25);light('area',[p[0],(S.y0+S.y1)/2,p[1]],i%2?'#86ffc0':'#b6c8ff',30,{d:[-Math.cos(a),-.55,-Math.sin(a)],u:[-Math.sin(a),0,Math.cos(a)],sx:3.4,sy:1.8,mood:1,sat:1});});
  for(const[y,r]of[[S.y0-.155,S.r-.035],[S.y1+.155,S.r-.035]])tube('glow',arc(r,y,0,2*PI,80).slice(0,80),.022,7,{c:GRN,a:.64,closed:true});
  range(10,i=>{const a=deg(90+i*36),p=pol(a,S.r-.1);light('area',[p[0],S.y0-.2,p[1]],GRN,11,{d:[-Math.cos(a)*.5,-1,-Math.sin(a)*.5],u:[-Math.sin(a),0,Math.cos(a)],sx:4.2,sy:.08,mood:1,sat:1});});void C;void at;}

// ═════════ подиумы ═════════
export function podiums(K,{C}){const{at,lathe,tube,rod,cyl,ring,light,solid,boxAt}=K,h=HALL.podY,r=HALL.podR;K.marks.podCones=[];
  HALL.pods.forEach(([x,z],i)=>at(T(x,0,z),()=>{
    lathe('hull',[[r-.06,0],[r-.04,.17],[r,.18],[r,.205],[r-.03,.215]],44,{c:'#241d30',a:.35,d:.9});lathe('metal',[[r-.02,.212],[1.2,.212]],44,{c:[.13,.10,.15],a:.5,d:1.2});lathe('hull',[[1.25,.21],[1.25,h-.03],[1.285,h-.02],[1.285,h-.005],[1.26,h]],44,{c:'#33264a',a:.35,d:.9});lathe('metal',[[1.265,h],[1.0,h],[0,h]],44,{c:[.15,.11,.16],a:.5,d:1.6});
    const loop=(q,y)=>Array.from({length:56},(_,k)=>[Math.cos(k*PI/28)*q,y,Math.sin(k*PI/28)*q]);tube('glow',loop(r+.012,.155),.021,7,{c:VIO,a:.70,closed:true});tube('glow',loop(1.292,h-.05),.019,7,{c:'#ff4fd0',a:.64,closed:true});tube('metal',loop(1.27,h+.004),.012,6,{c:C.brass,a:.3,d:.5,closed:true});range(20,k=>{const a=k*PI/10;at(chain(RY(a),T(0,.30,1.252)),()=>at(RX(H),()=>cyl('metal',.014,.012,6,{c:C.brass,b:0,d:.3})));});
    light('area',[0,.1,0],VIO,0.01,{d:[0,1,0],sx:.1,sy:.1,mood:1,sat:1});range(4,k=>{const a=deg(45+k*90);light('area',[Math.cos(a)*(r+.06),.14,Math.sin(a)*(r+.06)],VIO,9,{d:[Math.cos(a),-.25,Math.sin(a)],u:[-Math.sin(a),0,Math.cos(a)],sx:1.6,sy:.05,mood:1,sat:1});});
    // шест до кольцевой балки и прожектор вокруг него
    at(T(0,h,0),()=>{lathe('metal',[[.17,0],[.16,.02],[.08,.035],[.042,.06],[.026,.1]],24,{c:'#b8b4aa',a:.2});});tube('metal',[[0,h+.08,0],[0,2.4,0],[0,4.2,0],[0,7,0],[0,HALL.podTop,0]],.0225,14,{c:'#d9d6cd',a:.05,d:1});
    at(T(0,5.85,0),()=>{lathe('hull',[[.06,.5],[.2,.46],[.34,.1],[.37,0],[.33,0],[.12,.3],[.03,.3]],26,{c:'#1b181f',a:.35,d:.7});lathe('glow',[[.05,.12],[.28,.08]],24,{c:'#c98aff',a:.7});});for(const q of[0,1,2]){const a=q*2.094+.3;rod('hull',[Math.cos(a)*.2,6.28,Math.sin(a)*.2],[Math.cos(a)*.5,HALL.podTop,Math.sin(a)*.5],.012,5,{c:'#1d1a20',d:.3});}
    light('spot',[0,5.9,0],['#b45cff','#ff5cc8','#9a5cff','#c05cff'][i],330,{d:[0,-1,0],an:.46,r:.2,mood:1,sat:1});light('spot',[0,5.9,0],'#ffd0b0',60,{d:[0,-1,0],an:.5,r:.2,mood:1});K.marks.podCones.push([x,5.85,z]);
    range(4,k=>at(RY(k*PI/4),()=>{solid(-r*.92,r*.92,0,.212,-r*.38,r*.38);solid(-1.18,1.18,0,h,-.49,.49);}));solid(-.5,.5,h,2.6,-.5,.5);}));void boxAt;void ring;}

// ═════════ столики с полукруглыми диванами под балконом ═════════
export function lounges(K,{C,mug,lamp}){const{at,boxAt,soft,lathe,cyl,tube,light,solid,seat,bottle,pick,rr}=K,RED='#7c2230',BLUE='#2c4a78',VIOL='#4c2f66';
  // c: цвет дивана, n: сколько секций, open: куда смотрит открытая сторона
  const table=(s=1)=>{lathe('hull',[[0,0],[.36,0],[.36,.03],[.1,.08],[.08,.56],[.26,.62],[0,.62]],20,{c:'#1e1a20',a:.4,d:.6});lathe('wood',[[.2,.62],[.60*s,.62],[.62*s,.64],[.62*s,.675],[.59*s,.69],[.56*s,.69]],36,{c:[.56,.36,.25],a:.35,d:1.1});at(T(0,.69,0),()=>lathe('wood',[[.58*s,0],[0,0]],36,{c:[.60,.39,.27],a:.3,d:1.6}));tube('metal',Array.from({length:36},(_,k)=>[Math.cos(k*PI/18)*.62*s,.655,Math.sin(k*PI/18)*.62*s]),.012,6,{c:C.brass,a:.3,d:.4,closed:true});solid(-.46*s,.46*s,0,.7,-.46*s,.46*s);};
  const sofa=(R,n,w,c,c2)=>range(n,i=>{const a=-w/2+w*(i+.5)/n,st=w/n;at(chain(RY(a),T(0,0,-R)),()=>{const a0=2*(R-.1)*Math.tan(st/2),b0=2*(R+.34)*Math.tan(st/2);boxAt('hull',0,.1,-.02,[a0+.1,.2,.62],{c:'#1c181e',a:.4,b:.014,d:.5});at(T(0,.31,.04),()=>soft('leather',[a0+.06,.24,.66],.09,{c,a:.42}));at(chain(T(0,.68,-.3),RX(-.15)),()=>soft('leather',[b0,.62,.2],.09,{c:i%2?c:c2,a:.42}));at(chain(T(0,.98,-.36),RX(-.15)),()=>soft('leather',[b0-.02,.16,.24],.07,{c:c2,a:.42}));solid(-a0/2,a0/2,0,.44,-.3,.34);solid(-b0/2,b0/2,0,1.05,-.44,-.2);seat(0,.45,.06,0);});});
  const set=(x,z,ry,n,w,c,c2,i0,keep)=>at(chain(T(x,0,z),RY(ry)),()=>{table();K.slot(i0,()=>sofa(1.16,n,w,c,c2),keep);});
  const face=(x,z)=>Math.atan2(X-x,Z-z);
  set(9.35,-9.55,face(9.35,-9.55),4,2.9,RED,'#5e1a26',19,2);set(-9.35,-9.95,face(-9.35,-9.95),4,2.9,BLUE,'#223a60',21,3);set(10.15,-2.6,-H-.1,3,2.2,VIOL,'#3a2450',24,2);
  const top=(x,z,f)=>at(T(x,.69,z),f),{lantern,plate,octo}=K.toys;void octo;
  for(const[x,z,a]of[[9.35,-9.55,.4],[-9.35,-9.95,2],[10.15,-2.6,1]]){top(x,z,()=>{lantern('#ffb45a',5);range(3,i=>{const q=a+i*2.1;mug(Math.cos(q)*.34,0,Math.sin(q)*.34,pick(['#ffb347','#5ff0dc','#ff6f9a']));});range(3,i=>{const q=a+.9+i*.5;bottle(Math.cos(q)*.22,0,Math.sin(q)*.22,i+1,pick(['#46e0a0','#ff9a3c','#b06cff','#3fd0ff']),.82);});at(T(.3,0,-.28),()=>plate());});lamp(x,2.15,z,Y-.3,'#ffb060',58,.85);light('area',[x,Y-.33,z],'#ffb488',26,{d:[0,-1,0],sx:2.4,sy:2.4,mood:1});}
  // на балконе у северного окна: два столика на двоих
  K.later(()=>{for(const x of[-3.6,3.6])at(T(x,Y,-14.3),()=>{table(.78);for(const s of[-1,1])at(chain(T(s*.86,0,0),RY(-s*H)),()=>{lathe('leather',[[0,.02],[.27,.02],[.32,.08],[.32,.33],[.27,.41],[0,.43]],22,{c:s<0?RED:BLUE,a:.45});at(chain(T(0,.66,-.27),RX(-.14)),()=>soft('leather',[.5,.46,.12],.05,{c:s<0?'#5e1a26':'#223a60',a:.45}));solid(-.27,.27,0,.44,-.27,.27);seat(0,.46,.03,0);});});});
  for(const x of[-3.6,3.6]){at(T(x,Y+.69,-14.3),()=>{lantern('#ff9ac0',7);mug(.2,0,.12,'#ffb347');mug(-.2,0,-.1,'#c08aff');});}
  void rr;void cyl;}
// неон на стенах: кошка, планета, бокал, сердце
export function signs(K,{wall}){const{at,boxAt,light}=K,put=(m,f,c,s,w=26)=>at(m,()=>{f(K,s);light('area',[0,0,.35],c,w,{d:[0,-.25,1],sx:s*1.1,sy:s*.8,mood:1,sat:1});});void boxAt;
  put(wall.E(11.9,2.25,-11.0),neonGlass,PINK,1.25);put(wall.W(-11.9,2.2,-10.9),neonCat,'#ff6ad0',1.35);put(wall.E(11.9,2.2,-4.9),neonPlanet,'#b06aff',1.5);put(wall.W(-11.88,5.35,-10.4),neonPlanet,'#ff5ab8',1.5);put(wall.E(11.88,5.45,-7.85),neonCat,'#c06aff',1.35);put(wall.E(11.88,7.6,2.6),neonHeart,'#ff3f86',1.3);put(wall.W(-11.88,7.6,3.4),neonGlass,'#5fe0ff',1.5);
}
