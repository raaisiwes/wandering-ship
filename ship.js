// Планировка: зал 24 x 16 x 8 м (x −12..12, z −8..8), окно на севере (z=−8), стойка на востоке,
// коридор на западе, грузовой трюм на юге. Всё собрано из «деталей» kit.js.
import {kit,chain,T,RX,RY,RZ,DECALS} from './kit.js';import {details} from './details.js';import {cars} from './cars.js';import {homeParts,sellers} from './home-map.js';import {rooms,doorParts} from './rooms.js';import {cabin} from './cabin.js';import {casino,robot} from './casino-map.js';import {wing} from './wing.js';import {quarters,furnish} from './quarters.js';import {arena} from './arena.js';import {lair,hangar} from './hangar.js';import {market} from './market.js';import {cafe} from './cafe-map.js';import {studio} from './studio-map.js';import {bridge,bridgeParts} from './bridge-map.js';import {decks} from './decks.js';
const PI=Math.PI,H=PI/2;
const C={org:'#b4633a',teal:'#47817b',cream:'#beb397',grey:'#6d7378',dark:'#3a3f43',yel:'#c4922a',red:'#96352a',steel:'#8d8b86',brass:'#b98a3e',copper:'#b5653a',black:'#1b1c1e',rub:'#232426'};
export function build(){
const K=kit(20260),{at,box,boxAt,quad,soft,lathe,cyl,tube,pipe,along,rod,hang,ring,extrude,on,rivet,rivets,decal,decalOn,light,solid,seat,bottle,puff,pick,rr,R,grid}=K;K.clean=.72;
const range=(n,f)=>{for(let i=0;i<n;i++)f(i);};

// ═════════ обшивка из панелей ═════════
function panels(w,h,holes=[],o={}){
  quad&&at(T(w/2,h/2,0),()=>{});
  let rs=[[0,0,w,h]];for(const[a,b,c,d]of holes)rs=rs.flatMap(([x0,y0,x1,y1])=>{if(c<=x0||a>=x1||d<=y0||b>=y1)return[[x0,y0,x1,y1]];const q=[];if(a>x0)q.push([x0,y0,a,y1]);if(c<x1)q.push([c,y0,x1,y1]);const l=Math.max(a,x0),r=Math.min(c,x1);if(b>y0)q.push([l,y0,r,b]);if(d<y1)q.push([l,d,r,y1]);return q;});
  for(const[a,b,c,d]of rs)at(T((a+c)/2,(b+d)/2,0),()=>quad('hull',c-a,d-b,{c:'#2a2826',a:.95,d:.25}));
  const mx=o.mx||2.5,my=o.my||2.1,out=[];
  const cut=([a,b,c,d])=>{const W=c-a,Hh=d-b;if(W>mx||W>1.5&&W>=Hh&&R()<.35){const m=a+W*rr(.36,.64);cut([a,b,m,d]);cut([m,b,c,d]);}else if(Hh>my||Hh>1.5&&R()<.3){const m=b+Hh*rr(.36,.64);cut([a,b,c,m]);cut([a,m,c,d]);}else out.push([a,b,c,d]);};
  rs.forEach(cut);
  const pal=o.pal||[C.org,C.org,C.teal,C.teal,C.teal,C.grey,C.cream];
  for(const[a,b,c,d]of out){const W=c-a,Hh=d-b;if(W<.08||Hh<.08)continue;const t=rr(.03,.085),big=W>.7&&Hh>.7,rnd=R(),col=pick(pal),wear=Math.min(.7,.05+.42*Math.pow(R(),2)+(b<.6?.09:0))*(o.clean||1);
    at(T((a+c)/2,(b+d)/2,t/2),()=>{
      const F=box('hull',[W-.02,Hh-.02,t],{b:o.f?0:.012,f:o.f||'xXyYZ',c:col,a:wear,d:o.d??1}).Z;if(!F)return;
      if(big&&rnd<.62)rivets(F,.055,o.rs||.32,.015);
      if(big&&rnd>.86)on(F,0,0,0,()=>{const vw=Math.min(W*.7,1.1),vh=Math.min(Hh*.6,.7);boxAt('hull',0,0,.01,[vw+.08,vh+.08,.03],{b:.006,c:C.dark,a:.5,f:'xXyYZ'});range(6,i=>at(chain(T(0,(i-2.5)*vh/6,.035),RX(.7)),()=>box('metal',[vw,.055,.008],{b:0,c:C.steel,a:.5})));});
      else if(big&&rnd>.7)range(Math.floor((W-.3)/.16),i=>on(F,-W/2+.2+i*.16+.03,0,0,()=>box('hull',[.07,Hh-.25,.05],{b:.012,c:col,a:wear+.1,f:'xXyYZ'})));
      else if(big&&rnd>.42&&rnd<.62&&!o.plain){ // заплатка со сварным швом
        const pw=W*rr(.25,.5),ph=Hh*rr(.25,.5),u=rr(-.2,.2)*W,v=rr(-.2,.2)*Hh,q=rr(-.13,.13);
        on(F,u,v,q,()=>{at(T(0,0,.008),()=>box('hull',[pw,ph,.016],{b:.004,c:pick([C.grey,C.dark,C.org,C.teal,C.yel]),a:rr(.3,.8),f:'xXyYZ'}));
          for(const s of[-1,1]){for(const[l,ax]of[[pw,0],[ph,1]]){const n=Math.ceil(l/.05),P=[];for(let i=0;i<=n;i++){const e=-l/2+l*i/n,z=.004+R()*.004,w=(ax?pw:ph)/2*s+(R()-.5)*.008;P.push(ax?[w,e,z]:[e,w,z]);}tube('metal',P,.011,4,{c:'#5d5148',a:.6});}}});
      }
    });}
}
const wall={ // система координат: x вдоль стены, y вверх, z внутрь помещения
  N:(x,y,z)=>T(x,y,z),S:(x,y,z)=>chain(T(x,y,z),RY(PI)),E:(x,y,z)=>chain(T(x,y,z),RY(-H)),W:(x,y,z)=>chain(T(x,y,z),RY(H))};

// ─── корпус зала ───
at(wall.N(-12,0,-8),()=>panels(24,6,[[4,1,20,5.8]]));
at(wall.S(12,0,8),()=>panels(24,6,[[5,0,11,3.6],[14.6,0,23.55,5.9]])); // справа налево: трюм и пристройка со сценой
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
for(const x of[-11.8,-8,-4,0,4,8,11.8])rib(x,0,x===4?3.62:x===-8||x===-4?5.7:0);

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
floor(-12,12,-8,3);floor(-12,-10,3,5.4);floor(-4,12,3,5.4);floor(-12,12,5.4,8);
at(T(0,0,0),()=>{ // канал под решёткой
  boxAt('hull',-7,-.72,4.2,[6,.04,2.4],{c:C.dark,a:.8,f:'Y',b:0,d:.6});for(const[z,f]of[[3,'Z'],[5.4,'z']])boxAt('hull',-7,-.36,z+(z<4?-.02:.02),[6,.72,.04],{c:C.org,a:.7,f,b:0,d:.6});for(const[x,f]of[[-10,'X'],[-4,'x']])boxAt('hull',x+(x<-5?-.02:.02),-.36,4.2,[.04,.72,2.4],{c:C.org,a:.7,f,b:0,d:.6});
  pipe('hull',[[-9.98,-.5,3.5],[-4.02,-.5,3.5]],.12,{c:C.teal,a:.4,fl:1.6});pipe('hull',[[-9.98,-.55,3.9],[-4.02,-.55,3.9]],.07,{c:C.org,a:.5});range(6,i=>hang([-9.9,-.5,4.3+i*.13],[-4.1,-.5,4.35+i*.13],.03+R()*.05,.022,{c:pick(['#7a2a20','#26292b','#26292b','#2b5a57','#8a6a20'])}));
  grateFloor(-10,-4,3,5.4,-.01,{thin:1});light('point',[-5.4,-.42,4.7],'#33e0cc',9,{r:.05});light('point',[-8.6,-.42,4.7],'#33e0cc',9,{r:.05});for(const x of[-5.4,-8.6])boxAt('glow',x,-.62,4.75,[.5,.05,.07],{c:'#59ffe8',a:.55,b:0});puff(-6.4,-.3,3.7,[0,1,0],{k:.5});
});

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
function stairs(){const n=19,x0=0,x1=-5.4,z=0,w=1.24;for(let i=0;i<n;i++){const y=Y*(i+1)/n-.02,x=x0+(x1-x0)*(i+.5)/n;if(i<n-1){at(chain(T(x,y,z),RX(-H)),()=>grid('grate',1,1,(s,t)=>({p:[(s-.5)*.3,(t-.5)*w,0],n:[0,0,1],u:s*.3,v:t*w}),.3,w,{c:'#8c8a86',a:.6,d:1.2}));boxAt('hull',x+.15,y-.015,z,[.03,.05,w],{c:C.yel,a:.55,b:.006,d:.8});}}
 const a=Math.atan2(Y,x0-x1);for(const s of[-1,1]){at(chain(T((x0+x1)/2,Y/2-.06,z+s*(w/2+.03)),RZ(-a)),()=>{const F=box('hull',[6.75,.26,.05],{c:C.teal,a:.45,b:.01});for(const f of['Z','z'])range(18,i=>rivet(F[f],-3.1+i*.36,.06,.018));});
   const zz=z+s*(w/2+.03);range(5,i=>{const t=i/4,x=x0+(x1-x0)*t,y=Y*t;rod('hull',[x,y-.05,zz],[x,y+1.02,zz],.022,6,{c:C.yel,a:.45});});rod('hull',[x0+.1,.96,zz],[x1,Y+1.02,zz],.026,8,{c:C.yel,a:.45});rod('hull',[x0,.5,zz],[x1,Y+.5,zz],.016,6,{c:C.yel,a:.45});}
}
// вертикальная лестница у восточных мостков
{const x=9.86;for(const z of[6.36,6.84])rod('hull',[x,0,z],[x,Y+1.12,z],.032,8,{c:C.yel,a:.2});range(15,i=>rod('hull',[x,.28+i*.27,6.36],[x,.28+i*.27,6.84],.021,6,{c:C.yel,a:.35}));K.marks.ladder={x,z:6.6,y:Y};for(const z of[6.36,6.84])range(2,i=>rod('hull',[x,1.5+i*1.9,z],[10,1.5+i*1.9,z],.014,5,{c:C.dark}));}

// ═════════ потолок ═════════
for(const[z,y,r,c]of[[-4.9,7.02,.34,C.org],[-4.15,7.2,.17,C.teal],[4.7,7.0,.38,C.teal],[5.45,7.1,.2,C.cream],[3.95,7.25,.13,C.red]])pipe('hull',[[-11.95,y,z],[11.95,y,z]],r,{c,a:.42,seg:14,fl:2.4,d:.7});
pipe('hull',[[-9.4,7.9,-3],[-9.4,6.9,-3],[-9.4,6.9,-7.2],[-9.4,.02,-7.2]],.16,{c:C.copper,a:.5,seg:12,fl:1.9});pipe('hull',[[-9.0,7.9,-2.6],[-9.0,6.6,-2.6],[-9,6.6,-7.35],[-9,.02,-7.35]],.09,{c:C.teal,a:.4,fl:1.7});
pipe('hull',[[9.2,7.9,-2.4],[9.2,6.7,-2.4],[9.2,6.7,-7.3],[9.2,4.2,-7.3]],.19,{c:C.org,a:.5,seg:12,fl:1.6});pipe('hull',[[-11.7,7.3,5.9],[-11.7,.02,5.95]],.13,{c:C.org,a:.5,fl:1.5});pipe('hull',[[9.0,7.0,4.7],[9.0,7.0,7.5],[9.0,.02,7.5]],.2,{c:C.teal,a:.45,seg:12,fl:1.8});
pipe('hull',[[-1.9,7.9,7.2],[-1.9,.02,7.62]],.11,{c:C.copper,a:.5,fl:1.6});
const valve=(x,y,z,ry,c)=>at(chain(T(x,y,z),RY(ry)),()=>{rod('metal',[0,0,0],[0,0,.18],.016,6,{c:C.steel});at(T(0,0,.18),()=>{ring('hull',.11,.013,16,6,{c,a:.35});for(const a of[0,2.09,4.19])rod('hull',[0,0,0],[Math.cos(a)*.11,Math.sin(a)*.11,0],.008,5,{c,a:.35});});});
valve(-9.4,1.5,-7.04,0,C.red);valve(9,1.3,7.3,PI,C.red);valve(-1.9,1.45,7.5,PI,C.yel);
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
light('area',[0,7.35,-.5],'#ffd9b0',430,{d:[0,-1,0],sx:19,sy:9});light('area',[0,4.9,-2.5],'#7fc4d6',170,{d:[0,1,0],sx:18,sy:6});light('area',[-11,3.4,0],'#ffcfa0',46,{d:[1,-.2,0],u:[0,0,1],sx:12,sy:.6});light('area',[-17,2.35,4.2],'#ffd9b0',30,{d:[0,-1,0],sx:9,sy:1.2});light('area',[4.8,4.8,13.6],'#ffe0bc',125,{d:[0,-1,0],sx:10,sy:8});
// ═════════ светильники ═════════
function cage(x,y,z,ry,c,w,o={}){at(chain(T(x,y,z),RY(ry)),()=>{boxAt('hull',0,0,.03,[.2,.3,.06],{c:C.dark,a:.5});at(T(0,0,.06),()=>at(chain(T(0,-.1,.07)),()=>{cyl(o.b?'glowB':'glow',.052,.2,10,{c,a:.72,b:.02});for(const a of[0,1.05,2.1,3.14,4.2,5.2])rod('metal',[Math.cos(a)*.075,-.02,Math.sin(a)*.075],[Math.cos(a)*.075,.22,Math.sin(a)*.075],.005,4,{c:C.steel,d:.3});for(const v of[0,.1,.2])at(chain(T(0,v,0),RX(H)),()=>ring('metal',.075,.005,12,4,{c:C.steel,d:.3}));}));light('point',[0,0,.3],c,w,{r:.06,g:o.b?'B':'A'});});}
cage(-11.94,2.55,-7,H,'#ffb268',22,{b:1});cage(-11.9,5.6,-3.6,H,'#ff8a42',34);cage(-11.9,5.6,3.4,H,'#ff8a42',34);cage(11.9,5.6,-5.2,-H,'#ff8a42',30);cage(11.9,5.6,3.6,-H,'#ff8a42',34);
cage(-.6,4.2,7.92,PI,'#ffb268',26);cage(8.2,2.6,7.92,PI,'#ffb268',26);cage(11.94,2.7,4.4,-H,'#ffb268',30);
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
at(chain(T(-.5,0,7.42),RY(PI)),()=>{K.marks.juke=K.world(0,1.1,.3);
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
cage(-11.9,2.75,-5,H,'#ffcf96',26);at(chain(T(-9.55,.004,-5),RX(-H),RZ(H)),()=>decal('stripe2',1.4,.09,{rep:[0,.9]}));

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
at(wall.S(6.05,4.75,7.85),()=>decal('cargo',1.7,.8));
at(wall.S(9.9,1.75,7.84),()=>decal('wanted',.62,.83));at(wall.S(10.75,1.7,7.84),()=>at(RZ(.06),()=>decal('band',.62,.83)));at(wall.E(11.84,3.3,4.4),()=>decal('debt',2.1,.7));
at(wall.W(-11.84,5.0,-6.15),()=>decal('pipes',2.1,.53));at(wall.W(-11.84,5.74,4.9),()=>decal('shake',1.64,.41));at(wall.E(11.84,4.72,3.3),()=>decal('zyuzya',1.5,.56));at(wall.E(11.84,5.1,1.9),()=>decal('heart',.7,.7));at(wall.W(-11.84,4.9,5.9),()=>decal('cat',.8,.8));at(wall.N(-10.2,1.5,-7.84),()=>decal('tally',.7,.7));at(wall.N(10.2,1.9,-7.84),()=>decal('emblem',1.1,1.1));
at(wall.S(9.95,3.0,7.85),()=>{});at(chain(T(9.4,.004,6.6),RX(-H)),()=>decal('arrow',.35,1.0));at(chain(T(-3.25,.004,8.25),RX(-H),RZ(PI)),()=>decal('arrow',.35,1.0));at(chain(T(4,.004,6.9),RX(-H)),()=>decal('stripe',5.8,.34));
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

// ═════════ грузовой трюм ═════════
at(T(0,0,0),()=>{const x0=-2,x1=11.5,z0=8.45,z1=19,h=6,W=x1-x0,D=z1-z0;floor(x0,x1,8,z1,{d:1.1});
  at(wall.N(x0,0,z0),()=>panels(W,h,[[3,0,9,3.6]],{d:.7}));at(wall.S(x1,0,z1),()=>panels(W,h,[[3.6,0,9.6,4.9]],{d:.8}));at(wall.N(2.3,0,z1+.3),()=>0);at(wall.E(x1,0,z0),()=>panels(D,h,[[1.85,0,4.45,3]],{d:.8}));at(wall.W(x0,0,z1),()=>panels(D,h,[],{d:.8}));at(chain(T(x0,h,z0),RX(H)),()=>panels(W,D,[],{pal:[C.dark,C.grey],d:.5,mx:3.5,my:3.5}));
  // проём: толстая рама и поднятая рольставня
  for(const x of[1,7]){const F=boxAt('hull',x,1.8,8.2,[.4,3.7,.75],{c:C.yel,a:.42,b:.03});rivets(F.z,.06,.28,.026);at(chain(T(x,1.7,7.82),RY(PI)),()=>at(RZ(H),()=>decal('stripe',3,.26)));at(T(x,1.7,8.58),()=>at(RZ(H),()=>decal('stripe',3,.26)));solid(x-.2,x+.2,0,3.7,7.8,8.6);}
  const G=boxAt('hull',4,3.75,8.2,[6.4,.4,.8],{c:C.yel,a:.42,b:.03});rivets(G.z,.06,.28,.026);range(9,i=>boxAt('hull',4,3.52-i*.07,8.25,[5.6,.062,.05],{c:C.grey,a:.5,b:.008,d:.6}));solid(1,7,3.4,6,7.8,8.6);
  for(const x of[-1.8,4.75,11.3])at(chain(T(x,0,0),RY(-H)),()=>extrude('hull',[[z0,0],[z0,h],[z1,h],[z1,0],[z1-.4,0],[z1-.4,h-1],[z1-1,h-.4],[z0+1,h-.4],[z0+.4,h-1],[z0+.4,x===4.75?3.8:0]].map((p,i)=>x===4.75&&(i===0)?[z0,3.8]:x===4.75&&i===3?[z1,5]:x===4.75&&i===4?[z1-.4,5]:p),.26,{c:C.org,a:.5,d:.7}));
  // шлюз
  at(chain(T(4.9,0,z1-.05),RY(PI)),()=>{const w=5.2,hh=4.5;
    // за створками автодром: створки разъезжаются сами (doors.js), кромка проёма остаётся
    K.marks.gate=K.world(0,0,.02);for(const s of[-1,1])boxAt('hull',s*(w/2+.02),hh/2,-.3,[.1,hh,.7],{c:C.dark,a:.5,d:.5});boxAt('hull',0,hh+.02,-.3,[w,.1,.7],{c:C.dark,a:.5,d:.5});boxAt('tread',0,-.015,-.35,[w,.04,.9],{b:.004,f:'Y',d:.6});
    for(const s of[-1,1]){const F=boxAt('hull',s*(w/2+.28),hh/2,.12,[.56,hh+.5,.6],{c:C.yel,a:.42,b:.035});rivets(F.Z,.08,.3,.03);at(T(s*(w/2+.28),hh/2,.425),()=>at(RZ(H),()=>decal('stripe',4.4,.34)));}const F=boxAt('hull',0,hh+.27,.12,[w+1.12,.54,.62],{c:C.yel,a:.42,b:.035});rivets(F.Z,.08,.3,.03);
    at(T(0,hh+.27,.435),()=>decal('stripe',5.6,.3));
    range(6,i=>{const x=-w/2-.28+(i%2)*(w+.56),y=1.1+Math.floor(i/2)*1.55;at(T(x,y,.44),()=>{at(RX(H),()=>{cyl('hull',.1,.05,12,{c:C.dark});at(T(0,.05,0),()=>lathe('glowK',[[.07,0],[.065,.05],[.03,.09],[0,.095]],12,{c:'#ff3a22',a:.75}));});});});
    K.marks.beacons=[[-1.9,hh+.75],[1.9,hh+.75]].map(([x,y])=>K.world(x,y,.35));light('point',[0,3.6,1.1],'#ff4a2a',26,{r:.3});
    at(T(w/2+1.05,1.4,.06),()=>{const F=box('hull',[.6,.85,.14],{c:C.dark,a:.4});on(F.Z,0,.2,0,()=>decal('dash',.46,.24));on(F.Z,0,-.12,0,()=>boxAt('glowK',0,0,.02,[.14,.14,.04],{c:'#ff3a22',a:.5,b:.02}));on(F.Z,0,-.31,0,()=>boxAt('hull',0,0,.02,[.44,.07,.02],{c:C.yel}));});
    solid(-w/2-.6,-w/2,0,6,-.6,.42);solid(w/2,w/2+.6,0,6,-.6,.42);solid(-w/2,w/2,hh,6,-.6,.42);});
  for(const s of[-1,1])K.group(s<0?'gateL':'gateR',()=>{const w=5.2,hh=4.5;at(T(0,hh/2,0),()=>{const F=box('hull',[w/2-.02,hh,.26],{c:C.org,a:.42,b:.03});for(const f of['Z','z']){rivets(F[f],.1,.3,.03);for(const y of[-1.35,0,1.35])on(F[f],0,y,0,()=>{const Q=boxAt('hull',0,0,.03,[w/2-.5,1.0,.07],{c:s>0?C.cream:C.grey,a:.5,b:.03});rivets(Q.Z,.07,.3,.02);});for(const a of[-1,1])on(F[f],0,0,a*.95,()=>boxAt('hull',0,0,.075,[4.4,.16,.05],{c:C.dark,a:.5,b:.02}));}
    on(F.Z,0,.8,0,()=>at(T(0,0,.11),()=>decal(s>0?'lock':'emblem',s>0?1.75:.95,s>0?.7:.95)));if(s<0)on(F.Z,0,-.75,0,()=>at(T(0,0,.11),()=>decal('void',1.75,.7)));});range(7,i=>{if((i%2?-1:1)===s)boxAt('hull',-s*(w/4-.14),.35+i*.63,0,[.42,.5,.3],{c:C.dark,a:.45,b:.025});});});
  K.group('beacon',()=>{cyl('hull',.12,.06,14,{c:C.dark});at(T(0,.06,0),()=>lathe('glow',[[.085,0],[.085,.1],[.06,.15],[0,.165]],14,{c:'#ff9a2a',a:.42}));});
  // контейнеры
  function cont(x,y,z,ry,c,num){at(chain(T(x,y,z),RY(ry)),()=>{const w=2.3,l=4.6,hh=2.35;for(const sx of[-1,1])for(const sz of[-1,1])boxAt('hull',sx*(w/2-.06),hh/2,sz*(l/2-.06),[.13,hh,.13],{c,a:.5,b:.012});for(const y of[.07,hh-.07]){for(const s of[-1,1]){boxAt('hull',s*(w/2-.06),y,0,[.13,.14,l-.2],{c,a:.5,b:.01});boxAt('hull',0,y,s*(l/2-.06),[w-.2,.14,.13],{c,a:.5,b:.01});}}
    for(const s of[-1,1])at(chain(T(s*(w/2-.09),hh/2,0),RY(s*H)),()=>{const n=20,W=l-.26;grid('hull',n*4,1,(q,t,i)=>{const k=i%4,zz=(k===0||k===3)?0:.05;const x=(q-.5)*W;return{p:[x,(t-.5)*(hh-.2),zz],n:[k===0?-.35:k===3?.35:k===1?-.35:.35,0,.93],u:x,v:t*hh};},W,hh,{c,a:.4});});
    at(T(0,hh-.05,0),()=>at(RX(-H),()=>quad('hull',w-.2,l-.2,{c,a:.55,d:.5})));for(const s of[-1,1])at(T(s*.53,hh/2,l/2-.03),()=>{const F=box('hull',[1.02,hh-.28,.06],{c,a:.42,b:.012});for(const u of[-.25,.25])on(F.Z,u,0,0,()=>{rod('metal',[0,-hh/2+.2,.04],[0,hh/2-.2,.04],.018,6,{c:C.steel});boxAt('metal',.08,-.2,.05,[.2,.04,.03],{c:C.steel,b:.006});});});at(T(0,hh/2,-l/2+.03),()=>at(RY(PI),()=>box('hull',[w-.2,hh-.25,.06],{c,a:.5})));
    at(chain(T(w/2-.02,1.4,1.2),RY(H)),()=>decal(num,.9,.9));at(chain(T(-w/2+.02,1.4,-1.2),RY(-H)),()=>decal(num,.9,.9));solid(-w/2,w/2,0,hh,-l/2,l/2);});}
  cont(-.65,0,16.2,0,C.teal,'num7');cont(-.6,2.36,16.35,.04,C.org,'num3');cont(-.62,0,11.2,.03,C.cream,'num3');
  at(T(1.2,0,14.4),()=>{});at(chain(T(1.35,0,17.9),RY(.2)),()=>{crate(.9,.8,.9);at(chain(T(.05,.8,0),RY(-.3)),()=>crate(.65,.5,.65,[.8,.72,.6]));solid(-.45,.45,0,1.3,-.45,.45);});
  drum(10.9,9.2,C.org);drum(10.2,9.1,C.red);drum(10.85,9.9,C.dark);at(T(10.75,0,17.9),()=>{crate(1,.9,1);solid(-.5,.5,0,.9,-.5,.5);});at(T(10.8,.9,17.9),()=>at(RY(.4),()=>crate(.6,.45,.6,[.8,.72,.6])));
  // верстак
  at(chain(T(11.05,0,15.0),RY(-H)),()=>{boxAt('wood',0,.88,0,[2.4,.07,.75],{c:[.85,.7,.55],d:1.4});for(const x of[-1.1,1.1])for(const z of[-.3,.3])boxAt('hull',x,.42,z,[.08,.85,.08],{c:C.dark});boxAt('hull',0,.3,0,[2.2,.04,.6],{c:C.grey,a:.6});at(T(.6,.915,.0),()=>{boxAt('hull',0,.12,0,[.5,.24,.26],{c:C.red,a:.35,b:.015});boxAt('metal',0,.27,0,[.2,.02,.03],{c:C.steel});});for(const[x,z,r]of[[-.6,.1,.3],[-.3,-.12,1.1],[.1,.15,-.5]])at(chain(T(x,.925,z),RY(r)),()=>{boxAt('metal',0,0,0,[.26,.012,.025],{c:C.steel,b:.003});at(T(.13,-.006,0),()=>cyl('metal',.026,.012,6,{c:C.steel,b:0}));});boxAt('hull',0,1.65,-.36,[2.3,1.0,.04],{c:C.grey,a:.5});range(9,i=>at(T(-1+i*.25,1.7+rr(-.12,.18),-.33),()=>{rod('metal',[0,-.14,0],[0,.14,0],.011,5,{c:pick([C.steel,C.red,C.yel])});at(T(0,.14,0),()=>box('metal',[.06,.05,.02],{c:C.steel,b:.004}));}));solid(-1.2,1.2,0,.95,-.4,.38);});
  // прожекторы
  for(const[x,z]of[[1.5,13],[8.2,13]]){at(T(x,5.5,z),()=>{boxAt('hull',0,0,0,[1.1,.16,.4],{c:C.dark,a:.4});boxAt('glow',0,-.085,0,[1,.02,.3],{c:'#c4f3ff',a:.7,b:0});for(const s of[-1,1])rod('metal',[s*.4,.08,0],[s*.4,.5,0],.01,5,{c:C.steel});});light('area',[x,5.36,z],'#9fe4f2',190,{d:[0,-1,0],sx:1,sy:.3});}
  at(T(0,0,0),()=>cage(11.38,2.9,14.2,-H,'#ffb268',34));cage(-1.9,3.2,13.6,H,'#ffb268',30,{b:1});
  for(const[z,y,r,c]of[[10,5.25,.25,C.teal],[17.4,5.2,.3,C.org]])pipe('hull',[[x0+.02,y,z],[x1-.02,y,z]],r,{c,a:.45,seg:12,fl:2.2,d:.7});range(9,i=>hang([rr(-1.5,11),5.9,rr(9,18)],[rr(-1.5,11),5.85,rr(9,18)],rr(.3,1.2),.018,{sw:.5,c:pick(['#26292b','#6b2a20','#2b5a57'])}));
  // тельфер с крюком
  boxAt('hull',5.6,5.3,13.2,[.22,.3,9.6],{c:C.yel,a:.45});boxAt('hull',5.6,5.0,13.6,[.5,.35,.6],{c:C.red,a:.4});for(const s of[-1,1])rod('metal',[5.6+s*.06,4.9,13.6],[5.6+s*.03,3.55,13.6],.01,5,{c:C.steel});at(T(5.6,3.5,13.6),()=>{boxAt('hull',0,0,0,[.2,.24,.1],{c:C.yel});const P=[];for(let i=0;i<=12;i++){const a=H-i*.36;P.push([Math.cos(a)*.11,-.28+Math.sin(a)*.11,0]);}tube('metal',[[0,-.1,0],...P],.022,8,{c:C.steel});});
  puff(9.6,4.9,17.2,[0,-1,-.2],{k:.8});puff(-1.7,.3,18.6,[.6,.6,0],{k:.6});
  solid(x0-.3,x0,0,6,z0,z1);solid(x1,x1+.3,0,6,z0,10.3);solid(x1,x1+.3,0,6,12.9,z1);solid(x1,x1+.3,3,6,10.3,12.9);solid(x0,2.3,0,6,z1,z1+.3);solid(7.5,x1,0,6,z1,z1+.3);solid(2.3,7.5,4.5,6,z1,z1+.3);solid(x0,1,0,6,8,z0);solid(7,x1,0,6,8,z0);
  for(const x of[-1.8,11.3])for(const z of[z0+.2,z1-.2])solid(x-.13,x+.13,0,6,z-.2,z+.2);
});

// ─── полуразобранный багги ───
function wheel(lie){const t={c:C.rub,a:.9};at(lie?ID_:RX(H),()=>{at(T(0,-.13,0),()=>{lathe('plain',[[.24,.02],[.34,0],[.4,.05],[.4,.21],[.34,.26],[.24,.24]],24,t);range(22,i=>at(chain(RY(i*2*PI/22),T(.405,.13,0)),()=>{for(const s of[-1,1])at(chain(T(0,s*.065,0),RX(s*.35)),()=>box('plain',[.035,.12,.05],{...t,b:0,d:.4}));}));lathe('hull',[[0,.17],[.1,.17],[.13,.12],[.22,.1],[.245,.02],[.245,.24],[.22,.2],[.0,.12]],20,{c:C.cream,a:.5});range(5,i=>at(chain(RY(i*1.2566),T(.065,.17,0)),()=>cyl('metal',.012,.02,6,{c:C.steel,b:0,d:.3})));});});}
const ID_=T(0,0,0);
at(chain(T(6.3,0,14.1),RY(.42)),()=>{const tb=(P,r=.028,c=C.org)=>pipe('hull',P,r,{c,a:.35,bend:.14,seg:8});
  // рама: x вперёд
  for(const s of[-1,1]){tb([[-1.35,.5,s*.42],[.75,.42,s*.42],[1.55,.55,s*.26]],.035);tb([[-1.05,.5,s*.5],[-.75,1.55,s*.44],[.15,1.6,s*.42],[.8,.95,s*.46],[1.35,.62,s*.3]]);tb([[-.75,1.5,s*.44],[-1.45,.75,s*.36],[-1.4,.5,s*.4]]);tb([[-.6,.5,s*.55],[.6,.45,s*.55]],.028);tb([[.6,.45,s*.45],[.75,.95,s*.46]]);}
  for(const[x,y,w]of[[-1.35,.5,.42],[-.72,1.55,.44],[.12,1.6,.42],[.8,.95,.46],[.75,.42,.42],[1.5,.55,.26],[-.6,.5,.55],[-1.45,.75,.36]])rod('hull',[x,y,-w],[x,y,w],.026,8,{c:C.org,a:.35});rod('hull',[-.75,1.52,-.42],[-1.38,.52,.4],.018,6,{c:C.org,a:.4});rod('hull',[-.75,1.52,.42],[-1.38,.52,-.4],.018,6,{c:C.org,a:.4});
  boxAt('tread',-.1,.46,0,[1.35,.015,.84],{c:[.8,.78,.74],b:0});boxAt('hull',.98,.72,0,[.7,.03,.62],{c:C.teal,a:.4,b:.01});at(T(.98,.738,0),()=>at(RX(-H),()=>decal('num3',.42,.42)));
  at(T(-.28,.06,-.0),()=>{at(T(0,.4,.0),()=>soft('leather',[.46,.14,.46],.06,{c:'#4a3226'}));at(chain(T(-.27,.78,0),RZ(.25)),()=>soft('leather',[.12,.66,.46],.055,{c:'#4a3226'}));});
  rod('metal',[.45,.75,0],[.18,.95,0],.014,6,{c:C.steel});at(chain(T(.17,.955,0),RZ(.7),RY(H)),()=>ring('plain',.15,.014,18,6,{c:C.black,a:.6}));boxAt('hull',.55,.8,0,[.1,.2,.7],{c:C.dark,a:.4});at(chain(T(.495,.82,.12),RY(-H)),()=>decal('gauge',.13,.13));at(chain(T(.495,.82,-.05),RY(-H)),()=>decal('gauge2',.13,.13));
  // двигатель наружу
  at(T(-1.05,.72,0),()=>{boxAt('metal',0,0,0,[.42,.34,.36],{c:'#7d776f',a:.5,b:.02});for(const s of[-1,1])at(chain(T(0,.12,s*.12),RX(s*.6)),()=>{range(5,i=>at(T(0,.05+i*.045,0),()=>box('metal',[.4,.016,.17],{c:C.steel,a:.4,b:0})));boxAt('hull',0,.29,0,[.42,.05,.18],{c:C.red,a:.35});});range(3,i=>{pipe('metal',[[-.13+i*.13,.18,.24],[-.13+i*.13,.12,.42],[-.35,.0+i*.03,.5],[-.75,.12+i*.05,.5]],.024,{c:C.copper,a:.45,seg:8});});at(chain(T(.24,0,0),RZ(-H)),()=>cyl('metal',.11,.03,16,{c:C.steel}));at(T(0,.44,0),()=>cyl('hull',.09,.12,12,{c:C.yel,a:.3}));});
  // колёса: два на месте, два сняты
  for(const[x,z]of[[-1.15,.72],[1.2,-.66]])at(T(x,.4,z),()=>at(z<0?ID_:RY(PI),()=>wheel(0)));for(const[x,s]of[[-1.15,1],[-1.15,-1],[1.2,1],[1.2,-1]]){rod('metal',[x,.45,s*.36],[x,.4,s*.62],.026,8,{c:C.steel});at(T(x+(x>0?-.12:.14),.45,s*.46),()=>{const P=[];for(let k=0;k<=48;k++){const a=k*PI/6;P.push([Math.cos(a)*.045,k*.0075,Math.sin(a)*.045]);}tube('hull',P,.009,5,{c:C.yel,a:.3,d:.5});});}
  for(const[x,z]of[[-1.1,-.42],[1.12,.32]])at(T(x,0,z),()=>{lathe('hull',[[.14,0],[.03,.3],[.03,.42]],4,{c:C.red,a:.4});});for(const z of[-.24,.24])at(chain(T(1.52,.72,z),RZ(-H)),()=>{lathe('metal',[[.02,-.08],[.07,-.03],[.085,.03],[.07,.03]],14,{c:C.steel});at(T(0,.025,0),()=>lathe('glow',[[0,.012],[.068,0]],12,{c:'#fff0c8',a:.12}));});
  solid(-1.6,1.65,0,1.1,-.75,.75);
  at(T(-1.6,0,-1.5),()=>{wheel(1);at(T(0,.26,0),()=>{});});at(chain(T(-1.55,.27,-1.45),RY(.4)),()=>wheel(1));solid(-2,-1.15,0,.5,-1.9,-1.05);
  at(chain(T(1.0,.42,1.42),RX(-.28)),()=>{const F=box('hull',[1.0,.84,.03],{c:C.teal,a:.45,b:.01});rivets(F.Z,.05,.2,.012);on(F.Z,0,0,0,()=>{});at(T(0,0,.02),()=>decal('heart',.45,.45));});
  at(chain(T(.2,0,1.5),RY(.3)),()=>{boxAt('hull',0,.13,0,[.5,.26,.26],{c:C.red,a:.35,b:.015});rod('metal',[-.15,.3,0],[.15,.3,0],.012,6,{c:C.steel});});range(7,i=>at(T(rr(-1.2,.2),.012,rr(1.0,1.9)),()=>at(RY(R()*6),()=>R()<.5?cyl('metal',.03,.02,6,{c:C.steel,b:.003,d:.6}):boxAt('metal',0,0,0,[.2,.014,.022],{c:C.steel,b:.003,d:.6}))));
  at(chain(T(-.4,.005,1.1),RX(-H)),()=>decal('scratch',1.6,.6));
});

// ─── пар ───
puff(-9.4,2.2,-7,[.5,.2,1],{k:.55});puff(7.8,6.8,4.7,[0,-1,0],{k:1});puff(-3.2,6.7,-4.9,[0,-1,.3],{k:1});puff(9,2.3,7.2,[-.6,.2,-1],{k:.5});puff(8.1,.6,1.7,[0,.7,.6],{k:.35});

// ─── корабль, что иногда пролетает за окном ───
K.group('ship',()=>{boxAt('hull',0,0,0,[7,1.5,2],{c:C.grey,a:.4});boxAt('hull',2.6,.9,0,[1.7,.8,1.4],{c:C.org,a:.3});boxAt('hull',-1.6,-.2,2.0,[3.4,1,1.7],{c:C.teal,a:.4});boxAt('hull',-1.2,-.3,-1.9,[2.6,1.1,1.5],{c:C.yel,a:.4});boxAt('hull',4.2,-.1,0,[2,.9,1.1],{c:C.dark,a:.4});for(const z of[-1.9,0,2])at(chain(T(-3.4,0,z),RZ(H)),()=>{lathe('metal',[[.35,0],[.4,.5],[.65,1.2],[.6,1.2],[.3,.4]],14,{c:C.steel});at(T(0,.9,0),()=>lathe('glow',[[.5,.0],[0,.01]],14,{c:'#7fd8ff',a:1}));});range(9,i=>boxAt('glow',-2.5+i*.62,.25,1.01,[.2,.14,.02],{c:'#ffd9a0',a:.55,b:0}));rod('metal',[2.4,1.3,0],[2.2,2.6,0],.04,5,{c:C.steel});boxAt('glow',2.2,2.6,0,[.12,.12,.12],{c:'#ff4a2a',a:.8,b:0});});

// ─── стены для столкновений ───
solid(-12.4,-12,0,3.5,-8,1.05);solid(-12.4,-12,0,3.5,2.25,2.8);solid(-12.4,-12,2.25,3.5,1.05,2.25);solid(-12.4,-12,3.5,8,-8,-4.75);solid(-12.4,-12,3.5,8,-3.65,-1.75);solid(-12.4,-12,3.5,8,2.1,2.8);solid(-12.4,-12,3.5,3.8,-1.75,2.1);solid(-12.4,-12,6.3,8,-1.75,2.1);solid(-12.4,-12,5.9,8,-4.75,-3.65);solid(-12.4,-12,0,8,5.6,8);solid(-12.4,-12,2.8,8,2.8,5.6);solid(12,12.4,0,8,-8,-4.9);solid(12,12.4,0,8,-3.3,5);solid(12,12.4,0,3.8,-4.9,-3.3);solid(12,12.4,6,8,-4.9,-3.3);solid(12,12.4,0,8,6.9,8);solid(12,12.4,2.6,8,5,6.9);solid(-12,12,0,8,-8.4,-7.75);solid(-12.05,-11.55,0,8,7.85,8.3);solid(-11.55,-2.6,5.9,8,7.85,8.3);solid(-2.6,1,0,8,7.85,8.3);solid(7,12,0,8,7.85,8.3);solid(1,7,3.6,8,7.85,8.3);
const Q={C,panels,wall,cage,mug,crate,lamp,floor,drum};details(K,Q);K.clean=.42;rooms(K,Q);cabin(K,Q);doorParts(K,Q);casino(K,Q);Object.assign(Q,{grateFloor,rail,stairs,garland});const late=wing(K,Q);furnish(K,Q);quarters(K,Q);K.at(chain(T(-10.45,0,10.15),RY(PI)),()=>arena(K,Q));hangar(K,Q);market(K,Q);homeParts(K,Q);sellers(K,robot);cars(K,Q);cafe(K,Q);studio(K,Q);bridge(K,Q);bridgeParts(K,Q);robot(K,'rk_',{a:'#3f7f78',b:'#c8684a',trim:'#c9983e',eye:'#ffd27a'});robot(K,'rf_',{a:'#8a2c40',b:'#2c6f6a',trim:'#c9983e',eye:'#ff6a86'});K.seats.push(...late);robot(K,'rt_',{a:'#c07a2a',b:'#3f706a',trim:'#b9b2a4',eye:'#ffb45a'});decks(K,Q);lair(K,Q); // места, добавленные позже: в конце, чтобы номера остальных не сдвинулись
// запас за наружными стенами каюты: в угол у окна не протиснуться
solid(-20,-18.7,3.6,7,-8.4,-2.98);solid(-20,-12.3,3.6,7,-8.6,-7.65);solid(-18.75,-12.4,3.6,7,-2.98,-2.72);
K.marks.spawn=[[-19.6,0,4.35,H],[-19.6,0,3.9,H]];
return K;
}
