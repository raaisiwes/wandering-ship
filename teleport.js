// Телепорт: луч, искры, голограмма над площадкой, экран пульта и сам перелёт. Площадку строит telepad.js, планету собирает main.js (settle).
// Луч видят оба. Кто в этот миг стоит на той же площадке, летит вместе.
import * as THREE from 'three';import {SAFE,U} from './look.js';import {P,pub} from './play.js';import {PAD} from './telepad.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ez=x=>{x=cl(x);return x*x*(3-2*x);},GO=1.75;
const add=o=>({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,...o});
// столб света с бегущими полосами
const beamMat=c=>new THREE.ShaderMaterial(add({uniforms:{...U,k:{value:0},c:{value:new THREE.Color(c)}},vertexShader:SAFE+'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vN=nz(mat3(modelMatrix)*normal);vV=nz(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:SAFE+'varying vec2 vU;varying vec3 vN,vV;uniform float k,uTime;uniform vec3 c;float h(float n){return fract(sin(n*91.7)*4375.5);}void main(){float s=floor(vU.x*46.),f=fract(vU.x*46.),v=h(s);float ln=smoothstep(.5,.1,abs(f-.5))*step(.35,v)*smoothstep(.0,.25,fract(vU.y*.55-uTime*(.7+1.8*v)*(.4+k)+v*7.))*smoothstep(1.,.6,fract(vU.y*.55-uTime*(.7+1.8*v)*(.4+k)+v*7.));float e=pw(1.-abs(dot(nz(vN),nz(vV))),1.5);float up=smoothstep(1.02,.90,vU.y)*smoothstep(-.02,.05,vU.y);float y=step(vU.y,k*1.6);gl_FragColor=vec4(c*(ln*1.5+e*.55+.12)*up*y*k*1.5,1.);}'}));
// плоские кольца, которые поднимаются по столбу
const ringMat=c=>new THREE.MeshBasicMaterial(add({color:c}));
// голограмма: шарик с сеткой широт, у планеты синий, у корабля тёплый
const holoMat=(c,c2)=>new THREE.ShaderMaterial(add({uniforms:{...U,k:{value:1},c:{value:new THREE.Color(c)},c2:{value:new THREE.Color(c2)}},side:THREE.FrontSide,vertexShader:SAFE+'varying vec3 vO,vN,vV;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vN=nz(mat3(modelMatrix)*normal);vV=nz(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:SAFE+'varying vec3 vO,vN,vV;uniform float k,uTime;uniform vec3 c,c2;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 o=nz(vO);float e=pw(1.-abs(dot(nz(vN),nz(vV))),1.8),q=n(o*3.2)*.6+n(o*7.)*.4,ld=smoothstep(.50,.54,q),ln=smoothstep(.46,.5,abs(fract(vO.y*26.-uTime*.6)-.5));gl_FragColor=vec4((mix(c*.28,c2*.75,ld)*(.55+.45*ln)+c*e*1.3)*k,1.);}'}));
export class Teleport{
  constructor(ctx,o){Object.assign(this,{ctx,o,busy:false,k0:0,seen:new Map(),B:[]});this.ov=document.createElement('div');this.ov.id='beam';this.ov.append(document.createElement('b'));document.body.append(this.ov);
    this.pad(0,o.pad,o.con,o.world,'#54e0ff','#2a6cff');
    // чужой луч: [0 с корабля, 1 с планеты]
    P.hooks.x1=(d,m)=>{if(d!==0&&d!==1)return false;const w=m&&this.seen.get(m.id);if(w!==undefined&&ctx.now-w>1.5)this.ray(d,true);return true;};}
  // i: 0 корабль, 1 планета
  pad(i,q,con,world,c,c2){const g=new THREE.Group();g.position.set(q.p[0],q.p[1],q.p[2]);world.add(g);const h=PAD.top-PAD.y-.12;
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(.90,1.0,h,40,1,true).translate(0,h/2,0),beamMat(c)),in_=new THREE.Mesh(new THREE.CylinderGeometry(.34,.44,h,24,1,true).translate(0,h/2,0),beamMat('#e8fbff'));for(const m of[bm,in_]){m.renderOrder=22;m.visible=false;g.add(m);}
    const R=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.93,.016,6,40).rotateX(Math.PI/2),ringMat(c));m.renderOrder=22;m.visible=false;g.add(m);return m;});
    const ho=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.21,28,18),holoMat(i?'#ffb05a':'#3a8cff',i?'#ff5a8a':'#54e0ff'));ho.position.y=1.72;ho.add(b);const rg=new THREE.Mesh(new THREE.RingGeometry(.28,.35,40).rotateX(-1.25),new THREE.MeshBasicMaterial(add({color:i?'#ffb05a':'#5a7aff',opacity:.5})));ho.add(rg);b.renderOrder=rg.renderOrder=21;g.add(ho);
    this.B[i]={i,p:q.p,f:q.f,g,bm,in_,R,ho,b,rg,t:9,on:0};this.screen(i,con,world);
    this.o.poi({x:q.p[0],y:q.p[1],z:q.p[2],r:2.1,dot:-1,d:w=>Math.hypot(w.x-q.p[0],w.z-q.p[2])*.35,l:()=>(this.mate(i)?'Телепорт: вдвоём ':'Телепорт: ')+(i?'домой, на борт':'на планету «Синька»'),f:()=>this.go(i)});}
  screen(i,con,world){const c=document.createElement('canvas');c.width=384;c.height=200;const g=c.getContext('2d'),A=i?'#ffb45a':'#54e0ff';g.fillStyle='#04121a';g.fillRect(0,0,384,200);g.strokeStyle=A;g.globalAlpha=.18;for(let k=0;k<13;k++){g.beginPath();g.moveTo(k*32,0);g.lineTo(k*32,200);g.moveTo(0,k*32);g.lineTo(384,k*32);g.stroke();}g.globalAlpha=1;
    const q=g.createRadialGradient(74,78,8,92,100,64);if(i){q.addColorStop(0,'#ffd08a');q.addColorStop(1,'#a8432a');}else{q.addColorStop(0,'#7ac8ff');q.addColorStop(.6,'#2a5ad8');q.addColorStop(1,'#101f5a');}g.fillStyle=q;if(i){g.beginPath();g.moveTo(92,36);g.lineTo(126,120);g.lineTo(150,150);g.lineTo(34,150);g.lineTo(58,120);g.closePath();g.fill();g.fillStyle='#0a1c24';g.fillRect(80,74,24,14);}else{g.beginPath();g.arc(92,100,58,0,7);g.fill();g.strokeStyle='#8ae0ff';g.lineWidth=3;g.beginPath();g.ellipse(92,100,82,17,-.3,0,7);g.stroke();}
    g.fillStyle=A;g.font='700 34px Rubik,"Trebuchet MS",sans-serif';g.textAlign='left';g.fillText(i?'НА БОРТ':'СИНЬКА',186,74);g.font='500 19px Rubik,"Trebuchet MS",sans-serif';g.fillStyle='#d8f4ff';(i?['дом, кошка, бар','воздух: есть','луч: готов']:['бар «Выдох»','маски у выхода','луч: готов']).forEach((s,k)=>g.fillText(s,186,106+k*27));
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(.47,.245),new THREE.ShaderMaterial({uniforms:{...U,map:{value:t}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+'uniform sampler2D map;uniform float uTime;varying vec2 v;void main(){gl_FragColor=vec4(pw(texture2D(map,v).rgb,vec3(2.2))*(1.05+.12*sin(v.y*300.)+.35*smoothstep(.05,.0,abs(fract(v.y+uTime*.2)-.5))),1.);}'}));
    const M=new THREE.Matrix4();M.set(...con.m.slice(0,12),0,0,0,1);M.multiply(new THREE.Matrix4().makeTranslation(0,.93,0)).multiply(new THREE.Matrix4().makeRotationX(-.72)).multiply(new THREE.Matrix4().makeTranslation(0,.045,.0565));m.matrixAutoUpdate=false;m.matrix.copy(M);world.add(m);}
  on(i,p){const q=this.B[i];return q&&Math.abs(p[1]-q.p[1])<1&&Math.hypot(p[0]-q.p[0],p[2]-q.p[2])<1.25;}
  mate(i){return this.ctx.peers().find(m=>this.on(i,m.p));}
  // луч на площадке i; тот, кто на ней стоит, улетает, у площадки назначения луч загорается к прибытию
  ray(i,peer){const C=this.ctx,b=this.B[i],e=this.B[1-i],me=C.me;if(b){b.t=0;C.Snd.fx('tele',[b.p[0],1.4,b.p[2]],1.3);}if(e)e.t=-GO-.1;if(peer&&!this.busy&&this.o.free()&&this.on(i,[me.w.x,me.w.y,me.w.z]))this.fly(i);}
  go(i){if(this.busy)return;if(!this.o.free())return;const w=this.ctx.me.w,q=this.B[i];
    // с пульта или от края: сначала встать на площадку
    if(!this.on(i,[w.x,w.y,w.z])||Math.hypot(w.x-q.p[0],w.z-q.p[2])>.85){const s=this.mate(i)?.42:0;this.ctx.me.cut=true;Object.assign(w,{x:q.p[0]+s,y:q.p[1],z:q.p[2]+s,vx:0,vy:0,vz:0,ground:true});}
    pub('x1',i);this.ray(i);this.fly(i);}
  async fly(i){const C=this.ctx,O=this.o,me=C.me,w=me.w,from=this.B[i];this.busy=true;me.drink=null;const dx=cl(w.x-from.p[0],-.7,.7),dz=cl(w.z-from.p[2],-.7,.7),t0=C.now,wait=s=>new Promise(r=>{const f=()=>C.now-t0>=s?r():setTimeout(f,30);f();}),S=this.ov.style,tx=this.ov.firstChild;tx.textContent='';
    const ready=O.settle().then(p=>{if(!this.B[1])this.pad(1,p.pad,p.con,O.world2,'#ff6ab0','#ff3f96');return p;});ready.catch(()=>{});
    await wait(GO-.35);S.transition='opacity .34s ease-in';S.opacity=1;await wait(GO);const slow=setTimeout(()=>{tx.textContent='Настраиваю луч…';},500);
    try{await ready;}catch(e){console.error(e);clearTimeout(slow);S.transition='opacity .4s';S.opacity=0;this.busy=false;C.toast('Телепорт не отозвался. Проверьте интернет и попробуйте ещё раз');return;}
    clearTimeout(slow);tx.textContent='';const to=this.B[1-i],y=Math.atan2(-to.f[0],-to.f[2]);O.ferry(!i,[to.p[0]+dx,to.p[1],to.p[2]+dz,y]);to.t=0.9;await new Promise(r=>setTimeout(r,120));
    C.Snd.fx('arrive',null,.75);S.transition='opacity .75s ease-out';S.opacity=0;this.busy=false;C.toast(i?'Дома. Гайка уже соскучилась':'Планета «Синька». Маски висят у выхода');}
  update(dt,t){const C=this.ctx,A=this.o.away(),me=C.me;for(const m of C.peers())if(!this.seen.has(m.id))this.seen.set(m.id,t);
    if(!this.near&&me.on&&!A&&Math.hypot(me.w.x-this.B[0].p[0],me.w.z-this.B[0].p[2])<9&&me.w.y<2){this.near=1;this.o.land().catch(()=>{this.near=0;});}
    for(const b of this.B){if(!b||(b.i===1)!==A)continue;const far=Math.hypot(C.cam.position.x-b.p[0],C.cam.position.z-b.p[2])>30;b.t+=dt;const k=b.t<0?0:b.t<GO?ez(b.t/GO)*1.0:Math.max(0,1-(b.t-GO)/.9),on=k>.01&&!far;b.bm.visible=b.in_.visible=on;if(on){b.bm.material.uniforms.k.value=k;b.in_.material.uniforms.k.value=k*k;}
      b.R.forEach((m,j)=>{m.visible=on;if(on){const u=(t*(.35+k*.9)+j/3)%1;m.position.y=.05+u*2.45;m.scale.setScalar(1-.10*u);m.material.opacity=k*Math.sin(u*Math.PI);}});
      const st=me.on&&this.on(b.i,[me.w.x,me.w.y,me.w.z])||this.mate(b.i)?0:1;b.on+=(st-b.on)*Math.min(1,dt*5);b.ho.visible=!far&&b.on>.02;b.ho.scale.setScalar(.6+.4*b.on);b.ho.position.y=1.72+.04*Math.sin(t*1.3);b.b.rotation.y=t*.5;b.rg.rotation.y=t*.2;b.b.material.uniforms.k.value=b.on;b.rg.material.opacity=.5*b.on;}
    if(this.busy&&!C.calm){const b=this.B[A?1:0],u=cl(b.t/GO);C.cam.position.y+=Math.sin(t*61)*.006*u;C.cam.position.x+=Math.sin(t*53)*.005*u;}}
}
