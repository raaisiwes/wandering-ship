// Планировка: зал 24 x 16 x 8 м (x −12..12, z −8..8), окно на севере (z=−8), стойка на востоке,
// коридор на западе, клуб на юге. Всё собрано из «деталей» kit.js.
import {kit,chain,T,RX,RY,RZ,DECALS} from './kit.js';import {details} from './details.js';import {cars} from './cars.js';import {homeParts,sellers} from './home-map.js';import {rooms,doorParts,nook} from './rooms.js';import {cabin} from './cabin.js';import {casino,robot} from './casino-map.js';import {wing} from './wing.js';import {quarters,furnish} from './quarters.js';import {arena} from './arena.js';import {lair,hangar} from './hangar.js';import {market} from './market.js';import {cafe} from './cafe-map.js';import {studio} from './studio-map.js';import {bridge,bridgeParts} from './bridge-map.js';import {decks} from './decks.js';
const PI=Math.PI,H=PI/2;
import {C,panelsOf,wall} from './panels.js';
import {LOW} from './zones.js';import {mood} from './mood.js';import {lines} from './neon.js';
export function build(){
const K=kit(20260),{at,box,boxAt,quad,soft,lathe,cyl,tube,pipe,along,rod,hang,ring,extrude,on,rivet,rivets,decal,decalOn,light,solid,seat,bottle,puff,pick,rr,R,grid}=K;K.clean=.72;
const range=(n,f)=>{for(let i=0;i<n;i++)f(i);};

const panels=panelsOf(K);

// ─── корпус зала ───
at(wall.N(-12,0,-8),()=>panels(24,6,[[4,1,20,5.8]]));
at(wall.S(12,0,8),()=>panels(24,6,[[3.6,0,23.55,5.9]])); // широкий проём в клуб
at(wall.E(12,0,-8),()=>panels(16,8,[[7.85,4.65,8.85,5.65],[13,0,14.9,2.6],[3.1,3.8,4.7,6]]));
at(wall.W(-12,0,8),()=>panels(16,8,[[2.4,0,5.2,2.8],[5.75,0,6.95,2.25],[5.9,3.8,9.75,6.3],[11.65,3.8,12.75,5.9]]));
at(chain(T(-12,6,-8),RX(PI/4)),()=>panels(24,2.829,[],{my:3}));
at(chain(T(12,6,8),RY(PI),RX(PI/4)),()=>panels(24,2.829,[],{my:3}));
at(chain(T(-12,8,-6),RX(H)),()=>panels(24,12,[],{pal:[C.dark,C.grey,C.grey,C.teal],d:.7,mx:3.4,my:3.2}));

// шпангоуты: толстые клёпаные рёбра
function rib(x,legN,legS){
  const o=.44,O=[[-8,legN],[-8,6],[-6,8],[6,8],[8,6],[8,legS]],I=[[8-o,legS],[8-o,6-.18],[6-.18,8-o],[-6+.18,8-o],[-8+o,6-.18],[-8+o,legN]];
  at(chain(T(x,0,0),RY(-H)),()=>{extrude('hull',[...O,...I],.26,{c:x%8?C.grey:C.dark,a:.3,d:.8});
    for(let i=0;i<5;i++){const a=I[i],b=I[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const q=Math.atan2(b[1]-a[1],b[0]-a[0]);
      at(chain(T((a[0]+b[0])/2,(a[1]+b[1])/2,0),RZ(q)),()=>{const F=box('hull',[L,.05,.5],{c:x%8?C.grey:C.dark,a:.26}).Y;if(F){const n=Math.floor(L/.3);for(let k=0;k<n;k++)for(const s of[-1,1])rivet(F,-L/2+(k+.5)*L/n,s*.19,.026);}});}
    // косынки в углах
    for(const s of[-1,1])at(T(0,0,.0),()=>extrude('hull',[[s*7.56,5.0],[s*7.56,5.85],[s*5.85,7.56],[s*5.0,7.56]],.12,{c:C.yel,a:.6,d:.6}));});
  for(const[s,l]of[[-1,legN],[1,legS]])solid(x-.25,x+.25,l,8,s>0?7.5:-8,s>0?8:-7.5);
}
for(const x of[-11.8,-8,-4,0,4,8,11.8])rib(x,0,x<-9?LOW.y:x>9?0:5.7);

// ─── огромное окно ───
at(T(0,0,-8.3),()=>{
  const F=boxAt('hull',0,.85,.12,[16.2,.36,1.1],{c:C.org,a:.45,b:.03});rivets(F.Z,.07,.36,.026);boxAt('hull',0,5.95,.12,[16.2,.36,1.1],{c:C.org,a:.45,b:.03});
  for(const x of[-8,-4,0,4,8]){const G=boxAt('hull',x,3.4,.05,[.62,4.8,.9],{c:C.org,a:.4,b:.03});if(G.Z){for(const s of[-1,1])range(15,i=>rivet(G.Z,s*.24,-2.1+i*.3,.026));}}
  for(const x of[-6,-2,2,6]){const G=boxAt('hull',x,4.35,.02,[3.5,.24,.6],{c:C.dark,a:.4,b:.025});rivets(G.Z,.05,.28,.02);
    for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])at(T(x+a*1.7,b<0?1.02:5.78,0),()=>extrude('hull',[[0,0],[-a*.62,0],[-a*.5,-b*.14],[-a*.14,-b*.5],[0,-b*.62]],.42,{c:C.yel,a:.55,d:.8}));
    at(T(x,5.0,.2),()=>rod('metal',[-1.7,-.62,0],[1.7,.62,0],.02,6,{c:C.steel,a:.5}));}
  at(T(-2,.86,.68),()=>decal('stripe',4,.22,{rep:[0,1]}));at(T(2,.86,.68),()=>decal('stripe',4,.22));
});
K.free(()=>K.group('pane',()=>{at(T(0,3.4,-8.25),()=>quad('pane',16,4.8,{}));}));
light('area',[0,3.4,-8.45],'#b98cff',420,{d:[0,-.12,1],sx:15,sy:4.4});light('area',[4.5,2.6,-8.42],'#ff9a5a',200,{d:[-.1,-.1,1],sx:6,sy:2.4});

// ─── пол: рифлёные плиты и решётка над кабель-каналом ───
function floor(x0,x1,z0,z1,o={}){
  const nx=Math.max(1,Math.round((x1-x0)/2)),nz=Math.max(1,Math.round((z1-z0)/2));
  at(T((x0+x1)/2,-.03,(z0+z1)/2),()=>at(RX(-H),()=>quad('hull',x1-x0,z1-z0,{c:'#151413',a:1,d:.15})));
  range(nx,i=>range(nz,j=>{const w=(x1-x0)/nx,l=(z1-z0)/nz,x=x0+w*(i+.5),z=z0+l*(j+.5);if(o.skip&&o.skip(x,z))return;const v=rr(.78,1.05);if(o.wood){boxAt('wood',x,-.02,z,[w-.008,.04,l-.008],{b:.004,f:'Y',c:o.wood.map(q=>q*v),d:o.d||1.5});return;}boxAt('tread',x,-.02,z,[w-.012,.04,l-.012],{b:.008,f:'Y',c:R()<.12?[v,.72*v,.5*v]:[v,v*.98,v*.95],a:.4,d:o.d||1.5});}));
}
const pit=(x,z)=>x>-10&&x<-4&&z>3&&z<5.4;
const GX=3.1,GZ=3.75; // решётка идёт от стены до стены; справа от GX её северный край огибает лестницу на второй этаж
floor(-12,12,-8,3);floor(GX,LOW.x1,3,GZ);floor(LOW.x1,12,3,8);
{ // канал под решёткой: граница главного зала. Трубы и провода идут во всю длину, на подвесах
  const X0=-12,X1=LOW.x1,Z1=5.4,L=X1-X0,cx=(X0+X1)/2;boxAt('hull',cx,-.72,(3+Z1)/2,[L,.04,Z1-3],{c:C.dark,a:.8,f:'Y',b:0,d:.6});boxAt('hull',cx,-.36,Z1+.02,[L,.72,.04],{c:C.org,a:.7,f:'z',b:0,d:.6});
  boxAt('hull',(X0+GX)/2,-.36,2.98,[GX-X0,.72,.04],{c:C.org,a:.7,f:'Z',b:0,d:.6});boxAt('hull',(GX+X1)/2,-.36,GZ-.02,[X1-GX,.72,.04],{c:C.org,a:.7,f:'Z',b:0,d:.6});boxAt('hull',GX+.02,-.36,(3+GZ)/2,[.04,.72,GZ-3],{c:C.org,a:.7,f:'x',b:0,d:.6});for(const[x,f]of[[X0-.02,'X'],[X1+.02,'x']])boxAt('hull',x,-.36,(3+Z1)/2,[.04,.72,Z1-3],{c:C.org,a:.7,f,b:0,d:.6});
  pipe('hull',[[X0+.02,-.5,3.5],[2.35,-.5,3.5],[2.75,-.5,4.02],[X1-.02,-.5,4.02]],.12,{c:C.teal,a:.4,fl:1.6});pipe('hull',[[X0+.02,-.55,3.9],[2.2,-.55,3.9],[2.6,-.55,4.3],[X1-.02,-.55,4.3]],.07,{c:C.org,a:.5,fl:2.4});
  const n=6,at_=i=>X0+.1+(L-.2)*i/n;range(n,k=>range(6,i=>hang([at_(k),-.5,4.5+i*.13],[at_(k+1),-.5,4.5+i*.13],.05+R()*.07,.022,{n:10,c:['#7a2a20','#26292b','#26292b','#2b5a57','#8a6a20','#26292b'][i]})));range(n-1,i=>{boxAt('metal',at_(i+1),-.53,4.82,[.05,.03,.86],{c:C.steel,a:.5,b:.004});for(const z of[4.42,5.22])rod('metal',[at_(i+1),-.53,z],[at_(i+1),-.05,z],.009,5,{c:C.steel,d:.3});});
  grateFloor(X0,GX,3,Z1,-.01,{thin:1});grateFloor(GX,X1,GZ,Z1,-.01,{thin:1});range(7,i=>{const x=-10.9+i*2.95;boxAt('glow',x,-.62,5.25,[.5,.05,.07],{c:'#59ffe8',a:.55,b:0});light('point',[x,-.42,5.1],'#33e0cc',9,{r:.05});});
  for(const[a,z]of[[[X0,GX],3],[[GX,X1],GZ]])boxAt('hull',(a[0]+a[1])/2,-.004,z-.03,[a[1]-a[0],.016,.07],{c:C.yel,a:.55,b:.003,f:'YzZ'});puff(-6.4,-.3,3.7,[0,1,0],{k:.5});puff(5.4,-.3,4.6,[0,1,0],{k:.4});}

