// Планировка: зал 24 x 24 x 11 м (x −12..12, z −16..8), окно на севере (z=−16), круглый бар посередине (hall-map.js),
// коридор на западе, клуб на юге. Всё собрано из «деталей» kit.js.
import {kit,chain,T,RX,RY,RZ,DECALS} from './kit.js';import {details} from './details.js';import {cars} from './cars.js';import {homeParts} from './home-map.js';import {rooms,doorParts,nook} from './rooms.js';import {cabin} from './cabin.js';import {casino} from './casino-map.js';import {wing} from './wing.js';import {quarters,furnish} from './quarters.js';import {arena} from './arena.js';import {lair,hangar} from './hangar.js';import {market} from './market.js';import {cafe} from './cafe-map.js';import {studio} from './studio-map.js';import {bridge,bridgeParts} from './bridge-map.js';import {decks} from './decks.js';
const PI=Math.PI,H=PI/2;
import {C,panelsOf,wall} from './panels.js';
import {LOW} from './zones.js';import {mood} from './mood.js';import {lines} from './neon.js';import * as hall from './hall-map.js';import {HALL} from './hallplan.js';
export function build(){
const K=kit(20260),{at,box,boxAt,quad,soft,lathe,cyl,tube,pipe,along,rod,hang,ring,extrude,on,rivet,rivets,decal,decalOn,light,solid,seat,bottle,puff,pick,rr,R,grid}=K;K.clean=.72;
const range=(n,f)=>{for(let i=0;i<n;i++)f(i);};

const panels=panelsOf(K);

for(let i=0;i<36;i++)K.seats.push(null); // места 0..35 главного зала: мебель ставится в удобном порядке, а номера остаются прежними (K.slot)
hall.shell(K,{C,panels,wall});

// ─── огромное окно ───
at(T(0,0,HALL.north-.3),()=>{
  const F=boxAt('hull',0,.85,.12,[16.2,.36,1.1],{c:C.org,a:.45,b:.03});rivets(F.Z,.07,.36,.026);boxAt('hull',0,5.95,.12,[16.2,.36,1.1],{c:C.org,a:.45,b:.03});
  for(const x of[-8,-4,0,4,8]){const G=boxAt('hull',x,3.4,.05,[.62,4.8,.9],{c:C.org,a:.4,b:.03});if(G.Z){for(const s of[-1,1])range(15,i=>rivet(G.Z,s*.24,-2.1+i*.3,.026));}}
  for(const x of[-6,-2,2,6]){const G=boxAt('hull',x,4.35,.02,[3.5,.24,.6],{c:C.dark,a:.4,b:.025});rivets(G.Z,.05,.28,.02);
    for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])at(T(x+a*1.7,b<0?1.02:5.78,0),()=>extrude('hull',[[0,0],[-a*.62,0],[-a*.5,-b*.14],[-a*.14,-b*.5],[0,-b*.62]],.42,{c:C.yel,a:.55,d:.8}));
    at(T(x,5.0,.2),()=>rod('metal',[-1.7,-.62,0],[1.7,.62,0],.02,6,{c:C.steel,a:.5}));}
  at(T(-2,.86,.68),()=>decal('stripe',4,.22,{rep:[0,1]}));at(T(2,.86,.68),()=>decal('stripe',4,.22));
});
K.free(()=>K.group('pane',()=>{at(T(0,3.4,HALL.north-.25),()=>quad('pane',16,4.8,{}));}));
light('area',[0,3.4,HALL.north-.45],'#b98cff',420,{d:[0,-.12,1],sx:15,sy:4.4});light('area',[4.5,2.6,HALL.north-.42],'#ff9a5a',200,{d:[-.1,-.1,1],sx:6,sy:2.4});

