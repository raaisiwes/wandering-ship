// Комиксовые персонажи со скелетом в 53 кости. Модели и рисунки собирает tools/hero, походки и жесты берёт tools/moves.py
// из открытых записей живых движений (CMU Mocap). Здесь: свет на фигуре, смешивание движений, посадка, руки, пальцы и предметы в них.
import * as THREE from 'three';
import {SMOKE} from './props.js';import {SAFE} from './look.js';import {zoneOf} from './zones.js';
const PI=Math.PI,MODELS={};
export const isLite=n=>!!(MODELS[n]&&MODELS[n].lite);
export const heroReady=(n='hero')=>!!MODELS[n],modelOf=n=>MODELS[n];
const TA={i2:Int16Array,u2:Uint16Array,i1:Int8Array,u1:Uint8Array},b64=s=>{const r=atob(s),q=new Uint8Array(r.length);for(let i=0;i<q.length;i++)q[i]=r.charCodeAt(i);return q.buffer;};
// ───────────── движения ─────────────
let MV=null;
export const moves=()=>MV;
export async function loadMoves(load){if(MV)return;const j=await load();for(const c of Object.values(j.clips)){c.q=Float32Array.from(new Int16Array(b64(c.q)),v=>v/32767);c.r=Float32Array.from(new Int16Array(b64(c.r)),v=>v/8192);c.len=c.n/c.fps;c.D=c.sp*c.len;}MV=j;}
// кто как ходит, стоит и сидит
const MAN={walk:'walk',fast:'walk2',run:'run',idle:['idle1','idle2'],sit:[1,3,0]},WOM={walk:'walkf',fast:'walkf2',run:'runf',idle:['idle3','idle1'],sit:[2,0,4]};
export const PERS={hero:{...WOM,sit:[2,4,0]},guy:{...MAN,sit:[1,3,0]},beard:{...MAN,walk:'heavy',idle:['idle2','idle4'],sit:[1,5]},smoke:{...MAN,walk:'slow',idle:['idle4','idle1'],sit:[1,4]},gek:{...MAN,sit:[5,1]},stil:{...MAN,walk:'slow',sit:[0,1]},mira:{...WOM,sit:[0,2]},rita:{...WOM,sit:[2,4]},nova:WOM,vega:WOM,lira:WOM,kometa:WOM,elektra:WOM,adara:WOM,maya:WOM,cherry:{...WOM,sit:[2,4]},vera:{...WOM,sit:[4,2]},gus:{...MAN,sit:[5,3]},baron:{...MAN,walk:'slow',idle:['idle4','idle2'],sit:[1,0]},bosun:{...WOM,walk:'heavy',sit:[4,2]},punk:{...MAN,sit:[5,1,3]},doc:{...MAN,walk:'slow',idle:['idle4','idle2'],sit:[0,1]},alien:{...MAN,sit:[1,0]},pilot:{...WOM,sit:[2,0]},gear:{...MAN,walk:'slow',idle:['idle4','idle2']},klyk:{...MAN,walk:'heavy',idle:['idle2','idle4']},polov:{...MAN,walk:'heavy'},vdoh:MAN,selb:{...MAN,walk:'slow',idle:['idle4','idle1']},seld:MAN,sele:{...MAN,idle:['idle2','idle1']},selg:MAN,selj:{...MAN,walk:'heavy'},umbra:WOM,shtop:WOM,rulet:WOM,sela:WOM,selc:WOM,self:WOM,selh:WOM,seli:WOM,mech1:{...MAN,walk:'heavy',sit:[5,1]},mech2:{...WOM,walk:'heavy',sit:[5,0]}};
// ───────────── свет корабля для фигур ─────────────
let LT=[];export const setLights=L=>{LT=L.map(l=>l.inf?l:({p:l.p,c:l.c,w:l.w*Math.max(.02,Math.max(...l.c)),z:zoneOf(...l.p),d:l.d&&(l.t==='area'||l.t==='spot')?l.d:null}));};
export const NIGHT={v:1},PHOTO={L:null}; // PHOTO.L: свет сцены в меню, пока она рисуется
export function lit(o,x,y,z){const Z=PHOTO.L?'p':zoneOf(x,y,z);let sx=0,sy=0,sz=0,r=0,g=0,b=0,W=0,best=null,bw=0;for(const l of PHOTO.L||LT){if(l.z!==Z)continue;const F=l.inf,dx=F?F[0]:l.p[0]-x,dy=F?F[1]:l.p[1]-y,dz=F?F[2]:l.p[2]-z,d2=dx*dx+dy*dy+dz*dz;if(d2>120)continue;const d=Math.sqrt(d2)+.01,q=l.d;let w=F?l.w:l.w/(.6+d2); // inf: свет с неба, одинаковый везде
    if(q)w*=.12+.88*Math.max(0,Math.min(1,.25-1.1*(q[0]*dx+q[1]*dy+q[2]*dz)/d));/* светильник светит в свою сторону, а не сквозь пол */const m=Math.max(...l.c,.001);sx+=dx/d*w;sy+=dy/d*w;sz+=dz/d*w;r+=l.c[0]/m*w;g+=l.c[1]/m*w;b+=l.c[2]/m*w;W+=w;const s=(m-Math.min(...l.c))/m*w;if(s>bw){bw=s;best=[dx/d,dy/d,dz/d,l.c[0]/m,l.c[1]/m,l.c[2]/m];}}
  if(!W){o.on=0;return;}const n=Math.hypot(sx,sy,sz)+1e-4,lum=(r*.3+g*.55+b*.15)/W+.001;o.on=1;o.d.set(sx/n,Math.max(.25,sy/n),sz/n).normalize();o.c.setRGB(r/W/lum,g/W/lum,b/W/lum);o.a=Math.max(.62,Math.min(1.12,.72+.10*Math.log2(W+.25)))*(Z==='d'?.16+.84*NIGHT.v:1);if(best){o.rd.set(best[0],best[1]*.6,best[2]).normalize();o.rc.setRGB(best[3],best[4],best[5]);}}