// ─── ступени вниз: начало координат на верхней кромке, спуск вдоль +z, ширина w, всего hh в n подступенков, проступь t ───
function steps(w,hh,n,t,o={}){const r=hh/n,N=Math.max(1,Math.round(w/2.05)),q=w/N,c=o.c||['#ff3f96','#ff6a5a'];
  range(n,i=>{const y=-i*r,z=i*t;range(N,k=>{const x=-w/2+q*(k+.5);
      boxAt('hull',x,y-r/2-.01,z-.03,[q-.006,r+.02,.05],{f:'Z',b:0,c:(k+i)%2?'#1d1a20':'#242028',a:.35,d:.8});
      if(i<n-1){const v=rr(.74,.96);boxAt('tread',x,y-r-.02,z+t/2-.005,[q-.01,.04,t+.02],{b:.006,f:'Y',c:[v,v*.97,v*.95],a:.35,d:1.5});}});
    boxAt('hull',0,y-.014,z-.012,[w,.032,.05],{c:C.yel,a:.5,b:.006,f:'YZz',d:.8});boxAt('glowJ',0,y-.045,z+.002,[w-.04,.016,.012],{c:c[i%c.length],a:.5,b:0,f:'ZyY'});});}
// перила со светящейся нитью под поручнем
function neonRail(ax,ay,az,bx,by,bz,c='#ff3f96'){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.1));range(n+1,i=>{const k=i/n,x=ax+(bx-ax)*k,y=ay+(by-ay)*k,z=az+(bz-az)*k;rod('hull',[x,y-.06,z],[x,y+1,z],.024,7,{c:C.yel,a:.42});});
  const at3=h=>[[ax,ay+h,az],[bx,by+h,bz]];rod('hull',...at3(1),.028,8,{c:C.yel,a:.42});rod('metal',...at3(.52),.014,6,{c:C.steel,a:.4});rod('metal',...at3(.12),.014,6,{c:C.steel,a:.4});rod('glowJ',...at3(.945),.011,6,{c,a:.5});
  const m=Math.max(1,Math.round(Math.abs(by-ay)/.3));range(m,i=>{const a=i/m,b=(i+1)/m,y0=Math.min(ay+(by-ay)*a,ay+(by-ay)*b),y1=Math.max(ay+(by-ay)*a,ay+(by-ay)*b);solid(Math.min(ax+(bx-ax)*a,ax+(bx-ax)*b)-.04,Math.max(ax+(bx-ax)*a,ax+(bx-ax)*b)+.04,y0-.05,y1+1,Math.min(az+(bz-az)*a,az+(bz-az)*b)-.04,Math.max(az+(bz-az)*a,az+(bz-az)*b)+.04);});}
{const{y:D,edge:E,foot:F,x0,x1}=LOW,w=x1-x0,cx=(x0+x1)/2,N=Math.round(w/2.05);
  // порог между решёткой и ступенями: рифлёная полоса, жёлтый кант
  range(N,i=>{const v=rr(.78,1.02);boxAt('tread',x0+w*(i+.5)/N,-.02,5.5,[w/N-.01,.04,.2],{b:.006,f:'Y',c:[v,v*.98,v*.95],a:.4,d:1.5});});boxAt('hull',cx,-.004,5.42,[w,.016,.06],{c:C.yel,a:.55,b:.003,f:'YzZ'});
  at(T(cx,0,E),()=>steps(w,-D,6,(F-E)/5));K.ramps.push({ax:1,a0:E-.135,a1:F+.135,b0:x0,b1:x1,y0:0,y1:D,well:1});
  for(const x of[-9.4,-4.4,.6,5.6])light('area',[x,-.35,F-.25],'#ff4f8f',16,{d:[0,.25,1],sx:4.6,sy:.5});
  // стены ниже уровня зала и борт верхней площадки
  at(wall.W(x0,D,8),()=>panels(8-E,-D,[],{mx:1.4}));at(wall.S(-11.55,D,8),()=>panels(.45,-D,[]));
  at(wall.E(x1,D,E),()=>panels(8-E,-D,[],{mx:1.3,pal:[C.dark,C.grey,C.dark]}));boxAt('hull',x1+.02,-.02,(E+7.85)/2,[.09,.06,7.85-E],{c:C.yel,a:.45,b:.01});
  neonRail(x1+.05,0,E+.05,x1+.05,0,7.62);solid(x1,12,D,0,E,7.86);}