// ─── пол: рифлёные плиты и решётка над кабель-каналом ───
function floor(x0,x1,z0,z1,o={}){
  let rust=0;const nx=Math.max(1,Math.round((x1-x0)/2)),nz=Math.max(1,Math.round((z1-z0)/2));
  at(T((x0+x1)/2,-.03,(z0+z1)/2),()=>at(RX(-H),()=>quad('hull',x1-x0,z1-z0,{c:'#151413',a:1,d:.15})));
  range(nx,i=>range(nz,j=>{const w=(x1-x0)/nx,l=(z1-z0)/nz,x=x0+w*(i+.5),z=z0+l*(j+.5);if(o.skip&&o.skip(x,z))return;const v=rr(.78,1.05);if(o.wood){boxAt('wood',x,-.02,z,[w-.008,.04,l-.008],{b:.004,f:'Y',c:o.wood.map(q=>q*v),d:o.d||1.5});return;}boxAt('tread',x,-.02,z,[w-.012,.04,l-.012],{b:.008,f:'Y',c:(o.c||[1,1,1]).map((q,i)=>q*(R()<2?1:1)*v*(rust=i?rust:R()<.12?1:0,rust?[1,.72,.5][i]:[1,.98,.95][i])),a:.4,d:o.d||1.5});}));
}
const pit=(x,z)=>x>-10&&x<-4&&z>3&&z<5.4;
const GX=3.1,GZ=3.75; // решётка идёт от стены до стены; справа от GX её северный край огибает лестницу на второй этаж
floor(-12,12,HALL.north,3,{skip:(x,z)=>Math.hypot(Math.abs(x)+1,Math.abs(z-HALL.z)+1)<HALL.gal||Math.abs(x)-z>HALL.cut+1.6,c:[.72,.66,.70]});hall.floorRing(K);floor(GX,LOW.x1,3,GZ);floor(LOW.x1,12,3,8);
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
for(const z of[3,6.4])for(const s of[-1,1])at(chain(T(s*12,Y-.18,z),RY(s>0?PI:0)),()=>extrude('hull',[[0,0],[1.5,0],[1.4,-.12],[.12,-1.1],[0,-1.1]],.07,{c:C.org,a:.5,d:.7}));
// лестница: начало координат внизу, подъём 5.4 м вдоль −x
function stairs(o={}){const n=o.n||19,x0=0,x1=-(o.l||5.4),z=0,w=1.24,Y=o.h||3.8,sl=Math.hypot(x1,Y);for(let i=0;i<n;i++){const y=Y*(i+1)/n-.02,x=x0+(x1-x0)*(i+.5)/n;if(i<n-1){at(chain(T(x,y,z),RX(-H)),()=>grid('grate',1,1,(s,t)=>({p:[(s-.5)*.3,(t-.5)*w,0],n:[0,0,1],u:s*.3,v:t*w}),.3,w,{c:'#8c8a86',a:.6,d:1.2}));boxAt('hull',x+.15,y-.015,z,[.03,.05,w],{c:C.yel,a:.55,b:.006,d:.8});}}
 const a=Math.atan2(Y,x0-x1);for(const s of[-1,1]){at(chain(T((x0+x1)/2,Y/2-.06,z+s*(w/2+.03)),RZ(-a)),()=>{const F=box('hull',[sl+.15,.26,.05],{c:o.c||C.teal,a:.45,b:.01});for(const f of['Z','z'])range(Math.floor(sl/.365),i=>rivet(F[f],-sl/2+.2+i*.36,.06,.018));});
   const zz=z+s*(w/2+.03);range(5,i=>{const t=i/4,x=x0+(x1-x0)*t,y=Y*t;rod('hull',[x,y-.05,zz],[x,y+1.02,zz],.022,6,{c:C.yel,a:.45});});rod('hull',[x0+.1,.96,zz],[x1,Y+1.02,zz],.026,8,{c:C.yel,a:.45});rod('hull',[x0,.5,zz],[x1,Y+.5,zz],.016,6,{c:C.yel,a:.45});}
}
// вертикальная лестница у восточных мостков
{const x=9.86;for(const z of[6.36,6.84])rod('hull',[x,0,z],[x,Y+1.12,z],.032,8,{c:C.yel,a:.2});range(15,i=>rod('hull',[x,.28+i*.27,6.36],[x,.28+i*.27,6.84],.021,6,{c:C.yel,a:.35}));K.marks.ladder={x,z:6.6,y:Y};for(const z of[6.36,6.84])range(2,i=>rod('hull',[x,1.5+i*1.9,z],[10,1.5+i*1.9,z],.014,5,{c:C.dark}));}

