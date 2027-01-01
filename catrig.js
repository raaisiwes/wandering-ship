// Тело кошки: лапы стоят на полу и переступают по очереди, таз идёт за плечами, спина гнётся, хвост догоняет.
// Поза собирается из чисел (POSE) и плавно перетекает из одной в другую; модель делает tools/cat.py.
import {bowMesh} from './shops.js';import * as THREE from 'three';import {SAFE} from './look.js';import {lit} from './hero.js';
const V=THREE.Vector3,Q=THREE.Quaternion,v3=(x=0,y=0,z=0)=>new V(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const TA={i2:Int16Array,u2:Uint16Array,i1:Int8Array,u1:Uint8Array},b64=s=>{const r=atob(s),q=new Uint8Array(r.length);for(let i=0;i<q.length;i++)q[i]=r.charCodeAt(i);return q.buffer;};
let M=null;export const catReady=()=>!!M;
export async function loadCat(load){if(M)return;const h=await load(),g=new THREE.BufferGeometry();for(const[k,t,sz,s]of h.arrays){const a=new TA[t](b64(s));if(k==='index')g.setIndex(new THREE.BufferAttribute(a,1));else g.setAttribute(k,new THREE.BufferAttribute(a,sz,k!=='skinIndex'));}g.boundingSphere=new THREE.Sphere(v3(0,.2,0),1.2);M={g,h,at:h.at.map(a=>v3(...a)),n:Object.fromEntries(h.names.map((n,i)=>[n,i])),H:v3(...h.head)};}
// ph/pc высота таза и плеч, L расстояние между ними, pp/cp наклон, ar выгиб спины, cu изгиб вбок, ro крен,
// na шея вверх, nl её вылет, hp/hy/hr голова, ff/fh/fs лапы вперёд и вширь, hf пятка на полу,
// tb/tc/ty хвост: у основания, загиб, вбок; op глаза, jaw рот, ea уши назад
const S0={ph:.210,pc:.207,L:.180,pp:0,cp:0,ar:0,cu:0,ro:0,na:1.12,nl:1,hp:.05,hy:0,hr:0,ff:0,fh:0,fs:0,fi:0,hf:0,tb:.35,tc:.10,ty:0,op:1,jaw:0,ea:0};
export const POSE={stand:{},walk:{na:.98,hp:.10,tb:.75,tc:.14},trot:{na:.90,hp:.10,tb:.9,tc:.05},run:{ph:.196,pc:.192,na:.62,hp:.05,tb:.15,tc:.03,ea:.35},
  sit:{ph:.080,pc:.226,L:.128,pp:.95,cp:.62,ar:.012,na:1.25,fh:.118,ff:-.040,hf:1,fs:.010,tb:-.25,tc:.02,ty:.72},
  loaf:{ph:.080,pc:.088,L:.160,cp:.06,ar:.020,na:1.22,hp:.02,ff:.012,fh:.082,fs:-.006,fi:.30,hf:1,tb:-.12,tc:.0,ty:.80,op:.45},
  curl:{ph:.070,pc:.064,L:.176,ar:.006,cu:2.25,ro:.45,na:-.10,nl:.9,hp:.30,hy:.95,hr:.35,ff:.0,fh:.085,fs:-.012,fi:.85,hf:1,tb:-.10,tc:0,ty:.62,op:0},
  eat:{ph:.146,pc:.126,L:.168,cp:-.10,na:-.25,hp:.85,ff:.020,fh:.055,hf:.55,fs:.006,tb:-.18,tc:.02,ty:.30,op:.55,ea:.15},
  drink:{ph:.158,pc:.118,L:.168,cp:-.14,na:-.30,hp:.70,ff:.024,fh:.040,hf:.45,tb:-.12,tc:.02,ty:.22,op:.6,ea:.1},
  reach:{ph:.190,pc:.470,L:.255,pp:.95,cp:1.15,na:1.2,hp:-.25,fh:.02,hf:.1,tb:-.2,tc:.12,ty:.2,op:.75,ea:.3},
  long:{ph:.232,pc:.102,L:.190,pp:-.30,cp:-.15,ar:-.018,na:.75,hp:-.15,ff:.115,fh:-.028,tb:1.25,tc:-.16,op:.15,ea:.2},
  love:{ph:.220,pc:.208,L:.168,pp:-.18,ar:.020,na:1.12,hp:-.32,hr:.28,tb:1.50,tc:-.10,op:.12},
  crouch:{ph:.116,pc:.108,L:.172,cp:.18,na:1.1,hp:-.25,ff:.0,fh:.075,hf:.8,tb:.05,tc:.05,op:1},
  air:{ph:.205,pc:.214,L:.212,cp:.20,na:.7,hp:.0,tb:.25,tc:-.05}};
const FEET=[['L',1,0,.0],['R',-1,0,.5],['L',1,1,.75],['R',-1,1,.25]]; // передняя левая, правая, задняя левая, правая: сдвиг шага (шагом)
const OFF={walk:[0,.5,.75,.25],trot:[0,.5,.5,0],run:[.52,.62,.0,.1]};
const mk=(U,out)=>new THREE.ShaderMaterial({uniforms:U,vertexColors:true,defines:{OUT:out,HY:M.H.y.toFixed(5),HZ:M.H.z.toFixed(5),HS:M.h.hs.toFixed(3)},side:out?THREE.BackSide:THREE.FrontSide,vertexShader:SAFE+`#include <common>
#include <skinning_pars_vertex>
varying vec3 vN,vP,vB,vC;varying float vK;
void main(){vec3 transformed=position*float(${M?M.h.scale:1});vB=transformed;vC=color.rgb;vK=color.a*2.55;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vN=nz(objectNormal);if(OUT==1){float d=distance(cameraPosition,w.xyz);w.xyz+=vN*clamp(d*.0016,.0010,.0065);}vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:SAFE+`uniform float uOn,uA,uJ;uniform vec3 uLd,uRd;uniform vec3 uLc,uRc;varying vec3 vN,vP,vB,vC;varying float vK;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
void main(){
#if OUT==1
gl_FragColor=vec4(.0035,.0025,.003,1.);
#else
vec3 n=nz(vN),v=nz(cameraPosition-vP),r=nz(cross(v,vec3(0.,1.,0.))),l=nz(mix(vec3(.3,.9,.2),uLd,uOn)*.8+v*.55+r*.3+vec3(0.,.25,0.));float d=dot(n,l)*.5+.5;vec3 f=(vC-.5)*2.5,c;
// шерсть: короткие штрихи пером вдоль тела и вниз по лапам
float leg=step(vB.y,.15),a=leg>.5?atan(vB.x-.04*sign(vB.x),vB.z+.02)*.02:atan(vB.x,vB.y-.21)*.055,b=leg>.5?vB.y:vB.z+vB.y*.35;vec2 q=vec2(a*620.,b*62.);q.x+=vn(vec2(b*30.,a*60.))*3.;float s=vn(q)*.6+vn(q*vec2(2.1,1.7)+7.)*.4,fd=1.-smoothstep(.25,.9,length(fwidth(q)));
float ink=smoothstep(.62,.70,s)*fd,hi=smoothstep(.34,.27,s)*fd;d+=(s-.5)*.16*fd;
float t=smoothstep(.50,.53,d),u=smoothstep(.30,.33,d);vec3 sh=mix(mix(vec3(.26,.20,.25),vec3(.56,.48,.50),u),vec3(1.),t);
// окрас: границы белого, чёрного и полос чёткие, с клочками шерсти
float jg=(vn(vec2(a*780.,b*150.))-.5)*.62*fd;vec3 w3=fwidth(f)*.7+.015;float W=smoothstep(-w3.x,w3.x,f.x+jg),K=smoothstep(-w3.y,w3.y,f.y+jg),Z=smoothstep(-w3.z,w3.z,f.z+jg*.8);
c=mix(vec3(.80,.33,.075),vec3(.90,.47,.15),smoothstep(.1,-1.,f.z));c=mix(c,vec3(.34,.105,.022),Z);c=mix(c,vec3(.050,.038,.045),K);c=mix(c,vec3(.90,.84,.74),W);
if(vK<.5){c*=mix(1.,.55,ink*(.35+.65*(1.-t)));c*=1.+.22*hi*t;
vec2 m=vec2(vB.x,vB.y-HY)/HS;float mx=abs(m.x);m.y+=.0200+.0036*sin(min(mx,.0170)*251.);float mz=(vB.z-HZ)/HS;if(mz>.022&&mx<.0160){float op=.0075*uJ;if(m.y<.0005&&m.y>-.0006-op){c=vec3(.012,.004,.006);if(uJ>.12&&m.y<-.0007)c=mix(vec3(.46,.10,.11),vec3(.13,.02,.035),step(.0085,mx));}if(mz>.040&&abs(m.x)<.0006&&m.y>0.&&m.y<.0105)c*=.15;}
}else if(vK<1.5)c=vec3(.010,.007,.009);else{c=vec3(.80,.36,.34)*(.72+.28*t);c*=1.+.5*step(.93,dot(n,nz(l+v)));}
float e=dot(n,v),rm=smoothstep(.62,.70,1.-e);c=c*sh*1.38*mix(vec3(1.),mix(vec3(1.),uLc,.38)*uA*1.02,uOn)+mix(vec3(.3,.17,.5),uRc*.55,uOn)*rm*smoothstep(-.1,.4,dot(n,uRd))*.55;gl_FragColor=vec4(max(c,vec3(0.)),1.);
#include <colorspace_fragment>
#endif
}`});
const qB=(()=>{const a=v3(),b=v3(),c=v3(),m=new THREE.Matrix4();return(o,d,n)=>{c.copy(d).normalize();b.copy(n).addScaledVector(c,-n.dot(c));if(b.lengthSq()<1e-8)b.set(c.y,-c.x,.01);b.normalize();a.crossVectors(b,c);m.makeBasis(a,b,c);return o.setFromRotationMatrix(m);};})();
export class CatRig{
  constructor(low){const h=M.h,U=this.U={uJ:{value:0},uOn:{value:0},uA:{value:1},uLd:{value:v3(0,1,0)},uLc:{value:new THREE.Color(1,1,1)},uRd:{value:v3(0,1,-1)},uRc:{value:new THREE.Color(.5,.3,.8)}},root=this.root=new THREE.Group();
    this.b=h.names.map((n,i)=>{const o=new THREE.Bone();o.name=n;o.position.copy(M.at[i]);root.add(o);return o;});const inv=M.at.map(a=>new THREE.Matrix4().makeTranslation(-a.x,-a.y,-a.z));
    const sk=new THREE.Skeleton(this.b,inv);for(const o of low?[0]:[1,0]){const m=new THREE.SkinnedMesh(M.g,mk(U,o));m.bind(sk,new THREE.Matrix4());m.frustumCulled=false;root.add(m);}
    this.P={...S0};this.to='stand';this.c=v3(0,0,0);this.yaw=0;this.hyaw=0;this.h=v3(0,0,-S0.L);this.y=0;this.ph=0;this.v=0;this.f=FEET.map(()=>({p:v3(),a:v3(),t:v3(),s:-1,q:0,l:0}));this.tl=[...Array(7)].map(()=>v3());this.tv=this.tl.map(()=>v3());this.ex={};this.t=0;this.bl=2;this.first=true;this.sq=0;this.pur=0;
    // глаза, усы, ошейник с гайкой
    this.E={op:{value:1},pu:{value:.4},dir:{value:new THREE.Vector2()}};const eyeM=['vec3(.050,.038,.045)','vec3(.62,.27,.07)'].map(LID=>new THREE.ShaderMaterial({defines:{LID},uniforms:this.E,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+`uniform float op,pu;uniform vec2 dir;varying vec3 v;void main(){vec2 q=v.xy;float lid=mix(-.62,1.05,op)-.25*q.x*q.x,lo=-mix(-.55,.95,op);vec3 c;if(q.y>lid||q.y<lo){c=LID;if(abs(q.y-lid)<.10||op<.2&&abs(q.y+.5)<.12)c=vec3(.004);}else{vec2 e=q-dir*.25;float r=length(e*vec2(1.,.94));c=mix(vec3(.62,.62,.06),vec3(.16,.50,.10),smoothstep(.2,.85,r));c*=.75+.5*step(.5,fract(atan(e.y,e.x)*5.));c=mix(c,vec3(.004),smoothstep(.80,.86,r));float w=mix(.10,.52,pu);c=mix(c,vec3(.003),1.-smoothstep(.9,1.05,length(e/vec2(w,.66))));c+=vec3(1.6)*step(length(q-vec2(-.30,.34)),.17);c*=1.35;}gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));
    const hb=this.b[M.n.head],nb=this.b[M.n.neck],eg=new THREE.SphereGeometry(.0136*M.h.hs,20,14),pt=(o,x,y,z)=>o.position.copy(M.H).add(v3(x,y,z).multiplyScalar(M.h.hs)).sub(M.at[M.n.head]);for(const s of[-1,1]){const e=new THREE.Mesh(eg,eyeM[s<0?0:1]);pt(e,.0220*s,.0030,.0318);e.rotation.y=.34*s;hb.add(e);}
    const W=[];for(const s of[-1,1])for(let i=0;i<5;i++){const a=v3(.014*s,-.014-.003*(i%3),.046),b=v3((.072+.008*(i%2))*s,-.004-.009*i+.006,.026-.004*i),m=a.clone().lerp(b,.5).add(v3(0,.006,.006));for(const q of[a,m,b])q.multiplyScalar(M.h.hs);W.push(a,m,m,b);}const wl=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(W),new THREE.LineBasicMaterial({color:'#e9dfcb'}));pt(wl,0,0,0);wl.frustumCulled=false;hb.add(wl);
    const tm=(c,g=0)=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)}},vertexShader:'varying vec3 n,p;void main(){n=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:SAFE+`uniform vec3 c;varying vec3 n,p;void main(){vec3 N=nz(n),v=nz(cameraPosition-p);float d=dot(N,nz(v+vec3(.2,.9,.1)))*.5+.5;gl_FragColor=vec4(c*(${g}.+mix(.45,1.3,smoothstep(.5,.55,d))+step(.96,d)*.8),1.);
