// Клуб: два круглых островка-бара в стиле большого бара холла, только меньше: колонна, полки кольцом, стойка, кольцо экранов над ней.
// Рядом четыре подиума с шестами. Размеры и места в hallplan.js, картинки на экранах рисуют ringscreens.js и stageshow.js.
import {chain,T,RX,RY,RZ} from './kit.js';import {ISL} from './hallplan.js';
const PI=Math.PI,H=PI/2,range=(n,f)=>{for(let i=0;i<n;i++)f(i);};
const RUST='#7a4232',RUST2='#5e3630',VIO='#a24bff',ORG='#ff8a3c',PINK='#ff4fa8',GRN='#2dff84',DKP=['#5a3a94','#65439f','#4c3284'];
const loop=(r,y,n=56)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*2*PI)*r,y,Math.sin(i/n*2*PI)*r]);
// углы табуретов: между ними остаются просветы к подиумам и танцполу
export const STOOLS=[100,60,20,340,300,260,220,180,140];
export const ring0=i=>i/ISL.scr.n*2*PI;
// n: номер островка, first: сколько табуретов встают на прежние номера мест, остальные получают новые в конце списка
export function island(K,{C,mug},n,first){const{at,boxAt,lathe,cyl,tube,pipe,rod,ring,rivets,rivet,light,solid,seat,bottle,pick,rr,R}=K,S=ISL.scr,[X,Z]=ISL.list[n],O=ISL.out,I=ISL.in,BY=ISL.bar,BR=C.brass;
  K.reseed(6400+n*50);const out=(a,r,f)=>at(chain(RY(H-a),T(0,0,r)),f);
  at(T(X,ISL.y,Z),()=>{
    // колонна до потолка: ржавая обшивка, пояса с болтами, тёплые полосы
    lathe('hull',[[.5,0],[.5,2.7]],28,{c:RUST2,a:.5,d:.5});lathe('hull',[[ISL.col,2.6],[ISL.col,6.5]],28,{c:RUST,a:.6,d:1});lathe('hull',[[ISL.col,6.45],[.55,6.75],[.86,7.2],[1.15,ISL.top]],28,{c:RUST2,a:.5,d:.7});
    for(const[y,h,r]of[[2.95,.2,.55],[5.15,.2,.55],[6.45,.24,.57]]){lathe('hull',[[.44,y-h/2],[r,y-h/2],[r,y+h/2],[.44,y+h/2]],28,{c:'#4a302c',a:.55,d:.7});range(12,i=>at(chain(RY(i*PI/6),T(0,y,r)),()=>at(RX(H),()=>cyl('metal',.02,.018,6,{c:'#8b8074',a:.5,b:0,d:.3}))));}
    range(6,i=>out((i+.5)*PI/3,.45,()=>{for(const[y,h]of[[4.05,1.7],[5.8,.9]]){boxAt('hull',0,y,.012,[.17,h+.12,.04],{c:'#2a1e20',a:.5,b:.01,d:.4});boxAt('glow',0,y,.034,[.07,h,.016],{c:ORG,a:.70,b:0});light('area',[0,y,.1],'#ff8f45',h*4,{d:[0,-.2,1],u:[0,1,0],sx:h,sy:.1,mood:1});}}));
    // лучи под потолком и тонкое кольцо, которое их держит
    range(8,i=>out(PI/8+i*PI/4,0,()=>{boxAt('hull',0,ISL.top-.2,1.95,[.3,.28,2.3],{c:i%2?RUST2:'#4a3038',a:.5,b:.014,d:.6});boxAt('glow',0,ISL.top-.35,1.95,[.07,.02,2.0],{c:ORG,a:.66,b:0});light('area',[0,ISL.top-.4,1.95],'#ff9a52',13,{d:[0,-1,0],u:[0,0,1],sx:2,sy:.12,mood:1});}));
    tube('glow',loop(2.2,ISL.top-.37),.016,6,{c:ORG,a:.55,closed:true});
    // козырёк: тёмный диск, фиолетовая нить, тёплый свет вниз
    lathe('hull',[[.5,2.5],[1.08,2.5],[1.14,2.55],[1.14,2.66],[1.08,2.72],[.5,2.74]],40,{c:'#2c2336',a:.35,d:.8});tube('glow',loop(1.155,2.605,44),.016,7,{c:VIO,a:.66,closed:true});lathe('glow',[[.78,2.494],[.70,2.494]],36,{c:'#ffb070',a:.5});
    range(4,i=>out(PI/4+i*H,.95,()=>light('area',[0,2.46,0],'#ffb070',24,{d:[0,-1,.5],sx:1.2,sy:.2,mood:1})));
    // шкаф и полки кольцом, розовая подсветка за бутылками
    lathe('hull',[[.68,.02],[.68,.9]],30,{c:'#2e2436',a:.35,d:.5});lathe('wood',[[.5,.97],[.73,.97],[.73,.91],[.67,.9]],36,{c:[.44,.30,.28],a:.3,d:.9});for(const y of[1.40,1.80,2.18])lathe('wood',[[.5,y-.03],[.70,y-.03],[.70,y],[.5,y]],36,{c:[.44,.30,.28],a:.3,d:.8});
    for(const[y0,y1,c]of[[1.0,1.35,PINK],[1.43,1.75,PINK],[1.83,2.13,'#ff6ab0'],[2.21,2.48,'#c06aff']])lathe('glow',[[.515,y0],[.515,y1]],32,{c,a:.32});
    range(4,i=>out(i*H,.78,()=>{for(const y of[1.2,2.0])light('area',[0,y,0],PINK,13,{d:[0,-.1,1],sx:1.1,sy:.4,mood:1,sat:1});}));
    range(8,i=>out(i*PI/4,.60,()=>boxAt('hull',0,1.72,0,[.024,1.5,.2],{c:'#35283f',a:.35,b:.005,d:.4})));range(8,i=>out(PI/8+i*PI/4,.69,()=>{const F=boxAt('hull',0,.46,.004,[.48,.72,.03],{c:DKP[i%3],a:.35,b:.01});rivets(F.Z,.045,.26,.009);}));
    const COL=['#ff9a3c','#ffc14d','#46e0a0','#3fd0ff','#ff5c84','#b06cff','#ff6a35','#d8ff5a','#5ff0dc','#ff4a4a'];for(const y of[.972,1.402,1.802])range(24,i=>{const d=(i+.5)*15,m=((d%45)+45)%45;if(m<5||m>40||R()<.06)return;const a=(d+rr(-1.5,1.5))*PI/180;bottle(Math.cos(a)*.615,y,Math.sin(a)*.615,Math.floor(R()*5),pick(COL),rr(.72,.92));});
    // стойка: фиолетовые панели, две неоновые нити, тёмная столешница с латунным краем
    const N=12;lathe('hull',[[O-.2,0],[O-.2,1.1]],44,{c:'#1a1622',a:.3,d:.4});
    range(N,i=>{const a=(i+.5)/N*2*PI,w=2*(O-.16)*Math.tan(PI/N)-.02;out(a,O-.185,()=>{const F=boxAt('hull',0,.55,0,[w,.80,.05],{c:DKP[i%3],a:.38,b:.016,d:1.2}).Z;rivets(F,.055,.27,.013);boxAt('hull',0,.55,.028,[w-.28,.5,.014],{c:'#241b34',a:.35,b:.006});for(const s of[-1,1])boxAt('metal',s*(w/2-.21),.55,.038,[.024,.46,.012],{c:'#6a5a8a',a:.35,b:.003});boxAt('hull',0,.055,-.02,[w+.03,.11,.06],{c:'#17131c',a:.35,b:.01,d:.5});});
      out(a,0,()=>solid(-O*Math.tan(PI/N),O*Math.tan(PI/N),0,BY,I-.02,O-.05));});
    for(const[r,y]of[[O-.115,1.035],[O-.125,.085]]){tube('glow',loop(r,y),.019,7,{c:VIO,a:.70,closed:true});range(8,i=>out((i+.5)*PI/4,r+.07,()=>light('area',[0,y-.01,0],VIO,y>.5?9:8,{d:[0,y>.5?-.7:-.25,1],sx:1.4,sy:.05,mood:1,sat:1})));}
    lathe('wood',[[O-.03,BY],[I+.02,BY]],60,{c:[.40,.27,.26],a:.3,d:1.8});lathe('hull',[[O-.19,1.07],[O-.05,BY-.10],[O,BY-.075],[O,BY-.012],[O-.04,BY+.002]],60,{c:'#1e1824',a:.3,d:.7});lathe('hull',[[I+.03,BY+.002],[I,BY],[I,1.07],[O-.19,1.07]],52,{c:'#1e1824',a:.3,d:.5});lathe('hull',[[I+.04,1.08],[I+.04,0]],36,{c:'#2a2232',a:.35,d:.5});tube('metal',loop(O-.002,BY-.042),.018,7,{c:BR,a:.25,d:.7,closed:true});
    tube('metal',loop(O+.11,.2),.024,8,{c:C.steel,a:.35,d:.6,closed:true});range(12,i=>out(i/12*2*PI,0,()=>rod('metal',[0,.2,O+.11],[0,.16,O-.15],.015,6,{c:C.steel})));
    // краны, кружки, бутылки и лампы на стойке
    for(const d of[40,220])out(d*PI/180,I+.24,()=>at(T(0,BY,0),()=>{cyl('metal',.05,.02,14,{c:BR});cyl('metal',.032,.30,10,{c:BR,a:.3});pipe('metal',[[-.2,.30,0],[.2,.30,0]],.04,{c:BR,a:.3,seg:12});for(const s of[-1,1])at(T(s*.12,.30,0),()=>{pipe('metal',[[0,0,0],[0,0,-.11],[0,-.09,-.11]],.013,{c:C.steel,seg:7});cyl('metal',.011,.12,6,{c:C.steel});at(T(0,.12,0),()=>cyl('hull',.02,.085,8,{c:s>0?'#b8402e':'#2f8a86',a:.2}));});}));
    range(8,i=>{const a=(26+i*45+rr(-7,7))*PI/180,r=O-rr(.16,.26);mug(Math.cos(a)*r,BY,Math.sin(a)*r,pick(['#ffb347','#5ff0dc','#ff6f9a','#c08aff']));});for(const[d,k,c]of[[78,1,'#46e0a0'],[165,3,'#ff8a3a'],[285,4,'#b06cff']])bottle(Math.cos(d*PI/180)*(O-.34),BY,Math.sin(d*PI/180)*(O-.34),k,c,.85);
    for(const d of[8,128,248])out(d*PI/180,O-.3,()=>at(T(0,BY,0),()=>{cyl('metal',.045,.012,14,{c:BR});cyl('metal',.008,.13,6,{c:BR});at(T(0,.12,0),()=>lathe('glowJ',[[.075,0],[.06,.035],[.03,.055],[0,.06]],16,{c:'#ffb478',a:.42}));light('point',[0,.26,0],'#ffb478',6,{r:.07});}));
    // кольцо экранов: корпус, зелёные столбы и нити, подвесы
    const g=.045;lathe('hull',[[S.r-.11,S.y0-.10],[S.r+.03,S.y0-.10],[S.r+.03,S.y0]],60,{c:'#221f28',a:.4,d:.5});lathe('hull',[[S.r+.03,S.y1],[S.r+.03,S.y1+.10],[S.r-.11,S.y1+.10]],60,{c:'#221f28',a:.4,d:.5});lathe('hull',[[S.r-.11,S.y1+.10],[S.r-.11,S.y0-.10]],60,{c:n?'#35282c':'#2b2832',a:.45,d:.7});
    for(const y of[S.y0-.10,S.y1+.10])tube('glow',loop(S.r+.045,y,72),.021,7,{c:GRN,a:.64,closed:true});
    range(S.n,i=>{const a0=ring0(i),am=a0+PI/S.n,w=2*S.r*Math.sin(PI/S.n);out(a0,S.r+.005,()=>{boxAt('hull',0,(S.y0+S.y1)/2,-.01,[.16,S.y1-S.y0+.22,.14],{c:'#20262a',a:.4,b:.016,d:.5});boxAt('glow',0,(S.y0+S.y1)/2,.066,[.05,S.y1-S.y0-.06,.016],{c:GRN,a:.62,b:0});});
      K.marks.islscr.push({X,Z,y:ISL.y,r:S.r,a0:a0+g,a1:a0+2*PI/S.n-g,i,n});out(am,S.r+.3,()=>light('area',[0,(S.y0+S.y1)/2,0],i%2?'#86ffc0':'#b6c8ff',15,{d:[0,-.5,1],sx:w*.9,sy:1.2,mood:1,sat:1}));out(am,S.r,()=>light('area',[0,S.y0-.16,0],GRN,7,{d:[0,-1,.3],sx:w,sy:.07,mood:1,sat:1}));
      rod('hull',[Math.cos(a0)*(S.r-.06),S.y1+.08,Math.sin(a0)*(S.r-.06)],[Math.cos(a0)*2.0,ISL.top-.34,Math.sin(a0)*2.0],.016,6,{c:'#1d1a20',d:.3});
      // спина кольца: рёбра, их видно снизу, от стойки
      for(const q of[.25,.5,.75]){const a=a0+q*2*PI/S.n;at(chain(RY(-H-a),T(0,0,-(S.r-.12))),()=>boxAt('hull',0,(S.y0+S.y1)/2,.02,[.2,S.y1-S.y0,.04],{c:q===.5?RUST2:'#4a3346',a:.5,b:.01,d:.5}));}});
    // табуреты
    const stool=(d,i)=>out(d*PI/180,ISL.seat,()=>{cyl('metal',.19,.03,18,{c:'#4a4650',a:.5,b:.008});cyl('metal',.03,.6,8,{c:C.steel});at(chain(T(0,.24,0),RX(H)),()=>ring('metal',.16,.011,20,5,{c:BR,d:.4}));rod('metal',[-.16,.24,0],[.16,.24,0],.008,5,{c:BR,d:.3});rod('metal',[0,.24,-.16],[0,.24,.16],.008,5,{c:BR,d:.3});at(T(0,.6,0),()=>{cyl('metal',.16,.03,16,{c:C.dark});at(T(0,.03,0),()=>lathe('leather',[[0,0],[.18,0],[.205,.03],[.205,.06],[.17,.09],[0,.1]],20,{c:['#6a2434','#33406a','#4a2f5e','#6a3a26'][(i+n)%4],a:.45}));});solid(-.16,.16,0,.7,-.16,.16);seat(0,.72,0,PI);});
    STOOLS.slice(0,first).forEach((d,i)=>stool(d,i));K.later(()=>STOOLS.slice(first).forEach((d,i)=>stool(d,i+first)));
    range(4,i=>at(RY(i*PI/4),()=>{solid(-.28,.28,0,2.75,-.66,.66);}));solid(-.45,.45,2.7,ISL.top,-.45,.45);
  });void rivet;void RZ;}