// ═════════ потолок ═════════
hall.gallery(K,{C,rail,stairs,grateFloor});
pipe('hull',[[-11.7,8.6,5.9],[-11.7,-.36,5.95]],.13,{c:C.org,a:.5,fl:1.5});pipe('hull',[[9.0,10.9,7.5],[9.0,.02,7.5]],.2,{c:C.teal,a:.45,seg:12,fl:1.8});
const valve=(x,y,z,ry,c)=>at(chain(T(x,y,z),RY(ry)),()=>{rod('metal',[0,0,0],[0,0,.18],.016,6,{c:C.steel});at(T(0,0,.18),()=>{ring('hull',.11,.013,16,6,{c,a:.35});for(const a of[0,2.09,4.19])rod('hull',[0,0,0],[Math.cos(a)*.11,Math.sin(a)*.11,0],.008,5,{c,a:.35});});});
valve(9,1.3,7.3,PI,C.red);
K.marks.fans=[];
K.group('fan',()=>{cyl('metal',.17,.2,14,{c:C.steel,a:.5});for(let i=0;i<5;i++)at(chain(RY(i*2*PI/5),T(.68,.1,0),RX(H-.42)),()=>extrude('hull',[[-.55,-.09],[.52,-.2],[.58,.1],[-.55,.09]].map(p=>[p[0],p[1]]),.02,{c:i===2?C.org:C.cream,a:.5}));});
// висячие кабели
range(16,i=>{const a=i*.3927+rr(-.1,.1),r=rr(3.2,6.2),b=a+rr(-.5,.5),q=rr(8,9.6),p=(a,r)=>[Math.cos(a)*r,10.85,HALL.z+Math.sin(a)*r];hang(p(a,r),p(b,q),rr(.3,1.0),rr(.012,.03),{sw:.5,c:pick(['#26292b','#1c1d1f','#6b2a20','#2b3a57','#4a2a52'])});});
// гирлянды вдоль моста и над кабинками
function garland(a,b,sag,n){const P=hang(a,b,sag,.008,{n:n*2,c:'#1c1d1f'});for(let i=1;i<P.length;i+=2){const p=P[i],c=pick(['#ffb45a','#ffb45a','#ff7a4a','#5ff0dc','#ff6f9a']);at(T(p[0],p[1]-.07,p[2]),()=>{lathe('glow',[[0,-.035],[.022,-.02],[.026,0],[.012,.03]],6,{c,a:.5,d:.4});boxAt('plain',0,.045,0,[.02,.035,.02],{c:'#222222',b:0,d:.4});});if(i%6===3)light('point',[p[0],p[1]-.12,p[2]],c,3.2,{r:.03});}}
{const g=(a,b,y=6.2)=>{const p=[Math.cos(a)*11,Math.sin(a)*11+HALL.z],q=[Math.cos(b)*11,Math.sin(b)*11+HALL.z];garland([p[0],y,p[1]],[q[0],y,q[1]],.5,8);};g(3.55,4.05);g(4.3,4.71);g(4.71,5.12);g(5.38,5.85);}

