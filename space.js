// Космос за окном: туманность, звёзды, планета с кольцами, две луны, камни рядом с кораблём и стекло, через которое всё это видно.
import * as THREE from 'three';import {U,SAFE} from './look.js';
export const SUN=new THREE.Vector3(-.86,.36,.20).normalize(),PL=new THREE.Vector3(150,66,-430),R=104;
// Полёт: куда смотрит нос, скорость, прыжок, краски системы. Всем этим распоряжается мостик (helm.js)
const C3=(a,b,c)=>new THREE.Vector3(a,b,c);
export const FLY={yaw:0,pitch:0,roll:0,spd:1,warp:0,hide:false,far:1,ox:0,oy:0,q:new THREE.Quaternion(),u:{uP0:{value:C3(.02,.02,.02)},uP1:{value:C3(.3,.3,.3)},uP2:{value:C3(1,1,1)},uPk:{value:0},uPg:{value:C3(0,0,0)},uAt:{value:C3(.62,.66,1)},uRa:{value:1},uRt:{value:C3(1,1,1)},uN1:{value:C3(1,1,1)},uN2:{value:C3(0,0,0)},uW:{value:0},uFw:{value:C3(0,0,-1)}}};
const PALG=`uniform vec3 uP0,uP1,uP2,uPg,uAt;uniform float uPk,uRa;vec3 pal(vec3 c){float l=clamp(dot(c,vec3(.3,.59,.11))*1.7,0.,1.);vec3 q=l<.42?mix(uP0,uP1,l/.42):mix(uP1,uP2,(l-.42)/.58);return mix(c,q,uPk);}`;
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const rnd=s=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;const t=Math.imul(s^s>>>13,3266489917);return((t^t>>>16)>>>0)/4294967296;};
// кольца: плотность и цвет по радиусу, со щелями и тонкими нитями
function ringMap(){const N=1024,d=new Uint8Array(N*4),r=rnd(9),v=k=>{const a=[];for(let i=0;i<=k+1;i++)a.push(r());return t=>{const x=t*k,i=Math.floor(x),f=x-i;return a[i]+(a[i+1]-a[i])*f*f*(3-2*f);};},a=v(14),b=v(60),c=v(260),e=v(9),sm=(x,y,t)=>{t=Math.min(1,Math.max(0,(t-x)/(y-x)));return t*t*(3-2*t);};
  for(let i=0;i<N;i++){const t=i/(N-1);let q=(.30+.70*a(t))*(.45+.55*b(t))*(.55+.45*c(t))*1.35;q*=sm(0,.05,t)*(1-sm(.95,1,t));if(t<.24)q*=.42+.2*t;for(const[g,w,k]of[[.245,.006,.9],[.585,.022,.97],[.60,.004,.6],[.83,.007,.95],[.90,.004,.8],[.40,.003,.7]])q*=1-k*(1-sm(w*.7,w,Math.abs(t-g)));
    const w=e(t),m=(x,y)=>x+(y-x)*w,k=.8+.35*c(t);d.set([Math.min(255,m(236,178)*k),Math.min(255,m(205,150)*k),Math.min(255,m(166,158)*k),Math.min(255,q*255)],i*4);}
  const T=new THREE.DataTexture(d,N,1);T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.needsUpdate=true;return T;}
