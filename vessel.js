// Заставка: «Странствующий борт» летит в космосе. Корабль собран в outer.js, свет на нём посчитан заранее (tex/hull_out.webp).
import * as THREE from 'three';import {U,SAFE,glow,signMat} from './look.js';import {outer,PLACES,SUNL} from './outer.js';import {FLY} from './space.js';import LAY from './layout2.js';
const PI=Math.PI,YAW=118*PI/180,LIT=8,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x);};
const MATS={hull:1,metal:2,leather:4,plain:6,cable:6,grate:8,decal:10},SCALE={1:1.05,2:1.4,4:2.2,8:3.2};
function skin(kind,X,L){const k=MATS[kind],cut=k===8,dec=k===10;return new THREE.ShaderMaterial({name:kind,transparent:dec,depthWrite:!dec,polygonOffset:dec,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:cut?THREE.DoubleSide:THREE.FrontSide,alphaToCoverage:cut,defines:{KIND:k},
  uniforms:{uTime:U.uTime,uB:U.uB,uMap:{value:{1:X.hull_rust,2:X.hull_rust,4:X.leather,8:X.grate,10:X.decals}[k]||X.hull_mask},uN:{value:k===4?X.leather_n:X.hull_n},uMask:{value:X.hull_mask},uInk:{value:X.ink},uLM:{value:X.hull_out},uLMB:{value:X.hull_out_b},uL:{value:L}},
  vertexShader:SAFE+'attribute vec2 uv1;varying vec2 vU,vL;varying vec3 vN,vW;varying vec4 vC;void main(){vU=uv;vL=uv1;vC=color;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',vertexColors:true,
  fragmentShader:SAFE+`uniform sampler2D uMap,uN,uMask,uInk,uLM,uLMB;uniform vec3 uL;uniform float uB,uTime;varying vec2 vU,vL;varying vec3 vN,vW;varying vec4 vC;
  void main(){vec4 vc=clamp(vC,0.,1.);vec3 tint=pw(vc.rgb,vec3(2.2)),alb=tint,n0=nz(vN),n=n0,v=nz(cameraPosition-vW);float ca=vc.a,gl=.4,mt=0.,al=1.;
    #if KIND==1
      vec3 ms=texture2D(uMask,vU).rgb,m2=texture2D(uMask,vU*.21+.37).rgb,rust=texture2D(uMap,vU).rgb;rust=mix(rust,vec3(dot(rust,vec3(.35,.5,.15))),.35)*1.1;float w=ca*.62,wr=clamp(w+(m2.r-.5)*.3,0.,1.02),e=ms.r-wr,pk=smoothstep(-.025,.03,e);
      vec3 pt=tint*(.62+.58*ms.b)*(.80+.36*m2.b);pt=mix(pt,mix(tint,vec3(.62,.55,.45),.6)*.8,(1.-smoothstep(0.,.09,e))*.55);pt*=1.-smoothstep(.3,1.,m2.g)*.34;alb=mix(rust,pt,pk);gl=mix(.12,.5,pk);
    #elif KIND==2
      vec3 ms=texture2D(uMask,vU).rgb;float pk=smoothstep(ca*.62-.12,ca*.62+.12,ms.r);alb=mix(texture2D(uMap,vU).rgb*.75,tint*(.65+.5*ms.b),pk);gl=mix(.2,.9,pk);mt=pk*.7;
    #elif KIND==4
      float l=texture2D(uMap,vU).r;alb=tint*(.35+1.4*l);gl=.05;
    #elif KIND==8
      vec4 tx=texture2D(uMap,vU);al=tx.a;alb=tint*tx.rgb*.55;if(al<.3)discard;
    #elif KIND==10
      vec4 tx=texture2D(uMap,vU);al=tx.a*(.3+.7*smoothstep(0.,.1,texture2D(uMask,vU*3.1).r));alb=pw(tx.rgb,vec3(1.));gl=.2;
    #endif
    #if KIND==1 || KIND==2 || KIND==4
      {vec3 px=dFdx(vW),py=dFdy(vW);vec2 a=dFdx(vU),b=dFdy(vU);vec3 T=px*b.y-py*a.y,B=py*a.x-px*b.x;float q=max(dot(T,T),dot(B,B));if(q>1e-14){float iq=inversesqrt(q);vec3 m=texture2D(uN,vU).xyz*2.-1.;n=nz(T*iq*m.x*1.1+B*iq*m.y*1.1+n0*max(m.z,.2));}}
    #endif
    vec3 la=texture2D(uLM,vL).rgb*${LIT.toFixed(1)},lb=texture2D(uLMB,vL).rgb*${LIT.toFixed(1)}*uB;float bump=dot(n,uL)-dot(n0,uL);la*=clamp(1.+1.5*bump,.2,2.2);
    vec3 h=nz(uL+v);float vis=smoothstep(.25,1.1,la.r),sp=pw(max(0.,dot(n,h)),mix(8.,60.,gl))*gl*vis*max(0.,dot(n,uL)),fr=pw(1.-max(0.,dot(n,v)),4.);
    vec3 c=alb*(la+lb)*(1.-mt*.45)+vec3(1.,.82,.62)*sp*mix(.55,1.6,mt)+mix(vec3(.16,.09,.34),alb,.5)*fr*(.10+.35*gl);
    #if KIND!=10 && KIND!=8
      {vec2 iq=vU*.8;vec3 ik=texture2D(uInk,iq*.8).rgb;float zn=texture2D(uMask,iq*.083+.21).b,lu=dot(c,vec3(.3,.55,.15)),s=ik.r*smoothstep(.36,.56,zn)*.8+ik.r*.18;s=max(s,ik.g*smoothstep(.24,.06,lu)*(.35+.4*zn));c*=1.-clamp(s,0.,1.)*.72;}
    #endif
    float hi=max(c.r,max(c.g,c.b));if(hi>.62)c*=(.62+.5*(1.-exp(-(hi-.62)/.5)))/hi;gl_FragColor=vec4(ok(c),al);}`});}