// ═════════ мостки ═════════
function grateFloor(x0,x1,z0,z1,y,o={}){
  const w=x1-x0,l=z1-z0;at(chain(T((x0+x1)/2,y,(z0+z1)/2),RX(-H)),()=>grid('grate',Math.ceil(w/2),Math.ceil(l/2),(s,t)=>({p:[(s-.5)*w,(t-.5)*l,0],n:[0,0,1],u:x0+s*w,v:z0+t*l}),w,l,{c:'#8c8a86',a:.6,d:1.3}));
  if(o.thin)return;
  const f='#4a4e52';for(const z of[z0+.04,z1-.04])boxAt('hull',(x0+x1)/2,y-.09,z,[w,.18,.07],{c:C.org,a:.45,b:.01,d:.8});for(const x of[x0+.04,x1-.04])boxAt('hull',x,y-.09,(z0+z1)/2,[.07,.18,l],{c:C.org,a:.45,b:.01,d:.8});
  const long=w>l,n=Math.floor((long?w:l)/1.25);for(let i=1;i<n;i++){const q=i/n;long?boxAt('hull',x0+w*q,y-.08,(z0+z1)/2,[.06,.12,l-.1],{c:f,a:.6,b:0,d:.6}):boxAt('hull',(x0+x1)/2,y-.08,z0+l*q,[w-.1,.12,.06],{c:f,a:.6,b:0,d:.6});}
  solid(x0,x1,y-.18,y,z0,z1);
}
function rail(ax,az,bx,bz,y,o={}){
  const L=Math.hypot(bx-ax,bz-az),q=Math.atan2(-(bz-az),bx-ax);at(chain(T(ax,y,az),RY(q)),()=>{
    const n=Math.max(1,Math.round(L/1.45)),h=1.08,c=C.yel;for(let i=0;i<=n;i++)boxAt('hull',L*i/n,h/2-.06,0,[.05,h+.1,.05],{c,a:.42,b:.006,d:.7});
    for(const v of[h,.1])rod('hull',[0,v,0],[L,v,0],.026,8,{c,a:.45});
    range(n,i=>{const x=L*(i+.5)/n,w=L/n-.06,t=(o.k||0)+i;if(t%3===1)at(T(x,.59,0),()=>{grid('chain',1,1,(s,t)=>({p:[(s-.5)*w,(t-.5)*.92,0],n:[0,0,1],u:s*w,v:t*.92}),w,.92,{c:'#a3a19b',a:.6});});
      else if(t%3===2){for(let k=1;k<8;k++)rod('hull',[x-w/2+w*k/8,.1,0],[x-w/2+w*k/8,h,0],.009,5,{c:C.dark,a:.7,d:.4});}
      else{rod('hull',[x-w/2,.1,0],[x+w/2,h,0],.013,5,{c:C.dark,a:.6,d:.4});rod('hull',[x-w/2,.59,0],[x+w/2,.59,0],.016,6,{c,a:.5,d:.5});}});
    solid(0,L,0,h,-.04,.04);});
}
const Y=3.8;
grateFloor(-12,-10,-7.56,7.56,Y);grateFloor(-10,10,.6,2.2,Y);grateFloor(10,12,-7.56,7.56,Y);
rail(-10,-7.5,-10,.6,Y);rail(-10,2.2,-10,7.56,Y,{k:1});rail(-10,7.56,-10.4,7.56,Y);rail(-10,.6,-5.33,.6,Y,{k:1});rail(-4.17,.6,5.9,.6,Y,{k:1});rail(-10,2.2,8.6,2.2,Y);rail(10,5.6,10,6.2,Y);rail(10,7,10,7.5,Y);
for(const x of[-7.5,-4,4,7.5])for(const z of[.64,2.16]){if(x>7&&z<1)continue;rod('hull',[x,Y,z],[x,7.95,z],.02,6,{c:C.dark,a:.6});at(T(x,Y+.12,z),()=>cyl('metal',.035,.1,8,{c:C.steel,a:.4,d:.5}));}
for(const z of[-6.5,-3,0,3,6.4]){for(const s of[-1,1])at(chain(T(s*12,Y-.18,z),RY(s>0?PI:0)),()=>extrude('hull',[[0,0],[1.5,0],[1.4,-.12],[.12,-1.1],[0,-1.1]],.07,{c:C.org,a:.5,d:.7}));}
// лестница: начало координат внизу, подъём 5.4 м вдоль −x
function stairs(o={}){const n=o.n||19,x0=0,x1=-(o.l||5.4),z=0,w=1.24,Y=o.h||3.8,sl=Math.hypot(x1,Y);for(let i=0;i<n;i++){const y=Y*(i+1)/n-.02,x=x0+(x1-x0)*(i+.5)/n;if(i<n-1){at(chain(T(x,y,z),RX(-H)),()=>grid('grate',1,1,(s,t)=>({p:[(s-.5)*.3,(t-.5)*w,0],n:[0,0,1],u:s*.3,v:t*w}),.3,w,{c:'#8c8a86',a:.6,d:1.2}));boxAt('hull',x+.15,y-.015,z,[.03,.05,w],{c:C.yel,a:.55,b:.006,d:.8});}}
 const a=Math.atan2(Y,x0-x1);for(const s of[-1,1]){at(chain(T((x0+x1)/2,Y/2-.06,z+s*(w/2+.03)),RZ(-a)),()=>{const F=box('hull',[sl+.15,.26,.05],{c:C.teal,a:.45,b:.01});for(const f of['Z','z'])range(Math.floor(sl/.365),i=>rivet(F[f],-sl/2+.2+i*.36,.06,.018));});
   const zz=z+s*(w/2+.03);range(5,i=>{const t=i/4,x=x0+(x1-x0)*t,y=Y*t;rod('hull',[x,y-.05,zz],[x,y+1.02,zz],.022,6,{c:C.yel,a:.45});});rod('hull',[x0+.1,.96,zz],[x1,Y+1.02,zz],.026,8,{c:C.yel,a:.45});rod('hull',[x0,.5,zz],[x1,Y+.5,zz],.016,6,{c:C.yel,a:.45});}
}
// вертикальная лестница у восточных мостков
{const x=9.86;for(const z of[6.36,6.84])rod('hull',[x,0,z],[x,Y+1.12,z],.032,8,{c:C.yel,a:.2});range(15,i=>rod('hull',[x,.28+i*.27,6.36],[x,.28+i*.27,6.84],.021,6,{c:C.yel,a:.35}));K.marks.ladder={x,z:6.6,y:Y};for(const z of[6.36,6.84])range(2,i=>rod('hull',[x,1.5+i*1.9,z],[10,1.5+i*1.9,z],.014,5,{c:C.dark}));}

// ═════════ потолок ═════════
for(const[z,y,r,c]of[[-4.9,7.02,.34,C.org],[-4.15,7.2,.17,C.teal],[4.7,7.0,.38,C.teal],[5.45,7.1,.2,C.cream],[3.95,7.25,.13,C.red]])pipe('hull',[[-11.95,y,z],[11.95,y,z]],r,{c,a:.42,seg:14,fl:2.4,d:.7});
pipe('hull',[[-9.4,7.9,-3],[-9.4,6.9,-3],[-9.4,6.9,-7.2],[-9.4,.02,-7.2]],.16,{c:C.copper,a:.5,seg:12,fl:1.9});pipe('hull',[[-9.0,7.9,-2.6],[-9.0,6.6,-2.6],[-9,6.6,-7.35],[-9,.02,-7.35]],.09,{c:C.teal,a:.4,fl:1.7});
pipe('hull',[[9.2,7.9,-2.4],[9.2,6.7,-2.4],[9.2,6.7,-7.3],[9.2,4.2,-7.3]],.19,{c:C.org,a:.5,seg:12,fl:1.6});pipe('hull',[[-11.7,7.3,5.9],[-11.7,-.36,5.95]],.13,{c:C.org,a:.5,fl:1.5});pipe('hull',[[9.0,7.0,4.7],[9.0,7.0,7.5],[9.0,.02,7.5]],.2,{c:C.teal,a:.45,seg:12,fl:1.8});
const valve=(x,y,z,ry,c)=>at(chain(T(x,y,z),RY(ry)),()=>{rod('metal',[0,0,0],[0,0,.18],.016,6,{c:C.steel});at(T(0,0,.18),()=>{ring('hull',.11,.013,16,6,{c,a:.35});for(const a of[0,2.09,4.19])rod('hull',[0,0,0],[Math.cos(a)*.11,Math.sin(a)*.11,0],.008,5,{c,a:.35});});});
valve(-9.4,1.5,-7.04,0,C.red);valve(9,1.3,7.3,PI,C.red);
// кожухи вентиляторов
for(const[x,z,r]of[[-5.2,-1.6,1.35],[3.4,-1.6,1.35]]){at(T(x,6.75,z),()=>{lathe('hull',[[r,0],[r+.09,0],[r+.09,.75],[r,.75],[r,0]],28,{c:C.org,a:.5});for(let i=0;i<4;i++){const a=i*H+.4;rod('hull',[Math.cos(a)*(r+.05),.7,Math.sin(a)*(r+.05)],[Math.cos(a)*(r+.05),1.2,Math.sin(a)*(r+.05)],.03,6,{c:C.dark});}for(let i=0;i<3;i++)rod('hull',[Math.cos(i*PI/3)*r,.62,Math.sin(i*PI/3)*r],[-Math.cos(i*PI/3)*r,.62,-Math.sin(i*PI/3)*r],.025,6,{c:C.dark,a:.5});ring_(r*.5);ring_(r*.8);
   cyl('hull',.16,.1,12,{c:C.dark});});light('spot',[x,7.72,z],'#ffd9a0',210,{d:[0,-1,0],an:1.25,r:.12});at(T(x,7.62,z),()=>cyl('glow',.17,.05,14,{c:'#ffe2b8',a:.8}));
  function ring_(q){at(RX(H),()=>at(T(0,0,-.02),()=>ring('hull',q,.012,28,5,{c:C.dark,a:.5,d:.4})));}}
K.marks.fans=[[-5.2,6.95,-1.6],[3.4,6.95,-1.6]];
K.group('fan',()=>{cyl('metal',.17,.2,14,{c:C.steel,a:.5});for(let i=0;i<5;i++)at(chain(RY(i*2*PI/5),T(.68,.1,0),RX(H-.42)),()=>extrude('hull',[[-.55,-.09],[.52,-.2],[.58,.1],[-.55,.09]].map(p=>[p[0],p[1]]),.02,{c:i===2?C.org:C.cream,a:.5}));});
// висячие кабели
range(22,i=>{const x=rr(-11,11),z=rr(-6,6),dx=rr(-4,4),dz=rr(-3,3);hang([x,7.85,z],[Math.max(-11.5,Math.min(11.5,x+dx)),7.8,Math.max(-6,Math.min(6,z+dz))],rr(.25,1.15),rr(.012,.03),{sw:.5,c:pick(['#26292b','#26292b','#1c1d1f','#6b2a20','#2b5a57','#7a6322'])});});
range(9,i=>{const x=-10+i*2.4+rr(-.6,.6),z=pick([-5.6,5.2]);const y=Math.max(rr(4.9,6.3),x>5?6.9:0);const P=[];for(let k=0;k<=8;k++)P.push([x+Math.sin(k*.9+i)*.05,7.8-(7.8-y)*k/8,z]);tube('cable',P,.014,5,{c:'#202224',a:.5,d:.3});});
// гирлянды вдоль моста и над кабинками
function garland(a,b,sag,n){const P=hang(a,b,sag,.008,{n:n*2,c:'#1c1d1f'});for(let i=1;i<P.length;i+=2){const p=P[i],c=pick(['#ffb45a','#ffb45a','#ff7a4a','#5ff0dc','#ff6f9a']);at(T(p[0],p[1]-.07,p[2]),()=>{lathe('glow',[[0,-.035],[.022,-.02],[.026,0],[.012,.03]],6,{c,a:.5,d:.4});boxAt('plain',0,.045,0,[.02,.035,.02],{c:'#222222',b:0,d:.4});});if(i%6===3)light('point',[p[0],p[1]-.12,p[2]],c,3.2,{r:.03});}}
garland([-11.9,6.3,.55],[-4,6.4,.64],.5,11);garland([-4,6.4,.64],[4,6.4,.64],.5,9);garland([4,6.4,.64],[11.9,6.3,.55],.5,9);garland([-7.6,5.6,-7.4],[-.1,5.7,-7.4],.5,11);garland([.1,5.7,-7.4],[5.8,6.2,-7.4],.45,11);

