// Клуб, восточная половина: сцена «Трилистник» на три шеста, столики, бар «Затмение», лестница на балкон. Проёмы: в зал (север) и к магазинам (восток).
import {chain,T,RX,RY,RZ} from './kit.js';import {STAGE,TRI,outline3} from './stage-map.js';import {neon} from './neon.js';import {LOW} from './zones.js';import {porch,UPX} from './wing.js';const PI=Math.PI,H=PI/2;
export const CLUB={x0:-2.5,x1:11.5,z0:8.3,z1:18.6,h:6.6,lz:14.3,sx:8.4,cz:11.6}; // sx: где кончается проём в зал, cz: проём к магазинам
export const ECL={x:7.95,hx:2.95,y:1.13,zf:15.6,back:16.45};
export function clubHall(K,Q){
const{C,panels,wall,mug,floor,cage,garland}=Q,{at,box,boxAt,soft,lathe,cyl,tube,rod,ring,grid,extrude,pipe,on,rivets,decal,light,solid,seat,bottle,pick,rr,R,hang}=K,{plant,octo,cushion,flat}=K.toys,{deck,disc,head,tub,round,set,stool,led,VIO,PLUM,NAVY,BR}=K.club,range=(n,f)=>{for(let i=0;i<n;i++)f(i);};
K.reseed(5700);K.clean=.4;const{x0,x1,z0,z1,h,lz,sx,cz}=CLUB,w=x1-x0,D=LOW.y,low=f=>at(T(0,D,0),f),tail=Q.tail=[],late=f=>{const n=K.seats.length;f();tail.push(...K.seats.splice(n));},NIGHT='#1d2440',GOLD='#ffb45a';
// ═════════ коробка ═════════
at(wall.S(x1,D,z1),()=>panels(w,h-D,[],{mx:2.6,pal:[C.dark,C.grey,C.teal,C.dark]}));
at(wall.E(x1,D,z0),()=>panels(z1-z0,h-D,[[cz-1.3-z0,-D,cz+1.3-z0,3-D]],{mx:2.6}));
at(wall.N(x0,5.9,z0),()=>panels(sx-x0,h-5.9,[],{my:3}));at(wall.N(sx,D,z0),()=>panels(x1-sx,h-D,[],{mx:2.4}));
at(chain(T(x0,h,z0),RX(H)),()=>panels(w,z1-z0,[],{pal:[C.dark,NIGHT,C.dark,C.grey],d:.6,mx:3.4,my:3.2}));
low(()=>{floor(x0,LOW.x1,LOW.foot-.02,8,{d:1.1});floor(x0,x1,8,lz,{d:1.1});floor(x0,x1,lz,z1,{d:1.1,wood:[1.0,.8,.62]});});porch(K,Q,LOW.east,1,x1);
solid(x0,x1,D-.1,h,z1,z1+.4);solid(x1,x1+.3,D-.1,h,z0,cz-1.3);solid(x1,x1+.3,D-.1,h,cz+1.3,z1);solid(x1,x1+.3,3,h,cz-1.3,cz+1.3);solid(x1,x1+.3,D-.1,-.1,cz-1.3,cz+1.3);solid(sx-.05,sx+.25,D-.1,6,7.7,8.36);
for(const z of[9.9,13.2,16.4])boxAt('hull',(x0+x1)/2,h-.14,z,[w,.28,.22],{c:z===13.2?C.org:C.dark,a:.4,b:.02,d:.7});
pipe('hull',[[x1-.22,6.3,8.6],[x1-.22,6.3,z1-.1]],.1,{c:C.org,a:.45,fl:2.3});pipe('metal',[[x1-.12,6.42,8.6],[x1-.12,6.42,z1-.1]],.05,{c:C.copper,a:.4,seg:8,fl:1.9});
// пилястры: ритм вдоль стен
for(const x of[4.42,11.2])at(T(x,D,z1-.11),()=>{const h=CLUB.h-D,F=boxAt('hull',0,h/2,0,[.42,h,.24],{c:C.dark,a:.4,b:.02,d:.6});rivets(F.z,.06,.4,.02);boxAt('hull',0,.35,-.02,[.5,.7,.28],{c:C.org,a:.45,b:.02,d:.5});boxAt('hull',0,h-.5,-.02,[.5,.5,.28],{c:C.org,a:.45,b:.02,d:.5});});
for(const z of[cz-1.62,cz+1.62])at(T(x1-.1,D,z),()=>{const h=CLUB.h-D,F=boxAt('hull',0,h/2,0,[.22,h,.42],{c:C.dark,a:.4,b:.02,d:.6});rivets(F.x,.06,.4,.02);boxAt('hull',-.02,.35,0,[.26,.7,.5],{c:C.org,a:.45,b:.02,d:.5});});
// звёзды на потолке
range(190,()=>{const x=rr(x0+.3,x1-.4),z=rr(z0+.3,z1-.3),s=R();if([9.9,13.2,16.4].some(q=>Math.abs(z-q)<.16))return;boxAt('glow',x,h-.03,z,[.018+.022*s*s,.01,.018+.022*s*s],{f:'y',b:0,c:pick(['#ffe8c8','#cfe0ff','#ffffff','#ffd0a0']),a:.35+.4*s});});
// мягкий свет без видимого источника
light('area',[4.4,6.3,11.4],'#8a78ff',95,{d:[0,-1,0],sx:9,sy:5});light('area',[-1.2,6.2,11.2],'#ffb0a0',46,{d:[0,-1,0],sx:2.4,sy:5});light('area',[9.6,6.2,11.4],'#ffc890',58,{d:[0,-1,0],sx:3,sy:5});light('area',[1.0,6.2,16.3],'#ffb890',44,{d:[0,-1,0],sx:5,sy:2.6});
// ═════════ сцена «Трилистник» ═════════
const SY=STAGE.y,DH=STAGE.deck,TX=TRI.x,TZ=TRI.z;
at(T(TX,D,TZ),()=>{deck(outline3,[NIGHT,'#35305c','#24465a'],[GOLD,'#5ff0dc']);
  for(const k of[0,2,4])at(T(Math.sin(k*PI/3)*TRI.d,0,-Math.cos(k*PI/3)*TRI.d),()=>disc(TRI.r,0,DH));disc(1.3,0,DH);
  // латунная звезда в досках посередине
  at(chain(T(0,.0045+DH,0),RX(-H)),()=>{for(const r of[.5,.56])ring('metal',r,.007,40,4,{c:BR,a:.25});range(6,i=>at(RZ(i*PI/3),()=>extrude('metal',[[0,.42],[.045,.12],[0,.05],[-.045,.12]],.006,{c:i%2?BR:'#c8b088',a:.25,d:.6})));});
  // ступени с юга, со стороны бара
  at(T(0,0,1.33),()=>range(3,i=>{const F=boxAt('hull',0,(.75-i*.25)/2,.13+i*.26,[1.2,.75-i*.25,.26],{c:'#2a2530',a:.35,b:.015,d:.6});boxAt('glowJ',0,.75-i*.25-.03,.262+i*.26,[1.1,.016,.008],{c:GOLD,a:.45,b:0});rivets(F.Z,.05,.3,.013);solid(-.6,.6,0,.75-i*.25,i*.26,.26+i*.26);}));});
// кольцевая ферма с прожекторами, в середине висит планета
at(T(TX,5.72,TZ),()=>{for(const[r,y]of[[2.32,0],[2.02,0],[2.17,.24]])at(chain(T(0,y,0),RX(H)),()=>ring('metal',r,.021,54,6,{c:C.steel,a:.4}));range(30,i=>{const a=i*PI/15,b=(i+.5)*PI/15,q=(r,g,y)=>[Math.cos(g)*r,y,Math.sin(g)*r];rod('metal',q(2.32,a,0),q(2.17,b,.24),.008,4,{c:C.steel,d:.3});rod('metal',q(2.02,a,0),q(2.17,b,.24),.008,4,{c:C.steel,d:.3});rod('metal',q(2.02,a,0),q(2.32,a,0),.008,4,{c:C.steel,d:.3});});
  range(6,i=>{const a=i*PI/3+.52;rod('metal',[Math.cos(a)*2.17,.24,Math.sin(a)*2.17],[Math.cos(a)*2.17,.86,Math.sin(a)*2.17],.012,5,{c:C.dark,d:.3});});at(chain(T(0,-.05,0),RX(H)),()=>ring('glowJ',2.17,.014,54,6,{c:GOLD,a:.45}));
  at(T(0,-.62,0),()=>{rod('metal',[0,.3,0],[0,1.45,0],.012,6,{c:C.steel});const n=9,m=18,r=.36;range(n,j=>range(m,i=>{const a=PI*(j+.5)/n-H,b=i*2*PI/m,cw=2*PI*r*Math.cos(a)/m;at(chain(RY(b),RZ(a),T(r,0,0),RY(H)),()=>boxAt('metal',0,0,0,[Math.max(.02,cw*.93),PI*r/n*.93,.012],{f:'Z',b:0,c:pick(['#c8c4d8','#a8a4c0','#e0dce8','#8a88b0']),a:.08,d:.8}));}));
    lathe('hull',[[0,-r+.012],...range2(9).map(j=>{const a=-H+PI*(j+1)/10;return[Math.cos(a)*(r-.012),Math.sin(a)*(r-.012)];}),[0,r-.012]],18,{c:'#17141c',a:.2,d:.3});
    at(chain(RZ(.42),RX(H)),()=>{ring('glowJ',.58,.013,48,6,{c:GOLD,a:.5});ring('metal',.52,.009,48,5,{c:BR,a:.25});ring('metal',.64,.009,48,5,{c:BR,a:.25});});range(3,i=>{const b=i*2.094,e=chain(RZ(.42),RY(b));at(e,()=>rod('metal',[r,0,0],[.64,0,0],.007,5,{c:BR,d:.3}));});});});
function range2(n){return[...Array(n)].map((_,i)=>i);}
{const G=SY+.9,P=STAGE.poles.slice(4).map(p=>[p[0],G,p[1]]),q=(a,r=2.17)=>[TX+Math.sin(a)*r,5.6,TZ-Math.cos(a)*r];
  head(q(-.62),P[0],'#ffd8a8',170);head(q(.62),P[0],'#c0ccff',130);head(q(1.55),P[1],'#a8f0e0',150);head(q(2.75),P[1],'#ffc4a0',120);head(q(-1.55),P[2],'#ffb0c0',150);head(q(-2.75),P[2],'#c8b0ff',120);head([4.4,6.2,8.75],[4.4,G,9.6],'#ffe0b8',70);}
// ═════════ столики ═════════
late(()=>{
// три столика переехали в главный зал, к решётке: оттуда видно весь клуб
set(-3.0,1.95,0,[[-3.72,1.62],[-2.28,1.62]],{g:[[.6,'#54c0b2'],[4.4,'#d8a860']],l:'#ff9ac8'});
low(()=>{
set(2.55,15.5,6,[[1.78,15.3],[2.35,16.27]],{g:[[3.4,'#c86a90'],[1.9,'#d8a860']],l:'#a8c0ff',c:'#ffb45a'});
set(2.35,9.95,4,[[1.66,9.5],[1.72,10.45]],{g:[[2.9,'#54c0b2'],[4.9,'#a86ad8']],c:'#ffb45a'});
set(6.95,9.95,4,[[7.68,9.5],[7.72,10.5]],{g:[[5.6,'#d8a860'],[.5,'#c86a90']],c:'#ffb45a'});
set(8.5,13.1,5,[[9.25,13.14],[8.8,13.85]],{g:[[.2,'#d8a860'],[1.4,'#54c0b2']],l:'#ffd0a0',c:'#5ff0dc'});
// высокий столик у стены
round(11.0,14.05,{h:1.04,r:.33,l:'#ffb070',g:[[2.4,'#e0a040'],[4.4,'#c86a90']]});stool(10.36,14.0,H,PLUM);
// ═════════ диван под балконом и чайный столик ═════════
at(chain(T(-2.02,0,16.15),RY(H)),()=>{const c=PLUM,L=2.0;boxAt('wood',0,.09,0,[L,.08,.78],{c:[.42,.28,.24],b:.012,d:.6});for(const u of[-.9,.9])for(const v of[-.3,.3])at(T(u,0,v),()=>cyl('metal',.025,.06,8,{c:BR}));at(T(0,.27,.02),()=>soft('leather',[L,.28,.8],.08,{c,a:.35}));range(2,i=>at(T(-.46+i*.92,.42,.06),()=>soft('leather',[.9,.14,.66],.06,{c:i?'#6a3a60':c,a:.35})));at(chain(T(0,.62,-.32),RX(-.16)),()=>soft('leather',[L,.52,.2],.09,{c,a:.35}));for(const u of[-1,1])at(T(u*.97,.42,.02),()=>soft('leather',[.17,.5,.8],.08,{c,a:.35}));
  range(7,i=>at(chain(T(-.78+i*.26,.68,-.215),RX(H-.16)),()=>lathe('metal',[[.013,0],[.01,.008],[0,.011]],6,{c:BR,a:.2})));at(chain(T(-.72,.62,-.12),RZ(.2),RX(-.4)),()=>cushion(GOLD,.38));at(chain(T(.7,.62,-.12),RZ(-.25),RX(-.4)),()=>cushion('#3f7a80',.38));solid(-1.03,1.03,0,.5,-.4,.36);solid(-1.03,1.03,0,.86,-.42,-.24);for(const u of[-.46,.46])seat(u,.5,.08,0);});
round(-.95,16.15,{h:.46,r:.4,l:'#ffb478',c:GOLD,g:[[2.6,'#d8a860'],[.6,'#54c0b2'],[4.2,'#c86a90']]});
tub(.05,15.45,-.95,16.1,VIO);tub(.15,16.65,-.95,16.15,NAVY);});});
low(()=>{
flat(-.75,16.05,.04,'wRug1',2.5,2.5,.006);
// перегородка за диваном: за ней кошкин угол
{const F=boxAt('hull',-2.52,.58,16.1,[.12,1.16,2.02],{c:NIGHT,a:.35,b:.015,d:.8});rivets(F.X,.06,.3,.014);boxAt('wood',-2.52,1.18,16.1,[.22,.05,2.06],{c:[.42,.28,.24],b:.012});solid(-2.62,-2.42,0,1.2,15.08,17.12);range(4,i=>at(T(-2.52,1.205,15.35+i*.5),()=>i%2?(cyl('plain',.03,.1,10,{c:'#e8dcc4'}),at(T(0,.1,0),()=>lathe('glow',[[.012,0],[.016,.018],[0,.05]],8,{c:'#ffc070',a:.6})),light('point',[0,.17,0],'#ffb070',3,{r:.03})):plant(.09,.15,pick([C.teal,C.org]),{n:14,l:.36,w:.055,dr:1.6})));}
// ═════════ под лестницей: стенка из реек, указатель наверх ═════════
{const top=x=>(UPX-x)*(3.8-D)/(UPX-x0)-.32,n=43,a=-2.36,b=3.1;at(chain(T(0,0,17.24)),()=>{extrude('hull',[[a-.06,0],[b+.06,0],[b+.06,Math.max(.05,top(b+.06))],[a-.06,top(a-.06)]],.04,{c:'#17141c',a:.3,d:.6});range(n,i=>{const x=a+(b-a)*(i+.5)/n,y=top(x+.05);if(y>.06)boxAt('wood',x,y/2,-.045,[.085,y,.05],{c:[.5+.05*(i%3),.34+.03*(i%2),.28],b:.008,f:'xXYz',d:.7});});rod('glowJ',[a,top(a)+.035,-.05],[b,top(b)+.035,-.05],.013,6,{c:GOLD,a:.5});});
  range(5,i=>{const p=a-.06+(b-a+.12)*i/5,q=a-.06+(b-a+.12)*(i+1)/5;solid(p,q,0,Math.max(.4,top(p)),17.16,17.28);});
  at(chain(T(-1.15,1.42,17.12),RY(PI)),()=>{boxAt('hull',0,0,-.03,[1.62,.84,.06],{c:C.dark,a:.35,b:.02});at(T(0,0,.004),()=>decal('wChill',1.5,.75,{mat:'glowU'}));});light('area',[-1.15,1.42,16.95],'#c89aff',14,{d:[0,-.2,-1],sx:1.4,sy:.6});
  at(chain(T(.55,.78,17.16),RY(PI)),()=>{for(const k of[0,1])range(3,i=>{const x=-.42+i*.34,y=.0-i*.0;tube('glowJ',[[x+.0,y-.13+k*0,.02],[x+.13,y,.02],[x,y+.13,.02]],.013,6,{c:[GOLD,'#ff8a5a','#ff6a8a'][i],a:.5});if(k)return;});});}
at(chain(T(4.4,.004,17.85),RX(-H),RZ(H)),()=>decal('arrow',.35,1.0));
// ═════════ бар «Затмение» ═════════
{const{x:X,hx,y:top,zf,back}=ECL,r=.42,DK='#141829',path=(q,n=7)=>{const P=[[X-hx-q,back]];for(let i=0;i<=n;i++){const a=PI+H*i/n;P.push([X-hx+r+Math.cos(a)*(r+q),zf+r+Math.sin(a)*(r+q)]);}for(let i=0;i<=n;i++){const a=PI+H+H*i/n;P.push([X+hx-r+Math.cos(a)*(r+q),zf+r+Math.sin(a)*(r+q)]);}P.push([X+hx+q,back]);return P;},line=(q,y)=>path(q).map(p=>[p[0],y,p[1]]);
  // перед стойки: вертикальные рейки дугой, латунь, свет снизу и сверху
  {const P=path(0,10),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const LL=S[P.length-1],pt=s=>{let i=0;while(i<P.length-2&&S[i+1]<s)i++;const k=(s-S[i])/(S[i+1]-S[i]);return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k];},n=Math.round(LL/.118);
    range(22,i=>{const a=pt(LL*i/22),b=pt(LL*(i+1)/22),dx=b[0]-a[0],dz=b[1]-a[1];at(chain(T((a[0]+b[0])/2,.54,(a[1]+b[1])/2),RY(Math.atan2(dz,-dx))),()=>{boxAt('hull',0,0,-.06,[Math.hypot(dx,dz)+.04,1.04,.08],{c:DK,a:.3,b:0,d:.7});});});
    range(n,i=>{const s=LL*(i+.5)/n,a=pt(Math.max(0,s-.05)),b=pt(Math.min(LL,s+.05)),p=pt(s);at(chain(T(p[0],.57,p[1]),RY(Math.atan2(b[1]-a[1],a[0]-b[0]))),()=>boxAt('hull',0,0,-.004,[.085,.86,.055],{c:i%9===4?'#c98a3a':NIGHT,a:.25,b:.02,f:'xXZ',d:.6}));});}
  tube('hull',line(.012,.07),.05,6,{c:'#101018',a:.3});tube('glowJ',line(.055,.125),.012,6,{c:GOLD,a:.5});tube('metal',line(.02,1.02),.02,6,{c:BR,a:.25});tube('metal',line(.2,.23),.019,8,{c:BR,a:.3});path(.2).forEach((p,i,A)=>{if(i%3!==1)return;const q=path(0)[i];rod('metal',[p[0],.23,p[1]],[q[0],.23,q[1]],.012,6,{c:BR});});for(const u of[-1.7,-.85,0,.85,1.7])rod('metal',[X+u,.23,zf-.2],[X+u,.23,zf],.012,6,{c:BR});
  // столешница: чёрный камень с латунной пылью
  at(chain(T(0,top-.035,0),RX(-H)),()=>extrude('plain',[...path(.13).map(p=>[p[0],-p[1]]),[X+hx+.13,-back-.02],[X-hx-.13,-back-.02]],.07,{c:'#12131f',a:.12,d:2.2}));tube('metal',line(.135,top-.03),.026,8,{c:BR,a:.25});tube('glowJ',line(.09,top-.085),.012,6,{c:'#ff8a4a',a:.5});
  range(70,()=>{const x=X+rr(-hx+.2,hx-.2),z=rr(zf-.05,back-.06);boxAt('metal',x,top+.0008,z,[rr(.006,.02),.002,rr(.006,.02)],{c:pick([BR,'#e8dcc0','#c8d4e8']),a:.1,b:0,f:'Y',d:.3});});light('area',[X,top-.1,zf-.32],'#ff9a5a',15,{d:[0,-1,-.3],sx:5.2,sy:.05});
  boxAt('hull',X,.53,back-.02,[2*hx,1.04,.05],{c:'#1c2030',a:.4,b:.01,d:.6});solid(X-hx+.1,X+hx-.1,0,top,zf-.1,back+.02);solid(X-hx-.1,X+hx+.1,0,top,zf+.22,back+.02);
  // торцы: перегородки до стены
  for(const s of[-1,1]){const x=X+s*(hx-.02);boxAt('hull',x,.56,17.52,[.08,1.1,2.1],{c:NIGHT,a:.35,b:.015,d:.6});boxAt('plain',x,1.13,17.52,[.16,.045,2.12],{c:'#12131f',a:.12,b:.012});solid(x-.06,x+.06,0,1.15,16.4,18.6);}
  // задняя стена: ночное поле, чёрный диск, корона и лучи
  boxAt('hull',X,2.85,18.555,[2*hx+.1,3.8,.07],{c:'#10142a',a:.25,b:.02,d:.9});for(const s of[-1,1])boxAt('metal',X+s*(hx+.03),2.85,18.53,[.05,3.84,.1],{c:BR,a:.3,b:.01});for(const y of[.98,4.76])boxAt('metal',X,y,18.53,[2*hx+.1,.05,.1],{c:BR,a:.3,b:.01});
  at(chain(T(X,2.62,18.50),RY(PI)),()=>{at(RX(H),()=>{cyl('plain',.93,.05,56,{c:'#050508',a:.05,b:.012});});for(const[R0,q,c,a]of[[.965,.026,'#ffd9a0',.75],[1.03,.012,GOLD,.6],[1.085,.007,'#ff7a3a',.5]])at(T(0,0,.02),()=>ring('glowJ',R0,q,72,7,{c,a}));
    range(48,i=>{const a=i*PI/24,sn=Math.abs(Math.sin(a)),L=(i%2?.12:.26)+(i%4===0?.18:0)+.42*sn*sn*(i%2?.4:1);rod(i%4===2?'glowJ':'metal',[Math.cos(a)*1.14,Math.sin(a)*1.14,.012],[Math.cos(a)*(1.14+L),Math.sin(a)*(1.14+L),.012],i%4===2?.006:.011,5,{c:i%4===2?'#ffb060':BR,a:.4,d:.4});});
    // «алмазное кольцо»: вспышка на кромке диска
    at(T(.68,.68,.05),()=>{lathe('glow',[[.05,-.02],[.05,.02],[0,.035]],14,{c:'#fff4dc',a:.8});range(4,i=>at(RZ(i*PI/4+.2),()=>boxAt('glow',0,0,0,[i%2?.26:.42,.007,.006],{c:'#ffe8c0',a:.6,b:0})));});});
  light('area',[X,2.62,18.2],'#ffb870',62,{d:[0,-.1,-1],sx:2.2,sy:2.2});
  // тумба, полки с бутылками по бокам от диска
  boxAt('hull',X,.46,18.31,[2*hx-.1,.92,.46],{c:'#1c2030',a:.35,b:.015,d:.6});boxAt('plain',X,.945,18.29,[2*hx-.06,.05,.54],{c:'#12131f',a:.12,b:.01,d:1.2});solid(X-hx+.05,X+hx-.05,0,.97,18.03,18.6);
  range(5,i=>at(chain(T(X-2.24+i*1.12,.47,18.075),RY(PI)),()=>{boxAt('plain',0,0,-.004,[.98,.74,.012],{c:'#0c1016',b:0});for(let k=0;k<3;k++)at(T(0,-.24+k*.235,.006),()=>decal('mCans',.9,.1125,{mat:'glowW',rep:[(i+k+1)%2*.5,(i+k+1)%2*.5+.5]}));for(const s of[-1,1]){boxAt('metal',s*.49,0,.012,[.03,.78,.03],{c:BR,b:.004});boxAt('metal',0,s*.38,.012,[.98,.03,.03],{c:BR,b:.004});}light('area',[0,0,.05],'#ffc890',5,{d:[0,0,1],sx:.8,sy:.6});}));
  const COL=['#e08a2a','#3a5ac8','#c23a5a','#d8b03a','#3f9a8a','#8a4ac0','#e8d8b0','#2f7ab0'];for(const s of[-1,1]){const xs=X+s*2.12;for(const[k,y]of[1.42,1.9,2.38,2.86].entries()){const L=k===1||k===2?1.14:1.4,xx=xs+s*(1.4-L)/2;boxAt('plain',xx,y,18.36,[L,.024,.22],{c:'#0e1020',a:.1,b:.004,d:.8});boxAt('glowJ',xx,y-.019,18.255,[L-.04,.012,.012],{c:GOLD,a:.42,b:0});const n=Math.floor(L/.25);range(n,i=>{if((i*5+k*3+(s>0?1:0))%8!==4)bottle(xx-L/2+.13+i*(L-.2)/(n-.8)+rr(-.02,.02),y+.013,18.37+rr(-.02,.02),(i*3+k*2+(s>0?1:0))%5,COL[(i*3+k*5+(s>0?2:0))%8],1);});}
    for(const u of[-.7,.7])rod('metal',[xs+u,.97,18.45],[xs+u,3.2,18.45],.013,7,{c:BR});light('area',[xs,2.0,18.05],'#ffa860',20,{d:[0,-.1,-1],sx:1.3,sy:1.4});}
  // имя бара неоном и кольца-люстры над стойкой
  at(chain(T(X,4.42,18.48),RY(PI)),()=>neon(K,'ЗАТМЕНИЕ',.6,'#ffa63a',{r:.026}));light('area',[X,4.42,18.2],'#ffb060',40,{d:[0,-.35,-1],sx:3.4,sy:.4});
  for(const[u,y,q]of[[-2.05,2.86,.52],[2.05,2.86,.52]])at(T(X+u,y,16.0),()=>{at(RX(H),()=>{ring('metal',q,.034,44,8,{c:'#1a1a24',a:.3});});at(chain(T(0,-.032,0),RX(H)),()=>ring('glow',q,.013,44,6,{c:'#ffe0b0',a:.6}));at(chain(T(0,.05,0),RX(H)),()=>ring('metal',q*.62,.012,36,5,{c:BR,a:.25}));range(3,i=>{const a=i*2.094+.5;rod('metal',[Math.cos(a)*q,.02,Math.sin(a)*q],[0,1.1,0],.006,4,{c:BR,d:.3});rod('metal',[Math.cos(a)*q,.03,Math.sin(a)*q],[Math.cos(a)*q*.62,.05,Math.sin(a)*q*.62],.007,4,{c:BR,d:.3});});rod('cable',[0,1.1,0],[0,h-D-y-.02,0],.009,5,{c:'#1c1b1c',d:.3});light('area',[0,-.06,0],'#ffd8a0',34,{d:[0,-1,0],sx:q*1.6,sy:q*1.6});});
  // на стойке: краны, лёд, соломинки, лампы-луны, осьминог в углу полки
  at(T(X-1.85,top,16.12),()=>{lathe('metal',[[0,0],[.1,0],[.08,.03],[.05,.07],[.05,.34],[0,.34]],20,{c:BR,a:.25});at(T(0,.43,0),()=>{lathe('plain',[[0,-.12],[.085,-.085],[.12,0],[.085,.085],[0,.12]],18,{c:'#0b0b12',a:.05});at(chain(T(0,0,-.02),RY(PI)),()=>ring('glowJ',.128,.008,30,6,{c:GOLD,a:.5}));});for(const s of[-1,1]){rod('metal',[s*.05,.24,0],[s*.13,.24,-.05],.012,6,{c:C.steel});rod('metal',[s*.13,.24,-.05],[s*.13,.16,-.055],.01,6,{c:C.steel});at(T(s*.13,.25,-.05),()=>lathe('plain',[[0,0],[.013,0],[.02,.08],[.014,.12],[0,.125]],10,{c:s>0?'#e8d8b0':'#c98a3a',a:.3}));}boxAt('metal',0,.008,-.14,[.46,.016,.16],{c:'#4a4642',b:.004});});
  at(T(X+1.95,top,16.2),()=>{range(5,i=>{const a=i*1.26;at(T(Math.cos(a)*.07,0,Math.sin(a)*.07),()=>mug(0,0,0,pick(['#c9a04a','#3a5a8a','#4f8a86'])));});});for(const u of[-2.45,2.4])at(T(X+u,top,16.05),()=>{cyl('metal',.05,.014,14,{c:BR});cyl('metal',.009,.18,6,{c:BR});at(T(0,.26,0),()=>lathe('glowJ',[[0,-.085],[.06,-.06],[.085,0],[.06,.06],[0,.085]],16,{c:'#ffd8a0',a:.5}));light('point',[0,.4,0],'#ffc890',9,{r:.08});});
  at(T(X+1.2,top,16.2),()=>{lathe('metal',[[0,0],[.075,0],[.1,.15],[.108,.16],[.094,.155],[.07,.02],[0,.02]],18,{c:'#b8b4aa',a:.25});range(7,i=>boxAt('plain',Math.cos(i)*.045,.13+.012*(i%3),Math.sin(i*2)*.045,[.035,.03,.035],{c:'#d8ecf4',b:.006,d:.4}));});at(T(X-1.0,.97,18.28),()=>octo('#6a78c8',.8));
  range(9,i=>{const u=-2.6+i*.62;if(Math.abs(u+1)>.25&&Math.abs(u)>.3)bottle(X+u,.97,18.32+rr(-.04,.03),(i*2+1)%5,COL[(i*5+1)%8],1);});
  late(()=>[-2.4,-1.6,-.8,0,.8,1.6,2.4].forEach((u,i)=>stool(X+u,zf-.45,0,i%2?NAVY:'#6a4a24')));}
led(4.42,15.2);
// ═════════ вдоль стен ═════════
at(wall.S(1.9,3.2,z1-.1),()=>decal('tour',.93,1.3));at(wall.S(.4,4.7,z1-.1),()=>decal('kBan2',2.4,.6));at(wall.E(x1-.1,2.0,9.05),()=>decal('band',.62,.83));at(wall.E(x1-.1,1.9,13.45),()=>at(RZ(-.03),()=>decal('robot',.6,.84)));at(wall.N(11.1,2.2,z0+.1),()=>at(RZ(.04),()=>decal('tour',.5,.7)));
at(wall.N(10.2,3.3,z0+.1),()=>decal('kStar',1.9,.83,{mat:'glowW'}));light('area',[10.2,3.2,8.75],'#8ac0ff',10,{d:[0,-.6,1],sx:1.6,sy:.4});
at(T(11.1,0,8.75),()=>{plant(.22,.42,C.teal,{n:26,l:1.15,w:.15,up:1.05,dr:1.0});solid(-.24,.24,0,.8,-.24,.24);});at(T(9.05,0,8.65),()=>{plant(.18,.34,C.org,{n:20,l:.85,w:.12,up:1.0,dr:1.1});solid(-.2,.2,0,.7,-.2,.2);});
cage(x1-.06,3.6,9.4,-H,'#ffcf9c',20);cage(x1-.06,3.6,13.75,-H,'#ffcf9c',20);
});
garland([-2.5,5.35,14.3],[3.55,5.6,18.35],.5,9);garland([sx+.1,5.6,8.4],[x1-.1,5.5,9.9],.35,5);
}