const GEO=(b,sc)=>{const g=new THREE.BufferGeometry(),n=b.p.length/3,f=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,a instanceof Uint8Array||a instanceof Uint16Array||a instanceof Int8Array));f('position',new Float32Array(b.p),3);const nn=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)nn[i*4+k]=Math.max(-127,Math.min(127,Math.round(b.n[i*3+k]*127)));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nn,4),3,0,true));
  f('uv',new Float32Array(b.uv.map(v=>v*sc)),2);f('color',new Uint8Array(b.c.map(v=>Math.max(0,Math.min(255,Math.round(v*255))))),4);const l=new Uint16Array(n*2),{s,r}=LAY;for(let i=0;i<n;i++){const k=b.ch[i];if(k<0)continue;l[i*2]=Math.round((r[k*4]+.5+b.st[i*2]*(r[k*4+2]-1))/s*65535);l[i*2+1]=Math.round((r[k*4+1]+.5+b.st[i*2+1]*(r[k*4+3]-1))/s*65535);}f('uv1',l,2);g.setIndex(new THREE.BufferAttribute(new Uint32Array([...b.i,...b.j]),1));return g;};
export class Vessel{
  constructor(X,sky,low,calm){this.calm=calm;const S=this.scene=new THREE.Scene(),G=this.g=new THREE.Group(),K=outer(),L=new THREE.Vector3(...SUNL).applyAxisAngle(new THREE.Vector3(0,1,0),YAW);G.rotation.y=YAW;this.ship=new THREE.Group();this.ship.add(G);S.add(this.ship);S.add(sky);this.sky=sky;
    for(const[k,b]of Object.entries(K.batches)){const m=k==='glowB'?glow('B'):k==='sign'?signMat(X):MATS[k]?skin(k,X,L):null;if(!m){console.warn('снаружи нет материала',k);continue;}const q=new THREE.Mesh(GEO(b,SCALE[MATS[k]]||1),m);q.renderOrder=k==='sign'?20:MATS[k]===10?13:0;G.add(q);}
    // витрина зала: за стеклом снимок настоящего зала, он сдвигается вместе со взглядом и поэтому кажется глубоким
    const[hx,hy,hz,hw,hh]=PLACES.hall,W=new THREE.Mesh(new THREE.PlaneGeometry(hw,hh),new THREE.ShaderMaterial({uniforms:{...U,uMap:{value:X.inside},uMask:{value:X.hull_mask}},vertexShader:'varying vec2 vU;varying vec3 vP,vE;void main(){vU=uv;vP=position;vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:SAFE+`uniform sampler2D uMap,uMask;uniform float uA,uTime;varying vec2 vU;varying vec3 vP,vE;void main(){vec3 d=nz(vP-vE);float D=2.6;vec2 p=vP.xy+d.xy/max(.18,-d.z)*D;vec2 u=p/vec2(${(hw*1.75).toFixed(2)},${(hh*1.75).toFixed(2)})+.5;u=abs(fract(u*.5+.0)*2.-0.);u=vec2(u.x>1.?2.-u.x:u.x,clamp(u.y>1.?2.-u.y:u.y,.02,.98));vec3 c=pw(texture2D(uMap,u).rgb,vec3(2.0));float dirt=texture2D(uMask,vP.xy*.6).b;
        c=c*vec3(3.1,2.5,1.9)*(.75+.35*dirt)+vec3(.20,.10,.035);c+=vec3(.35,.45,.6)*smoothstep(.03,.0,abs(fract((vP.x*.8+vP.y*.5)*.55+d.x*.9)-.5)-.05)*.05;gl_FragColor=vec4(min(c*uA,vec3(1.9)),1.);}`}));W.position.set(hx+.03,hy,hz);W.rotation.y=-PI/2;G.add(W);
    // двигатели
    const jm=new THREE.ShaderMaterial({uniforms:{uTime:U.uTime,uK:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:SAFE+'varying float vT;varying vec3 vN,vV;varying vec2 vU;uniform float uTime,uK;void main(){vT=uv.y;vU=uv;vec3 p=position;float w=sin(p.y*3.-uTime*17.)*.02+sin(p.y*7.-uTime*31.)*.012;p.xz*=1.+w*3.;p.y*=.9+.1*sin(uTime*23.)*.5+uK*.12;vec4 q=modelViewMatrix*vec4(p,1.);vV=-q.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
      fragmentShader:SAFE+`uniform float uTime,uK;varying float vT;varying vec3 vN,vV;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float f=pw(abs(dot(nz(vN),nz(vV))),2.2),t=vT,a=pw(1.-t,1.7)*smoothstep(0.,.04,t);float n=ns(vec2(floor(vU.x*16.)*.7,t*9.-uTime*9.)),d=.75+.55*pw(.5+.5*cos(t*34.),3.)*(1.-t);vec3 c=mix(vec3(.72,.90,1.),mix(vec3(.10,.42,1.),vec3(.42,.12,.95),smoothstep(.3,.95,t)),smoothstep(.0,.30,t));gl_FragColor=vec4(c*a*f*d*(.7+.5*n)*(2.3+uK),1.);}`});this.jm=jm;
    for(const[x,y,z,r]of PLACES.jets){const len=r*9.5,g=new THREE.CylinderGeometry(r*.10,r*.93,len,28,24,true).translate(0,len/2,0),m=new THREE.Mesh(g,jm);m.position.set(x,y,z);m.rotation.x=PI/2;m.renderOrder=22;G.add(m);const m2=new THREE.Mesh(g,jm);m2.scale.set(.5,.62,.5);m2.position.copy(m.position);m2.rotation.x=PI/2;m2.renderOrder=22;G.add(m2);
      const c=new THREE.Mesh(new THREE.CircleGeometry(r*.8,28),new THREE.ShaderMaterial({uniforms:{uTime:U.uTime},vertexShader:'varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vU;uniform float uTime;void main(){float r=length(vU)*2.;gl_FragColor=vec4(mix(vec3(2.2,2.5,2.8),vec3(.1,.5,1.6),r)*(1.05-.5*r),1.);}'}));c.position.set(x,y,z-.75);G.add(c);}
    // огни и пыль, летящая навстречу
    const sp=(c,s)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dot(),color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.setScalar(s);m.renderOrder=23;G.add(m);return m;};this.nav=PLACES.nav.map(([x,y,z,c],i)=>{const m=sp(c,1.1);m.position.set(x,y,z);return[m,i];});
    const N=low?90:220,P=new Float32Array(N*6),A=new Float32Array(N*2);this.dust=[...Array(N)].map((_,i)=>{A[i*2]=0;A[i*2+1]=1;const a=Math.random()*2*PI,r=5+Math.random()*24;return[Math.cos(a)*r,Math.sin(a)*r*.7,(Math.random()*2-1)*46,.6+Math.random()*.9];});const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(P,3));dg.setAttribute('a',new THREE.BufferAttribute(A,1));
    this.dl=new THREE.LineSegments(dg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uK:{value:1}},vertexShader:'attribute float a;varying float v;varying float z;void main(){v=a;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float uK;varying float v,z;void main(){gl_FragColor=vec4(vec3(.62,.60,.78)*v*uK*smoothstep(2.,8.,z)*.55,1.);}'}));this.dl.frustumCulled=false;this.dl.renderOrder=21;G.add(this.dl);this.go=0;this.t0=null;}
  // k: 0 на заставке, 1 влетели в окно
  update(dt,t,cam,k){const c=this.calm?.25:1,S=this.ship;if(this.t0===null)this.t0=t;const q=t-this.t0,A=cam.aspect,p=cl((1.25-A)/.75);// p=1: экран вытянут вверх
    S.position.set(0,Math.sin(q*.42)*.16*c,0);S.rotation.set(Math.sin(q*.31+1)*.012*c,Math.sin(q*.23)*.02*c,Math.sin(q*.37)*.022*c);
    const e=sm(k),fov=36+p*14,W=(31-p*14),d0=Math.max(W/(2*Math.tan(fov*PI/360)*Math.min(A,1.72)),19+p*4),yw=(.02+Math.sin(q*.06)*.13*c)-p*.55,pt=.10+Math.sin(q*.047+.6)*.05*c;const T=[(-.6-p*.6)*(1-e)+e*2.0,(-2.3-p*3.6)*(1-e),0],d=d0*(1-e*.86);
    // при входе камера летит к окнам зала
    const ax=(yw)*(1-e)+(-.42)*e;cam.position.set(T[0]+Math.sin(ax)*Math.cos(pt)*d,T[1]+Math.sin(pt)*d,T[2]+Math.cos(ax)*Math.cos(pt)*d);cam.up.set(0,1,0);cam.lookAt(T[0],T[1],T[2]);cam.rotation.z+=.03*Math.sin(q*.11)*c;
    this.jm.uniforms.uK.value=.55+.12*Math.sin(t*9)+e*1.6;for(const[m,i]of this.nav)m.material.opacity=i<2?((t*.7+i*.5)%1<.12?1:.10):i===2?((t*1.1)%1<.08?1:0.05):.5+.2*Math.sin(t*3);
    const P=this.dl.geometry.attributes.position,L=this.dl.material.uniforms.uK;L.value=(1-e*.3);const sp=7*c+60*e;this.dust.forEach((o,i)=>{o[2]+=dt*sp*o[3];if(o[2]>46)o[2]-=92;const l=(.12+sp*.028)*o[3];P.array.set([o[0],o[1],o[2],o[0],o[1],o[2]-l],i*6);});P.needsUpdate=true;return fov;}
  dispose(){this.scene.remove(this.sky);this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
}
let DT=null;function dot(){if(DT)return DT;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.18,'rgba(255,255,255,.75)');r.addColorStop(.45,'rgba(255,255,255,.16)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return DT=new THREE.CanvasTexture(c);}
