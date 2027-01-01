// Спуск на арену: капсула висит в шлюзе корабля, пока собирается команда, потом падает сквозь облака и бьётся о песок.
// Всё считается от одного числа c (секунды): до 0 ждём, 0 сирена, REL сброс, HIT удар, OPEN стенки вылетают, FREE можно бежать. У двоих c общее, его задаёт отсчёт боя.
import * as THREE from 'three';import {SAFE,U} from './look.js';import {PX,PZ} from './pit.js';import {toyGeo} from './toys.js';import {prop} from './props.js';
const PI=Math.PI,H=PI/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},M=new THREE.Matrix4(),R=new THREE.Matrix4(),V=new THREE.Vector3();
export const REL=1.1,HIT=6.3,OPEN=6.75,FREE=7.1,LEN=8.2,GO=12.5,LAND=[0,11.6]; // LEN: за сколько до первой волны начинать
const TOP=235,FAR=330,SEATS=[[-.62,.42],[.62,.42],[-.62,-.55],[.62,-.55]];
const NOI=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb2(vec2 p){return .5*n2(p)+.27*n2(p*2.1+3.)+.15*n2(p*4.3+7.)+.08*n2(p*8.7+1.);}`;
export class Drop{
  constructor(ctx,A){Object.assign(this,{ctx,A,g:new THREE.Group(),c:null,own:false,side:1,duo:false});const w=A.world,u=A.sky.material.uniforms;w.add(this.g);
    this.cap=new THREE.Group();this.g.add(this.cap);this.cap.add(ctx.grp('capb'));this.pan=ctx.inst('capp',6,this.cap);
    // капсула второй команды падает навстречу, с другой стороны арены
    this.tw=new THREE.Group();this.tw.visible=false;this.g.add(this.tw);this.tw.add(ctx.grp('capb'));this.pan2=ctx.inst('capp',6,this.tw);
    // стёкла: полосы скорости, огонь от трения, туман облака
    this.gm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:U.uTime,v:{value:0},heat:{value:0},mist:{value:0},mc:{value:new THREE.Color('#cbbfd8')}},vertexShader:'varying vec2 vU;varying float vY;void main(){vU=uv;vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:SAFE+NOI+`uniform float uTime,v,heat,mist;uniform vec3 mc;varying vec2 vU;varying float vY;void main(){float x=vU.x*30.,l=step(.90,h1(vec2(floor(x*2.),3.)))*smoothstep(.5,.2,abs(fract(x*2.)-.5))*smoothstep(.55,1.,fract(vY*.22-uTime*(1.6+h1(vec2(floor(x*2.),9.)))));
      float f=fb2(vec2(x*.55,vY*1.2-uTime*7.)),e=heat*smoothstep(.95,-.1,vY/2.3)*1.15,q=smoothstep(.62-e*.55,.80-e*.45,f*(1.1-.25*vY/2.3));vec3 c=mix(vec3(1.9,.42,.10),vec3(2.4,1.5,.55),smoothstep(.55,.8,f+e*.2));float a=.035+l*v*.5+q*heat*.85;c=mix(vec3(1.),c,cl(q*heat*1.6,0.,1.));c=mix(c,mc,mist);gl_FragColor=vec4(c,max(a,mist*.93));}`.replace('cl(q*heat*1.6,0.,1.)','clamp(q*heat*1.6,0.,1.)')});
    {const gg=new THREE.CylinderGeometry(1.71,1.71,2.02,6,1,true,PI/6);gg.translate(0,1.40,0);const p=gg.attributes.position,uv=gg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,uv.getX(i),uv.getY(i));this.gl=new THREE.Mesh(gg,this.gm);this.gl.renderOrder=22;this.cap.add(this.gl);
     this.fl=new THREE.Mesh(new THREE.CircleGeometry(1.70,6,0).rotateX(-H).translate(0,.13,0),this.gm);this.fl.renderOrder=22;this.cap.add(this.fl);}
    // пламя снизу и струи
    const jet=(r,h)=>new THREE.Mesh(new THREE.CylinderGeometry(r,r*.25,h,14,1,true).translate(0,-h/2,0),this.jm);this.jm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uTime:U.uTime,k:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+NOI+'uniform float uTime,k;varying vec2 vU;void main(){float f=fb2(vec2(vU.x*9.,vU.y*2.6+uTime*9.)),a=smoothstep(.1,.9,vU.y)*k*smoothstep(.22,.6,f);gl_FragColor=vec4(mix(vec3(1.8,.5,.12),vec3(2.,1.8,1.5),vU.y*vU.y)*a,a);}'});
    this.jet=[1,3,5].map(i=>{const a=(i+.5)*PI/3,j=jet(.20,1.5);j.position.set(-Math.sin(a)*1.87,-.38,-Math.cos(a)*1.87);j.renderOrder=22;this.cap.add(j);return j;});
    {const m=prop('plush').children[0].material,t=this.toy=new THREE.Group(),q=new THREE.Mesh(toyGeo(4,true,1),m);q.scale.setScalar(.85);q.position.y=-.62;t.add(q);const s=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.36,5).translate(0,-.18,0),new THREE.MeshBasicMaterial({color:'#2a2226'}));t.add(s);t.position.set(0,2.62,-.95);this.cap.add(t);}
    // шлюз корабля
    this.bay=new THREE.Group();this.bay.add(ctx.grp('cbay'));this.bd=[0,1].map(i=>{const d=ctx.grp('cbd');d.rotation.y=i?PI:0;d.position.y=-.9;this.bay.add(d);return d;});this.g.add(this.bay);
    // земля планеты до горизонта, стена стадиона снаружи, облака
    const cp={p0:u.p0,p1:u.p1,p2:u.p2,at:u.at,uSd:u.uSd,sd:{value:ctx.A3||new THREE.Vector3(-.46,.6,.65)}};
    this.land=new THREE.Mesh(new THREE.RingGeometry(24,2600,72,1).rotateX(-H),new THREE.ShaderMaterial({depthWrite:false,defines:ctx.low?{LOW:1}:{},uniforms:cp,vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 p=projectionMatrix*viewMatrix*w;p.z=min(p.z,p.w*.99999);gl_Position=p;}',
      fragmentShader:SAFE+NOI+`uniform vec3 p0,p1,p2,at;uniform float uSd;varying vec3 vP;
      float ht(vec2 p){float r=fb2(p*.011+uSd),q=abs(fb2(p*.006+uSd*2.)-.5)*2.;return r*1.1+smoothstep(.0,.35,q)*.55+.18*fb2(p*.07);}
      float cr(vec2 p,float s){vec2 i=floor(p/s),f=fract(p/s)-.5;float r=h1(i+uSd),d=length(f-(vec2(h1(i+3.),h1(i+7.))-.5)*.4)/(.12+.22*r);return r>.45?smoothstep(1.,.72,d)-1.35*smoothstep(.92,.55,d):0.;}
      void main(){vec2 p=vP.xz-vec2(${PX}.,${PZ}.);float d=length(p),k=length(cameraPosition-vP);vec2 e=vec2(1.6+k*.006,0.);
#ifdef LOW
      float h=ht(p)+.22*cr(p,90.),l=.7+.3*smoothstep(.4,.9,h);
#else
      float h=ht(p)+.22*cr(p,90.)+.12*cr(p+31.,38.),hx=ht(p+e)+.22*cr(p+e,90.)+.12*cr(p+e+31.,38.),hz=ht(p+e.yx)+.22*cr(p+e.yx,90.)+.12*cr(p+e.yx+31.,38.);vec3 n=nz(vec3((h-hx)*9.,1.,(h-hz)*9.));float l=smoothstep(.30,.42,dot(n,nz(vec3(-.46,.6,.65))));
#endif

      vec3 c=mix(p0,p1,smoothstep(.62,.92,h));c=mix(c,p2,smoothstep(1.12,1.30,h));c*=.26+.78*l;float edge=smoothstep(.10,.0,abs(fract(h*4.)-.5));c*=1.-.35*edge*smoothstep(900.,120.,k);
      // посадочные дороги к стадиону и огни вдоль них
      float a=min(abs(p.x),abs(p.y));c=mix(c,vec3(.13,.12,.14),smoothstep(3.4,3.0,a)*step(d,260.));c+=vec3(1.6,.9,.35)*smoothstep(.55,.2,length(vec2(a-4.2,fract(max(abs(p.x),abs(p.y))/9.)*9.-4.5)))*step(d,250.);c=mix(c,vec3(.17,.15,.17),smoothstep(37.,36.,d));
      c=mix(c,at*.30+p2*.08,1.-exp(-k*.0011));gl_FragColor=vec4(c*1.15,1.);}`}));this.land.position.set(PX,-.6,PZ);this.land.frustumCulled=false;this.land.renderOrder=2.05;this.g.add(this.land);
    this.LY=ctx.low?[128]:[172,128,84];this.cl=this.LY.map((y,i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(900,40).rotateX(-H),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:U.uTime,uSd:u.uSd,at:u.at,s:{value:i*17+3},k:{value:1}},vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:SAFE+NOI+'uniform float uTime,uSd,s,k;uniform vec3 at;varying vec3 vP;void main(){vec2 p=vP.xz*.0125+s+uSd;float n=fb2(p+uTime*.01),m=fb2(p*2.7+n),a=smoothstep(.46,.60,n*.7+m*.36),b=smoothstep(.56,.72,n*.7+m*.36),d=length(vP-cameraPosition);gl_FragColor=vec4(mix(vec3(.42,.38,.50)+at*.10,vec3(.96,.90,.92),b)*.72,a*.86*smoothstep(3.,16.,abs(vP.y-cameraPosition.y))*smoothstep(700.,260.,d)*k);}'}));m.position.set(PX,y,PZ+60);m.renderOrder=20+i*.1;m.frustumCulled=false;this.g.add(m);return m;});
    this.pit=new THREE.Mesh(new THREE.CircleGeometry(3.3,40).rotateX(-H),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{k:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+NOI+'uniform float k;varying vec2 v;void main(){float a=atan(v.y,v.x),r=length(v),n=fb2(vec2(a*3.,2.))*1.5+.25*fb2(vec2(a*14.,r)),e=smoothstep(3.2,1.4,r+n*1.0),q=step(.8,fract(a*3.6+n*.4))*smoothstep(3.3,1.8,r);gl_FragColor=vec4(vec3(.06,.05,.06),k*clamp(e*.75+q*.35,0.,.82));}'}));this.pit.position.set(PX+LAND[0],.045,PZ+LAND[1]);this.pit.renderOrder=2.6;this.g.add(this.pit);this.pit2=this.pit.clone();this.g.add(this.pit2);
    {const c=document.createElement('canvas');c.width=64;c.height=192;const q=c.getContext('2d');q.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const k=i/45,x=32+Math.sin(i*2.3)*9*k,r=(1-k)*17+3,y=158-k*146,g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,${200-120*k|0},${110-90*k|0},${.34*(1-k)})`);g.addColorStop(1,'rgba(255,80,10,0)');q.fillStyle=g;q.fillRect(0,0,64,192);}const g=q.createRadialGradient(32,160,2,32,160,31);g.addColorStop(0,'rgba(255,244,210,1)');g.addColorStop(.35,'rgba(255,180,80,.75)');g.addColorStop(1,'rgba(255,90,20,0)');q.fillStyle=g;q.fillRect(0,128,64,64);
     const f=this.tf=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));f.center.set(.5,.167);f.position.y=.4;f.renderOrder=21.5;this.tw.add(f);}
    this.g.visible=false;}
  // где капсула в момент c
  at(c,s=this.side){const u=cl((c-REL)/(HIT-REL));if(c<REL)return[PX+LAND[0],TOP,PZ+(LAND[1]+FAR)*s];const a=cl(c-GO,0,9);if(a>0)return[PX+LAND[0]-a*a*a*.12*s,a*a*(2.2+a*1.3),PZ+(LAND[1]+a*a*a*.35)*s];return[PX+LAND[0],TOP*(1-Math.pow(u,1.8)),PZ+(LAND[1]+FAR*Math.pow(1-u,1.25))*s];}
  seat(r,c,d=this.side){const p=this.at(c,d),s=SEATS[((r|0)%4+4)%4];return[p[0]+s[0]*d,p[1]+.17,p[2]+s[1]*d];}
  start(c){this.c=c;this.own=true;this.fx={};this.lk=0;this.pp=null;this.g.visible=true;this.pit.material.uniforms.k.value=0;}
  get hold(){return this.own&&this.c!==null&&this.c<FREE;}
  stop(){this.c=null;this.own=false;this.g.visible=false;this.ctx.Snd.wind(0);this.fog(1);}
  fog(k){const u=this.ctx.fin;if(u)u.uFog.value.w=this.A.fog.w*k;}
  once(n,f){if(!this.fx[n]){this.fx[n]=1;f();}}
  // to: каким c должно быть по общему отсчёту (null: своё)
  update(dt,t,to,cb,rank){if(this.c===null)return;if(this.own&&to===null&&this.c<-.4)this.c=-.4;const C=this.ctx,me=C.me,w=me.w,S=C.Snd;this.c+=dt;if(to!==null&&this.own&&this.c<HIT){const e=to-this.c;if(Math.abs(e)>1.2)this.c=to;else this.c+=e*Math.min(1,dt*3);}if(to!==null&&to<0)this.c=to;const c=this.c,p=this.at(c),fall=c>REL&&c<HIT,u=cl((c-REL)/(HIT-REL));
    const sway=fall?Math.sin(t*2.1)*.05*sm(REL,REL+.6,c)*(1-sm(HIT-.5,HIT,c)):c<REL?Math.sin(t*1.3)*.008:0;const sd=this.side,yw=sd<0?PI:0;this.cap.position.set(...p);this.cap.rotation.set(fall?.05*Math.sin(t*1.7):0,yw,sway);
    // стенки: на петлях у пола; перед взлётом закрываются
    const o=sm(OPEN,OPEN+.38,c),b=o*(1+.10*Math.sin(cl((c-OPEN-.34)*9,0,9))*Math.exp(-cl(c-OPEN-.34,0,9)*6)),q=b*(1-sm(GO-1.1,GO-.2,c));for(let i=0;i<6;i++){M.makeRotationY(i*PI/3).multiply(R.makeTranslation(0,.10,-1.53)).multiply(R.makeRotationX(-q*1.66));for(const m of this.pan)m.setMatrixAt(i,M);if(this.duo)for(const m of this.pan2)m.setMatrixAt(i,M);}for(const m of this.pan)m.instanceMatrix.needsUpdate=true;
    {const v=this.duo&&c>REL;this.tw.visible=v;this.pit2.visible=this.duo&&c>HIT;if(v){for(const m of this.pan2)m.instanceMatrix.needsUpdate=true;this.tw.position.set(...this.at(c,-sd));this.tw.rotation.set(fall?.05*Math.sin(t*1.9):0,yw+PI,-sway);this.tf.visible=c<HIT;{const d=Math.min(9,1+Math.abs(this.tw.position.z-p[2])/34);this.tf.scale.set(5*d,15*d,1);this.tf.material.opacity=sm(REL+.3,REL+1.2,c)*(1-.75*sm(HIT-1.4,HIT-.7,c));}this.pit2.position.set(PX+LAND[0],.045,PZ-LAND[1]*sd);}this.pit.position.set(PX+LAND[0],.045,PZ+LAND[1]*sd);}
    this.gl.visible=q<.02;this.fl.visible=true;const mist=this.LY.reduce((s,y)=>Math.max(s,1-Math.abs(p[1]+1.4-y)/9),0),G=this.gm.uniforms;G.v.value=fall?sm(REL,REL+1,c):0;G.heat.value=fall?sm(REL+.5,REL+1.7,c)*(1-sm(HIT-2.6,HIT-1.5,c))*.72:0;G.mist.value=fall?sm(0,1,mist):0;
    const jk=fall?Math.max(this.duo?.8*sm(REL+.5,REL+1.5,c):0,sm(HIT-1.0,HIT-.6,c)):c>GO-.25?1:0;this.jm.uniforms.k.value=jk;for(const j of this.jet){j.visible=c>HIT-1&&jk>.01;j.scale.set(1,1+.2*Math.sin(t*41),1);}
    this.toy.rotation.set(fall?-.25+Math.sin(t*9)*.30:Math.sin(t*1.7)*.07,t*.3%6.28,fall?Math.sin(t*7.3)*.35:Math.sin(t*1.3)*.09);
    this.bay.visible=c<REL+3;this.bay.position.set(PX+LAND[0],TOP,PZ+(LAND[1]+FAR)*sd);this.bay.rotation.y=yw;const h=sm(REL-.55,REL-.05,c)*3.1;this.bd[0].position.x=h;this.bd[1].position.x=-h;
    const hi=C.cam.position.y>13;this.land.visible=hi;for(const m of this.cl)m.visible=hi&&c>REL-.6;this.pit.material.uniforms.k.value=c>HIT?1-sm(40,60,c):0;this.fog(1-.9*sm(16,70,C.cam.position.y));
    if(this.own){
      if(c>0)this.once('s',()=>S.fx('siren',null,1));if(c>REL-.55)this.once('d',()=>S.fx('slide',null,1.2));if(c>REL)this.once('r',()=>{S.fx('unlock',null,1);cb.q(.7);});
      if(c<HIT){S.wind(fall?1+4*Math.sin(u*2.6):0);if(fall)cb.q(.16+.22*G.heat.value);}
      if(c>HIT)this.once('h',()=>{S.wind(0);cb.hit(p);});if(c>OPEN)this.once('o',()=>cb.open(p));if(c>GO-.2&&c<GO+2)this.once('l',()=>S.fx('lift',[p[0],1,p[2]],1));
      if(this.hold){const s=this.seat(rank,c);Object.assign(w,{x:s[0],y:s[1],z:s[2],vx:0,vy:0,vz:0,ground:true});w.landed=0;me.cut=true;
        // взгляд сам опускается на арену, если игрок не крутит головой
        if(this.pp!==null&&Math.abs(me.pitch-this.pp)>.004)this.lk=1;if(!this.lk){const g=c<REL?-.02:c<HIT?-(this.duo?.40:.62)*sm(REL,REL+1.1,c)*(1-sm(HIT-.7,HIT,c)):0;me.pitch+=(g-me.pitch)*Math.min(1,dt*5);}this.pp=me.pitch;}}
    if(c>GO+6)this.stop();}
}