// мягкая подсветка без видимого источника: объём потолка и пола
light('area',[0,7.35,-.5],'#ffd9b0',430,{d:[0,-1,0],sx:19,sy:9});light('area',[0,4.9,-2.5],'#7fc4d6',170,{d:[0,1,0],sx:18,sy:6});light('area',[-11,3.4,0],'#ffcfa0',46,{d:[1,-.2,0],u:[0,0,1],sx:12,sy:.6});light('area',[-17,2.35,4.2],'#ffd9b0',30,{d:[0,-1,0],sx:9,sy:1.2});
// ═════════ светильники ═════════
function cage(x,y,z,ry,c,w,o={}){at(chain(T(x,y,z),RY(ry)),()=>{boxAt('hull',0,0,.03,[.2,.3,.06],{c:C.dark,a:.5});at(T(0,0,.06),()=>at(chain(T(0,-.1,.07)),()=>{cyl(o.b?'glowB':'glow',.052,.2,10,{c,a:.72,b:.02});for(const a of[0,1.05,2.1,3.14,4.2,5.2])rod('metal',[Math.cos(a)*.075,-.02,Math.sin(a)*.075],[Math.cos(a)*.075,.22,Math.sin(a)*.075],.005,4,{c:C.steel,d:.3});for(const v of[0,.1,.2])at(chain(T(0,v,0),RX(H)),()=>ring('metal',.075,.005,12,4,{c:C.steel,d:.3}));}));light('point',[0,0,.3],c,w,{r:.06,g:o.b?'B':'A'});});}
cage(-11.94,2.55,-7,H,'#ffb268',22,{b:1});cage(-11.9,5.6,-3.6,H,'#ff8a42',34);cage(-11.9,5.6,3.4,H,'#ff8a42',34);cage(11.9,5.6,-5.2,-H,'#ff8a42',30);cage(11.9,5.6,3.6,-H,'#ff8a42',34);
cage(10.25,3.0,7.92,PI,'#ffb268',26);cage(11.94,2.7,4.4,-H,'#ffb268',30);
// подвесные лампы (сами лампы качаются, их свет запечён)
K.marks.lamps=[];K.marks.maps=[];K.marks.screens=[];const lamp=(x,y,z,top,c,w,s=1)=>{K.marks.lamps.push({x,y,z,top,c,s});light('spot',[x,y-.05,z],c,w,{d:[0,-1,0],an:1.5,r:.07});light('point',[x,y-.12,z],c,w*.05,{r:.05});};
lamp(-5.2,2.55,-2.0,4.2,'#ffb562',92);lamp(-.6,2.5,-2.7,7.7,'#ffb562',86);lamp(3.6,2.55,-1.2,6.6,'#ffb562',80);
for(const z of[-4.9,-3.1,-1.3,.5])lamp(8.1,2.35,z,3.6,'#ffa04e',58,.8);
for(const x of[-6,-2,2])lamp(x,2.15,-6.65,5.6,x===-2?'#ff7f9e':'#ffb562',46,.75);
K.group('lamp',()=>{lathe('hull',[[.05,.2],[.07,.12],[.26,-.02],[.27,-.05],[.255,-.05],[.06,.1]],20,{c:C.teal,a:.4});cyl('metal',.05,.1,10,{c:C.brass});at(T(0,.18,0),()=>cyl('metal',.045,.09,10,{c:C.brass,a:.4}));at(T(0,-.05,0),()=>lathe('glow',[[0,-.06],[.045,-.04],[.055,0],[.03,.06]],10,{c:'#ffd9a0',a:1}));});

// ═════════ стойка из корпуса двигателя ═════════
at(T(8.1,.53,-5.75),()=>{const L=7.3;
  at(RX(H),()=>{ // ось турбины вдоль z
    lathe('hull',[[.2,.12],[.5,.1],[.56,0],[.6,.02],[.6,.55],[.53,.7]],26,{c:C.org,a:.4});lathe('hull',[[.53,.7],[.5,1.0],[.5,2.35],[.54,2.5]],26,{c:C.teal,a:.45});lathe('metal',[[.54,2.5],[.45,2.7],[.42,3.3],[.45,3.9],[.55,4.1]],26,{c:C.copper,a:.5});lathe('hull',[[.55,4.1],[.55,5.3],[.5,5.5]],26,{c:C.cream,a:.55});lathe('metal',[[.5,5.5],[.46,6.2],[.52,6.7],[.58,7.25],[.55,7.3],[.4,6.6],[0,6.55]],26,{c:'#7d756c',a:.6});
    for(const y of[.62,1.35,1.95,2.45,4.05,4.7,5.35,6.65])lathe('metal',[[.4,y-.035],[.61,y-.035],[.61,y+.035],[.4,y+.035]],26,{c:C.steel,a:.55});
    for(const y of[.62,2.45,4.05,5.35])range(20,i=>{const a=i*PI/10;at(chain(RY(a),T(.575,y,0)),()=>{at(T(0,.035,0),()=>cyl('metal',.018,.022,6,{c:C.steel,a:.4,b:0,d:.3}));at(chain(T(0,-.035,0),RX(PI)),()=>cyl('metal',.018,.022,6,{c:C.steel,a:.4,b:0,d:.3}));});});
    range(16,i=>at(chain(RY(i*PI/8),T(.31,.05,0),RX(.9)),()=>box('metal',[.4,.015,.12],{b:0,c:C.steel,a:.35})));at(T(0,-.06,0),()=>lathe('metal',[[0,-.1],[.09,-.03],[.13,.1],[.13,.2]],14,{c:C.brass,a:.35}));
    range(12,i=>at(chain(RY(i*PI/6),T(.435,3.3,0)),()=>boxAt('glow',0,0,0,[.02,.75,.05],{c:'#ff7a22',a:.38,b:0,d:.5})));at(T(0,6.62,0),()=>lathe('glow',[[0,0],[.36,.01]],20,{c:'#ff5a1c',a:.22}));
    // обвязка
    range(5,i=>{const a=PI+.55-i*.28;const p=(r,y)=>[Math.cos(a)*r,y,-Math.sin(a)*r];pipe('metal',[p(.5,1.05+i*.1),p(.66,1.1+i*.1),p(.66,3.5+i*.14),p(.5,3.6+i*.14)],.022+i%2*.012,{c:pick([C.copper,C.brass,C.steel]),a:.4,seg:7});});});
  light('point',[-.6,-.02,3.3],'#ff7a22',10,{r:.1});light('point',[0,0,7.55],'#ff5a1c',7,{r:.1});
  // столешница: броневая плита, край из трубы, доски
  const F=boxAt('metal',-.02,.58,L/2,[.98,.05,L+.25],{c:'#77716a',a:.45,b:.012,d:1.6});range(9,i=>boxAt('wood',-.02,.62,.42+i*(L/9)-.0,[.86,.035,L/9-.012],{b:.006,c:[.92,.8,.68],d:1.6}));pipe('metal',[[-.53,.6,-.1],[-.53,.6,L+.1]],.034,{c:C.brass,a:.35});
  for(const z of[.9,2.4,4.4,6]){extrudeLeg(z);}function extrudeLeg(z){at(T(0,-.53,z),()=>{extrude('hull',[[-.52,0],[.52,0],[.44,.3],[-.44,.3]],.1,{c:C.dark,a:.5});});}
  pipe('metal',[[-.86,-.33,.1],[-.86,-.33,L-.1]],.028,{c:C.steel,a:.35});for(const z of[.4,2.4,4.6,6.9])rod('metal',[-.86,-.33,z],[-.45,-.43,z],.018,6,{c:C.steel});
  solid(-.55,.55,-.53,.64,-.1,L+.15);
  // краны
  at(T(.12,.64,3.6),()=>{for(const x of[-.0])for(const z of[-.45,.45])at(T(x,0,z),()=>cyl('metal',.035,.34,10,{c:C.brass,a:.3}));pipe('metal',[[0,.34,-.6],[0,.34,.6]],.05,{c:C.brass,a:.3,seg:12,fl:.4});range(5,i=>at(T(0,.34,-.44+i*.22),()=>{pipe('metal',[[0,0,0],[-.13,0,0],[-.13,-.1,0]],.014,{c:C.steel,seg:7});at(T(-.04,.05,0),()=>{cyl('metal',.012,.12,6,{c:C.steel});at(T(0,.12,0),()=>cyl('hull',.022,.09,8,{c:[C.red,C.teal,C.yel,C.org,C.cream][i],a:.2}));});}));at(chain(T(0,.47,.0),RY(-H)),()=>{cyl_(.1,.05);decal('gauge',.19,.19);});});
  function cyl_(r,h){at(chain(T(0,0,-h),RX(H)),()=>cyl('metal',r,h,16,{c:C.brass}));}
  // на стойке
  for(const[x,z,c]of[[-.2,1.1,'#ffb347'],[-.28,2.5,'#5ff0dc'],[-.2,5.3,'#ff6f9a'],[-.25,6.2,'#ffb347']])mug(x,.64,z,c);bottle(.1,.64,1.6,1,'#46e0a0',.8);bottle(.0,.64,5.75,3,'#ff8a3a',.8);
  at(chain(T(.16,.64,.7),RY(.4)),()=>{boxAt('plain',0,.12,0,[.3,.24,.2],{c:'#5a3a26',a:.5});at(chain(T(-.151,.12,0),RY(-H)),()=>decal('dash',.17,.09));boxAt('glow',-.151,.2,0,[.005,.03,.14],{c:'#ffb347',a:.35,b:0});});
});
function mug(x,y,z,c){at(T(x,y,z),()=>{lathe('metal',[[0,.004],[.04,0],[.043,.005],[.04,.11],[.034,.11],[.034,.02],[0,.02]],12,{c:pick([C.steel,C.copper,'#8a8f92']),a:.45,d:.8});at(T(.052,.055,0),()=>ring('metal',.026,.006,10,5,{c:C.steel,d:.4}));at(T(0,.09,0),()=>lathe('glow',[[0,.001],[.034,0]],10,{c,a:.13,d:.4}));});}
// табуреты: тормозной диск, пружина, сиденье
range(7,i=>at(T(6.95+rr(-.06,.06),0,-5.35+i*.98),()=>{cyl('metal',.2,.035,18,{c:'#75706a',a:.55,b:.008});range(8,k=>at(chain(RY(k*PI/4),T(.14,.036,0)),()=>cyl('plain',.018,.002,8,{c:'#0b0b0b',b:0,d:.2})));cyl('metal',.032,.6,8,{c:C.steel});const P=[];for(let k=0;k<=72;k++){const a=k*2*PI/12;P.push([Math.cos(a)*.085,.06+k*.0072,Math.sin(a)*.085]);}tube('hull',P,.014,6,{c:pick([C.red,C.yel,C.teal]),a:.35,d:.6});at(T(0,.6,0),()=>{cyl('metal',.16,.03,16,{c:C.dark});at(T(0,.03,0),()=>lathe('leather',[[0,0],[.18,0],[.205,.03],[.205,.06],[.17,.09],[0,.1]],20,{c:pick(['#7a2f22','#2f5e5a','#8a5a2a','#4a3226']),a:.5}));});solid(-.17,.17,0,.7,-.17,.17);seat(0,.72,0,H);}));

