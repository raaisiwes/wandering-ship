// Движение в бою: двойной прыжок, кувырок, рывок в воздухе, подкат, удар с высоты, удар рукой. Каждый двигает себя сам, остальным уходит короткое событие [номер, вид, x, y, z, a, b].
// Хозяин боя по этим событиям отбрасывает роботов, а соперник в бою команд толкает себя. Урон считается как у выстрелов: в combat.hit и teams.hit.
import {PX,PZ} from './pit.js';import {kind} from './foes.js';
const PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=x=>{x=cl(x);return x*x*(3-2*x);},r1=v=>Math.round(v*10);
import {RAM,WIND} from './powers.js';
export const ROLL=1,SLIDE=2,DASH=3,SLAM=4,PUNCH=5,LAND=6,HIT=7,HOP=8;
const T={1:.46,2:.85,3:.20,4:3,5:.12,[RAM]:.50,[WIND]:3},JUMP=4.5,JUMP2=5.1,FILL=1.7;
export class Moves{
  constructor(c){this.c=c;this.reset();}
  reset(){Object.assign(this,{ch:2,ct:0,air:1,air2:1,a:null,coy:0,jb:0,rb:0,pc:0,pt:9,ph:true,duck:0,tuck:0,cr:0,cp:0,fk:0,ix:0,iz:0,ev:[],n:0,was:new Set(),st:0,jh:false});const w=this.c.ctx.me&&this.c.ctx.me.w;if(w){w.drive=null;w.airk=0;}}
  // сила ударов растёт вместе с роботами; в бою команд у всех одинаковая
  get pow(){const c=this.c;return c.md?1:1+.11*c.lv;}
  get w(){return this.c.ctx.me.w;}
  tell(k,x,y,z,a=0,b=0,...more){this.ev.push({t:this.c.ctx.now,a:[++this.n,k,r1(x-PX),r1(y),r1(z-PZ),Math.round(a),Math.round(b),...more]});if(this.ev.length>8)this.ev.shift();}
  wire(){const t=this.c.ctx.now,L=this.ev.filter(q=>t-q.t<1.3).map(q=>q.a);return L.length?L:null;}
  high(){const w=this.w;return w.y-w.floor(w.x,w.z,w.y);}
  snd(k,v=1){this.c.ctx.Snd.fx(k,null,v);}
  jolt(...a){const C=this.c.ctx;C.feel&&!C.calm&&C.feel.jolt(...a);}
  // ── каждый кадр перед шагом: получает желаемое направление в мире, отдаёт его же, а прыжки и рывки делает сам ──
  step(dt,x,z,jump){const c=this.c,w=this.w,me=c.ctx.me;this.ix=x;this.iz=z;if(this.ch<2&&(this.ct+=dt)>=FILL){this.ct=0;this.ch++;}this.pc-=dt;this.rb-=dt;this.coy=w.ground?.12:this.coy-dt;if(w.ground)this.air=this.air2=1;this.jb=jump?.14:this.jb-dt;let a=this.a;
    const l=Math.hypot(x,z),sp=4.4*(w.fast||1);w.airk=Math.hypot(w.vx,w.vz)>sp*1.08?1.1:5;w.drive=null;
    if(this.jb>0&&!(a&&(a.k===SLAM||a.k===RAM||a.k===WIND))){if(w.ground||this.coy>0){w.vy=JUMP;w.ground=false;w.jumped=1;this.coy=this.jb=0;if(a&&(a.k===ROLL||a.k===SLIDE)){const v=Math.hypot(a.v[0],a.v[1]);w.vx=a.dx*Math.max(v,6);w.vz=a.dz*Math.max(v,6);this.a=a=null;}}
      else if(this.air){this.air=0;this.jb=0;w.vy=JUMP2;w.jumped=1;if(a&&a.k===DASH)this.a=a=null;if(l>.2){const v=Math.max(Math.hypot(w.vx,w.vz),4.8);w.vx=x/l*v;w.vz=z/l*v;}this.tell(HOP,w.x,w.y,w.z);this.hop(w.x,w.y,w.z);this.snd('hop2');}}
    if(this.rb>0&&w.ground&&!this.a){this.rb=0;this.dodge();a=this.a;}
    if(a){a.t+=dt;const u=a.t/T[a.k];
      if(a.k===ROLL){const v=8.8-4.6*Math.pow(cl(u),1.5);a.v=[a.dx*v,a.dz*v];w.drive=a.v;if(u>=1)this.a=null;}
      else if(a.k===SLIDE){if(l>.3){const q=Math.min(1,dt*2.2);a.dx+=(x/l-a.dx)*q;a.dz+=(z/l-a.dz)*q;const m=Math.hypot(a.dx,a.dz)||1;a.dx/=m;a.dz/=m;}const v=9.6-5.4*Math.pow(cl(u),1.3);a.v=[a.dx*v,a.dz*v];w.drive=a.v;this.ram(a);a.stuck=Math.hypot(w.x-(a.x??w.x+1),w.z-(a.z??w.z))<v*dt*.3?(a.stuck||0)+dt:0;a.x=w.x;a.z=w.z;if(u>=1||a.stuck>.10||!w.ground&&a.t>.1)this.a=null;}
      else if(a.k===DASH){w.drive=[a.dx*15,a.dz*15];w.vy=.35;if(u>=1){this.a=null;w.drive=null;w.vx=a.dx*7;w.vz=a.dz*7;}}
      else if(a.k===PUNCH){w.drive=[a.dx*a.q,a.dz*a.q];if(u>=1)this.a=null;}
      else if(a.k===RAM)c.pwr.ramStep(a,dt,u);else if(a.k===WIND)c.pwr.windStep(a);
      else if(a.k===SLAM){if(a.t<.13){w.vy=1.3;w.drive=[w.vx*.5,w.vz*.5];}else if(w.ground)this.land(a);else{w.vy=-21;w.drive=[x*2.2,z*2.2];}}}
    // рука летит: в нужный миг проверяем, кого она достала
    if(this.pt<9){this.pt+=dt;if(!this.ph&&this.pt>=.11){this.ph=true;this.land_();}}
    c.pwr.air(dt);void me;return[x,z];}
  // ── C или кнопка «Кувырок»: бежишь быстро — подкат, стоишь или идёшь — кувырок, в воздухе — удар вниз ──
  dodge(){const c=this.c,w=this.w,yaw=c.ctx.me.yaw;if(c.dead()||c.dn||this.a&&this.a.k!==PUNCH)return;const l=Math.hypot(this.ix,this.iz);
    if(!w.ground&&this.coy<=0){if(this.high()>.55)this.slam();else this.rb=.22;return;}
    if(this.ch<1){this.snd('dry',.8);return;}this.ch--;const fast=c.spr&&l>.5&&Math.hypot(w.vx,w.vz)>4,[dx,dz]=l>.2?[this.ix/l,this.iz/l]:[Math.sin(yaw),Math.cos(yaw)],k=fast?SLIDE:ROLL;this.a={k,t:0,dx,dz,v:[0,0]};this.was.clear();this.tell(k,w.x,w.y,w.z,Math.atan2(-dx,-dz)*50);this.snd(fast?'slide':'roll');
    if(!fast)c.inv=Math.max(c.inv,.36);this.jolt(fast?.5:0,0,0);}
  // ── рывок в воздухе: Shift ──
  dash(){const c=this.c,w=this.w,yaw=c.ctx.me.yaw;if(c.dead()||c.dn||w.ground||this.a||!this.air2||this.ch<1)return false;const l=Math.hypot(this.ix,this.iz),[dx,dz]=l>.2?[this.ix/l,this.iz/l]:[-Math.sin(yaw),-Math.cos(yaw)];this.air2=0;this.ch--;this.a={k:DASH,t:0,dx,dz,v:[0,0]};c.inv=Math.max(c.inv,.22);this.tell(DASH,w.x,w.y,w.z,Math.atan2(-dx,-dz)*50);this.snd('dash');this.trail(w.x,w.y,w.z,dx,dz);return true;}
  slam(){const w=this.w;this.a={k:SLAM,t:0,y:w.y,dx:0,dz:0,v:[0,0]};this.c.inv=Math.max(this.c.inv,.25);this.tell(SLAM,w.x,w.y,w.z);this.snd('dash',.8);}
  // упал, выбит, сидит в капсуле: всё останавливается
  stop(){this.a=null;this.pt=9;this.ph=true;this.duck=0;this.w.drive=null;}
  // телефон: одна кнопка на всё, в воздухе низко — рывок, высоко — удар вниз
  touch(){const w=this.w;if(!w.ground&&this.coy<=0){if(this.high()>1.25||!this.air2||!this.ch)this.dodge();else this.dash();}else this.dodge();}
  what(){const w=this.w;if(!w.ground&&this.coy<=0)return this.high()>1.25||!this.air2?'Удар вниз':'Рывок';return this.c.spr?'Подкат':'Кувырок';}
  land(a){const c=this.c,w=this.w,h=Math.max(0,a.y-w.y),R=3.1+Math.min(1.7,h*.5),d=(36+15*Math.min(4.5,h))*this.pow;this.a=null;w.vx=w.vz=0;this.st=.34;c.inv=Math.max(c.inv,.25);this.tell(LAND,w.x,w.y,w.z,R*10,Math.min(9,5+h*1.3)*10);this.hitAll(w.x,w.y,w.z,R,d);this.boom(w.x,w.y,w.z,R,true);if(c.host)this.push(w.x,w.y,w.z,R,Math.min(9,5+h*1.3),4.2,.9,c.T.tm);}
  // урон всем вокруг точки
  hitAll(x,y,z,R,d,gun=-1){const c=this.c;let n=0;for(const e of[...c.E.values()]){const K=kind(e.k),q=Math.hypot(e.x-x,e.z-z)-K.r*(e.big||1);if(q<R&&Math.abs(e.y-y)<2.6&&!(e.s===1&&e.st<.15)){n++;c.hit(e,d*cl(1.2-.6*Math.max(0,q)/R,.4,1),false,[e.x,e.y+(K.h||0)*(e.big||1)+.3,e.z],null);}}if(c.md&&c.T.splash(x,y+.9,z,R,d,gun))n++;c.a.bar.forEach((b,j)=>{if(b.on&&Math.hypot(b.x-x,b.z-z)<R*.8)c.pop(j);});return n;}
  // ── V: удар рукой, сам подтягивает к тому, кто близко ──
  near(R,cone){const c=this.c,w=this.w,yaw=c.ctx.me.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let B=null,b=1e9;const t=(x,y,z,r,o)=>{const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz)||.01,q=(dx*fx+dz*fz)/d;if(d-r<R&&q>(d<1?cone*.4:cone)&&Math.abs(y-w.y)<1.9&&d-r-q*.8<b){b=d-r-q*.8;B={...o,x,y,z,d,r,dx:dx/d,dz:dz/d};}};for(const e of c.E.values())if(!(e.s===1&&e.st<.15))t(e.x,e.y,e.z,kind(e.k).r*(e.big||1),{e});if(c.md)for(const m of c.T.men())t(m.x,m.y,m.z,.3,{m});return B;}
  punch(){const c=this.c,w=this.w;if(c.dead()||c.dn||this.pc>0||this.a&&(this.a.k===SLAM||this.a.k===RAM||this.a.k===WIND))return;this.pc=.62;this.pt=0;this.ph=false;const B=this.near(3.1,.72);if(B&&B.d-B.r>1&&!this.a)this.a={k:PUNCH,t:0,dx:B.dx,dz:B.dz,q:Math.min(13,(B.d-B.r-.8)/T[5]),v:[0,0]};this.tell(PUNCH,w.x,w.y,w.z);this.snd('swing');this.jolt(-.35,.5,.3);}
  // кулак дошёл
  land_(){const c=this.c,w=this.w,B=this.near(1.75,.45);if(!B)return;const d=this.fist*this.pow*(c.md?.8:1),p=[B.x-B.dx*B.r*.6,B.y+(B.e?Math.min(1.35,kind(B.e.k).h||.1):1.15),B.z-B.dz*B.r*.6];if(B.e)c.hit(B.e,d,false,p,null);else c.T.hit(B.m,d,false,p,-1);this.snd('fist');c.quake=Math.max(c.quake||0,.55);this.jolt(.5,-.3,-.4);this.tell(HIT,w.x,w.y,w.z,Math.atan2(-B.dx,-B.dz)*50,this.fistk*10);if(c.host)this.shove(w.x,w.y,w.z,B.dx,B.dz,this.fistk,c.T.tm);}
  get fist(){return 34*this.c.pwr.fist;}
  get fistk(){return 6*this.c.pwr.push;}
  // подкат сбивает с ног всех, кого задел
  ram(a){const c=this.c,w=this.w;for(const e of[...c.E.values()]){const K=kind(e.k);if(this.was.has(e)||e.y>1.2||e.s===1||Math.hypot(e.x-w.x-a.dx*.4,e.z-w.z-a.dz*.4)>K.r*(e.big||1)+.62)continue;this.was.add(e);this.knock(a,e.x,e.y+.4,e.z,()=>c.hit(e,22*this.pow,false,[e.x,e.y+(K.h||0)+.2,e.z],null));}
    if(c.md)for(const m of c.T.men()){if(this.was.has(m.key)||Math.abs(m.y-w.y)>1||Math.hypot(m.x-w.x-a.dx*.4,m.z-w.z-a.dz*.4)>.85)continue;this.was.add(m.key);this.knock(a,m.x,m.y+.4,m.z,()=>c.T.hit(m,18,false,[m.x,m.y+.8,m.z],-1));}}
  knock(a,x,y,z,f){const c=this.c,w=this.w;f();this.snd('fist',.8);c.burst(x,y,z,7,['#ffd25a','#c9b39c','#ffffff'],3.4);c.quake=Math.max(c.quake||0,.35);this.tell(HIT,w.x,w.y,w.z,Math.atan2(-a.dx,-a.dz)*50,55);if(c.host)this.shove(w.x,w.y,w.z,a.dx,a.dz,5.5,c.T.tm);}
  // ── отбросить. Только у хозяина боя: он ведёт роботов ──
  push(x,y,z,R,f,up,st,tm){const c=this.c;for(const e of c.E.values()){const K=kind(e.k),dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz)||.01,q=d-K.r*(e.big||1);if(q<R&&Math.abs(e.y-y)<2.6)this.fling(e,dx/d,dz/d,f*cl(1.25-q/R*.7,.45,1.1),up,st);}for(const b of c.md?c.T.B.values():[]){const d=Math.hypot(b.x-x,b.z-z)||.01;if(b.tm!==tm&&d<R&&b.dn<=0)this.toss(b,(b.x-x)/d,(b.z-z)/d,f*.8,up*.7);}}
  shove(x,y,z,dx,dz,f,tm){const c=this.c;for(const e of c.E.values()){const K=kind(e.k),q=[e.x-x,e.z-z],d=Math.hypot(...q)||.01;if(d-K.r*(e.big||1)<2&&(q[0]*dx+q[1]*dz)/d>.4&&Math.abs(e.y-y)<2)this.fling(e,dx,dz,f,f>8?4.2:2.2,f>8?1.1:.35);}for(const b of c.md?c.T.B.values():[]){const q=[b.x-x,b.z-z],d=Math.hypot(...q)||.01;if(b.tm!==tm&&d<2.2&&(q[0]*dx+q[1]*dz)/d>.4)this.toss(b,dx,dz,f*.8,2);}}
  // лёгкие летят, толстяк только вздрагивает, босса не сдвинуть
  fling(e,dx,dz,f,up,st){const K=kind(e.k);if(K.boss||e.s===1)return;const m=K.armor?.35:1;e.kx=dx*f*m;e.kz=dz*f*m;if(!K.fly)e.vy=Math.max(e.vy||0,up*m);else e.y+=.1;if(st*m>.3){e.s=4;e.st=0;e.zt=Math.max(e.zt||0,st*m);}}
  toss(b,dx,dz,f,up){b.kx=dx*f;b.kz=dz*f;if(up>1)b.vy=Math.max(b.vy,up);b.y=Math.max(b.y,.02);}
  // ── чужое событие: показать и, если надо, применить ──
  see(m,e,a){const c=this.c,w=this.w,k=a[1]|0,x=PX+cl(a[2],-300,300)/10,y=cl(a[3],-20,120)/10,z=PZ+cl(a[4],-300,300)/10,foe=c.md&&(m.x.tm?1:0)!==c.T.tm,tm=m.x.tm?1:0;e.d=a[5]/50;if(k>=30)return c.ar.see(m,e,a,k,x,y,z,tm,foe);if(k>=20)return c.pwr.see(m,e,a,k,x,y,z,tm,foe);
    if(k===ROLL||k===SLIDE||k===DASH||k===SLAM){e.mv={k,t:0,d:a[5]/50};c.ctx.Snd.fx(k===ROLL?'roll':k===SLIDE?'slide':'dash',[x,y+.5,z],.7);if(k===DASH)this.trail(x,y,z,-Math.sin(e.mv.d),-Math.cos(e.mv.d));}
    else if(k===PUNCH){e.pu=0;c.ctx.Snd.fx('swing',[x,y+1,z],.7);}
    else if(k===HOP){this.hop(x,y,z);c.ctx.Snd.fx('hop2',[x,y,z],.7);}
    else if(k===LAND){const R=cl(a[5],10,80)/10,f=cl(a[6],0,120)/10;e.mv={k,t:0,d:0};this.boom(x,y,z,R,false);if(c.host)this.push(x,y,z,R,f,4.2,.9,tm);if(foe)this.me(x,y,z,R,f*.8,3.4);}
    else if(k===HIT){const d=a[5]/50,f=cl(a[6],0,160)/10,dx=-Math.sin(d),dz=-Math.cos(d);c.ctx.Snd.fx('fist',[x,y+1,z],.8);if(c.host)this.shove(x,y,z,dx,dz,f,tm);const q=[w.x-x,w.z-z],l=Math.hypot(...q)||.01;if(foe&&!c.dn&&c.inv<=0&&l<2.3&&(q[0]*dx+q[1]*dz)/l>.3)this.fly(dx*f*.8,dz*f*.8,2.2);}
    else return false;return true;}
  // соперник толкнул меня
  me(x,y,z,R,f,up){const c=this.c,w=this.w,dx=w.x-x,dz=w.z-z,d=Math.hypot(dx,dz)||.01;if(c.dn||c.inv>0||d>R||Math.abs(w.y-y)>2)return;const k=cl(1.2-d/R*.7,.4,1);this.fly(dx/d*f*k,dz/d*f*k,up);}
  fly(vx,vz,up){const w=this.w;this.a=null;w.vx=vx;w.vz=vz;w.vy=Math.max(w.vy,up);w.ground=false;}
  // ── картинки ──
  ring(x,y,z,R,L,col){const c=this.c,m=c.free(c.fx.ring);m.visible=true;m.position.set(x,y+.1,z);m.userData.t=0;m.userData.L=L;m.userData.R=R;m.material.uniforms.c.value.set(col);}
  hop(x,y,z){this.ring(x,y-.05,z,1.1,.32,'#bfe8ff');this.c.burst(x,y,z,5,['#dff4ff','#8fd8ff'],1.8);}
  trail(x,y,z,dx,dz,col){for(let i=0;i<4;i++)this.streak(x,y+.5+i*.32,z,dx,dz,(i%2?.18:-.18),col);}
  streak(x,y,z,dx,dz,s,col='#9fe4ff'){const c=this.c,V=this.sv||(this.sv=c.ctx.cam.position.clone());V.set(x-dx*.4+dz*s,y,z-dz*.4-dx*s);c.tracer(V,[x+dx*2.4+dz*s,y,z+dz*2.4-dx*s],col,1.6);}
  boom(x,y,z,R,own){const c=this.c;this.ring(x,y,z,R*1.15,.36,'#ffd9a0');this.ring(x,y,z,R*.7,.5,'#ff9a3a');c.burst(x,y+.15,z,22,['#c9b39c','#8a7a68','#ffb35a','#e8dcc4'],5.2);c.ctx.Snd.fx('pound',own?null:[x,y+.5,z],own?1:.9);const d=Math.hypot(x-c.ctx.cam.position.x,z-c.ctx.cam.position.z);c.quake=Math.max(c.quake||0,own?1.5:cl(1-d/12));if(own)this.jolt(-2.2,0,.4);}
  // ── камера и руки: сколько присесть, куда наклонить ──
  look(dt){const c=this.c,a=this.a,me=c.ctx.me,k=c.ctx.calm?.25:1,cs=Math.cos(me.yaw),sn=Math.sin(me.yaw);let d=0,t=0,r=0,p=0,f=0;this.st-=dt;
    if(a){const u=cl(a.t/T[a.k]),s=Math.sin(PI*u),fw=-(a.dx*sn+a.dz*cs),sd=a.dx*cs-a.dz*sn;if(a.k===ROLL){d=.78*Math.min(1,s*1.5);t=Math.min(1,s*2);r=-sd*.50*s;p=-fw*.46*Math.sin(PI*Math.min(1,u*1.25));f=.06;}else if(a.k===SLIDE){d=.80;r=-.09-sd*.06;f=.10;}else if(a.k===DASH){f=.16;r=-sd*.10;}else if(a.k===SLAM){t=.5;f=.10;p=-.05;}else if(a.k===RAM){t=.85;d=.18;f=.24*(1-.6*u);r=.05;}else if(a.k===WIND){t=.35;p=a.t<.2?.10:-.10;}}
    else if(this.st>0){d=.62*Math.min(1,this.st*5);t=.45*Math.min(1,this.st*5);}
    if(c.pwr.over)f+=.07;this.duck=d;const q=1-Math.exp(-dt*16);this.tuck+=(t-this.tuck)*q;this.cr+=(r*k-this.cr)*q;this.cp+=(p*k-this.cp)*q;this.fk+=(f*k-this.fk)*(1-Math.exp(-dt*9));}
  get sliding(){return!!this.a&&this.a.k===SLIDE;}
  // левая рука в ударе: 0 у груди, 1 впереди
  reachOf(t){return t<.12?sm(t/.12):t<.20?1:1-sm((t-.20)/.22);}
  // ── поза того, кого видно со стороны. e: его запись, y: высота рук, g: оружие ──
  pose(e,dt,f,o,grab,lz){const m=e.mv;if(e.pu!==undefined){e.pu+=dt;if(e.pu>.44)e.pu=undefined;else{const u=this.reachOf(e.pu);o.a={...o.a,tw:(o.a.tw||0)-.55*u,L:{p:[.12-.10*u,1.18+.16*u,.24+.46*u],f:[-.15,.05,1],n:[-.7,-.5,0],grip:'fist',pole:[1,-.4,-.2]}};}}
    if(!m)return o;m.t+=dt;if(m.k===ROLL){const u=m.t/T[1];if(u>=1)e.mv=null;else{if(m.t-dt<=0&&f)f.S.yaw=m.d;const t=Math.min(1,Math.sin(PI*Math.min(1,u*1.06))*2.2);return{d:o.d,fy:m.d,mvv:1,roll:2*PI*sm(u*1.06-.03),a:{k:'use',lean:.95*t,hp:.55*t,fy:-.56*t,feet:{L:[.12,.30*t,.20*t,.1,.3],R:[-.12,.24*t,.12*t,-.1,.3]},...grab([-.06,1.02-.16*t,.26],[.25,.2,.9],lz)}};}}
    else if(m.k===SLIDE){const u=m.t/T[2];if(u>=1)e.mv=null;else{const t=Math.min(1,m.t*9,(1-u)*6),a=o.a;return{...o,fy:m.d,a:{...a,lean:-.34*t,hp:.28*t,fy:-.66*t,feet:{L:[.12,.05*t,.80*t,.12,-.7*t],R:[-.13,.10*t,.30*t,-.2,.2*t]},...grab([-.07,1.34-.62*t,.44],[0,.06,1],lz)}};}}
    else if(m.k===DASH){if(m.t>.32)e.mv=null;else return{...o,air:1,a:{...o.a,lean:.42}};}
    else if(m.k===SLAM){if(m.t>1.6)e.mv=null;else return{...o,air:1,a:{...o.a,lean:.25,L:{p:[.26,1.78,.05],f:[0,1,.1],n:[-1,0,0],grip:'fist',pole:[1,0,-.3]}}};}
    else if(m.k===LAND){const u=m.t/.45;if(u>=1)e.mv=null;else{const t=Math.min(1,(1-u)*2.4);return{...o,a:{...o.a,lean:.62*t,hp:-.4*t,fy:-.56*t,feet:{L:[.24,0,.26*t,.3],R:[-.20,.07*t,-.30*t,-.2,.8*t]},...grab([-.20,1.34-.55*t,.10],[-.5,.1,.8],lz),L:{p:[.16,.10+1.0*(1-t),.46],f:[0,-1,.2],n:[-.8,0,-.3],grip:'fist',pole:[1,.3,0]}}};}}
    return o;}
}
