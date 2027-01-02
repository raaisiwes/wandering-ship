// Прохожие и публика танцпола: дети, подростки, компании, танцующая толпа. Их много, поэтому всё считает видеокарта:
// движения один раз снимаются с настоящего скелета (hero.js) в таблицу, а дальше каждый человек это одна строка из шести чисел.
// Кто где гуляет, зависит только от общих часов, поэтому оба игрока видят одно и то же.
import * as THREE from 'three';import {modelOf,heroParts,PERS,lit,moves} from './hero.js';import {along} from './nav.js';import {LINES,WHO} from './lines.js';import {SAFE,U} from './look.js';import {zoneOf,LOW,inClub} from './zones.js';import {P} from './play.js';import {DO} from './crowd.js';import {FINE} from './friend.js';import {ISL,ISLG,HALL as HP,GUESTS} from './hallplan.js';
const PI=Math.PI,FPS=15,TAIL=6,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),cl=(x,a,b)=>x<a?a:x>b?b:x,h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
export const KIDS=['kid1','kid2','kid3','teen1','teen2'],GROWN=['rave1','rave2','rave3','rave4','rave5'];
export const names=low=>low?['rave1','rave3','kid1','kid2','teen2','rave2','rave5','teen1','mech1']:['rave1','rave3','mech1','kid1','kid2','rave2','teen2','teen1','mech2','rave5','kid3','rave4'];
const SUB={kid3:'kid1',rave4:'rave3',mech2:'mech1'}; // на слабом устройстве моделей меньше, похожих людей заменяет перекраска
const F={sx:n=>/kid2|teen2|rave1|rave2|mech2/.test(n)};for(const n of[...KIDS,...GROWN])PERS[n]=F.sx(n)?{walk:'walkf',run:'runf',idle:['idle3'],sit:[2,0]}:{walk:'walk',run:'run',idle:['idle1'],sit:[1,3]};
// во что одет на рисунке (верх, низ, волосы): по яркости считается, как сильно перекрашивать
const BASE={kid1:['#c9a23a','#4a5a70','#8a5a30'],kid2:['#c9b0a4','#4f6f96','#b0672c'],kid3:['#3f8a78','#5a5344','#2a1e1a'],teen1:['#8a4a48','#2f3440','#26222c'],teen2:['#7a6aa8','#3a3642','#a8444c'],rave1:['#5a8a88','#2a2c36','#d9668c'],rave2:['#c96a38','#4a2f4a','#2c7f86'],rave3:['#9a8038','#3a3f34','#4f9a8a'],rave4:['#4a4650','#26262e','#1f1c24'],rave5:['#2f6f78','#4a4438','#a8602c'],mech1:['#3f5a78','#3f5a78','#4a3a30'],mech2:['#a8a294','#b0531f','#1f1816']};
const pack=c=>{const n=parseInt(c.slice(1),16);return n;},lum=c=>{const q=[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255)**2.2);return q[0]*.3+q[1]*.59+q[2]*.11;};
const TOPS=['#c9503c','#3f9a9a','#d9a23a','#8a5ac0','#4a7ac0','#8d887c','#c05a8a','#5a9a4a','#3a3a46','#d97a3a','#2f5f8a','#a83a4a'],LOWS=['#3a4456','#4a4034','#2c2a34','#5a3a44','#35503f','#5a5a62','#6a4a2c','#2f3f5a'],HAIR=['#2a1e1a','#5a3820','#a8662c','#c9a25a','#1c1a22','#8a3a24','#3a7f86','#b0508a','#6a5ac0'];
// ─── таблица движений ───
const clip=(c,k=1)=>({d:MV=>MV/k,m:u=>({a:{k:'clip',c,u}})}),act=(d,f)=>({d:()=>d,m:(u,t)=>f(t)});
const CUT={walk:n=>clip(PERS[n].walk),run:n=>clip(PERS[n].run),idle:n=>clip(PERS[n].idle[0],.8),talk:()=>act(4,()=>({a:{k:'talk'}})),laugh:()=>act(1.94,()=>({a:{k:'laugh'}})),cheer:()=>act(1.8,()=>({a:{k:'cheer'}})),arms:()=>act(3.6,()=>({a:{k:'arms'}})),hips:()=>act(3.6,()=>({a:{k:'hips'}})),point:()=>act(3.6,t=>({a:{k:'use',hp:.05,R:{p:[-.10,1.02+.03*Math.sin(t*3.49),.42],n:[.2,-.5,-.3],f:[0,.35,1],grip:'point'}}})),
  fix:()=>act(2.618,t=>{const q=DO.fix()(t);return{a:q.a};}),crouch:()=>act(2.856,t=>({a:DO.crouch(null)(t).a})),draw:()=>act(3.8,t=>({a:{k:'use',hp:.06,R:{p:[-.06+.12*Math.sin(t*1.653),1.05+.09*Math.sin(t*3.307),.40],t:[-.1,.45,1],tool:'hold',grip:'pinch'},L:{p:[.18,.86,.14],n:[-1,-.1,0],f:[-.3,-.4,.85]}}}))};
// сидят: b* на высоком табурете у стойки, s* на диване; корень фигуры в точке сиденья
const SIT={blean:['lean',4.2,-.70],btalk:['talk',4,-.70],blaugh:['laugh',1.94,-.70],slean:['lean',4.2,-.45],stalk:['talk',4,-.45],slaugh:['laugh',1.94,-.45]};
for(const k in SIT){const[a,d,fl]=SIT[k];CUT[k]=()=>({d:()=>d,m:()=>({s:1,fl,a:{k:a}})});}
const SAT={rave1:'b',rave2:'bs',rave3:'s',rave4:'s',rave5:'b'};
for(const c of['dance1','dance2','dance3','dance4','dance5','dance6','dance7','dance8','bounce','jump'])CUT[c]=()=>clip(c);
const SETS={kid:['idle','walk','run','talk','laugh','bounce','jump','dance1','point','draw','cheer'],teen:['idle','walk','talk','laugh','bounce','dance2','dance3','dance4','dance7','dance8','cheer','arms','hips','draw'],rave:['idle','walk','talk','laugh','bounce','dance1','dance2','dance3','dance4','dance5','dance6','dance7','dance8','cheer','arms','hips'],mech:['idle','walk','talk','fix','crouch','hips','arms']};
const LEN={};// длина записи в секундах, заполняет hero.js через шаг
function*bake(n,low){const M=modelOf(n),root=new THREE.Group(),nb=M.bones.length,W=nb*3,list=[...SETS[n.replace(/\d/g,'')].filter(c=>!low||!/dance[67]/.test(c)),...Object.keys(SIT).filter(k=>(SAT[n]||'').includes(k[0]))],C={};let rows=0;for(const c of list){const q=CUT[c](n),p=q.m(0,0).a,d=q.d(p&&p.k==='clip'?LEN[p.c]:0),k=Math.max(4,Math.round(d*FPS));C[c]={q,d,k,y:rows};rows+=k+1;}
  const px=new Uint16Array(W*rows*4),H=THREE.DataUtils.toHalfFloat,m4=new THREE.Matrix4(),S={x:0,y:0,z:0,yaw:0,ph:0,sp:0,sit:0,wave:0,lie:0,hug:0,seed:0,mv:0};
  for(const c of list){const{q,d,k,y}=C[c],hero=heroParts(root,n),sk=hero.meshes[0].skeleton,G=[],snap=u=>{const t=u*d;S.sit=SIT[c]?1:0;hero.pose(S,t<0?t+d*4:t,{...q.m(((u%1)+1)%1,t<0?t+d*4:t),sp:0},1/FPS);root.updateMatrixWorld(true);const o=new Float32Array(nb*12);for(let b=0;b<nb;b++){m4.multiplyMatrices(sk.bones[b].matrixWorld,sk.boneInverses[b]);const e=m4.elements;for(let r=0;r<3;r++)for(let j=0;j<4;j++)o[b*12+r*4+j]=e[j*4+r];}return o;};
    for(let i=-9;i<0;i++){snap(i/k);if(i&1)yield;}for(let i=0;i<k+TAIL;i++){G.push(snap(i/k));yield;}
    // последний шаг перетекает в первый
    for(let i=0;i<TAIL;i++){const a=G[k+i],b=G[i],w=(i+1)/(TAIL+1);for(let j=0;j<b.length;j++)b[j]=a[j]*(1-w)+b[j]*w;}
    for(let i=0;i<=k;i++){const s=G[i%k],o=(y+i)*W*4;for(let j=0;j<s.length;j++)px[o+j]=H(s[j]);}
    hero.dispose&&hero.dispose();while(root.children.length)root.remove(root.children[0]);yield;}
  const tex=new THREE.DataTexture(px,W,rows,THREE.RGBAFormat,THREE.HalfFloatType);tex.magFilter=tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  const at=k=>M.bones.find(b=>b[0]===k)[2];return{C,tex,rows,leg:at('hips')[1]-at('footL')[1],tall:at('head')[1]+.24};}