#include <colorspace_fragment>
}`}),add=(g,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;nb.add(o);return o;};
    add(new THREE.TorusGeometry(.0415,.0048,7,26),tm('#1f7f78'),0,.012,.012,-.925).scale.set(1,1,1.6);const hex=new THREE.Shape([...Array(6)].map((_,i)=>new THREE.Vector2(Math.cos(i*PI/3)*.0115,Math.sin(i*PI/3)*.0115)));hex.holes.push(new THREE.Path().absarc(0,0,.0055,0,2*PI,true));this.tag=add(new THREE.ExtrudeGeometry(hex,{depth:.005,bevelEnabled:true,bevelSize:.0012,bevelThickness:.0012,bevelSegments:1}),tm('#d9a83a'),0,-.029,.052,.15);this.bow=c=>{if(this.bwm)nb.remove(this.bwm);this.bwm=bowMesh(c);this.bwm.position.set(0,-.006,.050);this.bwm.rotation.x=.12;this.bwm.scale.setScalar(1.15);nb.add(this.bwm);};
    this.bind={dir:n=>null};this.tmp=[...Array(20)].map(()=>v3());this.q=[...Array(8)].map(()=>new Q());this.O={d:v3(),c:new THREE.Color(),rd:v3(0,.4,-1),rc:new THREE.Color(.5,.3,.8),a:1,on:0};this.lt=0;}
  put(x,y,z,yaw){this.c.set(x,y,z);this.y=y;this.yaw=this.hyaw=yaw;this.h.set(x+Math.sin(yaw)*this.P.L,y,z+Math.cos(yaw)*this.P.L);this.first=true;}
  fwd(yaw,o){return o.set(-Math.sin(yaw),0,-Math.cos(yaw));}
  // dt, куда сдвинулась (c, y, yaw уже новые), имя позы, добавки
  update(dt,o){dt=Math.min(dt,.05);const T=this.tmp,P=this.P,G={...S0,...POSE[o.pose||'stand'],...(o.add||{})},k=this.first?1:1-Math.exp(-dt*(o.k||6));this.t+=dt;const t=this.t;for(const n in S0)P[n]+=((n==='op'||n==='jaw'||n==='hy'||n==='hp'||n==='hr')?1-Math.exp(-dt*13):k)*(G[n]-P[n])*1;if(this.first)Object.assign(P,G);
    const sp=o.v||0;this.v+=(sp-this.v)*(1-Math.exp(-dt*8));const v=this.v,gait=v>1.9?'run':v>.95?'trot':'walk',L=P.L;
    // таз тянется за плечами
    const u=T[0].subVectors(this.h,this.c).setY(0),stay=v<.06;if(this.first||u.lengthSq()<1e-6)u.set(Math.sin(this.yaw),0,Math.cos(this.yaw));if(stay){const a=Math.atan2(u.x,u.z),b=this.yaw;let d=wrap(b-a);const m=dt*2.6;d=cl(d,-m,m);u.set(Math.sin(a+d),0,Math.cos(a+d));}u.normalize();this.h.copy(this.c).addScaledVector(u,L*(P.cu>1.2?.62:1));this.hyaw=Math.atan2(u.x,u.z);
    const bend=wrap(this.yaw-this.hyaw);
    // шаг
    const str=gait==='run'?.84:gait==='trot'?.46:.25+.13*Math.min(1,v),duty=gait==='run'?.34:gait==='trot'?.50:.66,per=v>.05?str/v:1;if(v>.05)this.ph+=dt/per;const cph=this.ph*2*PI,off=OFF[gait];
    const F=T[1],X=T[2],H=T[3];let lifts=0;
    for(let i=0;i<4;i++){const[,s,hind]=FEET[i],f=this.f[i],yw=hind?this.hyaw:this.yaw;this.fwd(yw,F);X.set(-F.z,0,F.x).multiplyScalar(-1);const base=hind?this.h:this.c,cur=P.cu>1.2;
      H.copy(base).addScaledVector(X,s*((hind?.041:.036)+P.fs)).addScaledVector(F,hind?-.011+P.fh:.026+P.ff);if(cur)H.lerp(T[4].copy(this.c).add(this.h).multiplyScalar(.5).addScaledVector(X,(P.cu>0?1:-1)*.06),.45);const fl=o.floor?o.floor(H.x,H.z,this.y):this.y;H.y=fl;
      const ov=o.feet&&o.feet[i];if(ov){f.q=Math.min(1,(f.q||0)+dt*5);f.o=ov;}else f.q=Math.max(0,(f.q||0)-dt*5);
      if(this.first){f.p.copy(H);f.s=-1;f.l=0;continue;}if(o.air){f.p.lerp(T[4].copy(H).setY(this.y+.045+(hind?-.02:.02)).addScaledVector(F,hind?-.05:.05),1-Math.exp(-dt*14));f.s=-1;f.l=0;continue;}
      if(!stay){const q=(((this.ph+off[i])%1)+1)%1;if(q<duty){if(f.s>=0){f.s=-1;f.p.y=fl;if(o.step)o.step(hind,v);}f.l=0;if(f.p.distanceToSquared(H)>.05)f.p.lerp(H,.3);}else{if(f.s<0){f.a.copy(f.p);}f.s=(q-duty)/(1-duty);this.fwd(this.yaw,F);f.t.copy(H).addScaledVector(F,v*duty*per*.5);const e=ease(f.s);f.p.lerpVectors(f.a,f.t,e);f.l=Math.sin(PI*Math.pow(f.s,.8));f.p.y=f.a.y+(fl-f.a.y)*e+f.l*(gait==='run'?.075:gait==='trot'?.050:.032);}}
      else{ // на месте: переступает, когда лапа далеко от своего места
        const d=Math.hypot(f.p.x-H.x,f.p.z-H.z);if(f.s<0&&(d>.024||Math.abs(f.p.y-fl)>.03)&&this.f.every((g,j)=>g.s<0||(j+i)%2===0&&j!==i&&(j<2)!==(i<2))){f.s=0;f.a.copy(f.p);}if(f.s>=0){f.s+=dt*(d>.1?4.5:5.5);const e=ease(f.s);f.p.lerpVectors(f.a,H,e);f.l=Math.sin(PI*cl(f.s));f.p.y=f.a.y+(fl-f.a.y)*e+f.l*.026;if(f.s>=1){f.s=-1;f.l=0;f.p.copy(H);}}else f.p.lerp(H,1-Math.exp(-dt*2));}
      lifts+=f.l*(hind?0:s);}
    // высоты: каждая сторона держится на своих лапах
    const fy=(i,j)=>(Math.min(this.f[i].p.y-this.f[i].l*.03,9)+Math.min(this.f[j].p.y-this.f[j].l*.03,9))/2,yc=o.air?this.y:fy(0,1),yh=o.air?this.y:fy(2,3);this.yc=this.first?yc:this.yc+(yc-this.yc)*(1-Math.exp(-dt*18));this.yh=this.first?yh:this.yh+(yh-this.yh)*(1-Math.exp(-dt*18));
    const m=Math.min(1,v/.4),gl=gait==='run'?1:0,tr=gait==='trot'?1:0,bob=gl?Math.sin(cph+2.2)*.020:tr?Math.sin(cph*2)*.007:Math.sin(cph*2+.6)*.004*m,bobH=gl?Math.sin(cph-.4)*.022:tr?Math.sin(cph*2+.5)*.007:Math.sin(cph*2+2.1)*.005*m,br=Math.sin(t*(P.op<.2?1.6:2.6))*(v<.1?1:0),sq=this.sq=Math.max(0,this.sq-dt*3.5);
    const C=T[5].copy(this.c);C.y=this.yc+P.pc+bob-sq*.05;const Hp=T[6].copy(this.h);Hp.y=this.yh+P.ph+bobH-sq*.04;if(P.ro>.01){this.fwd(this.yaw,F);X.set(-F.z,0,F.x).multiplyScalar(-1);}
    const pl=gl?Math.sin(cph+.9)*.30:0,fc=T[7],fh=T[8],up=T[9],roll=lifts*.035*m;const dir=(yw,p,o2)=>{const c=Math.cos(p);return o2.set(-Math.sin(yw)*c,Math.sin(p),-Math.cos(yw)*c);};
    const cu=P.cu,sl=Math.atan2(C.y-Hp.y,L);dir(this.yaw+cu*.5,P.cp+(P.pp||P.cp?0:sl)+pl*.6,fc);dir(this.hyaw-cu*.5,P.pp+(P.pp||P.cp?0:sl)-pl,fh);
    const p1=T[10].copy(Hp).addScaledVector(fh,L*.42),p2=T[11].copy(C).addScaledVector(fc,-L*.42),ar=P.ar+(gl?Math.sin(cph+.9)*.020:0)+br*.0016;p1.y+=ar*1.5;p2.y+=ar*1.5;const bz=(s,o3)=>{const a=1-s;return o3.set(0,0,0).addScaledVector(Hp,a*a*a).addScaledVector(p1,3*a*a*s).addScaledVector(p2,3*a*s*s).addScaledVector(C,s*s*s);},bt=(s,o3)=>{const a=1-s;return o3.set(0,0,0).addScaledVector(Hp,-a*a).addScaledVector(p1,a*a-2*a*s).addScaledVector(p2,2*a*s-s*s).addScaledVector(C,s*s).normalize();};
    const set=(n,p,q)=>{const b=this.b[M.n[n]];b.position.copy(p);b.quaternion.copy(q);return b;},I=n=>M.at[M.n[n]],q0=this.q[0],q1=this.q[1],qr=this.q[2];
    const upv=(d,ro)=>{up.set(0,1,0);if(Math.abs(d.y)>.94)up.set(Math.sin(this.yaw),.3,Math.cos(this.yaw));if(ro){up.applyAxisAngle(d,ro);}return up;};
    const ro=P.ro*(cu<0?-1:1);qB(q0,fh,upv(fh,ro*.8-roll*.4));const qh=this.q[3].copy(q0);set('hip',Hp,q0);
    for(const[n,s]of[['sp1',.32],['sp2',.65]]){bz(s,T[12]);bt(s,T[13]);qB(q0,T[13],upv(T[13],ro*(1-.3*s)+roll*(s-.5)));const b=set(n,T[12],q0);b.scale.set(1+br*.018,1+br*.018,1);}
    qB(q0,fc,upv(fc,ro*.5+roll));const qc=this.q[4].copy(q0);set('chest',C,q0).scale.set(1+br*.012,1+br*.012,1);
    // шея и голова: голова держится ровно, пока тело качается
    const nb=T[14].copy(I('neck')).sub(I('chest')).applyQuaternion(qc).add(C),hy=this.yaw+cu*.5+P.hy+bend*.4;let hd=T[15];dir(this.yaw+cu*.62+P.hy*.45+bend*.3,P.na,hd).multiplyScalar(.0728*P.nl).add(nb);hd.y+=-bob*.5;if(o.head){const w=o.hw===undefined?1:o.hw;hd.lerp(T[16].copy(o.head),w);const d=T[17].subVectors(hd,nb),l=d.length();if(l>.105)hd.copy(nb).addScaledVector(d,.105/l);}
    T[16].subVectors(hd,nb).normalize();dir(this.yaw+cu*.5,P.na-1.05,T[17]);T[18].subVectors(I('head'),I('neck')).normalize();q0.setFromUnitVectors(T[18],T[16].clone().applyQuaternion(q1.copy(qc).invert())).premultiply(qc);set('neck',nb,q0);
    dir(hy,-P.hp,T[17]);up.set(0,1,0);if(Math.abs(T[17].y)>.9)up.copy(fc);up.applyAxisAngle(T[17],P.hr+ro*.4);qB(q0,T[17],up);const hb=set('head',hd,q0),qH=this.q[5].copy(q0);this.head=hd.clone();
    set('jaw',T[12].copy(I('jaw')).sub(I('head')).applyQuaternion(qH).add(hd),q0.copy(qH).multiply(q1.setFromAxisAngle(T[13].set(1,0,0),P.jaw*.55)));for(const[n,s]of[['eaL',1],['eaR',-1]]){const tw=Math.sin(t*1.7+s*2)>.97?Math.sin(t*40)*.25:0;set(n,T[12].copy(I(n)).sub(I('head')).applyQuaternion(qH).add(hd),q0.copy(qH).multiply(q1.setFromEuler(new THREE.Euler(-P.ea*.7,s*P.ea*.9+tw,-s*P.ea*.55))));}
    // лапы
    for(let i=0;i<4;i++){const[S,s,hind]=FEET[i],f=this.f[i],yw=hind?this.hyaw-cu*.4:this.yaw+cu*.4,ft=T[12].copy(f.p);let pit=f.l*(hind?.75:.95)*m,q=ease(f.q||0);if(q>.001&&f.o)ft.lerp(T[13].copy(f.o),q);if(P.fi>.01&&!hind){ft.lerp(T[13].copy(C).addScaledVector(fc,.02).setY(this.yc+.018),P.fi*.5);}
      const pq=this.q[6].setFromEuler(new THREE.Euler(pit+(q>.001?-1.1*q*(o.fp===undefined?1:o.fp):0),0,0)),yq=q1.setFromAxisAngle(T[13].set(0,1,0),yw+PI);pq.premultiply(yq);const tn=(hind?'tb':'ta')+S,wn=(hind?'hk':'wr')+S,un=(hind?'th':'ua')+S,en=(hind?'sh':'fa')+S,rb=hind?'hip':'chest';
      ft.y+=.012;const hf=hind?P.hf:0,wo=T[13].copy(I(wn)).sub(I(tn));if(hf>0){const a=Math.atan2(wo.y,-wo.z)*(1-hf)+.05*hf,l=Math.hypot(wo.y,wo.z);wo.y=Math.sin(a)*l;wo.z=-Math.cos(a)*l;}wo.applyQuaternion(pq);const W=T[14].copy(ft).add(wo);
      const R=T[15].copy(I(un)).sub(I(rb)).applyQuaternion(hind?qh:qc).add(hind?Hp:C);if(!hind)R.y+=(1-f.l)*.006*m-.004*f.l*m;{this.fwd(yw,T[16]);const B=hind?this.h:this.c,k=(ft.x-B.x)*T[16].x+(ft.z-B.z)*T[16].z-(hind?-.011+P.fh:.026+P.ff);R.addScaledVector(T[16],cl(k*(hind?.16:.30),-.034,.034)*m);}const l1=I(un).distanceTo(I(en)),l2=I(en).distanceTo(I(wn)),D=T[16].subVectors(W,R);let l=D.length();const mxl=(l1+l2)*.997;if(l>mxl){const e=T[17].copy(D).multiplyScalar(1-mxl/l);W.sub(e);ft.sub(e);D.subVectors(W,R);l=D.length();}l=Math.max(l,Math.abs(l1-l2)+.004);D.normalize();
      const po=T[17];this.fwd(yw,po);if(!hind)po.multiplyScalar(-1);po.y+=hind?.12:.1;po.addScaledVector(T[18].set(-Math.cos(yw),0,Math.sin(yw)),(P.fi>.2?.5:.12)*s);po.addScaledVector(D,-po.dot(D)).normalize();const ca=cl((l1*l1+l*l-l2*l2)/(2*l1*l),-1,1),E=T[18].copy(R).addScaledVector(D,ca*l1).addScaledVector(po,Math.sqrt(1-ca*ca)*l1);
      const seg=(n,a,b,na,nb2,pv)=>{const d0=T[19].subVectors(I(nb2),I(na)),z=v3(0,0,hind?1:-1);qB(q0,d0,z);q0.invert();qB(qr,v3().subVectors(b,a),pv);set(n,a,qr.multiply(q0));};const fr=this.fwd(yw,v3()).multiplyScalar(hind?1:-1);seg(un,R,E,un,en,fr);seg(en,E,W,en,wn,fr);
      const wr0=v3().subVectors(I(tn),I(wn)),wr1=v3().subVectors(ft,W);q0.setFromUnitVectors(wr0.normalize(),wr1.applyQuaternion(this.q[7].copy(yq).invert()).normalize()).premultiply(yq);set(wn,W,q0);const pq2=q>.001||pit?pq:pq.copy(yq);set(tn,ft,pq2);}
    // хвост: каждое звено тянется к своему месту и слегка опаздывает
    const tl=this.tl,tv=this.tv;T[12].copy(I('t0')).sub(I('hip')).applyQuaternion(qh).add(Hp);tl[0].copy(T[12]);const sw=(o.tw===undefined?.5:o.tw),b0=this.hyaw-cu*.5+PI;let el=P.tb+(P.pp>.5?0:0),az=b0;for(let i=1;i<7;i++){const wv=Math.sin(t*(1.3+2.2*(o.mad||0))-i*.75)*(.10+.05*i)*sw*(1-P.cu*.42)+Math.sin(cph-i*.6)*.08*m;el+=P.tc;az+=P.ty*(cu>1.2?-1:1)*.9+wv;const c=Math.cos(el);T[13].set(-Math.sin(az)*c,Math.sin(el),-Math.cos(az)*c).multiplyScalar(M.h.ts).add(tl[i-1]);const p=tl[i],w=tv[i];if(this.first){p.copy(T[13]);w.set(0,0,0);}else{const ks=150-14*i,kd=17;w.addScaledVector(T[14].subVectors(T[13],p),ks*dt);w.multiplyScalar(Math.exp(-kd*dt));p.addScaledVector(w,dt);}const gy=this.yh+.014;if(p.y<gy)p.y=gy;T[14].subVectors(p,tl[i-1]).normalize();p.copy(tl[i-1]).addScaledVector(T[14],M.h.ts);}
    for(let i=0;i<6;i++){T[13].subVectors(tl[i+1],tl[i]).negate().normalize();qB(q0,T[13],Math.abs(T[13].y)>.9?fh:v3(0,1,0));set('t'+i,tl[i],q0);}
    // веки, зрачки, свет
    this.bl-=dt;if(this.bl<0)this.bl=2.5+Math.random()*4;const bk=this.bl<.14?Math.abs(this.bl-.07)/.07:1;this.E.op.value=P.op*bk;this.U.uJ.value=P.jaw;this.E.pu.value+=((o.pu===undefined?.62:o.pu)-this.E.pu.value)*(1-Math.exp(-dt*4));this.tag.rotation.z=Math.sin(cph*2)*.25*m;
    if((this.lt-=dt)<0||this.first){this.lt=.25;lit(this.O,C.x,C.y+.3,C.z);}{const z=this.first?1:1-Math.exp(-dt*5),U=this.U,o1=this.O;U.uOn.value=o1.on;U.uLd.value.lerp(o1.d,z);U.uLc.value.lerp(o1.c,z);U.uRd.value.lerp(o1.rd,z);U.uRc.value.lerp(o1.rc,z);U.uA.value+=(o1.a-U.uA.value)*z;}
    // мелкая дрожь, когда мурлычет
    this.root.position.set(0,this.pur>0?Math.sin(t*150)*.0004:0,0);this.first=false;}
}