// мягкая подсветка без видимого источника: объём потолка и пола
light('area',[0,9.9,HALL.z],'#a04cff',310,{d:[0,-1,0],sx:17,sy:17,mood:1});light('area',[0,9.8,HALL.z],'#ff9a80',48,{d:[0,-1,0],sx:15,sy:15,mood:1});light('area',[0,6.3,HALL.z],'#8a4cff',120,{d:[0,1,0],sx:12,sy:12,mood:1});for(const s of[-1,1])light('area',[s*9.7,8.6,-1],'#a04cff',62,{d:[0,-1,0],sx:3.4,sy:12,mood:1});
// фиолетовая заливка стен холла: снизу под балконом и на втором этаже
range(8,i=>{const a=(22.5+i*45)*PI/180,c=Math.cos(a),s=Math.sin(a),o={d:[c,-.12,s],u:[-s,0,c],sx:5,sy:.5,mood:1,sat:1};if(i<1||i>2)light('area',[c*9,3.15,HALL.z+s*9],'#a04cff',34,o);light('area',[c*8.2,6.25,HALL.z+s*8.2],i%2?'#b04cff':'#8a48ff',46,{...o,d:[c,.1,s],sx:5.5});});light('area',[-11,3.3,1],'#ffcfa0',30,{d:[1,-.2,0],u:[0,0,1],sx:8,sy:.6});light('area',[-17,2.35,4.2],'#ffd9b0',30,{d:[0,-1,0],sx:9,sy:1.2});
// ═════════ светильники ═════════
function cage(x,y,z,ry,c,w,o={}){at(chain(T(x,y,z),RY(ry)),()=>{boxAt('hull',0,0,.03,[.2,.3,.06],{c:C.dark,a:.5});at(T(0,0,.06),()=>at(chain(T(0,-.1,.07)),()=>{cyl(o.b?'glowB':'glow',.052,.2,10,{c,a:.72,b:.02});for(const a of[0,1.05,2.1,3.14,4.2,5.2])rod('metal',[Math.cos(a)*.075,-.02,Math.sin(a)*.075],[Math.cos(a)*.075,.22,Math.sin(a)*.075],.005,4,{c:C.steel,d:.3});for(const v of[0,.1,.2])at(chain(T(0,v,0),RX(H)),()=>ring('metal',.075,.005,12,4,{c:C.steel,d:.3}));}));light('point',[0,0,.3],c,w,{r:.06,g:o.b?'B':'A'});});}
cage(-11.94,2.55,-7.3,H,'#ffb268',22,{b:1});cage(-11.9,5.6,-5.6,H,'#ff8a42',34);cage(-11.9,5.6,3.4,H,'#ff8a42',34);cage(11.9,5.6,-2.7,-H,'#ff8a42',30);cage(11.9,5.6,3.6,-H,'#ff8a42',34);
cage(10.25,3.0,7.92,PI,'#ffb268',26);cage(11.94,2.7,4.4,-H,'#ffb268',30);
// подвесные лампы (сами лампы качаются, их свет запечён)
K.marks.lamps=[];K.marks.maps=[];K.marks.screens=[];const lamp=(x,y,z,top,c,w,s=1)=>{K.marks.lamps.push({x,y,z,top,c,s});light('spot',[x,y-.05,z],c,w,{d:[0,-1,0],an:1.5,r:.07});light('point',[x,y-.12,z],c,w*.05,{r:.05});};
for(const x of[-6,-2,2])lamp(x,2.15,-14.65,3.5,x===-2?'#ff7f9e':'#ffb562',46,.75);
K.group('lamp',()=>{lathe('hull',[[.05,.2],[.07,.12],[.26,-.02],[.27,-.05],[.255,-.05],[.06,.1]],20,{c:C.teal,a:.4});cyl('metal',.05,.1,10,{c:C.brass});at(T(0,.18,0),()=>cyl('metal',.045,.09,10,{c:C.brass,a:.4}));at(T(0,-.05,0),()=>lathe('glow',[[0,-.06],[.045,-.04],[.055,0],[.03,.06]],10,{c:'#ffd9a0',a:1}));});

function mug(x,y,z,c){at(T(x,y,z),()=>{lathe('metal',[[0,.004],[.04,0],[.043,.005],[.04,.11],[.034,.11],[.034,.02],[0,.02]],12,{c:pick([C.steel,C.copper,'#8a8f92']),a:.45,d:.8});at(T(.052,.055,0),()=>ring('metal',.026,.006,10,5,{c:C.steel,d:.4}));at(T(0,.09,0),()=>lathe('glow',[[0,.001],[.034,0]],10,{c,a:.13,d:.4}));});}
hall.bar(K,{C,mug,lamp});hall.screens(K,{C});hall.podiums(K,{C});

