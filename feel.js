// Как двигается взгляд: шаг, бег, наклон в сторону, прыжок, приземление. Ходьба мягко качает, бег бьёт в каждый шаг, как в шутерах с тяжёлыми ботинками.
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,PI2=Math.PI*2;
const n1=(t,s)=>Math.sin(t*1.93+s)*.6+Math.sin(t*4.31+s*2.1)*.3+Math.sin(t*7.9+s*.7)*.1;
export class Feel{
  constructor(){Object.assign(this,{x:0,y:0,z:0,p:0,h:0,r:0,fov:0,g:0,run:0,air:0,tilt:0,dip:0,dv:0,acc:0,vf:0,turn:0,yaw:0,step:0,foot:0,hit:0,hx:0,hy:0,kick:[0,0,0],kv:[0,0,0],t:0});}
  // удар по камере: выстрел, удар в ринге, столкновение
  jolt(p,h=0,r=0){this.kv[0]+=p;this.kv[1]+=h;this.kv[2]+=r;}
  // пружина удара мелкими шагами: при низкой частоте кадров она иначе раскачивается сама
  spring(dt){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let k=0;k<n;k++)for(let i=0;i<3;i++){this.kv[i]+=(-this.kick[i]*260-this.kv[i]*24)*h;this.kick[i]+=this.kv[i]*h;}}
  // w: ходок, ph: фаза шага (1 = левая и правая), k: сила тряски, on: идёт ли человек сам
  update(dt,w,yaw,ph,k,on,wantRun){this.t+=dt;const sp=on?Math.hypot(w.vx,w.vz):0,gr=on&&(w.ground||w.climb)?1:0,s=(a,b,q)=>a+(b-a)*(1-Math.exp(-dt*q)),c=Math.cos(yaw),q=Math.sin(yaw),side=on?w.vx*c-w.vz*q:0,fw=on?-(w.vx*q+w.vz*c):0;
    this.g=s(this.g,cl(sp/1.9)*gr,9);this.run=s(this.run,cl((sp-2.75)/1.25)*gr,7);this.air=s(this.air,on&&!gr?1:0,8);const R=this.run,W=this.g*(1-R),a=ph*PI2;
    // восьмёрка шага; на бегу к ней добавляется удар стопы
    const st=(ph*2)%1,ft=Math.floor(ph*2);if(ft!==this.foot){this.foot=ft;if(this.g>.25){this.step=1;this.hit=1;}}this.hit*=Math.exp(-dt*11);const lft=ft%2?1:-1;
    this.x=(W*.017*Math.sin(a)+R*.034*Math.sin(a))*k;this.y=(W*.017*Math.cos(2*a+.5)+R*(.036*Math.cos(2*a+.35)-.020*this.hit))*k;this.z=-R*.012*this.hit*k;
    let p=W*.0032*Math.cos(2*a+1.2)-R*(.0085*Math.cos(2*a+.9)+.011*this.hit),h=W*.0022*Math.sin(a+.4)+R*.0100*Math.sin(a+.4),r=W*.0040*Math.sin(a)+R*(.0165*Math.sin(a)+.006*lft*this.hit);
    p+=R*.0022*n1(this.t*3.1,1);h+=R*.0022*n1(this.t*2.7,4);void st;
    // дыхание, когда стоишь
    const idle=1-this.g;this.y+=idle*.0035*Math.sin(this.t*1.6)*k;p+=idle*.0012*Math.sin(this.t*1.6+.8);h+=idle*.0008*Math.sin(this.t*.7);
    // наклон в сторону движения и поворота, клевок при разгоне и торможении
    let dy=yaw-this.yaw;this.yaw=yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.turn=s(this.turn,cl(dy/Math.max(dt,.004),-6,6),9);this.tilt=s(this.tilt,-side*.0072-this.turn*fw*.0012,7);this.acc=s(this.acc,cl((fw-this.vf)/Math.max(dt,.004),-14,14),6);this.vf=s(this.vf,fw,14);r+=this.tilt;p-=this.acc*.0011;
    // прыжок и приземление: пружина
    if(on&&w.landed>1.2)this.dv-=w.landed*.42;if(on&&w.jumped){this.dv-=.5;w.jumped=0;}{const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){this.dv+=(-this.dip*210-this.dv*19)*h;this.dip+=this.dv*h;}}this.dip=cl(this.dip,-.26,.12);this.y+=this.dip*(k*.6+.4);p+=this.dip*.22;if(this.air>.05&&on)p-=cl(w.vy*.004,-.03,.02)*this.air;
    this.spring(dt);
    const kk=.35+.65*k;this.p=p*k+this.kick[0]*kk;this.h=h*k+this.kick[1]*kk;this.r=r*k+this.kick[2]*kk;
    this.fov=s(this.fov,(wantRun&&fw>2.4?7.5:0)*Math.min(1,k+.2),5);
    // куда отстают руки: за взглядом и шагом
    this.hx=s(this.hx,cl(-this.turn*.010,-.05,.05)+this.x*.9,12);this.hy=s(this.hy,this.y*.8+cl(-(on?w.vy:0)*.010,-.04,.05)*this.air,12);
    const e=this.step;this.step=0;return e;}
}