// lite: облегчённая модель из общей посылки tex/people.json. Когда приезжает подробная, она встаёт на её место, а скелет и поза остаются
export async function loadHero(load,tex,name='hero',lite=0){
  const was=MODELS[name];if(was&&(!was.lite||lite))return;const h=await load(),g=new THREE.BufferGeometry(),LO={};
  for(const[k,t,sz,s]of h.arrays){const a=new TA[t](b64(s));if(k==='index')g.setIndex(new THREE.BufferAttribute(a,1));else if(/^lod/.test(k))LO[k]=a;else g.setAttribute(k,new THREE.BufferAttribute(a,sz,k!=='skinIndex'&&k!=='info'));}
  // какая вещь на вершине: 1 верх, 2 низ, 3 обувь; по ним красят покупки из магазинов
  {const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,inf=g.attributes.info,K=h.bones.map(([n])=>/^foot|toe/.test(n)?3:/hips|thigh|shin/.test(n)?2:/spine|chest|clav|uarm|farm|ftw/.test(n)?1:0),o=new Uint8Array(si.count);for(let i=0;i<o.length;i++){if(inf.getX(i)!==2)continue;let b=0;for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,b))b=j;o[i]=K[si.getComponent(i,b)];}g.setAttribute('cloth',new THREE.BufferAttribute(o,1));}
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.4);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.flipY=false;tex.needsUpdate=true;
  if(MODELS[name]){const M=MODELS[name];if(!M.lite||lite)return;const o=M.g,t=M.U.map.value;M.g=g;levels(M,LO);M.U.map.value=tex;M.lite=0;setTimeout(()=>{o.dispose();t.dispose();if(t.image&&t.image.close)t.image.close();},2000);return;}
  const mo=h.mouth||[0,1.5,.12,.022],U={map:{value:tex},uSc:{value:h.scale||2},uEye:{value:new THREE.Vector2()},uFP:{value:0},uSw:{value:new THREE.Vector4()},uTint:{value:[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)]},uM:{value:0},uMo:{value:new THREE.Vector4(...mo)},uOn:{value:0},uA:{value:1},uLd:{value:new THREE.Vector3(0,1,0)},uLc:{value:new THREE.Color(1,1,1)},uRd:{value:new THREE.Vector3(0,1,-1)},uRc:{value:new THREE.Color(.5,.3,.8)},uLid:{value:new THREE.Color(...(h.lid||[.2,.12,.1]))},uBox:{value:h.eyes.map(e=>new THREE.Vector4(...e[0]))},uOff:{value:h.eyes.map(e=>new THREE.Vector2(...e[1]))}};
  const VS=`#include <common>
#include <skinning_pars_vertex>
attribute float cloth;varying float vT;attribute vec3 hull;attribute vec2 info;uniform float uSc,uFP,uM;
#ifdef INST
#define BN ${h.bones.length}.
attribute vec4 iPos,iAnim,iTint,iLd,iLc,iRd,skinIndex,skinWeight;uniform highp sampler2D uBT;flat varying vec4 fT,fL,fC;flat varying vec3 fR,fQ;uniform vec3 uTw;
vec3 unp(float f){return vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.;}
mat4 bn(float b,float v){float x=b*3.+.5,W=BN*3.;vec4 a=texture2D(uBT,vec2(x/W,v)),c=texture2D(uBT,vec2((x+1.)/W,v)),d=texture2D(uBT,vec2((x+2.)/W,v));return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
mat4 rig(float v){return bn(skinIndex.x,v)*skinWeight.x+bn(skinIndex.y,v)*skinWeight.y
#if SLIM==0
+bn(skinIndex.z,v)*skinWeight.z+bn(skinIndex.w,v)*skinWeight.w;}
#else
+bn(skinIndex.x,v)*(1.-skinWeight.x-skinWeight.y);}
#endif
#endif
uniform vec4 uMo,uSw;varying vec2 vU;varying vec3 vN,vP,vB;varying float vK,vH;
void main(){vU=uv;vK=info.x;vT=cloth;vec3 transformed=position*uSc;vB=transformed;
transformed.y-=uM*.011*smoothstep(uMo.y+.001,uMo.y-.018,vB.y)*smoothstep(.085,.03,abs(vB.x))*smoothstep(uMo.z-.10,uMo.z-.045,vB.z)*step(uMo.y-.20,vB.y);
if(info.x>6.5){float sd=uSw.w-vB.y,sh=0.;for(int i=0;i<4;i++)if(skinIndex[i]>2.5&&skinIndex[i]<4.5)sh+=skinWeight[i];if(sd>0.){vec3 sv=uSw.xyz;sv.z*=sv.z*vB.z<0.?.12:1.;sv.x*=sv.x*vB.x<0.?.55:1.;transformed+=sv*sd*mix(.22,1.,sh);}}
vec3 objectNormal=OUT==1?hull:normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#ifdef INST
mat4 mm=rig(iAnim.x);if(iAnim.z>.004)mm=mm*(1.-iAnim.z)+rig(iAnim.y)*iAnim.z;float cy=cos(iPos.w),sy=sin(iPos.w);mat3 ry=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);
vec4 w=vec4(ry*((mm*vec4(transformed,1.)).xyz*iAnim.w)+iPos.xyz,1.);vN=nz(ry*(mat3(mm)*objectNormal));
{float k=info.x;vec4 T=vec4(0.);if(cloth>.5&&cloth<1.5&&iTint.x>=0.)T=vec4(unp(iTint.x),uTw.x);else if(cloth>1.5&&cloth<2.5&&iTint.y>=0.)T=vec4(unp(iTint.y),uTw.y);else if((k>4.5&&k<5.5||k>6.5)&&iTint.z>=0.)T=vec4(unp(iTint.z),uTw.z);T.rgb*=T.rgb;if(k<1.5)T=vec4(unp(iTint.w)*2.,-1.);fT=T;fL=iLd;fC=vec4(iLc.rgb,fract(iLc.w));fR=iRd.xyz;fQ=unp(iRd.w);}
#else
vec4 w=modelMatrix*vec4(transformed,1.);vN=nz(mat3(modelMatrix)*objectNormal);
#endif
if(OUT==1){float d=distance(cameraPosition,w.xyz);w.xyz+=vN*clamp(d*.0021,.0013,.0085)*info.y*.01;if(info.y<1.)w.xyz=cameraPosition;}
vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
vH=0.;if(uFP>.5){for(int i=0;i<4;i++){float s=skinIndex[i];if(s>2.5&&s<4.5)vH+=skinWeight[i];}if(info.x>4.5&&info.x<5.5||info.x>6.5)vH=1.;}}`;
  const FS=`varying float vT;uniform sampler2D map;uniform vec3 uLid;uniform vec4 uBox[2],uMo;uniform float uM;varying vec2 vU;varying vec3 vN,vP,vB;varying float vK,vH;uniform vec2 uOff[2];
#ifdef INST
flat varying vec4 fT,fL,fC;flat varying vec3 fR,fQ;uniform float uT;
#define uLd fL.xyz
#define uA fL.w
#define uLc fC.rgb
#define uRd fR
#define uRc fQ
#define uOn 1.
#else
uniform vec4 uTint[3];uniform vec2 uEye;uniform vec3 uLd,uRd,uLc,uRc;uniform float uOn,uA;
#endif
void main(){if(vH>.30)discard;
#if OUT==1
gl_FragColor=vec4(.0035,.0025,.003,1.);
#else
#ifdef INST
vec2 uEye=vec2(step(.975,fract(uT*(.21+.1*fC.w)+fC.w*7.)));
#endif
vec2 q=vU;if(vK<.5)for(int i=0;i<2;i++){vec4 b=uBox[i];if((i==0?uEye.x:uEye.y)>.5&&q.x>b.x&&q.y>b.y&&q.x<b.z&&q.y<b.w){q+=uOff[i];break;}}vec4 tx=textureGrad(map,q,dFdx(vU),dFdy(vU));vec3 c=tx.rgb;float al=1.;bool hr=vK>4.5&&vK<5.5;if(hr){al=clamp((tx.a-.42)/max(fwidth(tx.a),.02)+.5,0.,1.);if(al<.2)discard;}if(vK>5.5&&vK<6.5&&uEye.x>.5)c=uLid;
#ifdef INST
if(fT.w>.01)c=fT.rgb*min(dot(c,vec3(.3,.59,.11))*fT.w,.95);else if(fT.w<-.5)c*=fT.rgb;
#else
if(vT>.5){vec4 q3=vT<1.5?uTint[0]:vT<2.5?uTint[1]:uTint[2];float lm=dot(c,vec3(.3,.59,.11));c=mix(c,q3.rgb*clamp(lm*q3.w,0.,1.5),step(.01,q3.w));}
#endif
if(vK<.5&&uM>.04&&vB.z>uMo.z-.04){float hh=.0015+.0125*uM;vec2 e=vec2(vB.x/(uMo.w*(.92-.22*uM)),(vB.y-uMo.y+hh*.75)/hh);float o=1.-smoothstep(.82,1.02,dot(e,e));vec3 in_=mix(vec3(.030,.006,.008),vec3(.22,.045,.05),smoothstep(-.1,-.7,e.y)*step(abs(e.x),.7));in_=mix(in_,vec3(.55,.50,.42),smoothstep(.38,.46,e.y)*step(abs(e.x),.74)*smoothstep(.3,.6,uM));c=mix(c,in_,o);}
vec3 n=nz(vN),v=nz(cameraPosition-vP);if(!gl_FrontFacing&&!hr){n=-n;c*=.42;}
vec3 r=nz(cross(v,vec3(0.,1.,0.))),lamp=nz(vec3(clamp(vP.x,-7.,7.),3.4,clamp(vP.z,-4.,4.))-vP+vec3(.01)),l=nz(mix(lamp,uLd,uOn)*.72+v*.62+r*.34+vec3(0.,.22,0.));
float d=dot(n,l)*.5+.5,k=vK<.5?1.:0.;float a=smoothstep(.50,.535,d),b=smoothstep(.29,.325,d);
vec3 sh=mix(vec3(.27,.21,.25),vec3(.58,.50,.51),b);sh=mix(sh,vec3(1.),a);if(vK<1.5)sh*=mix(vec3(1.),vec3(1.10,.86,.80),smoothstep(.44,.50,d)*(1.-smoothstep(.52,.60,d)));sh=mix(sh,vec3(1.),k*.30);
float e=dot(n,v);if(hr){float hb=dot(n,nz(v*.55+l+vec3(0.,.75,0.))),lm=dot(c,vec3(.33));c*=1.+.9*smoothstep(.88,.96,hb)*smoothstep(.008,.035,lm);}if(vK>6.5)c*=1.+.5*step(.90,dot(n,nz(v*.6+l+vec3(0.,.7,0.))));
vec3 hv=nz(l+v);if(vK>1.5&&vK<2.5)c*=1.+.30*smoothstep(.84,.87,d);
if(vK>2.5&&vK<3.5){float ry=reflect(-v,n).y;c*=mix(.72,1.30,smoothstep(-.15,.25,ry));
#ifdef INST
c+=vec3(.42,.38,.33)*(fT.w>.01?.10:.26)*smoothstep(.90,.95,dot(n,hv));
#else
c+=vec3(.16,.145,.13)*smoothstep(.90,.95,dot(n,hv));
#endif
}if(vK>3.5&&vK<4.5)c=c*(1.+.5*smoothstep(.90,.93,dot(n,hv)))+vec3(.045,.05,.065)*smoothstep(.955,.97,dot(n,hv));
c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.90);
float rm=(hr?.35:1.)*smoothstep(.66,.72,1.-(hr?abs(e):e));vec3 rd=mix(nz(vec3(-.3,.5,-1.)),uRd,uOn),rc=mix(vec3(.30,.17,.50),uRc*.55,uOn);
c=c*sh*KEY*mix(vec3(1.08,.98,.90),mix(vec3(1.),uLc,.38)*uA*1.02,uOn)+rc*rm*smoothstep(-.1,.4,dot(n,rd))*.62*(1.-k*.5);
gl_FragColor=vec4(max(c,vec3(0.)),al);
#include <colorspace_fragment>
#endif
}`;
  const mk=out=>new THREE.ShaderMaterial({uniforms:U,vertexShader:SAFE+VS,fragmentShader:SAFE+FS,defines:{OUT:out,KEY:'1.55'},side:out?THREE.BackSide:THREE.DoubleSide,alphaToCoverage:!out});
  const M=MODELS[name]={U,lite,inst:(out,extra,slim)=>new THREE.ShaderMaterial({uniforms:{map:U.map,uSc:U.uSc,uMo:U.uMo,uLid:U.uLid,uBox:U.uBox,uOff:U.uOff,uFP:{value:0},uM:{value:0},uSw:{value:new THREE.Vector4()},...extra},vertexShader:SAFE+VS,fragmentShader:SAFE+FS,defines:{OUT:out,KEY:'1.55',INST:1,SLIM:slim?1:0},side:out?THREE.BackSide:THREE.DoubleSide,alphaToCoverage:!out}),g,bones:h.bones,tips:h.tips||{},mouth:mo,mats:[mk(0),mk(1)]};levels(M,LO);
}
const levels=(M,LO)=>{const g=M.g;for(const n of[1,2])if(LO['lod'+n]){const q=M['g'+n]=new THREE.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(new THREE.BufferAttribute(LO['lod'+n],1));q.boundingSphere=g.boundingSphere;}};
const V=THREE.Vector3,Q=THREE.Quaternion,v3=(x=0,y=0,z=0)=>new V(x,y,z),ar=a=>new V(a[0],a[1],a[2]),MA=new THREE.Matrix4(),EU=new THREE.Euler(),q1=new Q(),q2=new Q(),q3=new Q(),q4=new Q(),a1=v3(),a2=v3(),a3=v3(),a4=v3(),a5=v3(),a6=v3(),b1=v3(),b2=v3(),b3=v3(),XA=v3(1,0,0),YA=v3(0,1,0),ZA=v3(0,0,1),ID=new Q();
export const bodyOf=n=>{const m=MODELS[n];if(!m)return{neck:.98,waist:.74,chest:.86,deep:.27,eye:1.24,arm:.36,plush:true};const at=k=>m.bones.find(b=>b[0]===k)[2];return{neck:at('neck')[1],waist:at('spine')[1]+.06,chest:at('chest')[1]+.12,deep:.13,eye:at('head')[1]+.075,arm:.6,plush:false};};
const basis=(M,d,n)=>{a5.crossVectors(d,n).normalize();return M.makeBasis(d,n,a5);};
const qB=(o,d,n)=>o.setFromRotationMatrix(basis(MA,d,n));
const orth=(o,u)=>{o.addScaledVector(u,-o.dot(u));return o.lengthSq()<1e-6?o.set(u.y,-u.x,.01).normalize():o.normalize();};
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const qe=(o,x,y,z)=>o.setFromEuler(EU.set(x,y,z));
// цикл «поднёс ко рту»: 0 рука внизу, 1 у рта
export const sipCycle=(t,p,up=.9,hold=1.3)=>{const q=((t%p)+p)%p;return q<up?ease(q/up):q<up+hold?1:ease(1-(q-up-hold)/up);};
// хваты: сгиб каждого пальца (большой … мизинец) по трём суставам
const G4=(a,b,c,k=.06)=>[0,1,2,3].map(i=>[a+k*i,b+k*i,c+k*.5*i]);
export const GRIP={rest:[[.12,.18,.10],...G4(.20,.30,.18,.07)],flat:[[-.05,.02,0],...G4(.02,.05,.04,.01)],fist:[[.62,.75,.55],...G4(1.38,1.62,.95,.01)],bar:[[.60,.55,.35],...G4(1.02,1.28,.62,.03)],wrap:[[.42,.30,.22],...G4(.52,.66,.42,.05)],cig:[[.30,.35,.25],[.16,.42,.30],[.22,.46,.30],[.66,.92,.55],[.80,1.0,.6]],pinch:[[.42,.42,.22],[.74,.72,.34],[.78,.78,.38],[.62,.74,.42],[.58,.66,.40]],point:[[.55,.65,.45],[.02,.05,.03],[1.32,1.55,.9],[1.36,1.58,.9],[1.4,1.6,.9]],fan:[[.40,.22,.12],...G4(.62,.55,.28,.04)],gun:[[.42,.45,.30],[.30,.62,.42],...G4(1.08,1.28,.66,.03).slice(1)],trig:[[.42,.45,.30],[.48,.92,.55],...G4(1.08,1.28,.66,.03).slice(1)],claw:[[.15,.3,.2],...G4(.35,.62,.45,.03)],wide:[[-.18,0,0],...G4(-.05,.02,.02,0)]};
export function heroParts(root,name='hero'){
  const model=MODELS[name],mats=model.mats,PR=PERS[name]||MAN,B={},LI={d:v3(0,1,0),c:new THREE.Color(1,1,1),rd:v3(0,.5,-1),rc:new THREE.Color(.5,.3,.8),a:1,on:0};
  const list=model.bones.map(([n,p,at])=>{const b=new THREE.Bone();b.name=n;b.at=new V(...at);B[n]=b;return b;});model.bones.forEach(([n,p],i)=>{const b=list[i];if(p<0)b.position.copy(b.at);else{b.position.copy(b.at).sub(list[p].at);list[p].add(b);}});
  const base=B.hips.position.clone(),rig=new THREE.Group();rig.add(B.hips);root.add(rig);rig.updateMatrixWorld(true);const TI=[0,1,2].map(()=>new THREE.Vector4(0,0,0,0)),sk=new THREE.Skeleton(list),meshes=[],eye=new THREE.Vector2();let mou=0,fpv=0;const SW=new THREE.Vector4(0,0,0,0),HP=v3(),TP=v3(),TV=v3();let hs0=false;
  for(const m of[mats[1],mats[0]]){const s=new THREE.SkinnedMesh(model.g,m);if(m===mats[0]||1)s.onBeforeRender=()=>{const u=m.uniforms;u.uEye.value.copy(eye);u.uM.value=mou;u.uFP.value=fpv;u.uSw.value.copy(SW);u.uOn.value=LI.on;u.uA.value=LI.a;u.uLd.value.copy(LI.d);u.uLc.value.copy(LI.c);u.uRd.value.copy(LI.rd);u.uRc.value.copy(LI.rc);for(let i=0;i<3;i++)u.uTint.value[i].copy(TI[i]);m.uniformsNeedUpdate=true;};s.frustumCulled=false;s.bind(sk,new THREE.Matrix4());rig.add(s);meshes.push(s);}
  const at=n=>B[n].at,hipY=base.y,headY=at('head').y,LEG=hipY-at('footL').y,ANK=at('footL').y,TH=at('thighL').distanceTo(at('shinL')),SH=at('shinL').distanceTo(at('footL')),SZ=headY/1.5;
  // ── кисти: оси ладони, точки хвата, оси сгиба пальцев
  const H={};for(const k of'LR'){const s=k==='R'?1:-1,w=at('hand'+k),kn=[2,3,4,5].map(i=>at('f'+i+'1'+k).clone().sub(w)),mid=kn[1].clone().add(kn[2]).multiplyScalar(.5),N=(s>0?kn[0].clone().cross(kn[3]):kn[3].clone().cross(kn[0])),F=mid.clone().normalize();orth(N,F);const z=mid.length()/.1,avg=kn.reduce((a,b)=>a.add(b),v3()).multiplyScalar(.25),U=F.clone().cross(N).multiplyScalar(s);
    const fin=[];for(let i=1;i<=5;i++){const J=[1,2,3].map(j=>at('f'+i+j+k)),tp=model.tips['f'+i+'4'+k]?new V(...model.tips['f'+i+'4'+k]):J[2].clone().multiplyScalar(2).sub(J[1]);J.push(tp);for(let j=0;j<3;j++){const d=J[j+1].clone().sub(J[j]).normalize();let to=N;if(i===1)to=orth(w.clone().add(kn[1]).addScaledVector(N,.045*z).sub(J[j]),d);fin.push({b:B['f'+i+(j+1)+k],ax:d.clone().cross(to).normalize(),ap:i===1?null:orth(F.clone().cross(N),d),c:0,f:i-1,j});}}
    const qi=qB(new Q(),F,N).clone().invert(),e0=w.clone().sub(at('farm'+k)).normalize();
    H[k]={s,F,N,U,qi,z,fin,e0,grip:'rest',tool:{wrist:v3(),palm:mid.clone().multiplyScalar(.66).addScaledVector(N,.020*z),bar:avg.clone().multiplyScalar(1.0).addScaledVector(N,.031*z),wrap:r=>avg.clone().multiplyScalar(.98).addScaledVector(N,r+.014*z),tip:ar(model.tips['f24'+k]||[0,0,0]).sub(w)},
      p:v3(),w:0,g:v3(),s_:v3(),q:new Q(),qs:new Q(),el:at('farm'+k).clone(),pole:v3(),spec:null,snap:0,sp0:B['uarm'+k].at};}
  // ── двухкостная цепь: рука или нога
  const lim=(u,f,h)=>{const U=at(u),F=at(f),E=at(h),d=F.clone().sub(U),e=E.clone().sub(F),n=/uarm/.test(u)?d.clone().cross(e).normalize():null,r={U:B[u],F:B[f],E:B[h],a:d.length(),b:e.length()};d.normalize();e.normalize();const n1=n||orth(XA.clone(),d),n2=n||orth(XA.clone(),e);r.u=qB(new Q(),d,n1).clone().invert();r.f=qB(new Q(),e,n2).clone().invert();return r;};
  const ARM={L:lim('uarmL','farmL','handL'),R:lim('uarmR','farmR','handR')},LEGS={L:lim('thighL','shinL','footL'),R:lim('thighR','shinR','footR')};
  // положение кости и её поворот в пространстве фигуры
  const ch=[],fk=(b,p,q)=>{ch.length=0;for(let x=b;x!==rig;x=x.parent)ch.push(x);p.set(0,0,0);q.identity();for(let i=ch.length-1;i>=0;i--){a6.copy(ch[i].position).applyQuaternion(q);p.add(a6);q.multiply(ch[i].quaternion);}return p;};
  const l1=v3(),l2=v3(),l3=v3(),l4=v3(),l5=v3(),l6=v3(),lq=new Q(),lp=new Q();
  // цепь тянется концом в точку g, колено или локоть смотрит на pole; elo: где оказался локоть
  function reach(r,g,pole,w,elo){const U=r.U,F=r.F;fk(U,l1,lp);lp.multiply(q2.copy(U.quaternion).invert());l2.copy(g).sub(l1);let d=l2.length();const L=(r.a+r.b)*.998;d=cl(d,Math.abs(r.a-r.b)+.03,L);l2.normalize();const c=(r.a*r.a+d*d-r.b*r.b)/(2*r.a*d),s=Math.sqrt(Math.max(0,1-c*c));l3.copy(pole).addScaledVector(l2,-pole.dot(l2));if(l3.lengthSq()<1e-6)l3.set(0,-1,.01);l3.normalize();
    l4.copy(l2).multiplyScalar(c).addScaledVector(l3,s);l5.copy(l2).multiplyScalar(d).addScaledVector(l4,-r.a).normalize();l6.crossVectors(l4,l5);if(l6.lengthSq()<1e-6)l6.crossVectors(l2,l3);l6.normalize();if(elo)elo.copy(l1).addScaledVector(l4,r.a);
    const qu=qB(q2,l4,l6).multiply(r.u).clone(),qf=qB(q2,l5,l6).multiply(r.f).clone();U.quaternion.slerp(lq.copy(lp).invert().multiply(qu),w);F.quaternion.slerp(lq.copy(qu).invert().multiply(qf),w);}
  // поворот кисти: t — куда смотрит большой палец, n — куда смотрит ладонь, f — куда смотрят пальцы; чего нет, берётся от предплечья
  function face(k,sp,o){const h=H[k];b1.copy(h.p).sub(h.el);if(b1.lengthSq()<1e-5)b1.copy(h.e0);b1.normalize();if(sp.f)b1.set(...sp.f);if(sp.t){b2.set(...sp.t).normalize();orth(b1,b2);b3.crossVectors(b2,b1).multiplyScalar(h.s);}else{if(sp.n)b3.set(...sp.n).normalize();else b3.set(-h.s*-.8,-.6,0);if(sp.f&&!sp.nf){b1.normalize();orth(b3,b1);}else orth(b1,b3);}return qB(o,b1,b3).multiply(h.qi);}
  const TL=v3(),MU=v3(0,-.004,.02),aim=(k,sp,g,q)=>{const h=H[k];face(k,sp,q);const tl=sp.tool;if(!tl)TL.copy(h.tool.palm);else if(tl==='hold')TL.copy(h.hold||h.tool.palm);else if(typeof tl==='string')TL.copy(h.tool[tl]);else TL.copy(tl);if(sp.p==='mouth')g.copy(mouth).add(MU);else g.set(...sp.p);g.sub(TL.applyQuaternion(q));};
  // точка на пальце с учётом сгиба, в осях кисти
  const inHand=(b,p,o)=>{o.copy(p);for(let x=b;!/^hand/.test(x.name);x=x.parent)o.applyQuaternion(x.quaternion).add(x.position);return o;};
  function arm(k,dt){const h=H[k],r=ARM[k],F=r.F,E=r.E;if(h.w>.002){const cv=B['clav'+k];fk(cv,a1,q1);if(h.slide>.5){const l=(r.a+r.b)*.96+.03,dx=h.s_.x-a1.x,dz=h.s_.z-a1.z,m=Math.sqrt(Math.max(.01,l*l-dx*dx-dz*dz));h.s_.y=cl(h.s_.y,a1.y-m-.03,a1.y+m);}const up=cl((h.s_.y-(a1.y-.02))/.5,-.3,1),fw=cl((h.s_.z-a1.z-.25)/.4,0,1);q2.identity();qe(q2,0,h.s*fw*.22,-h.s*up*.30);cv.quaternion.slerp(q3.copy(cv.quaternion).multiply(q2),h.w);{const U=r.U;if(!r.u0)r.u0=U.position.clone();U.position.copy(r.u0);if(fpv&&k==='L'&&h.ext){fk(U,l1,lp);l2.copy(h.s_).sub(l1);const d=l2.length(),e=cl(d-(r.a+r.b)*.965,0,.19);if(e>0){fk(cv,l1,lp);U.position.add(l2.multiplyScalar(e/d).applyQuaternion(lp.invert()));}}}h.ext=0;reach(r,h.s_,h.pole,h.w,h.el);fk(F,a1,q1);E.quaternion.slerp(q2.copy(q1).invert().multiply(h.qs),h.w);}else fk(F,h.el,q1);
    // половину поворота кисти берёт на себя предплечье
    const q=E.quaternion,dd=q.x*h.e0.x+q.y*h.e0.y+q.z*h.e0.z,tw=2*Math.atan2(dd,q.w),t2=Math.atan2(Math.sin(tw),Math.cos(tw));B['ftw'+k].quaternion.setFromAxisAngle(h.e0,cl(t2,-2.4,2.4)*.55);fk(E,h.p,q3);h.hq=(h.hq||new Q()).copy(q3);}
  const near={v:1};
  function fingers(k,dt){const h=H[k],g=h.grip==='pipe'&&h.pg||GRIP[h.grip]||GRIP.rest,kk=1-Math.exp(-dt*14);for(const f of h.fin){const w=g[f.f][f.j]+(h.sq||0)*(f.f?.25:.1);f.c+=(w-f.c)*kk;f.b.quaternion.setFromAxisAngle(h.grip==='pipe'&&f.ap||f.ax,f.c);}if(h.grip==='cig'){for(const[i,s]of[[1,.05],[2,-.06]]){const b=h.fin[i*3].b;b.quaternion.premultiply(q2.setFromAxisAngle(h.N,s*h.s));}}}
  // ── кулак вокруг трубки радиуса r: фаланга за фалангой сгибаются, пока не лягут на неё
  function clasp(k,r){const h=H[k],z=h.z,c=[.078*z,r+.0105*z],ft=.0070*z,pg=[],M=new Q(),J=v3(),d=v3(),w=at('hand'+k);h.pc=h.F.clone().multiplyScalar(c[0]).addScaledVector(h.N,c[1]);
    for(let f=0;f<5;f++){const a=[0,0,0],T=r+ft*(f?.95:1.35),lim=f?[1.45,1.75,1.35]:[.85,.95,.8];
      for(let j=0;j<3;j++){const go=x=>{M.identity();J.copy(h.fin[f*3].b.at).sub(w);let e=9;for(let i=0;i<=j;i++){const F=h.fin[f*3+i];M.multiply(q2.setFromAxisAngle(F.ap||F.ax,i===j?x:a[i]));const n=i<2?h.fin[f*3+i+1].b.at:tipAt(f,k);d.copy(n).sub(F.b.at).applyQuaternion(M);if(i===j){const p0=[J.dot(h.F)-c[0],J.dot(h.N)-c[1]],dd=[d.dot(h.F),d.dot(h.N)],l=dd[0]*dd[0]+dd[1]*dd[1],s=cl(-(p0[0]*dd[0]+p0[1]*dd[1])/Math.max(1e-9,l),.4,1);e=Math.hypot(p0[0]+dd[0]*s,p0[1]+dd[1]*s);}J.add(d);}return e;};
        let x=0;while(x<lim[j]&&go(x+.03)>T)x+=.03;a[j]=x;}
      pg.push(a);}return pg;}
  const tipAt=(f,k)=>{const q=model.tips['f'+(f+1)+'4'+k];return q?l6.set(...q):l6.copy(at('f'+(f+1)+'3'+k)).multiplyScalar(2).sub(at('f'+(f+1)+'2'+k));};
  // ── смешивание записей
  const NB=MV?MV.bones:[],BO=NB.map(n=>B[n]),acc=new Float32Array(NB.length*4),wsum=new Float32Array(NB.length),low=NB.map(n=>/hips|thigh|shin|foot/.test(n)),R3=[0,0,0],CW={},CU={};let ph=Math.random(),seat=-1;
  const samp=(c,u,wl,wu)=>{u=((u%1)+1)%1*c.n;const i=Math.floor(u)%c.n,j=(i+1)%c.n,f=u-Math.floor(u);for(let b=0;b<BO.length;b++){const w=low[b]?wl:wu;if(w<.004)continue;const o=b*4,p=(i*NB.length+b)*4,q=(j*NB.length+b)*4,A=c.q;let s=1;const x=A[p]*(1-f),d=A[p]*A[q]+A[p+1]*A[q+1]+A[p+2]*A[q+2]+A[p+3]*A[q+3],g=d<0?-f:f;const X=x+A[q]*g,Y=A[p+1]*(1-f)+A[q+1]*g,Z=A[p+2]*(1-f)+A[q+2]*g,W=A[p+3]*(1-f)+A[q+3]*g;if(acc[o]*X+acc[o+1]*Y+acc[o+2]*Z+acc[o+3]*W<0)s=-1;acc[o]+=X*w*s;acc[o+1]+=Y*w*s;acc[o+2]+=Z*w*s;acc[o+3]+=W*w*s;wsum[b]+=w;}for(let a=0;a<3;a++)R3[a]+=(c.r[i*3+a]*(1-f)+c.r[j*3+a]*f)*wl;};
  const mouth=v3(),MO=v3(model.mouth[0],model.mouth[1],model.mouth[2]).sub(at('head')),X={lean:0,tw:0,hp:0,hy:0,hr:0,dy:0,lie:0,roll:0,ks:0,st:0,sd:0},props={},KS={w:0,o:v3()},kn={L:v3(),R:v3()},FT={L:{g:v3(),s:v3(),p:v3(0,0,1),r:0,y:0,f:0},R:{g:v3(),s:v3(),p:v3(0,0,1),r:0,y:0,f:0}};let HT=0,BR=null,bl=2+Math.random()*3,off=0,wk=0,closed=0,litT=0,AIR=0,first=true,LG=v3();
  const spec={L:null,R:null},ov={L:v3(),R:v3()};
  const api={head:B.head,B,rig,tint:TI,meshes,mouth,hand:{L:H.L.p,R:H.R.p},H,props,name,get speech(){return mou;},LEG,hipY,ANK,
  lod(n){const g=n===0?model.g:model['g'+n]||model.g;if(meshes[0].geometry!==g)for(const m of meshes)m.geometry=g;meshes[0].visible=n<2||!api.lite;near.v=n<2;},
  set fp(v){fpv=v?1:0;},get fp(){return fpv;},
  // предмет в пальцах: сидит на кисти и ходит вместе с ней
  give(k,o){const old=props[k];if(old===o)return;if(old){old.parent&&old.parent.remove(old);delete props[k];}const h=H[k];if(!o){h.grip='rest';return;}props[k]=o;const u=o.userData,hd=u.hold||'bar',m=MA;
    if(hd==='cig'){const a=B['f22'+k],b=B['f32'+k];o.quaternion.setFromUnitVectors(v3(0,0,1),h.N.clone().negate());o.position.copy(b.at).sub(a.at).multiplyScalar(.5).addScaledVector(h.F,.010);a.add(o);h.grip='cig';h.top=null;return;}
    if(hd==='pipe'){const y=h.U.clone(),z=h.F.clone();orth(z,y);m.makeBasis(y.clone().cross(z),y,z);o.quaternion.setFromRotationMatrix(m);h.pg=clasp(k,u.r);o.position.copy(h.pc);h.grip='pipe';h.hold=h.pc.clone();h.top=h.pc.clone().addScaledVector(h.U,u.mouth);h.rr=u.r;B['hand'+k].add(o);return;}
    const D=h.F.clone().multiplyScalar(.75).addScaledVector(h.N,.66).normalize();
    if(hd==='bar'){const x=D.clone().negate(),y=h.U.clone(),z=x.clone().cross(y);m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m);o.position.copy(h.tool.bar).sub(v3(...(u.bar||[0,0,0])).applyQuaternion(o.quaternion));h.grip='bar';h.hold=h.tool.bar.clone();}
    else if(hd==='wrap'){const x=h.N.clone().negate(),y=h.U.clone(),z=x.clone().cross(y);m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m);const p=h.tool.wrap(u.r||.035);o.position.copy(p).addScaledVector(y,-(u.hy||.05));h.grip='wrap';h.hold=p;}
    else if(hd==='fan'){const y=h.F.clone().multiplyScalar(.72).addScaledVector(h.U,.69).normalize(),z=h.N.clone().negate(),x=y.clone().cross(z);m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m);o.position.copy(h.tool.palm).addScaledVector(h.F,.030).addScaledVector(h.N,.014);h.grip='fan';h.hold=h.tool.palm;}
    else if(hd==='glove'){const z=h.F.clone(),y=h.U.clone();orth(y,z);const x=y.clone().cross(z);m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m);o.position.set(0,0,0);o.scale.x=k==='R'?1:-1;h.grip='fist';h.hold=h.tool.bar.clone();}
    else if(hd==='bag'){o.quaternion.setFromUnitVectors(v3(0,1,0),h.F.clone().negate());o.position.copy(h.tool.bar);h.grip='bar';h.hold=h.tool.bar.clone();}
    else if(hd==='gun'){const z=h.F.clone(),y=h.U.clone();orth(y,z);const x=y.clone().cross(z);m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m);o.position.copy(h.tool.bar).sub(v3(...(u.bar||[0,0,0])).applyQuaternion(o.quaternion));h.grip='gun';h.hold=h.tool.bar.clone();}
    h.top=u.top?o.position.clone().addScaledVector(h.U,u.top):null;h.rr=u.r||.035;B['hand'+k].add(o);},
  pose(S,t,m,dt=.016){
    dt=Math.min(dt,.12);const A=m.a||null,D=m.d,s=S.sit,st=1-s,tt=Math.max(0,t)+(S.seed||0)*7.3,k=1-Math.exp(-dt*9),run=ease(cl((S.sp-2.25)/1.45))*st;let w=ease(cl(S.sp/.75))*st;closed=0;
    // ── записи движений: что звучит и насколько громко
    const act=A&&A.k,full=act==='body'||act==='lie'||act==='cud',P2=m.pers||PR,W={};
    if(act==='dance'||act==='clip')W[A.c||'dance1']=1;else if(act==='talk'&&w<.5)W['talk'+(1+(Math.floor((S.seed||0)*3)+Math.floor(tt/5.3)*2)%5)]=1;
    const idn=P2.idle[Math.floor(tt/17+(S.seed||0))%P2.idle.length];if(!Object.keys(W).length)W[idn]=1;for(const n in W)CW[n]=CW[n]||0;if(act==='dance'&&A.s!==undefined){for(const n in CU)CU[n]+=dt;CU[A.c]=A.s;/* связка идёт с начала, прошлая доигрывает и гаснет */}let sum=0;for(const n in CW){CW[n]+=((W[n]||0)-CW[n])*(1-Math.exp(-dt*(first?1e4:4.5)));if(CW[n]<.004&&!W[n])delete CW[n];else sum+=CW[n];}
    acc.fill(0);wsum.fill(0);R3[0]=R3[1]=R3[2]=0;const c1=MV.clips[P2.walk],c3=MV.clips[P2.fast]||c1,c2=MV.clips[P2.run],qk=ease(cl((S.sp-1.15)/.95));/* qk: от прогулки к быстрому шагу */
    let mv=m.mv||0,dir=1;if(Math.abs(mv)>1.9){dir=-1;mv-=Math.sign(mv)*PI;}ph+=dir*S.sp*st*dt/(((c1.D*(1-qk)+c3.D*qk)*(1-run)+c2.D*run)*LEG)*(S.sp<1.1?1/(.55+.45*S.sp/1.1):1);api.phase=ph;
    for(const n in CW){const c=MV.clips[n],v=CW[n]/sum,g=/^talk/.test(n);samp(c,(A&&A.u!==undefined&&act==='clip'?A.u:(act==='dance'&&A.s!==undefined&&CU[n]!==undefined?CU[n]:tt*(g?1:/^dance/.test(n)?1:.8))/c.len),v*(1-w)*(g?.0:1)+(g?.0:0),v*(1-w*(g?.2:1)));if(g&&w<1)samp(MV.clips[idn],tt*.8/MV.clips[idn].len,v*(1-w),0);}
    if(w>.004){if(run<.996){const v=w*(1-run);if(qk<.996)samp(c1,ph+c1.ph0,v*(1-qk),v*(1-qk));if(qk>.004)samp(c3,ph+c3.ph0,v*qk,v*qk);}if(run>.004)samp(c2,ph+c2.ph0,w*run,w*run);}
    for(let b=0;b<BO.length;b++){const o=b*4;BO[b].quaternion.set(acc[o],acc[o+1],acc[o+2],acc[o+3]).normalize();}
    for(const K of'LR'){B['hand'+K].quaternion.slerp(ID,.45);B['toe'+K].quaternion.identity();}
    // носок остаётся на полу, пока пятка поднимается
    if(w>.02&&near.v){const ty=[0,0],an=[0,0];for(const i of[0,1]){const K='LR'[i];fk(B['foot'+K],a1,q1);ty[i]=a2.copy(B['toe'+K].position).applyQuaternion(q1).y+a1.y;an[i]=Math.asin(cl(a2.set(0,0,1).applyQuaternion(q1).y,-1,0));}const lo=Math.min(...ty);for(const i of[0,1])B['toe'+'LR'[i]].quaternion.setFromAxisAngle(XA,cl(an[i]*1.0,-.75,0)*w*(1-ease(cl((ty[i]-lo)/.07))));}
    // в покое руки висят у тела, а не в стороны
    if(!full&&act!=='dance'&&act!=='clip'&&w<.98)for(const K of'LR'){const u=B['uarm'+K],e=B['farm'+K];if(!u||!e)break;const q=K==='L'?1:-1,d=a4.copy(e.at).sub(u.at).applyQuaternion(u.quaternion),g=Math.atan2(q*d.x,-d.y),x=g-(s>.5?.55:.20);if(x>0)u.quaternion.premultiply(q1.setFromAxisAngle(ZA,-q*x*.82*(1-w)));}
    // ── намерения
    const G={lean:0,tw:0,hp:0,hy:0,hr:0,dy:0,lie:0,roll:0,ks:0,st:0,sd:0};let km=0,tk=0,pl=9;const R=H.R,L=H.L,hy=headY-s*(hipY-.105);spec.R=spec.L=null;R.pole.set(-.55,-.8,-.45);L.pole.set(.55,-.8,-.45);let rs=null; // rs: смесь двух целей правой руки
    const fl=m.fl===undefined?-.45:m.fl,high=fl<-.60,F0=high?Math.max(fl,-.50):fl;let style=m.st!==undefined?m.st:P2.sit[Math.floor((S.seed||0)*2.7+Math.floor(tt/41))%P2.sit.length];if(high&&style!==2)style=6;if(act==='cards'||act==='lean'||act==='wheel')style=high?6:0;
    // ── посадка
    const HY=.105+.01*SZ,hs=B.hips;
    if(s>.01&&!full){qe(q1,style===5?.02:-.16,0,0);hs.quaternion.slerp(q1,s);B.spine.quaternion.slerp(ID,s*.6);B.chest.quaternion.slerp(ID,s*.4);G.lean+=s*(style===5?.52:style===4?-.18:style===3?-.10:.02);if(style===5)G.hp-=.42*s;}
    // ── походка боком и назад: таз поворачивает по ходу, грудь остаётся
    {HT+=(mv*w*.72-HT)*(first?1:1-Math.exp(-dt*10));const y=HT+(m.hl||0)*(1-w)*st;if(Math.abs(y)>.01){hs.quaternion.premultiply(q1.setFromAxisAngle(YA,y));B.spine.quaternion.premultiply(q1.setFromAxisAngle(YA,-y));}}
    // ── что в руках
    const mt=m.mo?ov.L.set(m.mo[0],m.mo[1],m.mo[2]):mouth;
    if(D){const pipe=D.k==='hook',cig=SMOKE(D.k)&&!pipe,corn=D.k==='corn',e=D.up!==undefined?D.up:sipCycle(tt,D.p||11,cig||pipe?.75:.9,1.5)*(D.off?0:1),hd=props[D.h||'R'];
      if(corn){spec.L={p:[.07,s>.5?.20:hy-.62,.31],t:[0,1,0],f:[-.9,0,.45],tool:L.hold};const u=sipCycle(tt,D.p||5,.55,.35)*(D.off?0:1);rs=[{p:[.055,(s>.5?.20:hy-.62)+.135,.30],n:[0,-1,-.1],f:[.4,-.5,.8],nf:1,tool:'tip'},{p:mt.clone().add(a4.set(0,-.004,.022)).toArray(),n:[.25,.2,-1],tool:'tip'},u];R.grip='pinch';if(u>.8)tk=.35;}
      else if(D.k==='fan'){}
      else if(hd){const K=D.h||'R',h=H[K],sg=h.s;if(cig){inHand(B['f22'+K],hd.position,a4);const mid=a4.clone(),fil=mid.clone().addScaledVector(h.N,.020);const sitR=m.hr||(s>.5?{p:[-.23*sg,.235,.40],n:[.5*sg,-.75,-.2]}:{p:[-.23*sg,hy-.33,.25],n:[.75*sg,-.1,-.65]});rs=[{...sitR,tool:mid},{p:mt.clone().add(a4.set(.004*-sg,-.001,.004)).toArray(),n:[.30*sg,-.05,-1],tool:fil},e];if(e>.4)h.pole.set(-.62*sg,-.85,.05);G.hp+=.05*e;G.hy+=-.05*e*sg;}
        // трубка в кулаке: наклонена к лицу, к затяжке мундштук подносится к губам
        else if(pipe){const rest=m.hr||(s>.5?{p:[-.20*sg,.30,.36],t:[.30*sg,.78,-.55]}:{p:[-.20*sg,hy-.38,.28],t:[.30*sg,.78,-.55]});rs=[{tool:h.hold,...rest},{p:mt.clone().add(a4.set(0,-.004,.004)).toArray(),t:[.30*sg,.56,-.77],tool:h.top},e];if(e>.3)h.pole.set(-.70*sg,-.80,.10);G.hp+=.05*e;}
        else{const up=ease(cl((e-.55)/.45)),th=.10+.85*up,rest=m.hr||(s>.5?{p:[-.155*sg,style===5?.27:.245,style===5?.40:.33],t:[0,1,0]}:{p:[-.20*sg,hy-.40,.28],t:[0,1,0]});rs=[{tool:h.hold,...rest},{p:mt.clone().add(a4.set(0,-.006,h.rr*Math.cos(th)+.004)).toArray(),t:[0,Math.cos(th),-Math.sin(th)],tool:h.top||h.hold},e];if(e>.3)h.pole.set(-.75*sg,-.75,.10);G.hp-=.20*up;if(up>.5)tk=.22;}
        if(K==='L'){spec.L=rs;rs=null;}}}
    if(rs)spec.R=rs;
    // ── сидя руки лежат на бёдрах, пока не заняты
    if(s>.5&&!act){const a=(K,p,n,f)=>{if(!spec[K])spec[K]={p,n,f};},on=(K,u,y=.078)=>{const h=K==='L'?1:-1,q=kn[K];return[(.09*h)*(1-u)+q.x*u,(HY+.01)*(1-u)+q.y*u+y,q.z*u];};
      if(style===2){const q=on('R',.86,.085);a('R',q,[0,-1,.1]);a('L',[q[0]+.03,q[1]+.03,q[2]+.01],[0,-1,.1],[-1,0,.35]);}
      else if(style===3){a('R',on('R',.8,.08),[0,-1,0]);a('L',[kn.L.x+.0,kn.L.y+.17,kn.L.z-.10],[-.2,-1,0]);}
      else if(style===5){const c=[0,kn.L.y+.05,kn.L.z+.02];a('R',[c[0]-.03,c[1]+.02,c[2]],[.95,-.2,-.2],[.35,-.35,.9]);a('L',[c[0]+.03,c[1],c[2]],[-.95,-.2,-.2],[-.35,-.35,.9]);}
      else if(style===4){a('R',[-.10,.225,.14],[.35,-.1,-1],[1,-.15,.1]);a('L',[.08,.25,.15],[-.35,-.1,-1],[-1,-.15,.1]);}
      else{a('R',on('R',.66),[0,-1,.05]);a('L',on('L',.66),[0,-1,.05]);}}
    if(A)switch(act){
      case'cheer':{const j=Math.sin(tt*11)*.05;if(!D||SMOKE(D.k)&&D.k!=='hook'){spec.R={p:[-.34,hy+.36+j,.12],n:[.6,0,.8],tool:'palm'};R.grip=D?R.grip:'fist';R.pole.set(-1,-.2,.1);}else{spec.R={p:[-.30,hy+.22+j*.6,.24],t:[.1,1,0],tool:R.hold};R.pole.set(-1,-.3,.1);}if(!D||D.k!=='corn'){spec.L={p:[.34,hy+.38-j,.12],n:[-.6,0,.8]};L.grip='fist';L.pole.set(1,-.2,.1);}G.hp=-.16;G.dy=Math.abs(Math.sin(tt*7))*.04*(s>.5?.4:1);tk=.75;break;}
      case'sad':{spec.L={p:[.035,hy+.105,.125],n:[-.1,.1,-1],f:[-.75,.55,.1]};L.grip='claw';L.pole.set(1,-.5,.2);G.hp=.30;G.lean+=.12;break;}
      case'talk':{tk=-1;G.hp=.03*Math.sin(tt*2.6);if(D&&D.k!=='corn')spec.L=null;break;}
      case'laugh':{G.hp=-.24+.04*Math.sin(tt*13);G.lean+=-.06+.02*Math.sin(tt*13);tk=.7+.25*Math.sin(tt*13);if(!spec.L)spec.L={p:[.03,hy-.42,.17],n:[-.2,0,-1],f:[-1,.1,.1]};break;}
      case'lean':{const y=.30+(A.y||0);if(!D)spec.R={p:[-.06,y,.40],n:[.1,-1,0],f:[.8,0,.55],tool:'wrist'};spec.L={p:[.08,y,.38],n:[-.1,-1,0],f:[-.85,0,.45],tool:'wrist'};G.lean+=.22;G.hp=-.12;R.pole.set(-.9,-.6,-.1);L.pole.set(.9,-.6,-.1);break;}
      case'cards':{spec.L={p:[.04,hy-.36,.29],n:[-.15,.25,-1],f:[-.45,.8,.2],tool:'palm'};L.grip='fan';if(!D){const u=sipCycle(tt,6.5,.5,.3);rs=[{p:[-.17,s>.5?.27:hy-.5,.36],n:[.1,-1,0],f:[.6,0,.8]},{p:[.0,hy-.29,.27],n:[.4,-.3,-.9],tool:'tip'},u];if(A.th!==undefined){const h=Math.sin(PI*Math.min(1,A.th));rs=[{p:[-.02,s>.5?.33:hy-.42,.60],n:[.1,-1,.1],f:[.15,0,.98]},rs[1],1-h];G.lean+=.10*h;R.grip=A.th<.45?'pinch':'flat';}else R.grip=u>.15?'pinch':'rest';spec.R=rs;}G.hp=.20;G.lean+=.10;break;}
      case'arms':{spec.R={p:[.13,hy-.37,.20],n:[0,-.2,-1],f:[1,.15,.1]};spec.L={p:[-.12,hy-.40,.225],n:[0,-.2,-1],f:[-1,.10,.05]};R.pole.set(-1,-.5,.3);L.pole.set(1,-.5,.3);break;}
      case'hips':{spec.R={p:[-.185,hipY+.10,.05],n:[1,-.1,0],f:[.35,-.5,.8]};spec.L={p:[.185,hipY+.10,.05],n:[-1,-.1,0],f:[-.35,-.5,.8]};R.pole.set(-1,0,-.5);L.pole.set(1,0,-.5);break;}
      case'use':{for(const K of'LR')if(A[K]){spec[K]=A[K];if(!Array.isArray(A[K])){if(A[K].grip)H[K].grip=A[K].grip;if(A[K].pole)H[K].pole.set(...A[K].pole);if(A[K].hard)H[K].hard=1;if(A[K].ext)H[K].ext=1;}}for(const q of['lean','tw','hp','hy','hr','dy','sd'])if(A[q]!==undefined)G[q]+=A[q];if(A.tk!==undefined)tk=A.tk;if(A.shut)closed=1;break;}
      case'hug':case'kiss':{const o=A.o,d=A.d,up=A.up,hh=o.plush?.12:0; // up: руки поверх плеч
        if(up){spec.R={p:[-.145,o.neck-.03,d+hh],n:[.15,-.35,-1],f:[1,.05,.15],tool:'wrist'};spec.L={p:[.14,o.neck+.02,d+hh],n:[-.15,-.35,-1],f:[-1,.05,.15],tool:'wrist'};R.pole.set(-1,-.35,-.1);L.pole.set(1,-.35,-.1);G.hr=.30;G.hy=-.25;}else{spec.R={p:[-.13,o.waist+.12,d+.075+hh],n:[.1,0,-1],f:[1,.15,-.05],tool:'wrist'};spec.L={p:[.13,o.waist+.27,d+.085+hh],n:[-.1,0,-1],f:[-1,.25,-.05],tool:'wrist'};R.pole.set(-1,-.25,0);L.pole.set(1,-.25,0);G.hr=-.12;G.hy=.10;G.hp=.18;}
        R.grip=L.grip='flat';G.lean+=.05;G.st=1;closed=1;G.roll=Math.sin(t*.9)*.018;
        if(act==='kiss'){if(!up){spec.R.p[2]-=.055;spec.L.p[2]-=.055;}const dh=o.eye-api.eyeY;G.hr=up?.22:.20;G.hy=0;G.hp=cl(-dh*3.4,-.62,.62);G.lean+=.05-dh*.5;km=1;ov.R.set(0,(o.eye+api.eyeY)/2-.085,d/2-.008);}break;}
      case'lie':case'cud':{G.lie=1;G.lean+=.30;G.hp=.18;const q=A.side||1,cy=at('chest').y; // side: с какой стороны (по x фигуры) второй
        if(act==='lie'){spec.R={p:[-.13,hipY+.10,.17],n:[.3,0,-1],f:[1,-.2,0],tool:'wrist'};spec.L={p:[.12,hipY+.13,.17],n:[-.3,0,-1],f:[-1,-.2,0],tool:'wrist'};G.ks=.22;if(A.sleep){closed=1;G.hy=.35;}}
        else if(A.up){G.roll=q*.85;G.lean=.22;G.hp=.10;G.hr=-q*.15;G.ks=.75;const N=q>0?'L':'R',F=q>0?'R':'L';spec[F]={p:[q*.25,cy+.06,.25],n:[q*.2,0,-1],tool:'wrist'};spec[N]={p:[q*.03,cy-.02,.21],n:[0,0,-1],tool:'wrist'};H[F].pole.set(-q*.5,-.6,.8);H[N].pole.set(0,-1,.1);closed=((tt/14)%1)>.55?1:0;}
        else{const N=q>0?'L':'R',F=q>0?'R':'L';spec[N]={p:[q*.40,cy-.02,.17],n:[-q*.5,0,-.8],tool:'wrist'};spec[F]={p:[q*.16,cy-.06,.21],n:[0,0,-1],tool:'wrist'};H[N].pole.set(q,-.35,-.2);H[F].pole.set(-q,-.7,.35);G.hr=-q*.20;G.hy=q*.25;G.ks=.30;}
        if(A.kiss){G.hy=q*(A.up?.1:1.05);G.hp=A.up?-.30:.10;closed=1;}break;}
      case'body':{G.hp=A.hd?A.hd[0]:0;G.hy=A.hd?A.hd[1]:0;G.hr=A.hd?A.hd[2]:0;for(const K of'LR'){spec[K]=A[K]||null;if(A[K]){H[K].grip=A[K].grip||'bar';if(A[K].pole)H[K].pole.set(...A[K].pole);H[K].hard=1;H[K].slide=A[K].slide||0;}}if(A.tk)tk=A.tk;break;}
    }
    if(!D&&!A)for(const K of'LR')H[K].grip='rest';if(D&&!A){const K=D.h||'R',u=props[K];if(u)H[K].grip={bar:'bar',wrap:'wrap',cig:'cig',fan:'fan',gun:'gun',pipe:'pipe'}[u.userData.hold]||'bar';if(D.k==='corn')L.grip='wrap';}
    if(S.wave>.02&&!(D&&(D.h||'R')==='R')&&!full){const q=Math.sin(t*9);spec.R={p:[-.36+.05*q,hy+.14,.16],n:[.1+.25*q,.05,1],f:[.28*q,1,.05],tool:'palm'};R.grip='wide';R.pole.set(-1,-.75,-.1);G.hr+=.08*S.wave;}
    if(m.look&&act!=='kiss'){G.hy+=cl(m.look[0],-1.25,1.25);G.hp+=cl(m.look[1],-.6,.6);}
    if(!full)G.sd+=.0;
    for(const n in X)X[n]+=(G[n]-X[n])*(first?1:n==='lie'?1-Math.exp(-dt*4):n==='hy'||n==='hp'?1-Math.exp(-dt*7):k);
    const li=X.lie;
    // ── корпус и голова
    const br=Math.sin(tt*1.75),pt=(m.r?m.r[1]:0)*(m.look?0:1),free=1-Math.max(X.st,li*.7),ro=(b,x,y,z)=>b.quaternion.multiply(qe(q1,x,y,z));
    if(li>.001){for(const b of BO)b.quaternion.slerp(ID,li);}
    if(act!=='body'&&BR){for(const K of'LR'){for(const v of[H[K].s_,H[K].p,H[K].el]){v.x-=BR[0];v.z-=BR[2];}}BR=null;}if(act==='body'){if(!BR&&A.r0){qe(q1,0,A.y0||0,0);for(const K of'LR'){const h=H[K];for(const v of[h.s_,h.p,h.el]){v.applyQuaternion(q1);v.x+=A.r0[0];v.z+=A.r0[2];}h.qs.premultiply(q1);if(h.hq)h.hq.premultiply(q1);}}BR=A.r0||null;const W=A.w===undefined?1:A.w;let p0=null;if(W<1&&A.r0){hs.position.set(base.x+R3[0]*LEG,base.y+R3[1]*LEG,R3[2]*LEG);let lo=9;for(const K of'LR'){fk(B['foot'+K],a1,q1);lo=Math.min(lo,a1.y-ANK);a2.copy(B['toe'+K].position).applyQuaternion(q1).add(a1);lo=Math.min(lo,a2.y-at('toe'+K).y);}p0=a3.copy(hs.position);p0.y-=lo-R3[1]*LEG;p0.applyAxisAngle(YA,A.y0||0);p0.x+=A.r0[0];p0.z+=A.r0[2];}for(const b of BO)b.quaternion.slerp(ID,W);const r=A.root||[0,hipY,0],e=A.rot||[0,0,0];if(A.y0)hs.quaternion.premultiply(q1.setFromAxisAngle(YA,A.y0));if(p0)hs.position.copy(p0);else hs.position.copy(base);hs.position.lerp(a1.set(...r),W);hs.quaternion.slerp(qe(q1,...e),W);if(A.sp)B.spine.quaternion.slerp(qe(q1,...A.sp),W);if(A.ch)B.chest.quaternion.slerp(qe(q1,...A.ch),W);const y=A.yaw||0,v=A.pv||[0,0,0],c=Math.cos(y),n=Math.sin(y);rig.rotation.set(0,y,0);rig.position.set(v[0]-(v[0]*c+v[2]*n),0,v[2]-(-v[0]*n+v[2]*c));}
    ro(B.spine,X.lean*.55,X.tw*.45+X.hy*.05,X.sd*.5);ro(B.chest,X.lean*.45+.014*br,X.tw*.55+X.hy*.10,X.sd*.5);
    const cu=.35*(1-w*.5);if(act!=='body')B.neck.quaternion.slerp(ID,.35),B.head.quaternion.slerp(ID,cu);
    ro(B.neck,-pt*.30*free+X.hp*.42-X.lean*.30*st,X.hy*.38,X.hr*.45);ro(B.head,-pt*.42*free+X.hp*.55+(m.nod||0)-X.lean*.25*st,X.hy*.50,X.hr*.55);
    for(const K of'LR')B['clav'+K].quaternion.slerp(ID,.3).multiply(qe(q1,0,0,(K==='L'?1:-1)*.012*br));
    if(act!=='body'){rig.rotation.set(-PI/2*li,0,0);rig.position.set(0,li*.13+X.dy,0);
      const sy=base.y+R3[1]*LEG;hs.position.set(base.x+R3[0]*LEG*st*(1-X.st),sy+(HY-sy)*s,base.z*(1-s)+R3[2]*LEG*st*(1-X.st)+(style===4||style===3?.03:0)*s);if(li>.001)hs.position.lerp(base,li);ro(hs,0,X.roll*li,X.roll*(1-li));}
    // ── ноги сидя: стопы на полу, на подножке или нога на ногу
    if(s>.01&&act!=='body'){const f=F0+ANK,z=m.fz?m.fz:high?.24:cl(TH*.97+(f+SH-HY>.1?.02:0),.3,.5),q=FT;const set=(K,x,y,zz,px,py,pz,r,yw)=>{const e=q[K];e.g.set(x,y,zz);e.p.set(px,py,pz);e.r=r||0;e.y=yw||0;};
      switch(style){case 1:set('L',.20,f,z,.35,1,.6,0,.35);set('R',-.20,f,z,-.35,1,.6,0,-.35);break;case 2:set('L',.05,f,z+(high?.02:0),.05,1,.5,0,.05);set('R',.135,Math.max(f+.10,HY-.26),z+.20,-.05,1,.45,.45,.18);break;case 3:set('L',.15,f,z,.2,1,.6,0,.2);set('R',.135,HY+.125,z-.045,-1,.35,.35,-.25,.9);break;case 4:set('L',.06,f+.02,z+.27,.1,1,.3,-.35,.15);set('R',.0,f+.085,z+.29,-.05,1,.3,-.35,-.1);break;case 5:set('L',.17,f,z-.07,.25,1,.6,0,.25);set('R',-.17,f,z-.03,-.25,1,.6,0,-.25);break;case 6:set('L',.08,f,z,.25,1,.7,.12,.2);set('R',-.09,f,z+.01,-.25,1,.7,.12,-.2);break;default:set('L',.115,f,z+.03,.1,1,.5,0,.12);set('R',-.115,f,z-.05,-.1,1,.5,0,-.12);}
      for(const K of'LR'){const e=q[K];if(seat<0||s<.4)e.s.copy(e.g);else e.s.lerp(e.g,1-Math.exp(-dt*3.2));reach(LEGS[K],e.s,e.p,s);fk(LEGS[K].E,a1,q1);fk(LEGS[K].F,a2,q1);e.f+=(e.r-e.f)*k;B['foot'+K].quaternion.slerp(q2.copy(q1).invert().multiply(qe(q3,e.f,e.y,0)),s);kn[K].copy(a2);}seat=1;}else seat=-1;
    if(act==='body'){for(const K of'LR'){const e=A['f'+K];if(e){a3.set(...e.p);a4.set(...(e.pole||[0,0,1]));reach(LEGS[K],a3,a4,A.w===undefined?1:A.w);if(e.q)qe(B['foot'+K].quaternion,...e.q);}}}
    if(li>.01&&act!=='body')for(const[K,g]of[['L',1],['R',-1]]){const ks=X.ks*li*(X.ks>.5?(g*X.roll>0?1:.55):g>0?1:.35);B['thigh'+K].quaternion.multiply(qe(q1,-ks*.9,0,-.05*g*li));B['shin'+K].quaternion.multiply(qe(q1,ks*1.5,0,0));B['foot'+K].quaternion.multiply(qe(q1,li*.45,0,0));}
    // ── стоя: нижняя стопа стоит ровно на полу
    if(st>.01&&li<.5&&act!=='body'){let lo=9;for(const K of'LR'){fk(B['foot'+K],a1,q1);lo=Math.min(lo,a1.y-ANK);a2.copy(B['toe'+K].position).applyQuaternion(q1).add(a1);lo=Math.min(lo,a2.y-at('toe'+K).y);}const air=R3[1]*LEG;hs.position.y-=(lo-air)*st*(1-li);api.air=air;
      if(m.gy)for(const K of'LR'){fk(B['foot'+K],a1,q1);a1.y+=m.gy[K==='L'?0:1];a4.set(0,.2,1);reach(LEGS[K],a1,a4,1);}}
    // ── стойка: стопы стоят там, где сказано, таз опускается
    if(act==='use'&&A.feet&&st>.5){hs.position.y+=A.fy||0;hs.position.z+=A.fz||0;for(const K of'LR'){const e=A.feet[K];a3.set(e[0],e[1]+ANK,e[2]);a4.set(e[0]*2.2,.2,1);reach(LEGS[K],a3,a4,1);fk(LEGS[K].F,a2,q1);B['foot'+K].quaternion.copy(q2.copy(q1).invert().multiply(qe(q3,e[4]||0,e[3]||0,0)));}}
    AIR+=((m.air||0)-AIR)*(1-Math.exp(-dt*9));if(AIR>.01&&act!=='body')for(const[K,g]of[['L',1],['R',.55]]){B['thigh'+K].quaternion.multiply(qe(q1,-.62*AIR*g,0,0));B['shin'+K].quaternion.multiply(qe(q1,.95*AIR*g,0,0));B['foot'+K].quaternion.multiply(qe(q1,.35*AIR,0,0));}
    // ── рот, поцелуй
    fk(B.head,mouth,q3);mouth.add(a6.copy(MO).applyQuaternion(q3));KS.w+=(km-KS.w)*k;if(km)KS.o.copy(ov.R).sub(mouth);if(KS.w>.004){a5.copy(KS.o).multiplyScalar(KS.w);a5.x=0;a5.y=cl(a5.y,-.07,.07);a5.z=cl(a5.z,-.12,.12);rig.position.add(a5);}
    // ── руки
    for(const K of'LR'){const h=H[K],sp=spec[K];if(sp){if(Array.isArray(sp)){const e=sp[2];aim(K,sp[0],a1,q4);if(e>.001){const q=h.q2=h.q2||new Q();aim(K,sp[1],a2,q);a1.lerp(a2,e);a1.z+=Math.sin(e*PI)*.05;q4.slerp(q,e);}}else{aim(K,sp,a1,q4);if(h.slide>.5&&h.w>.5&&!first){a1.add(TL);TL.applyQuaternion(q3.copy(q4).invert());q4.copy(q3.copy(h.qs).slerp(q4,1-Math.exp(-dt*13)));a1.sub(TL.applyQuaternion(q4));}}h.g.copy(a1);h.q.copy(q4);if(KS.w>.004)h.g.sub(KS.o.clone().multiplyScalar(KS.w).setX(0).clamp(a2.set(0,-.07,-.12),a3.set(0,.07,.12)));}
      const r=first?1:act==='body'?1-Math.exp(-dt*(18+110*Math.pow(h.slide||0,4))):h.hard?1:1-Math.exp(-dt*11);if(sp&&h.w<.03){h.s_.copy(h.p.lengthSq()&&!first?h.p:h.g);if(h.hq&&!first)h.qs.copy(h.hq);else h.qs.copy(h.q);}h.w+=((sp?1:0)-h.w)*(h.hard?1-Math.exp(-dt*20):first?1:k);if(sp){h.s_.lerp(h.g,h.w<.5&&!h.hard?r*.6:r);h.qs.slerp(h.q,r);}h.hard=0;arm(K,dt);h.slide=0;if(near.v||first)fingers(K,first?9:dt);}
    // ── рот: говорит, смеётся, пьёт
    const tv=m.tk!==undefined?m.tk:tk<0?cl(.30+.42*Math.sin(tt*17.3)*Math.sin(tt*5.1+1)+.25*Math.sin(tt*29),0,1):tk;mou+=(tv-mou)*(1-Math.exp(-dt*22));
    litT-=dt;if(litT<0||first){litT=.22+Math.random()*.1;root.getWorldPosition(LG);const o={d:v3(),c:new THREE.Color(),rd:v3(0,.4,-1),rc:LI.rc.clone(),a:1,on:0};lit(o,LG.x,LG.y+1.1,LG.z);LI.t=o;}if(LI.t){const o=LI.t,z=first?1:1-Math.exp(-dt*5);LI.on=o.on;LI.d.lerp(o.d,z).normalize();LI.c.lerp(o.c,z);LI.rd.lerp(o.rd,z);LI.rc.lerp(o.rc,z);LI.a+=(o.a-LI.a)*z;}
    // ── волосы ниже ушей качаются маятником: отстают на поворотах, свисают вниз головой
    if(near.v&&!fpv){fk(B.head,a1,q1);a1.applyQuaternion(rig.quaternion).add(rig.position).applyQuaternion(root.quaternion).add(root.position);q1.premultiply(q2.copy(root.quaternion).multiply(rig.quaternion));a2.set(0,-1,0).applyQuaternion(q1);SW.w=headY-.03;
      if(!hs0||first||a1.distanceTo(HP)>.7){hs0=true;HP.copy(a1);TP.copy(a1).addScaledVector(a2,.3);TV.set(0,0,0);}
      const n=Math.max(1,Math.min(5,Math.round(dt*60))),h=dt/n;a3.copy(a1).sub(HP).multiplyScalar(1/n);for(let i=0;i<n;i++){HP.add(a3);a4.copy(HP).addScaledVector(a2,.3).sub(TP).multiplyScalar(18);a4.y-=9.8;TV.addScaledVector(a4,h).multiplyScalar(Math.exp(-3.6*h));a5.copy(TP);TP.addScaledVector(TV,h).sub(HP).setLength(.3).add(HP);TV.copy(TP).sub(a5).multiplyScalar(1/h).clampLength(0,9);}HP.copy(a1);
      a4.copy(TP).sub(a1).normalize().applyQuaternion(q1.invert());SW.x=a4.x;SW.y=a4.y+1;SW.z=a4.z;}else{hs0=false;SW.set(0,0,0,0);}
    first=false;return X;
  },
  knees:kn,snap(){first=true;},eyeNow:o=>{fk(B.head,o,q3);return o.add(a6.set(0,.075,.10).applyQuaternion(q3));},
  blink(t,wave){if(t>bl){off=t+.13;bl=t+2+((Math.sin(t*91.7)*4e4)%1+1)%1*3.6;}if(wave>.6&&!wk){wk=t+1.1;}else if(wave<.1)wk=0;const c=t<off||closed?1:0,w=wk&&t>wk-.75&&t<wk?1:0;eye.set(Math.max(c,w),c);},dispose(){sk.dispose();}};
  api.eyeY=headY+.075;api.eyeSit=headY+.075-hipY+.105+.01*SZ;return api;
}