// ─── полки с бутылками ───
at(T(11.93,0,-2.4),()=>{const L=7.2;
  boxAt('hull',-.03,1.95,0,[.05,2.5,L],{c:C.dark,a:.4});for(const z of[-3.6,-1.8,0,1.8,3.6]){boxAt('hull',-.22,1.75,z,[.42,2.7,.06],{c:C.org,a:.45});}
  [.98,1.56,2.12,2.66].forEach((y,k)=>{boxAt('hull',-.23,y,0,[.4,.035,L],{c:C.teal,a:.5,b:.006,d:1.3});boxAt('glow',-.08,y+.03,0,[.03,.02,L-.1],{c:k%2?'#ffa04e':'#4ff0dc',a:.42,b:0,d:.4});rod('metal',[-.42,y+.09,-L/2],[-.42,y+.09,L/2],.008,5,{c:C.brass,d:.4});light('area',[-.2,y+.05,0],k%2?'#ffa04e':'#4ff0dc',24,{d:[-.6,.8,0],u:[0,0,1],sx:L-.2,sy:.2});
    for(let z=-L/2+.16;z<L/2-.1;z+=rr(.115,.21)){if([-3.6,-1.8,0,1.8,3.6].some(q=>Math.abs(q-z)<.075))continue;if(R()<.07)continue;bottle(-.23+rr(-.07,.09),y+.018,z,Math.floor(R()*5),pick(['#ff9a3c','#ffc14d','#46e0a0','#3fd0ff','#ff5c84','#b06cff','#ff6a35','#d8ff5a','#5ff0dc','#ff4a4a']),rr(.55,1));}});
  boxAt('hull',-.4,.45,0,[.8,.86,L],{c:C.dark,a:.45});boxAt('metal',-.42,.9,0,[.86,.04,L+.04],{c:'#77716a',a:.5,d:1.2});range(6,i=>at(chain(T(-.81,.45,-3+i*1.2),RY(-H)),()=>{const F=box('hull',[1.08,.72,.03],{c:pick([C.org,C.teal,C.cream,C.grey]),a:rr(.3,.6),b:.01,f:'xXyYZ'});rivets(F.Z,.05,.3,.012);on(F.Z,.38,0,0,()=>boxAt('metal',0,0,.03,[.03,.2,.03],{c:C.steel,b:.006}));}));
  solid(-.85,.1,0,2.8,-L/2,L/2);
  for(const[z,c]of[[-2.6,'#5ff0dc'],[1.2,'#ffb347'],[2.9,'#ff6f9a']])mug(-.5,.92,z,c);range(3,i=>at(T(-.45,.92,-1.6+i*.32),()=>{lathe('metal',[[0,0],[.12,0],[.13,.02],[.13,.26],[.1,.3],[.04,.31]],16,{c:pick([C.copper,C.steel]),a:.45});}));
});
// вывеска висит на кромке островка над стойкой
at(chain(T(5.76,3.52,-3.4),RY(-H)),()=>{boxAt('hull',0,0,-.02,[6.6,.98,.05],{c:C.black,a:.35,b:.01});for(const x of[-2.9,-1,1,2.9])for(const y of[-.55,.55])boxAt('metal',x,y*.7,-.06,[.05,.3,.08],{c:C.steel});at(T(0,0,.02),()=>decal('sign',6.4,.72,{mat:'sign'}));light('area',[0,-.02,.18],'#ff3f7d',58,{d:[0,-.25,1],sx:5.4,sy:.4});light('point',[-2.95,0,.25],'#2fe6d5',6,{r:.1});light('point',[2.95,0,.25],'#2fe6d5',6,{r:.1});});

// ═════════ мебель ═════════
function bench(w,c){ // диван из машины, лицом к +x
  boxAt('hull',0,.17,0,[.56,.28,w-.04],{c:pick([C.dark,C.grey,C.org]),a:.55,b:.015});at(T(.03,.4,0),()=>soft('leather',[.62,.22,w],.08,{c,a:.5}));range(2,i=>at(T(.04,.505,(i-.5)*w/3),()=>rod('leather',[-.26,0,0],[.3,0,0],.008,4,{c:'#1c1512',a:.5,d:.3})));
  at(chain(T(-.33,.82,0),RZ(.16)),()=>{soft('leather',[.2,.72,w],.08,{c,a:.5});boxAt('hull',-.12,-.05,0,[.05,.7,w-.06],{c:C.grey,a:.6,b:.01});for(const s of[-1,1])at(T(.0,.46,s*w/4),()=>soft('leather',[.13,.2,w*.28],.05,{c,a:.5}));});
  at(chain(T(.05,.514,w*.22),RX(-H),RZ(rr(-1,1))),()=>decal('tape',.26,.09));
  solid(-.45,.36,0,.46,-w/2,w/2);solid(-.5,-.22,0,1.2,-w/2,w/2);seat(.02,.5,-w/4,H);seat(.02,.5,w/4,H);
}
function crate(w,h,l,c=[1,.86,.7]){const t=.022;for(const[x,z,ry,L]of[[0,l/2,0,w],[0,-l/2,PI,w],[w/2,0,H,l],[-w/2,0,-H,l]])at(chain(T(x,h/2,z),RY(ry)),()=>{const n=Math.max(2,Math.round(h/.17));range(n,i=>boxAt('wood',0,-h/2+h*(i+.5)/n,-t/2-.004,[L-.02,h/n-.012,t],{c,b:.004,f:'xXyYZ'}));for(const s of[-1,1])boxAt('wood',s*(L/2-.045),0,.006,[.09,h,.022],{c:c.map(v=>v*.8),b:.004,f:'xXyYZ'});for(const s of[-1,1])for(const v of[-1,1])boxAt('metal',s*(L/2-.05),v*(h/2-.06),.02,[.1,.1,.006],{c:'#6d6761',a:.6,b:0});});at(T(0,h-.011,0),()=>range(Math.max(2,Math.round(w/.18)),i=>{const n=Math.max(2,Math.round(w/.18));boxAt('wood',-w/2+w*(i+.5)/n,0,0,[w/n-.01,t,l-.01],{c,b:.004,f:'xXzZY'});}));}
// кабинки у окна
[[-6,'#7d3324'],[-2,'#2c5f5b'],[2,'#8a5a26']].forEach(([x,c],i)=>at(T(x,0,-6.62),()=>{
  at(T(-1.2,0,0),()=>bench(1.75,c));at(chain(T(1.2,0,0),RY(PI)),()=>bench(1.75,i===1?'#7d3324':c));
  at(T(0,0,0),()=>{crate(.62,.66,.95);const F=boxAt('metal',0,.69,0,[.86,.035,1.45],{c:pick(['#8a8378','#6f7a7a','#8d7a5c']),a:.55,b:.01,d:1.6});rivets(F.Y,.04,.22,.011);solid(-.43,.43,0,.71,-.72,.72);});
  mug(-.2,.71,.3,'#ffb347');mug(.18,.71,-.32,pick(['#5ff0dc','#ff6f9a']));if(i!==1)bottle(.05,.71,.05,i,pick(['#46e0a0','#ff9a3c']),.8);
  if(i===1){at(chain(T(0,.712,.02),RX(-H)),()=>{range(5,k=>at(chain(T(-.14+k*.07,(k%2)*.05,.002+k*.001),RZ(-.4+k*.2)),()=>quad('plain',.06,.09,{c:k%2?'#c9b48a':'#a8432c',a:.7,d:.6})));});}
}));
// перегородки между кабинками: борта грузовика
for(const x of[-4,0])at(T(x,0,-6.75),()=>{const F=boxAt('hull',0,.68,0,[.07,1.36,1.6],{c:x?C.org:C.teal,a:.5,b:.02});rivets(F.X,.07,.25,.016);rivets(F.x,.07,.25,.016);solid(-.06,.06,0,1.36,-.8,.8);});
// столы из кабельных катушек
function reel(x,z,r=.62){at(T(x,0,z),()=>{for(const y of[.05,.7]){at(T(0,y,0),()=>{cyl('wood',r,.06,26,{c:[1,.88,.74],b:.012,d:1.4});at(T(0,y>.5?.062:.0,0),()=>{for(let i=0;i<6;i++)at(chain(RY(i*PI/3),T(r*.45,0,0)),()=>cyl('metal',.022,.012,6,{c:C.steel,b:0,d:.4}));at(RX(H),()=>at(T(0,0,-.002),()=>ring('metal',r-.01,.012,26,5,{c:'#6d6761',a:.6,d:.5})));});});}
  lathe('wood',[[.27,.11],[.27,.7]],18,{c:[.9,.75,.6]});range(4,k=>at(chain(T(0,.18+k*.085,0),RX(H)),()=>ring('cable',.31+(k%2)*.02,.036,22,6,{c:pick(['#26292b','#8a3a22','#2b5a57']),a:0,d:.6})));solid(-r*.8,r*.8,0,.76,-r*.8,r*.8);});}