const A6=['iPos','iAnim','iTint','iLd','iLc','iRd'];
class Cast{ // одна модель: три уровня подробности, у каждого контур и цвет
  constructor(n,B,low,w,T){const M=modelOf(n),b=BASE[n],cap=low?26:64,V=this;this.B=B;this.src=M.g;Object.assign(this,B,{n,cap,L:[]});const tw=new THREE.Vector3(...b.map(c=>.52/Math.max(.03,lum(c))));
    for(const l of[0,1,2]){const src=l?M['g'+l]:M.g;if(!src)continue;const g=new THREE.InstancedBufferGeometry();for(const a in M.g.attributes)if(a!=='skinIndex'&&a!=='skinWeight'||1)g.setAttribute(a,M.g.attributes[a]);g.setIndex(src.index);const q=A6.map(k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;});g.instanceCount=0;
      const ex={uBT:{value:B.tex},uT:T,uTw:{value:tw}},ms=[];for(const o of low&&l===2?[0]:[1,0]){const m=new THREE.Mesh(g,M.inst(o,ex,l===2));m.frustumCulled=false;m.visible=false;m.raycast=()=>{};w.add(m);ms.push(m);}V.L[l]={g,q,ms,n:0};}}
  put(l,p,o){const L=this.L[l]||this.L[1]||this.L[0];if(L.n>=this.cap)return;const i=L.n++*4,[a,b,c,d,e,f]=L.q.map(q=>q.array),H=this.rows,C=this.C[p.c]||this.C.idle,D=p.o&&this.C[p.o]||C,row=(c,u)=>(c.y+.5+(((u%1)+1)%1)*c.k)/H;
    a[i]=o.x;a[i+1]=o.y;a[i+2]=o.z;a[i+3]=o.yaw+PI;b[i]=row(C,p.u);b[i+1]=row(D,p.ou);b[i+2]=p.o?p.mix:0;b[i+3]=p.sc;c[i]=p.tint[0];c[i+1]=p.tint[1];c[i+2]=p.tint[2];c[i+3]=p.tint[3];const q=p.li;d[i]=q.d.x;d[i+1]=q.d.y;d[i+2]=q.d.z;d[i+3]=q.a;e[i]=q.c.r;e[i+1]=q.c.g;e[i+2]=q.c.b;e[i+3]=p.seed%1;f[i]=q.rd.x;f[i+1]=q.rd.y;f[i+2]=q.rd.z;const r=p.rim||q.rc,k=x=>Math.round(cl(x,0,1)*255);f[i+3]=k(r.r)*65536+k(r.g)*256+k(r.b);}
  free(){for(const L of this.L)if(L){for(const m of L.ms){m.parent.remove(m);m.material.dispose();}L.g.dispose();}}
  flush(){for(const L of this.L){if(!L)continue;L.g.instanceCount=L.n;for(const m of L.ms)m.visible=L.n>0;if(L.n)for(const q of L.q){q.clearUpdateRanges();q.addUpdateRange(0,L.n*4);q.needsUpdate=true;}L.n=0;}}
}
// ─── танцпол ───
// пол клуба ниже зала. Танцпол буквой «Г»: большая часть между островками и полоса вправо вдоль ступеней. R: его прямоугольники [x0,x1,z0,z1], ring: круг для того, кто солирует
const D0=LOW.y+.016;
export const FLOOR={x0:-3.0,z0:7.1,R:[[-3.0,1.8,7.1,13.7],[-3.0,6.6,7.1,8.9]],ring:[-.8,12.2,1.1],mid:[6,3],
  beams:[[-3.1,6.1,9.0,-.6,11.6],[-1.2,6.1,13.6,-2.4,8.4],[.9,6.1,9.0,3.2,8.0],[-3.1,6.1,13.6,-.4,9.6],[3.4,6.1,8.7,-2.6,12.4],[.9,6.1,13.6,.2,12.6],[5.4,6.1,8.7,5.4,8.0],[7.4,6.1,8.7,.0,8.2]]};
