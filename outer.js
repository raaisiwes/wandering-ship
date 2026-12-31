// Корабль снаружи: его видно на заставке. Одна единица здесь равна примерно пяти метрам.
// Нос смотрит в -Z, левый борт (-X) обращён к зрителю. Работает и в Node: тот же код отдаёт геометрию в Blender (tools/export.mjs … outer).
import {kit,T,RX,RY,RZ,chain} from './kit.js';
const PI=Math.PI,H=PI/2;
const C={org:'#b85a30',teal:'#3d8079',cream:'#c2b697',grey:'#6f767b',dark:'#33383c',yel:'#c9962c',red:'#96302a',steel:'#8d8b86',brass:'#b98a3e',copper:'#b5653a',black:'#17181a',rub:'#232426'};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sub=(a,b)=>a.map((v,i)=>v-b[i]),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
export const SUNL=nz([-.5,.55,-.7]); // откуда светит солнце, если смотреть от корабля
// места, которыми потом распоряжается vessel.js
export const PLACES={jets:[[-1.75,-.25,10.9,1.12],[1.75,-.25,10.9,1.12],[0,1.35,10.5,.56],[-6.15,-.5,8.75,.74],[6.15,-.5,8.75,.74]],nav:[[-6.15,.62,3.0,'#ff4a3a'],[6.15,.62,3.0,'#4aff8a'],[-.9,6.55,.6,'#ff4a3a'],[1.5,5.2,7.2,'#ffd9a0']],hall:[-3.62,.02,-2.35,7.6,2.72]};
export function outer(){
  const K=kit(77),{at,box,boxAt,quad,decal,rr,pick,light,rivet}=K;K.clean=.8;K.lights=[];
  // восьмигранное сечение корпуса: полуширина, низ, верх, верхний и нижний скос
  const sec=(w,y0,y1,ct,cb,z)=>[[-w,y0+cb],[-w,y1-ct],[-w+ct,y1],[w-ct,y1],[w,y1-ct],[w,y0+cb],[w-cb,y0],[-w+cb,y0]].map(p=>[...p,z]);
  // клетка борта: точка по долям u (вдоль) и v (вверх), и система координат в ней
  const cell=(A,B,C2,D)=>{const P=(u,v)=>lerp(lerp(A,D,u),lerp(B,C2,u),v),fr=(u,v)=>{const o=P(u,v),x=nz(sub(P(Math.min(1,u+.01),v),P(Math.max(0,u-.01),v))),y0=nz(sub(P(u,Math.min(1,v+.01)),P(u,Math.max(0,v-.01)))),n=nz(cr(x,y0)),y=cr(n,x);return[x[0],y[0],n[0],o[0],x[1],y[1],n[1],o[1],x[2],y[2],n[2],o[2]];};return{P,fr,A,B,C:C2,D};};
  // лист обшивки: чуть приподнят, края завалены
  const plate=(q,u0,u1,v0,v1,o={})=>{const g=.012,a=q.P(u0,v0),b=q.P(u1,v0),c=q.P(u1,v1),d=q.P(u0,v1),w=Math.hypot(...sub(b,a)),h=Math.hypot(...sub(d,a));if(w<.05||h<.05)return null;const m=q.fr((u0+u1)/2,(v0+v1)/2),n=[m[2],m[6],m[10]],lift=o.lift??rr(.012,.045),ou=K.R()*9,ov=K.R()*9,b1=Math.min(.03,w/5,h/5),S=[g/w,(g+b1)/w,1-(g+b1)/w,1-g/w],R=[g/h,(g+b1)/h,1-(g+b1)/h,1-g/h];
    const ch=K.grid(o.mat||'hull',3,3,(s,t,i,j)=>{const p=lerp(lerp(a,b,S[i]),lerp(d,c,S[i]),R[j]),e=i%3&&j%3?1:0;const du=i===0?-1:i===3?1:0,dv=j===0?-1:j===3?1:0,nn=nz(n.map((v,k)=>v+(m[k*4]*du+m[k*4+1]*dv)*.8));return{p:p.map((v,k)=>v+n[k]*(e?lift:-.02)),n:nn,u:S[i]*w*1.9+ou,v:R[j]*h*1.9+ov,s:S[i],t:R[j],a:e?undefined:.72};},w,h,{c:o.c,a:o.a??.4,d:o.d??1});
    const F={ch,o:q.P((u0+u1)/2,(v0+v1)/2).map((v,k)=>v+n[k]*lift),U:[m[0],m[4],m[8]],V:[m[1],m[5],m[9]],N:n,w,h};if(o.riv!==0&&w>.35&&h>.3)K.rivets(F,.055,rr(.16,.24),.013);return F;};
  // обшивка между двумя сечениями: каждая грань делится на листы разного цвета
  const skin=(S0,S1,o={})=>{const n=S0.length,F=[],su=o.su||1.25,sv=o.sv||.95;for(let i=0;i<n;i++){if(o.skip&&o.skip.includes(i))continue;const j=(i+1)%n,q=cell(S0[i],S0[j],S1[j],S1[i]);F[i]=q;
      K.grid('hull',1,1,(s,t)=>{const p=q.P(s,t),m=q.fr(.5,.5);return{p:p.map((v,k)=>v-[m[2],m[6],m[10]][k]*.012),n:[m[2],m[6],m[10]],u:p[2],v:p[1]+p[0]};},1,1,{c:C.black,a:.2,d:.25});
      const L=Math.max(Math.hypot(...sub(S1[i],S0[i])),Math.hypot(...sub(S1[j],S0[j]))),W=Math.max(Math.hypot(...sub(S0[j],S0[i])),Math.hypot(...sub(S1[j],S1[i]))),nu=Math.max(1,Math.round(L/su)),nv=Math.max(1,Math.round(W/sv));const cut=(o.cut&&o.cut[i])||null;
      let us=[0];for(let k=1;k<nu;k++)us.push(k/nu+rr(-.12,.12)/nu);us.push(1);
      for(let a=0;a<nu;a++){let v=0;const m=nv>1&&K.R()<.3?nv+1:nv;for(let b=0;b<m;b++){const v1=b===m-1?1:(b+1)/m+rr(-.1,.1)/m,u0=us[a],u1=us[a+1];const cx=(u0+u1)/2,cy=(v+v1)/2;if(cut&&cut(u0,u1,v,v1)){v=v1;continue;}
        const c=o.col?o.col(cx,cy,i):pick(o.pal||[C.cream,C.cream,C.grey,C.org]);const big=(u1-u0)*L>1&&(v1-v)*W>.7;if(K.R()<.025){at(q.fr(cx,cy),()=>box('grate',[(u1-u0)*L*.86,(v1-v)*W*.86,.02],{b:0,c:'#6d6a64'}));}else if(big&&K.R()<.3){const um=u0+(u1-u0)*rr(.35,.65);plate(q,u0,um,v,v1,{c});plate(q,um,u1,v,v1,{c:K.R()<.4?pick([C.grey,C.dark,C.teal,C.cream]):c});}else plate(q,u0,u1,v,v1,{c});v=v1;}}}
    return F;};
  const cap=(S,z,s,c)=>at(T(0,0,z),()=>K.extrude('hull',S.map(p=>[p[0],p[1]]),.06,{c,a:.35,d:.6}));
  const pipe=(P,r,c,o)=>K.pipe('metal',P,r,{c,a:.5,seg:8,...o});

  // ─── корпус ───
  const N0=sec(1.15,-1.35,.35,.38,.42,-13.1),N1=sec(2.35,-2.15,1.05,.6,.8,-11.3),N2=sec(3.05,-2.55,1.9,.85,1.0,-8.2),G0=sec(2.8,-2.3,1.7,.8,.9,-8.2),G1=sec(2.8,-2.3,1.7,.8,.9,-7.0),B0=sec(3.6,-2.85,2.6,.75,1.05,-7.0),B1=sec(3.6,-2.85,2.6,.75,1.05,3.0),R0=sec(3.05,-2.3,2.0,.7,.9,3.2),R1=sec(3.05,-2.3,2.0,.7,.9,3.8),E0=sec(3.95,-2.7,2.35,1.05,1.15,4.0),E1=sec(3.95,-2.7,2.35,1.05,1.15,8.8),E2=sec(3.25,-2.15,1.75,.9,1.0,10.1);
  const nose=(u,v,i)=>i===0||i===4?(v>.52?C.cream:C.org):i===2?C.org:C.cream;
  const teeth=[];
  skin(N0,N1,{col:nose,su:.95,sv:.6});const s1=skin(N1,N2,{col:(u,v,i)=>(i===0||i===4)&&v<.44?C.org:i===2?(u>.72?C.teal:C.org):K.R()<.1?C.grey:C.cream,su:1.05,sv:.75});cap(N0,-13.08,1,C.dark);
  cap(N2,-8.18,1,C.dark);skin(G0,G1,{pal:[C.dark,C.black,C.grey],su:.8,sv:.9});cap(B0,-6.98,1,C.dark);
  // полоса окон зала вырезана: на её месте светящаяся витрина
  const [hx,hy,hz,hl,hh]=PLACES.hall,z0=hz-hl/2,z1=hz+hl/2,y0=hy-hh/2,y1=hy+hh/2,side=[-2.85+1.05,2.6-.75],uz=z=>(z+7)/10,vy=y=>(y-side[0])/(side[1]-side[0]);
  const bodyCol=(u,v,i)=>{const z=-7+u*10;if(i===2)return pick([C.grey,C.grey,C.cream,C.dark]);if(i===1||i===3)return z>-1?C.teal:K.R()<.18?C.yel:C.org;if(i===7||i===5||i===6)return pick([C.grey,C.dark,C.grey]);return K.R()<.14?pick([C.grey,C.yel]):C.cream;};
  const body=skin(B0,B1,{col:bodyCol,skip:[0],su:1.4});
  { // левый борт собирается вокруг витрины
    const q=cell(B0[0],B0[1],B1[1],B1[0]);const bg=(a,b,c,d)=>K.grid('hull',1,1,(s,t)=>({p:q.P(a+(b-a)*s,c+(d-c)*t).map((v,k)=>k?v:v+.012),n:[-1,0,0],u:s*3,v:t}),(b-a)*10,(d-c)*3.6,{c:C.black,a:.2,d:.25});
    const U0=uz(z0),U1=uz(z1),V0=vy(y0),V1=vy(y1);bg(0,U0,0,1);bg(U1,1,0,1);bg(U0,U1,0,V0);bg(U0,U1,V1,1);
    const strip=(a,b,c,d,n,col,m=1)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)plate(q,a+(b-a)*i/n,a+(b-a)*(i+1)/n,c+(d-c)*j/m,c+(d-c)*(j+1)/m,{c:col(i,j)});};
    strip(0,U0,0,1,1,(i,j)=>j===1?C.teal:C.cream,4);strip(U1,1,0,1,1,(i,j)=>[C.grey,C.cream,C.cream,C.teal][j],4);strip(U0,U1,0,V0,6,i=>i%3===1?C.grey:C.org);strip(U0,U1,V1,1,5,i=>i===3?C.grey:C.cream);
  }
  cap(sec(3.6,-2.85,2.6,.75,1.05,0),2.98,1,C.dark);skin(R0,R1,{pal:[C.dark,C.black],su:.7,sv:.9});cap(sec(3.95,-2.7,2.35,1.05,1.15,0),4.02,1,C.dark);
  skin(E0,E1,{col:(u,v,i)=>i===0||i===4?(v>.72?C.yel:K.R()<.2?C.org:C.grey):i===2?pick([C.dark,C.grey]):pick([C.grey,C.cream,C.org]),su:1.3});
  skin(E1,E2,{pal:[C.dark,C.grey,C.dark],su:1.4});cap(E2,10.1,1,C.black);

  // ─── витрина зала: переплёт, козырёк, балкон с перилами ───
  at(chain(T(hx,hy,hz),RY(-H)),()=>{ // x вдоль корабля (вправо: к корме), y вверх, z наружу
    const w=hl,h=hh,fr=(x,y,a,b,z=.0,d=.2,c=C.dark)=>boxAt('hull',x,y,z,[a,b,d],{c,a:.5,b:.018});
    for(const s of[-1,1]){fr(s*(w/2+.05),0,.2,h+.3,.03,.3,C.yel);fr(0,s*(h/2+.05),w+.3,.2,.03,.3,C.yel);}
    for(let i=1;i<6;i++)fr((i/6-.5)*w,0,i%3?.09:.2,h,-.02,.24,i%3?C.dark:C.org);fr(0,.42,w,.12,-.02,.26,C.org);for(let i=0;i<6;i++){const x=((i+.5)/6-.5)*w;fr(x,-.55,w/6,.045,-.04,.1);for(const s of[-1,1])K.rivet;}
    // козырёк с лампами
    at(chain(T(0,h/2+.28,.36),RX(.42)),()=>{for(let i=0;i<9;i++)boxAt('hull',(i/9+.5/9-.5)*(w+.5),0,0,[(w+.5)/9-.02,.035,.72],{c:i%2?C.org:C.cream,a:.45,b:.01});});
    for(let i=0;i<10;i++){const x=((i+.5)/10-.5)*w;boxAt('glowB',x,h/2+.13,.42,[.12,.05,.05],{c:'#ffb45a',a:.62,b:.01});if(i%2)light('point',[x,h/2+.0,.5],'#ffab5e',10,{r:.06,g:'B'});}
    // мостки и перила
    for(let i=0;i<8;i++)boxAt('hull',((i+.5)/8-.5)*(w+.4),-h/2-.2,.42,[(w+.4)/8-.02,.06,.7],{c:i%3?C.grey:C.yel,a:.55,b:.012});
    for(let i=0;i<=12;i++)K.rod('metal',[(i/12-.5)*(w+.36),-h/2-.18,.74],[(i/12-.5)*(w+.36),-h/2+.3,.74],.016,5,{c:C.steel});for(const y of[.06,.18,.3])K.rod('metal',[-w/2-.18,-h/2+y,.74],[w/2+.18,-h/2+y,.74],y>.2?.022:.013,6,{c:y>.2?C.yel:C.steel});
    for(let i=0;i<5;i++)at(chain(T(((i+.5)/5-.5)*w,-h/2-.42,.3),RX(-.7)),()=>box('metal',[.07,.62,.07],{c:C.steel,a:.5}));
    light('area',[0,.1,.12],'#ffae62',210,{sx:w*.96,sy:h*.9,d:[0,0,1],u:[1,0,0],g:'B'});
  });

  // ─── вывеска на лесах ───
  at(chain(T(-3.25,4.08,-1.95),RY(-H)),()=>{const w=11.8,h=1.42;for(const y of[-.72,.72])K.rod('metal',[-w/2,y,-.12],[w/2,y,-.12],.045,8,{c:C.steel});for(let i=0;i<=8;i++){const x=(i/8-.5)*w;K.rod('metal',[x,-1.55,-.2],[x,.9,-.14],.038,6,{c:C.steel});if(i<8){K.rod('metal',[x,-.72,-.14],[x+w/8,.72,-.14],.022,5,{c:C.steel});K.rod('metal',[x,.72,-.14],[x+w/8,-.72,-.14],.022,5,{c:C.steel});}if(i%2===0)K.rod('metal',[x,.8,-.16],[x,-1.2,-1.5],.034,6,{c:C.steel});}
    for(let i=0;i<8;i++)boxAt('hull',((i+.5)/8-.5)*w,0,-.075,[w/8-.03,h,.05],{c:i%3===1?'#241f22':C.black,a:.3,b:.012});
    at(T(0,0,.03),()=>decal('sign',w*.985,w*.985*224/2048,{mat:'sign'}));light('area',[0,0,.2],'#ff3f72',120,{sx:w,sy:h*.7,d:[0,-.25,1],u:[1,0,0],g:'B'});
    for(const s of[-1,1])for(let i=0;i<5;i++)boxAt('glowB',s*(w/2+.12),(i-2)*.27,.0,[.07,.07,.05],{c:'#ffc46a',a:.7,b:.02});});

  // ─── рубка и морда ───
  const V0=sec(1.35,1.0,1.62,.2,.1,-11.05),V1=sec(1.95,1.05,2.95,.42,.1,-9.95),V2=sec(2.15,1.2,3.05,.5,.1,-8.0);
  {const S0=V0,S1=V1;const f=skin(S0,S1,{col:(u,v,i)=>i===2?C.dark:C.teal,skip:[2],su:.9,sv:.7});skin(V1,V2,{col:(u,v,i)=>i===2?(u>.6?C.org:C.cream):i===0||i===4?(v>.6?C.teal:C.cream):C.cream,su:.95,sv:.62});cap(V2,-7.98,1,C.dark);cap(V0,-11.04,1,C.teal);
    // лобовое стекло
    const q=cell(S0[2],S0[3],S1[3],S1[2]);K.grid('glowB',14,8,(s,t)=>{const p=q.P(1-t,s),m=q.fr(.5,.5),e=Math.min(1,Math.hypot((s-.5)*1.5,(t-.28)*1.25)*1.5);return{p,n:[-m[2],-m[6],-m[10]],u:s,v:t,c:[.98-.72*e,.80-.36*e,.48-.02*e],a:.42-.22*e};},1,1,{c:'#ffb35c'});
    for(let k=0;k<=4;k++){const a=q.P(-.01,k/4),b=q.P(1.01,k/4);K.rod('metal',a,b,k%4?.045:.075,8,{c:k%4?C.dark:C.yel});}for(const u of[0,.52,1]){const a=q.P(u,-.01),b=q.P(u,1.01);K.rod('metal',a,b,u===.52?.035:.075,8,{c:u===.52?C.dark:C.yel});}
    // козырёк рубки, фары
    at(chain(T(0,3.0,-10.15),RX(-.18)),()=>{box('hull',[3.5,.09,.8],{c:C.org,a:.5,b:.02});for(const s of[-1,1])boxAt('hull',s*1.78,-.12,0,[.09,.32,.8],{c:C.org,a:.5,b:.02});});
    for(const s of[-1,1])for(const k of[0,1])at(chain(T(s*(1.05+k*.5),3.24,-10.3),RX(-H-.08)),()=>{K.lathe('metal',[[.05,-.2],[.17,-.05],[.19,.1],[.16,.1]],14,{c:C.dark,a:.5});at(chain(T(0,.075,0),RX(-H)),()=>K.grid('glowB',12,1,(a,b)=>({p:[Math.cos(a*2*PI)*.16*b,Math.sin(a*2*PI)*.16*b,0],n:[0,0,1],u:0,v:0}),.3,.1,{c:'#ffe2b0',a:.72}));});
    light('spot',[0,3.3,-10.6],'#ffe0b0',60,{an:.9,d:[0,-.55,-1],r:.1,g:'B'});light('area',[0,2.3,-10.6],'#ffb878',26,{sx:2.4,sy:.7,d:[0,.4,-1],u:[1,0,0],g:'B'});
    for(const s of[-1,1])for(let i=0;i<3;i++)port(s*(1.96+i*.06),2.02,-9.45+i*.6,s,.17);
  }
  function port(x,y,z,s,r,c='#ffb45c',a=.5){at(chain(T(x,y,z),RY(s*H)),()=>{K.ring('metal',r*1.16,r*.2,18,6,{c:C.brass});at(T(0,0,.012),()=>K.grid('glowB',14,1,(q,b)=>({p:[Math.cos(q*2*PI)*r*b,Math.sin(q*2*PI)*r*b,0],n:[0,0,1],u:0,v:0,a:a*(1-.35*b)}),.3,.1,{c,a}));});}
  // пасть: тёмная полоса и зубы на обеих скулах
  for(const s of[-1,1]){const pt=(a,b)=>{ // a вдоль 0..1 от носа, b по высоте
      const A=s<0?[N0[0],N0[1],N1[1],N1[0]]:[N0[5],N0[4],N1[4],N1[5]],B=s<0?[N1[0],N1[1],N2[1],N2[0]]:[N1[5],N1[4],N2[4],N2[5]],k=a<.4?0:1,q=k?B:A,u=k?(a-.4)/.6:a/.4;return lerp(lerp(q[0],q[3],u),lerp(q[1],q[2],u),b);},n=s<0?[-1,0,0]:[1,0,0];
    const top=a=>.50+.24*a*a+.02,bot=a=>.12+.10*a-.02*Math.cos(a*3),off=.075;const nn=a=>{const p=pt(a-.02,.4),q=pt(a+.02,.4),t=nz(sub(q,p));return nz(cr(t,[0,1,0]).map(v=>v*(s<0?1:-1)));},P=(a,b,o)=>{const m=nn(a);return pt(a,b).map((v,k)=>v+m[k]*o);};
    K.grid('hull',18,4,(u,t)=>{const a=.02+u*.76,b=bot(a)+(top(a)-bot(a))*t;return{p:P(a,b,off),n:nn(a),u:u*4,v:t*1.4};},3.6,.7,{c:'#3a0f10',a:.18});
    // губы
    for(const f of[top,bot]){const L=[];for(let i=0;i<=18;i++){const a=.02+i/18*.76;L.push(P(a,f(a),off+.02));}K.tube('hull',L,.055,8,{c:C.red,a:.35});}
    const tooth=(a,b0,b1,w,e)=>{const m=nn(a),A=P(a-w,b0,off+.01),B=P(a+w,b0,off+.01),D=P(a,b1,off+.03),c=lerp(A,B,.5).map((v,k)=>v+m[k]*.12);K.grid('hull',2,1,(u,t,i,j)=>{const base=i===0?A:i===2?B:c,p=j?lerp(base,D,.96):base;return{p,n:nz(m.map((v,k)=>v+(i-1)*(k===2?.55*1:0))),u:p[2]*2,v:p[1]*2};},.3,.4,{c:'#e9ddc0',a:e?.62:.22});};
    for(let i=0;i<11;i++){const a=.055+i*.066,g=top(a)-bot(a);tooth(a,top(a)-.015,top(a)-g*(i%2?.58:.72),.027,i===4);if(i<10)tooth(a+.033,bot(a+.033)+.015,bot(a+.033)+g*(i%2?.42:.34),.024,i===7&&s<0);}
    // глаз над пастью: нарисованный люк
    at(chain((()=>{const m=nn(.5),p=P(.47,1.0,.02);return[m[2]*-1*(s<0?-1:1),0,m[0],p[0],0,1,0,p[1]-.28,m[0]*(s<0?1:-1),0,m[2],p[2]];})(),T(0,0,.02)),()=>{});
  }
  { // язык-трап под носом, убран внутрь; якорь
    at(chain(T(-1.72,-1.35,-11.95),RY(-H-.62)),()=>{K.lathe('metal',[[0,0],[.16,0],[.16,.2],[0,.2]],10,{c:C.dark});});
    for(const s of[-1,1])at(chain(T(s*2.72,-1.62,-9.3),RZ(s*.1)),()=>{K.rod('metal',[0,.55,0],[0,-.35,0],.06,8,{c:C.steel});at(T(0,-.35,0),()=>K.ring('metal',.34,.055,12,6,{c:C.steel,from:PI,to:2*PI}));at(T(0,.6,0),()=>K.ring('metal',.1,.03,10,6,{c:C.steel}));K.rod('metal',[0,.28,-.26],[0,.28,.26],.04,6,{c:C.steel});});
  }
  // плюшевый мишка в шлеме, привязан на носу вместо фигуры
  at(chain(T(0,1.02,-12.0),RX(.06),RY(.62)),()=>{const fur='#b9783f',lt='#e2bd8a',ball=(m,x,y,z,rx,ry,rz,o)=>at([rx,0,0,x,0,ry,0,y,0,0,rz,z],()=>{const P=[];for(let i=0;i<=10;i++){const a=-H+PI*i/10;P.push([Math.max(0,Math.cos(a)),Math.sin(a)]);}K.lathe(m,P,18,o);});
    const f={c:fur,a:.3};ball('leather',0,.42,0,.42,.46,.38,f);ball('leather',0,.42,-.16,.29,.34,.26,{c:lt});ball('leather',0,1.08,-.03,.36,.33,.33,f);ball('leather',0,1.0,-.30,.16,.13,.13,{c:lt});ball('plain',0,1.06,-.42,.055,.042,.035,{c:'#1a1210',a:.1});for(const s of[-1,1]){ball('leather',s*.27,1.36,0,.13,.13,.08,f);ball('leather',s*.27,1.36,-.05,.075,.075,.05,{c:lt});ball('plain',s*.13,1.15,-.325,.042,.048,.03,{c:'#120c0a',a:.05});at(chain(T(s*.4,.55,-.16),RZ(s*.75),RX(-.9)),()=>ball('leather',0,-.18,0,.13,.3,.13,f));at(chain(T(s*.27,.1,-.3),RX(-1.25),RZ(s*.16)),()=>{ball('leather',0,-.12,0,.16,.32,.16,f);ball('leather',0,-.45,.02,.15,.06,.15,{c:lt});});}
    K.tube('leather',[[-.12,.76,-.33],[-.3,.83,-.1],[-.3,.82,.2],[0,.8,.34],[.3,.82,.2],[.3,.83,-.1],[.12,.76,-.33]],.06,8,{c:'#a5262a'});ball('leather',.15,.6,-.35,.08,.2,.035,{c:'#a5262a'});
    // ремни
    for(const y of[.32,.62]){const L=[];for(let i=0;i<=20;i++){const a=i/20*2*PI;L.push([Math.cos(a)*.475,y+.02*Math.sin(a*3),Math.sin(a)*.43]);}K.tube('plain',L,.026,6,{c:C.yel,a:.6});}K.rod('metal',[0,-.25,.52],[0,.95,.42],.05,8,{c:C.steel});for(const s of[-1,1])K.rod('cable',[s*.45,.4,.1],[s*.95,-.55,.55],.016,5,{c:'#26292b'});
    // гирлянда на ушах
    K.hang([-1.05,.35,.9],[-.27,1.46,0],.05,.011,{n:6});K.hang([.27,1.46,0],[1.05,.35,.9],.05,.011,{n:6});});

  // ─── верх: мачты, тарелка, грузы, оранжерея ───
  const deck=2.62;
  at(T(.75,deck,-5.6),()=>{K.lathe('hull',[[1.02,0],[1.02,.18],[.9,.24]],20,{c:C.dark,a:.5});K.lathe('glowB',(()=>{const P=[];for(let i=0;i<=7;i++){const a=H*i/7;P.push([.88*Math.cos(a),.22+.62*Math.sin(a)]);}return P;})(),16,{c:'#4a8a5a',a:.17});for(let i=0;i<8;i++){const a=i*PI/4,P=[];for(let k=0;k<=8;k++){const b=H*k/8;P.push([Math.cos(a)*.9*Math.cos(b),.23+.64*Math.sin(b),Math.sin(a)*.9*Math.cos(b)]);}K.tube('metal',P,.022,5,{c:C.brass});}light('point',[0,.5,0],'#7affa8',14,{r:.5,g:'B'});});
  // большая тарелка
  at(chain(T(1.0,deck+.1,1.35),RY(2.5)),()=>{K.cyl('hull',.62,.32,16,{c:C.grey,a:.5});K.cyl('metal',.2,1.1,12,{c:C.steel});at(chain(T(0,1.35,0),RX(-1.0)),()=>{const P=[];for(let i=0;i<=8;i++){const r=1.55*i/8;P.push([r,.42*(r/1.55)**2]);}K.lathe('hull',P,30,{c:C.cream,a:.45});K.lathe('hull',P.slice().reverse().map(p=>[p[0],p[1]-.05]),30,{c:C.grey,a:.5});K.ring;at(chain(T(0,.42,0),RX(H)),()=>K.ring('metal',1.55,.05,30,6,{c:C.org}));for(let i=0;i<3;i++){const a=i*2.094;K.rod('metal',[Math.cos(a)*1.2,.27,Math.sin(a)*1.2],[0,1.25,0],.025,5,{c:C.steel});}at(T(0,1.15,0),()=>K.lathe('metal',[[0,0],[.12,0],[.16,.2],[0,.24]],10,{c:C.dark}));});});
  // мачта с флажками и антеннами
  at(T(-.9,deck,.6),()=>{K.tube('metal',[[0,0,0],[0,3.85,0]],t=>.085-.05*t,8,{c:C.steel});for(const[y,w]of[[1.5,1.5],[2.5,1.1],[3.2,.7]]){K.rod('metal',[-w/2,y,0],[w/2,y,0],.025,6,{c:C.steel});for(let i=0;i<=4;i++)K.rod('metal',[(i/4-.5)*w,y,0],[(i/4-.5)*w,y+.3,0],.013,4,{c:C.steel});}for(const[a,b]of[[-2,-3],[2.6,-2.6],[2.2,2.6],[-2,2.4]])K.rod('cable',[0,3.3,0],[a,.02,b],.014,4,{c:'#26292b'});});
  at(T(2.4,deck,-2.6),()=>{K.tube('metal',[[0,0,0],[.1,2.4,.1]],.04,6,{c:C.steel});K.tube('metal',[[.35,0,.2],[.35,1.7,.25]],.03,6,{c:C.steel});at(T(.1,2.4,.1),()=>K.lathe('metal',[[0,0],[.1,.02],[.1,.16],[0,.2]],10,{c:C.red}));});
  // контейнеры на корме
  {const cc=[C.teal,C.org,C.yel,C.red,C.cream,C.grey];let k=0;for(const[x,y,z,ry]of[[-2.0,2.35,5.0,0],[-.45,2.35,5.05,.03],[-2.0,2.35,7.15,-.04],[-.4,2.35,7.1,0],[-1.9,3.35,5.2,.05],[-1.2,3.35,7.05,.12],[1.35,2.35,4.75,H]]){const c=cc[k++%6];at(chain(T(x,y+.5,z),RY(ry)),()=>{const F=box('hull',[1.42,.96,1.95],{c,a:.5,b:.03});for(const s of[-1,1])for(let i=0;i<9;i++)boxAt('hull',s*.72,0,(i/8-.5)*1.7,[.045,.84,.09],{c,a:.6,b:.012});for(let i=0;i<7;i++)boxAt('hull',(i/6-.5)*1.2,0,-.985,[.09,.84,.045],{c,a:.6,b:.012});K.decalOn(F.x,k%2?'fuel':'cargo',.1,.05,.9,k%2?.28:.45,0,{});for(const z2 of[-.6,.6]){boxAt('plain',0,.49,z2,[1.46,.02,.09],{c:C.yel,a:.7,b:.004});for(const s of[-1,1])boxAt('plain',s*.755,0,z2,[.02,.98,.09],{c:C.yel,a:.7,b:.004});}});}}
  // кран
  at(chain(T(2.35,2.35,6.7),RY(-.5)),()=>{K.cyl('hull',.42,.45,14,{c:C.yel,a:.5});boxAt('hull',0,.85,0,[.6,.8,.6],{c:C.yel,a:.5});at(T(-.31,.95,-.05),()=>at(RY(-H),()=>quad('glowB',.34,.3,{c:'#ffb45c',a:.4})));const A=[0,1.2,0],B=[-2.3,3.1,-.7];for(const[dy,dz]of[[0,-.13],[0,.13],[.26,0]])K.rod('metal',[A[0],A[1]+dy,A[2]+dz],[B[0],B[1]+dy*.4,B[2]+dz*.5],.03,6,{c:C.yel});for(let i=0;i<10;i++){const t=i/10,u=(i+1)/10,p=lerp(A,B,t),q=lerp(A,B,u);K.rod('metal',[p[0],p[1],p[2]-.13*(1-t*.5)],[q[0],q[1]+.2,q[2]],.014,4,{c:C.yel});K.rod('metal',[p[0],p[1],p[2]+.13*(1-t*.5)],[q[0],q[1]+.2,q[2]],.014,4,{c:C.yel});}K.rod('cable',B,[B[0],B[1]-1.1,B[2]],.014,4,{c:'#26292b'});at(T(B[0],B[1]-1.2,B[2]),()=>K.ring('metal',.1,.03,10,6,{c:C.steel,from:-2.4,to:1.6}));});
  // гирлянда через весь корабль
  {const P=[[-1.2,5.0,-8.9],[-.9,6.3,.6],[2.35,5.0,6.7],[-1.9,4.45,7.9]];at(T(-1.2,3.02,-8.9),()=>K.rod('metal',[0,0,0],[0,2,0],.035,6,{c:C.steel}));K.marks.lights=[];for(let i=0;i<3;i++){const L=K.hang(P[i],P[i+1],i===0?.9:.55,.014,{n:i===0?18:14});for(let k=1;k<L.length-1;k++){const p=L[k],c=['#ffb04a','#ff5a7a','#5ad8d0','#ffd76a'][k%4];at(T(p[0],p[1]-.07,p[2]),()=>K.lathe('glowB',[[0,-.06],[.045,-.03],[.045,.02],[.018,.06]],8,{c,a:.75}));}}}

  // ─── низ и бока ───
  for(const[y,x,r,c]of[[-2.15,-3.2,.13,C.copper],[-2.42,-2.95,.09,C.steel],[-2.62,-2.7,.11,C.org]])pipe([[x+.55,y,-7.7],[x,y,-7.2],[x,y,3.4],[x-.2,y,4.4],[x-.2,y,8.0]],r,c,{fl:1.6});
  for(const s of[-1,1]){ // гондолы на пилонах
    at(T(s*5.0,-.35,5.7),()=>{at(RZ(s*-.1),()=>{box('hull',[2.0,.5,2.2],{c:C.grey,a:.5,b:.05});boxAt('hull',0,.3,-.2,[1.9,.12,1.5],{c:C.org,a:.5,b:.03});for(let i=0;i<4;i++)boxAt('hull',(i/3-.5)*1.4,-.3,0,[.1,.16,2.0],{c:C.dark,a:.5});});});
    at(chain(T(s*6.15,-.5,2.6),RX(H)),()=>{ // ось Y вдоль корабля к корме
      K.lathe('hull',[[0,-1.0],[.36,-.86],[.72,-.42],[.88,.1],[.92,.6]],26,{c:C.org,a:.5});K.lathe('hull',[[.92,.6],[.96,.62],[.96,1.5],[.92,1.52]],26,{c:C.cream,a:.45});K.lathe('hull',[[.92,1.52],[.92,2.9]],26,{c:C.grey,a:.5});K.lathe('hull',[[.92,2.9],[.98,2.94],[.98,3.7],[.9,3.75]],26,{c:C.teal,a:.45});K.lathe('hull',[[.9,3.75],[.9,4.8],[.8,5.0]],26,{c:C.dark,a:.5});
      for(let i=0;i<14;i++){const a=i/14*2*PI;at(chain(RY(a),T(.93,2.2,0)),()=>box('metal',[.08,1.2,.05],{c:C.steel,a:.5}));}
      K.lathe('metal',[[.62,4.9],[.7,5.2],[.86,5.9],[.92,6.15],[.86,6.15],[.66,5.5],[.5,5.1]],26,{c:C.dark,a:.55});});
    for(let i=0;i<2;i++)at(T(s*3.75,.9-i*2.2,5.2),()=>K.rod('metal',[0,0,0],[s*2.0,-.8+i*1.3,1.0*(i?1:-1)],.07,8,{c:C.steel}));
    // иллюминаторы кают на корме и правом борту
    for(let i=0;i<5;i++)port(s*4.0,.72,4.55+i*.86,s,.19,i===2?'#7ad8ff':'#ffb45c',i===3?.14:.5);for(let i=0;i<4;i++)port(s*4.0,-.55,4.9+i*.86,s,.15,'#ffb45c',i===1?.12:.42);if(s>0)for(let i=0;i<9;i++)port(3.65,.6,-6+i*1.0,1,.2);
    for(let i=0;i<4;i++)port(s*3.0,.95,-10.0+i*.5+.1,s,.0001);
    light('point',[s*4.45,.75,6.2],'#ffae60',14,{r:.4,g:'B'});
  }
  // ворота трюма с полосами, лебёдка, надпись
  at(chain(T(-4.0,-1.05,7.7),RY(-H)),()=>{boxAt('hull',0,0,.04,[1.7,1.15,.1],{c:C.dark,a:.5,b:.03});for(let i=0;i<5;i++)boxAt('hull',0,-.45+i*.225,.1,[1.55,.19,.05],{c:i%2?C.yel:C.org,a:.55,b:.015});at(T(0,-.66,.11),()=>decal('stripe',1.8,.14));at(T(0,.72,.06),()=>decal('stripe',1.8,.12));});
  at(chain(T(-3.68,-.15,1.98),RY(-H)),()=>decal('emblem',1.35,1.35));at(chain(T(-3.99,-.1,9.2),RY(-H)),()=>{});
  at(chain(T(-2.21,2.0,-8.45),RY(-H)),()=>decal('num7',.6,.6));at(chain(T(3.68,.0,-3),RY(H)),()=>decal('emblem',2.4,2.4));at(chain(T(-3.68,1.45,2.1),RY(-H)),()=>decal('cat',.7,.7));
  // наружные коробки, лючки, кабели
  for(let i=0;i<70;i++){const s=K.R()<.6?-1:1,z=rr(-6.4,8.4),b=z<3.1,w=b?3.6:3.95;if(b&&s<0&&z>z0-.4&&z<z1+.4)continue;if(z>2.9&&z<4.1)continue;const y=b?rr(-1.6,1.6):rr(-1.4,1.1);if(!b&&s<0&&(Math.abs(y-.72)<.45||Math.abs(y+.55)<.35||y<-.4&&z>6.6))continue;if(b&&s<0&&z>1.2)continue;const a=rr(.14,.5),h=rr(.1,.4);boxAt('hull',s*(w+.06),y,z,[.16,h,a],{c:pick([C.grey,C.dark,C.org,C.teal]),a:.55,b:.015});if(K.R()<.4)K.rod('metal',[s*(w+.08),y,z],[s*(w+.08),y+(K.R()<.5?1:-1)*rr(.3,.7),z],.02,5,{c:C.steel});}
  for(let i=0;i<60;i++){const z=rr(-6.6,2.6),x=rr(-2.6,2.7);if(Math.hypot(x-.75,z+5.6)<1.35||Math.hypot(x-1,z-1.35)<1)continue;const a=rr(.2,.75),h=rr(.08,.34);boxAt('hull',x,deck+h/2,z,[a,h,rr(.2,.8)],{c:pick([C.grey,C.dark,C.cream,C.dark]),a:.5,b:.02});if(K.R()<.35)at(T(x,deck+h,z),()=>K.cyl('metal',.07,rr(.1,.4),8,{c:C.steel}));}
  for(const[x,z]of[[-1.7,-5.9],[2.2,-.4],[-2.2,1.8]])at(T(x,deck,z),()=>{K.lathe('hull',[[.3,0],[.3,.3],[.36,.34],[.36,.42],[.26,.42]],14,{c:C.dark,a:.5});});
  // сопла
  for(const[i,[x,y,z,r]]of PLACES.jets.entries())if(i<3)at(chain(T(x,y,z-1.2),RX(H)),()=>{K.lathe('hull',[[r*.92,0],[r*1.02,.05],[r*1.02,.32],[r*.86,.38]],28,{c:C.org,a:.5});K.lathe('metal',[[r*.7,.3],[r*.82,.6],[r*1.02,1.15],[r*1.08,1.5],[r*1.0,1.5],[r*.72,.85],[r*.4,.45],[0,.42]],28,{c:C.dark,a:.55});for(let k=0;k<10;k++){const a=k/10*2*PI;at(chain(RY(a),T(r*.9,.75,0),RZ(-.32)),()=>box('metal',[.05,.8,.09],{c:C.steel,a:.5}));}});
  for(const[x,y,z,r]of PLACES.jets)light('point',[x,y,z+.7],'#58b8ff',r*46,{r:r*.6,g:'B'});
  K.seats=[];return K;
}