function bucket(x,z,ry,c){at(chain(T(x,0,z),RY(ry)),()=>{cyl('metal',.21,.04,16,{c:'#6d6761',a:.6});cyl('hull',.06,.34,10,{c:C.dark,a:.5});boxAt('hull',0,.35,0,[.46,.05,.46],{c:C.dark,a:.5});at(T(.02,.43,0),()=>soft('leather',[.5,.14,.5],.06,{c}));for(const s of[-1,1])at(T(.02,.48,s*.23),()=>soft('leather',[.46,.12,.09],.04,{c}));at(chain(T(-.27,.8,0),RZ(.2)),()=>{soft('leather',[.13,.68,.48],.06,{c});for(const s of[-1,1])at(T(.06,-.04,s*.22),()=>soft('leather',[.13,.5,.09],.04,{c}));at(T(0,.42,0),()=>soft('leather',[.1,.17,.26],.045,{c}));});solid(-.36,.28,0,.46,-.26,.26);seat(.02,.52,0,H);});}
function drum(x,z,c,h=.88,lab){at(T(x,0,z),()=>{lathe('hull',[[0,.02],[.27,.02],[.29,0],[.29,h*.32],[.305,h*.34],[.29,h*.36],[.29,h*.65],[.305,h*.67],[.29,h*.69],[.29,h],[.27,h],[.265,h-.02],[0,h-.02]],22,{c,a:rr(.3,.6)});solid(-.27,.27,0,h,-.27,.27);if(lab)K.light;});}
reel(-5.2,-2);bucket(-6.4,-2.2,.15,'#7d3324');bucket(-4.1,-2.6,PI-.5,'#2c5f5b');drum(-5.1,-.75,C.org,.5);
reel(-.6,-2.7,.7);bucket(-1.9,-2.7,0,'#8a5a26');bucket(.65,-2.3,PI+.3,'#4a3226');bucket(-.7,-1.35,H,'#7d3324');
reel(3.6,-1.2);bucket(2.4,-1.0,-.2,'#2c5f5b');bucket(4.7,-1.7,PI-.4,'#7d3324');drum(3.7,-.05,C.teal,.5);
reel(-6.35,1.35,.55);drum(-6.15,.4,C.yel,.5);drum(-5.5,1.9,C.org,.5);
for(const[x,z,y,c]of[[-5.4,-2.2,.77,'#ffb347'],[-4.95,-1.8,.77,'#ff6f9a'],[-.4,-2.9,.77,'#5ff0dc'],[-.95,-2.6,.77,'#ffb347'],[3.8,-1.35,.77,'#ffb347'],[-6.2,1.55,.77,'#ffb347']])mug(x,y,z,c);
bottle(-5.15,.77,-2.25,2,'#46e0a0',.8);bottle(-.55,.77,-2.45,0,'#ff9a3c',.8);bottle(-.3,.77,-2.55,4,'#b06cff',.7);bottle(3.45,.77,-1.05,1,'#3fd0ff',.8);bottle(-6.55,.77,1.2,3,'#ff5c84',.7);bottle(-3.62,.035,-1.6,0,'#ff9a3c',.25,RZ(H));
at(T(3.75,.765,-.95),()=>range(3,i=>boxAt('plain',i*.05-.03,.012+i*.001,i%2*.05,[.022,.022,.022],{c:'#d9cfb8',a:.4,b:.003})));

// ─── музыкальный автомат: генератор, приборка и духовая труба ───
at(T(10.2,LOW.y,8.64),()=>{K.marks.juke=K.world(0,1.1,.3);
  const arch=(r,y,b=0)=>{const P=[[-r,b]];for(let i=0;i<=14;i++){const a=PI-i*PI/14;P.push([Math.cos(a)*r,y+Math.sin(a)*r]);}P.push([r,b]);return P;};
  at(T(0,0,0),()=>extrude('hull',arch(.52,1.2),.5,{c:C.teal,a:.38}));at(T(0,0,.26),()=>extrude('hull',arch(.43,1.2,.12),.05,{c:C.black,a:.3}));
  for(const[r,c]of[[.475,'#ff5c84'],[.445,'#ffb347'],[.415,'#4ff0dc']]){const P=arch(r,1.2,.62).map(p=>[p[0],p[1],.29]);tube('glowJ',P,.0125,7,{c,a:.62});}
  boxAt('metal',0,.42,.285,[.7,.5,.03],{c:'#6b665f',a:.55});range(9,i=>boxAt('plain',0,.23+i*.047,.302,[.6,.014,.008],{c:'#0d0d0d',b:0,d:.3}));for(const s of[-1,1])at(chain(T(s*.17,.42,.3),RX(H)),()=>lathe('plain',[[0,.0],[.05,.02],[.12,.035],[.135,.02]],18,{c:'#141414',a:.6}));
  range(14,i=>boxAt('glowQ',-.29+i*.0446,1.0,.3,[.03,.3,.012],{c:i<5?'#4ff0dc':i<10?'#ffb347':'#ff5c84',a:.5,b:0,d:.4}));at(T(0,.76,.3),()=>decal('dash',.62,.13));
  at(chain(T(0,1.38,.3),RX(H)),()=>{cyl('plain',.2,.012,28,{c:'#101012',a:.25});at(T(0,.012,0),()=>cyl('hull',.06,.004,16,{c:C.org,a:.2}));});for(const s of[-1,1]){boxAt('metal',s*.56,.75,0,[.08,1.2,.3],{c:C.brass,a:.4,b:.02});at(T(s*.56,1.36,0),()=>cyl('metal',.05,.14,10,{c:C.brass}));}
  at(T(.1,1.74,-.05),()=>{pipe('metal',[[0,-.1,0],[0,.2,0],[-.25,.42,.12]],.045,{c:C.brass,a:.35});along([-.25,.42,.12],[-.8,.45,.45],()=>lathe('metal',[[.045,0],[.07,.12],[.13,.24],[.24,.32],[.235,.325],[.12,.25],[.04,.05]],22,{c:C.brass,a:.35}));});
  light('point',[0,1.0,.75],'#ff8a6a',16,{r:.25});solid(-.62,.62,0,1.7,-.3,.32);
});

