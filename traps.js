// Опасности арены. Середина проваливается в лаву: листы проседают, дальше там кипит озеро. По дорожкам от ворот ездят пилы. Последний босс огромный и встаёт прямо из лавы.
// Всё считается из фазы боя и общих часов, поэтому у обоих игроков одинаково и ничего не надо пересылать. Урон себе каждый считает сам, роботам хозяин боя.
import * as THREE from 'three';import {SAFE,U} from './look.js';import {PX,PZ} from './pit.js';import {kind} from './foes.js';
const PI=Math.PI,H=PI/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=x=>{x=cl(x);return x*x*(3-2*x);},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(1,1,1);
export const LR=4.0,BIG=1.9;const SAW=1.02,DROP=4; // радиус озера, рост последнего босса, радиус пилы, сколько секунд листы проседают
const NOISE=`float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){return .55*n2(p)+.28*n2(p*2.1+3.)+.17*n2(p*4.4+7.);}`;
export class Traps{
  constructor(c,a){Object.assign(this,{c,a,k:0,on:false,warn:0,s:0,son:false,t0:0,bt:0,st:0});const C=c.ctx,w=a.world,g=this.g=new THREE.Group();g.visible=false;w.add(g);
    const vs='varying vec2 vP;varying vec3 vW;void main(){vP=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
    // озеро: тёмная корка плывёт, в трещинах жар; дно будто ниже пола
    this.lava=new THREE.Mesh(new THREE.CircleGeometry(LR,56).rotateX(-H),new THREE.ShaderMaterial({transparent:true,depthWrite:true,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-40,uniforms:{uTime:U.uTime,k:{value:0}},vertexShader:vs,fragmentShader:SAFE+`varying vec2 vP;varying vec3 vW;uniform float uTime,k;${NOISE}void main(){float r=length(vP)/${LR.toFixed(1)};vec3 v=nz(vW-cameraPosition);vec2 p=vP+v.xz/max(.25,-v.y)*.55*smoothstep(1.,.90,r);float t=uTime*.16;
      vec2 q=vec2(fb(p*.55+vec2(t,-t*.7)),fb(p*.55+vec2(-t*.8,t)+5.));float a=fb(p*.95+q*2.2+t*.5),e=abs(a-.5)*2.,hot=smoothstep(.30,.02,e),b=smoothstep(.62,.80,fb(p*1.6-q*1.5-t*1.4));float pulse=.85+.15*sin(uTime*2.2+a*9.);
      vec3 c=mix(vec3(.085,.030,.022),vec3(.42,.07,.018),smoothstep(.75,.15,e));c=mix(c,vec3(2.3,.62,.08),hot*pulse);c=mix(c,vec3(3.0,1.5,.32),max(hot*hot*.55,b*.75));c*=mix(.35,1.,k);
      // край: обугленная стенка ямы
      float d=smoothstep(.90,1.,r);c=mix(c,vec3(.05,.035,.035)+vec3(.9,.22,.04)*pw(1.-d,2.)*.6,smoothstep(.90,.93,r));gl_FragColor=vec4(c,1.);}`}));
    this.lava.position.set(PX,.08,PZ);this.lava.renderOrder=2.9; // поверх наклеек на полу
    g.add(this.lava);
    // жар вокруг и столб марева
    const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
    this.glow=new THREE.Mesh(new THREE.RingGeometry(LR,LR+5.5,56,1).rotateX(-H),new THREE.ShaderMaterial({...add,uniforms:{uTime:U.uTime,k:{value:0}},vertexShader:vs,fragmentShader:SAFE+`varying vec2 vP;uniform float uTime,k;void main(){float r=(length(vP)-${LR.toFixed(1)})/5.5;gl_FragColor=vec4(vec3(.95,.25,.05)*pw(1.-clamp(r,0.,1.),3.)*(.40+.05*sin(uTime*2.2)+.04*sin(uTime*5.1))*k,1.);}`}));this.glow.position.set(PX,.075,PZ);this.glow.renderOrder=3;g.add(this.glow);
    this.haze=new THREE.Mesh(new THREE.CylinderGeometry(LR*1.02,LR*.97,2.6,40,1,true),new THREE.ShaderMaterial({...add,side:THREE.DoubleSide,uniforms:{uTime:U.uTime,k:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+`varying vec2 vU;uniform float uTime,k;${NOISE}void main(){float a=vU.x*6.2831853,n=fb(vec2(cos(a),sin(a))*4.+vec2(0.,-uTime*.9-vU.y*2.2));gl_FragColor=vec4(vec3(1.,.30,.06)*pw(1.-vU.y,2.4)*smoothstep(.30,.75,n)*.42*k,1.);}`}));this.haze.position.set(PX,1.36,PZ);this.haze.renderOrder=22;g.add(this.haze);
    this.rim=new THREE.Group();for(const m of C.inst('arim',6,this.rim)){for(let i=0;i<6;i++){M.makeRotationY(i*PI/3).setPosition(PX,0,PZ);m.setMatrixAt(i,M);}m.instanceMatrix.needsUpdate=true;}g.add(this.rim);
    this.hat=C.inst('ahat',6,g);this.sl=C.inst('aslot',4,g);this.sw=C.inst('asaw',4,g);for(const m of this.sl){for(let i=0;i<4;i++){M.makeRotationY(i*H).setPosition(PX,0,PZ);m.setMatrixAt(i,M);}m.instanceMatrix.needsUpdate=true;}this.reset();}
  reset(){this.k=this.s=0;this.on=this.son=false;this.t0=this.st=0;this.g.visible=false;this.hot=false;this.c.nav=null;this.p=null;}
  // чего хочет бой: [озеро, пилы]
  want(){const c=this.c;if(c.ph===0||c.ph>2)return c.ph>2?[this.on,false]:[false,false];if(c.md){const e=300-c.tl;return[e>35&&(e-35)%60<38,e>15];}return[c.wave>=3,c.ph===1&&c.wave>=2];}
  // где пила i: расстояние от середины и куда едет
  saw(i,T){const w=.62+.05*i,f=T*w+i*1.7;return[10.3+4.7*Math.sin(f),Math.cos(f)*4.7*w];}
  at(i,r){const a=i*H;return[PX-Math.sin(a)*r,PZ-Math.cos(a)*r];}
  update(dt,t){const c=this.c,C=c.ctx,w=C.me.w,[L,Z]=this.want(),T=Date.now()/1000%86400;
    if(L!==this.on){this.on=L;this.t0=0;if(L){C.Snd.fx('siren',null,.6);c.hud.say('Пол горит!','Середина арены проваливается в лаву',2.6);}else if(c.ph<3)C.Snd.fx('slide',[PX,0,PZ],1);}
    if(Z!==this.son){this.son=Z;if(Z&&!(L&&this.t0<1)){c.hud.say('Пилы!','Они ездят по дорожкам от ворот',2.2);}if(Z)for(let i=0;i<4;i++)C.Snd.fx('slide',[...this.at(i,8).slice(0,1),.5,this.at(i,8)[1]],.8);}
    this.t0+=dt;const was=this.k;this.k=cl(this.k+(this.on?dt:-dt)/DROP);this.s=cl(this.s+(this.son?dt:-dt)/1.1);this.g.visible=this.k>0||this.s>0;const hot=this.k>.72;if(hot!==this.hot){this.hot=hot;c.nav=null;c.ff&&c.ff.clear();if(hot){c.quake=1.8;C.Snd.fx('slam',null,1);c.burst(PX,.3,PZ,40,['#ff8a3a','#ffd25a','#ff4a1a'],7);}}
    if(this.on&&this.k<.72)c.quake=Math.max(c.quake||0,.35);if(!this.g.visible)return;
    const v=this.k>0;this.lava.visible=this.glow.visible=this.haze.visible=this.rim.visible=v;const k=sm((this.k-.1)/.8);for(const m of[this.lava,this.glow,this.haze])m.material.uniforms.k.value=k;
    // листы: дрожат, накреняются к середине и уходят в лаву
    for(const m of this.hat){m.visible=v&&this.k<1;if(m.visible)for(let i=0;i<6;i++){const q=sm(this.k*1.5-.34-i*.05),j=this.on&&q<1?.012*Math.sin(t*47+i*9):0;E.set(0,i*PI/3,0);Q.setFromEuler(E);M.compose(V.set(PX,.0,PZ),Q,S);M.multiply(MM.makeTranslation(0,.13-q*1.15+j,-LR)).multiply(MR.makeRotationX(q*.42)).multiply(MM.makeTranslation(0,0,LR));m.setMatrixAt(i,M);}m.instanceMatrix.needsUpdate=true;}
    // пилы
    const sv=this.s>0,sy=sm(this.s);for(const m of this.sl)m.visible=sv;for(const m of this.sw){m.visible=sv;if(sv){for(let i=0;i<4;i++){const[r,d]=this.saw(i,T),[x,z]=this.at(i,r);E.set(t*13*(d>0?-1:1),i*H,0,'YXZ');Q.setFromEuler(E);M.compose(V.set(x,-SAW+sy*(SAW+.12),z),Q,S);m.setMatrixAt(i,M);}m.instanceMatrix.needsUpdate=true;}}
    if(sv){this.st-=dt;if(this.st<0){this.st=.55;let b=null,bd=7;for(let i=0;i<4;i++){const[x,z]=this.at(i,this.saw(i,T)[0]),d=Math.hypot(x-w.x,z-w.z);if(d<bd){bd=d;b=[x,.5,z];}}if(b)C.Snd.fx('sizz',b,.5);}
      if(Math.random()<dt*(C.low?5:14)){const i=Math.floor(Math.random()*4),[x,z]=this.at(i,this.saw(i,T)[0]);c.burst(x,.12,z,1,['#ffd25a','#ffb03a'],2.6);}}
    if(k>.6&&Math.random()<dt*(C.low?3:8)){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*LR*.85;c.burst(PX+Math.sin(a)*r,.15,PZ+Math.cos(a)*r,C.low?1:3,['#ff8a2a','#ffd25a','#ff4a1a'],3.4);}
    this.bt-=dt;if(c.held||c.busy||c.dn===2)return;
    // я: лава подбрасывает наружу и жжёт, пила отбрасывает
    {const dx=w.x-PX,dz=w.z-PZ,d=Math.hypot(dx,dz)||.01;if(this.hot&&d<LR-.12&&w.y<.22){const a=d>.3?[dx/d,dz/d]:[Math.sin(t),Math.cos(t)];if(c.dn){w.x+=a[0]*3*dt;w.z+=a[1]*3*dt;}else if(this.bt<=0){this.bt=.45;c.hurt(c.md?24:17,PX,PZ);w.vy=7.2;w.y=.24;w.ground=false;w.vx=a[0]*8.5;w.vz=a[1]*8.5;C.Snd.fx('sizz',null,1.2);c.burst(w.x,.2,w.z,12,['#ff8a2a','#ffd25a','#ff4a1a'],5);}}
     if(this.s>.8&&this.bt<=0&&!c.dn&&w.y<.85)for(let i=0;i<4;i++){const[r,sd]=this.saw(i,T),[x,z]=this.at(i,r),a=i*H,ox=w.x-x,oz=w.z-z,u=ox*-Math.sin(a)+oz*-Math.cos(a),n=ox*Math.cos(a)-oz*Math.sin(a);if(Math.abs(u)<SAW+.1&&Math.abs(n)<.36){const g=n<0?-1:1;this.bt=.6;c.hurt(c.md?30:20,x,z);w.vx=Math.cos(a)*g*7.5;w.vz=-Math.sin(a)*g*7.5;w.vy=3.6;w.ground=false;C.Snd.fx('wreck',null,.9);c.burst(x,.7,z,10,['#ffd25a','#ffb03a'],4);void sd;break;}}}
    if(!c.host||this.s<.8)return;
    // роботы под пилу тоже попадают: на этом можно сыграть
    for(let i=0;i<4;i++){const[x,z]=this.at(i,this.saw(i,T)[0]);if(c.md){for(const b of c.T.B.values())if(b.dn<=0&&!b.cap&&b.y<.8&&Math.hypot(b.x-x,b.z-z)<.8&&t>(b.sw||0)){b.sw=t+.8;c.T.wound(b,26,'');}}else for(const e of[...c.E.values()]){const K=kind(e.k);if(!K.boss&&!K.fly&&e.s!==1&&Math.hypot(e.x-x,e.z-z)<.55+K.r&&t>(e.sw||0)){e.sw=t+.7;e.f=.8;c.wound(e,55);}}}}
  // роботы обходят озеро по краю
  keep(e,R){if(!this.hot||e.big)return false;const dx=e.x-PX,dz=e.z-PZ,d=Math.hypot(dx,dz)||.01,L=LR+R+.1;if(d>=L)return false;e.x=PX+dx/d*L;e.z=PZ+dz/d*L;return true;}
  // пересекает ли прямая дорога озеро
  cross(x,z,X,Z){if(!this.hot)return false;const a=X-x,b=Z-z,l=a*a+b*b||1,k=cl(((PX-x)*a+(PZ-z)*b)/l);return Math.hypot(x+a*k-PX,z+b*k-PZ)<LR+.35;}
}
const MM=new THREE.Matrix4(),MR=new THREE.Matrix4();