const onF=(x,z,m=0)=>FLOOR.R.some(r=>x>r[0]+m&&x<r[1]-m&&z>r[2]+m&&z<r[3]-m);
const PAL=['#ff2f74','#1fd6c8','#ff9a2a','#7a4cff'].map(c=>new THREE.Color(c));
const GLPAL=`vec3 pal(float i){i=mod(i,4.);return ${PAL.map((c,i)=>(i<3?'i<'+(i+1)+'.?':'')+'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(3)).join()+')').join(':')};}`;
class Dance{
  constructor(w,low){const q=FLOOR,[A,B]=q.R;this.u={uB:{value:0},uP:{value:0},uOn:{value:1}};
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([A,[A[1],B[1],B[2],B[3]]].flatMap(r=>[r[0],0,r[2],r[1],0,r[2],r[1],0,r[3],r[0],0,r[3]]),3));g.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]);this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...this.u,uTime:U.uTime},polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:SAFE+`uniform float uB,uP,uTime;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
${GLPAL}
float lit1(vec2 c,float b,float s){float r=length(c-vec2(${q.mid.map(v=>v.toFixed(1)).join()})),x;if(s<1.)x=step(.5,fract((c.x+c.y-b)*.25));else if(s<2.)x=mod(c.x+c.y+b,2.);else if(s<3.)x=smoothstep(1.4,0.,abs(mod(r-b*1.,6.)-3.));else x=step(.58,h(c+floor(b)*3.1));return x;}
void main(){vec2 p=(w.xz-vec2(${q.x0.toFixed(3)},${q.z0.toFixed(3)}))/.6,c=floor(p),f=abs(fract(p)-.5);float b=floor(uB),s=mod(floor(uB/32.),4.),k=fract(uB);float on=mix(lit1(c,b-1.,s),lit1(c,b,s),smoothstep(0.,.18,k));
float e=max(f.x,f.y),fw=max(fwidth(p.x),fwidth(p.y)),in_=1.-smoothstep(.465-fw,.465+fw*.5,e),gl=1.-smoothstep(.0,.62,length(fract(p)-.5));vec3 col=pal(c.x*3.+c.y+floor(uB/8.));
vec3 a=mix(vec3(.010,.009,.013),col*(.05+on*(.16+.36*gl)*(.62+.55*uP)),in_);a+=vec3(.05,.05,.06)*(1.-smoothstep(.0,.035+fw,abs(e-.47)))*.5;
float ed=max(${[A,B].map(r=>`min(min(w.x-(${r[0].toFixed(3)}),${r[1].toFixed(3)}-w.x),min(w.z-${r[2].toFixed(3)},${r[3].toFixed(3)}-w.z))`).join()});a=mix(vec3(.9,.16,.42)*(.55+.5*uP),a,smoothstep(.045,.06,ed));a=mix(a*vec3(.05),a,smoothstep(.0,.012,ed));
gl_FragColor=vec4(a,1.);
#include <colorspace_fragment>
}`}));this.m.position.set(0,D0,0);this.m.raycast=()=>{};w.add(this.m);
    // лучи с потолка
    const n=low?4:8,seg=low?8:14,pg=new THREE.InstancedBufferGeometry(),pt=[],I=[],R=[];for(let j=0;j<=5;j++)for(let i=0;i<=seg;i++)pt.push(i/seg*PI*2,j/5,0);for(let j=0;j<5;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i;I.push(a,a+1,a+seg+2,a,a+seg+2,a+seg+1);}
    const p0=[],cc=[];for(let i=0;i<n;i++){const[x,y,z,a,b]=q.beams[i];p0.push(x,y,z,i*2.4);const k=PAL[i%4];cc.push(k.r,k.g,k.b);R.push([a,b]);}
    pg.setAttribute('position',new THREE.Float32BufferAttribute(pt,3));pg.setIndex(I);pg.setAttribute('p0',new THREE.InstancedBufferAttribute(new Float32Array(p0),4));pg.setAttribute('p1',new THREE.InstancedBufferAttribute(new Float32Array(R.flat()),2));pg.setAttribute('cc',new THREE.InstancedBufferAttribute(new Float32Array(cc),3));pg.instanceCount=n;
    this.b=new THREE.Mesh(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...this.u,uTime:U.uTime},vertexShader:'attribute vec4 p0;attribute vec2 p1;attribute vec3 cc;uniform float uTime;varying float s,e,y;varying vec3 c;void main(){float t=uTime;vec3 q=vec3(p1.x+sin(t*.9+p0.w)*1.5,'+(D0+.014).toFixed(3)+',p1.y+cos(t*.7+p0.w*1.7)*1.1),d=normalize(q-p0.xyz),x=normalize(cross(d,vec3(0.,0.,1.)+d*.01)),z=cross(d,x);float L=(p0.y-('+(D0+.014).toFixed(3)+'))/max(.2,-d.y);s=position.y;vec3 n=x*cos(position.x)+z*sin(position.x),w=p0.xyz+d*L*s+n*(.05+.075*L*s);y=w.y;e=abs(dot(n,normalize(cameraPosition-w)));c=cc;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:SAFE+'uniform float uP;varying float s,e,y;varying vec3 c;void main(){float a=pw(e,1.8)*(1.-s*.75)*smoothstep(0.,.04,s)*smoothstep(1.,.9,s);gl_FragColor=vec4(c*a*(.10+.09*uP),1.);}'}));this.b.frustumCulled=false;this.b.renderOrder=17;this.b.raycast=()=>{};w.add(this.b);this.bt=0;this.last=0;}
  // цвет плитки под ногами: таким светом подсвечены танцующие
  tile(x,z,o){const q=FLOOR,cx=Math.floor((x-q.x0)/.6),cz=Math.floor((z-q.z0)/.6),b=Math.floor(this.bt),i=(((cx*3+cz+Math.floor(this.bt/8))%4)+4)%4,s=Math.floor(this.bt/32)%4;let k;if(s===0)k=(((cx+cz-b)*.25%1)+1)%1>=.5?1:0;else if(s===1)k=((cx+cz+b)%2+2)%2;else if(s===2){const r=Math.hypot(cx-q.mid[0],cz-q.mid[1]);k=Math.max(0,1-Math.abs((((r-b)%6)+6)%6-3)/1.4);}else k=.45;return o.copy(PAL[i]).multiplyScalar(.30+.55*k*(.7+.5*this.u.uP.value));}
  update(dt,t,cb,show){this.bt=cb&&cb[2]?cb[1]*4:t*2.1;const p=cb?cb[0]:Math.max(0,1-(this.bt%1)*2.2);this.u.uB.value=this.bt%1024;this.u.uP.value+=(p-this.u.uP.value)*Math.min(1,dt*22);this.m.visible=this.b.visible=show;}
}
// по танцполу и сквозь компании жители напрямик не ходят; веса одни и те же у всех, поэтому и пути у обоих игроков одинаковые
export const AVOID=[...FLOOR.R.map(r=>[...r,.8]),[4.8,6.5,-4.9,-3.2,1.2],[29.4,32.4,10.1,13.1,1.5],[19.3,21.3,4.8,6.9,1.5],[2.1,4.0,1.8,3.7,1.5],[-21.7,-19.7,12.9,14.9,1.5]];
// ─── люди ───
export class Extras{
  constructor(ctx,K,crowd){Object.assign(this,{ctx,K,crowd,P:[],sat:new Set(),C:new Map(),J:[],T:{value:0},low:ctx.low,fr:new THREE.Frustum(),sp:new THREE.Sphere(v3(),1.1),rr:0,near_:null});const w=this.w=ctx.world;this.dance=new Dance(w,ctx.low);
    const n=ctx.low?60:160,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);this.sa=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('a',this.sa);g.instanceCount=0;this.sn=n;
    this.sh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'attribute vec4 a;varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+position*vec3(a.w,1.,a.w),1.);}',fragmentShader:'varying vec2 v;void main(){float d=1.-smoothstep(.0,1.,length(v));gl_FragColor=vec4(0.,0.,0.,d*d*.62);}'}));this.sh.frustumCulled=false;this.sh.renderOrder=11;this.sh.raycast=()=>{};w.add(this.sh);}
  // модель приехала: снимаем с неё движения понемногу, чтобы кадр не вставал
  add(n){if(!CYC.walk)setClips(moves());this.J.push({n,g:bake(n,this.low)});}
  get ready(){return this.P.length>0&&!this.J.length;}
  cast(n,B){const o=this.C.get(n),c=new Cast(n,B,this.low,this.w,this.T),q=PERS[n];c.D={walk:CYC[q.walk],run:CYC[q.run]};this.C.set(n,c);if(o){o.free();for(const p of this.P)if(p.m===n)p.cast=c;}return c;}
  // снимает движения со всех моделей, пока игрок на экране входа; nap отдаёт кадр. Чем дольше рисуется кадр, тем больше доля расчёта: на слабом устройстве прохожие готовы так же скоро
  async warm(list,nap,ms=14){for(const n of list)if(modelOf(n)&&!this.C.has(n)&&!this.J.some(j=>j.n===n))this.add(n);let t=performance.now();while(this.J.length){const j=this.J[0],r=j.g.next();if(r.done){this.J.shift();this.cast(j.n,r.value);}const e=performance.now();if(e-t>ms){await nap();t=performance.now();ms=Math.max(8,Math.min(70,(t-e)*.7));}}if(!this.P.length&&this.crowd.nav.ready&&this.C.size)this.plan();}
  person(m,o){const s=this.P.length*1.618+.37,r=i=>h1(s*13.7+i),b=this.low&&SUB[m]||m,kid=/kid|teen/.test(m),alt=b!==m||o.t!==0;const pick=(L,i)=>L[Math.floor(r(i)*L.length)],sk=o.skin??(kid?1:.82+.34*r(9));
    const q={m:b,seed:s,sc:(o.sc||1)*(.97+.06*r(4)),tint:[alt?pack(o.top||pick(TOPS,1)):-1,alt?pack(o.low||pick(LOWS,2)):-1,alt&&!o.hair0?pack(o.hair||pick(kid?HAIR.slice(0,6):HAIR,3)):-1,(k=>k*65536+k*256+k)(Math.round(127.5*sk))],c:'idle',u:r(5),o:null,ou:0,mix:0,x:0,y:0,z:0,yaw:0,dx:0,dz:0,lag:0,li:null,lt:-9,id:'x_'+(/kid|teen/.test(b)?b:m.startsWith('mech')?'mech':o.say||'walk'),sh:.62,...o};q.p=[0,0,0];q.h=(kid?/kid/.test(m)?1.12:1.38:1.5);this.P.push(q);return q;}
  // ── расстановка, когда готова сетка проходов
  plan(){const N=this.crowd.nav,M=this.K.marks,low=this.low,snap=(x,y,z,r=.9)=>{const n=N.closest(x,y,z,r);return n?[n.x,n.y,n.z]:null;};
    // 1. толпа на танцполе
    const q=FLOOR,spots=[],max=low?17:38,own=[[-1.7,9.5],[-.5,10.5],[.35,9.7],[.6,10.7],[-.9,8.3],[3.2,8.1]];for(let i=0;i<2400&&spots.length<max;i++){const x=q.x0+h1(i*2.1+5)*11.4,z=q.z0+h1(i*3.7+9)*6.6,d=low?1.15:.78;if(!onF(x,z,.35)||own.some(p=>Math.hypot(p[0]-x,p[1]-z)<.66)||Math.hypot(q.ring[0]-x,q.ring[1]-z)<q.ring[2]+.25||spots.some(p=>Math.hypot(p[0]-x,p[1]-z)<d)||!N.closest(x,LOW.y,z,.35))continue;spots.push([x,z]);}
    const all=['dance1','dance2','dance3','dance4','dance5','dance8','bounce',...(low?[]:['dance6','dance7'])];
    // вокруг солиста стоит свой круг
    const R=low?5:8;for(let i=0;i<R;i++){const a=i/R*PI*2+.3,x=q.ring[0]+Math.sin(a)*(q.ring[2]+.12),z=q.ring[1]+Math.cos(a)*(q.ring[2]+.12);for(let j=spots.length-1;j>=0;j--)if(Math.hypot(spots[j][0]-x,spots[j][1]-z)<.7)spots.splice(j,1);this.person(GROWN[i%5],{k:'dance',b:[x,D0,z,a],say:'rave',list:['bounce','cheer','dance3','bounce','dance1'],per:13});}
    this.person('rave3',{k:'dance',b:[q.ring[0],D0,q.ring[1],0],say:'rave',list:low?['dance8','dance5','dance4']:['dance8','dance7','dance5','dance6'],per:22,spin:1,top:'#d9a23a',low:'#2c2a34',hair:'#b0508a'});
    spots.forEach(([x,z],i)=>this.person(GROWN[(i*3+(i>>2))%5],{k:'dance',b:[x,D0,z,Math.atan2(x+.4,z-10.2)+(h1(i+77)-.5)*1.5],say:'rave',list:[0,1,2,3].map(j=>all[Math.floor(h1(i*5.3+j*1.7)*all.length)]),per:14+h1(i)*9}));
    // 2. компании, которые стоят, болтают и танцуют своим кругом
    const ring=(c,y,r,L,o={})=>{L.forEach((m,i)=>{const a=(i+.5)/L.length*PI*2+(o.a||0),s=snap(c[0]+Math.sin(a)*r,y,c[1]+Math.cos(a)*r,.45);if(!s)return;this.person(m,{k:o.k||'chat',b:[s[0],s[1],s[2],Math.atan2(s[0]-c[0],s[2]-c[1])],c0:c,n:L.length,i,...o.o,...(o.each?o.each(i):{})});});};
    ring([30.9,11.6],0,1.12,low?['teen2','teen1','teen2']:['teen1','teen2','teen1','teen2','kid3'],{k:'dance',o:{list:['bounce','dance2','bounce','dance3','cheer'],per:11}});this.person('teen1',{k:'dance',b:[30.9,0,11.6,0],list:low?['dance8','dance4']:['dance8','dance7','dance4'],per:17,spin:1,t:0});
    ring([20.3,5.85],0,.62,low?['rave2','rave4']:['rave2','rave4','rave1'],{a:.6});if(!low){ring([5.65,-4.1],0,.56,['rave5','rave1','rave4'],{a:1});ring([-20.7,13.9],0,.58,['rave3','rave2'],{a:.2});ring([3.05,2.75],0,.6,['rave2','rave3','rave5'],{a:2});}
    // рисуют и смотрят картины в мастерской
    const E=M.easels&&M.easels[1];if(E){for(const[m,dx,dz,c,o]of[['kid2',-1.35,1.35,'draw',{}],['teen2',.95,1.55,'arms',{}]].slice(0,low?1:2)){const s=snap(E.x+dx,3.8,E.z+dz,.8);if(s)this.person(m,{k:'stand',b:[...s,Math.atan2(s[0]-E.x,s[2]-E.z)],list:[c,'idle',c,c],per:8,...o});}}
    // у гаражей: двое чинят машины вместе с Дизелем и Искрой, ребята смотрят
    const bay=(m,x,z,tx,tz,list,o={})=>{const s=snap(x,0,z,.7);if(s)this.person(m,{k:'stand',b:[s[0],s[1],s[2],Math.atan2(s[0]-tx,s[2]-tz)],list,per:9,...o});};
    bay('mech2',21.35,24.0,20.3,24.0,['fix','fix','hips','fix'],{top:'#4a5a62',low:'#3a4a44'});bay('mech1',27.35,25.2,26.4,25.2,['crouch','fix','crouch','arms'],{top:'#8a4a2c',low:'#8a4a2c'});
    if(!low){bay('kid1',16.2,26.0,13.9,25.0,['point','idle','point','jump']);bay('teen1',16.55,25.1,13.9,24.8,['arms','hips','talk','idle']);}
    // пустых комнат нет: казино, игровая, зал с рингом, мостик, кафе, коридоры
    const by=(m,x,y,z,tx,tz,list,o={})=>{const s=snap(x,y,z,.8);if(s)this.person(m,{k:'stand',b:[s[0],s[1],s[2],Math.atan2(s[0]-tx,s[2]-tz)],list,per:8,...o});},duo=(x,y,z,L,a=0)=>ring([x,z],y,.56,L,{a});
    by('rave4',-18.35,0,-1.0,-16.75,-.55,['arms','cheer','hips','idle']);by('rave2',-16.4,0,1.15,-16.75,-.55,['cheer','hips','laugh','arms']);by('rave3',-15.85,0,-4.3,-16.7,-6,['cheer','idle','arms','hips']);
    by('rave5',-20.9,0,7.5,-19.3,9.3,['arms','hips','cheer','idle']);by('rave1',-17.3,0,12.1,-19.2,15,['cheer','arms','laugh','idle']);
    by('rave3',-28.6,0,10.4,-28.85,6.55,['cheer','arms','cheer','hips']);by('rave5',-25.3,0,4.3,-28.85,6.55,['cheer','hips','laugh','arms']);by('mech1',18.0,3.8,-6.9,20,-8.8,['arms','hips','talk','idle'],{top:'#3a5a6a',low:'#2f3f4a'});
    if(!low){duo(-13.9,0,.9,['rave1','rave5'],.8);by('rave2',-20.3,0,-3.9,-20.7,-6,['hips','laugh','cheer','idle']);duo(-13.9,0,12.6,['rave4','rave2'],.3);duo(-26.2,0,12.6,['rave4','rave1'],1.2);by('rave2',-32.2,0,10.2,-28.85,6.55,['cheer','bounce','laugh','cheer']);
      duo(23.0,3.8,-11.6,['mech2','rave4'],.4);by('rave5',-15.6,3.8,-.15,-16,-2.1,['hips','idle','laugh','arms']);duo(-14.5,3.8,11.0,['rave3','rave1'],.2);duo(-20.9,0,5.0,['rave2','rave5'],1.5);duo(0,0,-10.7,['rave4','rave1'],.9);duo(-9.5,3.8,-4.4,['rave5','rave3'],.1);duo(-4.3,3.8,4.4,['rave1','rave4'],2.1);duo(9.6,3.8,-6.6,['rave2','rave5'],.7);duo(34.6,0,21.6,['mech1','rave4'],.5);}
    // 2а. главный холл: гости за круглой стойкой, на диванах под балконом и у подиумов
    const sit=(m,i,o={})=>{const q=this.K.seats[i],fl=q[1]>3?3.8:q[2]>8.2?LOW.y:0,b=q[1]-fl>.6&&q[1]-fl<1?'b':'s',n=low?SUB[m]||m:m;if(!q||!(SAT[n]||'').includes(b)||low&&this.sat.size>6)return;this.sat.add(i);this.person(m,{k:'seat',b:[q[0],q[1]-.02,q[2],q[3]+PI],list:[b+'talk',b+'lean',b+'laugh',b+'lean'],tc:b+'talk',fy:fl,per:7,h:.95,say:'hall',...o});};
    GUESTS.forEach(([m,i])=>sit(m,i));if(!low)ISLG.forEach(([m,i])=>sit(m,i));
    const fan=(m,i,x,z,list)=>{const[px,pz]=HP.pods[i];by(m,x,0,z,px,pz,list);};
    fan('rave3',2,-4.5,3.0,['cheer','hips','arms','cheer']);fan('rave1',1,7.1,-7.2,['cheer','bounce','hips','laugh']);
    if(!low){fan('rave5',3,6.9,2.3,['arms','cheer','hips','idle']);fan('rave4',3,5.5,3.3,['hips','cheer','laugh','bounce']);fan('rave2',0,-4.2,-11.2,['cheer','bounce','arms','cheer']);fan('rave5',1,4.0,-11.1,['hips','arms','cheer','idle']);fan('rave2',2,-7.0,2.7,['bounce','cheer','laugh','hips']);}
    // клуб: зрители у подиумов
    const cfan=(m,i,x,z,list)=>{const[px,pz]=ISL.pods[i];by(m,x,LOW.y,z,px,pz,list);};cfan('rave4',0,-7.0,7.9,['cheer','bounce','hips','cheer']);cfan('rave2',2,8.0,11.15,['cheer','arms','bounce','laugh']);if(!low){cfan('rave5',1,-9.9,11.6,['hips','cheer','arms','idle']);cfan('rave1',3,10.15,12.5,['cheer','laugh','bounce','hips']);}
    // 3. гуляют: круговые маршруты с остановками
    const H=[[-5.7,-3.9],[.3,-10.0],[9.4,-5.9],[8.9,2.2],[.4,2.2],[-8.9,-8.0]],ST=[[14.4,5.6],[19.2,6.4],[25.2,5.2],[31.2,6.6],[32.4,12.0],[26.2,12.2],[20.4,12.4],[17.9,10.9],[14.2,12.3]],G=[[27.6,22.6],[14.6,22.6],[9.6,21.9]],Wd=[[8.8,15.6],[1.2,16.9],[-2.4,15.1]],C4=[[-15.2,4.2],[-21.0,4.4]];
    const kidOK=p=>p.p.every(([x,y,z])=>{const o=zoneOf(x,y+.3,z);return o!=='w'&&o!=='g'&&o!=='s'&&o!=='h';}),route=(pts,kid)=>{const V=pts.map(([x,z,w=6,c='idle',lx,lz,y=inClub(x,z)?LOW.y:0])=>{const s=snap(x,y,z,1.3);return s&&{p:s,w,c,l:lx===undefined?null:[lx,lz]};}).filter(Boolean),L=[];let t=0;for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length],p=N.path(a.p,b.p);if(!p||p.len<.5||kid&&!kidOK(p))return null;L.push({a,p});}return L;};
    const group=(ms,v,pts,kid,o={})=>{const L=route(pts,kid);if(!L)return;let t=0;for(const s of L){s.t0=t;t+=s.a.w;s.t1=t;t+=s.p.len/v;}const ph=h1(this.P.length*7.7)*t;ms.forEach((m,i)=>this.person(m,{k:'walk',L,len:t,v,ph,i,n:ms.length,side:ms.length>1?[-.30,.32,0][i%3]:0,late:[0,.18,.75][i%3],...o}));this.R=(this.R||0)+1;};
    const f=M.fount,shop=i=>{const s=M.shops[i];return[s.o[0]+(i===4||i>7?-.9:0),s.o[2]+(i<4?1.2:i<8&&i>4?-1.2:0),7,'talk',s.c[0],s.c[2]];};
    // дети и подростки: торговый ряд, фонтан, ангар (не бары, не сцена и не главный холл)
    group(['kid1','kid2'],1.25,[shop(1),[f[0]+.3,f[2]-2.1,8,'laugh',f[0],f[2]],shop(4),[30.2,8.4,5,'bounce'],shop(5)],1,{t:0});
    group(['teen1','teen2'],1.2,[[19.2,6.4,8,'talk',20.3,5.8],[26.2,12.2,7,'talk',f[0],f[2]],[31.2,6.6,6,'idle'],shop(3),shop(6),shop(9)],1,{t:0});
    if(!low){group(['teen2','teen2'],1.15,[shop(2),[f[0]-2.0,f[2]+1.2,9,'talk',f[0],f[2]],shop(7),[19.0,11.0,7,'laugh']],1);group(['rave5','kid2'],1.05,[shop(4),[26.4,10.9,7,'talk',f[0],f[2]],shop(0),[31.3,20.9,8,'point',26,24],shop(8)],1,{});}
    group(['kid3'],1.3,[[31.0,21.4,9,'hips',28,24.5],shop(6),[f[0]+2.1,f[2]+.6,6,'idle',f[0],f[2]],shop(1)],1);
    // догонялки вокруг фонтана
    {const r=2.35,pts=[];for(let i=0;i<8;i++){const a=i/8*PI*2;pts.push([f[0]+Math.sin(a)*r,f[2]+Math.cos(a)*r,i===0?4.5:0,i===0?'laugh':'run']);}group(low?['kid2','kid1']:['kid1','kid2','kid3'],2.5,[...pts,...pts.map((p,i)=>i?p:[p[0],p[1],0,'run'])],1,{run:1,side:0,late:undefined});}
    // взрослые: холл, торговый ряд, клуб, коридор, ангар
    group(['rave1','rave4'],1.15,[[H[0][0],H[0][1],8,'talk'],[9.3,3.0,6,'talk'],shop(2),[G[0][0],G[0][1],9,'hips',25.5,24.6],[9.6,9.7,8,'talk']],0);
    group(['rave3'],1.3,[[Wd[0][0],Wd[0][1],9,'bounce',4.4,11],[H[3][0],H[3][1],5,'idle'],[C4[0][0],C4[0][1],5,'idle'],[C4[1][0],C4[1][1],7,'idle'],[-4.3,14.3,9,'arms',-7.2,12]],0);
    if(!low){group(['rave2','rave5'],1.1,[[Wd[2][0],Wd[2][1],10,'cheer',-7.2,11],shop(8),[ST[5][0],ST[5][1],7,'laugh'],[H[1][0],H[1][1],8,'talk']],0);group(['rave4'],1.25,[[G[1][0],G[1][1],11,'hips',13.5,24.6],[G[2][0],G[2][1],6,'arms',7.5,24.6],shop(6),[-10.2,3.9,6,'idle']],0);group(['rave1','rave2','rave3'],1.05,[[ST[7][0],ST[7][1],9,'talk',16,9],[H[2][0],H[2][1],6,'laugh'],[8.1,11.7,8,'talk']],0);}
    for(const p of this.P){p.li={d:v3(0,1,0),c:new THREE.Color(1,1,1),rd:v3(0,.5,-1),rc:new THREE.Color(.5,.3,.8),a:1,on:0};if(p.k!=='walk'&&p.b){p.x=p.b[0];p.y=p.b[1];p.z=p.b[2];p.yaw=p.b[3];}}}
  go(p,c,u=0){if(p.c===c)return;p.o=p.c;p.ou=p.u;p.mix=1;p.c=c;p.u=u;}
  // одна фраза за раз; кто говорит, тот остановился и смотрит на игрока
  nearest(w){let b=null,bd=1.5;for(const p of this.P){const d=Math.hypot(p.p[0]-w.x,p.p[2]-w.z);if(d<bd&&Math.abs(p.p[1]-w.y)<1.2){bd=d;b=p;}}return b;}
  move(p,T,dt){const C=p.cast.C;if(p.k!=='walk'){const[x,y,z,yaw]=p.b;p.tx=x+Math.sin(T*.37+p.seed*3)*(p.k==='dance'?.09:0);p.ty=y;p.tz=z+Math.cos(T*.31+p.seed*5)*(p.k==='dance'?.09:0);p.ya=p.k==='seat'?yaw+.05*Math.sin(T*.3+p.seed):yaw+(p.spin?T*.35:p.k==='dance'?.35*Math.sin(T*.21+p.seed):.10*Math.sin(T*.3+p.seed));
      if(p.k==='chat'){const n=Math.floor(T/4.6),s=n%p.n===p.i,l=h1(n*3.1+p.b[0])>.78;this.go(p,l?'laugh':s?'talk':(p.i+(n>>2))%3===1?'arms':'idle',h1(p.seed));}else{const n=Math.floor((T+p.seed*17)/p.per);this.go(p,p.list[((n*(p.list.length>2?1:1))+Math.floor(h1(n*1.3+p.seed)*2))%p.list.length],h1(p.seed+n));}p.u+=dt/C[p.c in C?p.c:'idle'].d*(p.k==='dance'?1.04:1);return;}
    const x=((T+p.ph-p.lag-(p.late||0)-(p.run?p.i*.62:0))%p.len+p.len)%p.len,o=p.w||(p.w=[0,0,0,0]);let s=p.L[0];for(const q of p.L)if(x>=q.t0)s=q;
    if(x<s.t1&&s.a.w>0){const a=s.a,n=p.n,r=n>1&&!p.run?.52:0;let an=p.i/n*PI*2+1,cx=a.p[0],cz=a.p[2];p.tx=cx+Math.sin(an)*r;p.tz=cz+Math.cos(an)*r;p.ty=a.p[1];if(p.q!==s){p.q=s;const nn=r&&this.crowd.nav.closest(p.tx,p.ty,p.tz,.4);p.ex=r?nn?[nn.x,nn.z]:[cx,cz]:null;}if(p.ex){p.tx=p.ex[0];p.tz=p.ex[1];}
      const m=Math.floor(x/3.7);p.ya=n>1&&!(a.l&&(m+p.i)%3===0)?Math.atan2(p.tx-cx,p.tz-cz):a.l?Math.atan2(p.tx-a.l[0],p.tz-a.l[1]):p.yaw;const c=a.c==='talk'&&(n<2||m%n!==p.i)?(m+p.i)%4===1?'laugh':'idle':a.c;p.cw=C[c]?c:'idle';p.st=1;return;}
    p.q=null;along(s.p,(x-s.t1)*p.v,o);const sd=p.side||0;p.tx=o[0]+Math.cos(o[3])*sd;p.tz=o[2]-Math.sin(o[3])*sd;p.ty=o[1];if(sd&&(p.n&1023)!==-1&&!this.crowd.nav.at(Math.round((p.tx-this.crowd.nav.x0)/.32),Math.round((p.tz-this.crowd.nav.z0)/.32),p.ty)){p.tx=o[0];p.tz=o[2];}p.ya=o[3];p.cw='idle';p.st=0;}
  // ноги идут ровно столько, сколько человек прошёл: пока место меняется, он шагает, встал и только тогда стоит или болтает
  step(p,d,jump){const C=p.cast.C,dx=p.tx-p.x,dz=p.tz-p.z,D=Math.hypot(dx,dz);let s=0;if(jump){p.x=p.tx;p.z=p.tz;p.y=p.ty;p.sp=p.st?0:p.v;}else{s=Math.min(D*(1-Math.exp(-d*9)),p.v*1.55*d);if(D>1e-5){p.x+=dx/D*s;p.z+=dz/D*s;}p.y+=(p.ty-p.y)*(1-Math.exp(-d*14));p.sp+=(s/Math.max(d,.001)-p.sp)*(1-Math.exp(-d*14));}
    const go=p.sp>(p.c==='walk'||p.c==='run'?.16:.24);if(go){if(p.st&&D>.1)p.ya=Math.atan2(-dx,-dz);this.go(p,p.run&&p.sp>1.7?'run':'walk',p.u);p.u+=(jump?p.sp*d:s)/(p.cast.D[p.c]*p.cast.leg*p.sc);}else{const c=C[p.cw]?p.cw:'idle';this.go(p,c,h1(p.seed));p.u+=d/C[p.c].d;}}
  update(dt,t,vis,cam,me,PV,cb){const now=performance.now();this.T.value=t;
    if(this.J.length){const j=this.J[0];while(performance.now()-now<(this.ctx.dev&&this.ctx.dev.fast?40:2.2)){const r=j.g.next();if(r.done){this.J.shift();this.cast(j.n,r.value);break;}}}
    for(const c of this.C.values())if(modelOf(c.n).g!==c.src){this.cast(c.n,c.B);break;} // приехала подробная модель
    if(!this.P.length){if(this.crowd.nav.ready&&this.C.size){this.plan();}this.dance.update(dt,t,cb,vis([0,0,10]));return;}
    const T=this.crowd.now(),low=this.low,fk=FINE.k||1,far=(low?20:36)*Math.max(.6,fk),k1=low?0:2.4*fk,k2=(low?3.2:7.5)*fk,cp=cam.position;this.dance.update(dt,t,cb,vis([0,0,10])||vis([0,0,7.5]));this.fr.setFromProjectionMatrix(PV);let sn=0,lk=0;const W=me&&me.w,talk=this.sayer;
    this.P.forEach((p,i)=>{const c=p.cast||(p.cast=this.C.get(p.m));if(!c)return;const say=p.say&&typeof p.say==='object'&&t<p.say.till;
      // далёких и невидимых считаем редко: им нужно только место
      const d0=Math.hypot(p.x-cp.x,p.z-cp.z);if(p.seen===0&&(i+this.rr)%8&&p.sk<1){p.sk+=dt;return;}const d=dt+(p.seen===0?p.sk||0:0);p.sk=0;
      if(p.k==='walk'){if(say&&p.st===0)p.lag+=d;else if(p.lag>0)p.lag=Math.max(0,p.lag-d*.35);}
      if(say&&p.st!==0||say&&p.k!=='walk'){const g=W||cp;p.ya=Math.atan2(p.x-g.x,p.z-g.z);const q=p.tc||'talk';if(p.k==='seat')p.ya=p.b[3];this.go(p,q);p.u+=d/c.C[q].d;}else if(say){const g=W||cp;p.ya=Math.atan2(p.x-g.x,p.z-g.z);this.go(p,'talk');p.u+=d/c.C.talk.d;}else this.move(p,T,Math.min(d,.25));
      if(p.tx===undefined)return;const jump=Math.hypot(p.tx-p.x,p.tz-p.z)>2.5||!p.seen,kk=jump?1:1-Math.exp(-d*9);if(p.k==='walk'){if(!say||p.seen===undefined)this.step(p,Math.min(d,.25),jump);else p.sp=0;}else if(!say||p.seen===undefined){p.x+=(p.tx-p.x)*kk;p.z+=(p.tz-p.z)*kk;p.y+=(p.ty-p.y)*(jump?1:1-Math.exp(-d*14));}p.yaw=jump?p.ya:p.yaw+wr(p.ya-p.yaw)*(1-Math.exp(-d*6.5));
      if(p.mix>0){p.mix=Math.max(0,p.mix-d*3.4);if(!p.mix)p.o=null;else if(c.C[p.o])p.ou+=d/c.C[p.o].d;}
      // расступаются, если подойти вплотную
      let ax=0,az=0;if(W&&d0<3&&p.k!=='seat'&&Math.abs(W.y-p.y)<1){const dx=p.x-W.x,dz=p.z-W.z,q=Math.hypot(dx,dz)||.01,f=Math.max(0,.78-q)*.8;ax=dx/q*f;az=dz/q*f;}const ks=1-Math.exp(-d*8);p.dx+=(ax-p.dx)*ks;p.dz+=(az-p.dz)*ks;const X=p.x+p.dx,Z=p.z+p.dz;p.p[0]=X;p.p[1]=p.y;p.p[2]=Z;
      if(W&&!P.mode&&d0<1.2&&p.k!=='seat'&&Math.abs(W.y-p.y)<1){const dx=W.x-X,dz=W.z-Z,q=Math.hypot(dx,dz);if(q<.40&&q>.001){W.x+=dx/q*(.40-q)*.5;W.z+=dz/q*(.40-q)*.5;}}
      this.sp.center.set(X,p.y+.9,Z);const dc=Math.hypot(X-cp.x,p.y+1-cp.y,Z-cp.z);if(dc>far||!vis([X,p.y+.5,Z])||!this.fr.intersectsSphere(this.sp)){p.seen=0;return;}p.seen=1;
      // свет: у стоящих редко, у идущих чаще, не больше четырёх за кадр
      if(t-p.lt>(p.k==='walk'&&!p.st?.35:5)+(p.seed%1)&&(lk<4||p.lt<0)){lk++;p.lt=t;lit(p.li,X,p.y+1.1,Z);p.li.on=1;}
      if(p.k==='dance'&&p.id==='x_rave'){p.rim=this.dance.tile(X,Z,p.rim||new THREE.Color());p.li.rd.set(Math.sin(p.seed*9)*.7,-.35,Math.cos(p.seed*9)*.7);}
      c.put(dc<k1?0:dc<k2?1:2,p,{x:X,y:p.y,z:Z,yaw:p.yaw});if(sn<this.sn&&dc<22){this.sa.setXYZW(sn++,X,(p.fy??p.y)+.014,Z,p.sh*1.25*p.sc);}});
    this.rr++;for(const c of this.C.values())c.flush();this.sh.visible=sn>0;this.sh.geometry.instanceCount=sn;if(sn){this.sa.clearUpdateRanges();this.sa.addUpdateRange(0,sn*4);this.sa.needsUpdate=true;}}
}
const CYC={};function setClips(MV){for(const n in MV.clips){LEN[n]=MV.clips[n].len;CYC[n]=MV.clips[n].D;}}
// ─── что говорят ───
const T=s=>s.trim().split('\n').map(l=>({w:'',t:l.trim()}));
Object.assign(WHO,{x_hall:'Гости у круглого бара',x_kid1:'Тимка',x_kid2:'Бусинка',x_kid3:'Рэм',x_teen1:'Кай',x_teen2:'Юна',x_rave:'Публика танцпола',x_walk:'Прохожие',x_mech:'Подмастерье',x_gost:'Гости «Выдоха»',mech1:'Дизель',mech2:'Искра'});
Object.assign(LINES,{
x_hall:T(`Третий круг вокруг стойки. Бармен, не я.
Говорят, колонна держит весь корабль. И бар заодно.
Я сюда из-за экранов. Ну и из-за пирожков.
Садись, место ещё тёплое. Кот только что ушёл.
Отсюда до звёзд рукой подать, а до бармена ещё ближе.
Кто-то на балконе уронил оливку. Прямо мне в стакан!
Сколько тут экранов? Десять. Я считал. Дважды.
Мы тут с обеда. С какого, не помню.
Фиолетовый свет всем к лицу. Даже моему начальнику.
Если бармен подмигнул, значит, счёт будет честный.
Слышишь гул? Это корабль мурлычет. Или кот. Или оба.
За тех, кто в рейсе!`),
x_kid1:T(`Я быстрее всех бегаю вокруг фонтана! Засекай!
А у тебя правда есть своя машина?
Когда вырасту, буду капитаном. Или котом.
Мы играем в метеориты. Ты метеорит!
Гайка вчера разрешила мне себя погладить. Два раза!
Не говори маме, что я съел третий пончик.
Я считал заклёпки на стене. Сбился на тысяче.
Кепка козырьком назад, чтобы ветер не мешал бежать.
А в космосе бывает дождь? А из чего?
Покажи самую быструю машину! Ну покажи!
Мне сказали в ангар одному нельзя. Поэтому я с другом.
Угадай, сколько у меня в кармане гаек. Неправильно! Одиннадцать.`),
x_kid2:T(`Я нарисовала корабль с глазами. Он смотрит на звёзды.
У меня два хвостика, потому что один скучает.
В магазине «Плюш» живёт большой мишка. Мы дружим.
А ты умеешь рисовать лошадь? У меня выходит собака.
Розовые кроссовки самые быстрые. Проверено.
Смотри, вода в фонтане светится! Она волшебная.
Я подарю Гайке бант. Она пока не знает.
Если долго смотреть в окно, звезда подмигнёт.
Мне можно гулять до ужина. А ужин ещё не скоро!
Дай пять! Нет, вот так, с прыжком.
Я хочу раскрасить весь коридор. Красок не хватит, да?
Тимка опять жульничает в догонялках!`),
x_kid3:T(`В рюкзаке у меня карта корабля. Сам чертил.
Я знаю, где самое гулкое место в коридоре. У-у-у!
Механики дали мне подержать ключ. Тяжёлый!
Я собираю наклейки со всех планет. Уже девять.
В каньоне на синей планете видел настоящую лаву. С картинки.
Сколько будет, если сложить все звёзды?
Меня зовут Рэм. Как память у компьютера.
Я построил робота из банок. Он умеет стоять.
Хочешь секрет? За фонтаном слышно, как гудит двигатель.
Когда-нибудь я проеду круг быстрее всех.
Кудряшки свои. Расчёска сломалась.
Мне разрешили посмотреть гонку с трибуны!`),
x_teen1:T(`Наушники не снимаю, но тебя слышу. Почти.
Наш круг у гаражей лучший. Приходи танцевать.
Этот кикфлип я учил месяц. Доски нет, но всё равно.
Видел новый «Дракон»? Двигатель поёт.
Я записываю звуки корабля. Потом сделаю трек.
Мама думает, что я в библиотеке. А где тут библиотека?
Подросток, подросток… Я почти пилот.
У Юны шаг чётче, но я громче топаю.
Давай на спор: кто дольше простоит на одной ноге?
Кстати, в автоматах у меня рекорд. Был. Вчера.
В каньоне на втором повороте бери внешнюю сторону.
Не мешай, я держу ритм. Раз, два, и…`),
x_teen2:T(`Шапку не сниму, под ней революция.
Мы с девчонками репетируем. Смотреть можно, смеяться нельзя.
Рисую комикс про этот корабль. Ты там есть.
У фонтана лучший свет для фото.
Кай снова рассказывает, что он почти пилот?
Мне нравится этот кислотно-розовый. Как неон, только на ногтях.
Толстовка на вырост. Вырасту и буду огромной.
Сегодня мы видели комету. Я загадала, не скажу.
В мастерской наверху краски бесплатные. Рай.
Хочу татуировку. Рисую пока ручкой.
Если потеряешься, иди на музыку.
Знаешь, звёзды звучат как ля-бемоль. Мне так кажется.`),
x_rave:T(`Не стой столбом, пол светится не просто так!
Раз плитка горит, значит, прыгай на неё!
Я здесь с прошлой недели. Или с прошлого рейса?
Эту басовую линию я чувствую коленями.
Вставай в круг, сейчас твоё соло!
Ноги сами, я тут ни при чём.
Лучший танцпол по эту сторону пояса астероидов.
Громче! А, это уже громко? Тогда ещё!
Держи темп, звёздочка!
Вон тот в центре не останавливается третий час.
Потеряли друга? Ищите там, где громче.
Если устанешь, у бара вода со льдом.`),
x_walk:T(`Красивый борт. Ржавый, но красивый.
Мы проездом, а уже третий месяц никуда не едем.
Не подскажете, где тут Гайка? Хочу познакомиться.
В «Пышке» сегодня пончики с космической глазурью.
Говорят, в ангаре открыли ворота прямо в каньон.
Люблю гулять здесь вечером. Тут всегда вечер.
У фонтана договорились встретиться. Который час?
Осторожно, там дети в догонялки играют.
Купил шляпу. Теперь нужен повод.
Вы сегодня отлично выглядите. Оба.
Слышали? Вчера кто-то выиграл на рулетке. Не я.
Если увидите капитана, скажите, что кофе остыл.`),
x_gost:T(`Прилетели на час. Это было весной.
Маску не забудь. Я один раз забыл, второй раз помню.
У пыльников тёплый мех. Погладь, они не против.
С этой стороны кратера закат длиннее.
Вдох здесь дышит вместо нас всех. Поэтому такой спокойный.
Видел ваш корабль в трубу. Мигает, как ёлка.
Тут тихо. Слышно, как звёзды шуршат.
Коктейль синий, небо синее, я тоже скоро буду синим.
Багги Кирки едет, если её очень попросить.
Если сияние стало зелёным, загадывай желание.
Мы думали, это край света. А тут бар.
У костра не жарко. Он светится, а не горит.`),
x_mech:T(`Подай ключ на семнадцать. Нет, другой семнадцать.
Почти готово. Третий день почти готово.
Если стучит, значит, живая.
Масло не пролил, а распределил.
Не садись пока, тормоза ещё на верстаке.
Дизель велел крутить, я кручу.
Вот эта деталь точно лишняя. Наверное.
У «Дракона» мотор злой. Но отходчивый.
После ремонта проверь колёса. Их должно быть четыре.
Гонял вчера в каньоне, песок до сих пор в карманах.
Кофе, ключ, кувалда. Всё по науке.
Кто последний брал домкрат?`),
mech1:T(`fix: Слышишь стук? Вот и я слышу. Сейчас перестанет.
fix: Руки в масле, здороваюсь локтем.
fix: Двигатель как борщ: сначала разобраться, что внутри.
fix: Держи фонарь ровно. Ровно, говорю!
Меня зовут Дизель. Не потому что шумлю. Хотя и поэтому.
Каждую машину тут собрал я. Ну, некоторые два раза.
Вернёшь без царапин, угощу чаем. Ещё никто не пил.
В каньоне береги днище. И нервы.
Искра быстрее меня. Но я дольше ворчу.
Болты считаю перед сном. Засыпаю на «лишнем».
Тормоз слева. Это я всем говорю, на всякий случай.
Лава на трассе? Я бы и там поставил лежачий камень.`),
mech2:T(`fix: Тише, я слушаю форсунку. Она фальшивит.
fix: Ещё пол-оборота. И ещё. И… готово.
fix: Не трогай, горячее. Поверь перчаткам.
fix: Вот тут был узелок. Теперь узла нет.
Искра. Так зовут и меня, и то, что я проверяю первым делом.
Комбинезон на поясе, потому что жарко, а не для красоты. Ладно, и для красоты.
Дизель говорит «стучит», а оно поёт.
Хочешь быстрее? Сначала научись мягче отпускать газ.
Косынка в горошек счастливая. Проверено на трёх планетах.
Прыжок через лаву держи ровно, руль прямо.
Запчасти в ящике слева. Печенье в ящике справа.
Собрала вчера приёмник из дверной ручки. Ловит музыку.`)});
for(const k of['mech1','mech2'])LINES[k]=LINES[k].map(l=>{const m=/^fix: (.+)$/.exec(l.t);return m?{w:'fix',t:m[1]}:l;});