// ─── дартс ───
at(wall.W(-11.93,1.73,-5),()=>{boxAt('wood',0,0,.02,[1.3,1.3,.05],{c:[.8,.66,.52]});at(T(0,0,.09),()=>ring('plain',.3,.075,28,10,{c:C.rub,a:.85}));range(28,i=>at(chain(RZ(i*2*PI/28),T(.372,0,.09)),()=>box('plain',[.02,.03,.12],{c:C.rub,a:.85,b:0,d:.3})));at(T(0,0,.085),()=>decal('darts',.5,.5));
  for(const[x,y,c]of[[.03,.09,C.red],[-.05,.02,C.teal],[.11,-.06,C.yel]])along([x,y,.09],[x*.4,.1,1],()=>{cyl('metal',.0035,.09,5,{c:C.steel,b:0,d:.3});at(T(0,.04,0),()=>cyl('metal',.007,.05,6,{c:C.brass,b:0,d:.3}));at(T(0,.115,0),()=>range(2,k=>at(RY(k*H),()=>boxAt('plain',0,0,0,[.035,.05,.001],{c,b:0,d:.3,a:.5}))));});
  at(T(1.05,.05,.03),()=>decal('score',.62,.83));});
cage(-11.9,2.75,-5,H,'#ffcf96',26);

// ─── стойка с оружием ───
at(wall.W(-11.92,1.62,-2.2),()=>{const F=boxAt('hull',0,0,.03,[2.3,1.5,.06],{c:C.dark,a:.4,b:.015});rivets(F.Z,.06,.24,.017);
  for(const y of[-.42,.38])boxAt('wood',0,y,.09,[2.1,.09,.07],{c:[.7,.55,.42]});at(T(0,.66,.065),()=>decal('stripe',2.1,.1));
  boxAt('hull',0,.83,.16,[1.7,.05,.14],{c:C.yel,a:.3});boxAt('glow',0,.8,.17,[1.6,.02,.07],{c:'#ffe0b0',a:.6,b:0});light('area',[0,.78,.2],'#ffdcae',34,{d:[0,-1,-.35],sx:1.6,sy:.08});
  const gun=(y,f)=>at(T(0,y,.17),f),st={c:C.steel,a:.4},dk={c:'#3b3f42',a:.45},wd={c:[.8,.55,.36]};
  gun(.42,()=>{rod('metal',[-.95,0,0],[.75,0,0],.018,8,st);at(chain(T(.75,0,0),RZ(-H)),()=>lathe('metal',[[.05,0],[.03,.06],[0,.26]],6,st));for(const s of[-1,1])rod('metal',[.8,0,0],[.68,s*.1,0],.01,5,st);range(5,i=>at(chain(T(-.55+i*.02,0,0),RY(H)),()=>ring('cable',.03,.008,10,5,{c:'#8a6a3a',a:0,d:.4})));}); // гарпун
  gun(.18,()=>{boxAt('hull',-.05,0,0,[.5,.13,.06],{c:C.org,a:.35});rod('metal',[.2,.025,0],[.85,.025,0],.022,8,dk);rod('metal',[.2,-.025,0],[.72,-.025,0],.016,8,st);at(chain(T(-.52,-.05,0),RZ(.22)),()=>box('wood',[.5,.11,.045],wd));at(chain(T(-.13,-.12,0),RZ(.3)),()=>box('wood',[.06,.17,.04],wd));boxAt('glow',.05,.075,0,[.2,.018,.03],{c:'#4ff0dc',a:.4,b:0});}); // самострел с энергоячейкой
  gun(-.06,()=>{rod('metal',[-.8,0,0],[.35,0,0],.02,8,{c:C.red,a:.3});at(T(.5,0,0),()=>extrude('metal',[[-.2,-.05],[.05,-.12],[.2,-.12],[.2,-.045],[.08,-.03],[.08,.03],[.2,.045],[.2,.12],[.05,.12],[-.2,.05]],.035,st));}); // ключ-дубина
  gun(-.3,()=>{boxAt('metal',-.1,0,0,[.62,.1,.07],dk);range(3,i=>{const a=i*2.09;rod('metal',[.2,.025+Math.cos(a)*.028,Math.sin(a)*.028],[.8,.025+Math.cos(a)*.028,Math.sin(a)*.028],.014,7,st);});at(T(.5,.025,0),()=>at(RZ(H),()=>cyl('metal',.05,.03,12,{c:C.brass})));at(T(-.05,-.12,0),()=>at(RX(H),()=>at(T(0,-.04,0),()=>cyl('hull',.09,.08,16,{c:C.yel,a:.4}))));at(chain(T(-.52,-.03,0),RZ(.15)),()=>box('wood',[.32,.1,.045],wd));}); // трёхстволка
  gun(-.56,()=>{rod('wood',[-.8,0,0],[.5,0,0],.02,8,wd);at(T(.62,0,.0),()=>{const P=[];for(let i=0;i<32;i++){const r=i%2?.17:.2,a=i*PI/16;P.push([Math.cos(a)*r,Math.sin(a)*r]);}extrude('metal',P,.012,{c:'#7d776f',a:.55});at(T(0,0,.006),()=>cyl('metal',.03,.02,8,{c:C.brass}));});}); // топор из циркулярной пилы
  solid(-1.15,1.15,-1.62,.8,-.1,.2);});

// ═════════ граффити, плакаты, мелочи на стенах ═════════
at(wall.W(-11.84,3.28,4.2),()=>decal('bar',1.6,.75));
at(wall.S(9.9,1.75,7.84),()=>decal('wanted',.62,.83));at(wall.S(11.2,1.95,7.84),()=>at(RZ(.06),()=>decal('band',.62,.83)));at(wall.E(11.84,3.3,4.4),()=>decal('debt',2.1,.7));
at(wall.W(-11.84,5.0,-6.15),()=>decal('pipes',2.1,.53));at(wall.W(-11.84,5.74,4.9),()=>decal('shake',1.64,.41));at(wall.E(11.84,4.72,3.3),()=>decal('zyuzya',1.5,.56));at(wall.E(11.84,5.1,1.9),()=>decal('heart',.7,.7));at(wall.W(-11.84,4.9,5.9),()=>decal('cat',.8,.8));at(wall.N(-10.2,1.5,-7.84),()=>decal('tally',.7,.7));at(wall.N(10.2,1.9,-7.84),()=>decal('emblem',1.1,1.1));
at(wall.S(9.95,3.0,7.85),()=>{});at(chain(T(9.4,.004,6.6),RX(-H)),()=>decal('arrow',.35,1.0));
// щитки, баллоны, огнетушитель
function fuse(x,y,ry,z){at(chain(T(x,y,z),RY(ry)),()=>{const F=boxAt('hull',0,0,.08,[.6,.8,.16],{c:C.grey,a:.4});on(F.Z,0,.12,0,()=>decal('dash',.46,.24));range(6,i=>on(F.Z,-.2+i*.08,-.12,0,()=>boxAt(i%2?'glowK':'glow',0,0,.006,[.022,.022,.012],{c:pick(['#ff4a3a','#55ff8a','#ffb347']),a:.5,b:0})));on(F.Z,.0,-.27,0,()=>{boxAt('hull',0,0,.02,[.12,.12,.03],{c:C.red});boxAt('metal',0,.05,.05,[.03,.12,.03],{c:C.steel});});range(5,i=>hang([-.2+i*.1,.4,.08],[-.5+i*.3,1.4+R()*.5,.04],-.12,.013,{c:pick(['#26292b','#6b2a20','#7a6322'])}));});}
fuse(-11.9,1.5,H,6.85);fuse(11.9,1.55,-H,3.25);fuse(10.6,1.5,PI,7.9);
function gas(x,z,c){at(T(x,0,z),()=>{lathe('hull',[[0,0],[.115,0],[.12,.02],[.12,1.05],[.1,1.17],[.045,1.25],[.045,1.3]],16,{c,a:.4});at(T(0,1.3,0),()=>cyl('metal',.03,.09,8,{c:C.brass}));});}
drum(10.9,-7.2,C.yel);drum(10.2,-7.25,C.teal);at(T(9.9,0,4.0),()=>{});
for(const[x,z]of[[-8.6,-7.2]])at(T(x,0,z),()=>{gas(.9,.05,C.red);});
at(T(6.35,0,-6.9),()=>{range(3,i=>at(T(i%2*.5,i>1?.52:0,0),()=>{lathe('metal',[[0,0],[.2,0],[.22,.03],[.22,.45],[.2,.5],[.08,.5],[.08,.47],[0,.47]],18,{c:pick([C.steel,'#8a8f92']),a:.5});at(T(0,.18,0),()=>at(RX(H),()=>{}));}));solid(-.24,.74,0,1,-.24,.24);});