// ═════════ мебель ═════════
function bench(w,c){ // диван из машины, лицом к +x
  boxAt('hull',0,.17,0,[.56,.28,w-.04],{c:pick([C.dark,C.grey,C.org]),a:.55,b:.015});at(T(.03,.4,0),()=>soft('leather',[.62,.22,w],.08,{c,a:.5}));range(2,i=>at(T(.04,.505,(i-.5)*w/3),()=>rod('leather',[-.26,0,0],[.3,0,0],.008,4,{c:'#1c1512',a:.5,d:.3})));
  at(chain(T(-.33,.82,0),RZ(.16)),()=>{soft('leather',[.2,.72,w],.08,{c,a:.5});boxAt('hull',-.12,-.05,0,[.05,.7,w-.06],{c:C.grey,a:.6,b:.01});for(const s of[-1,1])at(T(.0,.46,s*w/4),()=>soft('leather',[.13,.2,w*.28],.05,{c,a:.5}));});
  at(chain(T(.05,.514,w*.22),RX(-H),RZ(rr(-1,1))),()=>decal('tape',.26,.09));
  solid(-.45,.36,0,.46,-w/2,w/2);solid(-.5,-.22,0,1.2,-w/2,w/2);seat(.02,.5,-w/4,H);seat(.02,.5,w/4,H);
}
function crate(w,h,l,c=[1,.86,.7]){const t=.022;for(const[x,z,ry,L]of[[0,l/2,0,w],[0,-l/2,PI,w],[w/2,0,H,l],[-w/2,0,-H,l]])at(chain(T(x,h/2,z),RY(ry)),()=>{const n=Math.max(2,Math.round(h/.17));range(n,i=>boxAt('wood',0,-h/2+h*(i+.5)/n,-t/2-.004,[L-.02,h/n-.012,t],{c,b:.004,f:'xXyYZ'}));for(const s of[-1,1])boxAt('wood',s*(L/2-.045),0,.006,[.09,h,.022],{c:c.map(v=>v*.8),b:.004,f:'xXyYZ'});for(const s of[-1,1])for(const v of[-1,1])boxAt('metal',s*(L/2-.05),v*(h/2-.06),.02,[.1,.1,.006],{c:'#6d6761',a:.6,b:0});});at(T(0,h-.011,0),()=>range(Math.max(2,Math.round(w/.18)),i=>{const n=Math.max(2,Math.round(w/.18));boxAt('wood',-w/2+w*(i+.5)/n,0,0,[w/n-.01,t,l-.01],{c,b:.004,f:'xXzZY'});}));}
// кабинки у окна
[[-6,'#7c2230'],[-2,'#2c4a78'],[2,'#7c2230']].forEach(([x,c],i)=>at(T(x,0,-14.62),()=>{
  K.slot(7+i*4,()=>{at(T(-1.2,0,0),()=>bench(1.75,c));at(chain(T(1.2,0,0),RY(PI)),()=>bench(1.75,i===1?'#7d3324':c));});
  at(T(0,0,0),()=>{crate(.62,.66,.95);const F=boxAt('metal',0,.69,0,[.86,.035,1.45],{c:pick(['#8a8378','#6f7a7a','#8d7a5c']),a:.55,b:.01,d:1.6});rivets(F.Y,.04,.22,.011);solid(-.43,.43,0,.71,-.72,.72);});
  mug(-.2,.71,.3,'#ffb347');mug(.18,.71,-.32,pick(['#5ff0dc','#ff6f9a']));if(i!==1)bottle(.05,.71,.05,i,pick(['#46e0a0','#ff9a3c']),.8);
  if(i===1){at(chain(T(0,.712,.02),RX(-H)),()=>{range(5,k=>at(chain(T(-.14+k*.07,(k%2)*.05,.002+k*.001),RZ(-.4+k*.2)),()=>quad('plain',.06,.09,{c:k%2?'#c9b48a':'#a8432c',a:.7,d:.6})));});}
}));
// перегородки между кабинками: борта грузовика
for(const x of[-4,0])at(T(x,0,-14.75),()=>{const F=boxAt('hull',0,.68,0,[.07,1.36,1.6],{c:x?C.org:C.teal,a:.5,b:.02});rivets(F.X,.07,.25,.016);rivets(F.x,.07,.25,.016);solid(-.06,.06,0,1.36,-.8,.8);});
// столы из кабельных катушек
function reel(x,z,r=.62){at(T(x,0,z),()=>{for(const y of[.05,.7]){at(T(0,y,0),()=>{cyl('wood',r,.06,26,{c:[1,.88,.74],b:.012,d:1.4});at(T(0,y>.5?.062:.0,0),()=>{for(let i=0;i<6;i++)at(chain(RY(i*PI/3),T(r*.45,0,0)),()=>cyl('metal',.022,.012,6,{c:C.steel,b:0,d:.4}));at(RX(H),()=>at(T(0,0,-.002),()=>ring('metal',r-.01,.012,26,5,{c:'#6d6761',a:.6,d:.5})));});});}
  lathe('wood',[[.27,.11],[.27,.7]],18,{c:[.9,.75,.6]});range(4,k=>at(chain(T(0,.18+k*.085,0),RX(H)),()=>ring('cable',.31+(k%2)*.02,.036,22,6,{c:pick(['#26292b','#8a3a22','#2b5a57']),a:0,d:.6})));solid(-r*.8,r*.8,0,.76,-r*.8,r*.8);});}
