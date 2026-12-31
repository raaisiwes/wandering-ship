// Фонтан на площади: вода с волнами от струй, мозаика на дне, струи, брызги, водяной столб под ракетой. Свет не печётся, всё живёт в шейдерах.
import * as THREE from 'three';import {SAFE,U} from './look.js';
const N=12,R0=.6,Y0=.93,R1=1.07,Y1=.405,RT=.105;
const NOISE=`float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+1.),f.x),f.y);}`;
const VS='varying vec3 vP,vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
// поверхность: R радиус, L где падают струи (0: нет), D глубина
const pool=(R,L,D)=>new THREE.ShaderMaterial({uniforms:U,defines:{RR:R.toFixed(3),LL:L.toFixed(3),DD:D.toFixed(3)},vertexShader:VS,fragmentShader:SAFE+`varying vec3 vP,vW;uniform float uTime;${NOISE}
  float dl(vec2 p){float r=length(p),a=mod(atan(p.y,p.x)+6.28318/24.,6.28318/12.)-6.28318/24.;return length(vec2(cos(a)*r-LL,sin(a)*r));}
  float ht(vec2 p){float t=uTime,r=length(p),h=.35*sin(p.x*9.+t*1.7)*sin(p.y*11.-t*1.3)+.5*(vn(p*7.+vec2(t*.6,-t*.4))-.5)+.35*(vn(p*17.-t*.9)-.5);
    #if ${L?1:0}
      float d=dl(p);h+=sin(d*46.-t*11.)*exp(-d*6.5)*1.5;
    #else
      h+=sin(r*52.-t*12.)*exp(-r*4.)*1.2;
    #endif
    return h;}
  vec3 floorc(vec2 p){float r=length(p),k=floor(r/.115),n=max(6.,floor(k*5.+4.)),a=atan(p.y,p.x)/6.28318*n+k*.5;vec2 f=vec2(fract(r/.115),fract(a));float id=hh(vec2(k,floor(mod(a,n))+3.));
    vec3 c=id<.34?vec3(.05,.30,.34):id<.62?vec3(.08,.42,.42):id<.84?vec3(.04,.20,.32):id<.94?vec3(.50,.36,.13):vec3(.45,.14,.10);float g=smoothstep(.0,.09,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));return mix(vec3(.01,.05,.06),c,g);}
  void main(){vec2 p=vP.xz;float r=length(p),t=uTime;vec3 v=nz(vW-cameraPosition);float e=.012,h=ht(p);vec2 g=vec2(ht(p+vec2(e,0.))-h,ht(p+vec2(0.,e))-h)/e*.022;vec3 n=nz(vec3(-g.x,1.,-g.y));
    vec2 q=p+v.xz/max(.25,-v.y)*DD-g*.34;float qr=length(q);if(qr>RR)q*=RR/qr;vec3 c=floorc(q);
    float ca=1.-abs(2.*vn(q*8.+vec2(t*.5,t*.35)+g*4.)-1.);ca*=1.-abs(2.*vn(q*8.5-vec2(t*.4,-t*.45))-1.);c*=.85+2.1*pw(ca,5.);
    float depth=DD/max(.25,-v.y);c=mix(c,vec3(.03,.25,.30),clamp(depth*1.15,0.,.72));
    float F=.03+.75*pw(1.-clamp(dot(n,-v),0.,1.),4.);vec3 rf=reflect(v,n);vec3 sk=mix(vec3(.06,.05,.09),vec3(.42,.30,.58),smoothstep(.1,.95,rf.y))+vec3(.62,.44,.26)*smoothstep(.80,.93,vn(rf.xz*5.+3.))*.7;c=mix(c,sk,F);
    float s=dot(n,nz(vec3(.35,.85,.3)));c+=vec3(.36,.52,.52)*step(.022,g.x*.7+g.y*.5)*step(s,.9995)*.0;
    float gl=smoothstep(.62,.70,vn(p*vec2(13.,13.)+g*9.+t*.35)*(.55+.9*clamp(h*.6+.4,0.,1.)));c=mix(c,vec3(.50,.76,.76),gl*.24);
    float fo=0.,ed=0.;
    #if ${L?1:0}
      float d=dl(p),w=vn(p*38.+vec2(0.,t*2.5)),rr=.055+.05*w;fo=smoothstep(rr,rr-.012,d);ed=smoothstep(rr+.020,rr+.010,d)-fo;float w2=fract(d*5.5-t*1.05);float rg=smoothstep(.10,.03,abs(w2-.5))*smoothstep(.30,.12,d)*step(.42,vn(p*24.+t));fo=max(fo,rg*.55);
    #else
      float w=vn(p*42.+t*2.),rr=.15+.045*w;fo=smoothstep(rr,rr-.012,r);ed=smoothstep(rr+.018,rr+.008,r)-fo;
    #endif
    float wl=RR-r,wf=.012+.022*vn(vec2(atan(p.y,p.x)*9.,t*.7));fo=max(fo,smoothstep(wf,wf-.006,wl)*.8);
    c=mix(c,vec3(.01,.06,.08),clamp(ed,0.,1.)*.75);c=mix(c,vec3(.66,.80,.78),clamp(fo,0.,1.));gl_FragColor=vec4(min(c,vec3(.84)),1.);}`});