export function space(X,low){
  const G=new THREE.Group();
  // туманность считается в отдельную текстуру по полоске за кадр: она плывёт медленно, а телефону легче
  const N=low?512:1024,PARTS=low?16:12,rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.MirroredRepeatWrapping}),qs=new THREE.Scene(),qc=new THREE.Camera(),nt={value:0};
  qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:nt,uN1:FLY.u.uN1,uN2:FLY.u.uN2},defines:{OCT:low?4:6},vertexShader:SAFE+'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:SAFE+`varying vec2 vU;uniform float uT;uniform vec3 uN1,uN2;${NOISE}
    void main(){float a=(vU.x-.5)*3.14159,e=(vU.y-.5)*3.14159;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));float t=uT*.0045;vec3 q=d*2.6+vec3(t,t*.4,0.);float w=fb(q*1.3+3.);float f=fb(q+vec3(w*1.6,w*.8,-w)),b=fb(q*1.9-vec3(w,t*2.,w*1.3)+11.);
    float rd=1.-abs(2.*fb(q*2.4+vec3(w*2.,b,0.))-1.);float m=smoothstep(.31,.72,f),v=smoothstep(.36,.74,b);vec3 c=vec3(.010,.008,.026);
    float o=smoothstep(.40,.60,fb(q*.75+50.));c+=mix(vec3(.15,.035,.34),vec3(.46,.09,.42),b)*m*1.05*(1.-.45*o);c+=vec3(1.,.33,.08)*pw(v*m,1.1)*(.5+3.*o);c+=vec3(1.,.72,.42)*pw(max(0.,v*m-.45),2.)*4.;c+=mix(vec3(.30,.12,.55),vec3(.95,.42,.25),o)*pw(rd,9.)*m*.55;
    float dk=smoothstep(.50,.72,fb(q*3.1+vec3(w*3.,20.,b)));c*=.30+1.0*(1.-dk*.85)*smoothstep(.22,.60,fb(q*3.1+20.));c+=vec3(.02,.09,.13)*smoothstep(.5,.8,fb(q*.8+40.));c=c*uN1+c.gbr*uN2;gl_FragColor=vec4(c,m);}`})));
  let part=0;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,uN:{value:rt.texture},uW:FLY.u.uW,uFw:FLY.u.uFw},vertexShader:SAFE+'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:SAFE+`varying vec3 vD;uniform float uTime,uW;uniform vec3 uFw;uniform sampler2D uN;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float stars(vec3 d,float s,float th){vec3 p=d*s,i=floor(p),f=fract(p)-.5;float h=h3(i+3.7);if(h<th)return 0.;vec3 o=vec3(h3(i+1.3),h3(i+5.9),h3(i+9.2))-.5;float r=length(f-o*.6);return smoothstep(.13,.0,r)*(1.3+8.*pw(fract(h*91.),5.))*(.8+.2*sin(uTime*1.7+h*200.));}
    vec3 big(vec3 d,vec3 c,vec3 k,float s){vec3 u=nz(cross(c,vec3(0.,1.,.1))),v=cross(u,c);float x=dot(d,u)/s,y=dot(d,v)/s;if(dot(d,c)<.9)return vec3(0.);float r=x*x+y*y;return k*(.0009/(r+.00006)*.35+.05*exp(-abs(x)*16.)*exp(-y*y*60000.)*6.+.05*exp(-abs(y)*16.)*exp(-x*x*60000.)*6.)*smoothstep(.16,.0,r);}
    void main(){vec3 d=nz(vD);vec4 n=texture2D(uN,vec2(atan(d.x,-d.z)/3.14159+.5,asin(clamp(d.y,-1.,1.))/3.14159+.5));float s=stars(d,95.,.986)+stars(d,210.,.982)*.7+stars(d,420.,.985)*.35;vec3 c=n.rgb+s*mix(vec3(1.,.82,.66),vec3(.72,.85,1.),h3(floor(d*95.)))*(1.-.6*n.a);
      c+=big(d,nz(vec3(-.62,.30,-.72)),vec3(.75,.88,1.),1.)+big(d,nz(vec3(-.12,.42,-.90)),vec3(1.,.80,.62),.6)+big(d,nz(vec3(.62,.12,-.77)),vec3(1.,.7,.55),.5);
      // прыжок: звёзды вытягиваются в нити от носа к корме
      if(uW>0.){vec3 f=uFw,x=nz(cross(f,vec3(0.,1.,.01))),y=cross(x,f);float th=acos(clamp(dot(d,f),-1.,1.)),ph=atan(dot(d,y),dot(d,x));vec3 w=vec3(0.);for(int k=0;k<3;k++){float n=k==0?90.:k==1?170.:300.,i=floor(ph/6.28318*n),h=h3(vec3(i,float(k)*7.3+1.,3.1)),h2=h3(vec3(i,float(k)*3.7+9.,8.7)),e=abs(fract(ph/6.28318*n)-.5)*2.;float r=fract(log(max(th,.02))*.42-uTime*(.9+h*1.3)+h2);float a=smoothstep(1.,.2,e)*smoothstep(0.,.25,r)*smoothstep(1.,.55,r)*step(.35,h);w+=mix(vec3(.05,.22,.62),mix(vec3(.62,.60,.70),vec3(.55,.10,.46),h2),h*h)*a*a*(k==0?.62:.34);}
        w*=smoothstep(.03,.6,th);w+=vec3(.20,.50,.85)*exp(-th*6.)*.8+n.rgb*.30;c=mix(c,w,uW);}
      gl_FragColor=vec4(min(c,vec3(9.)),1.);}`}));
  sky.renderOrder=5;G.add(sky);
  // ── планета ──
  const rm=ringMap(),RN=new THREE.Vector3(0,0,1),ringQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2+.36,.34,0));RN.applyQuaternion(ringQ);
  const uni={...U,...FLY.u,uL:{value:SUN.clone()},uC:{value:PL.clone()},uRN:{value:RN.clone()},uRing:{value:rm},uMap:{value:X.planet},uR:{value:R}},R0=1.30,R1=2.30;FLY.map=uni.uMap;FLY.tx=[X.planet,X.moon];
  const VS=SAFE+'varying vec3 vN,vW,vO;varying vec2 vU;void main(){vU=uv;vO=normal;vN=nz(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const pl=new THREE.Mesh(new THREE.SphereGeometry(R,low?64:112,low?40:72),new THREE.ShaderMaterial({uniforms:uni,vertexShader:VS,
    fragmentShader:SAFE+`varying vec3 vN,vW,vO;varying vec2 vU;uniform sampler2D uMap,uRing;uniform vec3 uL,uC,uRN;uniform float uTime,uR;${PALG}float h1(float n){return fract(sin(n*91.7)*4375.5);}
    vec3 tx(vec2 u){return pw(texture2D(uMap,u).rgb,vec3(2.2));}
    void main(){vec3 n=nz(vN),v=nz(cameraPosition-vW);vec2 u=vec2(vU.x-uTime*.00035,vU.y);vec3 c=tx(u);float e=1./900.,l0=dot(c,vec3(.333));vec2 g=vec2(dot(tx(u+vec2(e,0.)),vec3(.333))-l0,dot(tx(u+vec2(0.,e*1.5)),vec3(.333))-l0);c=pal(c);
      vec3 t=nz(cross(vec3(0.,1.,0.),n)),b=cross(n,t);vec3 nn=nz(n-(t*g.x+b*g.y)*1.7);float raw=dot(n,uL),d=mix(raw,dot(nn,uL),smoothstep(.75,.1,raw)*.8+.15);
      vec3 q=vW-uC;float k=-dot(q,uRN)/dot(uL,uRN),sh=1.;if(k>0.){float r=length(q+uL*k)/uR;if(r>1.30&&r<2.30)sh=1.-.80*uRa*texture2D(uRing,vec2((r-1.30),.5)).a;}
      float day=smoothstep(-.10,.42,d)*(.35+.65*max(d,0.)),mu=max(0.,dot(n,v)),lim=pw(mu,.42);
      vec3 o=c*vec3(1.10,1.,.88)*day*sh*(.45+.72*lim);o+=c*vec3(1.,.42,.22)*.30*smoothstep(-.16,.02,raw)*smoothstep(.26,.02,raw);
      float rim=pw(1.-mu,2.6);o+=mix(vec3(1.,.55,.38),uAt,smoothstep(.0,.5,raw))*rim*(.03+.95*smoothstep(-.18,.5,raw))*(.55+.45*sh);
      float nt=smoothstep(.02,-.22,raw);o+=c*vec3(.10,.07,.16)*nt*.55+uPg*pw(smoothstep(.36,.10,l0),1.6)*(.35+.65*(1.-day));
      vec2 cell=floor(vU*vec2(46.,23.));float w=h1(cell.x*7.3+cell.y*31.7+floor(uTime*.7)*3.1),fl=step(.985,w)*step(.55,h1(floor(uTime*13.)+cell.x));vec2 f=fract(vU*vec2(46.,23.))-.5;o+=vec3(.75,.8,1.)*fl*nt*exp(-dot(f,f)*14.)*(.3+2.2*l0)*1.2;
      float au=smoothstep(.80,.885,abs(vO.y))*smoothstep(.965,.90,abs(vO.y));float cu=.5+.5*sin(vU.x*170.+sin(vU.x*61.+uTime*.3)*3.+uTime*.5);o+=vec3(.12,.85,.62)*au*(.25+.75*cu)*(.08+.5*nt);
      gl_FragColor=vec4(o*.92,1.);}`}));
  pl.position.copy(PL);pl.quaternion.copy(ringQ).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)));pl.rotateY(-1.05);pl.renderOrder=6;G.add(pl);
  // сияние атмосферы за краем диска
  const at=new THREE.Mesh(new THREE.SphereGeometry(R*1.045,72,44),new THREE.ShaderMaterial({uniforms:uni,side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:VS,fragmentShader:SAFE+`varying vec3 vN,vW,vO;varying vec2 vU;uniform vec3 uL,uC;uniform float uR;void main(){vec3 v=nz(vW-cameraPosition),q=uC-cameraPosition;float h=length(q-v*dot(q,v))/uR;vec3 p=nz(cameraPosition+v*dot(q,v)-uC);float d=smoothstep(-.30,.65,dot(p,uL));float a=exp(-max(0.,h-1.)*75.)*smoothstep(1.045,1.02,h);gl_FragColor=vec4(mix(vec3(1.,.46,.30),vec3(.55,.62,1.),d)*a*d*.85,1.);}`}));
  at.position.copy(PL);at.renderOrder=6;G.add(at);
  const ring=new THREE.Mesh(new THREE.RingGeometry(R*R0,R*R1,low?128:256,1),new THREE.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:SAFE+'varying vec3 vP,vWp;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:SAFE+`varying vec3 vP,vWp;uniform vec3 uL,uC,uRN,uRt;uniform sampler2D uRing;uniform float uR,uTime,uRa;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float r=length(vP.xy)/uR,x=clamp(r-1.30,0.,1.);vec4 t=texture2D(uRing,vec2(x,.5));float an=atan(vP.y,vP.x);float gr=.86+.28*n(vec2(an*60.+uTime*.05/r,r*90.));vec3 o=vWp-uC,v=nz(cameraPosition-vWp);float k=dot(o,uL),s=length(o-uL*k)/uR,sh=k<0.?smoothstep(.955,1.035,s):1.;
      float same=step(0.,dot(v,uRN)*dot(uL,uRN)),fw=pw(max(0.,dot(-v,uL)),6.);float lit=mix(.42,1.,same)+fw*1.4;vec3 c=pw(t.rgb,vec3(1.6))*uRt*lit*sh*gr*1.02+vec3(.30,.16,.10)*(1.-sh)*.10;gl_FragColor=vec4(c,clamp(t.a*gr*1.05,0.,.96)*uRa);}`}));
  ring.position.copy(PL);ring.quaternion.copy(ringQ);ring.renderOrder=7;G.add(ring);
  // ── луны ──
  const mm=(tint,tint2)=>new THREE.ShaderMaterial({uniforms:{...uni,uMap:{value:X.moon},uA1:{value:new THREE.Color(...tint)},uA2:{value:new THREE.Color(...tint2)}},vertexShader:VS,fragmentShader:SAFE+`varying vec3 vN,vW,vO;varying vec2 vU;uniform sampler2D uMap;uniform vec3 uL,uA1,uA2,uC;uniform float uR;void main(){vec3 n=nz(vN),v=nz(cameraPosition-vW);vec3 m=texture2D(uMap,vU).rgb;float e=1./1024.,hx=texture2D(uMap,vU+vec2(e,0.)).g-texture2D(uMap,vU-vec2(e,0.)).g,hy=texture2D(uMap,vU+vec2(0.,e*2.)).g-texture2D(uMap,vU-vec2(0.,e*2.)).g;
      vec3 t=nz(cross(vec3(0.,1.,0.),n)),b=cross(n,t);float cl=max(.25,sqrt(max(0.,1.-vO.y*vO.y)));vec3 nn=nz(n-(t*hx/cl+b*hy)*5.5);float d=max(0.,dot(nn,uL))*smoothstep(-.05,.12,dot(n,uL));vec3 c=mix(uA1,uA2,m.b)*(.25+1.25*m.r)*(.72+.5*m.g);gl_FragColor=vec4(c*(d*1.35+vec3(.020,.013,.030))+vec3(.3,.25,.5)*pw(1.-max(0.,dot(n,v)),4.)*d*.25,1.);}`});
  const m1=new THREE.Mesh(new THREE.SphereGeometry(17,56,36),mm([.80,.74,.70],[.42,.40,.48])),m2=new THREE.Mesh(new THREE.SphereGeometry(6.5,40,26),mm([.86,.58,.40],[.50,.28,.20]));m1.renderOrder=m2.renderOrder=6;G.add(m1,m2);
  // ── камни: медленно плывут мимо ──
  const rg=new THREE.IcosahedronGeometry(1,2),p=rg.attributes.position,V=new THREE.Vector3(),rr=rnd(5),K=[...Array(9)].map(()=>[new THREE.Vector3(rr()-.5,rr()-.5,rr()-.5).normalize(),.55+rr()*.35]);
  for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).normalize();let r=1;for(const[d,h]of K){const q=V.dot(d);if(q>h)r*=h/q;}r*=1+.07*Math.sin(V.x*9+V.y*7)*Math.sin(V.z*8+1)+.03*Math.sin(V.x*23+V.z*19);V.multiplyScalar(r);p.setXYZ(i,V.x,V.y,V.z);}rg.deleteAttribute('normal');rg.computeVertexNormals();
  const NR=low?34:70,rocks=new THREE.InstancedMesh(rg,new THREE.ShaderMaterial({uniforms:{...uni,uMap:{value:X.moon}},vertexShader:SAFE+'varying vec3 vN,vW,vL;void main(){mat4 m=modelMatrix*instanceMatrix;vL=position;vN=nz(mat3(m)*normal);vec4 w=m*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:SAFE+`varying vec3 vN,vW,vL;uniform sampler2D uMap;uniform vec3 uL;void main(){vec3 n=nz(vN),v=nz(cameraPosition-vW);vec2 q=vL.xy*.21+vL.z*.13;vec3 m=texture2D(uMap,q).rgb;float e=.004;vec3 g=vec3(texture2D(uMap,q+vec2(e,0.)).g-m.g,texture2D(uMap,q+vec2(0.,e)).g-m.g,0.);float d=max(0.,dot(nz(n-g*3.),uL));vec3 c=mix(vec3(.40,.29,.23),vec3(.24,.20,.24),m.b)*(.3+1.1*m.r);gl_FragColor=vec4(c*(d*1.9+vec3(.045,.022,.075))+vec3(.42,.20,.62)*pw(1.-max(0.,dot(n,v)),3.)*.10,1.);}`}),NR);rocks.frustumCulled=false;rocks.renderOrder=8;G.add(rocks);
  const L=[...Array(NR)].map((_,i)=>{const far=rr();return{z:-26-far*far*150,y:-16+rr()*(52+far*50),x:rr(),s:(.18+1.5*Math.pow(rr(),3.2))*(1+far*2.2),a:new THREE.Vector3(rr()-.5,rr()-.5,rr()-.5).normalize(),w:(.05+rr()*.2)*(rr()<.5?-1:1),v:.5+rr()*.8,q:new THREE.Vector3(.7+rr()*.6,.6+rr()*.5,.7+rr()*.7)};});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),PP=new THREE.Vector3(),SS=new THREE.Vector3();
  let rt0=0,lt=0;const bodies=[pl,at,ring,m1,m2],iq=new THREE.Quaternion(),D0=new THREE.Vector3(),E0=new THREE.Euler();
  G.userData.update=(r,t,all)=>{nt.value=t;const dt=Math.min(.1,Math.max(0,t-lt));lt=t;rt0+=dt*FLY.spd;
    // корабль повернулся: для окон это поворот всего неба в обратную сторону
    FLY.q.setFromEuler(E0.set(FLY.pitch,FLY.yaw,FLY.roll,'YXZ'));iq.copy(FLY.q).invert();G.quaternion.copy(iq);rocks.quaternion.copy(FLY.q);FLY.u.uW.value=FLY.warp;FLY.u.uFw.value.set(FLY.ox,-FLY.oy,-1).normalize().applyQuaternion(FLY.q);D0.copy(PL).multiplyScalar(FLY.far);uni.uC.value.copy(D0).applyQuaternion(iq);uni.uL.value.copy(SUN).applyQuaternion(iq);uni.uRN.value.copy(RN).applyQuaternion(iq);for(const b of bodies)b.visible=!FLY.hide;rocks.visible=FLY.warp<.4;pl.position.copy(D0);at.position.copy(D0);ring.position.copy(D0);
    const o=r.getRenderTarget(),ac=r.autoClear;r.autoClear=false;if(all)rt.scissorTest=false;else{rt.scissorTest=true;const h=Math.ceil(N/PARTS);rt.scissor.set(0,part*h,N,h);part=(part+1)%PARTS;}r.setRenderTarget(rt);r.render(qs,qc);r.setRenderTarget(o);r.autoClear=ac;
    const a=t*.004-.35;m1.position.set(-128+Math.sin(a)*14,96+Math.cos(a)*5,-380).multiplyScalar(FLY.far);m1.rotation.set(.3,t*.004+1,.2);const b=t*.011+2.35,rb=R*2.75;PP.set(Math.cos(b)*rb,Math.sin(b)*rb,0).applyQuaternion(ringQ).add(D0);m2.position.copy(PP);m2.rotation.set(.1,t*.01,0);
    L.forEach((k,i)=>{const w=-k.z*1.7+34,x=((((k.x+rt0*k.v*.24/w+FLY.yaw*38/w)%1)+1)%1*2-1)*w;PP.set(x,k.y+Math.sin(t*.05+i)*.6-FLY.pitch*30,k.z);Q.setFromAxisAngle(k.a,t*k.w+i);SS.copy(k.q).multiplyScalar(k.s);M.compose(PP,Q,SS);rocks.setMatrixAt(i,M);});rocks.instanceMatrix.needsUpdate=true;};
  G.userData.planet=pl;return G;
}

// ───────────── стекло ─────────────
// Виден сам лист: отражение бара и ламп, грязь и иней по краям, царапины, разводы от тряпки, косые блики, светлая кромка.
export function paneMat(X,ref,lamps,o){const round=o&&o.r,f=v=>v.toFixed(3);return new THREE.ShaderMaterial({uniforms:{...U,uMask:{value:X.hull_mask},uRef:ref,uLamp:{value:lamps}},defines:{NL:lamps.length,ROUND:round?1:o?2:0},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
  vertexShader:SAFE+'attribute vec3 normalW;varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'.replace('attribute vec3 normalW;',''),
  fragmentShader:SAFE+`uniform sampler2D uMask;uniform samplerCube uRef;uniform vec3 uLamp[NL];uniform float uA,uTime;varying vec3 vW,vN;varying vec2 vU;
  void main(){vec3 V=vW-cameraPosition,v=nz(V),N=nz(vN);if(dot(v,N)>0.)N=-N;float ct=clamp(-dot(v,N),0.,1.),F=.05+.85*pw(1.-ct,3.6);vec3 r=reflect(v,N);
    vec3 rf;{vec3 d=r+step(abs(r),vec3(1e-4))*2e-4,o=clamp(vW,vec3(-11.9,.1,-15.9),vec3(11.9,10.9,7.9));vec3 a=(vec3(12.,11.,8.)-o)/d,b=(vec3(-12.,0.,-16.)-o)/d,m=max(a,b);vec3 q0=o+d*min(m.x,min(m.y,m.z))-vec3(0.,3.,0.);
    #if ROUND>0
      rf=textureCube(uRef,q0,4.5).rgb*.4; // в малых окнах только мягкий отсвет: резкое отражение зала читалось как мусор за стеклом
    #else
      rf=textureCube(uRef,q0).rgb;
    #endif
    }
    vec2 p;float e,cr;
    #if ROUND==1
      p=vec2(vW.x+vW.z,vW.y);e=(1.-vU.y)*${f(round||1)};cr=e+.08;float px=.2;
    #elif ROUND==2
      p=vec2(vW.x,vW.y);vec2 q=min(vU,1.-vU)*vec2(${f(o&&o.w||1)},${f(o&&o.h||1)});e=min(q.x,q.y);cr=length(q);float px=.2;
    #else
      p=vW.xy;float bx=mod(vW.x+8.,4.)-2.;bool up=vW.y>4.35;vec2 q=up?vec2(bx,vW.y-5.12):vec2(abs(bx)-.83,vW.y-2.63),hs=up?vec2(1.62,.58):vec2(.79,1.53);vec2 g=hs-abs(q);e=min(g.x,g.y);cr=length(max(g,0.));if(e<-.02)discard;float px=q.x;
      for(int i=0;i<NL;i++){vec3 m=uLamp[i];m.z=-16.5-m.z;vec3 L=m-cameraPosition;float dl=length(L),c=dot(v,L/dl),s=sqrt(max(0.,1.-c*c))*dl;rf+=vec3(1.,.66,.34)*(7.*smoothstep(.085,.05,s)+.55*exp(-s*5.5));}
    #endif
    vec3 k=texture2D(uMask,p*.33).rgb,k2=texture2D(uMask,p*vec2(.9,.11)+.3).rgb,k3=texture2D(uMask,p*1.9+.1).rgb;
    float dirt=smoothstep(.34,.0,e+(k.b-.5)*.42)*(.5+.5*k3.b),drip=smoothstep(.60,.92,k2.b)*smoothstep(1.3,.1,e)*.35;
    float fr=smoothstep(.40,.02,cr*.75+(k3.b-.5)*.34+(k.g-.5)*.20);
    float ar=abs(length(p-vec2(floor(p.x/2.)*2.+1.1,1.1))-1.05+(k.r-.5)*.08),wipe=smoothstep(.16,.0,ar)*.5*k2.g;
    float ln=p.x*.83+p.y*.42+(cameraPosition.x-vW.x)*.16;float gl=smoothstep(.0,.06,fract(ln*.5)-.30)*smoothstep(.0,.06,.52-fract(ln*.5))+.6*smoothstep(.0,.03,fract(ln*.5)-.60)*smoothstep(.0,.03,.67-fract(ln*.5));
    float ed=exp(-pow((e-.022)/.010,2.));float sc=smoothstep(.80,.98,texture2D(uMask,vec2(p.x*.7+p.y*2.6,p.y*.05)).r)*.5;
    vec3 warm=vec3(1.,.70,.46)*(.35+.65*uA);vec3 c=rf*(F*1.15+.035)*uA*(1.-.6*fr);
    c+=warm*(dirt*.055+drip*.030+wipe*.020+sc*.012)+vec3(.50,.68,.92)*fr*.13+vec3(.55,.92,.86)*ed*.22*(.4+.6*uA)+vec3(.60,.80,.92)*gl*.017*(.5+.5*uA)*smoothstep(.0,.25,e);
    float al=clamp(.05+dirt*.40+drip*.12+fr*.34+wipe*.05,0.,.8);gl_FragColor=vec4(c,al);}`});}