function bucket(x,z,ry,c){at(chain(T(x,0,z),RY(ry)),()=>{cyl('metal',.21,.04,16,{c:'#6d6761',a:.6});cyl('hull',.06,.34,10,{c:C.dark,a:.5});boxAt('hull',0,.35,0,[.46,.05,.46],{c:C.dark,a:.5});at(T(.02,.43,0),()=>soft('leather',[.5,.14,.5],.06,{c}));for(const s of[-1,1])at(T(.02,.48,s*.23),()=>soft('leather',[.46,.12,.09],.04,{c}));at(chain(T(-.27,.8,0),RZ(.2)),()=>{soft('leather',[.13,.68,.48],.06,{c});for(const s of[-1,1])at(T(.06,-.04,s*.22),()=>soft('leather',[.13,.5,.09],.04,{c}));at(T(0,.42,0),()=>soft('leather',[.1,.17,.26],.045,{c}));});solid(-.36,.28,0,.46,-.26,.26);seat(.02,.52,0,H);});}
function drum(x,z,c,h=.88,lab){at(T(x,0,z),()=>{lathe('hull',[[0,.02],[.27,.02],[.29,0],[.29,h*.32],[.305,h*.34],[.29,h*.36],[.29,h*.65],[.305,h*.67],[.29,h*.69],[.29,h],[.27,h],[.265,h-.02],[0,h-.02]],22,{c,a:rr(.3,.6)});solid(-.27,.27,0,h,-.27,.27);if(lab)K.light;});}
void reel;void bucket;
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
at(wall.W(-11.84,5.0,-5.9),()=>decal('pipes',1.5,.38));at(wall.W(-11.84,5.74,4.9),()=>decal('shake',1.64,.41));at(wall.E(11.84,4.72,3.3),()=>decal('zyuzya',1.5,.56));at(wall.E(11.84,5.1,1.9),()=>decal('heart',.7,.7));at(wall.W(-11.84,4.9,5.9),()=>decal('cat',.8,.8));at(wall.W(-11.84,1.6,-11.9),()=>decal('tally',.55,.55));at(wall.E(11.84,2.1,-.2),()=>decal('emblem',1.1,1.1));
at(wall.S(9.95,3.0,7.85),()=>{});at(chain(T(9.4,.004,6.6),RX(-H)),()=>decal('arrow',.35,1.0));
// щитки, баллоны, огнетушитель
function fuse(x,y,ry,z){at(chain(T(x,y,z),RY(ry)),()=>{const F=boxAt('hull',0,0,.08,[.6,.8,.16],{c:C.grey,a:.4});on(F.Z,0,.12,0,()=>decal('dash',.46,.24));range(6,i=>on(F.Z,-.2+i*.08,-.12,0,()=>boxAt(i%2?'glowK':'glow',0,0,.006,[.022,.022,.012],{c:pick(['#ff4a3a','#55ff8a','#ffb347']),a:.5,b:0})));on(F.Z,.0,-.27,0,()=>{boxAt('hull',0,0,.02,[.12,.12,.03],{c:C.red});boxAt('metal',0,.05,.05,[.03,.12,.03],{c:C.steel});});range(5,i=>hang([-.2+i*.1,.4,.08],[-.5+i*.3,1.4+R()*.5,.04],-.12,.013,{c:pick(['#26292b','#6b2a20','#7a6322'])}));});}
fuse(-11.9,1.5,H,6.85);fuse(11.9,1.55,-H,3.25);fuse(10.6,1.5,PI,7.9);
function gas(x,z,c){at(T(x,0,z),()=>{lathe('hull',[[0,0],[.115,0],[.12,.02],[.12,1.05],[.1,1.17],[.045,1.25],[.045,1.3]],16,{c,a:.4});at(T(0,1.3,0),()=>cyl('metal',.03,.09,8,{c:C.brass}));});}
drum(11.45,.55,C.yel);drum(11.5,-.2,C.teal);at(T(-11.6,0,-7.55),()=>gas(0,0,C.red));
at(T(7.15,0,-14.9),()=>{range(3,i=>at(T(i%2*.5,i>1?.52:0,0),()=>{lathe('metal',[[0,0],[.2,0],[.22,.03],[.22,.45],[.2,.5],[.08,.5],[.08,.47],[0,.47]],18,{c:pick([C.steel,'#8a8f92']),a:.5});at(T(0,.18,0),()=>at(RX(H),()=>{}));}));solid(-.24,.74,0,1,-.24,.24);});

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
puff(-8.8,9.4,-9.2,[0,-1,0],{k:1});puff(7.6,9.4,-10.6,[0,-1,.3],{k:1});puff(9,2.3,7.2,[-.6,.2,-1],{k:.5});