const jetMat=(plume)=>new THREE.ShaderMaterial({uniforms:U,defines:{PL:plume?1:0},vertexShader:SAFE+`attribute float aI;varying vec2 vU;varying float vI,vN;varying vec3 vNn,vW;uniform float uTime;void main(){vU=uv;vI=aI;vec3 p=position,n=normal;float w=sin(uv.x*34.-uTime*17.+aI*2.1)*.5+sin(uv.x*61.-uTime*24.+aI)*.3;
  #if PL==1
    p+=n*(.012*w+.02*sin(uTime*7.+uv.x*9.));
  #else
    p+=n*w*(.0015+.0055*uv.x);
  #endif
  vec4 q=modelMatrix*vec4(p,1.);vW=q.xyz;vNn=nz(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:SAFE+`varying vec2 vU;varying float vI;varying vec3 vNn,vW;uniform float uTime;${NOISE}void main(){float t=uTime;float a=vn(vec2(vU.x*(PL==1?5.:11.)-t*(PL==1?5.5:6.5)+vI*7.,vU.y*(PL==1?9.:4.)));float hole=vn(vec2(vU.x*26.-t*9.+vI*3.,vU.y*7.+vI));
  if(PL==0&&hole<(vU.x-.62)*1.35)discard;if(PL==1&&hole<(vU.x-.80)*2.4)discard;vec3 v=nz(vW-cameraPosition);float f=clamp(-dot(v,nz(vNn)),0.,1.);vec3 c=mix(vec3(.07,.34,.40),vec3(.20,.58,.62),smoothstep(.15,.8,f));c=mix(c,vec3(.72,.86,.84),smoothstep(.56,.64,a));c=mix(c,vec3(.05,.24,.30),smoothstep(.30,.24,a)*.8);gl_FragColor=vec4(c,1.);}`});
export class Fountain{
  constructor(ctx,p){this.p=p;const g=this.g=new THREE.Group();g.position.set(...p);ctx.world.add(g);const low=ctx.low;
    const disc=(r,y,m)=>{const a=new THREE.CircleGeometry(r,48).rotateX(-Math.PI/2),q=new THREE.Mesh(a,m);q.position.y=y;g.add(q);};disc(1.335,Y1,pool(1.335,R1,.2));disc(.565,.905,pool(.565,0,.06));
    // струя: настоящая парабола от желобка до воды
    const T=.34,vy=((Y1-Y0)+.5*9.8*T*T)/T,vx=(R1-R0)/T,pts=[];for(let i=0;i<=12;i++){const t=T*i/12;pts.push(new THREE.Vector3(R0+vx*t,Y0+vy*t-4.9*t*t,0));}
    const tb=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),low?14:22,1,low?6:9),pos=tb.attributes.position,u=tb.attributes.uv,cv=new THREE.CatmullRomCurve3(pts),c=new THREE.Vector3(),v=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){const s=u.getX(i);cv.getPointAt(s,c);v.fromBufferAttribute(pos,i).sub(c).multiplyScalar(.014+.017*s*s);pos.setXYZ(i,c.x+v.x,c.y+v.y,c.z+v.z);}
    const id=new Float32Array(N),J=new THREE.InstancedMesh(tb,jetMat(false),N),M=new THREE.Matrix4();for(let i=0;i<N;i++){id[i]=i;J.setMatrixAt(i,M.makeRotationY(i*Math.PI*2/N));}tb.setAttribute('aI',new THREE.InstancedBufferAttribute(id,1));
    J.material.vertexShader=J.material.vertexShader.replace('vec4 q=modelMatrix*vec4(p,1.);','vec4 q=modelMatrix*instanceMatrix*vec4(p,1.);').replace('mat3(modelMatrix)*n','mat3(modelMatrix)*mat3(instanceMatrix)*n');J.frustumCulled=false;g.add(J);
    // столб воды держит ракету
    const pg=new THREE.CylinderGeometry(.062,.15,.36,low?12:20,8,true);{const q=pg.attributes.uv;for(let i=0;i<q.count;i++){const a=q.getX(i),b=q.getY(i);q.setXY(i,1-b,a);}pg.setAttribute('aI',new THREE.Float32BufferAttribute(new Float32Array(pg.attributes.position.count),1));}const pm=new THREE.Mesh(pg,jetMat(true));pm.position.y=1.085;g.add(pm);
    // брызги
    const n=low?110:260,o=new Float32Array(n*3),h=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.floor(Math.random()*N)*Math.PI*2/N+(Math.random()-.5)*.06,up=i%5===0,r=up?.12:R1+(Math.random()-.5)*.05;o.set([Math.cos(a)*r,up?.92:Y1+.01,-Math.sin(a)*r],i*3);h.set([Math.random(),Math.random(),Math.random()],i*3);}
    const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(o,3));dg.setAttribute('aH',new THREE.BufferAttribute(h,3));const D=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:U,vertexShader:SAFE+`attribute vec3 aH;varying float vL;uniform float uTime;void main(){float L=.34+.16*aH.y,s=fract(uTime/L*.72+aH.x);float a=aH.z*6.28318+floor(uTime/L*.72+aH.x)*2.4;float t=s*L;vec3 p=position+vec3(cos(a)*(.12+.42*aH.y)*t,(1.0+1.1*aH.x)*t-4.9*t*t,sin(a)*(.12+.42*aH.y)*t);vL=s;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((7.+8.*aH.z)*projectionMatrix[1][1]*.62/max(.2,-m.z),1.,16.);}`,
      fragmentShader:'varying float vL;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5||vL>.96)discard;gl_FragColor=vec4(r>.34?vec3(.05,.26,.32):mix(vec3(.42,.70,.72),vec3(.78,.88,.86),step(q.y,-.02)),1.);}'}));D.frustumCulled=false;g.add(D);this.D=D;}
  update(cam,vis){const g=this.g;g.visible=vis&&Math.hypot(cam.position.x-this.p[0],cam.position.z-this.p[2])<44;if(g.visible)this.D.visible=Math.hypot(cam.position.x-this.p[0],cam.position.z-this.p[2])<13;}
}
