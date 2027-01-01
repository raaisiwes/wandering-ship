// Оружие в руках вне арены: на корабле и на планете. Правая кнопка мыши: прицел, левая при этом стреляет холостыми, X: убрать. Поза рук та же, что в бою (combat.js).
import * as THREE from 'three';import {GUNS} from './guns.js';import {GunAnim} from './gunanim.js';import {Combat,grab} from './combat.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,PI=Math.PI,$=i=>document.getElementById(i),D=new THREE.Vector3(),O=new THREE.Vector3(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),C0=new THREE.Color();
const look=(yaw,pitch)=>{const c=Math.cos(pitch);return[-Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c];};
export class Hands{
  constructor(ctx){Object.assign(this,{ctx,on:false,zoom:false,hold:false,trig:false,ads:0,kick:0,rec:0,rn:0,flash:0,spin:0,draw:0,low:0,cd:0,rl:0,sn:0,ss:0,turn:0,aim:[0,1.5,-5],ammo:GUNS.map(g=>g.mag),ar:{an:new GunAnim()},mv:{tuck:0,duck:0,pt:9,cr:0,cp:0,reachOf:()=>0},pwr:{hand(){}},fp:[.128,-.170,.385,.38,-.55],pf:new Map(),vm:null,friendly:false,fx:[0,0]});
    this.out=ctx.LS.get('gunOut',1)!==0;const w=document.createElement('div');w.id='aim';w.hidden=true;this.cross=document.createElement('div');this.cross.className='cross';w.append(this.cross);this.box=w;$('touch').before(w);
    // следы выстрелов и искры
    const g=new THREE.CylinderGeometry(.006,.006,1,5,1,true).rotateX(PI/2).translate(0,0,.5);this.beams=[...Array(5)].map(()=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;m.frustumCulled=false;m.userData.t=9;ctx.world.parent.add(m);return m;});
    this.sp=new THREE.InstancedMesh(new THREE.BoxGeometry(.014,.014,.014),new THREE.MeshBasicMaterial(),48);this.sp.frustumCulled=false;this.sp.visible=false;this.sb=[...Array(48)].map(()=>({t:9}));this.si=0;for(let i=0;i<48;i++)this.sp.setColorAt(i,C0.set('#ffb35a'));ctx.world.parent.add(this.sp);this.bi=0;}
  G(){return GUNS[this.ctx.combat.arms.cur]||GUNS[0];}
  toggle(){this.out=!this.out;this.ctx.LS.set('gunOut',this.out?1:0);this.zoom=this.hold=false;this.ctx.toast(this.out?this.G().n+' в руках':this.ctx.TOUCH?'Оружие убрано. Вернуть: меню, настройки':'Оружие убрано. Достать: X');this.ctx.Snd.fx('reload',null,.6);}
  // сменить пушку из тех, что взяты с собой
  swap(i){const a=this.ctx.combat.arms;if(i<0||i===a.cur||!a.sl.includes(i))return;a.cur=i;a.save();this.rl=0;this.draw=1;this.ctx.Snd.fx('reload',null,.7);this.ctx.toast(GUNS[i].n);}
  wheel(s){const a=this.ctx.combat.arms,L=a.sl,j=Math.max(0,L.indexOf(a.cur));for(let i=1;i<5;i++){const g=L[(j+s*i+20)%5];if(g>=0&&g!==a.cur){this.swap(g);return;}}}
  key(c){const n=/^Digit([1-5])$/.exec(c);if(n&&this.on){this.swap(this.ctx.combat.arms.sl[n[1]-1]);return true;}return false;}
  mouse(b,d){if(b===2)this.zoom=d&&this.on;if(b===0){if(d&&!this.aiming)return;this.hold=d;if(d)this.trig=true;}if(!d&&b===2)this.hold=false;}
  get aiming(){return this.on&&this.zoom;}
  off(){this.zoom=this.hold=false;}
  sens(){return this.on?1-.52*this.ads*(this.G().zoom+.25):1;}
  zoomK(){return 1-this.G().zoom*this.ads;}
  // луч до пола, стены или мебели
  ray(o,d,max=45){const w=this.ctx.me.w;let t=max;for(const b of w.C){const x=o[0]-b.x,z=o[2]-b.z;if(x*x+z*z>(t+b.r)*(t+b.r))continue;const u=x*b.c+z*b.s,v=-x*b.s+z*b.c,p=d[0]*b.c+d[2]*b.s,q=-d[0]*b.s+d[2]*b.c;let a=0,e=t;const sl=(f,g,l,h)=>{if(Math.abs(g)<1e-9)return f>=l&&f<=h;let i=(l-f)/g,j=(h-f)/g;if(i>j)[i,j]=[j,i];a=Math.max(a,i);e=Math.min(e,j);return a<=e;};if(sl(u,p,-b.hx,b.hx)&&sl(v,q,-b.hz,b.hz)&&sl(o[1],d[1],b.y0,b.y1)&&a>.001&&a<t)t=a;}
    if(d[1]<-.01){const gy=(x,z)=>w.all?w.gnd(x,z):w.groundY(x,z);for(let s=.4,p=0;s<t+.4;p=s,s+=.4){const k=Math.min(s,t);if(o[1]+d[1]*k<gy(o[0]+d[0]*k,o[2]+d[2]*k)){let a=p,b=k;for(let i=0;i<6;i++){const m=(a+b)/2;o[1]+d[1]*m<gy(o[0]+d[0]*m,o[2]+d[2]*m)?b=m:a=m;}t=b;break;}}}return t;}
  // на линии огня свой: жители, второй игрок, кошка. В них не стреляем
  own(o,d,t){for(const[x,y,z,h]of this.ctx.people()){const X=x-o[0],Z=z-o[2],l=Math.hypot(d[0],d[2])||1e-6,u=(X*d[0]+Z*d[2])/l;if(u<.05||u/l>t+.5||Math.abs(X*d[2]-Z*d[0])/l>.42)continue;const Y=o[1]+d[1]/l*u;if(Y>y-.15&&Y<y+h+.2)return true;}return false;}
  // готовы ли руки: не сидит, ничего не держит, не обнимается, не на лестнице
  free(){const C=this.ctx,me=C.me,c=C.combat;return this.out&&me.on&&!c.on&&!c.busy&&C.handsFree();}
  update(dt,t){const C=this.ctx,me=C.me,was=this.on;this.on=this.free();if(this.on&&!was){this.draw=1;if(!this.told&&me.on){this.told=1;if(C.LS.get('gunTip',0)<2){C.LS.set('gunTip',C.LS.get('gunTip',0)+1);setTimeout(()=>C.toast(C.TOUCH?'Кнопка «Прицел»: прицелиться и стрелять':'Правая кнопка мыши: прицелиться, левая: выстрелить, X: убрать оружие'),3600);}}}if(!this.on)this.off();
    const g=this.G(),i=GUNS.indexOf(g),e=k=>1-Math.exp(-dt*k);this.cd-=dt;if(this.rl>0&&(this.rl-=dt)<=0)this.ammo[i]=g.mag;
    this.ads+=((this.zoom&&this.rl<=0?1:0)-this.ads)*e(13);this.rn+=((me.run&&!this.zoom?1:0)-this.rn)*e(8);this.draw=Math.max(0,this.draw-dt*3.2);
    if(this.on&&this.hold&&this.cd<=0&&this.rl<=0&&this.ads>.6&&(this.trig||g.rate>3)){this.trig=false;this.fire(g,i);}
    this.rec*=Math.exp(-dt*7);this.kick=Math.max(0,this.kick-dt*(g.kd||(g.kick>1.5?4.5:8)));this.flash-=dt;this.spn=(this.spn||0)+dt*30*(i===6&&this.hold?1:0);
    const f=C.self(),u=f&&f.hero&&f.hero.props.R&&f.hero.props.R.userData;if(this.on&&u&&u.P)this.ar.an.run(u,{k:this.kick,r:this.rl>0?cl(1-this.rl/this.rT,.01,.99):0,am:this.ammo[i],mag:g.mag,sn:this.ss,tr:this.hold?1:0,heat:0,spin:this.spn,sp:0,chg:0,t},dt,g.lz);else{this.ar.an.w=0;this.ar.an.h=null;}
    this.arm();const sh=this.on&&this.ads>.3,x=this.cross;if(this.box.hidden===sh)this.box.hidden=!sh;if(sh){x.classList.toggle('us',this.friendly);}
    const ph=C.TOUCH&&this.on,b=$('bAim'),q=$('bFire');if(b.hidden===ph)b.hidden=!ph;b.setAttribute('aria-pressed',this.zoom);if(q.hidden===this.aiming)q.hidden=!this.aiming;if($('bWave').hidden!==this.aiming)$('bWave').hidden=this.aiming;
    for(const m of this.beams){const q=m.userData;if((q.t+=dt)>.14)m.visible=false;else m.material.opacity=1-q.t/.14;}
    let n=0;for(const b of this.sb){if((b.t+=dt)>.5)continue;b.b-=9*dt;b.x+=b.a*dt;b.y+=b.b*dt;b.z+=b.c*dt;M.compose(O.set(b.x,b.y,b.z),Q,S.setScalar(1-b.t*1.8));this.sp.setMatrixAt(n++,M);}this.sp.visible=n>0;this.sp.count=n;if(n)this.sp.instanceMatrix.needsUpdate=true;}
  // взгляд: отдача и точка, куда смотрит крестик
  view(cam,dt){if(!this.on)return;cam.rotation.x=cl(cam.rotation.x+this.rec,-1.54,1.54);cam.updateMatrixWorld();this.true_(cam);D.set(0,0,-1).applyQuaternion(cam.quaternion);const o=[cam.position.x,cam.position.y,cam.position.z],d=[D.x,D.y,D.z],h=this.ads>.05||this.hold?this.ray(o,d):8;this.friendly=this.ads>.3&&this.own(o,d,h);const k=Math.min(1,dt*18);for(let i=0;i<3;i++)this.aim[i]+=(o[i]+d[i]*Math.max(1.2,h)-this.aim[i])*k;if(Math.hypot(this.aim[0]-o[0],this.aim[2]-o[2])>60)this.aim=o.map((v,i)=>v+d[i]*6);}
  // мушка ровно под крестиком: смотрим, куда пришлось оружие, и понемногу поправляем руку
  true_(cam){const f=this.ctx.self(),p=f&&f.hero&&f.hero.props.R,u=p&&p.userData;if(!u||!u.muz||this.ads<.6||this.ctx.me.third||this.rl>0||this.kick>.05)return;p.updateWorldMatrix(true,false);O.set(0,u.sight+.003,0).applyMatrix4(p.matrixWorld);cam.worldToLocal(O);if(O.z>-.1)return;this.fx[0]=cl(this.fx[0]-O.x*.15,-.06,.06);this.fx[1]=cl(this.fx[1]-(O.y+.012)*.15,-.06,.06);}
  reload(g){this.rl=this.rT=g.rel*(g.one?1.6:1);const r='r_'+g.k,s=this.ctx.Snd;s.fx(s.has&&s.has(r)?r:'reload',null,.8);}
  fire(g,i){const C=this.ctx;if(this.friendly){this.cd=.4;C.Snd.fx('dry',null,.7);C.toast('В своих не стреляем');return;}if(this.ammo[i]<1){this.reload(g);return;}this.ammo[i]=Math.max(0,this.ammo[i]-(g.use||1));this.cd=1/g.rate;this.kick=1;this.rec+=.009*g.kick;this.flash=.05;this.spin=Math.random()*6;this.ss++;this.sn=(this.sn+1)%1e6;C.Snd.fx(g.fx,null,.75);
    const c=C.cam,o=[c.position.x,c.position.y,c.position.z],from=this.muz(C.self());for(let p=0;p<Math.min(5,g.pel);p++){const s=g.pel>1?.05:0;D.set((Math.random()-.5)*s,(Math.random()-.5)*s,-1).applyQuaternion(c.quaternion).normalize();const d=[D.x,D.y,D.z],h=this.ray(o,d);this.trace(from,o.map((v,i)=>v+d[i]*h),g,h<44);}if(this.ammo[i]<1)this.rlq=setTimeout(()=>{if(this.ammo[i]<1&&this.rl<=0&&this.G()===g)this.reload(g);},320);}
  muz(f){const p=f&&f.hero&&f.hero.props.R;if(p&&p.userData.muz){p.updateWorldMatrix(true,false);return O.copy(p.userData.muz).applyMatrix4(p.matrixWorld).toArray();}if(f&&f!==this.ctx.self())return[f.S.x-Math.sin(f.S.yaw)*.6,f.S.y+1.3,f.S.z-Math.cos(f.S.yaw)*.6];return O.set(.14,-.12,-.7).applyQuaternion(this.ctx.cam.quaternion).add(this.ctx.cam.position).toArray();}
  trace(a,b,g,hit){const m=this.beams[this.bi=(this.bi+1)%5];m.visible=true;m.userData.t=0;m.position.set(...a);m.lookAt(...b);m.scale.set(1,1,Math.max(.05,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])));m.material.color.set(g.c).multiplyScalar(1.5);if(!hit)return;const n=g.pel>1?3:7;for(let i=0;i<n;i++){const q=this.sb[this.si=(this.si+1)%48],r=Math.random()*2*PI,v=.5+Math.random()*1.8;Object.assign(q,{t:Math.random()*.15,x:b[0],y:b[1],z:b[2],a:Math.cos(r)*v,b:.8+Math.random()*2,c:Math.sin(r)*v});}if(this.ctx.puff)this.ctx.puff(b);}
  // скафандр: рук не видно, показываем одно оружие перед камерой
  arm(){const on=this.on&&!this.ctx.me.third&&!(this.ctx.self()&&this.ctx.self().hero);if(!on&&!this.vm)return;const w=this.on;this.on=on;Combat.prototype.arm.call(this);this.on=w;}
  // своё тело. Из глаз: обе руки на оружии, как в бою; со стороны: как у второго игрока
  self(t,dt){const r=Combat.prototype.self.call(this,t,dt),m=r.m;r.gun=1;r.m=(g,root,yaw)=>{const h=this.ctx.self().hero;if(g)return m((r,u,f,k)=>g(r+this.fx[0]*this.ads,u+this.fx[1]*this.ads,f,k),root,yaw);const o=h&&h.props.R,u=o&&o.userData;if(u&&u.flash){u.flash.visible=this.flash>0;if(u.stock)u.stock.visible=true;}return{d:{k:this.G().k},a:this.pose(this.G(),this.ctx.me.pitch,this.ads,this.rn,this.kick,this.ar.an)};};return r;}
  // вид со стороны: ствол опущен наискосок, на бегу прижат к груди, при прицеливании у плеча
  pose(g,pt,a,rn,k,an){const s=Math.sin(pt+k*.16),c=Math.cos(pt+k*.16),q=1-a,w=an.w*q,mix=(x,y)=>x*q+y*a,bob=.008*Math.sin(this.ctx.now*1.7)*q;return{k:'use',lean:mix(.04,.10)+.05*rn*q,tw:mix(.04,.10),hp:-pt*.4,...grab([mix(-.11,-.07),mix(1.12+.08*rn+.05*w,1.34+s*.4)+bob,mix(.27,.12+c*.36)-k*.05],[mix(.42+.25*rn,.05),mix(-.62+.45*rn+.5*w,s)+k*.07,mix(.66,c)],g.lz,0,-.5*w*an.g[3],an.h)};}
  // ── второй игрок: m.gn = [пушка, целится, номер выстрела, перезарядка] ──
  wire(){return this.on?[GUNS.indexOf(this.G()),this.ads>.5?1:0,this.sn,this.rl>0?1:0]:0;}
  static valid(v){return Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)&&v[0]>=0&&v[0]<GUNS.length?[v[0]|0,v[1]?1:0,v[2],v[3]?1:0]:null;}
  peer(m,f,dt){let e=this.pf.get(m.id);if(!e||e.f!==f)this.pf.set(m.id,e={f,a:0,rn:0,k:0,fl:0,sn:m.gn[2],rt:0,ss:0,an:new GunAnim()});const[i,ai,sn,rl]=m.gn,g=GUNS[i],q=1-Math.exp(-dt*9);e.a+=(ai-e.a)*q;e.rn+=((f.S.sp>2.9?1:0)-e.rn)*q;e.k=Math.max(0,e.k-dt*7);e.rt=rl?Math.min(.97,e.rt+dt/(g.rel*(g.one?1.6:1))):0;
    if(sn!==e.sn){e.sn=sn;e.k=1;e.ss++;e.fl=.05;const o=[m.p[0],m.p[1]+1.5,m.p[2]],d=look(m.r[0],m.r[1]);if(Math.hypot(o[0]-this.ctx.me.w.x,o[2]-this.ctx.me.w.z)<40){const h=this.ray(o,d);this.trace(this.muz(f),o.map((v,j)=>v+d[j]*h),g,h<44);}this.ctx.Snd.fx(g.fx,o,.5);}
    const p=f.hero&&f.hero.props.R,u=p&&p.userData;if(u&&u.flash){u.flash.visible=(e.fl-=dt)>0;if(u.stock)u.stock.visible=true;}if(u&&u.P)e.an.run(u,{k:e.k,r:e.rt,am:g.mag,mag:g.mag,sn:e.ss,tr:e.k>.5?1:0,heat:0,spin:0,sp:0,chg:0,t:this.ctx.now},dt,g.lz);else{e.an.w=0;e.an.h=null;}
    return{d:{k:g.k},a:this.pose(g,cl(m.r[1],-1.2,1.2),e.a,e.rn,e.k,e.an)};}
}