// ═════════ коридор ═════════
at(T(0,0,0),()=>{const x0=-22,x1=-12.05,L=x1-x0;floor(x0,x1,2.8,5.6,{d:1.2});boxAt('tread',-12.03,-.016,4.2,[.3,.04,2.84],{b:.004,f:'Y'});
  at(wall.N(x0,0,2.8),()=>panels(L,2.8,[[2.3,0,3.8,2.25]],{mx:2}));at(wall.S(x1,0,5.6),()=>panels(L,2.8,[[4.15,0,5.9,2.3]],{mx:2}));at(chain(T(x0,2.8,2.8),RX(H)),()=>panels(L,2.8,[],{pal:[C.dark,C.grey],d:.7}));
  for(let i=0;i<=5;i++){const x=x0+.15+i*(L-.3)/5;at(chain(T(x,0,4.2),RY(-H)),()=>{const a=1.4,b=1.12;extrude('hull',[[-a,0],[-a,2.8],[a,2.8],[a,0],[b,0],[b,2.1],[.75,2.5],[-.75,2.5],[-b,2.1],[-b,0]],.22,{c:i%2?C.org:C.dark,a:.45});for(const s of[-1,1])at(T(s*(b-.005),1.05,0),()=>{const F=box('hull',[.03,2.1,.3],{c:i%2?C.org:C.dark,a:.4});range(7,k=>{rivet(s>0?F.x:F.X,.1,-.9+k*.3,.02);rivet(s>0?F.x:F.X,-.1,-.9+k*.3,.02);});});});for(const s of[-1,1])solid(x-.13,x+.13,0,2.8,s>0?5.3:2.8,s>0?5.6:3.1);}
  pipe('hull',[[x0,2.55,3.15],[x1,2.55,3.15]],.1,{c:C.teal,a:.4,fl:2});pipe('hull',[[x0,2.6,3.4],[x1,2.6,3.4]],.055,{c:C.org,a:.5});pipe('hull',[[x0,2.5,5.3],[x1,2.5,5.3]],.14,{c:C.org,a:.45,fl:2.2});range(5,i=>hang([x0,2.68,4.0+i*.1],[x1,2.68,4.0+i*.1],.04,.02,{n:10,c:pick(['#26292b','#6b2a20','#2b5a57'])}));
  range(3,i=>{const x=-20.2+i*2.95,b=i===1;at(T(x,2.7,4.2),()=>{boxAt('hull',0,.03,0,[.9,.07,.24],{c:C.dark,a:.4});boxAt(b?'glowB':'glow',0,-.02,0,[.8,.04,.13],{c:b?'#ffd9a0':'#bfe9ff',a:.62,b:.01});light('area',[0,-.06,0],b?'#ffcf94':'#a5dcff',24,{d:[0,-1,0],sx:.8,sy:.14,g:b?'B':'A'});});});
  at(wall.E(x0,0,0),()=>{});at(wall.W(x0,0,5.6),()=>{panels(2.8,2.8,[[.45,0,2.35,2.6]]);});
  at(wall.N(-17.02,1.55,2.93),()=>decal('bar',1.2,.6));at(wall.S(-15.1,1.55,5.47),()=>decal('play',1.55,.465));at(wall.S(-18.95,1.5,5.47),()=>decal('cat',.7,.7));at(wall.N(-20.88,1.5,2.93),()=>decal('num7',.8,.8));
  solid(x0,-19.7,0,3,2.5,2.8);solid(-18.2,x1,0,3,2.5,2.8);solid(-19.7,-18.2,2.25,3,2.5,2.8);solid(x0,-17.95,0,3,5.6,5.95);solid(-16.2,x1,0,3,5.6,5.95);solid(-17.95,-16.2,2.3,3,5.6,5.95);solid(x0-.4,x0+.02,0,3,2.6,3.25);solid(x0-.4,x0+.02,0,3,5.15,5.8);solid(x0-.4,x0+.02,2.6,3,3.2,5.2);
  // рама прохода в зал
  at(chain(T(-11.9,0,4.2),RY(H)),()=>{for(const s of[-1,1]){const F=boxAt('hull',s*1.52,1.45,0,[.26,2.9,.5],{c:C.yel,a:.42,b:.025});rivets(F.Z,.05,.24,.022);at(T(s*1.52,1.3,.255),()=>at(RZ(H),()=>decal('stripe',2.4,.17)));}const G=boxAt('hull',0,2.93,0,[3.3,.26,.5],{c:C.yel,a:.42,b:.025});rivets(G.Z,.05,.24,.022);at(T(0,2.93,.255),()=>decal('stripe',2.9,.15));});
  at(T(-13,0,3.1),()=>{});drum(-12.9,3.32,C.teal,.88);
  puff(-17.5,2.4,5.2,[0,-.6,-.4],{k:.6});});

// ─── пар ───
puff(-9.4,2.2,-7,[.5,.2,1],{k:.55});puff(7.8,6.8,4.7,[0,-1,0],{k:1});puff(-3.2,6.7,-4.9,[0,-1,.3],{k:1});puff(9,2.3,7.2,[-.6,.2,-1],{k:.5});puff(8.1,.6,1.7,[0,.7,.6],{k:.35});

// ─── корабль, что иногда пролетает за окном ───
K.group('ship',()=>{boxAt('hull',0,0,0,[7,1.5,2],{c:C.grey,a:.4});boxAt('hull',2.6,.9,0,[1.7,.8,1.4],{c:C.org,a:.3});boxAt('hull',-1.6,-.2,2.0,[3.4,1,1.7],{c:C.teal,a:.4});boxAt('hull',-1.2,-.3,-1.9,[2.6,1.1,1.5],{c:C.yel,a:.4});boxAt('hull',4.2,-.1,0,[2,.9,1.1],{c:C.dark,a:.4});for(const z of[-1.9,0,2])at(chain(T(-3.4,0,z),RZ(H)),()=>{lathe('metal',[[.35,0],[.4,.5],[.65,1.2],[.6,1.2],[.3,.4]],14,{c:C.steel});at(T(0,.9,0),()=>lathe('glow',[[.5,.0],[0,.01]],14,{c:'#7fd8ff',a:1}));});range(9,i=>boxAt('glow',-2.5+i*.62,.25,1.01,[.2,.14,.02],{c:'#ffd9a0',a:.55,b:0}));rod('metal',[2.4,1.3,0],[2.2,2.6,0],.04,5,{c:C.steel});boxAt('glow',2.2,2.6,0,[.12,.12,.12],{c:'#ff4a2a',a:.8,b:0});});

// ─── стены для столкновений ───
solid(-12.4,-12,0,3.5,-8,1.05);solid(-12.4,-12,0,3.5,2.25,2.8);solid(-12.4,-12,2.25,3.5,1.05,2.25);solid(-12.4,-12,3.5,8,-8,-4.75);solid(-12.4,-12,3.5,8,-3.65,-1.75);solid(-12.4,-12,3.5,8,2.1,2.8);solid(-12.4,-12,3.5,3.8,-1.75,2.1);solid(-12.4,-12,6.3,8,-1.75,2.1);solid(-12.4,-12,5.9,8,-4.75,-3.65);solid(-12.4,-12,LOW.y-.1,8,5.6,8);solid(-12.4,-12,2.8,8,2.8,5.6);solid(12,12.4,0,8,-8,-4.9);solid(12,12.4,0,8,-3.3,5);solid(12,12.4,0,3.8,-4.9,-3.3);solid(12,12.4,6,8,-4.9,-3.3);solid(12,12.4,0,8,6.9,8);solid(12,12.4,2.6,8,5,6.9);solid(-12,12,0,8,-8.4,-7.75);solid(-12.05,-11.55,LOW.y-.1,8,7.85,8.3);solid(-11.55,8.4,5.9,8,7.85,8.3);solid(8.4,12,LOW.y-.1,8,7.85,8.3);
const Q={C,panels,wall,cage,mug,crate,lamp,floor,drum};details(K,Q);K.clean=.42;rooms(K,Q);cabin(K,Q);doorParts(K,Q);casino(K,Q);Object.assign(Q,{grateFloor,rail,stairs,garland,steps,neonRail});const late=wing(K,Q);furnish(K,Q);quarters(K,Q);K.at(chain(T(-10.45,0,10.15),RY(PI)),()=>arena(K,Q));hangar(K,Q);market(K,Q);homeParts(K,Q);sellers(K,robot);cars(K,Q);cafe(K,Q);studio(K,Q);bridge(K,Q);bridgeParts(K,Q);robot(K,'rk_',{a:'#3f7f78',b:'#c8684a',trim:'#c9983e',eye:'#ffd27a'});robot(K,'rf_',{a:'#8a2c40',b:'#2c6f6a',trim:'#c9983e',eye:'#ff6a86'});K.seats.push(...late);robot(K,'rt_',{a:'#c07a2a',b:'#3f706a',trim:'#b9b2a4',eye:'#ffb45a'});robot(K,'re_',{a:'#22284a',b:'#c98a3a',trim:'#d9a441',eye:'#ffc46a'});decks(K,Q);lair(K,Q);K.seats.push(...Q.tail);{let N;K.fork(7300,()=>{N=nook(K,Q);});K.seats.push(...N);} // места, добавленные позже: в конце, чтобы номера остальных не сдвинулись
// запас за наружными стенами каюты: в угол у окна не протиснуться
solid(-20,-18.7,3.6,7,-8.4,-2.98);solid(-20,-12.3,3.6,7,-8.6,-7.65);solid(-18.75,-12.4,3.6,7,-2.98,-2.72);
K.marks.spawn=[[-19.6,0,4.35,H],[-19.6,0,3.9,H]];
// ворота арены (gate.js): столбы, помост ниже шага
{const[x,z]=K.marks.pitgate=[1.0,3.85];for(const q of[-1,1])K.col.push([x,+(z+q*1.55).toFixed(3),.20,.21,0,0,3.9]);K.col.push([x,z,1.2,1.2,0,0,.08]);}
lines(K);return mood(K);
}