// ─── корабль, что иногда пролетает за окном ───
K.group('ship',()=>{boxAt('hull',0,0,0,[7,1.5,2],{c:C.grey,a:.4});boxAt('hull',2.6,.9,0,[1.7,.8,1.4],{c:C.org,a:.3});boxAt('hull',-1.6,-.2,2.0,[3.4,1,1.7],{c:C.teal,a:.4});boxAt('hull',-1.2,-.3,-1.9,[2.6,1.1,1.5],{c:C.yel,a:.4});boxAt('hull',4.2,-.1,0,[2,.9,1.1],{c:C.dark,a:.4});for(const z of[-1.9,0,2])at(chain(T(-3.4,0,z),RZ(H)),()=>{lathe('metal',[[.35,0],[.4,.5],[.65,1.2],[.6,1.2],[.3,.4]],14,{c:C.steel});at(T(0,.9,0),()=>lathe('glow',[[.5,.0],[0,.01]],14,{c:'#7fd8ff',a:1}));});range(9,i=>boxAt('glow',-2.5+i*.62,.25,1.01,[.2,.14,.02],{c:'#ffd9a0',a:.55,b:0}));rod('metal',[2.4,1.3,0],[2.2,2.6,0],.04,5,{c:C.steel});boxAt('glow',2.2,2.6,0,[.12,.12,.12],{c:'#ff4a2a',a:.8,b:0});});

// ─── стены для столкновений ───
{const N=HALL.north,zc=12-HALL.cut,xc=HALL.cut+N,L=(12-xc)*Math.SQRT2,T_=HALL.top;solid(-12.4,-12,0,3.5,zc-.3,2.8);solid(-12.4,-12,3.5,T_,zc-.3,-4.75);solid(-12.4,-12,3.5,T_,-3.65,-1.75);solid(-12.4,-12,3.5,T_,2.1,2.8);solid(-12.4,-12,3.5,3.8,-1.75,2.1);solid(-12.4,-12,6.3,T_,-1.75,2.1);solid(-12.4,-12,5.9,T_,-4.75,-3.65);solid(-12.4,-12,LOW.y-.1,T_,5.6,8);solid(-12.4,-12,2.8,T_,2.8,5.6);solid(12,12.4,0,T_,zc-.3,-4.9);solid(12,12.4,0,T_,-3.3,5);solid(12,12.4,0,3.8,-4.9,-3.3);solid(12,12.4,6,T_,-4.9,-3.3);solid(12,12.4,0,T_,6.9,8);solid(12,12.4,2.6,T_,5,6.9);
 solid(-xc-.3,xc+.3,0,T_,N-.4,N+.25);for(const s of[-1,1])at(chain(T(s*(12+xc)/2,0,(zc+N)/2),RY(-s*PI/4)),()=>solid(-L/2-.3,L/2+.3,0,T_,-.4,0));solid(-12.05,-11.55,LOW.y-.1,T_,7.85,8.3);solid(-11.55,8.4,5.9,T_,7.85,8.3);solid(8.4,12,LOW.y-.1,T_,7.85,8.3);}
const Q={C,panels,wall,cage,mug,crate,lamp,floor,drum};details(K,Q);hall.lounges(K,Q);hall.signs(K,Q);K.clean=.42;rooms(K,Q);cabin(K,Q);doorParts(K,Q);casino(K,Q);Object.assign(Q,{grateFloor,rail,stairs,garland,steps,neonRail});const late=wing(K,Q);furnish(K,Q);quarters(K,Q);K.at(chain(T(-10.45,0,10.15),RY(PI)),()=>arena(K,Q));hangar(K,Q);market(K,Q);homeParts(K,Q);cars(K,Q);cafe(K,Q);studio(K,Q);bridge(K,Q);bridgeParts(K,Q);K.seats.push(...late);decks(K,Q);lair(K,Q);K.seats.push(...Q.tail);{let N;K.fork(7300,()=>{N=nook(K,Q);});K.seats.push(...N,...K.extra);} // места, добавленные позже: в конце, чтобы номера остальных не сдвинулись
// запас за наружными стенами каюты: в угол у окна не протиснуться
solid(-20,-18.7,3.6,7,-8.4,-2.98);solid(-20,-12.3,3.6,7,-8.6,-7.65);solid(-18.75,-12.4,3.6,7,-2.98,-2.72);
K.marks.spawn=[[-19.6,0,4.35,H],[-19.6,0,3.9,H]];
lines(K);return mood(K);
}