// подиумы с шестами: два уровня, нити по краю, лампа-колокол над артисткой
export function podiums2(K,{C}){const{at,lathe,tube,rod,cyl,light,solid}=K,h=ISL.podY,r=ISL.podR,q=ISL.podIn;
  ISL.pods.forEach(([x,z],i)=>at(T(x,ISL.y,z),()=>{
    lathe('hull',[[r-.05,0],[r-.03,.17],[r,.18],[r,.205],[r-.03,.215]],40,{c:'#241d30',a:.35,d:.8});lathe('metal',[[r-.02,.212],[q-.06,.212]],40,{c:[.13,.10,.15],a:.5,d:1});lathe('hull',[[q-.02,.21],[q-.02,h-.03],[q+.015,h-.02],[q+.015,h-.005],[q-.01,h]],40,{c:'#33264a',a:.35,d:.8});lathe('metal',[[q-.005,h],[.7,h],[0,h]],40,{c:[.15,.11,.16],a:.5,d:1.4});
    tube('glow',loop(r+.012,.155),.019,7,{c:VIO,a:.70,closed:true});tube('glow',loop(q+.022,h-.05),.017,7,{c:'#ff4fd0',a:.64,closed:true});tube('metal',loop(q,h+.004),.011,6,{c:C.brass,a:.3,d:.5,closed:true});range(16,k=>at(chain(RY(k*PI/8),T(0,.30,q-.02)),()=>at(RX(H),()=>cyl('metal',.013,.012,6,{c:C.brass,b:0,d:.3}))));
    range(4,k=>{const a=(k+.5)*H;light('area',[Math.cos(a)*(r+.06),.14,Math.sin(a)*(r+.06)],VIO,7,{d:[Math.cos(a),-.25,Math.sin(a)],sx:1.2,sy:.05,mood:1,sat:1});});
    lathe('metal',[[.17,h],[.16,h+.02],[.08,h+.035],[.042,h+.06],[.026,h+.1]],24,{c:'#b8b4aa',a:.2});const top=ISL.podTop-ISL.y;tube('metal',[[0,h+.08,0],[0,2.4,0],[0,4.2,0],[0,top,0]],.0225,14,{c:'#d9d6cd',a:.05,d:1});lathe('metal',[[.026,top-.22],[.05,top-.16],[.16,top-.1],[.16,top]],20,{c:'#b8b4aa',a:.2});
    at(T(0,ISL.lamp-ISL.y,0),()=>{lathe('hull',[[.06,.5],[.2,.46],[.34,.1],[.37,0],[.33,0],[.12,.3],[.03,.3]],26,{c:'#1b181f',a:.35,d:.7});lathe('glow',[[.05,.12],[.28,.08]],24,{c:'#c98aff',a:.7});for(const k of[0,1,2]){const a=k*2.094+.3;rod('hull',[Math.cos(a)*.2,.43,Math.sin(a)*.2],[Math.cos(a)*.4,ISL.podTop-ISL.lamp,Math.sin(a)*.4],.011,5,{c:'#1d1a20',d:.3});}
      light('spot',[0,.05,0],['#b45cff','#ff5cc8','#9a5cff','#c05cff'][i],210,{d:[0,-1,0],an:.46,r:.2,mood:1,sat:1});light('spot',[0,.05,0],'#ffd0b0',60,{d:[0,-1,0],an:.5,r:.2,mood:1});});
    K.marks.islCones.push([x,ISL.lamp,z]);range(4,k=>at(RY(k*PI/4),()=>{solid(-r*.92,r*.92,0,.212,-r*.38,r*.38);solid(-q*.92,q*.92,0,h,-q*.38,q*.38);}));solid(-.45,.45,h,2.6,-.45,.45);}));}
